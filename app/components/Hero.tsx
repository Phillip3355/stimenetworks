'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/hero.module.css';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className={styles.heroSection} aria-labelledby="home-title">
      <AsciiBackground
        preset="hero"
        className={styles.asciiLayer}
      />
      <div className={styles.readabilityScrim} aria-hidden="true" />

      <div className={styles.frameDecor} aria-hidden="true">
        <span className={styles.cornerTL} />
        <span className={styles.cornerTR} />
        <span className={styles.cornerBL} />
        <span className={styles.cornerBR} />
        <span className={styles.tickLeft}>+</span>
        <span className={styles.tickRight}>+</span>
      </div>

      <div className={styles.content}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowIndex}>001</span>
            <span className={styles.eyebrowSlash} aria-hidden="true">/</span>
            <span>STIME NETWORKS · MINECRAFT SERVER GROUP</span>
          </p>
          <span className={styles.introRule} aria-hidden="true" />
          <h1 id="home-title" lang="en">
            Beyond the blocks.
          </h1>
          <p className={styles.subtitle}>
            {t(
              '여러 독립된 마인크래프트 세계를 하나의 정체성 아래 운영하는 StimeMC 서버 그룹.',
              'StimeMC is a Minecraft Server Group operating independent worlds under one network.',
            )}
          </p>
          <div className={styles.actions}>
            <a href="#servers" className={styles.action}>
              <span>{t('서버 둘러보기', 'EXPLORE SERVERS')}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <Link href="/join" className={styles.secondary}>
              <span>{t('접속 안내', 'JOIN GUIDE')}</span>
            </Link>
          </div>
        </div>
      </div>

      <a
        href="#servers"
        className={styles.scrollCue}
        aria-label={t('산하 서버 섹션으로 스크롤', 'Scroll to Servers section')}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <path d="M6 8L12 14L18 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 14L12 20L18 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}
