'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import useMotionPreference from './useMotionPreference';
import { useLanguage } from './LanguageProvider';
import { getConnectionPresentation, getServerPresentation, getServerGroupPresentation, servers } from '../shared/serverGroup.mjs';
import { copyConnectionValue } from '../shared/guideInteractions.mjs';
import styles from '../styles/policy.module.css';

type Edition = 'Java' | 'Bedrock';
type Feedback = { state: string; value: string | null };

function CopyValue({ presentation, field }: { presentation: ReturnType<typeof getConnectionPresentation>; field: 'address' | 'port' }) {
  const { t } = useLanguage();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const label = field === 'address' ? t('서버 주소', 'Server address') : t('포트', 'Port');
  if (!presentation.canCopy || presentation[field] == null) return null;
  return (
    <div className={styles.copyValue}>
      <span>{label}</span>
      <code>{presentation[field]}</code>
      <button type="button" onClick={async () => setFeedback(await copyConnectionValue(presentation, field, navigator.clipboard))}>
        {t(`${label} 복사`, `Copy ${label.toLowerCase()}`)}
      </button>
      <div role="status">
        {feedback?.state === 'copied'
          ? t(`${label}를 복사했습니다.`, `${label} copied.`)
          : feedback?.state === 'manual' ? (
            <label>
              {t('자동 복사를 사용할 수 없습니다. 아래 값을 선택하여 직접 복사하세요.', 'Automatic copy is unavailable. Select the value below and copy it manually.')}
              <input
                aria-label={t(`${label} 직접 복사`, `Manually copy ${label.toLowerCase()}`)}
                readOnly
                value={feedback.value ?? ''}
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
          ) : null}
      </div>
    </div>
  );
}

export default function ConnectionGuide() {
  const { t } = useLanguage();
  const [edition, setEdition] = useState<Edition>('Java');
  const reduceMotion = useMotionPreference();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = getServerGroupPresentation();
  return (
    <section id="connection-status" className={styles.container}>
      <div className={styles.sectionIntro}>
        <p className={styles.eyebrow}>SERVER STATUS</p>
        <h2>{t(group.hasActive ? '서버 접속 정보' : '서버 접속 현황', 'Server status')}</h2>
        <p>
          {t(
            '26.4 Terralith 크로스플레이 야생 서버(Java × Bedrock). 별도 모드 없이 접속할 수 있으며 1인 수면·시야 조절·Ledger 테러 복구를 지원합니다.',
            '26.4 Terralith crossplay survival (Java × Bedrock). Join with no client mods, with 1-player sleep, flexible view distance, and Ledger rollback.',
          )}
        </p>
      </div>
      <div className={styles.tabs} role="tablist" aria-label={t('Minecraft 에디션', 'Minecraft edition')}>
        {(['Java', 'Bedrock'] as Edition[]).map((value, index) => (
          <button
            key={value}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            id={`edition-${value}`}
            type="button"
            role="tab"
            aria-selected={edition === value}
            aria-controls="edition-panel"
            tabIndex={edition === value ? 0 : -1}
            onClick={() => setEdition(value)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
              setEdition(next === 0 ? 'Java' : 'Bedrock');
              tabs.current[next]?.focus();
            }}
          >
            {value} Edition
          </button>
        ))}
      </div>
      <div id="edition-panel" role="tabpanel" aria-labelledby={`edition-${edition}`} tabIndex={0}>
        <motion.div
          key={edition}
          className={styles.serverGrid}
          initial={reduceMotion ? false : { opacity: 0.65, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {servers.map((server) => {
            const presentation = getConnectionPresentation(server, edition);
            const serverPresentation = getServerPresentation(server);
            const displayName =
              server.nameKo || server.nameEn ? t(server.nameKo ?? server.name, server.nameEn ?? server.name) : server.name;
            return (
              <article className={styles.serverPanel} key={server.id}>
                <div className={styles.serverIdentity}>
                  <p className={styles.eyebrow}>{serverPresentation.label}</p>
                  <h3>{displayName}</h3>
                </div>
                <p>{t(server.descriptionKo, server.descriptionEn)}</p>
                {presentation.canCopy ? (
                  <div className={styles.connectionValues} key={`${server.id}-${edition}`}>
                    <CopyValue presentation={presentation} field="address" />
                    <CopyValue presentation={presentation} field="port" />
                  </div>
                ) : (
                  <p className={styles.notice}>
                    {presentation.state === 'planned'
                      ? t('26.4 Terralith 야생 서버 오픈 준비 중 (테스트 20.0 TPS) — 오픈 시 접속 주소가 표시됩니다.', 'Preparing 26.4 Terralith Survival (testing at 20.0 TPS) — addresses will appear at launch.')
                      : presentation.state === 'preparing'
                        ? t('운영 준비 중 · 접속 주소와 버전은 아직 공개되지 않았습니다.', 'Preparing to operate · The address and version have not been published.')
                        : t('이 에디션의 접속 정보는 아직 공개되지 않았습니다.', 'Connection details for this edition have not been published.')}
                  </p>
                )}
              </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
