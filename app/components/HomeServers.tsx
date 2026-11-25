'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { serverGroupSlots } from '../shared/siteContent.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

export default function HomeServers() {
  const { language, t } = useLanguage();

  return (
    <section id="servers" className={styles.lightSection} aria-labelledby="home-servers-title">
      <div className={styles.container}>
        <header className={styles.lightHeader}>
          <p className={styles.orangeEyebrow}>{t('서버 구성', 'Server Structure')}</p>
          <h2 id="home-servers-title">
            {t('현재 운영 상태와 두 개의 공간', 'Two spaces reflecting current status')}
          </h2>
          <p className={styles.lightLead}>
            {t(
              '현재 공개적으로 운영 중인 서버는 없습니다. StimeMC는 기존 커뮤니티 보존 중심의 Stime Legacy와, 앞으로 운영을 준비할 신규 서버(???) 두 가지로만 간결하게 구분합니다.',
              'No public server is currently live. StimeMC is organized simply into two spaces: the private-leaning Stime Legacy and the upcoming New Server (???).',
            )}
          </p>
          <div className={styles.lightHeaderActions}>
            <Link href="/servers" className={styles.lightPrimaryPill}>
              {t('서버 현황 보기', 'View server status')}
            </Link>
          </div>
        </header>

        <div className={styles.slotCardGrid}>
          {serverGroupSlots.map((slot, index) => {
            const title =
              slot.id === 'new-server'
                ? language === 'ko'
                  ? slot.nameKo
                  : slot.nameEn
                : slot.name;
            return (
              <article key={slot.id} className={styles.slotCard}>
                <div className={styles.slotCardTop}>
                  <div>
                    <p className={styles.slotCardClassification}>
                      {t(slot.classificationKo, slot.classificationEn)}
                    </p>
                    <h3>{title}</h3>
                  </div>
                  <span className={styles.slotCardRoute}>{slot.href}</span>
                </div>

                <div className={styles.slotCardAscii}>
                  <AsciiBackground
                    preset="editorialLight"
                    scene={index === 0 ? 'voxel' : 'blocks'}
                    className={styles.inlineAsciiCanvas}
                  />
                </div>

                <p className={styles.slotCardSummary}>
                  {t(slot.summaryKo, slot.summaryEn)}
                </p>

                <dl className={styles.slotDetailList} aria-label={t(`${title} 상태 요약`, `${title} status summary`)}>
                  {slot.sections.map((section) => (
                    <div key={section.id} className={styles.slotDetailRow}>
                      <dt>{t(section.labelKo, section.labelEn)}</dt>
                      <dd>{t(section.stateKo, section.stateEn)}</dd>
                    </div>
                  ))}
                </dl>

                <div className={styles.slotCardFooter}>
                  <Link href={slot.href} className={styles.lightSecondaryPill}>
                    {t('상세 보기', 'View details')} <span aria-hidden="true">→</span>
                  </Link>
                  <span className={styles.slotStatusText}>{t(slot.statusKo, slot.statusEn)}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
