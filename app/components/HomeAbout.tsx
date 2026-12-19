'use client';

import Link from 'next/link';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const serverStrengths = [
  {
    id: 'transparent-community',
    tag: 'COMMUNITY',
    labelKo: '투명한 커뮤니티',
    labelEn: 'Open Community',
    titleKo: '진행 상황을 그대로 공유합니다',
    titleEn: 'Honest updates, direct support',
    descriptionKo: '공지와 준비 현황을 투명하게 공개하고, 1:1 문의로 직접 소통합니다.',
    descriptionEn: 'Server progress is shared openly, with direct 1:1 support.',
    href: '/news',
    linkKo: '공지·소식 보기',
    linkEn: 'View news',
  },
  {
    id: 'open-updates',
    tag: 'UPDATES',
    labelKo: '업데이트 기록',
    labelEn: 'Public Changelog',
    titleKo: '변경 내역을 날짜별로 공개합니다',
    titleEn: 'Every change logged by date',
    descriptionKo: '서버와 웹사이트의 변경 내역을 날짜순으로 투명하게 기록합니다.',
    descriptionEn: 'Server and site changes are logged chronologically.',
    href: '/updates',
    linkKo: '업데이트 기록',
    linkEn: 'View updates',
  },
  {
    id: 'clear-rules',
    tag: 'RULES & SAFETY',
    labelKo: '규칙 · 테러 복구',
    labelEn: 'Rules & Recovery',
    titleKo: '명확한 규칙과 Ledger 복구',
    titleEn: 'Fair rules & Ledger rollback',
    descriptionKo: '소유권·금지 기준을 명확히 정리하고, 테러 시 Ledger로 빠르게 복구합니다.',
    descriptionEn: 'Clear ownership rules backed by fast Ledger grief rollback.',
    href: '/rules',
    linkKo: '서버 규칙 보기',
    linkEn: 'Read rules',
  },
];

export default function HomeAbout() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';

  return (
    <section id="about" className={`${styles.lightSection} ${styles.lightSectionBordered}`} aria-labelledby="home-about-title">
      <div className={styles.container}>
        <div className={styles.aboutSplit}>
          <div className={styles.aboutIntro}>
            <p className={styles.tealEyebrow}>{t('우리 서버의 장점', 'Why StimeMC')}</p>
            <h2 id="home-about-title">
              {t('투명한 커뮤니티, 업데이트, 규칙', 'Open community, clear updates, fair rules')}
            </h2>
            <p className={styles.aboutCopy}>
              {t(
                '운영 현황, 업데이트, 규칙과 복구 기준을 모두 공개합니다.',
                'Operations, updates, rules, and recovery guidelines—all open.',
              )}
            </p>
            <div className={styles.aboutActions}>
              <Link href="/rules" className={styles.tealPill}>
                {t('서버 규칙 보기', 'Read rules')}
              </Link>
              <Link href="/updates" className={styles.tealInlineLink}>
                {t('업데이트 기록', 'Updates')} <span aria-hidden="true">›</span>
              </Link>
            </div>
          </div>

          <ol className={styles.milestoneList} aria-label={t('StimeMC 운영 장점', 'StimeMC community strengths')}>
            {serverStrengths.map((item) => (
              <li key={item.id} className={styles.milestoneRow}>
                <div className={styles.milestoneBody}>
                  <div className={styles.milestoneMeta}>
                    <span className={styles.milestoneTag}>{item.tag}</span>
                    <span>{isKorean ? item.labelKo : item.labelEn}</span>
                  </div>
                  <h3>{isKorean ? item.titleKo : item.titleEn}</h3>
                  <p>{isKorean ? item.descriptionKo : item.descriptionEn}</p>
                </div>
                <Link href={item.href} className={styles.milestoneLink}>
                  {isKorean ? item.linkKo : item.linkEn} <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
