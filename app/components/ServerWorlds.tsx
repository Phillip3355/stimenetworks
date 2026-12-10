'use client';
import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import useMotionPreference from './useMotionPreference';
import { getServerPresentation, getServerGroupPresentation, servers } from '../shared/serverGroup.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/server-worlds.module.css';

export default function ServerWorlds({ reveal = false }: { reveal?: boolean }) {
  const { t } = useLanguage();
  const group = getServerGroupPresentation();
  const scene = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start end', 'end start'] });
  const first = useTransform(scrollYProgress, [0, 0.35], [28, 0]);
  return (
    <section ref={scene} className={styles.scene} aria-labelledby="worlds-title">
      <div className={styles.stage}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>STIMEMC · UNIFIED SERVER</p>
          <h2 id="worlds-title">{t('하나의 26.4 야생 서버로 통합 운영합니다.', 'One unified 26.4 survival server.')}</h2>
          <p>{t(group.worldsKo, group.worldsEn)}</p>
        </header>
        <div className={styles.brandRail}>
          <span>StimeMC</span>
          <span><span className={styles.brandFull}>26.4 TERRALITH </span>SURVIVAL</span>
        </div>
        <div className={styles.worldList}>
          {servers.map((server) => {
            const presentation = getServerPresentation(server);
            const displayName =
              server.nameKo || server.nameEn ? t(server.nameKo ?? server.name, server.nameEn ?? server.name) : server.name;
            return (
              <motion.article key={server.id} className={styles.panel} style={reveal && !reduced ? { y: first } : undefined}>
                <figure className={styles.visual}>
                  <Image
                    src="/image copy 8.png"
                    alt={t('이전 StimeMC 월드의 참고 이미지', 'Reference image from an earlier StimeMC world')}
                    fill
                    sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) calc(100vw - 64px), (max-width: 1344px) 58vw, 780px"
                  />
                  <figcaption>{t('참고 이미지 · 실제 26.4 맵과 다를 수 있습니다', 'Reference image · actual 26.4 map will differ')}</figcaption>
                </figure>
                <div className={styles.panelCopy}>
                  <div className={styles.panelTop}>
                    <span className={styles.panelIdentity}><span>{server.type}</span></span>
                    <span className={styles.status}>{presentation.label}</span>
                  </div>
                  <h3>{displayName}</h3>
                  <p className={styles.state}>{t(presentation.statusKo, presentation.statusEn)}</p>
                  <p className={styles.description}>{t(server.descriptionKo, server.descriptionEn)}</p>
                  <p className={styles.direction}>{t(server.directionKo[0], server.directionEn[0])}</p>
                  <p className={styles.badge}>JAVA × BEDROCK / {server.crossplay}</p>
                  <div className={styles.linkRow}>
                    <Link href="/join" className={styles.link}>
                      {t('접속 안내 보기', 'Connection guide')} <span aria-hidden="true">↗</span>
                    </Link>
                    <Link href="/map" className={styles.linkSecondary}>
                      {t('실시간 월드 맵', 'Live World Map')} <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
