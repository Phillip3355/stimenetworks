'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const pillars = [
  {
    tag: 'JAVA 25 ZGC · ENGINE',
    metric: '≤0.042ms',
    titleKo: '멈춤 없는 가벼운 서버',
    titleEn: 'Smooth play without GC freezes',
    descriptionKo:
      'Java 25 ZGC와 운영(Moonrise)·프리젠(C2ME) 분리로 플레이 중 끊김을 줄였습니다.',
    descriptionEn:
      'Java 25 ZGC and separate live/pregen engines keep frame pacing smooth.',
  },
  {
    tag: 'TERRALITH · CROSSPLAY',
    metric: '8–32 Chunks',
    titleKo: '모드 없는 크로스플레이 · 넓은 시야',
    titleEn: 'Mod-free crossplay & flexible view',
    descriptionKo:
      'Java PC와 Bedrock(모바일·Windows)이 모드 없이 함께하며, 시야 8~32청크와 선택 보이스를 지원합니다. (콘솔 미지원)',
    descriptionEn:
      'Mod-free crossplay for Java PC and Bedrock (mobile & Windows) with 8–32 chunk view and optional voice. (No console support.)',
  },
  {
    tag: 'SAFETY · BACKUP',
    metric: '20.0 TPS',
    titleKo: '자동 점검 · 매일 백업 · 테러 복구',
    titleEn: 'Auto checks, backups & rollback',
    descriptionKo:
      '15초 자동 점검, 매일 백업, Ledger 기록 기반 테러 복구를 지원합니다. (테스트 20.0 TPS)',
    descriptionEn:
      '15-second health checks, daily backups, and fast Ledger grief rollback (20.0 TPS in testing).',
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
                ' — 레드스톤·공장은 바닐라 그대로, Java와 Bedrock(모바일·Windows)이 함께합니다.',
                ' — vanilla redstone & farms intact for Java and Bedrock (mobile & Windows).',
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
