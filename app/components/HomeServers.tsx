'use client';

import Link from 'next/link';
import { serverGroupSlots } from '../shared/siteContent.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

export default function HomeServers() {
  const { language, t } = useLanguage();

  return (
    <section id="servers" className={styles.section} aria-labelledby="home-servers-title">
      <div className={styles.container}>
        <header data-scroll-reveal className={styles.sectionTop}>
          <div className={styles.sectionLeadCol}>
            <p className={styles.eyebrow}>002 / SERVERS · SERVER GROUP</p>
            <h2 id="home-servers-title">
              {t('하나의 그룹, 독립된 서버들.', 'One group. Independent servers.')}
            </h2>
          </div>
          <p className={styles.sectionCopy}>
            {t(
              'StimeMC는 기존 서버를 Stime Legacy로 분류하고, 독립적인 브랜드와 운영 체계를 가진 신규 산하 서버를 함께 전개하는 마인크래프트 서버 그룹입니다. 각 서버의 상세 소개, 규칙, 접속 방법은 개별 경로로 분리됩니다.',
              'StimeMC operates as a Minecraft Server Group—classifying the original server as Stime Legacy alongside a new server with its own independent brand and operations. Each world maintains its own dedicated route for overview, rules, and connection details.',
            )}
          </p>
        </header>

        <div className={styles.serverSlotGrid}>
          {serverGroupSlots.map((slot) => {
            const title =
              slot.id === 'new-server'
                ? language === 'ko'
                  ? slot.nameKo
                  : slot.nameEn
                : slot.name;
            return (
              <article data-scroll-reveal key={slot.id} className={styles.serverSlot}>
                <div className={styles.slotHeader}>
                  <div className={styles.slotIdentity}>
                    <span className={styles.slotIndex}>{slot.index}</span>
                    <span className={styles.slotClassification}>
                      {t(slot.classificationKo, slot.classificationEn)}
                    </span>
                  </div>
                  <span className={styles.slotBadge}>{t(slot.statusKo, slot.statusEn)}</span>
                </div>

                <div className={styles.slotTitleBlock}>
                  <h3>{title}</h3>
                  <span className={styles.slotRoute}>{slot.href}</span>
                </div>

                <dl className={styles.slotSkeletonList} aria-label={t(`${title} 콘텐츠 슬롯 구조`, `${title} content slot structure`)}>
                  {slot.sections.map((section) => (
                    <div key={section.id} className={styles.slotSkeletonRow}>
                      <dt>{t(section.labelKo, section.labelEn)}</dt>
                      <dd>
                        <span className={styles.skeletonBar} aria-hidden="true" />
                        <span>{t(section.stateKo, section.stateEn)}</span>
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className={styles.slotFooter}>
                  <Link href={slot.href} className={styles.slotLink}>
                    <span>{t('개별 서버 페이지 보기', 'Open server route')}</span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <div data-scroll-reveal className={styles.sectionFootnote}>
          <p>
            {t(
              '확정되지 않은 서버 정보는 임의로 표기하지 않으며, 준비가 완료되는 대로 각 개별 경로에 순차 공개됩니다.',
              'Unconfirmed server details are intentionally left blank and will be published on each server’s route once finalized.',
            )}
          </p>
          <Link href="/servers" className={styles.textLink}>
            {t('서버 그룹 현황 전체 보기', 'View full server registry')} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
