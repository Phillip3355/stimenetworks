'use client';

import dynamic from 'next/dynamic';
import { useLanguage } from '../components/LanguageProvider';
import styles from '../styles/map.module.css';

const MapViewerClient = dynamic(() => import('./MapViewerClient'), {
  ssr: false,
  loading: () => <MapLoadingFallback />,
});

function MapLoadingFallback() {
  const { t } = useLanguage();
  return (
    <section className={styles.loadingShell} aria-busy="true" aria-label="Loading live map">
      <div className={styles.loadingCard}>
        <p className={styles.loadingEyebrow}>STIMEMC · LIVE WORLD MAP</p>
        <p className={styles.loadingText}>
          {t('실시간 월드 맵 엔진을 불러오는 중입니다...', 'Loading live world map engine...')}
        </p>
      </div>
    </section>
  );
}

export default function MapPageShell() {
  return <MapViewerClient />;
}
