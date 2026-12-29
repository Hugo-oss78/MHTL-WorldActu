import type { IdeaPath } from './types';

export const IDEA_PATHS: IdeaPath[] = [
  { id: 'stoicisme', title: 'Les bases du stoïcisme', description: 'Rester calme et agir sur ce qui dépend de vous', hue: 295, ideas: ['epictete-controle', 'marc-aurele-obstacle', 'seneque-temps', 'premeditation-maux', 'zone-influence'] },
  { id: 'habitudes', title: 'Installer une habitude', description: 'Du premier geste à l’automatisme', hue: 65, ideas: ['habitude-66-jours', 'deux-minutes', 'si-alors', 'environnement-volonte', 'autocompassion'] },
  { id: 'apprendre', title: 'Apprendre à apprendre', description: 'Ce que la recherche dit de la mémoire et du progrès', hue: 110, ideas: ['etat-esprit-developpement', 'rappel-actif', 'courbe-oubli', 'sommeil-apprentissage', 'pratique-deliberee', 'styles-apprentissage'] },
  { id: 'lire-actualite', title: "Lire l'actualité sans se faire piéger", description: 'Le complément direct du briefing ATLAS', hue: 250, ideas: ['biais-confirmation', 'heuristique-disponibilite', 'correlation-causalite', 'recit-identifiable', 'novlangue', 'effet-koulechov', 'biais-retrospectif'] },
  { id: 'bien-decider', title: 'Mieux décider', description: 'Sept outils simples pour trancher', hue: 230, ideas: ['reversible', 'cout-opportunite', 'cout-irrecuperable', 'premortem', 'satisficing', 'taux-de-base', 'biais-survivant'] },
  { id: 'influence-groupe', title: 'Le poids du groupe', description: 'Obéir, suivre, résister', hue: 350, ideas: ['conformisme-asch', 'milgram', 'effet-temoin', 'pensee-groupe', 'arendt-banalite-mal'] },
  { id: 'negocier', title: 'Négocier et convaincre', description: 'De l’écoute à l’argument', hue: 25, ideas: ['ecoute-reformulation', 'negociation-interets', 'batna', 'ancrage', 'ethos-pathos-logos', 'cialdini', 'homme-de-paille'] },
  { id: 'idees-recues', title: 'Idées reçues à oublier', description: 'Ce que tout le monde répète, à tort', hue: 200, ideas: ['cerveau-10-pourcent', 'mythe-7-38-55', 'pyramide-maslow', 'marshmallow', 'bulle-tulipes', 'epicure-plaisirs', 'main-invisible'] },
  { id: 'economie-essentielle', title: "L'économie en sept idées", description: 'Les raisonnements à connaître pour suivre le débat', hue: 150, ideas: ['main-invisible', 'avantage-comparatif', 'externalites', 'tragedie-communs', 'inflation', 'marche-citrons', 'destruction-creatrice'] },
  { id: 'art-ruptures', title: "Ces œuvres qui ont tout changé", description: 'De Florence à New York', hue: 325, ideas: ['perspective', 'hokusai-vague', 'impressionnisme', 'duchamp-fontaine', 'guernica'] },
];
export const PATH_BY_ID: Record<string, IdeaPath> = Object.fromEntries(IDEA_PATHS.map((p) => [p.id, p]));
