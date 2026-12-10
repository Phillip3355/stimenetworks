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
                <rect x="2" y="2" width="7" height="7" fill="var(--m2-emerald)" />
                <rect x="11" y="2" width="7" height="7" fill="var(--m2-cyan)" />
                <rect x="11" y="11" width="7" height="7" fill="var(--m2-orange)" />
              </svg>
              <span>StimeMC</span>
            </p>
            <p className="footerText">
              {t(
                '26.4 Terralith 크로스플레이 야생 서버. 투명한 커뮤니티, 업데이트 기록, 명확한 규칙으로 운영합니다.',
                '26.4 Terralith crossplay survival server with an open community, public updates, and clear rules.',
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
          <span>© 2026 StimeMC</span>
          <span>{t('함께 오래 즐길 수 있는 야생 서버', 'A survival server built to last')}</span>
        </div>
      </div>
    </footer>
  );
}
