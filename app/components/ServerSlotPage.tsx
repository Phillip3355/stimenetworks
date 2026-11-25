'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/server-detail.module.css';

interface SlotSectionItem {
  id: string;
  labelKo: string;
  labelEn: string;
  stateKo: string;
  stateEn: string;
}

export interface ServerSlotConfig {
  id: string;
  index: string;
  slug: string;
  href: string;
  name: string;
  nameKo?: string;
  nameEn?: string;
  classificationKo: string;
  classificationEn: string;
  statusKo: string;
  statusEn: string;
  summaryKo?: string;
  summaryEn?: string;
  sections: readonly SlotSectionItem[];
}

export default function ServerSlotPage({ slot }: { slot: ServerSlotConfig }) {
  const { language, t } = useLanguage();
  const isLegacy = slot.id === 'stime-legacy';
  const displayName =
    slot.id === 'new-server'
      ? language === 'ko'
        ? slot.nameKo ?? slot.name
        : slot.nameEn ?? slot.name
      : slot.name;

  return (
    <main className={styles.main}>
      <header className={styles.slotHero}>
        <AsciiBackground
          preset="ambient"
          scene={isLegacy ? 'voxel' : 'blocks'}
          brightness={0.28}
          safeZone="left"
          className={styles.slotHeroAscii}
        />
        <div className={styles.slotHeroScrim} aria-hidden="true" />
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label={t('현재 위치', 'Breadcrumb')}>
            <Link href="/">StimeMC</Link>
            <Link href="/servers">{t('서버 구성', 'Servers')}</Link>
            <span aria-current="page">{displayName}</span>
          </nav>

          <p className={styles.eyebrow}>
            {slot.index} / {t(slot.classificationKo, slot.classificationEn)}
          </p>
          <h1>{displayName}</h1>
          <p className={styles.state}>{t(slot.statusKo, slot.statusEn)}</p>
          <p className={styles.lead}>
            {isLegacy
              ? t(
                  '기존 StimeMC 월드의 맥락과 커뮤니티 기록을 차분히 보존하는 레거시 공간입니다. 신규 공개 참여나 가입을 유도하지 않는 비공개 지향 운영 방향을 유지합니다.',
                  'A legacy space quietly preserving the continuity and community records of earlier StimeMC worlds, operated closer to a private community without open recruitment.',
                )
              : t('???', '???')}
          </p>
          <p className={styles.badge}>ROUTE / {slot.href}</p>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.readingLayout}>
          <nav className={styles.localNav} aria-label={t('서버 페이지 목차', 'Server page sections')}>
            <span>{displayName}</span>
            {slot.sections.map((section) => (
              <a key={section.id} href={`#slot-${section.id}`}>
                {t(section.labelKo, section.labelEn)}
              </a>
            ))}
            <Link href="/servers">{t('서버 현황 전체', 'All servers')} ↗</Link>
          </nav>

          <div>
            {slot.sections.map((section, idx) => (
              <section
                key={section.id}
                id={`slot-${section.id}`}
                data-scroll-reveal
                className={styles.section}
                aria-labelledby={`slot-heading-${section.id}`}
              >
                <p className={styles.eyebrow}>0{idx + 1} / {t(section.labelKo, section.labelEn)}</p>
                <h2 id={`slot-heading-${section.id}`}>{t(section.labelKo, section.labelEn)}</h2>
                <div className={styles.slotPlaceholderBox}>
                  <span className={styles.slotPlaceholderState}>{t(section.stateKo, section.stateEn)}</span>
                  <div className={styles.slotPlaceholderLines} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <p className={styles.slotPlaceholderHint}>
                    {isLegacy
                      ? t(
                          '비공개 지향 운영 성격상 공개 접속 정보나 별도 모집 안내는 제공하지 않습니다.',
                          'Due to its private-leaning nature, public access instructions or open recruitment notices are not published here.',
                        )
                      : t(
                          '??? — 운영 전 단계이므로 확정된 정보가 공개되기 전까지 비워 둡니다.',
                          '??? — Pre-launch: details remain blank until officially confirmed.',
                        )}
                  </p>
                </div>
              </section>
            ))}

            <section data-scroll-reveal className={styles.section} aria-labelledby="slot-related-title">
              <p className={styles.eyebrow}>04 / STIMEMC GROUP</p>
              <h2 id="slot-related-title">{t('공통 안내 및 지원', 'Shared guidance & support')}</h2>
              <p>
                {t(
                  '그룹 전체 소식, 기존 공개 규칙, 1:1 문의 시스템은 기존과 동일하게 이용할 수 있습니다.',
                  'Group-wide announcements, existing published rules, and the 1:1 support system remain available as usual.',
                )}
              </p>
              <div className={styles.actions}>
                <Link href="/">{t('홈으로 돌아가기', 'Back to home')} ↗</Link>
                <Link href="/news">{t('StimeMC 소식', 'StimeMC news')} ↗</Link>
                <Link href="/rules">{t('기존 공개 규칙', 'Published rules')} ↗</Link>
                <Link href="/support">{t('1:1 문의', 'Contact support')} ↗</Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
