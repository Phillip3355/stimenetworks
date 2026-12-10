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
  const displayName = language === 'ko' ? slot.nameKo ?? slot.name : slot.nameEn ?? slot.name;

  return (
    <main className={styles.main}>
      <header className={styles.slotHero}>
        <AsciiBackground
          preset="ambient"
          scene="blocks"
          brightness={0.28}
          safeZone="left"
          className={styles.slotHeroAscii}
        />
        <div className={styles.slotHeroScrim} aria-hidden="true" />
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label={t('현재 위치', 'Breadcrumb')}>
            <Link href="/">StimeMC</Link>
            <Link href="/servers">{t('서버 소개', 'Server')}</Link>
            <span aria-current="page">{displayName}</span>
          </nav>

          <p className={styles.eyebrow}>
            {t(slot.classificationKo, slot.classificationEn)}
          </p>
          <h1>{displayName}</h1>
          <p className={styles.state}>{t(slot.statusKo, slot.statusEn)}</p>
          <p className={styles.lead}>
            {t(
              slot.summaryKo ??
                'StimeMC의 단일 통합 26.4 Terralith 크로스플레이 야생 서버입니다. PC(Java)와 모바일·콘솔(Bedrock)이 모드 없이 함께 플레이하며, 투명한 규칙과 업데이트로 운영합니다.',
              slot.summaryEn ??
                'StimeMC’s unified 26.4 Terralith crossplay survival server for Java PC and Bedrock mobile/console players—no client mods required, backed by open rules and updates.',
            )}
          </p>
          <p className={styles.badge}>JAVA × BEDROCK · TERRALITH 26.4 · FABRIC</p>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.readingLayout}>
          <div>
            {slot.sections.map((section) => (
              <section
                key={section.id}
                id={`slot-${section.id}`}
                data-scroll-reveal
                className={styles.section}
                aria-labelledby={`slot-heading-${section.id}`}
              >
                <p className={styles.eyebrow}>STIMEMC / {section.id.toUpperCase()}</p>
                <h2 id={`slot-heading-${section.id}`}>{t(section.labelKo, section.labelEn)}</h2>
                <div className={styles.slotPlaceholderBox}>
                  <span className={styles.slotPlaceholderState}>{t(section.stateKo, section.stateEn)}</span>
                  <p className={styles.slotPlaceholderHint}>
                    {section.id === 'overview'
                      ? t(
                          'Terralith 오버월드(Y:-64~320) + 26.4 지하 바이옴 · Java 25 ZGC · Moonrise 엔진 · 베드락 네더 지붕 건축 지원.',
                          'Terralith overworld (Y:-64 to 320) + 26.4 underground biomes · Java 25 ZGC · Moonrise engine · Bedrock nether-roof building.',
                        )
                      : section.id === 'rules'
                        ? t(
                            '레드스톤/공장 바닐라 그대로(simulation-distance=8), 1인 수면, 스폰 보호 해제, 근접 보이스 선택 설치, Ledger 블록·상자 기록으로 테러 복구.',
                            'Vanilla redstone and farms (simulation-distance=8), 1-player sleep, open spawn, optional voice chat, and Ledger grief rollback.',
                          )
                        : t(
                            '현재 26.3 테스트 서버(20.0 TPS · 0.06ms MSPT)에서 안정성을 검증 중이며, 26.4 준비가 끝나면 Java와 Bedrock 접속 주소를 공개합니다.',
                            'Currently validating stability on our 26.3 test server (20.0 TPS / 0.06ms MSPT); Java and Bedrock addresses will be published once 26.4 is ready.',
                          )}
                  </p>
                </div>
              </section>
            ))}

            <section data-scroll-reveal className={styles.section} aria-labelledby="slot-related-title">
              <p className={styles.eyebrow}>COMMUNITY · UPDATES · RULES</p>
              <h2 id="slot-related-title">{t('규칙, 업데이트, 1:1 문의', 'Rules, updates & support')}</h2>
              <p>
                {t(
                  '서버 규칙, 테러 복구 기준, 날짜별 업데이트 기록과 1:1 문의를 모두 공개해 두고 있습니다.',
                  'Server rules, grief recovery guidelines, chronological updates, and 1:1 support are always open.',
                )}
              </p>
              <div className={styles.actions}>
                <Link href="/rules">{t('서버 규칙', 'Server rules')} ↗</Link>
                <Link href="/updates">{t('업데이트 기록', 'Updates')} ↗</Link>
                <Link href="/news">{t('공지·소식', 'News')} ↗</Link>
                <Link href="/support">{t('1:1 문의', 'Contact support')} ↗</Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
