import { ARGENT } from './argent';
import { ARTS } from './arts';
import { COMMUNICATION } from './communication';
import { DECISION } from './decision';
import { MINDSET } from './mindset';
import { PHILOSOPHIE } from './philosophie';
import { PSYCHOLOGIE } from './psychologie';
import { SCIENCES } from './sciences';
import type { Idea, IdeaInput, IdeaTheme } from './types';

const BY_THEME: Record<IdeaTheme, IdeaInput[]> = {
  mindset: MINDSET,
  psychologie: PSYCHOLOGIE,
  philosophie: PHILOSOPHIE,
  decision: DECISION,
  communication: COMMUNICATION,
  sciences: SCIENCES,
  arts: ARTS,
  argent: ARGENT,
};

export const IDEAS: Idea[] = (Object.entries(BY_THEME) as [IdeaTheme, IdeaInput[]][]).flatMap(([theme, list]) => list.map((i) => ({ ...i, theme })));
export const IDEA_BY_ID: Record<string, Idea> = Object.fromEntries(IDEAS.map((i) => [i.id, i]));
export * from './types';
export * from './paths';
