import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Idea } from '../content/ideas/types';
import { IconChevron } from './Icons';
import IdeaCard from './IdeaCard';

const SWIPE = 70; // px

/** Paquet de cartes avec une vraie fin. Balayage horizontal, flèches du clavier ou boutons. */
export default function IdeaDeck({ ideas, pos, onPos, onSeen, end }: { ideas: Idea[]; pos: number; onPos: (p: number) => void; onSeen: (id: string) => void; end: ReactNode }) {
  const [dx, setDx] = useState(0);
  const start = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const swiped = useRef(false);
  const idea = ideas[pos];

  const next = () => {
    if (!idea) return;
    onSeen(idea.id);
    onPos(pos + 1);
  };
  const prev = () => pos > 0 && onPos(pos - 1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea')) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  // Accolades nécessaires : scrollTo renvoie une promesse dans les navigateurs récents.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pos]);

  const reset = () => {
    start.current = null;
    setDx(0);
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return; // la souris garde la sélection de texte ; boutons et flèches suffisent
    swiped.current = false;
    start.current = { x: e.clientX, y: e.clientY, active: false };
  };
  const onMove = (e: PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const d = e.clientX - s.x;
    if (!s.active) {
      if (Math.abs(d) < 10 || Math.abs(d) < Math.abs(e.clientY - s.y)) return;
      s.active = true;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDx(d > 0 && pos === 0 ? d / 4 : d);
  };
  const onUp = (e: PointerEvent) => {
    const s = start.current;
    const d = s?.active ? e.clientX - s.x : 0;
    reset();
    if (d < -SWIPE) next();
    else if (d > SWIPE) prev();
  };

  return (
    <div>
      <div className="mb-3 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={ideas.length} aria-valuenow={pos} aria-label="Avancement">
        {ideas.map((i, n) => (
          <span key={i.id} className={`h-1 flex-1 rounded-full ${n < pos ? 'bg-accent' : n === pos ? 'bg-accent/50' : 'bg-line'}`} />
        ))}
      </div>
      {idea ? (
        <div
          key={idea.id}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={reset}
          onClickCapture={(e) => {
            // Un balayage qui se termine sur un lien ne doit pas l'ouvrir.
            if (swiped.current) {
              e.preventDefault();
              e.stopPropagation();
              swiped.current = false;
            }
          }}
          className="touch-pan-y"
          style={{ transform: dx ? `translateX(${dx}px) rotate(${dx / 40}deg)` : undefined, transition: dx ? 'none' : 'transform .2s ease-out' }}
        >
          <IdeaCard idea={idea} />
        </div>
      ) : (
        end
      )}
      <div className="mt-4 flex items-center justify-between">
        <button onClick={prev} disabled={pos === 0} className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2.5 text-sm disabled:invisible">
          <IconChevron size={16} className="rotate-180" /> Précédente
        </button>
        {idea && (
          <button onClick={next} className="inline-flex items-center gap-1 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper">
            {pos + 1 === ideas.length ? 'Terminer' : 'Suivante'} <IconChevron size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
