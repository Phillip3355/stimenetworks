'use client';

import type { ReactNode } from 'react';
import styles from '../styles/docs-layout.module.css';

export type TocItem = { id: string; labelKo: string; labelEn: string };

export default function DocsLayout({ children, toc }: { children: ReactNode; toc?: TocItem[] }) {
  void toc;
  return (
    <main className={styles.layout}>
      <div className={styles.content}>{children}</div>
    </main>
  );
}
