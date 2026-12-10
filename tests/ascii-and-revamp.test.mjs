import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  ASCII_CHARSETS,
  ASCII_PRESETS,
  HERO_MORPH_SEQUENCE,
  ROTATION_PERIOD_SECONDS,
  SCENE_COUNT,
  computeAdaptiveGrid,
  computeMorphPhase,
  getSceneIndex,
  safeZoneIndex,
} from '../app/components/ascii/asciiConfig.mjs';
import { normalizeReportSlug } from '../app/shared/inputPolicy.mjs';
import { serverGroupSlots } from '../app/shared/siteContent.mjs';

test('ASCII adaptive grid scales cleanly for desktop, tablet, mobile, and stepped-down devices', () => {
  const desktop = computeAdaptiveGrid(
    { width: 1440, height: 900, devicePixelRatio: 2, hardwareConcurrency: 8, deviceMemory: 8, qualityStep: 0 },
    ASCII_PRESETS.hero,
  );
  const mobile = computeAdaptiveGrid(
    { width: 390, height: 844, devicePixelRatio: 3, hardwareConcurrency: 4, deviceMemory: 4, qualityStep: 0 },
    ASCII_PRESETS.hero,
  );
  const throttled = computeAdaptiveGrid(
    { width: 1440, height: 900, devicePixelRatio: 2, hardwareConcurrency: 2, deviceMemory: 2, qualityStep: 2 },
    ASCII_PRESETS.hero,
  );

  assert.ok(desktop.cols > mobile.cols);
  assert.ok(mobile.dpr <= 1.25);
  assert.ok(desktop.dpr <= 2);
  assert.ok(throttled.cellHeight > desktop.cellHeight);
  assert.ok(throttled.dpr <= 1.25);
});

test('ASCII morph schedule starts on blocks, prioritizes MC shapes, and avoids speed double-scaling', async () => {
  const hold = computeMorphPhase(1.0, 'hero-morph', 0);
  assert.equal(hold.fromScene, getSceneIndex('blocks'));
  assert.equal(hold.toScene, getSceneIndex('voxel'));
  assert.equal(hold.blend, 0);
  assert.equal(hold.dissolve, 0);

  const midMorph = computeMorphPhase(7.5 * 0.82, 'hero-morph', 0);
  assert.equal(midMorph.fromScene, getSceneIndex('blocks'));
  assert.equal(midMorph.toScene, getSceneIndex('voxel'));
  assert.ok(midMorph.blend > 0.3 && midMorph.blend < 0.7);
  assert.ok(midMorph.dissolve > 0.8);

  const scrolled = computeMorphPhase(0, 'hero-morph', 1.0);
  assert.ok(scrolled.fromScene >= 1 && scrolled.fromScene < SCENE_COUNT);

  const locked = computeMorphPhase(22.0, 'voxel', 1.0);
  assert.deepEqual(locked, { fromScene: getSceneIndex('voxel'), toScene: getSceneIndex('voxel'), blend: 0, dissolve: 0 });
  assert.equal(SCENE_COUNT, 6);
  assert.equal(getSceneIndex('blocks'), 5);
  assert.equal(HERO_MORPH_SEQUENCE[0], getSceneIndex('blocks'));
  const mcCount = HERO_MORPH_SEQUENCE.filter((idx) => idx === getSceneIndex('blocks') || idx === getSceneIndex('voxel')).length;
  assert.ok(mcCount / HERO_MORPH_SEQUENCE.length >= 0.5, 'MC scenes must make up at least 50% of hero morph sequence');
  assert.equal(ROTATION_PERIOD_SECONDS, 22.0);
  for (const preset of Object.values(ASCII_PRESETS)) {
    assert.equal(preset.speed, 1.0, 'Preset speed must stay 1.0 so ROTATION_PERIOD_SECONDS is not double-scaled');
  }
  assert.equal(safeZoneIndex('left'), 1);
  assert.ok(ASCII_CHARSETS.sculptural.length >= 10);

  const [shaderSource, canvas2dSource] = await Promise.all([
    readFile(new URL('../app/components/ascii/asciiShaders.mjs', import.meta.url), 'utf8'),
    readFile(new URL('../app/components/ascii/asciiCanvas2D.mjs', import.meta.url), 'utf8'),
  ]);
  assert.match(shaderSource, /ASCII_FIELD_FRAGMENT_SHADER/);
  assert.match(shaderSource, /ASCII_COMPOSITE_FRAGMENT_SHADER/);
  assert.match(shaderSource, /sdfHeroPersistentBlocks/);
  assert.match(shaderSource, /u_heroBlocks/);
  assert.match(canvas2dSource, /hasHeroBlocks/);
});

test('homepage Servers section defines one unified 26.4 Terralith crossplay survival server', async () => {
  assert.equal(serverGroupSlots.length, 1);
  assert.deepEqual(
    serverGroupSlots.map((slot) => ({ id: slot.id, href: slot.href })),
    [{ id: 'new-server', href: '/servers' }],
  );
  const unifiedSlot = serverGroupSlots[0];
  assert.match(unifiedSlot.summaryKo, /Terralith/);
  assert.match(unifiedSlot.summaryEn, /Terralith/);
  for (const section of unifiedSlot.sections) {
    assert.ok(section.stateKo.length > 0 && section.stateKo !== '???');
    assert.ok(section.stateEn.length > 0 && section.stateEn !== '???');
  }
  assert.deepEqual(
    unifiedSlot.sections.map((section) => section.id),
    ['overview', 'rules', 'connection'],
  );
  assert.equal(normalizeReportSlug(unifiedSlot.slug), null, `${unifiedSlot.slug} must be reserved against report slug collisions`);

  const homeSource = await readFile(new URL('../app/page.tsx', import.meta.url), 'utf8');
  assert.match(homeSource, /<Hero \/>/);
  assert.match(homeSource, /<HomeServers \/>/);
  assert.match(homeSource, /<HomeTechnology \/>/);
  assert.match(homeSource, /<HomeAbout \/>/);
  assert.match(homeSource, /<HomeNews \{\.\.\.news\} \/>/);
});

test('semantic HTML, section numbering prohibition, and legacy copy/CSS cleanup hold', async () => {
  const [
    homeAboutSource,
    historySource,
    slotPageSource,
    serverDetailSource,
    serverWorldsSource,
    connectionGuideSource,
    policyScopeSource,
    joinSource,
    rulesSource,
    recoverySource,
    mechanismSource,
    mechanismCss,
  ] = await Promise.all([
    readFile(new URL('../app/components/HomeAbout.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/history/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/components/ServerSlotPage.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/components/ServerDetail.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/components/ServerWorlds.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/components/ConnectionGuide.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/components/PolicyScope.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/join/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/rules/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/recovery-guidelines/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/server-mechanism/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../app/styles/server-mechanism.module.css', import.meta.url), 'utf8'),
  ]);

  assert.doesNotMatch(homeAboutSource, /<time>/);
  assert.doesNotMatch(historySource, /<time dateTime=\{slug\}>/);
  for (const src of [
    homeAboutSource,
    slotPageSource,
    serverDetailSource,
    serverWorldsSource,
    connectionGuideSource,
    policyScopeSource,
    joinSource,
    rulesSource,
    recoverySource,
    mechanismSource,
  ]) {
    assert.doesNotMatch(src, /(?:01|02|03|04)\s*\/|0\{idx \+ 1\}|0\{index \+ 1\}|\{slot\.index\}|\{node\.index\}/);
  }
  assert.doesNotMatch(joinSource, /오픈채팅방|KakaoTalk Open Chat/);
  assert.doesNotMatch(mechanismCss, /font-weight:\s*(?:6\d\d|7\d\d)|backdrop-filter:\s*blur\(|#83ffb3|rgba\(131,\s*255,\s*179/);
});
