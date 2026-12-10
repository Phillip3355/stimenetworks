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
    titleKo: '숨기지 않고 솔직하게 소통합니다',
    titleEn: 'Honest updates, direct communication',
    descriptionKo:
      '확정되지 않은 일정이나 주소를 미리 부풀려 홍보하지 않습니다. 서버 공지와 진행 상황을 그대로 공유하고, 1:1 문의로 의견을 직접 받습니다.',
    descriptionEn:
      'We never advertise unconfirmed dates or addresses. Server notices and progress are shared openly, with direct 1:1 support for questions and feedback.',
    href: '/news',
    linkKo: '공지·소식 보기',
    linkEn: 'View news',
  },
  {
    id: 'open-updates',
    tag: 'UPDATES',
    labelKo: '투명한 업데이트 기록',
    labelEn: 'Public Changelog',
    titleKo: '바뀐 내용을 날짜별로 모두 공개합니다',
    titleEn: 'Every change logged by date',
    descriptionKo:
      '서버 작업 내역과 홈페이지 변경 사항을 날짜순으로 기록합니다. 무엇이 왜 바뀌었는지 누구나 언제든 확인할 수 있습니다.',
    descriptionEn:
      'Server preparation and website updates are recorded chronologically so anyone can check what changed and why.',
    href: '/updates',
    linkKo: '업데이트 기록',
    linkEn: 'View updates',
  },
  {
    id: 'clear-rules',
    tag: 'RULES & SAFETY',
    labelKo: '명확한 규칙과 복구 기준',
    labelEn: 'Clear Rules & Recovery',
    titleKo: '누구나 쉽게 이해하는 규칙과 테러 복구',
    titleEn: 'Fair rules backed by Ledger rollback',
    descriptionKo:
      '건축물·상자·주민 소유권 기준과 금지 행위를 구체적인 예시와 함께 정리해 두었습니다. 테러 피해가 생기면 Ledger 기록으로 빠르게 복구합니다.',
    descriptionEn:
      'Ownership, villager trading, and fair-play guidelines are clearly explained with examples—backed by Ledger logs for quick grief rollback.',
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
                '편하게 오래 즐길 수 있는 야생 서버가 되도록 운영 과정, 업데이트 내역, 규칙과 복구 기준을 투명하게 공개합니다.',
                'We keep operations, changelogs, rules, and recovery guidelines open so everyone can play comfortably for the long term.',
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
