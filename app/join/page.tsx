'use client';

import Link from 'next/link';
import ConnectionGuide from '../components/ConnectionGuide';
import GuideHeader from '../components/GuideHeader';
import DocsLayout from '../components/DocsLayout';
import { useLanguage } from '../components/LanguageProvider';
import { joinConnectionGuide } from '../shared/siteContent.mjs';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';
import styles from '../styles/policy.module.css';

export default function JoinServerPage() {
  const { t } = useLanguage();
  const group = getServerGroupPresentation();

  return (
    <DocsLayout
      toc={[
        { id: 'connection-status', labelKo: '서버 접속 현황', labelEn: 'Server status' },
        { id: 'legacy-connection', labelKo: '에디션별 접속 안내', labelEn: 'Edition guide' },
        { id: 'before-playing', labelKo: '플레이 전 확인', labelEn: 'Before playing' },
      ]}
    >
      <GuideHeader
        eyebrow="STIMEMC / JOIN"
        titleKo={group.joinTitleKo}
        titleEn={group.joinTitleEn}
        descriptionKo={group.joinDescriptionKo}
        descriptionEn={group.joinDescriptionEn}
      />
      <ConnectionGuide />

      <section data-scroll-reveal id="legacy-connection" className={styles.sectionCanvas}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>{t('26.4 Terralith 야생 접속 안내', '26.4 Terralith Survival Guide')}</p>
            <h2 className={styles.sectionHeading}>{t('에디션별 접속 & 플레이 안내', 'Edition & Gameplay Guide')}</h2>
          </div>

          <p className={styles.sectionLead}>
            {t(
              '오픈 시 Java와 Bedrock(모바일·Windows) 접속 주소가 상단에 공개됩니다.',
              'Java and Bedrock (mobile & Windows) addresses will appear above at launch.',
            )}
          </p>
          <div className={styles.timelineGrid}>
            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Java Edition (PC)</p>
              <h3 className={styles.timelineTitle}>{t('자바 에디션 접속 방법', 'Java Connection')}</h3>
              <p className={styles.timelineText}>{t(joinConnectionGuide.javaKo, joinConnectionGuide.javaEn)}</p>
            </article>

            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Bedrock Edition (Mobile / Windows)</p>
              <h3 className={styles.timelineTitle}>{t('베드락 에디션 접속 방법', 'Bedrock Connection')}</h3>
              <p className={styles.timelineText}>
                {t(
                  '• 현재 공개 접속 가능한 서버가 없습니다.\n\n모바일(Android·iOS)과 Windows에서 자바 계정 없이 바로 접속 가능합니다(최대 12청크, 네더 지붕 건축 지원).\n※ 콘솔(Switch·PS·Xbox)은 멀티플레이 서버 수동 입력이 불가해 지원하지 않습니다.',
                  '• No public server is currently open.\n\nJoin from mobile (Android/iOS) or Windows without a Java account (up to 12 chunks, nether-roof building supported).\nNote: Consoles (Switch/PS/Xbox) are not supported because manual server entry is unavailable.',
                )}
              </p>
            </article>

            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Rules, Voice & Safety</p>
              <h3 className={styles.timelineTitle}>{t('시야 · 보이스 · 테러 복구', 'View Distance, Voice & Safety')}</h3>
              <p className={styles.timelineText}>
                {t(
                  '• 정품 계정 자유 접속(화이트리스트 없음) · 1인 수면 · 스폰 보호 해제\n\nJava PC는 시야 8~32청크 조절과 선택 보이스(Simple Voice Chat)를 지원하며, Ledger 기록으로 테러 시 빠르게 복구합니다.',
                  '• Open access (online-mode=true) · 1-player sleep · open spawn\n\nJava PC supports 8–32 chunk view distance and optional Simple Voice Chat, with Ledger rollback for grief recovery.',
                )}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section data-scroll-reveal id="before-playing" className={`${styles.sectionCanvas} ${styles.ctaSection}`}>
        <div className={styles.sectionContent}>
          <h2 className={styles.sectionHeading}>
            {t('플레이 전 규칙을 꼭 확인해 주세요', 'Please check the rules before playing')}
          </h2>
          <p className={styles.sectionLead}>
            {t(
              '함께 오래 즐기는 야생 서버이므로 서로의 건축물·소유물 존중과 기본 규칙만 지켜주시면 됩니다.',
              'Just respect other players’ builds, property, and our shared guidelines.',
            )}
          </p>
          <Link href="/rules" className={styles.buttonOutline}>
            {t('서버 규칙 확인하기', 'View Server Rules')}
          </Link>
        </div>
      </section>
    </DocsLayout>
  );
}
