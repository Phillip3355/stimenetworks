'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const pillars = [
  {
    tag: 'JAVA 25 ZGC · ENGINE',
    metric: '≤0.042ms',
    titleKo: '렉과 멈춤을 줄인 가벼운 서버',
    titleEn: 'Smooth play without GC freezes',
    descriptionKo:
      'Java 25 ZGC로 서버가 잠깐 멈추는 현상을 줄였고, 평상시 운영(Moonrise)과 맵 사전 생성(C2ME·Chunky)을 분리해 플레이 중 버벅임이 적습니다.',
    descriptionEn:
      'Java 25 ZGC cuts stop-the-world pauses, and separating live play (Moonrise) from map pregen (C2ME + Chunky) keeps frame pacing smooth.',
  },
  {
    tag: 'TERRALITH · CROSSPLAY',
    metric: '8–32 Chunks',
    titleKo: '모드 없는 크로스플레이 · 넓은 시야',
    titleEn: 'Mod-free crossplay & flexible view',
    descriptionKo:
      'Terralith 지형에서 PC(Java)와 모바일·콘솔(Bedrock)이 추가 모드 없이 함께합니다. 시야는 기본 8청크에서 자바 PC 최대 32청크까지 조절할 수 있고, 근접 보이스도 선택해 쓸 수 있습니다.',
    descriptionEn:
      'Java PC and Bedrock mobile/console players share one Terralith world with no mods required. View distance scales from 8 up to 32 chunks on Java PC, with optional proximity voice.',
  },
  {
    tag: 'SAFETY · BACKUP',
    metric: '20.0 TPS',
    titleKo: '자동 점검 · 매일 백업 · 테러 복구',
    titleEn: 'Auto health checks, backups & rollback',
    descriptionKo:
      'Playit 터널로 안전하게 연결하고 15초마다 서버 상태를 점검하며 매일 자동 백업합니다. 테러가 생겨도 Ledger 기록으로 빠르게 되돌릴 수 있습니다. (테스트 20.0 TPS 유지)',
    descriptionEn:
      'Protected via Playit tunnels with 15-second health checks and daily backups. Any griefing can be rolled back quickly with Ledger (20.0 TPS in testing).',
  },
];

export default function HomeTechnology() {
  const { t } = useLanguage();

  return (
    <section id="technology" className={styles.darkSection} aria-labelledby="home-tech-title">
      <div className={styles.container}>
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
              <span>{t('26.4 Terralith 크로스플레이 야생', '26.4 Terralith crossplay survival')}</span>
              {t(
                ' — 레드스톤과 공장은 바닐라 그대로 두고, Java와 Bedrock이 한 월드에서 편하게 어울리는 서버입니다.',
                ' — keeping redstone and farms true to vanilla while Java and Bedrock play together in one world.',
              )}
            </p>
            <Link href="/server-mechanism" className={styles.darkInlineLink}>
              {t('서버 구조 자세히 보기', 'See server setup')} <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>

        <div className={styles.diffBlock}>
          <header className={styles.twoColHeader}>
            <h2 id="home-tech-title">
              {t(
                '안정적이고 쾌적한 야생 환경',
                'Built for smooth vanilla survival',
              )}
            </h2>
            <p className={styles.darkHeaderCopy}>
              {t(
                '바닐라 동작을 망가뜨리는 과한 설정은 쓰지 않고, 레드스톤과 몹 스폰이 정상 작동하는 검증된 Fabric 구성으로 운영합니다.',
                'Instead of tweaks that break redstone or mob spawns, we use a proven Fabric setup that keeps vanilla mechanics intact.',
              )}
            </p>
          </header>

          <div className={styles.flowTrackGroup} aria-label={t('StimeMC 서버 구성 요약', 'StimeMC server summary')}>
            <div className={styles.flowRow}>
              <div className={styles.flowLabel}>
                <span>{t('StimeMC 서버 구성', 'StimeMC Setup')}</span>
                <strong>Fabric 0.20.1 · Java 25 ZGC · Terralith · Geyser</strong>
              </div>
              <div className={styles.tokenStrip}>
                <span className={styles.tokenActive}>{t('Java × Bedrock 크로스플레이', 'Java × Bedrock Crossplay')}</span>
                <span className={styles.tokenActive}>{t('Terralith 26.4 지형', 'Terralith 26.4 World')}</span>
                <span className={styles.tokenActive}>{t('레드스톤·공장 그대로', 'Vanilla Redstone & Farms')}</span>
                <span className={styles.tokenActive}>{t('ZGC 렉 최소화', 'Low-Pause ZGC')}</span>
                <span className={styles.tokenActive}>{t('시야 8~32청크', '8–32 Chunk View')}</span>
                <span className={styles.tokenActive}>{t('자동 백업 · 테러 복구', 'Auto Backup & Rollback')}</span>
              </div>
              <div className={styles.trackBarActive} aria-hidden="true" />
            </div>

            <div className={styles.flowRow}>
              <div className={styles.flowLabel}>
                <span>{t('피하고자 한 문제들', 'Common issues we avoid')}</span>
                <strong>{t('순간 멈춤 현상 · 레드스톤/공장 오작동 · 좁은 고정 시야', 'GC freezes · broken redstone/farms · cramped fixed view')}</strong>
              </div>
              <div className={styles.tokenStrip}>
                <span className={styles.tokenMuted}>{t('G1GC 350ms 멈춤', 'G1GC 350ms Freezes')}</span>
                <span className={styles.tokenMuted}>{t('바닐라 회로·몹 변경', 'Altered Vanilla Logic')}</span>
                <span className={styles.tokenMuted}>{t('고정된 좁은 시야', 'Fixed Narrow View')}</span>
              </div>
              <div className={styles.trackBarMuted} aria-hidden="true" />
            </div>
          </div>
        </div>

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
