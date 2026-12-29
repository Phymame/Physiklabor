import { useStromkreis } from '../../composables/useStromkreis.js';
import NachweisSchritt from '../NachweisSchritt.vue';
import BauSchritt from './BauSchritt.vue';
import ProbenSchritt from './ProbenSchritt.vue';
import SicherheitSchritt from './SicherheitSchritt.vue';
import Stromkreisplan from './Stromkreisplan.vue';
import TextSchritt from './TextSchritt.vue';

export default {
  useLabor: useStromkreis,
  Tischplan: Stromkreisplan,
  // art eines Schritts (siehe src/core/stromkreis-texte.js): Komponente
  schritte: { sicher: SicherheitSchritt, bau: BauSchritt, stoffe: ProbenSchritt, kisten: ProbenSchritt, text: TextSchritt, nachweis: NachweisSchritt },
};
