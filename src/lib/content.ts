import { getCollection, type CollectionEntry } from 'astro:content';
import { formatDate, type Lang, type Key } from '../i18n';

export type Article = CollectionEntry<'articles'>;
export type Event = CollectionEntry<'events'>;

const isProd = import.meta.env.PROD;

export async function getArticles(lang?: Lang): Promise<Article[]> {
  const all = await getCollection('articles', (a: Article) => !(isProd && a.data.draft));
  return all
    .filter((a: Article) => !lang || a.data.lang === lang)
    .sort((a: Article, b: Article) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getEvents(): Promise<Event[]> {
  const all = await getCollection('events', (e: Event) => !(isProd && e.data.draft));
  return all.sort((a: Event, b: Event) => a.data.date.valueOf() - b.data.date.valueOf());
}

/** Split at build time. A small script in the page re-checks in the browser, so an event
 *  that has passed since the last publish still moves to "past" without a rebuild. */
export function splitEvents(events: Event[], now = new Date()) {
  const upcoming = events.filter((e) => e.data.date >= now);
  const past = events.filter((e) => e.data.date < now).reverse();
  return { upcoming, past };
}

export const eventTitle = (e: Event, lang: Lang) =>
  (lang === 'fr' && e.data.title_fr) || e.data.title_ar;

export const eventSummary = (e: Event, lang: Lang) =>
  (lang === 'fr' && e.data.summary_fr) || e.data.summary_ar;

export const eventLocation = (e: Event, lang: Lang) =>
  (lang === 'fr' && e.data.location_fr) || e.data.location_ar;

export const eventGuests = (e: Event, lang: Lang) =>
  (lang === 'fr' && e.data.guests_fr) || e.data.guests_ar || '';

export const eventPartners = (e: Event, lang: Lang) =>
  (lang === 'fr' && e.data.partners_fr) || e.data.partners_ar || '';

/** True when the event has a real start time (not midnight in Tunis). */
export const hasTime = (e: Event) => {
  if (e.data.date_precision === 'month') return false;
  const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Tunis' }).format(e.data.date);
  return hm !== '00:00';
};

/** Date label for an event, respecting month-only precision. */
export const eventDate = (e: Event, lang: Lang) =>
  formatDate(lang, e.data.date, hasTime(e), e.data.date_precision);

export const typeKey = (e: Event) => `type_${e.data.type}` as Key;

// Shown for any article or event that has no picture of its own: the association's logo.
export const PLACEHOLDER = '/uploads/default-cover.webp';
