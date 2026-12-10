'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import { formatReportDate } from '../shared/reportDate.mjs';
import styles from '../styles/home-sections.module.css';

interface ReportSummary {
  id: string;
  slug: string;
  title: string;
  createdAt: string;
}

export default function HomeNews({ reports, loadFailed }: { reports: ReportSummary[]; loadFailed: boolean }) {
  const { language, t } = useLanguage();

  return (
    <section id="news" className={styles.closingDarkSection} aria-labelledby="home-news-title">
      <div className={styles.container}>
        {/* Part 1: News & Published Reports */}
        <div className={styles.newsSplit}>
          <div className={styles.newsIntro}>
            <h2 id="home-news-title">{t('공지 및 최근 소식', 'Latest news & notices')}</h2>
            <p className={styles.darkHeaderCopy}>
              {t(
                '서버 공지와 주요 변경 소식을 최신순으로 확인할 수 있습니다.',
                'Read StimeMC announcements and published notices in chronological order.',
              )}
            </p>
            <Link href="/news" className={styles.darkPrimaryPill}>
              {t('모든 소식 보기', 'All news')}
            </Link>
          </div>

          <div className={styles.newsBoard}>
            {loadFailed ? (
              <p className={styles.newsState} role="status">
                {t(
                  '최근 소식을 불러오지 못했습니다. 소식 페이지에서 다시 확인해 주세요.',
                  'Recent news could not be loaded. Please try again on the news page.',
                )}
              </p>
            ) : reports.length === 0 ? (
              <p className={styles.newsState}>
                {t('아직 올라온 소식이 없습니다.', 'No news has been published yet.')}
              </p>
            ) : (
              <div className={styles.newsList}>
                {reports.map((report) => (
                  <Link key={report.id} href={`/${report.slug}`} className={styles.newsRow}>
                    <span className={styles.newsRowTitle}>{report.title}</span>
                    <div className={styles.newsRowMeta}>
                      <time dateTime={report.createdAt}>{formatReportDate(report.createdAt, language)}</time>
                      <span aria-hidden="true">›</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Part 2: Closing Community & Rules Band */}
        <div className={styles.closingSplit}>
          <div className={styles.closingCopy}>
            <h3>
              {language === 'ko' ? (
                <>
                  투명한 운영,
                  <br />
                  함께 만드는 <span className={styles.goldHighlight}>커뮤니티</span>
                </>
              ) : (
                <>
                  Open operations,
                  <br />
                  a fair <span className={styles.goldHighlight}>community</span>
                </>
              )}
            </h3>
            <p className={styles.darkHeaderCopy}>
              {t(
                '규칙, 복구 기준, 업데이트 기록을 모두 공개합니다. 궁금한 점이나 건의 사항은 1:1 문의로 편하게 남겨주세요.',
                'Rules, recovery standards, and update logs stay public. Reach out anytime through 1:1 support with questions or suggestions.',
              )}
            </p>
            <div className={styles.closingActions}>
              <Link href="/join" className={styles.darkPrimaryPill}>
                {t('접속 안내 확인', 'Connection guide')}
              </Link>
              <Link href="/support" className={styles.darkSecondaryPill}>
                {t('1:1 문의하기', 'Contact support')}
              </Link>
            </div>
          </div>

          <div className={styles.closingArt}>
            <AsciiBackground
              preset="closingDark"
              scene="emblem"
              className={styles.inlineAsciiCanvas}
            />
          </div>
        </div>

        {/* 3 Core Strengths Pillars */}
        <div className={styles.closingPillars}>
          <Link href="/rules" className={styles.closingPillar}>
            <h4 className={styles.pillarCyan}>{t('명확한 서버 규칙', 'Clear server rules')}</h4>
            <p>{t('건축물 보호, 소유권 기준, 공정한 플레이 규칙을 예시와 함께 안내합니다.', 'Property protection, villager ownership, and fair-play rules with clear examples.')}</p>
          </Link>
          <Link href="/updates" className={styles.closingPillar}>
            <h4 className={styles.pillarOrange}>{t('투명한 업데이트 기록', 'Public update log')}</h4>
            <p>{t('서버 준비 과정과 홈페이지 변경 내역을 날짜순으로 기록해 공개합니다.', 'Follow chronological changes to the server setup and website.')}</p>
          </Link>
          <Link href="/recovery-guidelines" className={styles.closingPillar}>
            <h4 className={styles.pillarIndigo}>{t('복구 기준 · 1:1 문의', 'Recovery & 1:1 support')}</h4>
            <p>{t('테러 피해 시 Ledger 기록 기반 복구 기준과 문의 방법을 확인할 수 있습니다.', 'Check how Ledger-backed grief rollbacks and private 1:1 support work.')}</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
