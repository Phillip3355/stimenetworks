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
  const displayName = server.nameKo || server.nameEn ? t(server.nameKo ?? server.name, server.nameEn ?? server.name) : server.name;
  return (
    <main className={styles.main}>
      <header className={`${styles.intro} ${planned ? styles.survival : styles.war}`}>
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label={t('현재 위치', 'Breadcrumb')}><Link href="/">StimeMC</Link><Link href="/servers">{t('서버', 'Servers')}</Link><span aria-current="page">{displayName}</span></nav>
          <p className={styles.eyebrow}>STIMEMC / {presentation.label}</p>
          <h1>{displayName}</h1>
          <p className={styles.state}>{t(presentation.detailStateKo, presentation.detailStateEn)}</p>
          <p className={styles.lead}>{t(server.descriptionKo, server.descriptionEn)}</p>
          <p className={styles.badge}>JAVA × BEDROCK / {server.crossplay}</p>
        </div>
      </header>
      <div className={styles.container}>
        <figure className={styles.visual}><Image src={planned ? '/image copy 8.png' : '/image copy 9.png'} alt={t('기존 StimeMC 아카이브 · 이 서버의 실제 맵이 아닙니다', 'StimeMC archive · not this server’s actual map')} fill priority sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1344px) calc(100vw - 64px), 1280px" /><figcaption className={styles.archiveNote}>{t('이미지 · 기존 StimeMC 기록 / 실제 서버 맵 아님', 'Image · StimeMC archive / not the actual server map')}</figcaption></figure>
        <div className={styles.readingLayout}>
          <nav className={styles.localNav} aria-label={t('서버 소개 목차', 'Server overview')}><span>{displayName}</span><a href="#server-direction-title">{t('이 공간의 방향', 'Direction')}</a><a href="#server-crossplay-title">Java × Bedrock</a><a href="#server-guide-title">{t('공개된 안내', 'Published guidance')}</a><Link href="/servers">{t('서버 구성 보기', 'All servers')} ↗</Link></nav>
          <div>
        <section data-scroll-reveal className={styles.section} aria-labelledby="server-direction-title">
          <p className={styles.eyebrow}>01 / {server.type}</p><h2 id="server-direction-title">{t('운영 방향.', 'Operational direction.')}</h2>
          <ul className={styles.directionList}>{(language === 'ko' ? server.directionKo : server.directionEn).map((point) => <li key={point}>{point}</li>)}</ul>
        </section>
        <section data-scroll-reveal className={styles.section} aria-labelledby="server-crossplay-title">
          <p className={styles.eyebrow}>02 / RUST CORE & CUSTOM PROTOCOL</p><h2 id="server-crossplay-title">Java × Bedrock / Rust Protocol</h2>
          <p>{t('StimeMC는 Geyser 같은 외부 브리지 없이 Rust 기반 서버 코어와 자체 프로토콜 구현으로 Java와 Bedrock을 직접 연결하는 구조를 지향합니다.', 'StimeMC targets an in-house protocol inside a Rust server core to connect Java and Bedrock directly—without external Geyser bridges.')}</p>
          {planned && <p>{t('신규 서버는 운영 전 단계로, 세부 사양과 일정은 확정 전까지 ???로 유지됩니다.', 'This upcoming server is pre-launch; detailed specifications and schedules remain ??? until confirmed.')}</p>}
          {legacy && <p>{t('Stime Legacy는 비공개 지향 커뮤니티 공간으로, 공개 모집이나 접속 유도를 전면에 두지 않습니다.', 'Stime Legacy is operated closer to a private community space without open public recruitment.')}</p>}
          <Link href="/server-mechanism" className={styles.textLink}>{t('Rust 아키텍처 안내', 'Rust architecture guidance')} <span aria-hidden="true">↗</span></Link>
        </section>
        <section data-scroll-reveal className={styles.section} aria-labelledby="server-guide-title">
          <p className={styles.eyebrow}>03 / BEFORE YOU JOIN</p>
          <h2 id="server-guide-title">{t('공개된 안내부터 확인하세요.', 'Start with the published guidance.')}</h2>
          <p>{t(presentation.guidanceKo, presentation.guidanceEn)}</p>
          <p>{t('기존 공개 규정은 계속 확인할 수 있으며, 별도 서버 규정은 아직 공개되지 않았습니다.', 'Existing published rules remain accessible. Dedicated world rules remain unpublished.')}</p>
          <div className={styles.actions}><Link href="/join">{t('접속 안내', 'Connection guide')} ↗</Link><Link href="/rules">{t('기존 공개 규정', 'Existing published rules')} ↗</Link><Link href="/news">{t('StimeMC 소식', 'StimeMC news')} ↗</Link><Link href="/support">{t('문의하기', 'Contact support')} ↗</Link></div>
        </section>
          </div>
        </div>
      </div>
    </main>
  );
}
