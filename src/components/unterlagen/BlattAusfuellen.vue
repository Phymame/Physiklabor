<script setup>
// Arbeitsblatt zum Ausfüllen. Es zeigt dieselben Einträge wie das Protokoll, nichts muss doppelt eingetragen werden.
// Formularfelder werden nicht gedruckt, dafür steht daneben ihr Inhalt (Klasse nurdruck).
import { inject } from 'vue';
import Freitext from '../Freitext.vue';
import BlattMessung from './BlattMessung.vue';
import BlattTabelle from './BlattTabelle.vue';
import DruckText from './DruckText.vue';
import ZeichenFeld from './ZeichenFeld.vue';

defineEmits(['protokoll']);
const { versuch, V, U, S, t } = inject('unterlagen');
const L = inject('labor');
const { blatt } = U;
</script>

<template>
  <h2>{{ versuch.titel }}</h2>
  <div class="kopfzeile">
    <label for="kuerzel"><span>Kürzel<span class="nichtdrucken"> (kein voller Name nötig)</span></span><input id="kuerzel" v-model="S.kuerzel" type="text" maxlength="20" autocomplete="off"><b class="nurdruck">{{ S.kuerzel }}</b></label>
    <label for="blattGruppe">Gruppe<input id="blattGruppe" v-model="S.kopf.gruppe" type="text" maxlength="20" autocomplete="off"><b class="nurdruck">{{ S.kopf.gruppe }}</b></label>
    <label for="blattDatum">Datum<input id="blattDatum" v-model="S.kopf.datum" type="text" maxlength="20" autocomplete="off"><b class="nurdruck">{{ S.kopf.datum }}</b></label>
  </div>
  <p><b>Forscherfrage:</b> {{ t(V.frage) }}</p>

  <BlattMessung v-if="blatt.messwerte" />
  <template v-else>
    <section>
      <h3><label for="vermutung">Meine Vermutung</label></h3>
      <textarea id="vermutung" v-model="S.vermutung" class="kurz"></textarea>
      <DruckText :text="S.vermutung" :zeilen="2" />
    </section>
    <section v-if="blatt.zeichnen">
      <h3>{{ t(blatt.zeichnen) }}</h3>
      <ZeichenFeld />
    </section>
    <section>
      <h3>Beobachtungen</h3>
      <BlattTabelle v-for="x in L.protokoll.tabellen" :key="x.id" :tabelle="x" />
    </section>
  </template>

  <section>
    <div class="nichtdrucken teilschritte"><Freitext /></div>
    <h3 class="nurdruck">Mein Ergebnis</h3>
    <p class="nurdruck">{{ t(V.offen[S.niveau][0]) }}</p>
    <DruckText :text="S.text" :zeilen="7" />
  </section>

  <p class="nichtdrucken klein">{{ t(['Alles hier steht auch im Protokoll. Dort prüft die App eure Einträge und ihr speichert den Nachweis.', 'Alles steht auch im Protokoll. Dort könnt ihr es prüfen und speichern.']) }}</p>
  <button id="blattWeiter" type="button" class="nichtdrucken weiter" @click="$emit('protokoll')">Weiter im Protokoll</button>
</template>
