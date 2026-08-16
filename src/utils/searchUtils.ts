import { ResourceItem } from '../types';

/**
 * Removes Arabic diacritics (Harakat / Tashkeel / Tatweel)
 */
export function removeArabicDiacritics(text: string): string {
  if (!text) return '';
  return text
    // Remove Arabic diacritics
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, '')
    // Remove Tatweel (Kashida)
    .replace(/\u0640/g, '');
}

/**
 * Normalizes text for robust Arabic and English searching & tag matching.
 */
export function normalizeSearchText(text: string): string {
  if (!text) return '';
  const clean = removeArabicDiacritics(text)
    .toLowerCase()
    .replace(/^[#\#]+/, '') // strip leading hashtags
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .trim();

  return clean;
}

/**
 * Parses tags string input from form into clean array of tag strings.
 * Handles English commas, Arabic commas (،), newlines, and strips hashtags.
 */
export function parseTagsInput(input: string): string[] {
  if (!input) return ['عام'];
  const tags = input
    .split(/[,،\n]+/)
    .map((s) => s.trim().replace(/^[#\#]+/, ''))
    .filter(Boolean);
  return tags.length > 0 ? tags : ['عام'];
}

/**
 * Helper mapping category/type keys to Arabic search terms
 */
const CATEGORY_TERMS: Record<string, string[]> = {
  islamic: ['اسلاميه', 'اسلامي', 'قران', 'شريعه', 'حديث', 'وقف'],
  scientific: ['علمي', 'علوم', 'طب', 'طبي', 'دكتورة', 'بحث', 'بحوث', 'مجلة'],
  empowerment: ['تمكين', 'مبادرة', 'مبادرات', 'شباب', 'الرابطة', 'mhg'],
  dua_memorial: ['دعاء', 'ذكرى', 'وفاء', 'اثر', 'صدقة', 'جارية'],
  general: ['عام', 'معرفة', 'ثقافة']
};

const TYPE_TERMS: Record<string, string[]> = {
  book: ['كتاب', 'كتب', 'مستند', 'وثيقة', 'pdf', 'قراءة', 'مكتبة'],
  video: ['فيديو', 'مرئي', 'فيديوهات', 'محاضرة', 'تسجيل', 'mp4'],
  image: ['صورة', 'صور', 'معرض', 'توضيحي', 'بوستر', 'إنفوجرافيك']
};

/**
 * Matches a resource item against a search query using tokenized matching.
 */
export function matchResourceItem(item: ResourceItem, query: string): boolean {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return true;

  // Split search query into tokens for multi-word search (e.g. "كتب ابرار")
  const tokens = normQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  // Prepare normalized searchable strings from item
  const titleAr = normalizeSearchText(item.title.ar);
  const titleEn = normalizeSearchText(item.title.en);
  const descAr = normalizeSearchText(item.description.ar);
  const descEn = normalizeSearchText(item.description.en);
  const author = normalizeSearchText(item.authorOrSource);
  const category = normalizeSearchText(item.category);
  const format = normalizeSearchText(item.format || '');
  const tags = (item.tags || []).map((t) => normalizeSearchText(t)).join(' ');

  // Category & Type terms
  const catTerms = (CATEGORY_TERMS[item.category] || []).join(' ');
  const typeTerms = (TYPE_TERMS[item.type] || []).join(' ');

  // Combined searchable text
  const fullSearchableText = [
    titleAr,
    titleEn,
    descAr,
    descEn,
    author,
    category,
    format,
    tags,
    catTerms,
    typeTerms
  ].join(' ');

  // Every token in the query must match somewhere in the item's combined searchable text
  return tokens.every((token) => fullSearchableText.includes(token));
}

