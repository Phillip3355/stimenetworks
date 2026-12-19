'use client';

import Link from 'next/link';
import AsciiBackground from './ascii/AsciiBackground';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/hero.module.css';

export default function Hero() {
  const { language, t } = useLanguage();

  return (
    <section className={styles.heroSection} aria-labelledby="home-title">
      <div className={styles.heroGrid}>
        <div className={styles.copyColumn}>
          <div className={styles.intro}>
            <h1 id="home-title">
              {language === 'ko' ? (
                <>
                  26.4 Terralith
                  <br />
                  <span className={styles.highlight}>StimeMC</span> 야생
                </>
              ) : (
                <>
                  26.4 Terralith
                  <br />
                  <span className={styles.highlight}>StimeMC</span> Survival
                </>
              )}
            </h1>
            <p className={styles.subtitle}>
              {t(
                '모드 없이 Java PC와 Bedrock(모바일·Windows)이 함께하는 26.4 Terralith 야생 서버. 바닐라 레드스톤과 공장을 그대로 유지합니다.',
                'Mod-free 26.4 Terralith survival for Java PC and Bedrock (mobile & Windows), keeping vanilla redstone and farms intact.',
              )}
            </p>
            <div className={styles.actions}>
              <a href="#servers" className={styles.primary}>
                {t('서버 소개 보기', 'About the server')}
              </a>
              <Link href="/join" className={styles.secondary}>
                {t('접속 안내', 'Connection guide')}
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.artColumn}>
          <AsciiBackground
            preset="hero"
            className={styles.asciiStage}
            ariaLabel={t(
              'StimeMC 3D 블록 ASCII 그래픽',
              'StimeMC 3D block ASCII graphic',
            )}
          />
        </div>
      </div>
    </section>
  );
}
