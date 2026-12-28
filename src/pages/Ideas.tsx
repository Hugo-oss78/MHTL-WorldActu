import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { IDEAS, IDEA_BY_ID, IDEA_PATHS, IDEA_THEMES, PATH_BY_ID, type Idea, type IdeaTheme } from '../content/ideas';
import IdeaCard, { hueStyle } from '../components/IdeaCard';
import IdeaDeck from '../components/IdeaDeck';
import { Card, Empty, PageHeader, Pill, RowLink, Tabs } from '../components/ui';
import { IconCheck } from '../components/Icons';
import { parisDate } from '../lib/daily';
import { dueIdeaIds, ensureIdeaDay, ideaKey, markIdeaSeen, reviewIdea, setIdeaDayPos, setIdeaMeta } from '../lib/ideas';
import { useStore } from '../lib/store';

type View = 'jour' | 'explorer' | 'parcours' | 'collection';
const VIEWS: { value: View; label: string }[] = [
  { value: 'jour', label: "Aujourd'hui" },
  { value: 'explorer', label: 'Explorer' },
  { value: 'parcours', label: 'Parcours' },
  { value: 'collection', label: 'Collection' },
];
const THEMES = Object.keys(IDEA_THEMES) as IdeaTheme[];
const btn = 'inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper';
const toIdeas = (ids: string[]) => ids.map((id) => IDEA_BY_ID[id]).filter((i): i is Idea => !!i);

function Back({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="mb-4 inline-block text-sm text-muted hover:text-ink">
      ← {children}
    </Link>
  );
}

function useDue(): string[] {
  const saved = useStore((s) => s.saved);
  const ideaSrs = useStore((s) => s.ideaSrs);
  return dueIdeaIds({ saved, ideaSrs }).filter((id) => IDEA_BY_ID[id]);
}

function MemoryLink() {
  const n = useDue().length;
  if (!n) return null;
  return (
    <Link to="/idees/memoire" className="mb-4 flex items-center justify-between rounded-2xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-accent">
      <span className="font-medium">
        {n} idée{n > 1 ? 's' : ''} gardée{n > 1 ? 's' : ''} à revoir
      </span>
      <span>Réviser →</span>
    </Link>
  );
}

function Today() {
  const today = parisDate();
  const day = useStore((s) => s.ideaDay);
  const saved = useStore((s) => s.saved);
  useEffect(() => ensureIdeaDay(IDEAS, today), [today]);
  if (!day || day.date !== today) return null;
  const ideas = toIdeas(day.ids);
  const kept = ideas.filter((i) => saved[ideaKey(i.id)]).length;
  return (
    <div className="mx-auto max-w-2xl">
      <MemoryLink />
      <IdeaDeck
        ideas={ideas}
        pos={Math.min(day.pos, ideas.length)}
        onPos={setIdeaDayPos}
        onSeen={markIdeaSeen}
        end={
          <div className="flex min-h-[20rem] flex-col items-center justify-center rounded-3xl border border-line bg-card p-6 text-center">
            <IconCheck size={36} className="text-ok" />
            <h2 className="mt-3 font-serif text-2xl font-semibold">C'est tout pour aujourd'hui</h2>
            <p className="mt-2 max-w-sm text-[15px] text-muted">
              {kept
                ? `Vous avez gardé ${kept} idée${kept > 1 ? 's' : ''} : ${kept > 1 ? 'elles reviendront' : 'elle reviendra'} vous voir demain pour s'ancrer.`
                : "Cinq nouvelles idées demain. Gardez celles qui vous parlent : elles reviendront pour s'ancrer."}
            </p>
            <Link to="/idees?vue=parcours" className={`mt-5 ${btn}`}>
              Suivre un parcours
            </Link>
          </div>
        }
      />
    </div>
  );
}

function Explore() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('theme') as IdeaTheme | null;
  const theme = raw && IDEA_THEMES[raw] ? raw : null;
  const seen = useStore((s) => s.ideaSeen);
  if (theme)
    return (
      <div>
        <Back to="/idees?vue=explorer">Tous les thèmes</Back>
        <h2 className="mb-2 font-serif text-2xl font-semibold">{IDEA_THEMES[theme].label}</h2>
        <Card className="py-1 sm:py-1">
          {IDEAS.filter((i) => i.theme === theme).map((i) => (
            <RowLink key={i.id} to={`/idees/carte/${i.id}`} title={i.title} right={seen[i.id] ? <Pill tone="ok">Lue</Pill> : undefined} />
          ))}
        </Card>
      </div>
    );
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {THEMES.map((t) => {
          const list = IDEAS.filter((i) => i.theme === t);
          return (
            <button key={t} onClick={() => setParams({ vue: 'explorer', theme: t })} className="idea-tint flex min-h-40 flex-col rounded-2xl p-4 text-left" style={hueStyle(IDEA_THEMES[t].hue)}>
              <span className="font-serif text-lg font-semibold leading-tight">{IDEA_THEMES[t].label}</span>
              <span className="mt-1 text-sm leading-snug text-muted">{IDEA_THEMES[t].description}</span>
              <span className="idea-ink mt-auto pt-3 text-xs font-medium tabular-nums">
                {list.filter((i) => seen[i.id]).length} / {list.length} lues
              </span>
            </button>
          );
        })}
      </div>
      <Card className="mt-4 py-1 sm:py-1">
        <RowLink to="/culture" title="Fiches de culture générale" meta="Dirigeants, penseurs, stratèges, institutions et concepts" />
      </Card>
    </div>
  );
}

function Paths() {
  const seen = useStore((s) => s.ideaSeen);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {IDEA_PATHS.map((p) => {
        const done = p.ideas.filter((i) => seen[i]).length;
        return (
          <Link key={p.id} to={`/idees/parcours/${p.id}`} className="idea-tint rounded-2xl p-4" style={hueStyle(p.hue)}>
            <div className="font-serif text-xl font-semibold leading-tight">{p.title}</div>
            <div className="mt-1 text-sm text-muted">{p.description}</div>
            <div className="idea-ink mt-3 text-xs font-medium tabular-nums">{done === p.ideas.length ? 'Terminé' : `${done} / ${p.ideas.length} idées lues`}</div>
          </Link>
        );
      })}
    </div>
  );
}

function useFolders(): string[] {
  const meta = useStore((s) => s.ideaMeta);
  const saved = useStore((s) => s.saved);
  return [...new Set(Object.entries(meta).filter(([id, m]) => m.folder && saved[ideaKey(id)]).map(([, m]) => m.folder!))].sort((a, b) => a.localeCompare(b, 'fr'));
}

function Collection() {
  const saved = useStore((s) => s.saved);
  const meta = useStore((s) => s.ideaMeta);
  const folders = useFolders();
  const [folder, setFolder] = useState('');
  const active = folders.includes(folder) ? folder : '';
  const ideas = IDEAS.filter((i) => saved[ideaKey(i.id)]).sort((a, b) => saved[ideaKey(b.id)].at.localeCompare(saved[ideaKey(a.id)].at));
  if (!ideas.length)
    return (
      <Empty title="Votre collection est vide">
        Touchez « Enregistrer » sur une idée pour la garder. Vous pourrez y ajouter une note, la ranger dans un dossier, et elle reviendra à 1, 3, 7, 14 puis 30 jours.
      </Empty>
    );
  const shown = active ? ideas.filter((i) => meta[i.id]?.folder === active) : ideas;
  return (
    <div>
      <MemoryLink />
      {folders.length > 0 && <Tabs value={active} onChange={setFolder} options={[{ value: '', label: `Toutes (${ideas.length})` }, ...folders.map((f) => ({ value: f, label: f }))]} />}
      <Card className="py-1 sm:py-1">
        {shown.map((i) => (
          <RowLink
            key={i.id}
            to={`/idees/carte/${i.id}`}
            title={i.title}
            meta={
              <>
                {[IDEA_THEMES[i.theme].label, meta[i.id]?.folder].filter(Boolean).join(' · ')}
                {meta[i.id]?.note && <span className="mt-1 line-clamp-2 block text-sm text-ink">{meta[i.id].note}</span>}
              </>
            }
          />
        ))}
      </Card>
    </div>
  );
}

export default function Ideas() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('vue') as View | null;
  const view = VIEWS.some((v) => v.value === raw) ? raw! : 'jour';
  return (
    <div>
      <PageHeader title="Idées" subtitle="Cinq idées par jour, environ trois minutes" />
      <Tabs value={view} onChange={(v) => setParams(v === 'jour' ? {} : { vue: v }, { replace: true })} options={VIEWS} />
      {view === 'jour' ? <Today /> : view === 'explorer' ? <Explore /> : view === 'parcours' ? <Paths /> : <Collection />}
    </div>
  );
}

function PersonalNotes({ id }: { id: string }) {
  const meta = useStore((s) => s.ideaMeta[id]);
  const folders = useFolders();
  const field = 'mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-base';
  return (
    <Card className="mt-4 space-y-3">
      <label className="block text-sm font-medium">
        Ma note
        <textarea rows={3} value={meta?.note ?? ''} onChange={(e) => setIdeaMeta(id, { note: e.target.value })} placeholder="Ce que j'en retiens, où l'appliquer…" className={`${field} font-normal`} />
      </label>
      <label className="block text-sm font-medium">
        Dossier
        <input value={meta?.folder ?? ''} onChange={(e) => setIdeaMeta(id, { folder: e.target.value })} onBlur={(e) => setIdeaMeta(id, { folder: e.target.value.trim() })} placeholder="Travail, Quotidien…" className={`${field} font-normal`} />
      </label>
      {folders.some((f) => f !== meta?.folder) && (
        <div className="flex flex-wrap gap-1.5">
          {folders.filter((f) => f !== meta?.folder).map((f) => (
            <button key={f} onClick={() => setIdeaMeta(id, { folder: f })} className="rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-ink">
              {f}
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

export function IdeaPage() {
  const { id = '' } = useParams();
  const idea = IDEA_BY_ID[id];
  const saved = useStore((s) => !!s.saved[ideaKey(id)]);
  useEffect(() => {
    if (idea) markIdeaSeen(idea.id);
  }, [idea]);
  if (!idea) return <Empty title="Idée introuvable" />;
  return (
    <div className="mx-auto max-w-2xl">
      <Back to={`/idees?vue=explorer&theme=${idea.theme}`}>{IDEA_THEMES[idea.theme].label}</Back>
      <IdeaCard idea={idea} as="h1" />
      {saved && <PersonalNotes id={idea.id} />}
    </div>
  );
}

export function IdeaPathPage() {
  const { id = '' } = useParams();
  const path = PATH_BY_ID[id];
  const [pos, setPos] = useState(0);
  if (!path) return <Empty title="Parcours introuvable" />;
  return (
    <div className="mx-auto max-w-2xl">
      <Back to="/idees?vue=parcours">Tous les parcours</Back>
      <h1 className="mb-4 font-serif text-2xl font-semibold">{path.title}</h1>
      <IdeaDeck
        ideas={toIdeas(path.ideas)}
        pos={pos}
        onPos={setPos}
        onSeen={markIdeaSeen}
        end={
          <div className="flex min-h-[20rem] flex-col items-center justify-center rounded-3xl border border-line bg-card p-6 text-center">
            <IconCheck size={36} className="text-ok" />
            <h2 className="mt-3 font-serif text-2xl font-semibold">Parcours terminé</h2>
            <p className="mt-2 text-[15px] text-muted">Quelle idée allez-vous appliquer en premier ?</p>
            <Link to="/idees?vue=parcours" className={`mt-5 ${btn}`}>
              Choisir un autre parcours
            </Link>
          </div>
        }
      />
    </div>
  );
}

export function IdeaMemoryPage() {
  const due = useDue();
  const [shown, setShown] = useState(false);
  const idea = IDEA_BY_ID[due[0]];
  const grade = (ok: boolean) => {
    reviewIdea(idea.id, ok);
    setShown(false);
    window.scrollTo(0, 0);
  };
  return (
    <div className="mx-auto max-w-2xl">
      <Back to="/idees?vue=collection">Ma collection</Back>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold">Mémoire</h1>
        {idea && <span className="text-sm text-muted">{due.length} à revoir</span>}
      </div>
      {!idea ? (
        <Empty title="Tout est à jour">Les idées gardées reviennent après 1, 3, 7, 14 puis 30 jours.</Empty>
      ) : (
        <IdeaCard
          key={idea.id}
          idea={idea}
          hidden={!shown}
          footer={
            shown ? (
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => grade(false)} className="rounded-full border border-ink/30 px-3 py-2.5 text-sm font-medium">
                  J'avais oublié
                </button>
                <button onClick={() => grade(true)} className="rounded-full bg-ink px-3 py-2.5 text-sm font-medium text-paper">
                  Je m'en souvenais
                </button>
              </div>
            ) : (
              <div>
                <p className="mb-4 text-[15px]">Essayez d'expliquer cette idée de mémoire, puis vérifiez.</p>
                <button onClick={() => setShown(true)} className={btn}>
                  Voir l'idée
                </button>
              </div>
            )
          }
        />
      )}
    </div>
  );
}
