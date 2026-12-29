import { useKennlinie } from '../../composables/useKennlinie.js';
import NachweisSchritt from '../NachweisSchritt.vue';
import AufbauenSchritt from './AufbauenSchritt.vue';
import AuswertenSchritt from './AuswertenSchritt.vue';
import DeutenSchritt from './DeutenSchritt.vue';
import KennlinienDiagramm from './KennlinienDiagramm.vue';
import MessenSchritt from './MessenSchritt.vue';
import Messplan from './Messplan.vue';
import VermutenSchritt from './VermutenSchritt.vue';

export default {
  useLabor: useKennlinie,
  Tischplan: Messplan,
  Diagramm: KennlinienDiagramm,
  // art eines Schritts (siehe src/lib/kennlinie/konstanten.js): Komponente
  schritte: {
    vermuten: VermutenSchritt, aufbauen: AufbauenSchritt, messen: MessenSchritt,
    auswerten: AuswertenSchritt, deuten: DeutenSchritt, nachweis: NachweisSchritt,
  },
};
