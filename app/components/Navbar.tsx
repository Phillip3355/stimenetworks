'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion';
import useMotionPreference from './useMotionPreference';
import { navigationGroups } from '../shared/siteContent.mjs';
import styles from '../styles/navbar.module.css';
import { useLanguage } from './LanguageProvider';

const LINK_DESCRIPTIONS: Record<string, { ko: string; en: string }> = {
  '/': { ko: '메인 페이지', en: 'Homepage' },
  '/servers': { ko: '26.4 Terralith 크로스플레이 소개', en: '26.4 Terralith crossplay overview' },
  '/map': { ko: '청크·리전 그리드 · 실시간 플레이어 맵', en: 'Chunk/region grid & live player map' },
  '/join': { ko: 'Java · Bedrock 접속 방법', en: 'Java & Bedrock connection steps' },
  '/news': { ko: '서버 공지와 최근 소식', en: 'Announcements & notices' },
  '/updates': { ko: '날짜별 변경 사항 기록', en: 'Chronological update log' },
  '/rules': { ko: '핵심 6원칙 · 이용 규정 전문', en: 'Core summary & full regulations' },
  '/recovery-guidelines': { ko: '테러 피해 복구 기준 안내', en: 'Ledger rollback criteria' },
  '/support': { ko: '운영진 1:1 문의 및 제보', en: 'Private 1:1 support' },
  '/server-mechanism': { ko: 'Fabric · ZGC · 크로스플레이 구성', en: 'Fabric, ZGC & crossplay stack' },
  '/history': { ko: '서버 운영 변천 기록', en: 'Operational history' },
};

export default function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useMotionPreference();
  const { language, toggleLanguage } = useLanguage();

  const [menuState, setMenuState] = useState({ open: false, pathname });
  const [openDesktopGroup, setOpenDesktopGroup] = useState<{ id: string | null; pathname: string }>({
    id: null,
    pathname,
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const desktopTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isOpen = menuState.open && menuState.pathname === pathname;
  const activeDesktopGroup = openDesktopGroup.pathname === pathname ? openDesktopGroup.id : null;

  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 16));

  const menuGroups = navigationGroups.filter((group) => group.id !== 'join');

  const isGroupCurrent = (links: readonly { href: string }[]) =>
    links.some((item) => (item.href === '/' ? pathname === '/' : pathname === item.href));

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    if (!activeDesktopGroup) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenDesktopGroup({ id: null, pathname });
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const currentId = activeDesktopGroup;
        setOpenDesktopGroup({ id: null, pathname });
        if (currentId) {
          desktopTriggerRefs.current[currentId]?.focus();
        }
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [activeDesktopGroup, pathname]);

  // Mobile/tablet drop-down menu focus trap & body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    const header = headerRef.current;
    document.body.style.overflow = 'hidden';

    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    panelRef.current?.focus();

    const background = [header, ...document.querySelectorAll<HTMLElement>('[data-menu-background]')]
      .filter((element): element is HTMLElement => element !== null);
    const previousBackground = background.map((element) => ({
      element,
      inert: element.inert,
      ariaHidden: element.getAttribute('aria-hidden'),
    }));
    background.forEach((element) => {
      element.inert = true;
      element.setAttribute('aria-hidden', 'true');
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuState({ open: false, pathname });
        return;
      }
      if (event.key !== 'Tab' || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!panelRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const desktopMedia = window.matchMedia('(min-width: 960px)');
    const onDesktopChange = () => {
      if (desktopMedia.matches) setMenuState({ open: false, pathname });
    };

    document.addEventListener('keydown', onKeyDown);
    desktopMedia.addEventListener('change', onDesktopChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      desktopMedia.removeEventListener('change', onDesktopChange);
      previousBackground.forEach(({ element, inert, ariaHidden }) => {
        element.inert = inert;
        if (ariaHidden === null) element.removeAttribute('aria-hidden');
        else element.setAttribute('aria-hidden', ariaHidden);
      });
      if (!desktopMedia.matches) trigger?.focus();
    };
  }, [isOpen, pathname]);

  const labelFor = (item: { labelKo: string; labelEn: string }) =>
    language === 'ko' ? item.labelKo : item.labelEn;

  const descFor = (href: string) => {
    const entry = LINK_DESCRIPTIONS[href];
    return entry ? (language === 'ko' ? entry.ko : entry.en) : '';
  };

  const closeMenu = () => setMenuState({ open: false, pathname });
  const closeDesktop = () => setOpenDesktopGroup({ id: null, pathname });

  const toggleDrawer = () => {
    setOpenDesktopGroup({ id: null, pathname });
    setMenuState({ open: !isOpen, pathname });
  };

  const handleDesktopMenuKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
    groupId: string,
  ) => {
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('a'));
    if (!links.length) return;
    const idx = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      links[(idx + 1) % links.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      links[(idx - 1 + links.length) % links.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      links[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      links[links.length - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeDesktop();
      desktopTriggerRefs.current[groupId]?.focus();
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.header} ${scrolled || activeDesktopGroup ? styles.solid : ''}`}
      >
        <div className={styles.headerInner}>
          <Link
            href="/"
            className={styles.brand}
            aria-label="StimeMC home"
            onClick={closeDesktop}
          >
            <svg className={styles.brandMark} viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <rect x="2" y="2" width="7" height="7" fill="var(--m2-emerald)" />
              <rect x="11" y="2" width="7" height="7" fill="var(--m2-cyan)" />
              <rect x="11" y="11" width="7" height="7" fill="var(--m2-orange)" />
            </svg>
            <span className={styles.brandName}>StimeMC</span>
          </Link>

          <div className={styles.desktopActions}>
            <nav className={styles.desktopLinks} aria-label="Primary navigation">
              {menuGroups.map((group, groupIndex) => {
                const isGroupOpen = activeDesktopGroup === group.id;
                const current = isGroupCurrent(group.links);
                const alignRight = groupIndex >= menuGroups.length - 2;
                return (
                  <div
                    key={group.id}
                    className={styles.desktopGroup}
                    data-desktop-group={group.id}
                    data-open={isGroupOpen || undefined}
                  >
                    <button
                      ref={(el) => {
                        desktopTriggerRefs.current[group.id] = el;
                      }}
                      type="button"
                      className={`${styles.navTrigger} ${current ? styles.activeLink : ''}`}
                      aria-expanded={isGroupOpen}
                      aria-controls={`nav-menu-${group.id}`}
                      onClick={() =>
                        setOpenDesktopGroup({
                          id: isGroupOpen ? null : group.id,
                          pathname,
                        })
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'ArrowDown' && !isGroupOpen) {
                          event.preventDefault();
                          setOpenDesktopGroup({ id: group.id, pathname });
                        }
                      }}
                    >
                      <span>{labelFor(group)}</span>
                      <svg
                        className={`${styles.chevron} ${isGroupOpen ? styles.chevronOpen : ''}`}
                        viewBox="0 0 12 12"
                        width="11"
                        height="11"
                        aria-hidden="true"
                      >
                        <path
                          d="M2.5 4.25L6 7.75L9.5 4.25"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    <AnimatePresence>
                      {isGroupOpen && (
                        <motion.div
                          id={`nav-menu-${group.id}`}
                          className={`${styles.desktopSubmenu} ${alignRight ? styles.desktopSubmenuRight : ''}`}
                          role="region"
                          aria-label={labelFor(group)}
                          onKeyDown={(event) => handleDesktopMenuKeyDown(event, group.id)}
                          initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={reduceMotion ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
                          transition={{ duration: reduceMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
                        >
                          {group.links.map((item) => {
                            const active = pathname === item.href;
                            const desc = descFor(item.href);
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.submenuItem} ${active ? styles.submenuItemActive : ''}`}
                                aria-current={active ? 'page' : undefined}
                                onClick={closeDesktop}
                              >
                                <span className={styles.submenuText}>
                                  <span className={styles.submenuTitle}>
                                    {active && <span className={styles.activeDot} aria-hidden="true" />}
                                    {labelFor(item)}
                                  </span>
                                  {desc && <span className={styles.submenuDesc}>{desc}</span>}
                                </span>
                                <span className={styles.submenuArrow} aria-hidden="true">→</span>
                              </Link>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            <button
              type="button"
              className={styles.locale}
              onClick={toggleLanguage}
              aria-label={language === 'ko' ? 'Switch to English' : '한국어로 전환'}
            >
              <span className={language === 'ko' ? styles.localeActive : undefined}>KO</span>
              <span className={styles.localeSep} aria-hidden="true">·</span>
              <span className={language === 'en' ? styles.localeActive : undefined}>EN</span>
            </button>

            <Link
              href="/join"
              className={styles.joinLink}
              aria-current={pathname === '/join' ? 'page' : undefined}
              onClick={closeDesktop}
            >
              {labelFor({ labelKo: '접속 안내', labelEn: 'Join' })}
            </Link>

            <button
              ref={triggerRef}
              type="button"
              className={`${styles.menuButton} ${isOpen ? styles.menuButtonOpen : ''}`}
              onClick={toggleDrawer}
              aria-expanded={isOpen}
              aria-controls="site-menu"
              aria-label={
                isOpen
                  ? labelFor({ labelKo: '메뉴 닫기', labelEn: 'Close menu' })
                  : labelFor({ labelKo: '메뉴 열기', labelEn: 'Open menu' })
              }
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.menuLayer}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
          >
            <motion.div
              ref={panelRef}
              id="site-menu"
              tabIndex={-1}
              className={styles.menuPanel}
              role="dialog"
              aria-modal="true"
              aria-label={labelFor({ labelKo: '전체 메뉴', labelEn: 'Site menu' })}
              onPointerDown={(event) => event.stopPropagation()}
              initial={reduceMotion ? false : { y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.menuTopline}>
                <Link href="/" className={styles.menuBrand} onClick={closeMenu}>
                  <svg className={styles.brandMark} viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                    <rect x="2" y="2" width="7" height="7" fill="var(--m2-emerald)" />
                    <rect x="11" y="2" width="7" height="7" fill="var(--m2-cyan)" />
                    <rect x="11" y="11" width="7" height="7" fill="var(--m2-orange)" />
                  </svg>
                  <span>StimeMC</span>
                </Link>
                <div className={styles.menuTopActions}>
                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className={styles.closeButton}
                    aria-label={language === 'ko' ? 'Switch to English' : '한국어로 전환'}
                  >
                    {language === 'ko' ? 'EN' : 'KO'}
                  </button>
                  <button type="button" onClick={closeMenu} className={styles.closeButton}>
                    {labelFor({ labelKo: '닫기', labelEn: 'Close' })}
                  </button>
                </div>
              </div>

              <div className={styles.drawerGrid}>
                {menuGroups.map((group) => (
                  <section key={group.id} className={styles.drawerGroup}>
                    <p className={styles.drawerGroupLabel}>{labelFor(group)}</p>
                    <div className={styles.drawerLinks}>
                      {group.links.map((link) => {
                        const active = pathname === link.href;
                        const desc = descFor(link.href);
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={(event) => {
                              event.stopPropagation();
                              closeMenu();
                            }}
                            className={`${styles.drawerLink} ${active ? styles.drawerLinkActive : ''}`}
                            aria-current={active ? 'page' : undefined}
                          >
                            <span className={styles.drawerLinkTitle}>
                              {active && <span className={styles.activeDot} aria-hidden="true" />}
                              {labelFor(link)}
                            </span>
                            {desc && <span className={styles.drawerLinkDesc}>{desc}</span>}
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>

              <div className={styles.drawerActions}>
                <Link href="/join" className={styles.drawerCta} onClick={closeMenu}>
                  {labelFor({ labelKo: '접속 안내 보기', labelEn: 'Connection Guide' })} →
                </Link>
              </div>
            </motion.div>
            <button
              type="button"
              className={styles.backdrop}
              onClick={closeMenu}
              tabIndex={-1}
              aria-label={labelFor({ labelKo: '메뉴 닫기', labelEn: 'Close menu' })}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
