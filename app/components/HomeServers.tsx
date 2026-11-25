'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { serverGroupSlots } from '../shared/siteContent.mjs';
import { getServerPresentation, servers } from '../shared/serverGroup.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

export default function HomeServers() {
  const { language, t } = useLanguage();

  return (
    <section id="servers" className={styles.lightSection} aria-labelledby="home-servers-title">
      <div className={styles.container}>
        {/* Part 1: Server Group Architecture Panels (#F5F3EB sharp panels + live light ASCII) */}
        <header className={styles.lightHeader}>
          <p className={styles.orangeEyebrow}>{t('서버 그룹', 'Server Group')}</p>
          <h2 id="home-servers-title">
            {t('하나의 네트워크 아래 독립된 서버들', 'Independent worlds built under Stime')}
          </h2>
          <p className={styles.lightLead}>
            {t(
              'StimeMC는 기존 서버를 Stime Legacy로 분류하고, 독립된 브랜드와 운영 체계를 가진 신규 산하 서버를 함께 전개합니다. 각 서버의 소개, 규칙, 접속 정보는 개별 경로로 분리됩니다.',
              'StimeMC classifies its original server as Stime Legacy alongside an independent affiliated server. Each world maintains its own route for overview, rules, and connection guidance.',
            )}
          </p>
          <div className={styles.lightHeaderActions}>
            <Link href="/servers" className={styles.lightPrimaryPill}>
              {t('서버 그룹 현황 보기', 'Explore servers')}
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
                    scene={index === 0 ? 'voxel' : 'planet'}
                    className={styles.inlineAsciiCanvas}
                  />
                </div>

                <dl className={styles.slotDetailList} aria-label={t(`${title} 콘텐츠 슬롯 구조`, `${title} content slot structure`)}>
                  {slot.sections.map((section) => (
                    <div key={section.id} className={styles.slotDetailRow}>
                      <dt>{t(section.labelKo, section.labelEn)}</dt>
                      <dd>{t(section.stateKo, section.stateEn)}</dd>
                    </div>
                  ))}
                </dl>

                <div className={styles.slotCardFooter}>
                  <Link href={slot.href} className={styles.lightSecondaryPill}>
                    {t('개별 서버 페이지', 'Open server route')} <span aria-hidden="true">→</span>
                  </Link>
                  <span className={styles.slotStatusText}>{t(slot.statusKo, slot.statusEn)}</span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Part 2: Factual Server Registry Family Rows (Mercury 2 "Meet our family" layout) */}
        <div className={styles.familyBlock}>
          <p className={styles.orangeEyebrow}>{t('등록된 월드', 'Server Registry')}</p>
          <h3 className={styles.familyHeading}>
            {t('현재 준비 중이거나 계획된 월드', 'Meet the worlds in our registry')}
          </h3>

          <div className={styles.familyList}>
            {servers.map((server) => {
              const presentation = getServerPresentation(server);
              return (
                <article key={server.id} className={styles.familyRow}>
                  <div className={styles.familyIdentity}>
                    <div className={styles.familyTitleLine}>
                      <span className={styles.familyMark} aria-hidden="true">❖</span>
                      <h4>{server.name}</h4>
                    </div>
                    <div className={styles.familyActions}>
                      <Link href={server.href} className={styles.warmTintPill}>
                        {t('자세히 보기', 'Inspect world')}
                      </Link>
                      <Link href="/join" className={styles.inlineLightLink}>
                        {t('접속 안내', 'Join guide')} <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>

                  <div className={styles.familyDescription}>
                    <p>
                      <strong>{server.type}</strong> — {t(server.descriptionKo, server.descriptionEn)}
                    </p>
                    <ul className={styles.familyMeta}>
                      <li>
                        <span className={styles.orangeDot} aria-hidden="true" />
                        <span>{t(presentation.statusKo, presentation.statusEn)}</span>
                      </li>
                      <li>
                        <span className={styles.orangeDot} aria-hidden="true" />
                        <span>Java × Bedrock · {server.crossplay}</span>
                      </li>
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
