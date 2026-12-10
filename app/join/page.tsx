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
              'StimeMC 26.4 Terralith 크로스플레이 야생 서버 기준 안내입니다. 오픈이 완료되면 Java와 Bedrock 접속 주소가 상단에 바로 표시됩니다.',
              'Guide for StimeMC 26.4 Terralith crossplay survival. Java and Bedrock addresses will appear above once launch finishes.',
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
              <p className={styles.timelineDate}>Bedrock Edition (PE / Win10 / Consoles)</p>
              <h3 className={styles.timelineTitle}>{t('베드락 에디션 접속 방법', 'Bedrock Connection')}</h3>
              <p className={styles.timelineText}>
                {t(
                  '• 현재 공개 접속 가능한 서버가 없습니다.\n\n자바 계정이 없어도 모바일·Windows·콘솔에서 Geyser/Floodgate를 통해 바로 접속할 수 있습니다(오버월드 높이 정상 지원, 시야 최대 12청크, 네더 지붕 건축 지원). 26.4 오픈 시 주소와 포트가 위 에디션 탭에 공개됩니다.',
                  '• No public server is currently open.\n\nBedrock mobile, Windows, and console players can join via Geyser/Floodgate without a Java account (standard overworld height, up to 12-chunk view distance, nether-roof building supported). Address and port will publish above at 26.4 launch.',
                )}
              </p>
            </article>

            <article className={styles.timelineCard}>
              <span className={styles.cornerSquare} />
              <p className={styles.timelineDate}>Rules, Voice & Safety</p>
              <h3 className={styles.timelineTitle}>{t('시야 · 보이스 · 테러 복구', 'View Distance, Voice & Safety')}</h3>
              <p className={styles.timelineText}>
                {t(
                  '• 화이트리스트 없음(정품 계정 접속), 1인 수면 밤 스킵, 스폰 보호 해제가 적용됩니다.\n\n자바 PC는 Simple Voice Chat(선택)과 Distant Horizons·Bobby를 자유롭게 쓸 수 있고, 시야를 기본 8청크에서 최대 32청크까지 넓힐 수 있습니다. 모든 블록과 상자 변경 내역은 Ledger로 기록해 테러 시 복구합니다.',
                  '• Open access (online-mode=true), 1-player sleep, and open spawn apply by default.\n\nJava PC players may freely use optional Simple Voice Chat, Distant Horizons, or Bobby, and expand view distance from 8 up to 32 chunks. All block and chest activity is logged by Ledger for fast rollback.',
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
