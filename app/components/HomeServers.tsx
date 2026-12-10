'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { serverGroupSlots } from '../shared/siteContent.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

export default function HomeServers() {
  const { language, t } = useLanguage();
  const slot = serverGroupSlots[0];
  const title = language === 'ko' ? slot.nameKo ?? slot.name : slot.nameEn ?? slot.name;

  return (
    <section id="servers" className={styles.lightSection} aria-labelledby="home-servers-title">
      <div className={styles.container}>
        <header className={styles.lightHeader}>
          <p className={styles.orangeEyebrow}>{t('서버 소개', 'Server')}</p>
          <h2 id="home-servers-title">
            {t('하나의 26.4 Terralith 야생 서버', 'One 26.4 Terralith survival server')}
          </h2>
          <p className={styles.lightLead}>
            {t(
              'StimeMC는 하나의 26.4 Terralith 크로스플레이 야생 서버로 통합 운영합니다. PC(Java)와 모바일·콘솔(Bedrock) 유저가 같은 월드에서 함께 건축하고 탐험할 수 있습니다.',
              'StimeMC runs as one unified 26.4 Terralith crossplay survival server so Java PC and Bedrock mobile/console players share the same world.',
            )}
          </p>
        </header>

        <article className={styles.singleServerCard}>
          <div className={styles.singleServerBody}>
            <div className={styles.slotCardTop}>
              <div>
                <p className={styles.slotCardClassification}>
                  {t(slot.classificationKo, slot.classificationEn)}
                </p>
                <h3>{title}</h3>
              </div>
              <span className={styles.slotCardRoute}>{t(slot.statusKo, slot.statusEn)}</span>
            </div>

            <p className={styles.slotCardSummary}>
              {t(slot.summaryKo, slot.summaryEn)}
            </p>

            <dl className={styles.slotDetailList} aria-label={t(`${title} 요약`, `${title} summary`)}>
              {slot.sections.map((section) => (
                <div key={section.id} className={styles.slotDetailRow}>
                  <dt>{t(section.labelKo, section.labelEn)}</dt>
                  <dd>{t(section.stateKo, section.stateEn)}</dd>
                </div>
              ))}
            </dl>

            <div className={styles.slotCardFooter}>
              <Link href="/servers" className={styles.lightPrimaryPill}>
                {t('서버 자세히 보기', 'Server details')} <span aria-hidden="true">→</span>
              </Link>
              <Link href="/map" className={styles.lightSecondaryPill}>
                {t('실시간 월드 맵', 'Live World Map')}
              </Link>
              <Link href="/join" className={styles.lightSecondaryPill}>
                {t('접속 안내', 'Connection guide')}
              </Link>
            </div>
          </div>

          <div className={styles.singleServerAscii}>
            <AsciiBackground
              preset="editorialLight"
              scene="blocks"
              className={styles.inlineAsciiCanvas}
            />
          </div>
        </article>
      </div>
    </section>
  );
}
