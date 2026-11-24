'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const pillars = [
  {
    index: '01',
    tag: 'VIAPROXY + GEYSER',
    titleKo: 'Java × Bedrock 크로스플레이 브리지',
    titleEn: 'Java × Bedrock crossplay bridge',
    descriptionKo:
      'ViaProxy와 Geyser 기반의 프로토콜 번역 레이어를 통해 PC Java와 모바일·콘솔 Bedrock 플레이어가 하나의 세계에서 자연스럽게 연결되는 환경을 지향합니다.',
    descriptionEn:
      'A protocol bridge built around ViaProxy and Geyser allows PC Java and mobile or console Bedrock players to connect into a shared world seamlessly.',
  },
  {
    index: '02',
    tag: 'SERVER-SIDE FABRIC',
    titleKo: '클라이언트 모드 없는 서버사이드 확장',
    titleEn: 'Server-side expansion without client mods',
    descriptionKo:
      '별도의 클라이언트 모드 설치를 요구하지 않고 서버 측에서 콘텐츠와 메커니즘을 확장하여, 누구나 진입 장벽 없이 참여할 수 있는 운영 기반을 구축합니다.',
    descriptionEn:
      'Gameplay mechanics and content expand on the server side so players can join without installing custom client mods.',
  },
  {
    index: '03',
    tag: 'GROUP INFRASTRUCTURE',
    titleKo: '독립 서버 그룹과 통합 운영 플랫폼',
    titleEn: 'Independent worlds on one operational platform',
    descriptionKo:
      '각 산하 서버가 고유한 규칙과 정체성을 유지하면서도, 1:1 문의 시스템·공지 보고서 아카이브·인증 체계는 StimeMC 도메인 아래 안정적으로 연동됩니다.',
    descriptionEn:
      'Each affiliated server keeps its own identity and rules while sharing StimeMC’s unified support inquiry system, published report archive, and authentication layer.',
  },
];

export default function HomeTechnology() {
  const { t } = useLanguage();

  return (
    <section id="technology" className={`${styles.section} ${styles.techSection}`} aria-labelledby="home-tech-title">
      <AsciiBackground
        preset="section"
        scene="wave"
        brightness={0.26}
        safeZone="center"
        className={styles.sectionAscii}
      />
      <div className={styles.sectionAsciiVeil} aria-hidden="true" />

      <div className={styles.container}>
        <header data-scroll-reveal className={styles.sectionTop}>
          <div className={styles.sectionLeadCol}>
            <p className={styles.eyebrow}>003 / TECHNOLOGY · SYSTEMS</p>
            <h2 id="home-tech-title">
              {t('보이지 않는 곳에서 세계를 잇는 기술.', 'Engineering that connects worlds quietly.')}
            </h2>
          </div>
          <p className={styles.sectionCopy}>
            {t(
              'StimeMC는 안정적인 동시접속과 장기 운영을 위해 직접 검증해 온 서버 아키텍처와 웹 연동 시스템을 기반으로 발전합니다.',
              'StimeMC builds on battle-tested crossplay server architecture and integrated web operations designed for reliable long-term play.',
            )}
          </p>
        </header>

        <div className={styles.techPipeline} data-scroll-reveal aria-label={t('접속 및 운영 구조 요약', 'Connection and infrastructure summary')}>
          <div className={styles.pipelineNode}>
            <span>CLIENTS</span>
            <strong>Java · Bedrock</strong>
          </div>
          <span className={styles.pipelineArrow} aria-hidden="true">→</span>
          <div className={styles.pipelineNodeAccent}>
            <span>EDGE LAYER</span>
            <strong>ViaProxy · Geyser</strong>
          </div>
          <span className={styles.pipelineArrow} aria-hidden="true">→</span>
          <div className={styles.pipelineNode}>
            <span>SERVER GROUP</span>
            <strong>Stime Legacy · Affiliated Worlds</strong>
          </div>
        </div>

        <ol className={styles.techGrid}>
          {pillars.map((pillar) => (
            <li data-scroll-reveal key={pillar.index} className={styles.techItem}>
              <div className={styles.techMeta}>
                <span>{pillar.index}</span>
                <span>{pillar.tag}</span>
              </div>
              <h3>{t(pillar.titleKo, pillar.titleEn)}</h3>
              <p>{t(pillar.descriptionKo, pillar.descriptionEn)}</p>
            </li>
          ))}
        </ol>

        <div data-scroll-reveal className={styles.sectionFootnote}>
          <p>
            {t(
              '기존 문서화된 ViaProxy · Geyser 접속 구조와 에디션별 기술 안내를 자세히 확인할 수 있습니다.',
              'Explore the documented ViaProxy and Geyser connection architecture and edition guidance.',
            )}
          </p>
          <Link href="/server-mechanism" className={styles.textLink}>
            {t('서버 메커니즘 자세히 보기', 'Explore server mechanism')} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
