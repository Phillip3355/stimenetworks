'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../components/LanguageProvider';
import useMotionPreference from '../components/useMotionPreference';
import scrollConversation from '../components/scrollConversation';
import { appendUniqueMessage, isNearChatBottom } from '../shared/chatScroll.mjs';
import { supabase } from '../client/supabase';
import { listInquiries, listMessages, sendMessage, deleteInquiry } from '../client/inquiries';
import { listReports, publishReport, getReport, updateReport, deleteReport } from '../client/reports';
import { useAuthSession } from '../client/useAuthSession';
import { INPUT_LIMITS, normalizeReportSlug } from '../shared/inputPolicy.mjs';
import { copyReportLink } from '../shared/reportManagement.mjs';
import InviteAdminPanel from './InviteAdminPanel';
import styles from '../styles/functional.module.css';

interface Inquiry {
  id: string;
  inquiry_code: string;
  nickname: string;
  status: 'open' | 'replied' | string;
  created_at: string;
}

interface InquiryMessage {
  id: string;
  sender: 'user' | 'admin' | string;
  message: string;
  created_at: string;
}

interface ReportRecord {
  id: string;
  slug: string;
  created_at: string;
}


const inquiryIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function TaskboardPage() {
  return (
    <Suspense fallback={<TaskboardLoading />}>
      <TaskboardContent />
    </Suspense>
  );
}

function TaskboardLoading() {
  const { t } = useLanguage();
  return <main className={styles.main}><div className={styles.sectionContent}><div className={styles.loadingState} role="status" aria-busy="true"><div className={styles.spinner} aria-hidden="true" /><p>{t('로그인 상태 확인 중...', 'Checking your session...')}</p></div></div></main>;
}

function TaskboardContent() {
  const { t } = useLanguage();
  const reduceMotion = useMotionPreference();
  const searchParams = useSearchParams();
  const inquiryIdFromUrl = searchParams.get('inquiry');
  const requestedInquiryId = inquiryIdPattern.test(inquiryIdFromUrl ?? '') ? inquiryIdFromUrl : null;

  // 상태 관리
  const { user, isAdmin, isAuthLoading } = useAuthSession();

  // 어드민 데이터 상태
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [messages, setMessages] = useState<InquiryMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [replyError, setReplyError] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 탭 및 보고서 관리 상태
  const [activeTab, setActiveTab] = useState<'support' | 'report' | 'invites'>('support');
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [reportSlug, setReportSlug] = useState('');
  const [reportContent, setReportContent] = useState('');
  const [isPublishingReport, setIsPublishingReport] = useState(false);
  const [reportFeedback, setReportFeedback] = useState('');
  const [reportFeedbackIsError, setReportFeedbackIsError] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [loadingReportId, setLoadingReportId] = useState<string | null>(null);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<{ id: string; state: string; value: string } | null>(null);
  const reportEditorRef = useRef<HTMLDivElement>(null);
  const reportSlugRef = useRef<HTMLInputElement>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const scrollIntentRef = useRef<'initial' | 'send' | 'append' | null>(null);
  const appliedInquiryRef = useRef<string | null>(null);

  useEffect(() => {
    setReplyText('');
    setReplyError('');
  }, [selectedInquiry?.id]);

  const handleChatFeedScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    isNearBottomRef.current = isNearChatBottom(el.scrollTop, el.scrollHeight, el.clientHeight);
  };

  // 스마트 자동 스크롤 (과거 내용을 올려 보는 중에는 강제 스크롤하지 않음)
  useEffect(() => {
    if (messages.length === 0) return;
    const intent = scrollIntentRef.current;
    scrollIntentRef.current = null;
    if (intent === 'initial') {
      scrollConversation(messagesEndRef.current, reduceMotion, { force: true, instant: true });
      isNearBottomRef.current = true;
      return;
    }
    if (intent === 'send') {
      scrollConversation(messagesEndRef.current, reduceMotion, { force: true, instant: false });
      isNearBottomRef.current = true;
      return;
    }
    scrollConversation(messagesEndRef.current, reduceMotion, {
      force: false,
      stickToBottom: isNearBottomRef.current,
    });
  }, [messages, reduceMotion]);

  // 2. 어드민 인증이 완료되었을 때 모든 문의 목록 실시간 동기화
  useEffect(() => {
    if (!user || !isAdmin) {
      setInquiries([]);
      setSelectedInquiry(null);
      setMessages([]);
      return;
    }
    let cancelled = false;
    if (!requestedInquiryId) appliedInquiryRef.current = null;

    // 초기 문의방 목록 조회
    async function loadInquiries() {
      const { data, error } = await listInquiries();
      if (!cancelled && !error && data) {
        setInquiries(data);
        const requestedInquiry = data.find((inquiry) => inquiry.id === requestedInquiryId);
        if (requestedInquiry && appliedInquiryRef.current !== requestedInquiryId) {
          appliedInquiryRef.current = requestedInquiryId;
          setSelectedInquiry(requestedInquiry);
        }
      }
    }
    loadInquiries();

    // 실시간 방 등록/변경 감지
    const inquiriesChannel = supabase
      .channel('inquiries_admin_feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inquiries' },
        () => {
          loadInquiries();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(inquiriesChannel);
    };
  }, [user, isAdmin, requestedInquiryId]);

  // 2.5. 어드민 인증이 완료되었을 때 보고서 목록 동기화
  useEffect(() => {
    if (!user || !isAdmin) { setReports([]); return; }
    let cancelled = false;

    async function loadReports() {
      const { data, error } = await listReports();
      if (!cancelled && !error && data) {
        setReports(data);
      }
    }
    loadReports();

    const reportsChannel = supabase
      .channel('reports_admin_feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => {
        loadReports();
      })
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(reportsChannel);
    };
  }, [user, isAdmin]);

  // 3. 선택한 특정 문의의 대화 내역 실시간 동기화
  const selectedInquiryId = selectedInquiry?.id ?? null;

  useEffect(() => {
    if (!selectedInquiryId) return;
    let cancelled = false;
    isNearBottomRef.current = true;
    scrollIntentRef.current = 'initial';
    setMessages([]);

    // 초기 메시지 로드
    async function loadMessages() {
      const { data, error } = await listMessages(selectedInquiryId as string);
      if (!cancelled && !error && data) {
        scrollIntentRef.current = 'initial';
        setMessages(data);
      }
    }
    loadMessages();

    // 실시간 메시지 유입 감지
    const messagesChannel = supabase
      .channel(`admin_chat_${selectedInquiryId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'inquiry_messages',
          filter: `inquiry_id=eq.${selectedInquiryId}`,
        },
        (payload) => {
          if (cancelled) return;
          setMessages((prev) => appendUniqueMessage(prev, payload.new as InquiryMessage));
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(messagesChannel);
    };
  }, [selectedInquiryId]);

  // 구글 로그인 트리거
  const handleGoogleSignIn = async () => {
    try {
      const taskboardPath = requestedInquiryId
        ? `/taskboard?inquiry=${encodeURIComponent(requestedInquiryId)}`
        : '/taskboard';
      const redirectUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(taskboardPath)}`;

      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
    } catch (err) {
      console.error(err);
    }
  };

  // 구글 로그아웃
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setSelectedInquiry(null);
      setMessages([]);
    } catch (err) {
      console.error(err);
    }
  };

  // 관리자 답장 전송 (복수의 어드민이 작성해도 'admin' 단일 아이덴티티로 전송)
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentText = replyText.trim();
    if (isSubmittingReply || !currentText || currentText.length > INPUT_LIMITS.message || !selectedInquiry || !isAdmin) return;

    setReplyText('');
    setReplyError('');
    setIsSubmittingReply(true);

    try {
      const { data: sentMsg, error: msgError } = await sendMessage(selectedInquiry.id, currentText, 'admin');

      if (msgError) throw msgError;

      if (sentMsg?.id) {
        scrollIntentRef.current = 'send';
        setMessages((prev) => appendUniqueMessage(prev, sentMsg as InquiryMessage));
      }
    } catch (err) {
      console.error(err);
      setReplyText(currentText);
      setReplyError(t('답장 전송에 실패했습니다. 다시 시도해 주세요.', 'Failed to send reply. Please try again.'));
    } finally {
      setIsSubmittingReply(false);
    }
  };

  // 대화 종료 및 삭제
  const handleDeleteInquiry = async () => {
    if (!selectedInquiry) return;
    const confirmDelete = window.confirm(t('정말로 이 대화를 종료하고 삭제하시겠습니까? 모든 대화 내역이 완전히 삭제됩니다.', 'Are you sure you want to end and delete this chat? All logs will be permanently deleted.'));
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      const { error } = await deleteInquiry(selectedInquiry.id);
      if (error) throw error;
      
      setInquiries((prev) => prev.filter((i) => i.id !== selectedInquiry.id));
      setSelectedInquiry(null);
      setMessages([]);
    } catch (err) {
      console.error('Failed to delete inquiry:', err);
      alert(t('삭제에 실패했습니다.', 'Failed to delete.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelReportEdit = () => {
    setEditingReportId(null);
    setReportSlug('');
    setReportContent('');
    setReportFeedback('');
    setReportFeedbackIsError(false);
  };

  const handleEditReport = async (id: string) => {
    if (!isAdmin || isPublishingReport || loadingReportId || deletingReportId) return;
    setLoadingReportId(id);
    setReportFeedback('');
    setReportFeedbackIsError(false);
    try {
      const { data, error } = await getReport(id);
      if (error || !data) throw error ?? new Error('Report not found');
      setEditingReportId(data.id);
      setReportSlug(data.slug);
      setReportContent(data.content);
    } catch (err) {
      console.error('Failed to load report:', err);
      setReportFeedbackIsError(true);
      setReportFeedback(t('보고서를 불러오지 못했습니다. 다시 시도해주세요.', 'Could not load the report. Please try again.'));
    } finally {
      setLoadingReportId(null);
      requestAnimationFrame(() => {
        reportEditorRef.current?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
        reportSlugRef.current?.focus({ preventScroll: true });
      });
    }
  };

  const handleCopyReportLink = async (item: ReportRecord) => {
    const feedback = await copyReportLink(item.slug, window.location.origin, navigator.clipboard);
    setCopyFeedback({ id: item.id, ...feedback });
  };

  // 보고서 발행 및 수정 처리
  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || isPublishingReport || loadingReportId || deletingReportId) return;
    setReportFeedbackIsError(false);
    if (!reportSlug.trim() || !reportContent.trim()) {
      setReportFeedbackIsError(true);
      setReportFeedback(t('URL 경로와 내용을 모두 입력해주세요.', 'Please enter both URL path and content.'));
      return;
    }
    setIsPublishingReport(true);
    setReportFeedback('');

    const formattedSlug = normalizeReportSlug(reportSlug);
    if (!formattedSlug || reportContent.length > INPUT_LIMITS.report) {
      setReportFeedbackIsError(true);
      setReportFeedback(t('유효한 URL 경로와 200,000자 이내의 내용을 입력해 주세요.', 'Enter a valid path and content within 200,000 characters.'));
      setIsPublishingReport(false);
      return;
    }

    try {
      const result = editingReportId
        ? await updateReport(editingReportId, formattedSlug, reportContent)
        : await publishReport(formattedSlug, reportContent);
      const { error } = result;

      if (error) {
        if (error.code === '23505') {
          throw new Error(t('이미 존재하는 URL 경로입니다.', 'This URL path already exists.'));
        }
        throw error;
      }

      if (editingReportId && result.data) {
        const updated = result.data as ReportRecord;
        setReports((prev) => prev.map((item) => item.id === updated.id ? updated : item));
        setCopyFeedback((prev) => prev?.id === updated.id ? null : prev);
      }
      setEditingReportId(null);
      setReportSlug('');
      setReportContent('');
      setReportFeedback(editingReportId
        ? t('보고서 수정이 저장되었습니다.', 'Report changes saved successfully.')
        : t('보고서가 성공적으로 발행되었습니다!', 'Report published successfully!'));
    } catch (err: unknown) {
      console.error(err);
      setReportFeedbackIsError(true);
      setReportFeedback(err instanceof Error ? err.message : editingReportId
        ? t('보고서 수정에 실패했습니다. 입력한 내용은 유지됩니다.', 'Could not save the report. Your edits have been kept.')
        : t('보고서 발행 중 오류가 발생했습니다.', 'Error occurred while publishing.'));
    } finally {
      setIsPublishingReport(false);
    }
  };

  // 보고서 삭제 처리
  const handleDeleteReport = async (id: string) => {
    if (!isAdmin || isPublishingReport || loadingReportId || deletingReportId) return;
    const confirmDelete = window.confirm(t('정말로 이 보고서를 삭제하시겠습니까?', 'Are you sure you want to delete this report?'));
    if (!confirmDelete) return;

    setDeletingReportId(id);
    try {
      const { error } = await deleteReport(id);
      if (error) throw error;
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (editingReportId === id) handleCancelReportEdit();
      setCopyFeedback((prev) => prev?.id === id ? null : prev);
    } catch (err) {
      console.error('Failed to delete report:', err);
      alert(t('삭제에 실패했습니다.', 'Failed to delete.'));
    } finally {
      setDeletingReportId(null);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.consoleMasthead}><span>STIMEMC / ADMIN</span><Link href="/support">{t('문의 페이지', 'Support')} ↗</Link></div>
      <AnimatePresence mode="wait">
        {isAuthLoading ? (
          // 로딩 중 UI
          <div className={styles.loadingState} role="status" aria-busy="true">
            <div className={styles.spinner} aria-hidden="true" />
            <p>{t('로그인 상태 확인 중...', 'Checking your session...')}</p>
          </div>
        ) : !user ? (
          // ================= [화면 1: 어드민 로그인 유도창] =================
          <motion.div
            key="login-gate"
            className={styles.gateFrame}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            style={{
              minHeight: '80vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
          >
            <div
              className={styles.adminGateCard}
              style={{
                width: '100%',
                maxWidth: '440px',
                border: '1px solid var(--color-hairline)',
                borderRadius: 'var(--radius-sm)',
                background: '#ffffff',
                padding: '48px 36px',
                boxShadow: '0 4px 30px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '28px',
                textAlign: 'center'
              }}
            >
              <div>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--color-primary)'
                }}>
                  StimeMC Admin Platform
                </span>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '8px 0 0', color: 'var(--color-ink)' }}>
                  Taskboard Auth
                </h1>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--color-mute)', lineHeight: 1.6 }}>
                {t(
                  '문의 상담 대시보드 접근을 위해 어드민으로 허가된 구글 계정으로 로그인해 주시기 바랍니다.',
                  'To access the support console, please sign in with an authorized administrator Google account.'
                )}
              </p>

              <button
                onClick={handleGoogleSignIn}
                className={`${styles.buttonOutline} ${styles.adminGateButton}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  background: 'var(--color-primary)',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 700,
                  padding: '14px',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#ffffff"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#ffffff" opacity="0.8"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#ffffff" opacity="0.8"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#ffffff" opacity="0.8"/>
                </svg>
                {t('구글 로그인으로 어드민 접속', 'Google Sign In for Admin')}
              </button>
            </div>
          </motion.div>
        ) : !isAdmin ? (
          // ================= [화면 2: 관리자 권한 없는 경우의 차단창] =================
          <motion.div
            key="access-denied"
            className={styles.gateFrame}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            style={{
              minHeight: '80vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
          >
            <div
              className={styles.adminAccessCard}
              style={{
                width: '100%',
                maxWidth: '460px',
                border: '1px solid #fee2e2',
                borderRadius: 'var(--radius-sm)',
                background: '#ffffff',
                padding: '48px 36px',
                boxShadow: '0 4px 30px rgba(239, 68, 68, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                textAlign: 'center'
              }}
            >
              <div>
                <span className={styles.deniedLabel}>ACCESS / RESTRICTED</span>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '12px 0 0', color: '#ef4444' }}>
                  Access Denied
                </h1>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--color-mute)', lineHeight: 1.6 }}>
                로그인하신 구글 계정(<code>{user.email}</code>)은 등록된 관리자 목록에 존재하지 않습니다. 어드민 권한이 있는 계정으로 다시 접속해 주세요.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  onClick={handleLogout}
                  className={`${styles.buttonOutline} ${styles.adminGateButton}`}
                  style={{
                    cursor: 'pointer',
                    background: 'var(--color-primary)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    padding: '12px'
                  }}
                >
                  {t('다른 계정으로 로그인', 'Switch Account')}
                </button>
                <Link
                  href="/"
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-mute)',
                    textDecoration: 'underline'
                  }}
                >
                  {t('메인 페이지로 돌아가기', 'Return to Main')}
                </Link>
              </div>
            </div>
          </motion.div>
        ) : (
          // ================= [화면 3: 어드민 실시간 상담 콘솔] =================
          <motion.div
            key="dashboard"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.sectionCanvas}
            style={{ padding: '40px 0' }}
          >
            <div className={styles.sectionContent}>
              <div className={styles.workspaceBoundary}>
              {/* 대시보드 타이틀 헤더 */}
              <div className={styles.adminPanelHeader} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '32px',
                borderBottom: '1px solid var(--color-hairline)',
                paddingBottom: '20px'
              }}>
                <div>
                  <p className={styles.eyebrow}>StimeMC Admin Platform</p>
                  <h1 className={styles.consoleTitle}>{t('관리자 콘솔', 'Administrator console')}</h1>
                  <div className={styles.adminTabList} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginTop: '12px' }}>
                    <button
                      onClick={() => setActiveTab('support')}
                      className={`${styles.adminTab} ${activeTab === 'support' ? styles.adminTabActive : ''}`}
                      style={{
                        padding: '10px 20px', border: 'none', background: activeTab === 'support' ? 'var(--color-primary)' : 'transparent',
                        color: activeTab === 'support' ? '#fff' : 'var(--color-mute)', borderRadius: '30px', fontWeight: 800, cursor: 'pointer',
                        fontSize: '1.05rem', transition: 'all 0.2s ease'
                      }}
                    >
                      {t('문의 관리', 'Support Console')}
                    </button>
                    <button
                      onClick={() => setActiveTab('report')}
                      className={`${styles.adminTab} ${activeTab === 'report' ? styles.adminTabActive : ''}`}
                      style={{
                        padding: '10px 20px', border: 'none', background: activeTab === 'report' ? 'var(--color-primary)' : 'transparent',
                        color: activeTab === 'report' ? '#fff' : 'var(--color-mute)', borderRadius: '30px', fontWeight: 800, cursor: 'pointer',
                        fontSize: '1.05rem', transition: 'all 0.2s ease'
                      }}
                    >
                      {t('보고서 발행', 'Publish Report')}
                    </button>
                    <button
                      onClick={() => setActiveTab('invites')}
                      className={`${styles.adminTab} ${activeTab === 'invites' ? styles.adminTabActive : ''}`}
                      style={{
                        padding: '10px 20px', border: 'none', background: activeTab === 'invites' ? 'var(--color-primary)' : 'transparent',
                        color: activeTab === 'invites' ? '#fff' : 'var(--color-mute)', borderRadius: '30px', fontWeight: 800, cursor: 'pointer',
                        fontSize: '1.05rem', transition: 'all 0.2s ease'
                      }}
                    >
                      {t('초대장 관리', 'Invites')}
                    </button>
                  </div>

                </div>
                <div className={styles.adminAccountBar} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span className={styles.adminAccountEmail} style={{ fontSize: '0.85rem', color: 'var(--color-mute)' }}>
                    Admin: <strong>{user.email}</strong>
                  </span>
                  <button
                    onClick={handleLogout}
                    className={styles.adminLogoutButton}
                    style={{
                      background: 'transparent',
                      border: '1px solid #ef4444',
                      color: '#ef4444',
                      padding: '10px 20px',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {t('로그아웃', 'Logout')}
                  </button>
                </div>
              </div>

              {/* 2열 스플릿 레이아웃 (좌: 문의 리스트 / 우: 상세 채팅) */}
              {activeTab === 'support' && (
                <div className={`${styles.dashboardGrid} ${styles.taskboardGrid} ${
                  selectedInquiry ? styles.activeChat : ''
                }`}>
                {/* 2-1. 좌측: 유저 문의 리스트 */}
                <div className={styles.listPanelBox}>
                  <div className={styles.panelSectionHeader} style={{
                    padding: '20px',
                    borderBottom: '1px solid var(--color-hairline)',
                    background: 'var(--color-canvas)',
                    fontWeight: 700,
                    color: 'var(--color-ink)'
                  }}>
                    {t('전체 티켓 목록', 'Active Support Tickets')} ({inquiries.length})
                  </div>
                  <div style={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    {inquiries.length === 0 ? (
                      <p style={{ padding: '24px', color: 'var(--color-mute)', textAlign: 'center', fontSize: '0.9rem' }}>
                        {t('접수된 문의 내역이 없습니다.', 'No tickets found.')}
                      </p>
                    ) : (
                      inquiries.map((item) => {
                        const isSelected = selectedInquiry?.id === item.id;
                        const isPending = item.status === 'open';
                        return (
                          <div
                            key={item.id}
                            role="button"
                            tabIndex={0}
                            aria-pressed={isSelected}
                            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedInquiry(item); } }}
                            onClick={() => setSelectedInquiry(item)}
                            className={`${styles.inquiryListItem} ${isSelected ? styles.inquiryListItemSelected : ''}`}
                            style={{
                              padding: '20px',
                              borderBottom: '1px solid var(--color-hairline)',
                              cursor: 'pointer',
                              background: isSelected ? 'rgba(30, 58, 138, 0.04)' : '#ffffff',
                              transition: 'background 0.2s ease',
                              borderLeft: isSelected ? '4px solid var(--color-primary)' : '4px solid transparent',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <strong style={{ color: 'var(--color-ink)', fontSize: '0.95rem' }}>{item.nickname}</strong>
                              <span className={isPending ? styles.statusPending : styles.statusReplied} style={{
                                fontSize: '0.75rem',
                                padding: '4px 8px',
                                borderRadius: '12px',
                                fontWeight: 700,
                                background: isPending ? '#fef3c7' : '#e0f2fe',
                                color: isPending ? '#d97706' : '#0284c7'
                              }}>
                                {isPending ? t('대기중', 'Open') : t('답변완료', 'Replied')}
                              </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-mute)' }}>
                              <span>Code: {item.inquiry_code}</span>
                              <span>{new Date(item.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* 2-2. 우측: 상세 실시간 채팅 창 */}
                <motion.div data-chat-panel key={selectedInquiry?.id ?? 'empty-inquiry'} className={styles.chatPanel} initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 0.75, 0.2, 1] }}>
                  {selectedInquiry ? (
                    <>
                      {/* 상세 창 헤더 */}
                      <div className={styles.adminChatHeader} style={{
                        padding: '20px 24px',
                        borderBottom: '1px solid var(--color-hairline)',
                        background: 'var(--color-canvas)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}>
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedInquiry(null)}
                            className={styles.mobileBackButton}
                            style={{
                              background: 'none', border: 'none', color: 'var(--color-primary)',
                              cursor: 'pointer', padding: '0 0 8px 0', display: 'flex', alignItems: 'center',
                              gap: '4px', fontWeight: 600, fontSize: '0.9rem'
                            }}
                          >
                            ← {t('목록으로', 'Back to List')}
                          </button>
                          <h4 style={{ margin: 0, color: 'var(--color-ink)', fontWeight: 800 }}>
                            {selectedInquiry.nickname} ({selectedInquiry.inquiry_code})
                          </h4>
                          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--color-mute)' }}>
                            {t('접수 일시 : ', 'Created : ')} {new Date(selectedInquiry.created_at).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={handleDeleteInquiry}
                          disabled={isDeleting}
                          style={{
                            background: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444',
                            padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem'
                          }}
                        >
                          {isDeleting ? t('삭제중...', 'Deleting...') : t('대화 종료 (삭제)', 'End & Delete Chat')}
                        </button>
                      </div>

                      {/* 대화 피드 */}
                      <div className={styles.chatMessages} onScroll={handleChatFeedScroll} style={{
                        flexGrow: 1,
                        padding: '24px',
                        overflowY: 'auto',
                        background: '#faf9f6',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px'
                      }}>
                        {messages.map((msg) => {
                          const isMsgAdmin = msg.sender === 'admin';
                          return (
                            <div
                              key={msg.id}
                              className={styles.chatMessageRow}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: isMsgAdmin ? 'flex-end' : 'flex-start',
                                width: '100%'
                              }}
                            >
                              <div className={isMsgAdmin ? styles.chatBubbleAdmin : styles.chatBubbleUser} style={{
                                maxWidth: '70%',
                                padding: '12px 18px',
                                borderRadius: '16px',
                                borderTopLeftRadius: isMsgAdmin ? '16px' : '2px',
                                borderTopRightRadius: isMsgAdmin ? '2px' : '16px',
                                background: isMsgAdmin ? 'var(--color-primary)' : '#ffffff',
                                color: isMsgAdmin ? '#ffffff' : 'var(--color-ink)',
                                border: isMsgAdmin ? 'none' : '1px solid var(--color-hairline)',
                                fontSize: '0.95rem',
                                lineHeight: 1.5,
                                boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-all'
                              }}>
                                {msg.message}
                              </div>
                              <span className={styles.chatTimestamp}>
                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>

                      {replyError && (
                        <div role="alert" className={styles.errorNotice} style={{ margin: '0 20px 8px' }}>
                          {replyError}
                        </div>
                      )}

                      {/* 관리자 답장 입력란 */}
                      <form
                        className={styles.chatComposer}
                        onSubmit={handleSendReply}
                        style={{
                          padding: '16px 24px',
                          borderTop: '1px solid var(--color-hairline)',
                          display: 'flex',
                          gap: '12px',
                          background: 'var(--color-surface)'
                        }}
                      >
                        <input
                          type="text"
                          placeholder={t('답장을 작성해 주세요...', 'Type your reply...')}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.nativeEvent.isComposing) {
                              e.preventDefault();
                            }
                          }}
                          disabled={isSubmittingReply}
                          required
                          style={{
                            flexGrow: 1,
                            padding: '12px 18px',
                            border: '1px solid var(--color-hairline)',
                            borderRadius: '30px',
                            fontSize: '0.95rem',
                            background: '#ffffff',
                            color: 'var(--color-ink)',
                            outline: 'none'
                          }}
                        />
                        <button
                          type="submit"
                          disabled={isSubmittingReply}
                          style={{
                            background: 'var(--color-ink)',
                            border: 'none',
                            color: 'var(--color-canvas)',
                            padding: '0 24px',
                            borderRadius: '30px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.95rem'
                          }}
                        >
                          {isSubmittingReply ? t('전송중', 'Sending') : t('답장', 'Reply')}
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className={styles.emptyState}>
                      <span className={styles.emptyMarker} aria-hidden="true">↗</span>
                      <p>{t('조회할 문의 티켓을 왼쪽 목록에서 선택해 주세요.', 'Select a support ticket from the list to view.')}</p>
                    </div>
                  )}
                </motion.div>
              </div>
            )}

              {activeTab === 'report' && (
                <motion.div className={`${styles.dashboardGrid} ${styles.reportGrid}`} initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 0.75, 0.2, 1] }}>
                  <div ref={reportEditorRef} className={`${styles.reportSurface} ${styles.reportEditor}`} style={{
                    border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-sm)', background: '#ffffff',
                    padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px'
                  }}>
                    <h3 style={{ margin: 0, fontWeight: 800 }}>{editingReportId ? t('보고서 수정', 'Edit Report') : t('새 보고서 발행', 'Publish New Report')}</h3>
                    <form onSubmit={handlePublishReport} aria-busy={isPublishingReport || !!loadingReportId} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div>
                        <label htmlFor="report-slug" style={{ display: 'block', fontWeight: 700, marginBottom: '8px', color: 'var(--color-ink)' }}>
                          {t('게시될 URL 경로 (Slug)', 'URL Path (Slug)')}
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: 'var(--color-mute)', fontWeight: 600 }}>stimemc.xyz/</span>
                          <input
                            id="report-slug"
                            ref={reportSlugRef}
                            type="text"
                            placeholder="예: report/june-update 또는 notice"
                            value={reportSlug}
                            onChange={(e) => setReportSlug(e.target.value)}
                            required
                            disabled={isPublishingReport || !!loadingReportId || !!deletingReportId}
                            style={{
                              flexGrow: 1, padding: '12px 16px', borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--color-hairline)', fontSize: '0.95rem', background: '#fff'
                            }}
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="report-content" style={{ display: 'block', fontWeight: 700, marginBottom: '8px', color: 'var(--color-ink)' }}>
                          {t('보고서 본문 (Markdown 지원)', 'Report Content (Markdown)')}
                        </label>
                        <textarea
                          id="report-content"
                          placeholder={t('여기에 보고서 내용을 입력하세요. 마크다운 문법을 지원합니다.', 'Enter your report content here. Markdown is supported.')}
                          value={reportContent}
                          onChange={(e) => setReportContent(e.target.value)}
                          required
                          disabled={isPublishingReport || !!loadingReportId || !!deletingReportId}
                          maxLength={INPUT_LIMITS.report}
                          rows={12}
                          style={{
                            width: '100%', padding: '16px', borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-hairline)', fontSize: '0.95rem', resize: 'vertical'
                          }}
                        />
                      </div>
                      {reportFeedback && (
                        <div className={styles.formFeedback} role="status" aria-live="polite" style={{
                          padding: '12px', borderRadius: 'var(--radius-sm)', fontWeight: 600,
                          background: reportFeedbackIsError ? '#fef2f2' : '#ecfdf5',
                          color: reportFeedbackIsError ? '#ef4444' : '#10b981'
                        }}>
                          {reportFeedback}
                        </div>
                      )}
                      <button
                        type="submit"
                        disabled={isPublishingReport || !!loadingReportId || !!deletingReportId}
                        className={styles.reportPublishButton}
                        style={{
                          padding: '16px',
                          border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer'
                        }}
                      >
                        {loadingReportId ? t('불러오는 중...', 'Loading...') : isPublishingReport
                          ? editingReportId ? t('저장 중...', 'Saving...') : t('발행 중...', 'Publishing...')
                          : editingReportId ? t('수정 저장', 'Save Changes') : t('즉시 발행하기', 'Publish Now')}
                      </button>
                      {editingReportId && (
                        <button type="button" className={styles.secondaryAction} onClick={handleCancelReportEdit} disabled={isPublishingReport || !!loadingReportId || !!deletingReportId}>
                          {t('수정 취소', 'Cancel Editing')}
                        </button>
                      )}
                    </form>
                  </div>

                  {/* 기발행된 보고서 목록 */}
                  <div className={`${styles.reportSurface} ${styles.reportList}`} style={{
                    border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-sm)', background: '#ffffff',
                    display: 'flex', flexDirection: 'column', overflow: 'hidden'
                  }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--color-hairline)', background: 'var(--color-canvas)', fontWeight: 700 }}>
                      {t('기발행된 보고서 목록', 'Published Reports')} ({reports.length})
                    </div>
                    <div className={styles.reportListItems} style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                      {reports.length === 0 ? (
                        <p style={{ padding: '24px', color: 'var(--color-mute)', textAlign: 'center', fontSize: '0.9rem' }}>
                          {t('발행된 보고서가 없습니다.', 'No published reports.')}
                        </p>
                      ) : (
                        reports.map((item) => (
                          <div key={item.id} className={styles.reportListItem} style={{ padding: '20px', borderBottom: '1px solid var(--color-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <strong style={{ display: 'block', color: 'var(--color-ink)', fontSize: '1.05rem', marginBottom: '4px' }}>
                                /{item.slug}
                              </strong>
                              <span style={{ fontSize: '0.85rem', color: 'var(--color-mute)' }}>
                                {new Date(item.created_at).toLocaleString()}
                              </span>
                            </div>
                            <div className={styles.reportActions} style={{ display: 'flex', gap: '8px' }}>
                              <a href={`/${item.slug}`} target="_blank" rel="noreferrer" className={styles.reportViewButton} style={{
                                padding: '6px 12px', background: '#f1f5f9', color: '#475569', borderRadius: 'var(--radius-sm)', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem'
                              }}>
                                {t('보기', 'View')}
                              </a>
                              <button type="button" onClick={() => handleEditReport(item.id)} disabled={isPublishingReport || !!loadingReportId || !!deletingReportId} className={styles.reportEditButton}>
                                {loadingReportId === item.id ? t('불러오는 중...', 'Loading...') : t('수정하기', 'Edit')}
                              </button>
                              <button type="button" onClick={() => handleCopyReportLink(item)} className={styles.reportCopyButton}>
                                {copyFeedback?.id === item.id && copyFeedback.state === 'copied' ? t('복사됨', 'Copied') : t('링크 복사', 'Copy Link')}
                              </button>
                              <button type="button" onClick={() => handleDeleteReport(item.id)} disabled={isPublishingReport || !!loadingReportId || !!deletingReportId} className={styles.reportDeleteButton} style={{
                                padding: '6px 12px', background: '#fef2f2', color: '#ef4444', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem'
                              }}>
                                {deletingReportId === item.id ? t('삭제 중...', 'Deleting...') : t('삭제', 'Delete')}
                              </button>
                            </div>
                            {copyFeedback?.id === item.id && (
                              <div className={styles.formFeedback} role="status" aria-live="polite">
                                {copyFeedback.state === 'copied' ? t('링크를 복사했습니다.', 'Link copied.') : (
                                  <>
                                    <label htmlFor={`report-link-${item.id}`}>{t('자동 복사가 차단되었습니다. 아래 주소를 직접 복사해주세요.', 'Automatic copying is unavailable. Copy the address below.')}</label>
                                    <input id={`report-link-${item.id}`} type="text" readOnly value={copyFeedback.value} onFocus={(e) => e.currentTarget.select()} />
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'invites' && (
                <motion.div
                  key="invites-tab"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <InviteAdminPanel />
                </motion.div>
              )}

              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </main>
  );
}
