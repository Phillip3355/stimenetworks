import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const rulesPageSource = await readFile(new URL('../app/rules/page.tsx', import.meta.url), 'utf8');

import {
  navigationGroups,
  requiredNavigationPaths,
  serverMechanismFlow,
  serverProfile,
  joinConnectionGuide,
} from '../app/shared/siteContent.mjs';

import {
  coreSummaryMeta,
  coreSummaryRules,
  filterRegulationChapters,
  fullRegulationChapters,
  fullRegulationMeta,
} from '../app/shared/rulesContent.mjs';

test('server profile exposes the player-facing crossplay mod experience', () => {
  assert.deepEqual(serverProfile.editions, ['Java', 'Bedrock']);
  assert.equal(serverProfile.modScope, 'server-side');
  assert.equal(serverProfile.clientModRequired, false);
  assert.equal(serverProfile.accessModel, 'open');
  assert.ok(serverProfile.playerPromiseKo.includes('별도 모드 설치 없이'));
  assert.ok(serverProfile.playerPromiseEn.includes('without installing client mods'));
});

test('server mechanism flow explains Fabric 0.20.1, Java 25 ZGC, Geyser/Floodgate, uniform view distance, and Jarvis', () => {
  assert.deepEqual(
    serverMechanismFlow.nodes.map(({ id }) => id),
    ['runtime', 'engine', 'crossplay', 'view-voice', 'network-jarvis', 'status'],
  );
  assert.match(serverMechanismFlow.root.descriptionKo, /Fabric 0\.20\.1/);
  assert.match(serverMechanismFlow.root.descriptionKo, /Java 25 Generational ZGC/);
  assert.match(serverMechanismFlow.nodes.find(({ id }) => id === 'runtime').pointsKo[0], /0\.042ms/);
  assert.match(serverMechanismFlow.nodes.find(({ id }) => id === 'engine').descriptionKo, /Moonrise/);
  assert.match(serverMechanismFlow.nodes.find(({ id }) => id === 'engine').descriptionKo, /C2ME/);
  assert.match(serverMechanismFlow.nodes.find(({ id }) => id === 'crossplay').descriptionKo, /Geyser-Fabric/);
  assert.match(serverMechanismFlow.nodes.find(({ id }) => id === 'view-voice').descriptionKo, /8청크/);
  assert.doesNotMatch(JSON.stringify(serverMechanismFlow), /PlayerViewDistance|PVD/);
  assert.match(serverMechanismFlow.nodes.find(({ id }) => id === 'network-jarvis').descriptionKo, /playit\.service/);
});

test('join connection guide honestly indicates no public server is open', () => {
  assert.match(joinConnectionGuide.javaKo, /공개 접속 가능한 서버가 없습니다/);
  assert.match(joinConnectionGuide.javaKo, /26\.4 Terralith/);
  assert.doesNotMatch(joinConnectionGuide.javaKo, /부여받은 서버 정보/);
});

test('navigation preserves every documented public and operational route', () => {
  assert.deepEqual(navigationGroups.map(({ labelEn }) => labelEn), ['Servers', 'News', 'Guide', 'Architecture', 'Join']);
  assert.equal(navigationGroups.flatMap((group) => group.links).some(({ href }) => href === '/taskboard'), false);
  assert.deepEqual(requiredNavigationPaths, [
    '/',
    '/servers',
    '/join',
    '/support',
    '/server-mechanism',
    '/rules',
    '/recovery-guidelines',
    '/updates',
    '/news',
  ]);

  const renderedPaths = navigationGroups.flatMap((group) =>
    group.links.map((link) => link.href),
  );

  for (const path of requiredNavigationPaths) {
    assert.ok(renderedPaths.includes(path), `navigation is missing ${path}`);
  }
  assert.ok(navigationGroups.find(({ id }) => id === 'guide').links.some(({ href }) => href === '/support'));
  assert.equal(renderedPaths.includes('/history'), false);
});

test('core summary rules publish the 6 user-facing principles and legal notice verbatim', () => {
  assert.equal(coreSummaryMeta.titleKo, 'StimeMC 서버 핵심 규칙');
  assert.equal(coreSummaryRules.length, 6);
  assert.deepEqual(
    coreSummaryRules.map((rule) => rule.number),
    ['01', '02', '03', '04', '05', '06'],
  );
  assert.match(coreSummaryRules[1].descriptionKo, /표지판으로 표시된 타인의 토지/);
  assert.match(coreSummaryRules[3].descriptionKo, /바닐라 게임 메커니즘을 활용한 자동화 및 복제는 허용합니다/);
  assert.match(coreSummaryMeta.noticeKo, /위 내용은 상세 서버 이용 규정의 요약입니다/);
  assert.match(coreSummaryMeta.noticeKo, /관리자의 재량에 따라 결정됩니다/);
});

test('full regulations publish all 8 chapters, 33 articles, and 4 addendum articles with filter support', () => {
  assert.equal(fullRegulationMeta.titleKo, 'StimeMC Survival 서버 이용 규정');
  assert.equal(fullRegulationMeta.subtitle, 'Minecraft 26.4 · Terralith · Peaceful Survival');
  assert.equal(fullRegulationChapters.length, 9);

  const mainArticles = fullRegulationChapters
    .filter((chapter) => !chapter.isAddendum)
    .flatMap((chapter) => chapter.articles);
  const addendumArticles = fullRegulationChapters
    .filter((chapter) => chapter.isAddendum)
    .flatMap((chapter) => chapter.articles);

  assert.equal(mainArticles.length, 33);
  assert.equal(addendumArticles.length, 4);

  const art7 = mainArticles.find((article) => article.id === 'article-7');
  assert.equal(art7.headingKo, '제7조 (함정의 설치 및 이용)');
  assert.match(art7.clauses[1].textKo, /방어용 함정의 설치 및 작동을 허용한다/);

  const art10 = mainArticles.find((article) => article.id === 'article-10');
  assert.equal(art10.headingKo, '제10조 (토지의 점유 및 표시)');
  assert.match(art10.clauses[1].textKo, /표지판을 통한 표시를 원칙으로 한다/);

  const art18 = mainArticles.find((article) => article.id === 'article-18');
  assert.equal(art18.headingKo, '제18조 (바닐라 메커니즘 및 복제)');
  assert.equal(art18.clauses[1].items[0].textKo, '아이템 및 블록의 복제');

  const addendum4 = addendumArticles.find((article) => article.id === 'addendum-4');
  assert.match(addendum4.clauses[2].textKo, /본 상세 규정을 우선하여 적용한다/);

  assert.equal(filterRegulationChapters('함정', 'chapter-2')[0].articles.length, 2);
  assert.equal(filterRegulationChapters('존재하지않는조항키워드').length, 0);
});

test('rules page renders both summary and full sections and points appeals to the support page', () => {
  assert.match(rulesPageSource, /id="summary-rules"/);
  assert.match(rulesPageSource, /id="full-regulations"/);
  assert.match(rulesPageSource, /이의신청은 문의 페이지/);
  assert.doesNotMatch(rulesPageSource, /이의신청은 @Phillip_0211/);
});
