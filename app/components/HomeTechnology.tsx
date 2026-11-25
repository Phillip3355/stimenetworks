'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const pillars = [
  {
    tag: 'VIAPROXY + GEYSER',
    metric: '2 Editions',
    titleKo: 'Java × Bedrock 동시접속 브리지',
    titleEn: 'Java × Bedrock crossplay bridge',
    descriptionKo:
      'ViaProxy와 Geyser 프로토콜 번역 레이어를 통해 PC Java와 모바일·콘솔 Bedrock 플레이어가 하나의 월드에서 연결됩니다.',
    descriptionEn:
      'A protocol layer built on ViaProxy and Geyser connects PC Java and mobile or console Bedrock players into one shared world.',
  },
  {
    tag: 'SERVER-SIDE FABRIC',
    metric: '0 Client Mods',
    titleKo: '클라이언트 설치 없는 서버 확장',
    titleEn: 'Server-side expansion without client mods',
    descriptionKo:
      '별도의 클라이언트 모드나 런처 없이 서버 측에서 콘텐츠와 메커니즘을 확장하여 진입 장벽을 낮춥니다.',
    descriptionEn:
      'Gameplay systems expand strictly on the server side so every player joins directly from a standard client.',
  },
  {
    tag: 'UNIFIED PLATFORM',
    metric: '1 Network',
    titleKo: '독립 서버와 통합 운영 기반',
    titleEn: 'Independent worlds on one platform',
    descriptionKo:
      '산하 서버는 각자의 규칙과 정체성을 유지하며, 1:1 문의·공식 보고서 아카이브·인증 체계는 StimeMC 아래 통합됩니다.',
    descriptionEn:
      'Each server maintains its own identity and rules while sharing StimeMC’s inquiry support, report archive, and authentication layer.',
  },
];

export default function HomeTechnology() {
  const { t } = useLanguage();

  return (
    <section id="technology" className={styles.darkSection} aria-labelledby="home-tech-title">
      <div className={styles.container}>
        {/* Editorial Statement + Live ASCII Wave Sculpture */}
        <div className={styles.statementSplit}>
          <div className={styles.statementArt}>
            <AsciiBackground
              preset="section"
              scene="wave"
              className={styles.inlineAsciiCanvas}
            />
          </div>
          <div className={styles.statementCopy}>
            <p className={styles.statementLead}>
              {t(
                'StimeMC의 서버 아키텍처는 ',
                'The ',
              )}
              <span>{t('ViaProxy와 Geyser', 'ViaProxy & Geyser')}</span>
              {t(
                ' 위에서 Java와 Bedrock의 프로토콜 차이를 흡수하며, 별도 모드 설치 없는 안정적인 공동 월드를 지향합니다.',
                ' architecture absorbs edition differences in real time, delivering a shared Minecraft world with zero client-mod friction.',
              )}
            </p>
            <Link href="/server-mechanism" className={styles.darkInlineLink}>
              {t('서버 메커니즘 문서 보기', 'Read server mechanism')} <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>

        {/* Parallel Crossplay Comparison Band */}
        <div className={styles.diffBlock}>
          <header className={styles.twoColHeader}>
            <h2 id="home-tech-title">
              {t(
                '단일 에디션에서 통합 크로스플레이로',
                'The crossplay difference. From isolated clients to one world',
              )}
            </h2>
            <p className={styles.darkHeaderCopy}>
              {t(
                '기존 서버는 에디션과 모드 환경에 따라 플레이어가 분리됩니다. StimeMC는 앞단 프록시와 서버사이드 확장을 결합해 접속 경로를 하나로 정리합니다.',
                'Conventional servers fragment players by edition and client mods. StimeMC unifies the edge layer and runs extensions server-side.',
              )}
            </p>
          </header>

          <div className={styles.flowTrackGroup} aria-label={t('접속 구조 비교', 'Connection architecture comparison')}>
            <div className={styles.flowRow}>
              <div className={styles.flowLabel}>
                <span>{t('통합 크로스플레이 경로', 'Unified Edge Path')}</span>
                <strong>StimeMC · ViaProxy + Geyser</strong>
              </div>
              <div className={styles.tokenStrip}>
                <span className={styles.tokenActive}>Java 1.21.1</span>
                <span className={styles.tokenActive}>Bedrock UDP</span>
                <span className={styles.tokenActive}>ViaProxy</span>
                <span className={styles.tokenActive}>Geyser Bridge</span>
                <span className={styles.tokenActive}>Fabric Server-Side</span>
                <span className={styles.tokenActive}>Shared World</span>
              </div>
              <div className={styles.trackBarActive} aria-hidden="true" />
            </div>

            <div className={styles.flowRow}>
              <div className={styles.flowLabel}>
                <span>{t('기존 단일 클라이언트 방식', 'Fragmented Modded Setup')}</span>
                <strong>{t('에디션 분리 및 수동 모드 설치', 'Edition-locked · Manual client mods')}</strong>
              </div>
              <div className={styles.tokenStrip}>
                <span className={styles.tokenMuted}>Single Edition</span>
                <span className={styles.tokenMuted}>Client Modpack</span>
                <span className={styles.tokenMuted}>Version Lock</span>
              </div>
              <div className={styles.trackBarMuted} aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Three Sharp-Cornered Technical Feature Cards (#041414, 0px radius, 40px padding) */}
        <ol className={styles.techCardGrid}>
          {pillars.map((pillar) => (
            <li key={pillar.tag} className={styles.techCard}>
              <div className={styles.techCardMeta}>
                <span className={styles.monoTag}>{pillar.tag}</span>
                <span className={styles.techMetric}>{pillar.metric}</span>
              </div>
              <h3>{t(pillar.titleKo, pillar.titleEn)}</h3>
              <p>{t(pillar.descriptionKo, pillar.descriptionEn)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
