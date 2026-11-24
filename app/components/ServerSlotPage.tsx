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
  sections: readonly SlotSectionItem[];
}

export default function ServerSlotPage({ slot }: { slot: ServerSlotConfig }) {
  const { language, t } = useLanguage();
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
          scene={slot.id === 'stime-legacy' ? 'voxel' : 'planet'}
          brightness={0.28}
          safeZone="left"
          className={styles.slotHeroAscii}
        />
        <div className={styles.slotHeroScrim} aria-hidden="true" />
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label={t('현재 위치', 'Breadcrumb')}>
            <Link href="/">StimeMC</Link>
            <Link href="/servers">{t('서버 그룹', 'Servers')}</Link>
            <span aria-current="page">{displayName}</span>
          </nav>

          <p className={styles.eyebrow}>
            {slot.index} / {t(slot.classificationKo, slot.classificationEn)}
          </p>
          <h1>{displayName}</h1>
          <p className={styles.state}>{t(slot.statusKo, slot.statusEn)}</p>
          <p className={styles.lead}>
            {slot.id === 'stime-legacy'
              ? t(
                  '기존 StimeMC 서버를 Stime Legacy로 분류하여 관리하는 개별 서버 페이지 슬롯입니다. 확정된 소개, 규칙, 접속 방법은 아래 영역에 순차적으로 채워집니다.',
                  'Dedicated server route classifying the original StimeMC server as Stime Legacy. Confirmed overview, rules, and connection guidance will be populated in the slots below.',
                )
              : t(
                  '독립적인 브랜드와 운영 체계를 갖춘 신규 산하 서버의 개별 페이지 슬롯입니다. 확정되지 않은 정보는 임의로 작성하지 않으며, 공식 확정 후 순차 공개됩니다.',
                  'Dedicated server route reserved for StimeMC’s new affiliated server with an independent brand and operating structure. Unconfirmed details are intentionally left blank until officially announced.',
                )}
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
            <Link href="/servers">{t('서버 그룹 전체', 'All servers')} ↗</Link>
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
                    {t(
                      '이 섹션은 개별 서버 전용 콘텐츠를 배치하기 위한 구조 슬롯입니다. 실제 내용 확정 시 본 영역이 업데이트됩니다.',
                      'This section is a structural placeholder reserved for this server’s dedicated content once finalized.',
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
