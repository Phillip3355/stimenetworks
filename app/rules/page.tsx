'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import DocsLayout from '../components/DocsLayout';
import { useLanguage } from '../components/LanguageProvider';
import {
  coreSummaryMeta,
  coreSummaryRules,
  filterRegulationChapters,
  fullRegulationChapters,
  fullRegulationMeta,
} from '../shared/rulesContent.mjs';
import styles from '../styles/rules.module.css';

export default function RulesPage() {
  const { t, language } = useLanguage();
  const [query, setQuery] = useState('');
  const [activeChapter, setActiveChapter] = useState('all');

  const visibleChapters = useMemo(
    () => filterRegulationChapters(query, activeChapter),
    [query, activeChapter],
  );

  const totalMatchedArticles = useMemo(
    () => visibleChapters.reduce((sum, chapter) => sum + chapter.articles.length, 0),
    [visibleChapters],
  );

  const isFiltered = query.trim().length > 0 || activeChapter !== 'all';

  const handleJumpToChapter = (chapterId: string) => {
    setQuery('');
    setActiveChapter('all');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = document.getElementById(chapterId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  };

  return (
    <DocsLayout>
      <header className={styles.hero}>
        <div className={styles.topline}>
          <Link href="/">StimeMC</Link>
          <span aria-hidden="true">/</span>
          <p className={styles.eyebrow}>RULES</p>
        </div>

        <h1 className={styles.heroTitle}>{t('서버 규칙', 'Server Rules')}</h1>
        <p className={styles.heroLead}>
          {t(
            '유저용 핵심 규칙 요약과 StimeMC Survival 서버 이용 규정 전문을 한눈에 확인할 수 있습니다.',
            'Review the quick player summary first, followed by the full StimeMC Survival server regulations.',
          )}
        </p>

        <div className={styles.heroActions}>
          <a href="#summary-rules" className={styles.jumpPillPrimary}>
            {t('유저용 핵심 요약', 'Quick Summary')}
          </a>
          <a href="#full-regulations" className={styles.jumpPill}>
            {t('상세 규정 전문', 'Full Regulations')}
          </a>
          <Link href="/support" className={styles.jumpPill}>
            {t('신고 · 이의신청', 'Report & Appeals')} ↗
          </Link>
        </div>
      </header>

      {/* ─── Tier 1: User-Friendly Summary Version ─── */}
      <section id="summary-rules" className={styles.summarySection} aria-labelledby="summary-heading">
        <div className={styles.sectionTop}>
          <div>
            <p className={styles.sectionEyebrow}>{t('유저용 요약 버전', 'User Summary')}</p>
            <h2 id="summary-heading" className={styles.sectionHeading}>
              {language === 'ko' ? coreSummaryMeta.titleKo : coreSummaryMeta.titleEn}
            </h2>
          </div>
          <p className={styles.sectionMeta}>{t('핵심 6원칙', '6 Core Principles')}</p>
        </div>

        <div className={styles.summaryGrid}>
          {coreSummaryRules.map((rule) => (
            <article key={rule.id} className={styles.summaryCard}>
              <div className={styles.cardHead}>
                <span className={styles.cardNum}>{rule.number}.</span>
                <button
                  type="button"
                  className={styles.cardChapterLink}
                  onClick={() => handleJumpToChapter(rule.chapterId)}
                >
                  {language === 'ko' ? rule.chapterRefKo : rule.chapterRefEn} ↓
                </button>
              </div>
              <h3 className={styles.cardTitle}>
                {language === 'ko' ? rule.titleKo : rule.titleEn}
              </h3>
              <p className={styles.cardDesc}>
                {language === 'ko' ? rule.descriptionKo : rule.descriptionEn}
              </p>
            </article>
          ))}
        </div>

        <div className={styles.summaryNotice} role="note">
          <p>{language === 'ko' ? coreSummaryMeta.noticeKo : coreSummaryMeta.noticeEn}</p>
        </div>
      </section>

      {/* ─── Tier 2: Full Official Regulations ─── */}
      <section id="full-regulations" className={styles.fullSection} aria-labelledby="full-reg-heading">
        <div className={styles.sectionTop}>
          <div>
            <p className={styles.sectionEyebrow}>{t('상세 이용 규정 전문', 'Full Official Regulations')}</p>
            <h2 id="full-reg-heading" className={styles.sectionHeading}>
              {language === 'ko' ? fullRegulationMeta.titleKo : fullRegulationMeta.titleEn}
            </h2>
            <div className={styles.regSubtitleRow}>
              <p className={styles.regSubtitle}>{fullRegulationMeta.subtitle}</p>
              <span className={styles.regStat}>
                {t('제1장~제8장 · 총 33조 + 부칙 4조', '8 Chapters · 33 Articles + 4 Addenda')}
              </span>
            </div>
          </div>
        </div>

        {language === 'en' && (
          <p className={styles.bindingNote}>{fullRegulationMeta.bindingNoteEn}</p>
        )}

        <div className={styles.controls}>
          <div className={styles.searchWrap}>
            <input
              type="search"
              className={styles.searchInput}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(
                '조항·키워드 검색 (예: 함정, 토지, 복제)',
                'Search rules (e.g., trap, land, vanilla)',
              )}
              aria-label={t('이용 규정 검색', 'Search server regulations')}
            />
            {query.length > 0 && (
              <button
                type="button"
                className={styles.searchClear}
                onClick={() => setQuery('')}
                aria-label={t('검색어 지우기', 'Clear search')}
              >
                ×
              </button>
            )}
          </div>

          <div
            className={styles.chapterFilters}
            role="group"
            aria-label={t('장별 필터', 'Filter by chapter')}
          >
            <button
              type="button"
              className={`${styles.filterChip} ${activeChapter === 'all' ? styles.filterChipActive : ''}`}
              aria-pressed={activeChapter === 'all'}
              onClick={() => setActiveChapter('all')}
            >
              {t('전체 보기', 'All')}
            </button>
            {fullRegulationChapters.map((chapter) => {
              const active = activeChapter === chapter.id;
              const chipLabel =
                language === 'ko'
                  ? chapter.isAddendum
                    ? chapter.labelKo
                    : `${chapter.labelKo} ${chapter.shortKo}`
                  : chapter.isAddendum
                    ? chapter.labelEn
                    : `${chapter.labelEn.replace('Chapter ', 'Ch. ')} ${chapter.shortEn}`;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  className={`${styles.filterChip} ${active ? styles.filterChipActive : ''}`}
                  aria-pressed={active}
                  onClick={() => setActiveChapter(chapter.id)}
                >
                  {chipLabel}
                </button>
              );
            })}
          </div>

          {isFiltered && (
            <div className={styles.filterStatus} aria-live="polite">
              <span>
                {t(
                  `표시 중인 조항 ${totalMatchedArticles}개`,
                  `Showing ${totalMatchedArticles} matching articles`,
                )}
              </span>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => {
                  setQuery('');
                  setActiveChapter('all');
                }}
              >
                {t('필터 초기화', 'Reset filter')}
              </button>
            </div>
          )}
        </div>

        {visibleChapters.length === 0 ? (
          <div className={styles.emptyState}>
            <p>
              {t(
                '검색어와 일치하는 조항이 없습니다.',
                'No regulation articles matched your search.',
              )}
            </p>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => {
                setQuery('');
                setActiveChapter('all');
              }}
            >
              {t('전체 규정 다시 보기', 'Show all regulations')}
            </button>
          </div>
        ) : (
          <div className={styles.chaptersStack}>
            {visibleChapters.map((chapter) => {
              const firstNum = chapter.articles[0]?.numberKo ?? '';
              const lastNum = chapter.articles[chapter.articles.length - 1]?.numberKo ?? '';
              const rangeLabel =
                firstNum && lastNum && firstNum !== lastNum
                  ? `${firstNum}~${lastNum}`
                  : firstNum;

              return (
                <section
                  key={chapter.id}
                  id={chapter.id}
                  className={styles.chapterCard}
                  aria-labelledby={`${chapter.id}-title`}
                >
                  <header className={styles.chapterHeader}>
                    <div className={styles.chapterTitleGroup}>
                      <span className={styles.chapterLabel}>
                        {language === 'ko'
                          ? chapter.isAddendum
                            ? 'ADDENDUM'
                            : chapter.labelKo
                          : chapter.labelEn}
                      </span>
                      <h3 id={`${chapter.id}-title`} className={styles.chapterTitle}>
                        {language === 'ko' ? chapter.titleKo : chapter.titleEn}
                      </h3>
                    </div>
                    {rangeLabel && <span className={styles.chapterRange}>{rangeLabel}</span>}
                  </header>

                  <div className={styles.articleList}>
                    {chapter.articles.map((article) => (
                      <article key={article.id} id={article.id} className={styles.article}>
                        <div className={styles.articleHeader}>
                          <h4 className={styles.articleHeading}>
                            {language === 'ko' ? article.headingKo : article.headingEn}
                          </h4>
                          {language === 'en' && (
                            <p className={styles.articleHeadingSub}>{article.headingKo}</p>
                          )}
                        </div>

                        <div className={styles.clauseList}>
                          {article.clauses.map((clause, clauseIndex) => (
                            <div key={`${article.id}-c-${clauseIndex}`}>
                              {clause.marker ? (
                                <div className={styles.clauseRow}>
                                  <span className={styles.clauseMarker} aria-hidden="true">
                                    {clause.marker}
                                  </span>
                                  <div className={styles.clauseBody}>
                                    <p className={styles.clauseText}>{clause.textKo}</p>
                                    {clause.items.length > 0 && (
                                      <ol className={styles.subItemList}>
                                        {clause.items.map((item, itemIndex) => (
                                          <li
                                            key={`${article.id}-c-${clauseIndex}-i-${itemIndex}`}
                                            className={styles.subItem}
                                          >
                                            <span className={styles.subMarker} aria-hidden="true">
                                              {item.marker}
                                            </span>
                                            <span className={styles.subText}>{item.textKo}</span>
                                          </li>
                                        ))}
                                      </ol>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <p className={styles.clausePlain}>{clause.textKo}</p>
                                  {clause.items.length > 0 && (
                                    <ol className={styles.subItemList}>
                                      {clause.items.map((item, itemIndex) => (
                                        <li
                                          key={`${article.id}-c-${clauseIndex}-i-${itemIndex}`}
                                          className={styles.subItem}
                                        >
                                          <span className={styles.subMarker} aria-hidden="true">
                                            {item.marker}
                                          </span>
                                          <span className={styles.subText}>{item.textKo}</span>
                                        </li>
                                      ))}
                                    </ol>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <aside className={styles.supportStrip}>
          <div className={styles.supportCopy}>
            <h3>{t('신고 · 이의신청 및 피해 복구', 'Reports, Appeals & Damage Recovery')}</h3>
            <p>
              {t(
                '규정 위반 신고 및 제재 이의신청은 문의 페이지를 통해 비공개로 접수해 주세요. 피해 복구 기준은 복구 가이드라인에서 확인할 수 있습니다.',
                'Submit rule violation reports and sanction appeals privately through the Support page. See the Recovery Guidelines for restoration criteria.',
              )}
            </p>
          </div>
          <div className={styles.supportActions}>
            <Link href="/support" className={styles.jumpPillPrimary}>
              {t('문의 페이지로 이동', 'Open Support Page')} →
            </Link>
            <Link href="/recovery-guidelines" className={styles.jumpPill}>
              {t('피해 복구 가이드라인', 'Recovery Guidelines')}
            </Link>
          </div>
        </aside>
      </section>
    </DocsLayout>
  );
}
