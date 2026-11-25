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
            <h2 id="home-news-title">{t('그룹과 서버의 공식 소식', 'Latest updates from StimeMC')}</h2>
            <p className={styles.darkHeaderCopy}>
              {t(
                'StimeMC 그룹 및 산하 서버의 공식 공지와 발행 보고서를 최신순으로 확인할 수 있습니다.',
                'Official notices and published reports from StimeMC and its affiliated worlds, ordered newest first.',
              )}
            </p>
            <Link href="/news" className={styles.darkPrimaryPill}>
              {t('모든 뉴스 보기', 'All news')}
            </Link>
          </div>

          <div className={styles.newsBoard}>
            {loadFailed ? (
              <p className={styles.newsState} role="status">
                {t(
                  '최근 소식을 불러오지 못했습니다. 뉴스 페이지에서 다시 확인해주세요.',
                  'Recent news could not be loaded. Please try again on the news page.',
                )}
              </p>
            ) : reports.length === 0 ? (
              <p className={styles.newsState}>
                {t('아직 발행된 뉴스가 없습니다.', 'No news has been published yet.')}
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

        {/* Part 2: Closing Reliability & Community Band + ASCII Convergence Sculpture */}
        <div className={styles.closingSplit}>
          <div className={styles.closingCopy}>
            <h3>
              {language === 'ko' ? (
                <>
                  투명한 운영과
                  <br />
                  지속 가능한 <span className={styles.goldHighlight}>커뮤니티</span>
                </>
              ) : (
                <>
                  Transparent operations
                  <br />
                  and <span className={styles.goldHighlight}>reliability</span>
                </>
              )}
            </h3>
            <p className={styles.darkHeaderCopy}>
              {t(
                '확정되지 않은 일정이나 접속 정보는 임의로 꾸며내지 않습니다. 공개된 규칙, 복구 기준, 1:1 지원 채널을 통해 플레이어와 직접 소통합니다.',
                'Unconfirmed dates and connection details remain honestly unpublished. Clear rules, recovery guidelines, and private 1:1 support keep operations accountable.',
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

        {/* 3 Open Accent-Ticked Pillars */}
        <div className={styles.closingPillars}>
          <Link href="/join" className={styles.closingPillar}>
            <h4 className={styles.pillarCyan}>{t('에디션별 접속 안내', 'Edition connection guide')}</h4>
            <p>{t('Java와 Bedrock 접속 상태, 버전 안내 및 복사 기능을 확인하세요.', 'Review Java and Bedrock readiness, published versions, and connection steps.')}</p>
          </Link>
          <Link href="/rules" className={styles.closingPillar}>
            <h4 className={styles.pillarOrange}>{t('명확한 커뮤니티 규칙', 'Clear community rules')}</h4>
            <p>{t('소유권 보호, 공정한 플레이, 복구 가이드라인을 한곳에서 안내합니다.', 'Inspect property protection standards, fair-play rules, and recovery policy.')}</p>
          </Link>
          <Link href="/updates" className={styles.closingPillar}>
            <h4 className={styles.pillarIndigo}>{t('홈페이지 업데이트 기록', 'Website changelog')}</h4>
            <p>{t('웹사이트와 지원 시스템의 변경 이력을 시간순으로 공개합니다.', 'Follow chronological changes to the StimeMC platform and support portal.')}</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
