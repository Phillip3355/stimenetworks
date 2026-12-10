'use client';
import Link from 'next/link';
import Image from 'next/image';
import { getServerPresentation, servers } from '../shared/serverGroup.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/server-detail.module.css';

type Server = Omit<(typeof servers)[number], 'nameKo' | 'nameEn'> & {
  nameKo?: string;
  nameEn?: string;
};
export default function ServerDetail({ server }: { server: Server }) {
  const { language, t } = useLanguage();
  const presentation = getServerPresentation(server);
  const { planned, legacy } = presentation;
  const displayName =
    server.nameKo || server.nameEn ? t(server.nameKo ?? server.name, server.nameEn ?? server.name) : server.name;
  return (
    <main className={styles.main}>
      <header className={`${styles.intro} ${planned ? styles.survival : styles.war}`}>
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label={t('현재 위치', 'Breadcrumb')}>
            <Link href="/">StimeMC</Link>
            <Link href="/servers">{t('서버 소개', 'Server')}</Link>
            <span aria-current="page">{displayName}</span>
          </nav>
          <p className={styles.eyebrow}>STIMEMC / {presentation.label}</p>
          <h1>{displayName}</h1>
          <p className={styles.state}>{t(presentation.detailStateKo, presentation.detailStateEn)}</p>
          <p className={styles.lead}>{t(server.descriptionKo, server.descriptionEn)}</p>
          <p className={styles.badge}>JAVA × BEDROCK / {server.crossplay}</p>
        </div>
      </header>
      <div className={styles.container}>
        <figure className={styles.visual}>
          <Image
            src={planned ? '/image copy 8.png' : '/image copy 9.png'}
            alt={t('이전 StimeMC 월드 참고 이미지', 'Reference image from an earlier StimeMC world')}
            fill
            priority
            sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1344px) calc(100vw - 64px), 1280px"
          />
          <figcaption className={styles.archiveNote}>
            {t('참고 이미지 · 실제 26.4 맵과 다를 수 있습니다', 'Reference image · actual 26.4 map will differ')}
          </figcaption>
        </figure>
        <div className={styles.readingLayout}>
          <div>
            <section data-scroll-reveal className={styles.section} aria-labelledby="server-direction-title">
              <p className={styles.eyebrow}>{server.type}</p>
              <h2 id="server-direction-title">{t('서버 특징', 'Highlights')}</h2>
              <ul className={styles.directionList}>
                {(language === 'ko' ? server.directionKo : server.directionEn).map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
            <section data-scroll-reveal className={styles.section} aria-labelledby="server-crossplay-title">
              <p className={styles.eyebrow}>FABRIC 0.20.1 · GEYSER + FLOODGATE</p>
              <h2 id="server-crossplay-title">Java × Bedrock 크로스플레이</h2>
              <p>
                {t(
                  '별도 모드 설치 없이 PC(Java)와 모바일·콘솔(Bedrock)이 한 월드에서 플레이합니다. 바닐라 레드스톤과 공장은 그대로 유지되며, 시야 조절(8~32청크), 자동 백업, Ledger 테러 복구를 지원합니다.',
                  'Java PC and Bedrock mobile/console players share one world with no client mods. Vanilla redstone and farms stay intact alongside 8–32 chunk view distance, daily backups, and Ledger rollback.',
                )}
              </p>
              {planned && (
                <p>
                  {t(
                    '현재 26.4 오픈을 준비 중이며, 준비가 끝나면 접속 주소와 일정을 공지와 접속 안내 페이지에 공개합니다.',
                    'Currently preparing for the 26.4 launch; connection details and release date will be published once ready.',
                  )}
                </p>
              )}
              {legacy && (
                <p>
                  {t(
                    '예전 서버 기록입니다. 현재 StimeMC는 26.4 Terralith 크로스플레이 야생 서버 하나로 통합해 운영합니다.',
                    'This is an earlier record. StimeMC is now unified into a single 26.4 Terralith crossplay survival server.',
                  )}
                </p>
              )}
              <Link href="/server-mechanism" className={styles.textLink}>
                {t('서버 구조 자세히 보기', 'See server setup')} <span aria-hidden="true">↗</span>
              </Link>
            </section>
            <section data-scroll-reveal className={styles.section} aria-labelledby="server-guide-title">
              <p className={styles.eyebrow}>BEFORE YOU JOIN</p>
              <h2 id="server-guide-title">{t('플레이 전 규칙과 안내를 확인하세요.', 'Check the rules and guide first.')}</h2>
              <p>{t(presentation.guidanceKo, presentation.guidanceEn)}</p>
              <p>
                {t(
                  '서버 규칙, 테러 복구 기준, 업데이트 기록은 누구나 언제든 확인할 수 있습니다.',
                  'Server rules, recovery guidelines, and update logs are always publicly available.',
                )}
              </p>
              <div className={styles.actions}>
                <Link href="/map">{t('실시간 월드 맵', 'Live World Map')} ↗</Link>
                <Link href="/join">{t('접속 안내', 'Connection guide')} ↗</Link>
                <Link href="/rules">{t('서버 규칙', 'Server rules')} ↗</Link>
                <Link href="/updates">{t('업데이트 기록', 'Updates')} ↗</Link>
                <Link href="/support">{t('1:1 문의', 'Contact support')} ↗</Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
