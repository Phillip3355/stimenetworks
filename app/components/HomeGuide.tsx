'use client';
import Link from 'next/link';
import { useLanguage } from './LanguageProvider';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';
import styles from '../styles/home-sections.module.css';

export default function HomeGuide() {
  const { t } = useLanguage();
  const group = getServerGroupPresentation();
  return <section data-scroll-reveal className={`${styles.section} ${styles.guide}`} aria-labelledby="home-guide-title"><div className={styles.container}><p className={styles.eyebrow}>YOUR NEXT WORLD</p><h2 id="home-guide-title">{t(group.hasActive ? '같이할 세계를 만나보세요.' : '서버 현황과 아키텍처 안내.', 'Server status and architecture.')}</h2><p>{group.hasActive ? t(group.joinDescriptionKo, group.joinDescriptionEn) : t('현재 공개 운영 중인 서버는 없으며, Stime Legacy(비공개 지향)와 신규 서버(운영 전 · ???)로 구성되어 있습니다.', 'No public server is currently live; StimeMC is organized around the private-leaning Stime Legacy and the pre-launch New Server (???).')}</p><div className={styles.actions}><Link href="/servers" className={styles.primary}>{t('서버 구성 살펴보기', 'Explore server status')} <span aria-hidden="true">↗</span></Link><Link href="/server-mechanism" className={styles.secondary}>{t('Rust 아키텍처 보기', 'Rust architecture')} <span aria-hidden="true">↗</span></Link></div></div></section>;
}
