'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { navigationGroups } from '../shared/siteContent.mjs';
import { brandProfile } from '../shared/serverGroup.mjs';
import { useLanguage } from './LanguageProvider';
import AnimatedDisclosure from './AnimatedDisclosure';

const subscribe = (callback: () => void) => {
  const media = window.matchMedia('(min-width: 768px)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};
const desktopSnapshot = () => window.matchMedia('(min-width: 768px)').matches;
const serverSnapshot = () => true;

export default function Footer() {
  const { language, t } = useLanguage();
  const desktop = useSyncExternalStore(subscribe, desktopSnapshot, serverSnapshot);
  const labelFor = (item: { labelKo: string; labelEn: string }) => (language === 'ko' ? item.labelKo : item.labelEn);

  return (
    <footer className="footer" data-menu-background>
      <div className="footerInner">
        <div className="footerBrand">
          <div className="footerIdentity">
            <p className="footerTitle">
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <rect x="2" y="2" width="7" height="7" fill="currentColor" />
                <rect x="11" y="11" width="7" height="7" fill="currentColor" />
                <rect x="11" y="2" width="7" height="7" fill="var(--m2-cyan)" />
              </svg>
              <span>Stime Networks</span>
            </p>
            <p className="footerText">
              {t(
                'StimeMC는 여러 독립 마인크래프트 서버를 운영하는 서버 그룹입니다. Stime Legacy와 독립 브랜드 산하 서버를 하나의 네트워크 아래 연결합니다.',
                'StimeMC is a Minecraft server group operating independent worlds under one network, uniting Stime Legacy and affiliated servers.',
              )}
            </p>
            <p className="footerText">{t(brandProfile.crossplayKo, brandProfile.crossplayEn)}</p>
          </div>
          {navigationGroups.map((group) => {
            const links = (
              <nav aria-label={labelFor(group)}>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href} className="footerLink">
                    {labelFor(link)}
                  </Link>
                ))}
              </nav>
            );
            return desktop ? (
              <div key={group.id} className="footerGroup">
                <h2 className="footerTitle">{labelFor(group)}</h2>
                {links}
              </div>
            ) : (
              <AnimatedDisclosure
                key={group.id}
                className="footerGroup"
                summary={
                  <>
                    {labelFor(group)}
                    <span aria-hidden="true">⌄</span>
                  </>
                }
              >
                {links}
              </AnimatedDisclosure>
            );
          })}
        </div>
        <div className="footerBottom">
          <span>© 2026 Stime Networks · StimeMC</span>
          <span>{t('여러 세계, 하나의 Stime.', 'One community. More worlds.')}</span>
        </div>
      </div>
    </footer>
  );
}
