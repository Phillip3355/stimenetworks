'use client';

import Link from 'next/link';
import { historyEntries } from '../shared/siteContent.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

export default function HomeAbout() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';

  return (
    <section id="about" className={styles.section} aria-labelledby="home-about-title">
      <div className={styles.container}>
        <div className={styles.aboutLayout}>
          <div data-scroll-reveal className={styles.aboutIntro}>
            <p className={styles.eyebrow}>004 / ABOUT · STIMEMC</p>
            <h2 id="home-about-title">
              {t('작은 서버에서 시작해, 하나의 서버 그룹으로.', 'From a small server to a dedicated server group.')}
            </h2>
            <p className={styles.aboutLead}>
              {t(
                '2023년 네 명이 함께한 소규모 Bedrock 서버에서 출발한 Stime은 직접 호스팅과 운영 경험을 쌓으며 Stime 161, Stime Networks를 거쳐 오늘의 StimeMC로 성장했습니다.',
                'Starting in 2023 as a four-player Bedrock server, Stime grew through hands-on hosting and community operations—evolving through Stime 161 and Stime Networks into StimeMC today.',
              )}
            </p>
            <p className={styles.aboutLead}>
              {t(
                '이제 StimeMC는 단일 서버에 머무르지 않고, 기존 역사를 계승하는 Stime Legacy와 독립된 정체성의 신규 산하 서버들이 공존하는 운영 방향으로 나아갑니다.',
                'Rather than remaining a single server, StimeMC now operates as a group—preserving its roots under Stime Legacy while opening room for independent-brand servers.',
              )}
            </p>
            <div className={styles.aboutLinks}>
              <Link href="/history" className={styles.textLink}>
                {t('전체 연혁 읽기', 'Read full history')} <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/rules" className={styles.textLink}>
                {t('커뮤니티 규칙', 'Community rules')} <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/support" className={styles.textLink}>
                {t('1:1 문의', 'Support center')} <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <ol className={styles.milestoneList} aria-label={t('StimeMC 주요 연혁', 'StimeMC milestones')}>
            {historyEntries.map((entry) => (
              <li data-scroll-reveal key={entry.year} className={styles.milestoneItem}>
                <time dateTime={entry.year.replace('.', '-')}>{entry.year}</time>
                <div>
                  <span className={styles.milestoneLabel}>{isKorean ? entry.labelKo : entry.labelEn}</span>
                  <h3>{isKorean ? entry.titleKo : entry.titleEn}</h3>
                  <p>{isKorean ? entry.descriptionKo : entry.descriptionEn}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
