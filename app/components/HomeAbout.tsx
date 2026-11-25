'use client';

import Link from 'next/link';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

const performancePrinciples = [
  {
    id: 'protocol',
    tag: 'PROTOCOL',
    labelKo: '직접 프로토콜',
    labelEn: 'Direct Protocol',
    titleKo: '외부 프록시 홉을 거치지 않는 연결 구조',
    titleEn: 'Connection path without external proxy hops',
    descriptionKo:
      'ViaProxy·Geyser 같은 중간 번역 계층을 두지 않고 Java와 Bedrock 패킷을 코어에서 직접 처리해, 이중 직렬화와 중계 지연을 줄이는 방향을 택했습니다.',
    descriptionEn:
      'Handling Java and Bedrock packets directly inside the server core eliminates external ViaProxy or Geyser translation hops, reducing serialization and relay overhead.',
  },
  {
    id: 'rust-core',
    tag: 'RUST CORE',
    labelKo: 'Rust 런타임',
    labelEn: 'Rust Runtime',
    titleKo: 'GC 멈춤 없는 예측 가능한 틱 유지 목표',
    titleEn: 'Targeting steady tick pacing without GC pauses',
    descriptionKo:
      '서버 코어를 Rust로 구현해 JVM 가비지 컬렉션(GC)으로 인한 순간 정지를 구조적으로 배제하고, 부하 상황에서도 안정적인 틱 처리를 지향합니다.',
    descriptionEn:
      'Built in Rust to avoid JVM stop-the-world garbage collection, aiming for predictable tick intervals and controlled memory behavior under load.',
  },
  {
    id: 'honest-metrics',
    tag: 'VERIFIED',
    labelKo: '투명한 검증',
    labelEn: 'Honest Metrics',
    titleKo: '실측 전 과장된 성능 수치 배제',
    titleEn: 'No fabricated speedup claims before profiling',
    descriptionKo:
      '정식 운영 환경에서의 계측이 완료되기 전까지 확인되지 않은 배수나 벤치마크 수치를 내세우지 않고, 프로토콜 안정성과 아키텍처 완성도에 집중합니다.',
    descriptionEn:
      'Until profiling is completed on live workloads, we avoid arbitrary multiplier claims and focus strictly on protocol compatibility and core stability.',
  },
];

export default function HomeAbout() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';

  return (
    <section id="about" className={`${styles.lightSection} ${styles.lightSectionBordered}`} aria-labelledby="home-about-title">
      <div className={styles.container}>
        <div className={styles.aboutSplit}>
          <div className={styles.aboutIntro}>
            <p className={styles.tealEyebrow}>{t('아키텍처와 퍼포먼스', 'Architecture & Performance')}</p>
            <h2 id="home-about-title">
              {t('더 적은 계층으로, 더 안정적인 서버 코어로', 'Fewer layers, engineered around a Rust core')}
            </h2>
            <p className={styles.aboutCopy}>
              {t(
                'StimeMC는 연혁을 앞세우기보다 앞으로 운영할 서버의 구조적 완성도에 집중합니다. Rust 기반 코어와 자체 크로스플레이 프로토콜로 오버헤드를 낮추는 방향을 설계하고 있습니다.',
                'Rather than dwelling on past timelines, StimeMC focuses on the engineering foundation of its next server—combining a Rust core with an in-house crossplay protocol to reduce overhead.',
              )}
            </p>
            <div className={styles.aboutActions}>
              <Link href="/server-mechanism" className={styles.tealPill}>
                {t('아키텍처 자세히 보기', 'Explore architecture')}
              </Link>
              <Link href="/history" className={styles.tealInlineLink}>
                {t('운영 기록', 'History')} <span aria-hidden="true">›</span>
              </Link>
            </div>
          </div>

          <ol className={styles.milestoneList} aria-label={t('StimeMC 퍼포먼스 설계 방향', 'StimeMC performance principles')}>
            {performancePrinciples.map((item) => (
              <li key={item.id} className={styles.milestoneRow}>
                <div className={styles.milestoneBody}>
                  <div className={styles.milestoneMeta}>
                    <span className={styles.milestoneTag}>{item.tag}</span>
                    <span>{isKorean ? item.labelKo : item.labelEn}</span>
                  </div>
                  <h3>{isKorean ? item.titleKo : item.titleEn}</h3>
                  <p>{isKorean ? item.descriptionKo : item.descriptionEn}</p>
                </div>
                <Link href="/server-mechanism" className={styles.milestoneLink}>
                  {t('구조 보기', 'Architecture')} <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
