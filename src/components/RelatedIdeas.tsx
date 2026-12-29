import { IDEAS, IDEA_THEMES } from '../content/ideas';
import { Card, RowLink } from './ui';

/** Idées qui renvoient vers la page affichée (passerelle inverse). */
export default function RelatedIdeas({ to }: { to: string }) {
  const list = IDEAS.filter((i) => i.lien?.to === to);
  if (!list.length) return null;
  return (
    <section>
      <h2 className="mb-2 font-serif text-xl font-semibold">Idées pour prendre du recul</h2>
      <Card className="py-1 sm:py-1">
        {list.map((i) => (
          <RowLink key={i.id} to={`/idees/carte/${i.id}`} title={i.title} meta={IDEA_THEMES[i.theme].label} />
        ))}
      </Card>
    </section>
  );
}
