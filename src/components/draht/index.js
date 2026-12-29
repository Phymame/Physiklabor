import kennlinie from '../kennlinie/index.js';
import DrahtAuswerten from './DrahtAuswerten.vue';
import DrahtDiagramm from './DrahtDiagramm.vue';
import DrahtMessen from './DrahtMessen.vue';

// Gleicher Ablauf wie bei den Kennlinien, nur Messen, Auswerten und Diagramm sind anders.
export default {
  ...kennlinie,
  Diagramm: DrahtDiagramm,
  schritte: { ...kennlinie.schritte, messen: DrahtMessen, auswerten: DrahtAuswerten },
};
