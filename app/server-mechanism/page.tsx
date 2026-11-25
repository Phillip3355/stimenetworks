'use client';

import CrossplayBridge from '../components/CrossplayBridge';
import GuideHeader from '../components/GuideHeader';
import DocsLayout from '../components/DocsLayout';
import { useLanguage } from '../components/LanguageProvider';
import { serverMechanismFlow } from '../shared/siteContent.mjs';
import styles from '../styles/server-mechanism.module.css';

export default function ServerMechanism() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';
  const { nodes } = serverMechanismFlow;

  return (
    <DocsLayout toc={[{ id: 'crossplay-title', labelKo: 'Java × Bedrock', labelEn: 'Java × Bedrock' }, { id: 'connection-flow-title', labelKo: 'Rust 아키텍처 흐름', labelEn: 'Rust architecture flow' }, ...nodes.map((node) => ({ id: `connection-${node.id}`, labelKo: node.eyebrowKo, labelEn: node.eyebrowEn }))]}>
      <GuideHeader eyebrow="STIMEMC / ARCHITECTURE" titleKo="Geyser 없는 자체 프로토콜, Rust 서버 코어" titleEn="Native Rust core. In-house crossplay." descriptionKo="StimeMC는 ViaProxy·Geyser 같은 외부 브리지 없이 Rust로 구현된 서버 코어와 자체 프로토콜로 Java × Bedrock 크로스플레이를 처리합니다." descriptionEn="StimeMC handles Java × Bedrock crossplay directly inside a Rust server core using an in-house protocol—without external ViaProxy or Geyser bridges." />
      <CrossplayBridge compact />
      <section className={styles.technologySection} aria-labelledby="connection-flow-title">
          <header data-scroll-reveal className={styles.technologyIntro}>
            <div><p className={styles.editorialLabel}>{t('아키텍처 설계', 'CORE ARCHITECTURE')}</p>
            <h2 id="connection-flow-title" className={styles.editorialHeading}>{t('Rust 서버 코어와 자체 프로토콜 흐름', 'Rust core & custom protocol flow')}</h2></div>
            <span className={styles.implementationTag}>RUST CORE + CUSTOM PROTOCOL</span>
          </header>
          <div className={styles.implementationNote}><span className={styles.editorialLabel}>BENCHMARK STATUS / UNPUBLISHED</span><p>{t('본 문서는 외부 브리지 제거와 GC 없는 네이티브 실행을 지향하는 아키텍처 방향을 설명합니다. 실측 벤치마크 수치와 신규 서버의 지원 버전은 정식 가동 전까지 임의로 기재하지 않습니다.', 'This document describes the architecture direction toward zero external bridges and GC-free native execution. Measured benchmarks and confirmed game versions remain unpublished until launch.')}</p></div>

          <ol className={styles.technologyFlow} aria-label={t('StimeMC 아키텍처 흐름', 'StimeMC architecture flow')}>
            {nodes.map((node) => (
              <li data-scroll-reveal className={styles.technologyNode} key={node.id} id={`connection-${node.id}`}>
                <article className={styles.technologyBody}>
                  <div className={styles.technologyCopy}>
                    <p className={styles.editorialLabel}>{node.index} / {isKorean ? node.eyebrowKo : node.eyebrowEn}</p>
                    <h3>{isKorean ? node.titleKo : node.titleEn}</h3>
                    <p>{isKorean ? node.descriptionKo : node.descriptionEn}</p>
                  </div>
                  <ul className={styles.technologyPoints}>
                    {(isKorean ? node.pointsKo : node.pointsEn).map((point) => <li key={point}>{point}</li>)}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
      </section>
    </DocsLayout>
  );
}
