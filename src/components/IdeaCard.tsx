import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { IDEA_THEMES, type Idea } from '../content/ideas/types';
import { wp } from '../content/types';
import { ideaItem } from '../lib/ideas';
import SaveButton from './SaveButton';
import { ExtLink } from './ui';

export const hueStyle = (hue: number) => ({ '--h': hue }) as CSSProperties;

/** Espaces insécables de la typographie française (« 5 % », « ? », guillemets). */
const fr = (t: string) => t.replace(/ (?=[%€:;!?»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0');

export default function IdeaCard({ idea, hidden = false, footer, as: Title = 'h2' }: { idea: Idea; hidden?: boolean; footer?: ReactNode; as?: 'h1' | 'h2' }) {
  const theme = IDEA_THEMES[idea.theme];
  return (
    <article className="idea-tint flex min-h-[27rem] flex-col rounded-3xl p-5 sm:p-8" style={hueStyle(theme.hue)}>
      <div className="flex items-center justify-between gap-2">
        <span className="idea-ink text-sm font-semibold">{theme.label}</span>
        <SaveButton item={ideaItem(idea)} label />
      </div>
      <Title className="mt-5 text-balance font-serif text-[1.75rem] font-semibold leading-[1.12] tracking-tight sm:text-4xl">{fr(idea.title)}</Title>
      {!hidden && (
        <>
          <p className="mt-4 max-w-[62ch] text-[1.0625rem] leading-relaxed">{fr(idea.text)}</p>
          {idea.essai && (
            <div className="mt-5 max-w-[62ch] rounded-2xl bg-card/70 p-3.5 text-[15px] leading-relaxed">
              <div className="idea-ink font-semibold">À essayer aujourd'hui</div>
              {fr(idea.essai)}
            </div>
          )}
          {idea.nuance && (
            <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-muted">
              <span className="font-semibold text-ink">À nuancer. </span>
              {fr(idea.nuance)}
            </p>
          )}
          <div className="mt-auto space-y-1.5 pt-5 text-sm">
            {idea.lien && (
              <Link to={idea.lien.to} className="block font-medium text-accent hover:underline">
                {idea.lien.label} →
              </Link>
            )}
            <p className="text-xs text-muted">
              Source : {idea.ref}. <ExtLink href={wp(idea.wiki).url}>Wikipédia</ExtLink>
            </p>
          </div>
        </>
      )}
      {footer && <div className={hidden ? 'mt-auto pt-5' : 'pt-5'}>{footer}</div>}
    </article>
  );
}
