export interface CoreSummaryMeta {
  titleKo: string;
  titleEn: string;
  noticeKo: string;
  noticeEn: string;
}

export interface CoreSummaryRule {
  id: string;
  number: string;
  titleKo: string;
  titleEn: string;
  descriptionKo: string;
  descriptionEn: string;
  chapterId: string;
  chapterRefKo: string;
  chapterRefEn: string;
}

export interface FullRegulationMeta {
  titleKo: string;
  titleEn: string;
  subtitle: string;
  bindingNoteEn: string;
}

export interface RegulationSubItem {
  marker: string;
  textKo: string;
}

export interface RegulationClause {
  marker: string | null;
  textKo: string;
  items: RegulationSubItem[];
}

export interface RegulationArticle {
  id: string;
  numberKo: string;
  titleKo: string;
  headingKo: string;
  headingEn: string;
  clauses: RegulationClause[];
}

export interface RegulationChapter {
  id: string;
  labelKo: string;
  labelEn: string;
  titleKo: string;
  titleEn: string;
  fullTitleKo: string;
  shortKo: string;
  shortEn: string;
  isAddendum: boolean;
  articles: RegulationArticle[];
}

export const coreSummaryMeta: CoreSummaryMeta;
export const coreSummaryRules: CoreSummaryRule[];
export const fullRegulationMeta: FullRegulationMeta;
export const fullRegulationChapters: RegulationChapter[];

export function filterRegulationChapters(
  query?: string,
  chapterId?: string,
): RegulationChapter[];
