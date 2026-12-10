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
                '별도 모드 없이 PC(Java)와 모바일·콘솔(Bedrock)이 함께 즐기는 26.4 Terralith 크로스플레이 야생 서버입니다. 바닐라 레드스톤과 공장은 그대로 두고, 투명한 규칙과 업데이트로 운영합니다.',
                'A Minecraft 26.4 Terralith crossplay survival server where Java PC and Bedrock mobile/console players play together—no mods required. Vanilla redstone and farms stay intact, backed by open rules and updates.',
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
