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
    <DocsLayout
      toc={[
        { id: 'crossplay-title', labelKo: 'Java × Bedrock', labelEn: 'Java × Bedrock' },
        { id: 'connection-flow-title', labelKo: '서버 기술 구성', labelEn: 'Server setup' },
        ...nodes.map((node) => ({ id: `connection-${node.id}`, labelKo: node.eyebrowKo, labelEn: node.eyebrowEn })),
      ]}
    >
      <GuideHeader
        eyebrow="STIMEMC / SERVER SETUP"
        titleKo="26.4 Terralith 야생 서버 구조"
        titleEn="How the 26.4 Terralith server works"
        descriptionKo="레드스톤·공장·지형을 바닐라 그대로 유지하는 Fabric 0.20.1 + Java 25 ZGC 서버입니다. Java × Bedrock 크로스플레이, 시야 8~32청크 조절, 근접 보이스, Playit 3-터널, Jarvis 자동 점검 및 백업을 한 대의 Linux 호스트로 운영합니다."
        descriptionEn="A vanilla-faithful Fabric 0.20.1 + Java 25 ZGC survival server combining Java × Bedrock crossplay, 8–32 chunk view distance, optional proximity voice, Playit 3-tunnel routing, and Jarvis automated backups on one Linux host."
      />
      <CrossplayBridge compact />
      <section className={styles.technologySection} aria-labelledby="connection-flow-title">
        <header data-scroll-reveal className={styles.technologyIntro}>
          <div>
            <p className={styles.editorialLabel}>{t('기술 구성 상세', 'TECHNICAL DETAILS')}</p>
            <h2 id="connection-flow-title" className={styles.editorialHeading}>
              {t('Fabric 0.20.1 · Java 25 ZGC · Playit & Jarvis', 'Fabric 0.20.1 · Java 25 ZGC · Playit & Jarvis')}
            </h2>
          </div>
          <span className={styles.implementationTag}>FABRIC 0.20.1 · JAVA 25 ZGC · JARVIS</span>
        </header>
        <div className={styles.implementationNote}>
          <span className={styles.editorialLabel}>TEST SERVER · 2026-12-07</span>
          <p>
            {t(
              'mc-fabric-staging.service(26.3): 4.4일(379,610초) 연속 가동 · 20.0 TPS · 0.06ms MSPT · 힙 6.96% · ZGC 정지 ≤0.042ms. 26.4 출시 후 본 월드 생성·사전 로딩과 Playit 3-터널 등록을 마치고 오픈합니다.',
              'mc-fabric-staging (26.3): 4.4d (379,610s) uptime · 20.0 TPS · 0.06ms MSPT · 6.96% heap · ZGC pause ≤0.042ms. Public launch follows 26.4 release, world pregen, and Playit 3-tunnel setup.',
            )}
          </p>
        </div>

        <ol className={styles.technologyFlow} aria-label={t('StimeMC 서버 기술 구성', 'StimeMC server technical flow')}>
          {nodes.map((node) => (
            <li data-scroll-reveal className={styles.technologyNode} key={node.id} id={`connection-${node.id}`}>
              <article className={styles.technologyBody}>
                <div className={styles.technologyCopy}>
                  <p className={styles.editorialLabel}>{isKorean ? node.eyebrowKo : node.eyebrowEn}</p>
                  <h3>{isKorean ? node.titleKo : node.titleEn}</h3>
                  <p>{isKorean ? node.descriptionKo : node.descriptionEn}</p>
                </div>
                <ul className={styles.technologyPoints}>
                  {(isKorean ? node.pointsKo : node.pointsEn).map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </DocsLayout>
  );
}
