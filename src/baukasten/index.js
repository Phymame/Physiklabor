import NachweisSchritt from '../components/NachweisSchritt.vue';
import AufbauenSchritt from './komponenten/AufbauenSchritt.vue';
import AuswertenSchritt from './komponenten/AuswertenSchritt.vue';
import BaukastenDiagramm from './komponenten/BaukastenDiagramm.vue';
import BeobachtenSchritt from './komponenten/BeobachtenSchritt.vue';
import DeutenSchritt from './komponenten/DeutenSchritt.vue';
import MessenSchritt from './komponenten/MessenSchritt.vue';
import VermutenSchritt from './komponenten/VermutenSchritt.vue';
import Zeichnung from './komponenten/Zeichnung.vue';
import { useBaukasten } from './useBaukasten.js';

export default {
  useLabor: useBaukasten,
  Tischplan: Zeichnung,
  Diagramm: BaukastenDiagramm,
  planname: 'Zeichnung',
  schritte: { vermuten: VermutenSchritt, aufbauen: AufbauenSchritt, messen: MessenSchritt, beobachten: BeobachtenSchritt, auswerten: AuswertenSchritt, deuten: DeutenSchritt, nachweis: NachweisSchritt },
};
