'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import AsciiBackground from '../../components/ascii/AsciiBackground';
import useMotionPreference from '../../components/useMotionPreference';
import { useLanguage } from '../../components/LanguageProvider';
import {
  AsciiEmblem,
  AsciiScrambleText,
  InviteAsciiCelebration,
  InviteAsciiIntro,
} from './InviteAsciiWelcome';
import styles from '../../styles/invite.module.css';

export type InviteStatus = 'active' | 'expired' | 'revoked' | 'not_found';

interface CommunityPayload {
  kakaoUrl: string;
  kakaoCode: string;
  discordUrl: string;
}

interface InviteLandingProps {
  code: string;
  status: InviteStatus;
  inviterName: string;
  expiresAt: string | null;
  schemaUnavailable?: boolean;
}

function formatRemaining(expiresAt: string | null, nowMs: number, isKorean: boolean): string {
  if (!expiresAt) return '';
  const diff = Math.max(0, new Date(expiresAt).getTime() - nowMs);
  if (diff === 0) return isKorean ? '만료됨' : 'Expired';
  const totalSec = Math.floor(diff / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return isKorean ? `${h}:${m}:${s} 남음` : `${h}:${m}:${s} left`;
}

export default function InviteLandingClient({
  code,
  status,
  inviterName,
  expiresAt,
  schemaUnavailable = false,
}: InviteLandingProps) {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';
  const reduced = useMotionPreference();

  const [step, setStep] = useState<'card' | 'rules' | 'community'>('card');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [community, setCommunity] = useState<CommunityPayload | null>(null);
  const [copiedCode, setCopiedCode] = useState<'copied' | 'manual' | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showIntro, setShowIntro] = useState(() => status === 'active');
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [titleScrambleKey, setTitleScrambleKey] = useState(0);
  const [bgReady, setBgReady] = useState(() => status !== 'active');

  useEffect(() => {
    if (showIntro && status === 'active' && !reduced) {
      return;
    }
    const timer = window.setTimeout(() => setBgReady(true), reduced ? 0 : 900);
    return () => window.clearTimeout(timer);
  }, [showIntro, status, reduced]);

  useEffect(() => {
    if (status !== 'active' || !expiresAt) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [status, expiresAt]);

  const handleAccept = async () => {
    if (!agreed || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/invites/accept', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code, agreed: true }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || t('초대 수락에 실패했습니다.', 'Could not accept invite.'));
        return;
      }
      setCommunity(payload.community);
      setStep('community');
    } catch {
      setError(t('네트워크 오류가 발생했습니다. 다시 시도해 주세요.', 'Network error. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyKakaoCode = async () => {
    if (!community?.kakaoCode) return;
    try {
      await navigator.clipboard.writeText(community.kakaoCode);
      setCopiedCode('copied');
    } catch {
      setCopiedCode('manual');
    }
  };

  const remainingText = formatRemaining(expiresAt, nowMs, isKorean);
  const isExpiredLive = status === 'active' && expiresAt !== null && new Date(expiresAt).getTime() <= nowMs;
  const effectiveStatus: InviteStatus = isExpiredLive ? 'expired' : status;
  const isIntroVisible = effectiveStatus === 'active' && showIntro && !reduced;

  const handleIntroComplete = () => {
    setShowIntro(false);
    setTitleScrambleKey((k) => k + 1);
  };

  const handleReplayIntro = () => {
    setBgReady(false);
    setIntroReplayKey((k) => k + 1);
    setShowIntro(true);
  };

  return (
    <main className={styles.stage}>
      {!isIntroVisible && bgReady && (
        <AsciiBackground
          preset="ambient"
          scene="blocks"
          brightness={0.34}
          interactive={false}
          scrollLinked={false}
          className={`${styles.asciiLayer} ${styles.asciiLayerFadeIn}`}
        />
      )}
      <div className={styles.scrim} aria-hidden="true" />

      {isIntroVisible && (
        <InviteAsciiIntro
          key={`ascii-intro-${introReplayKey}`}
          inviterName={inviterName}
          isKorean={isKorean}
          onComplete={handleIntroComplete}
        />
      )}

      <InviteAsciiCelebration active={step === 'community'} />

      <motion.div
        className={styles.shell}
        initial={reduced ? false : { opacity: 0, y: 28, scale: 0.94 }}
        animate={
          isIntroVisible
            ? { opacity: 0, y: 28, scale: 0.94 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: reduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.cardFrame}>
          <section className={styles.card} aria-labelledby="invite-landing-title">
            <span className={`${styles.cornerMark} ${styles.cornerTL}`} aria-hidden="true" />
            <span className={`${styles.cornerMark} ${styles.cornerBR}`} aria-hidden="true" />

            {effectiveStatus !== 'active' ? (
              <>
                <div className={styles.topMeta}>
                  <p className={styles.eyebrow}>STIMEMC / INVITATION</p>
                  <span className={styles.countdownPill}>
                    {effectiveStatus === 'expired'
                      ? t('만료됨', 'EXPIRED')
                      : effectiveStatus === 'revoked'
                        ? t('회수됨', 'REVOKED')
                        : t('유효하지 않음', 'UNAVAILABLE')}
                  </span>
                </div>

                <div>
                  <h1 id="invite-landing-title" className={styles.title}>
                    {effectiveStatus === 'expired'
                      ? t('만료된 초대장입니다', 'This invite has expired')
                      : effectiveStatus === 'revoked'
                        ? t('취소된 초대장입니다', 'This invite was revoked')
                        : t('초대장을 찾을 수 없습니다', 'Invitation not found')}
                  </h1>
                  <p className={styles.lead} style={{ marginTop: 12 }}>
                    {schemaUnavailable
                      ? t('초대장 시스템이 아직 초기화되지 않았습니다. 관리자에게 문의해 주세요.', 'Invite system is not initialized yet. Please contact an admin.')
                      : t(
                          '초대장은 발급 후 24시간이 지나거나 관리자가 회수하면 사용할 수 없습니다. 기존 멤버에게 새 초대 링크를 요청해 주세요.',
                          'Invites expire after 24 hours or when revoked by an admin. Ask a member for a fresh invite link.',
                        )}
                  </p>
                </div>

                <div className={styles.actions}>
                  <Link href="/" className={styles.primaryBtn}>
                    {t('홈으로 이동', 'Back to home')}
                  </Link>
                  <Link href="/support" className={styles.secondaryBtn}>
                    {t('1:1 문의하기', 'Contact support')}
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className={styles.topMeta}>
                  <p className={styles.eyebrow}>STIMEMC / INVITATION</p>
                  <div className={styles.topMetaActions}>
                    {!reduced && (
                      <button
                        type="button"
                        className={styles.replayBtn}
                        onClick={handleReplayIntro}
                        title={t('시네마틱 웰컴 인트로 다시보기', 'Replay cinematic welcome intro')}
                      >
                        ↻ {t('인트로', 'Intro')}
                      </button>
                    )}
                    <span className={styles.countdownPill} aria-live="off">
                      <span className={styles.pulseDot} aria-hidden="true" />
                      {remainingText}
                    </span>
                  </div>
                </div>

                <div className={styles.stepBar} aria-label={t('초대 수락 단계', 'Invitation steps')}>
                  <div className={`${styles.stepItem} ${step === 'card' ? styles.stepItemActive : ''}`} aria-current={step === 'card' ? 'step' : undefined}>
                    1 · {t('초대 확인', 'Invitation')}
                  </div>
                  <div className={`${styles.stepItem} ${step === 'rules' ? styles.stepItemActive : ''}`} aria-current={step === 'rules' ? 'step' : undefined}>
                    2 · {t('규칙 동의', 'Rules & Terms')}
                  </div>
                  <div className={`${styles.stepItem} ${step === 'community' ? styles.stepItemActive : ''}`} aria-current={step === 'community' ? 'step' : undefined}>
                    3 · {t('커뮤니티 입장', 'Community')}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {step === 'card' && (
                    <motion.div
                      key="step-card"
                      initial={reduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      style={{ display: 'grid', gap: 22 }}
                    >
                      <div className={styles.sealRow}>
                        <AsciiEmblem />
                        <div>
                          <p className={styles.asciiMicroRibbon} aria-hidden="true">
                            ┌─ ◈ ACCESS INVITATION ◈ ─┐
                          </p>
                          <h1 id="invite-landing-title" className={styles.title}>
                            <AsciiScrambleText
                              text={t('StimeMC로 초대합니다', 'You’re invited to StimeMC')}
                              triggerKey={titleScrambleKey}
                            />
                          </h1>
                        </div>
                      </div>

                      <div className={styles.inviterBanner}>
                        <div>
                          <span className={styles.inviterLabel}>{t('초대자', 'INVITED BY')}</span>
                          <strong className={styles.inviterName}>{inviterName}</strong>
                        </div>
                        <span className={styles.badgeChip}>26.4 Terralith 야생 · Java × Bedrock</span>
                      </div>

                      <p className={styles.lead}>
                        {t(
                          'PC(Java)와 모바일·콘솔(Bedrock)이 함께 즐기는 마인크래프트 26.4 Terralith 크로스플레이 야생 서버입니다. 아래 규칙에 동의하시면 커뮤니티 입장 안내가 열립니다.',
                          'Welcome to StimeMC, a 26.4 Terralith crossplay survival server for Java and Bedrock players. Review and agree to the core rules to unlock community access.',
                        )}
                      </p>

                      <div className={styles.badgeRow}>
                        <span className={styles.badgeChip}>{t('투명한 커뮤니티 · 업데이트', 'Open Community & Updates')}</span>
                        <span className={styles.badgeChip}>{t('명확한 규칙 · Ledger 복구', 'Clear Rules & Rollback')}</span>
                        <span className={styles.badgeChip}>{t('바닐라 그대로 · 시야 8~32청크', 'Vanilla Logic · 8–32 Chunks')}</span>
                      </div>

                      <div className={styles.actions}>
                        <button type="button" className={styles.primaryBtn} onClick={() => setStep('rules')}>
                          {t('가입 전 규칙 및 이용약관 읽기', 'Read rules & terms')} →
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 'rules' && (
                    <motion.div
                      key="step-rules"
                      initial={reduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      style={{ display: 'grid', gap: 18 }}
                    >
                      <div>
                        <h1 id="invite-landing-title" className={styles.title}>
                          {t('규칙 및 이용약관 동의', 'Rules & Terms')}
                        </h1>
                        <p className={styles.lead} style={{ marginTop: 10 }}>
                          {t('쾌적한 플레이를 위해 핵심 규칙만 간단히 확인해 주세요.', 'Please review these essential community guidelines before joining.')}
                        </p>
                      </div>

                      <div className={styles.rulesBox}>
                        <ul className={styles.rulesList}>
                          <li>{t('동의 없는 공격·살인·트롤링, 도둑질·건축물 파괴, 표지판으로 표시된 타인의 토지 무단 이용 및 악의적인 테러를 금지합니다.', 'No non-consensual attacks, trolling, stealing, build damage, unauthorized use of sign-claimed land, or griefing.')}</li>
                          <li>{t('핵, 엑스레이 및 시스템 취약점 악용을 금지합니다. 바닐라 게임 메커니즘을 활용한 자동화 및 복제는 허용합니다.', 'No hacks, X-ray, or exploit abuse. Automation and duping using vanilla game mechanics are allowed.')}</li>
                          <li>{t('욕설·저격·괴롭힘·분쟁 유도·무단 홍보를 금지하며, 문제 발생 시 사적 보복 대신 관리자에게 신고해 주세요.', 'No harassment, targeted callouts, instigating conflict, or unauthorized ads. Report issues to admins instead of retaliating.')}</li>
                          <li>{t('서버 접속 주소는 카카오톡 또는 Discord 커뮤니티 공지에서만 안내되며, 초대장은 24시간 후 만료됩니다.', 'The server address is shared exclusively inside our KakaoTalk / Discord communities, and invites expire in 24 hours.')}</li>
                        </ul>
                        <div>
                          <Link href="/rules" target="_blank" rel="noopener noreferrer" className={styles.miniBtn} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                            {t('전체 규칙 자세히 보기', 'View full rules')} ↗
                          </Link>
                        </div>
                      </div>

                      <label className={styles.consentLabel}>
                        <input
                          type="checkbox"
                          checked={agreed}
                          onChange={(e) => setAgreed(e.target.checked)}
                        />
                        <span>
                          {t(
                            '위 StimeMC 서버 규칙 및 이용약관을 읽었으며 이에 동의합니다.',
                            'I have read and agree to the StimeMC server rules and terms.',
                          )}
                        </span>
                      </label>

                      {error && (
                        <div className={styles.errorBox} role="alert">
                          {error}
                        </div>
                      )}

                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.primaryBtn}
                          disabled={!agreed || submitting}
                          onClick={handleAccept}
                        >
                          {submitting ? t('확인 중...', 'Confirming...') : t('동의합니다', 'I Agree')}
                        </button>
                        <button type="button" className={styles.secondaryBtn} onClick={() => setStep('card')}>
                          {t('이전으로', 'Back')}
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 'community' && (
                    <motion.div
                      key="step-community"
                      initial={reduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                      style={{ display: 'grid', gap: 18 }}
                      role="region"
                      aria-live="polite"
                    >
                      <div>
                        <pre className={styles.asciiUnlockBanner} aria-hidden="true">
{`╔═══════════════════════════════════╗
║  ✦  WELCOME ABOARD · STIMEMC  ✦  ║
╚═══════════════════════════════════╝`}
                        </pre>
                        <h1 id="invite-landing-title" className={styles.title}>
                          <AsciiScrambleText
                            text={t('환영합니다! 커뮤니티에 참여하세요', 'Welcome! Join the community')}
                            triggerKey={step === 'community' ? 1 : 0}
                          />
                        </h1>
                        <p className={styles.lead} style={{ marginTop: 10 }}>
                          {t(
                            `${inviterName}님의 초대로 동의가 완료되었습니다. 아래 카카오톡 또는 디스코드 중 편한 곳에 입장해 주세요.`,
                            `Your acceptance via ${inviterName}’s invite is complete. Join KakaoTalk or Discord below.`,
                          )}
                        </p>
                      </div>

                      <div className={styles.communityNotice}>
                        <strong>{t('서버 주소 안내: ', 'Server address notice: ')}</strong>
                        {t(
                          '마인크래프트 서버 접속 주소(Java / Bedrock)는 커뮤니티 내부 공지에 써 있습니다. 커뮤니티 입장 후 공지를 확인해 주세요.',
                          'The Minecraft server address (Java / Bedrock) is posted in the community announcements after you join.',
                        )}
                      </div>

                      <div className={styles.communityGrid}>
                        <article className={styles.communityCard}>
                          <div style={{ display: 'grid', gap: 8 }}>
                            <h3>{t('카카오톡', 'KakaoTalk')}</h3>
                            <p>{t('실시간 소식과 서버 접속 주소 공지를 확인할 수 있습니다.', 'Check announcements and the server address in KakaoTalk.')}</p>
                            {community?.kakaoCode && (
                              <div className={styles.codeRow}>
                                <code>{t('참여코드', 'Code')}: {community.kakaoCode}</code>
                                <button type="button" className={styles.miniBtn} onClick={handleCopyKakaoCode}>
                                  {copiedCode === 'copied' ? t('복사됨', 'Copied') : t('복사', 'Copy')}
                                </button>
                              </div>
                            )}
                            {copiedCode === 'manual' && community?.kakaoCode && (
                              <input
                                readOnly
                                aria-label={t('참여코드 직접 복사', 'Copy KakaoTalk code manually')}
                                className={styles.resultUrl}
                                value={community.kakaoCode}
                                onFocus={(e) => e.currentTarget.select()}
                              />
                            )}
                          </div>
                          {community?.kakaoUrl ? (
                            <a
                              href={community.kakaoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.primaryBtn}
                            >
                              {t('카카오톡 입장하기', 'Join KakaoTalk')} ↗
                            </a>
                          ) : (
                            <p className={styles.hintText}>{t('링크 준비 중 (관리자 설정 필요)', 'Link not yet configured')}</p>
                          )}
                        </article>

                        <article className={styles.communityCard}>
                          <div style={{ display: 'grid', gap: 8 }}>
                            <h3>{t('디스코드', 'Discord')}</h3>
                            <p>{t('음성 채널, 공지사항, 서버 접속 주소를 확인할 수 있습니다.', 'Voice channels, announcements, and the server address.')}</p>
                          </div>
                          {community?.discordUrl ? (
                            <a
                              href={community.discordUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.primaryBtn}
                            >
                              {t('디스코드 입장하기', 'Join Discord')} ↗
                            </a>
                          ) : (
                            <p className={styles.hintText}>{t('링크 준비 중 (관리자 설정 필요)', 'Link not yet configured')}</p>
                          )}
                        </article>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </section>
        </div>
      </motion.div>
    </main>
  );
}
