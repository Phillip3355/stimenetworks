'use client';

import Link from 'next/link';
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
    <section id="news" data-scroll-reveal className={styles.section} aria-labelledby="home-news-title">
      <div className={styles.container}>
        <header className={styles.sectionTop}>
          <div className={styles.sectionLeadCol}>
            <p className={styles.eyebrow}>005 / NEWS · REPORTS &amp; UPDATES</p>
            <h2 id="home-news-title">{t('그룹과 서버의 주요 소식.', 'Latest from the group.')}</h2>
          </div>
          <p className={styles.sectionCopy}>
            {t(
              'StimeMC 그룹 및 산하 서버의 공식 공지와 발행 보고서를 최신순으로 전달합니다.',
              'Official notices and published reports from StimeMC and its affiliated servers, newest first.',
            )}
          </p>
        </header>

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
                <span className={styles.newsTag}>REPORT</span>
                <h3>{report.title}</h3>
                <time dateTime={report.createdAt}>{formatReportDate(report.createdAt, language)}</time>
                <span className={styles.newsArrow} aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        )}

        <div className={styles.newsFooter}>
          <Link className={styles.textLink} href="/news">
            {t('모든 뉴스 보기', 'All news')} <span aria-hidden="true">↗</span>
          </Link>
          <div className={styles.newsUtilityLinks}>
            <Link className={styles.subtleLink} href="/updates">
              {t('홈페이지 업데이트', 'Website updates')}
            </Link>
            <span aria-hidden="true">/</span>
            <Link className={styles.subtleLink} href="/support">
              {t('1:1 문의하기', 'Contact support')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
