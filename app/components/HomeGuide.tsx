'use client';
import Link from 'next/link';
import { useLanguage } from './LanguageProvider';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';
import styles from '../styles/home-sections.module.css';

export default function HomeGuide() {
  const { t } = useLanguage();
  const group = getServerGroupPresentation();
  return (
    <section data-scroll-reveal className={`${styles.section} ${styles.guide}`} aria-labelledby="home-guide-title">
      <div className={styles.container}>
        <p className={styles.eyebrow}>STIMEMC · 26.4 TERRALITH</p>
        <h2 id="home-guide-title">
          {t(
            group.hasActive ? 'StimeMC 26.4 Terralith 야생 서버' : '26.4 Terralith 야생 오픈 준비 중',
            group.hasActive ? 'StimeMC 26.4 Terralith Survival' : 'Preparing 26.4 Terralith Survival',
          )}
        </h2>
        <p>
          {group.hasActive
            ? t(group.joinDescriptionKo, group.joinDescriptionEn)
            : t(
                'Java PC와 Bedrock 모바일·콘솔이 모드 없이 함께 즐기는 26.4 Terralith 크로스플레이 야생 서버입니다.',
                'A mod-free 26.4 Terralith crossplay survival server for Java PC and Bedrock mobile/console players.',
              )}
        </p>
        <div className={styles.actions}>
          <Link href="/servers" className={styles.primary}>
            {t('서버 소개 보기', 'Server details')} <span aria-hidden="true">↗</span>
          </Link>
          <Link href="/rules" className={styles.secondary}>
            {t('서버 규칙 보기', 'Server rules')} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
