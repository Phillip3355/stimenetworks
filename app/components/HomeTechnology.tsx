'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const pillars = [
  {
    tag: 'RUST CORE',
    metric: 'Native Binary',
    titleKo: 'Rust 기반 네이티브 서버 코어',
    titleEn: 'Native server core written in Rust',
    descriptionKo:
      '서버 코어를 Rust로 구현해 JVM 가비지 컬렉션(GC) 멈춤 현상을 구조적으로 배제하고, 안정적인 틱 유지와 낮은 메모리 부담을 목표로 설계합니다. (실측 벤치마크 공개 전)',
    descriptionEn:
      'Implemented in Rust to eliminate JVM garbage-collection pauses by design, targeting steady tick pacing and lean memory usage. (Benchmarks not yet published.)',
  },
  {
    tag: 'CUSTOM PROTOCOL',
    metric: 'No Geyser',
    titleKo: '자체 프로토콜 Java × Bedrock 통합',
    titleEn: 'In-house Java × Bedrock protocol',
    descriptionKo:
      'Geyser나 ViaProxy 같은 외부 번역 브리지 없이 서버 내부에서 두 에디션의 패킷을 직접 처리하여, 프록시 계층을 거칠 때 생기는 지연과 오버헤드를 줄이는 구조입니다.',
    descriptionEn:
      'Java and Bedrock packets are handled directly inside the server core—removing external bridge hops, extra relay latency, and translation overhead.',
  },
  {
    tag: 'ZERO CLIENT MODS',
    metric: '1 Native Core',
    titleKo: '클라이언트 설치 없는 통합 환경',
    titleEn: 'Standard clients, unified core',
    descriptionKo:
      '별도의 클라이언트 모드나 런처 없이 표준 Java·Bedrock 클라이언트로 접속할 수 있는 방향을 유지하며, 신규 서버 가동 전까지 아키텍처 검증을 이어갑니다.',
    descriptionEn:
      'Standard Java and Bedrock clients connect without extra mods or launchers while architecture validation continues ahead of launch.',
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
                'Built on a ',
              )}
              <span>{t('Rust 코어와 자체 프로토콜', 'Rust server core and custom protocol')}</span>
              {t(
                ' 위에서 Geyser 같은 외부 브리지 없이 Java와 Bedrock을 직접 처리하며, 가볍고 안정적인 틱 유지를 지향합니다.',
                ', StimeMC handles Java and Bedrock packets directly without Geyser—aiming for lower overhead and steadier tick pacing.',
              )}
            </p>
            <Link href="/server-mechanism" className={styles.darkInlineLink}>
              {t('서버 아키텍처 문서 보기', 'Read server architecture')} <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>

        {/* Parallel Crossplay Comparison Band */}
        <div className={styles.diffBlock}>
          <header className={styles.twoColHeader}>
            <h2 id="home-tech-title">
              {t(
                '외부 번역 프록시에서 네이티브 Rust 코어로',
                'From proxy bridges to a native Rust protocol core',
              )}
            </h2>
            <p className={styles.darkHeaderCopy}>
              {t(
                '기존 크로스플레이 서버는 앞단 프록시와 번역 브리지를 거쳐 지연과 메모리 부담이 누적됩니다. StimeMC는 외부 브리지 없이 서버 코어 내부의 자체 프로토콜로 직접 연결되는 구조를 채택합니다.',
                'Conventional crossplay stacks layer external translation bridges in front of a JVM core. StimeMC handles both editions directly inside a Rust core with an in-house protocol.',
              )}
            </p>
          </header>

          <div className={styles.flowTrackGroup} aria-label={t('접속 구조 비교', 'Connection architecture comparison')}>
            <div className={styles.flowRow}>
              <div className={styles.flowLabel}>
                <span>{t('자체 프로토콜 통합 경로', 'Native Protocol Path')}</span>
                <strong>StimeMC · Rust Core + Custom Protocol</strong>
              </div>
              <div className={styles.tokenStrip}>
                <span className={styles.tokenActive}>Java TCP</span>
                <span className={styles.tokenActive}>Bedrock UDP</span>
                <span className={styles.tokenActive}>Custom Protocol</span>
                <span className={styles.tokenActive}>Rust Native Core</span>
                <span className={styles.tokenActive}>Zero Proxy Hop</span>
                <span className={styles.tokenActive}>Shared World</span>
              </div>
              <div className={styles.trackBarActive} aria-hidden="true" />
            </div>

            <div className={styles.flowRow}>
              <div className={styles.flowLabel}>
                <span>{t('기존 외부 브리지 방식', 'Legacy Proxy-Translated Stack')}</span>
                <strong>{t('다단계 프록시 번역 및 JVM GC 오버헤드', 'Multi-hop translation · JVM GC overhead')}</strong>
              </div>
              <div className={styles.tokenStrip}>
                <span className={styles.tokenMuted}>External Proxy</span>
                <span className={styles.tokenMuted}>Bridge Translation</span>
                <span className={styles.tokenMuted}>JVM GC Pauses</span>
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
