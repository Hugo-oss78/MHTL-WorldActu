import type { Idea, IdeaTheme } from '../content/ideas/types';
import { parisDate } from './daily';
import { addDays, BOX_INTERVALS } from './srs';
import { getState, update, type AtlasState, type IdeaCardState, type SavedItem } from './store';
import { seededRandom, shuffle } from './text';

export const DAILY_IDEAS = 5;

/** Clé d'une idée dans les favoris communs à toute l'application. */
export const ideaKey = (id: string) => `idee:${id}`;
export const ideaItem = (i: Idea): Omit<SavedItem, 'at'> => ({ id: ideaKey(i.id), kind: 'idee', title: i.title, url: `#/idees/carte/${i.id}` });

/**
 * Idées du jour : une de mindset, puis une par thème tiré au sort (stable pour une date).
 * Dans chaque thème, les idées jamais vues passent d'abord, puis les plus anciennement vues.
 */
export function pickDaily(date: string, seen: Record<string, string>, ideas: Idea[], n = DAILY_IDEAS): string[] {
  const rnd = seededRandom(`idees-${date}`);
  const byTheme = new Map<IdeaTheme, Idea[]>();
  for (const i of shuffle(ideas, rnd)) byTheme.set(i.theme, [...(byTheme.get(i.theme) ?? []), i]);
  const best = [...byTheme.values()].map((l) => [...l].sort((a, b) => (seen[a.id] ?? '').localeCompare(seen[b.id] ?? ''))[0]);
  // sort() est stable : à ancienneté égale, l'ordre tiré au sort est conservé.
  const ordered = shuffle(best, rnd).sort((a, b) => (seen[a.id] ?? '').localeCompare(seen[b.id] ?? ''));
  const mindset = ordered.filter((i) => i.theme === 'mindset');
  const others = ordered.filter((i) => i.theme !== 'mindset');
  return [...mindset, ...others].slice(0, n).map((i) => i.id);
}

/** Fige la sélection à la première ouverture de la journée. */
export function ensureIdeaDay(ideas: Idea[], date = parisDate()): void {
  const s = getState();
  if (s.ideaDay?.date === date) return;
  update((x) => ({ ...x, ideaDay: { date, ids: pickDaily(date, x.ideaSeen, ideas), pos: 0 } }));
}

export function setIdeaDayPos(pos: number): void {
  update((s) => (s.ideaDay ? { ...s, ideaDay: { ...s.ideaDay, pos } } : s));
}

export function markIdeaSeen(id: string, date = parisDate()): void {
  if (getState().ideaSeen[id] === date) return;
  update((s) => ({ ...s, ideaSeen: { ...s.ideaSeen, [id]: date } }));
}

export function setIdeaMeta(id: string, meta: { note?: string; folder?: string }): void {
  update((s) => ({ ...s, ideaMeta: { ...s.ideaMeta, [id]: { ...s.ideaMeta[id], ...meta } } }));
}

const ACQUIRED = BOX_INTERVALS.length; // au-delà de la dernière boîte (30 jours)

export function reviewCard(card: IdeaCardState | undefined, ok: boolean, today: string): IdeaCardState {
  const box = ok ? Math.min(ACQUIRED, (card?.box ?? 1) + 1) : 1;
  return { box, last: today, due: addDays(today, BOX_INTERVALS[box] ?? 0) };
}

export function reviewIdea(id: string, ok: boolean, today = parisDate()): void {
  update((s) => ({ ...s, ideaSrs: { ...s.ideaSrs, [id]: reviewCard(s.ideaSrs[id], ok, today) } }));
}

/** Idées gardées à revoir. Sans révision enregistrée, la première a lieu le lendemain de l'ajout. */
export function dueIdeaIds(s: Pick<AtlasState, 'saved' | 'ideaSrs'>, today = parisDate()): string[] {
  return Object.values(s.saved)
    .filter((i) => i.kind === 'idee')
    .map((i) => {
      const id = i.id.slice(ideaKey('').length);
      const c = s.ideaSrs[id];
      return { id, box: c?.box ?? 1, due: c?.due ?? addDays(parisDate(new Date(i.at)), 1) };
    })
    .filter((c) => c.box < ACQUIRED && c.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due))
    .map((c) => c.id);
}
