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
  const javaX = useTransform(scrollYProgress, [0, .3], [-24, 0]);
  const bedrockX = useTransform(scrollYProgress, [0, .3], [24, 0]);
  const bridgeScale = useTransform(scrollYProgress, [0, .3], [.65, 1]);
  const hasPlanned = servers.some(server => getServerPresentation(server).planned);
  return (
    <section ref={scene} className={compact ? `${styles.section} ${styles.compact}` : styles.section} aria-labelledby="crossplay-title">
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>RUST CORE · CUSTOM PROTOCOL</p>
          <h2 id="crossplay-title">JAVA <span>×</span> BEDROCK</h2>
          <p className={styles.promise}>{t('외부 브리지 없이, 하나의 Rust 코어로.', 'One Rust core. No external bridge.')}</p>
          <p className={styles.description}>{t('StimeMC는 Geyser 같은 외부 번역 계층 없이 자체 프로토콜 구현으로 Java와 Bedrock 플레이어를 직접 연결합니다.', 'StimeMC connects Java and Bedrock players directly through a custom Rust protocol, without external Geyser bridges.')}</p>
        </header>
        <div className={styles.diagram} aria-label={t('StimeMC 자체 프로토콜 크로스플레이 개념', 'StimeMC native protocol crossplay concept')}>
          <div className={styles.editions}>
            {['Java', 'Bedrock'].map((edition, index) => (
              <motion.div key={edition} className={styles.edition} style={reduced ? undefined : { x: index ? bedrockX : javaX }}>
                <span className={styles.editionMark} aria-hidden="true">{index ? 'B' : 'J'}</span><h3>{edition}</h3>
                <p>{index ? t('자체 프로토콜로 코어에 직접 연결', 'Direct connection via native protocol') : t('표준 Java 클라이언트로 직접 접속', 'Standard Java client connection')}</p>
              </motion.div>
            ))}
          </div>
          <motion.div aria-hidden="true" className={styles.convergence} style={reduced ? undefined : { scaleX: bridgeScale }} />
          <div className={styles.bridge}><span>RUST CORE</span><p>{t('자체 Java × Bedrock 프로토콜 계층', 'In-house Java × Bedrock protocol')}</p></div>
          <div className={styles.stem} aria-hidden="true" />
          <p className={styles.group}>STIMEMC / {t('서버 구성', 'Server spaces')}</p>
          <div className={styles.worlds}>{servers.map((server) => {
            const presentation = getServerPresentation(server);
            const displayName = server.nameKo || server.nameEn ? t(server.nameKo ?? server.name, server.nameEn ?? server.name) : server.name;
            return <Link key={server.id} href={server.href}><strong>{displayName}</strong><span>{presentation.planned ? t('PRE-LAUNCH · ???', 'PRE-LAUNCH · ???') : presentation.legacy ? t('LEGACY · 비공개 지향', 'LEGACY · Private-leaning') : presentation.preparing ? t('CURRENT · 운영 준비 중', 'CURRENT · Preparing') : `${presentation.active ? 'CURRENT' : 'STATUS'} · ${t(presentation.statusKo, presentation.statusEn)}`}</span></Link>;
          })}</div>
        </div>
        <div className={styles.note}><p>{hasPlanned ? t('외부 프록시를 거치지 않는 Rust 코어 기반 자체 프로토콜 개념도입니다. 신규 서버의 세부 정보는 운영 전까지 ???로 유지됩니다.', 'Concept diagram of the Rust native protocol without external proxies. Pre-launch New Server details remain ??? until confirmed.') : t('외부 프록시를 거치지 않는 Rust 코어 기반 자체 프로토콜 개념도입니다.', 'Concept diagram of the Rust native protocol without external proxies.')}</p><Link href="/server-mechanism">{t('Rust 아키텍처 알아보기', 'Explore the Rust architecture')} <span aria-hidden="true">↗</span></Link></div>
      </div>
    </section>
  );
}
