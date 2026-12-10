'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AsciiBackground from '../../components/ascii/AsciiBackground';
import useMotionPreference from '../../components/useMotionPreference';
import { useLanguage } from '../../components/LanguageProvider';
import styles from '../../styles/invite.module.css';

interface CreatedInvite {
  id: string;
  inviteUrl: string;
  invitePath: string;
  inviterName: string;
  note: string;
  expiresAt: string;
}

export default function InviteCreatorClient() {
  const { language, t } = useLanguage();
  const reduced = useMotionPreference();
  const [inviterName, setInviterName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const [copied, setCopied] = useState<'copied' | 'manual' | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setCopied(null);
    const trimmed = inviterName.trim();
    if (!trimmed) {
      setError(t('초대자 이름을 입력해 주세요.', 'Please enter your inviter name.'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ inviterName: trimmed, note: note.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || t('초대장을 만들지 못했습니다.', 'Could not create invite.'));
        return;
      }
      setCreated(payload);
    } catch {
      setError(t('네트워크 오류가 발생했습니다. 다시 시도해 주세요.', 'Network error. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.inviteUrl);
      setCopied('copied');
    } catch {
      setCopied('manual');
    }
  };

  return (
    <main className={styles.stage}>
      <AsciiBackground preset="ambient" scene="blocks" brightness={0.26} className={styles.asciiLayer} />
      <div className={styles.scrim} aria-hidden="true" />

      <motion.div
        className={styles.shell}
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.cardFrame}>
          <section className={styles.card} aria-labelledby="invite-create-title">
            <span className={`${styles.cornerMark} ${styles.cornerTL}`} aria-hidden="true" />
            <span className={`${styles.cornerMark} ${styles.cornerBR}`} aria-hidden="true" />

            <div className={styles.topMeta}>
              <p className={styles.eyebrow}>STIMEMC / MEMBER INVITE STUDIO</p>
              <span className={styles.countdownPill}>
                <span className={styles.pulseDot} aria-hidden="true" />
                {t('24시간 유효 · 무제한 참여', '24h valid · unlimited')}
              </span>
            </div>

            <div>
              <h1 id="invite-create-title" className={styles.title}>
                {t('초대장 만들기', 'Create an invitation')}
              </h1>
              <p className={styles.lead} style={{ marginTop: 12 }}>
                {t(
                  '초대자 이름을 입력하고 초대장을 발급하세요. 만들어진 링크는 24시간 후 자동 만료되며, 현재 페이지 주소는 복사해 공유해도 타인이 접속할 수 없습니다.',
                  'Enter your inviter name to issue a 24-hour StimeMC invitation link. Sharing this creator page URL directly will not grant access to others.',
                )}
              </p>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="inviter-name">
                  {t('초대자 이름 *', 'Inviter name *')}
                </label>
                <input
                  id="inviter-name"
                  type="text"
                  maxLength={40}
                  required
                  value={inviterName}
                  onChange={(e) => setInviterName(e.target.value)}
                  placeholder={t('예: 필립 / SteveMC', 'e.g. Phillip')}
                />
                <p className={styles.hintText}>
                  {t('받는 사람의 초대장 카드에 “초대자”로 표시됩니다.', 'Shown as the inviter on the recipient’s card.')}
                </p>
              </div>

              <div className={styles.field}>
                <label htmlFor="invite-note">
                  {t('관리 메모 (선택)', 'Internal note (optional)')}
                </label>
                <input
                  id="invite-note"
                  type="text"
                  maxLength={120}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('예: 친구 지훈 초대용', 'e.g. Friends group')}
                />
              </div>

              {error && (
                <div className={styles.errorBox} role="alert">
                  {error}
                </div>
              )}

              <div className={styles.actions}>
                <button type="submit" className={styles.primaryBtn} disabled={submitting}>
                  {submitting ? t('생성 중...', 'Creating...') : t('초대장 만들기', 'Create invite')}
                </button>
              </div>
            </form>

            {created && (
              <div className={styles.resultBox} role="status" aria-live="polite">
                <p className={styles.eyebrow}>
                  {t('초대장 생성 완료', 'INVITATION READY')} · {created.inviterName}
                </p>
                <input
                  readOnly
                  aria-label={t('생성된 초대장 링크', 'Generated invite URL')}
                  className={styles.resultUrl}
                  value={created.inviteUrl}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <p className={styles.hintText}>
                  {t('만료 시각: ', 'Expires: ')}
                  {new Date(created.expiresAt).toLocaleString(language === 'ko' ? 'ko-KR' : 'en-US')}
                </p>
                <div className={styles.actions}>
                  <button type="button" className={styles.primaryBtn} onClick={handleCopy}>
                    {copied === 'copied'
                      ? t('링크 복사 완료!', 'Copied!')
                      : copied === 'manual'
                        ? t('위 입력창에서 복사해 주세요', 'Copy from input above')
                        : t('초대장 링크 복사', 'Copy invite link')}
                  </button>
                  <Link href={created.invitePath} className={styles.secondaryBtn}>
                    {t('초대장 열기', 'Preview invite')} ↗
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </motion.div>
    </main>
  );
}
