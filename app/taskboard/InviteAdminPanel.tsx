'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../client/supabase';
import { useLanguage } from '../components/LanguageProvider';
import styles from '../styles/functional.module.css';

interface InviteConfig {
  hasEntryKey: boolean;
  entryKeyHint: string;
  entryKeyVersion: number;
  kakaoUrl: string;
  kakaoCode: string;
  discordUrl: string;
  updatedAt: string | null;
}

interface AdminInviteRow {
  id: string;
  tokenHint: string;
  inviterName: string;
  note: string;
  acceptCount: number;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export default function InviteAdminPanel() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';

  const [loading, setLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [config, setConfig] = useState<InviteConfig | null>(null);
  const [invites, setInvites] = useState<AdminInviteRow[]>([]);
  const [filterMode, setFilterMode] = useState<'active' | 'all'>('active');

  const [kakaoUrl, setKakaoUrl] = useState('');
  const [kakaoCode, setKakaoCode] = useState('');
  const [discordUrl, setDiscordUrl] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);

  const [rotatingEntry, setRotatingEntry] = useState(false);
  const [newEntryUrl, setNewEntryUrl] = useState('');
  const [entryCopied, setEntryCopied] = useState(false);

  const [quickInviter, setQuickInviter] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [creatingQuick, setCreatingQuick] = useState(false);
  const [quickInviteUrl, setQuickInviteUrl] = useState('');
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const getToken = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? '';
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    setSchemaMissing(false);
    try {
      const token = await getToken();
      const response = await fetch('/api/admin/invites', {
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      const payload = await response.json();
      if (!response.ok) {
        if (payload?.code === 'SCHEMA_NOT_READY') setSchemaMissing(true);
        setError(payload?.error || t('초대장 정보를 불러오지 못했습니다.', 'Failed to load invites.'));
        return;
      }
      setConfig(payload.config);
      setKakaoUrl(payload.config?.kakaoUrl ?? '');
      setKakaoCode(payload.config?.kakaoCode ?? '');
      setDiscordUrl(payload.config?.discordUrl ?? '');
      setInvites(Array.isArray(payload.invites) ? payload.invites : []);
    } catch {
      setError(t('네트워크 오류가 발생했습니다.', 'Network error.'));
    } finally {
      setLoading(false);
    }
  }, [getToken, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveConfig = async (event: FormEvent) => {
    event.preventDefault();
    setSavingConfig(true);
    setError('');
    setFeedback('');
    try {
      const token = await getToken();
      const response = await fetch('/api/admin/invites/config', {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ kakaoUrl, kakaoCode, discordUrl }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || t('커뮤니티 설정 저장에 실패했습니다.', 'Failed to save settings.'));
        return;
      }
      setConfig((prev) => ({ ...(prev ?? { hasEntryKey: false }), ...payload.config }));
      setFeedback(t('커뮤니티 링크 및 참여코드가 저장되었습니다.', 'Community settings saved.'));
    } catch {
      setError(t('네트워크 오류가 발생했습니다.', 'Network error.'));
    } finally {
      setSavingConfig(false);
    }
  };

  const handleRotateEntry = async () => {
    setRotatingEntry(true);
    setError('');
    setFeedback('');
    setEntryCopied(false);
    try {
      const token = await getToken();
      const response = await fetch('/api/admin/invites/rotate-entry', {
        method: 'POST',
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || t('입장 링크 발급에 실패했습니다.', 'Failed to rotate entry link.'));
        return;
      }
      setNewEntryUrl(payload.entryUrl);
      setConfig((prev) =>
        prev
          ? {
              ...prev,
              hasEntryKey: true,
              entryKeyHint: payload.entryKeyHint,
              entryKeyVersion: payload.entryKeyVersion,
              updatedAt: payload.updatedAt,
            }
          : prev,
      );
      setFeedback(t('새 초대장 제작 입장 링크가 발급되었습니다. 기존 링크와 쿠키는 즉시 무효화됩니다.', 'New creator entry link issued. Previous links and sessions were invalidated.'));
    } catch {
      setError(t('네트워크 오류가 발생했습니다.', 'Network error.'));
    } finally {
      setRotatingEntry(false);
    }
  };

  const handleQuickCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!quickInviter.trim()) return;
    setCreatingQuick(true);
    setError('');
    setFeedback('');
    try {
      const token = await getToken();
      const response = await fetch('/api/invites', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ inviterName: quickInviter.trim(), note: quickNote.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || t('초대장 생성에 실패했습니다.', 'Failed to create invite.'));
        return;
      }
      setQuickInviteUrl(payload.inviteUrl);
      setQuickInviter('');
      setQuickNote('');
      setFeedback(t('24시간 초대장이 생성되었습니다.', '24-hour invite created.'));
      await loadData();
    } catch {
      setError(t('네트워크 오류가 발생했습니다.', 'Network error.'));
    } finally {
      setCreatingQuick(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setRevokingId(id);
    setError('');
    setFeedback('');
    try {
      const token = await getToken();
      const response = await fetch(`/api/admin/invites/${id}`, {
        method: 'DELETE',
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error || t('초대장 회수에 실패했습니다.', 'Failed to revoke invite.'));
        return;
      }
      setFeedback(t('초대장이 즉시 회수되었습니다.', 'Invite revoked.'));
      await loadData();
    } catch {
      setError(t('네트워크 오류가 발생했습니다.', 'Network error.'));
    } finally {
      setRevokingId(null);
    }
  };

  const copyText = async (value: string, markEntry = false) => {
    try {
      await navigator.clipboard.writeText(value);
      if (markEntry) setEntryCopied(true);
      setFeedback(t('클립보드에 복사했습니다.', 'Copied to clipboard.'));
    } catch {
      setFeedback(t('자동 복사가 차단되었습니다. 입력창에서 직접 복사해 주세요.', 'Copy manually from the input field.'));
    }
  };

  const nowMs = Date.now();
  const getInviteStatus = (item: AdminInviteRow) => {
    if (item.revokedAt) return 'revoked';
    if (new Date(item.expiresAt).getTime() <= nowMs) return 'expired';
    return 'active';
  };

  const visibleInvites = invites.filter((item) =>
    filterMode === 'all' ? true : getInviteStatus(item) === 'active',
  );
  const activeCount = invites.filter((item) => getInviteStatus(item) === 'active').length;

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {schemaMissing && (
        <div style={{ padding: 20, border: '1px solid #f0783d', background: '#fff7ed', color: '#7c2d12', lineHeight: 1.6 }}>
          <strong>{t('DB 마이그레이션 적용 필요', 'Database Migration Required')}</strong>
          <p style={{ margin: '8px 0 0', fontSize: 14 }}>
            {t(
              'Supabase SQL Editor에서 database/migrations/20261207_invite_system.sql 을 실행한 뒤 새로고침하세요.',
              'Run database/migrations/20261207_invite_system.sql in Supabase SQL Editor, then refresh.',
            )}
          </p>
        </div>
      )}

      {error && (
        <div role="alert" style={{ padding: 14, border: '1px solid #ef4444', background: '#fef2f2', color: '#b91c1c', fontSize: 14 }}>
          {error}
        </div>
      )}

      {feedback && (
        <div role="status" aria-live="polite" style={{ padding: 14, border: '1px solid #127575', background: '#eff9f9', color: '#0f5f5f', fontSize: 14 }}>
          {feedback}
        </div>
      )}

      <div className={styles.reportLayout} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 20 }}>
          {/* 1. 제작 페이지 입장 링크 관리 */}
          <section className={styles.reportSurface} style={{ padding: 24, border: '1px solid var(--color-hairline)', background: '#ffffff', display: 'grid', gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-ink)' }}>
              {t('1. 제작 페이지 입장 링크 (복사 방지 게이트)', '1. Creator Entry Link (Copy-Proof Gate)')}
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-mute)', lineHeight: 1.6 }}>
              {t(
                '카톡/디코 공지에 올려둘 입장 전용 링크입니다. 누르면 쿠키를 발급하고 /invite/create 로 즉시 리다이렉트되므로, 일반 유저가 /invite/create 주소를 복사해 전달해도 타인은 접속할 수 없습니다.',
                'Post this entry link in KakaoTalk/Discord announcements. Clicking sets an HttpOnly session cookie and redirects to /invite/create.',
              )}
            </p>
            <div style={{ fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--m2-teal-deep)' }}>
              {config?.hasEntryKey
                ? `Active · v${config.entryKeyVersion} (${config.entryKeyHint})`
                : t('아직 입장 링크가 발급되지 않았습니다.', 'No entry link issued yet.')}
            </div>
            <button
              type="button"
              onClick={handleRotateEntry}
              disabled={rotatingEntry || loading}
              className={styles.reportPublishButton}
              style={{ minHeight: 44, padding: '10px 18px', border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 700, cursor: 'pointer', width: 'fit-content' }}
            >
              {rotatingEntry
                ? t('발급 중...', 'Rotating...')
                : config?.hasEntryKey
                  ? t('입장 링크 재발급 (기존 링크 무효화)', 'Rotate Entry Link')
                  : t('입장 링크 최초 발급', 'Issue Entry Link')}
            </button>

            {newEntryUrl && (
              <div style={{ display: 'grid', gap: 8, padding: 12, border: '1px solid var(--m2-teal-deep)', background: '#eff9f9' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#0f5f5f' }}>
                  {t('새 입장 링크 (한 번만 표시됩니다)', 'New Entry URL (shown once)')}
                </span>
                <input
                  readOnly
                  value={newEntryUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  style={{ width: '100%', minHeight: 44, padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: 12 }}
                />
                <button
                  type="button"
                  onClick={() => copyText(newEntryUrl, true)}
                  className={styles.secondaryAction}
                  style={{ minHeight: 44, width: 'fit-content' }}
                >
                  {entryCopied ? t('복사됨!', 'Copied!') : t('입장 링크 복사', 'Copy Entry Link')}
                </button>
              </div>
            )}
          </section>

          {/* 2. 커뮤니티 링크 & 참여코드 */}
          <section className={styles.reportSurface} style={{ padding: 24, border: '1px solid var(--color-hairline)', background: '#ffffff', display: 'grid', gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-ink)' }}>
              {t('2. 커뮤니티 입장 링크 · 참여코드', '2. Community Links & Access Code')}
            </h2>
            <form onSubmit={handleSaveConfig} style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gap: 6 }}>
                <label htmlFor="admin-kakao-url" style={{ fontSize: 13, fontWeight: 600 }}>
                  {t('카카오톡 오픈채팅 URL', 'KakaoTalk URL')}
                </label>
                <input
                  id="admin-kakao-url"
                  type="url"
                  value={kakaoUrl}
                  onChange={(e) => setKakaoUrl(e.target.value)}
                  placeholder="https://open.kakao.com/o/..."
                  style={{ width: '100%', minHeight: 44, padding: '8px 12px', border: '1px solid var(--color-hairline-strong)' }}
                />
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                <label htmlFor="admin-kakao-code" style={{ fontSize: 13, fontWeight: 600 }}>
                  {t('카카오톡 참여코드 (선택)', 'KakaoTalk Access Code (optional)')}
                </label>
                <input
                  id="admin-kakao-code"
                  type="text"
                  maxLength={80}
                  value={kakaoCode}
                  onChange={(e) => setKakaoCode(e.target.value)}
                  placeholder={t('예: stime2026', 'e.g. stime2026')}
                  style={{ width: '100%', minHeight: 44, padding: '8px 12px', border: '1px solid var(--color-hairline-strong)' }}
                />
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                <label htmlFor="admin-discord-url" style={{ fontSize: 13, fontWeight: 600 }}>
                  {t('Discord 초대 URL', 'Discord Invite URL')}
                </label>
                <input
                  id="admin-discord-url"
                  type="url"
                  value={discordUrl}
                  onChange={(e) => setDiscordUrl(e.target.value)}
                  placeholder="https://discord.gg/..."
                  style={{ width: '100%', minHeight: 44, padding: '8px 12px', border: '1px solid var(--color-hairline-strong)' }}
                />
              </div>
              <button
                type="submit"
                disabled={savingConfig || loading}
                className={styles.reportPublishButton}
                style={{ minHeight: 44, padding: '10px 18px', border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 700, cursor: 'pointer', width: 'fit-content' }}
              >
                {savingConfig ? t('저장 중...', 'Saving...') : t('커뮤니티 설정 저장', 'Save Community Settings')}
              </button>
            </form>
          </section>

          {/* 3. 관리자 직접 초대장 발급 */}
          <section className={styles.reportSurface} style={{ padding: 24, border: '1px solid var(--color-hairline)', background: '#ffffff', display: 'grid', gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-ink)' }}>
              {t('3. 관리자 빠른 초대장 발급 (24h)', '3. Quick Admin Invite (24h)')}
            </h2>
            <form onSubmit={handleQuickCreate} style={{ display: 'grid', gap: 12 }}>
              <input
                type="text"
                maxLength={40}
                required
                value={quickInviter}
                onChange={(e) => setQuickInviter(e.target.value)}
                placeholder={t('초대자 이름 (예: 관리자)', 'Inviter name')}
                style={{ width: '100%', minHeight: 44, padding: '8px 12px', border: '1px solid var(--color-hairline-strong)' }}
              />
              <input
                type="text"
                maxLength={120}
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder={t('메모 (선택)', 'Note (optional)')}
                style={{ width: '100%', minHeight: 44, padding: '8px 12px', border: '1px solid var(--color-hairline-strong)' }}
              />
              <button
                type="submit"
                disabled={creatingQuick || loading}
                className={styles.secondaryAction}
                style={{ minHeight: 44, width: 'fit-content' }}
              >
                {creatingQuick ? t('발급 중...', 'Creating...') : t('24시간 초대장 발급', 'Create 24h Invite')}
              </button>
            </form>
            {quickInviteUrl && (
              <div style={{ display: 'grid', gap: 8 }}>
                <input
                  readOnly
                  value={quickInviteUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  style={{ width: '100%', minHeight: 44, padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: 12 }}
                />
                <button
                  type="button"
                  onClick={() => copyText(quickInviteUrl)}
                  className={styles.secondaryAction}
                  style={{ minHeight: 44, width: 'fit-content' }}
                >
                  {t('초대장 링크 복사', 'Copy Invite Link')}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* 4. 활성화된 초대장 조회 및 관리 */}
        <section className={styles.reportSurface} style={{ border: '1px solid var(--color-hairline)', background: '#ffffff', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: 20, borderBottom: '1px solid var(--color-hairline)', background: 'var(--color-canvas)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <strong style={{ fontSize: 16 }}>
                {t('초대장 현황', 'Invitations')} ({activeCount} {t('활성', 'active')} / {invites.length} {t('전체', 'total')})
              </strong>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setFilterMode('active')}
                className={styles.secondaryAction}
                style={{ minHeight: 44, fontWeight: filterMode === 'active' ? 700 : 400 }}
              >
                {t('활성 중만', 'Active')}
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={styles.secondaryAction}
                style={{ minHeight: 44, fontWeight: filterMode === 'all' ? 700 : 400 }}
              >
                {t('전체 보기', 'All')}
              </button>
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className={styles.secondaryAction}
                style={{ minHeight: 44 }}
              >
                {loading ? t('불러오는 중...', 'Refreshing...') : t('새로고침', 'Refresh')}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {visibleInvites.length === 0 ? (
              <p style={{ padding: 28, textAlign: 'center', color: 'var(--color-mute)', fontSize: 14 }}>
                {t('표시할 초대장이 없습니다.', 'No invitations found.')}
              </p>
            ) : (
              visibleInvites.map((item) => {
                const st = getInviteStatus(item);
                const statusLabel =
                  st === 'active' ? t('활성', 'Active') : st === 'revoked' ? t('회수됨', 'Revoked') : t('만료됨', 'Expired');
                const badgeColor =
                  st === 'active' ? '#0f5f5f' : st === 'revoked' ? '#b91c1c' : '#64748b';
                const badgeBg =
                  st === 'active' ? '#eff9f9' : st === 'revoked' ? '#fef2f2' : '#f1f5f9';

                return (
                  <div
                    key={item.id}
                    style={{
                      padding: 20,
                      borderBottom: '1px solid var(--color-hairline)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <strong style={{ fontSize: 16, color: 'var(--color-ink)' }}>{item.inviterName}</strong>
                        <span style={{ padding: '2px 8px', fontSize: 11, fontWeight: 700, background: badgeBg, color: badgeColor, borderRadius: 99 }}>
                          {statusLabel}
                        </span>
                        <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--color-mute)' }}>
                          {item.tokenHint}
                        </span>
                      </div>
                      {item.note && (
                        <div style={{ fontSize: 13, color: 'var(--color-ink)' }}>{item.note}</div>
                      )}
                      <div style={{ fontSize: 12, color: 'var(--color-mute)' }}>
                        {t('동의 수', 'Accepts')}: <strong>{item.acceptCount}</strong> · {t('만료', 'Expires')}:{' '}
                        {new Date(item.expiresAt).toLocaleString(isKorean ? 'ko-KR' : 'en-US')}
                      </div>
                    </div>

                    {st === 'active' && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(item.id)}
                        disabled={revokingId === item.id}
                        className={styles.reportDeleteButton}
                        style={{ minHeight: 44, padding: '8px 14px', background: '#fef2f2', color: '#ef4444', border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {revokingId === item.id ? t('회수 중...', 'Revoking...') : t('즉시 회수', 'Revoke')}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
