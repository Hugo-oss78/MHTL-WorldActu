export type IdeaTheme = 'mindset' | 'psychologie' | 'philosophie' | 'decision' | 'communication' | 'sciences' | 'arts' | 'argent';

export const IDEA_THEMES: Record<IdeaTheme, { label: string; hue: number; description: string }> = {
  mindset: { label: 'Mindset et habitudes', hue: 65, description: 'Progresser, tenir dans la durée, se concentrer' },
  psychologie: { label: 'Psychologie et biais', hue: 350, description: 'Comment notre esprit nous aide et nous trompe' },
  philosophie: { label: 'Philosophie pratique', hue: 295, description: 'Des idées anciennes pour vivre aujourd’hui' },
  decision: { label: 'Décision', hue: 250, description: 'Mieux choisir quand tout est incertain' },
  communication: { label: 'Communication', hue: 25, description: 'Écouter, convaincre, négocier' },
  sciences: { label: 'Sciences', hue: 200, description: 'Comprendre le monde physique et vivant' },
  arts: { label: 'Arts et littérature', hue: 325, description: 'Les œuvres et les ruptures à connaître' },
  argent: { label: 'Argent et économie', hue: 150, description: 'Les mécanismes derrière les prix et les choix' },
};

export interface Idea {
  id: string;
  theme: IdeaTheme;
  title: string;
  /** 40 à 80 mots, texte original. */
  text: string;
  /** Petite action concrète. */
  essai?: string;
  /** Résultat contesté ou limite connue. */
  nuance?: string;
  /** Ouvrage ou étude d'origine. */
  ref: string;
  /** Terme de recherche Wikipédia pour aller plus loin. */
  wiki: string;
  /** Passerelle vers un contenu ATLAS existant. */
  lien?: { label: string; to: string };
}

export type IdeaInput = Omit<Idea, 'theme'>;

export interface IdeaPath {
  id: string;
  title: string;
  description: string;
  hue: number;
  ideas: string[];
}
