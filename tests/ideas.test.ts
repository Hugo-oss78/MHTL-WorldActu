import { describe, expect, it } from 'vitest';
import { CONCEPT_BY_ID } from '../src/content/concepts';
import { CULTURE_BY_ID } from '../src/content/culture';
import { DOSSIER_BY_ID } from '../src/content/dossiers';
import { HISTORY } from '../src/content/history';
import { IDEAS, IDEA_BY_ID, IDEA_PATHS, IDEA_THEMES } from '../src/content/ideas';
import { dueIdeaIds, ideaKey, pickDaily, reviewCard } from '../src/lib/ideas';
import { DEFAULT_STATE, getState, importData, toggleSaved } from '../src/lib/store';

describe('contenu des idées', () => {
  it('8 thèmes de 15 idées aux identifiants uniques', () => {
    expect(new Set(IDEAS.map((i) => i.id)).size).toBe(120);
    for (const t of Object.keys(IDEA_THEMES)) expect(IDEAS.filter((i) => i.theme === t), t).toHaveLength(15);
  });
  it('textes de 40 à 80 mots, sourcés ; « à essayer » sur tout le mindset', () => {
    for (const i of IDEAS) {
      const n = i.text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
      expect(n, `${i.id} : ${n} mots`).toBeGreaterThanOrEqual(40);
      expect(n, `${i.id} : ${n} mots`).toBeLessThanOrEqual(80);
      expect(i.ref && i.wiki, i.id).toBeTruthy();
      if (i.theme === 'mindset') expect(i.essai, i.id).toBeTruthy();
    }
  });
  it('les passerelles mènent à un contenu existant', () => {
    for (const { id, lien } of IDEAS) {
      if (!lien) continue;
      const target = lien.to.split('/').pop()!;
      const found = lien.to.startsWith('/geopolitique/dossier/') ? DOSSIER_BY_ID[target]
        : lien.to.startsWith('/histoire/fiche/') ? HISTORY.find((h) => h.id === target)
        : lien.to.startsWith('/culture/fiche/') ? CULTURE_BY_ID[target]
        : lien.to.startsWith('/culture/concept/') ? CONCEPT_BY_ID[target] : undefined;
      expect(found, `${id} → ${lien.to}`).toBeTruthy();
    }
  });
  it('parcours de 5 à 8 idées existantes', () => {
    for (const p of IDEA_PATHS) {
      expect(p.ideas.length, p.id).toBeGreaterThanOrEqual(5);
      expect(p.ideas.length, p.id).toBeLessThanOrEqual(8);
      for (const id of p.ideas) expect(IDEA_BY_ID[id], `${p.id} : ${id}`).toBeTruthy();
    }
  });
});

describe('idées du jour', () => {
  it('5 idées stables, de thèmes différents, dont une de mindset', () => {
    const a = pickDaily('2026-12-28', {}, IDEAS);
    expect(a).toEqual(pickDaily('2026-12-28', {}, IDEAS));
    const themes = a.map((id) => IDEA_BY_ID[id].theme);
    expect(new Set(themes).size).toBe(5);
    expect(themes).toContain('mindset');
  });
  it("aucune répétition tant qu'il reste assez d'idées nouvelles", () => {
    const seen: Record<string, string> = {};
    for (let d = 1; d <= 15; d++) {
      const date = `2027-01-${String(d).padStart(2, '0')}`;
      for (const id of pickDaily(date, seen, IDEAS)) {
        expect(seen[id], `${date} ${id}`).toBeUndefined();
        seen[id] = date;
      }
    }
  });
  it('tout déjà vu : 5 idées quand même, les plus anciennes', () => {
    const seen = Object.fromEntries(IDEAS.map((i) => [i.id, '2026-12-01']));
    for (const t of Object.keys(IDEA_THEMES)) seen[IDEAS.find((i) => i.theme === t)!.id] = '2026-01-01';
    const out = pickDaily('2026-12-28', seen, IDEAS);
    expect(out).toHaveLength(5);
    expect(out.every((id) => seen[id] === '2026-01-01')).toBe(true);
  });
});

describe('mémoire', () => {
  const saved = { [ideaKey('flow')]: { id: ideaKey('flow'), kind: 'idee' as const, title: 'Flow', url: '#/idees/carte/flow', at: '2026-12-01T10:00:00Z' } };
  it("revient le lendemain, et plus du tout si l'idée est retirée", () => {
    expect(dueIdeaIds({ ...DEFAULT_STATE, saved }, '2026-12-01')).toEqual([]);
    expect(dueIdeaIds({ ...DEFAULT_STATE, saved }, '2026-12-02')).toEqual(['flow']);
    const ideaSrs = { flow: { box: 1, due: '2026-12-02', last: '2026-12-01' } };
    expect(dueIdeaIds({ ...DEFAULT_STATE, ideaSrs }, '2026-12-09')).toEqual([]);
  });
  it('intervalles de 3, 7, 14, 30 jours puis acquise ; retour à 1 jour en cas d’oubli', () => {
    let c = reviewCard(undefined, true, '2026-12-02');
    expect(c.due).toBe('2026-12-05');
    c = reviewCard(c, true, '2026-12-05');
    expect(c.due).toBe('2026-12-12');
    c = reviewCard(c, true, '2026-12-12');
    expect(c.due).toBe('2026-12-26');
    c = reviewCard(c, true, '2026-12-26');
    expect(c.due).toBe('2027-01-25');
    expect(reviewCard(c, false, '2027-01-25')).toMatchObject({ box: 1, due: '2027-01-26' });
    c = reviewCard(c, true, '2027-01-25');
    expect(dueIdeaIds({ ...DEFAULT_STATE, saved, ideaSrs: { flow: c } }, '2030-01-01')).toEqual([]);
  });
  it('une sauvegarde antérieure aux idées reste importable', () => {
    importData(JSON.stringify({ app: 'ATLAS', version: 1, days: ['2026-11-01'] }));
    expect(getState().ideaSeen).toEqual({});
    expect(getState().ideaDay).toBeNull();
    toggleSaved({ id: 'x', kind: 'idee', title: 'x', url: '#/' });
    expect(getState().saved.x.kind).toBe('idee');
  });
});
