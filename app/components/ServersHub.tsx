'use client';
import Link from 'next/link';
import Image from 'next/image';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';
import { useLanguage } from './LanguageProvider';
import ServerWorlds from './ServerWorlds';
import CrossplayBridge from './CrossplayBridge';
import styles from '../styles/server-detail.module.css';

export default function ServersHub() {
  const { t } = useLanguage();
  const group = getServerGroupPresentation();
  return (
    <main>
      <header className={styles.hubIntro}>
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label={t('현재 위치', 'Breadcrumb')}>
            <Link href="/">StimeMC</Link>
            <span aria-current="page">{t('서버 소개', 'Server')}</span>
          </nav>
          <div className={styles.hubCopy}>
            <div>
              <p className={styles.eyebrow}>STIMEMC · 26.4 TERRALITH</p>
              <h1>{t('26.4 Terralith 크로스플레이 야생', '26.4 Terralith crossplay survival.')}</h1>
            </div>
            <div>
              <p className={styles.lead}>{t(group.descriptionKo, group.descriptionEn)}</p>
              <p className={styles.badge}>JAVA × BEDROCK · TERRALITH 26.4 · FABRIC</p>
            </div>
          </div>
          <figure className={styles.hubVisual}>
            <Image
              src="/image copy 4.png"
              alt={t('노을 아래 이전 StimeMC 서버의 건축물', 'Player builds at sunset in an earlier StimeMC world')}
              fill
              priority
              sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1344px) calc(100vw - 64px), 1280px"
            />
            <figcaption>{t('이전 StimeMC 월드 스크린샷', 'Screenshot from an earlier StimeMC world')}</figcaption>
          </figure>
        </div>
      </header>
      <ServerWorlds />
      <CrossplayBridge />
    </main>
  );
}
