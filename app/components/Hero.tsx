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
                  하나의 네트워크,
                  <br />
                  <span className={styles.highlight}>Stime</span>의 세계들
                </>
              ) : (
                <>
                  A new frontier
                  <br />
                  in <span className={styles.highlight}>Stime</span> worlds
                </>
              )}
            </h1>
            <p className={styles.subtitle}>
              {t(
                'Geyser 같은 외부 브리지 없이 Rust 서버 코어와 자체 프로토콜로 Java와 Bedrock을 직접 연결하는 StimeMC입니다. 비공개 지향의 Stime Legacy와 운영 전 신규 서버로 구성됩니다.',
                'StimeMC connects Java and Bedrock directly through a native Rust server core and custom protocol—no external Geyser bridge. Organized around Stime Legacy and an upcoming New Server.',
              )}
            </p>
            <div className={styles.actions}>
              <a href="#servers" className={styles.primary}>
                {t('서버 둘러보기', 'Explore servers')}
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
              '실시간으로 형태가 변형되는 Stime Networks 컴퓨테이셔널 ASCII 아트워크',
              'Real-time morphing computational ASCII sculpture representing Stime Networks',
            )}
          />
        </div>
      </div>
    </section>
  );
}
