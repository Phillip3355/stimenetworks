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
    <DocsLayout toc={[{ id: 'connection-status', labelKo: '서버 준비 현황', labelEn: 'Server status' }, { id: 'legacy-connection', labelKo: '기존 공개 가이드', labelEn: 'Published guide' }, { id: 'before-playing', labelKo: '플레이 전 확인', labelEn: 'Before playing' }]}>
      {/* 히어로 섹션 */}
      <GuideHeader eyebrow="STIMEMC / JOIN" titleKo={group.joinTitleKo} titleEn={group.joinTitleEn} descriptionKo={group.joinDescriptionKo} descriptionEn={group.joinDescriptionEn} />
      <ConnectionGuide />

      {/* 접속 스펙 및 가이드 카드 */}
      <section data-scroll-reveal id="legacy-connection" className={styles.sectionCanvas}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <p className={styles.eyebrow}>{t('기존 공개 가이드 · 아카이브', 'Published guide · Archive')}</p>
            <h2 className={styles.sectionHeading}>{t('기존 서버 접속 안내', 'Existing server connection guide')}</h2>
          </div>

          <p className={styles.sectionLead}>{t('현재 공개 접속 가능한 서버는 없으며, 아래 내용은 기존 공개 안내 형식의 참고용 가이드입니다. 신규 서버의 확정 접속 버전이나 주소가 아닙니다.', 'No public server is currently open. The instructions below are preserved as reference only and are not confirmed versions or addresses for the upcoming New Server.')}</p>
          <div className={styles.timelineGrid}>
            {/* Java 에디션 가이드 */}
            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Java Edition (PC)</p>
              <h3 className={styles.timelineTitle}>{t('자바 에디션 접속 방법', 'Java Connection')}</h3>
              <p className={styles.timelineText}>
                {t(
                  joinConnectionGuide.javaKo,
                  joinConnectionGuide.javaEn
                )}
              </p>
            </article>

            {/* Bedrock 에디션 가이드 */}
            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Bedrock Edition (PE / Win10 / Consoles)</p>
              <h3 className={styles.timelineTitle}>{t('베드락 에디션 접속 방법', 'Bedrock Connection')}</h3>
              <p className={styles.timelineText}>
                {t(
                  '• 현재 공개 접속 가능한 서버가 없습니다.\n\n모바일·Windows·콘솔 등 외부 서버 입력이 가능한 환경에서 Rust 자체 프로토콜로 직접 연결할 수 있도록 준비 중입니다. 공개 서버가 가동되면 확정 주소와 포트가 위 에디션 탭에 표시됩니다.',
                  '• No public server is currently open.\n\nDirect Bedrock connection via StimeMC’s in-house Rust protocol is in preparation for mobile, Windows, and console clients. Confirmed addresses and ports will appear in the status tabs above once a public server opens.'
                )}
              </p>
            </article>

            {/* 공지 및 문의 안내 */}
            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Notices & Support</p>
              <h3 className={styles.timelineTitle}>{t('공지 및 1:1 문의 안내', 'Notices & 1:1 Support')}</h3>
              <p className={styles.timelineText}>
                {t(
                  '• 모든 공식 안내는 웹사이트에서 바로 확인할 수 있습니다.\n\n서버 운영 소식과 신규 공지는 StimeMC 소식(/news)에 게시되며, 개별 질문이나 건의는 1:1 문의(/support)를 통해 직접 접수할 수 있습니다.',
                  '• All official announcements are published directly on the website.\n\nServer updates and official notices appear under StimeMC News (/news), and individual questions can be submitted directly through 1:1 Support (/support).'
                )}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 플레이 전 규칙 안내 섹션 */}
      <section data-scroll-reveal id="before-playing" className={`${styles.sectionCanvas} ${styles.ctaSection}`}>
        <div className={styles.sectionContent}>
          <h2 className={styles.sectionHeading}>
            {t('플레이 전 규칙을 꼭 확인해주세요!', 'Please check the rules before playing!')}
          </h2>
          <p className={styles.sectionLead}>
            {t(
              '누구나 편하게 참여하고 원하는 방식으로 플레이할 수 있도록 몇 가지 기본 규칙만 함께 지켜주세요. 기존 공개 규칙의 적용 범위를 확인하고, 새 서버의 별도 규칙 공개를 기다려 주세요.',
              'A few shared rules keep the server open and comfortable for everyone. Check the scope of the existing published rules and wait for dedicated rules for the new servers.'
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
