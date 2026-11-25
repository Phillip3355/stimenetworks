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
                '별도의 클라이언트 모드 설치 없이 Java와 Bedrock이 함께 연결되는 StimeMC 마인크래프트 서버 그룹입니다. 독립된 세계와 검증된 서버 기술을 하나의 정체성 아래 운영합니다.',
                'StimeMC is a Minecraft server group connecting Java and Bedrock players without client mods—operating independent worlds under one engineered network.',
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
