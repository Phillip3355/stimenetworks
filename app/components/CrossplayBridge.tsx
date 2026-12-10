'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import useMotionPreference from './useMotionPreference';
import { getServerPresentation, servers } from '../shared/serverGroup.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/crossplay-bridge.module.css';

export default function CrossplayBridge({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const reduced = useMotionPreference();
  const scene = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start end', 'end start'] });
  const javaX = useTransform(scrollYProgress, [0, 0.3], [-24, 0]);
  const bedrockX = useTransform(scrollYProgress, [0, 0.3], [24, 0]);
  const bridgeScale = useTransform(scrollYProgress, [0, 0.3], [0.65, 1]);
  const hasPlanned = servers.some((server) => getServerPresentation(server).planned);
  return (
    <section ref={scene} className={compact ? `${styles.section} ${styles.compact}` : styles.section} aria-labelledby="crossplay-title">
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>JAVA × BEDROCK CROSSPLAY</p>
          <h2 id="crossplay-title">JAVA <span>×</span> BEDROCK</h2>
          <p className={styles.promise}>{t('26.4 Terralith 크로스플레이 야생 서버.', '26.4 Terralith crossplay survival server.')}</p>
          <p className={styles.description}>
            {t(
              '별도 모드 없이 PC(Java)와 모바일·콘솔(Bedrock)이 Playit 터널과 Geyser/Floodgate를 통해 같은 야생 월드에서 만납니다.',
              'Java PC and Bedrock mobile/console players meet in the same survival world via Playit tunnels and Geyser/Floodgate—no client mods needed.',
            )}
          </p>
        </header>
        <div className={styles.diagram} aria-label={t('StimeMC 크로스플레이 연결 구조', 'StimeMC crossplay connection structure')}>
          <div className={styles.editions}>
            {['Java', 'Bedrock'].map((edition, index) => (
              <motion.div key={edition} className={styles.edition} style={reduced ? undefined : { x: index ? bedrockX : javaX }}>
                <span className={styles.editionMark} aria-hidden="true">{index ? 'B' : 'J'}</span>
                <h3>{edition}</h3>
                <p>
                  {index
                    ? t('Geyser + Floodgate · 네더 지붕 건축 · 최대 12청크', 'Geyser + Floodgate · nether roof · up to 12 chunks')
                    : t('바닐라 클라이언트 · TCP 25565 · 8~32청크 · 보이스 선택', 'Vanilla client · TCP 25565 · 8–32 chunks · optional voice')}
                </p>
              </motion.div>
            ))}
          </div>
          <motion.div aria-hidden="true" className={styles.convergence} style={reduced ? undefined : { scaleX: bridgeScale }} />
          <div className={styles.bridge}>
            <span>FABRIC + PLAYIT</span>
            <p>{t('Moonrise · Java 25 ZGC · Geyser/Floodgate · Jarvis', 'Moonrise · Java 25 ZGC · Geyser/Floodgate · Jarvis')}</p>
          </div>
          <div className={styles.stem} aria-hidden="true" />
          <p className={styles.group}>STIMEMC / {t('통합 서버', 'Unified server')}</p>
          <div className={styles.worlds}>
            {servers.map((server) => {
              const presentation = getServerPresentation(server);
              const displayName =
                server.nameKo || server.nameEn ? t(server.nameKo ?? server.name, server.nameEn ?? server.name) : server.name;
              return (
                <Link key={server.id} href={server.href}>
                  <strong>{displayName}</strong>
                  <span>
                    {presentation.planned
                      ? t('26.4 Terralith 야생 · 오픈 준비 중', '26.4 Terralith Survival · Pre-launch')
                      : presentation.preparing
                        ? t('CURRENT · 운영 준비 중', 'CURRENT · Preparing')
                        : `${presentation.active ? 'CURRENT' : 'STATUS'} · ${t(presentation.statusKo, presentation.statusEn)}`}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
        <div className={styles.note}>
          <p>
            {hasPlanned
              ? t(
                  'Playit 3-터널(TCP 25565 · Voice 24454 · Bedrock 19132)과 Fabric 0.20.1 · Java 25 ZGC 기반으로 운영합니다. 26.4 준비가 끝나면 접속 주소가 공개됩니다.',
                  'Runs on Playit 3-tunnel (TCP 25565, Voice 24454, Bedrock 19132) with Fabric 0.20.1 and Java 25 ZGC. Addresses publish once 26.4 is ready.',
                )
              : t(
                  'Playit 3-터널과 Fabric 0.20.1 · Java 25 ZGC · Geyser/Floodgate 기반으로 운영합니다.',
                  'Runs on Playit 3-tunnel with Fabric 0.20.1, Java 25 ZGC, and Geyser/Floodgate.',
                )}
          </p>
          <Link href="/server-mechanism">
            {t('서버 구조 보기', 'See server setup')} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
