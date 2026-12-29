<script setup>
import { inject, ref } from 'vue';
import Meldung from '../Meldung.vue';
import Loeschfrage from '../Loeschfrage.vue';
import SpeicherStand from '../SpeicherStand.vue';
import Freitext from '../Freitext.vue';
import NachweisAktionen from '../NachweisAktionen.vue';
import KabelListe from '../KabelListe.vue';

const L = inject('labor');
const step = () => L.S.schritt;
const good = p => L.gute(p).length;
const t = x => L.t(x);
const eU = ref('');
const eI = ref('');

function eintragen() {
  L.eintragen(eU.value, eI.value);
  eU.value = '';
  eI.value = '';
}
</script>

<template>
  <template v-if="step() === 1">
    <h2>Was vermutest du?</h2>
    <p>{{ t(L.X.s1) }}</p>
    <fieldset v-for="p in ['R', 'L']" :key="p">
      <legend>{{ L.BT[p] }}: Die Spannung wird größer. Was passiert?</legend>
      <label v-for="[w,s] in Object.entries(L.X.vermutung)" :key="w" class="wahl">
        <input type="radio" :name="'v' + p" :id="'v' + p + '-' + w" :value="w" :checked="L.S.vermutung[p] === w" @change="L.S.vermutung[p] = w">{{ t(s) }}
      </label>
    </fieldset>
    <label for="warum">{{ L.S.niveau === 1 ? 'Begründung (freiwillig). Satzanfang: „Ich vermute das, weil …“' : 'Begründe deine Vermutung' }}</label>
    <textarea id="warum" :value="L.S.warum" @input="L.S.warum = $event.target.value"></textarea>
    <h3>Startcode</h3>
    <p>Jeder Code hat eigene Bauteilwerte. Mit demselben Code bekommt man dieselben Werte.</p>
    <div class="zeile">
      <label for="code">Code<input type="text" id="code" maxlength="8" autocomplete="off" :value="L.S.code" :disabled="L.S.werte.R.length + L.S.werte.L.length > 0" @input="L.setCode($event.target.value)"></label>
      <button type="button" id="neufrage" @click="L.neufrage()">Versuch neu beginnen</button>
    </div>
    <label for="laden">Gespeicherten Stand laden</label>
    <input type="file" id="laden" accept=".html,text/html" @change="L.laden($event.target.files[0])">
    <Meldung v-if="L.ui.meldung.laden" :art="L.ui.meldung.laden[0]" :text="L.ui.meldung.laden[1]" />
    <Loeschfrage />
    <div class="knoepfe"><button type="button" class="haupt" id="weiter" @click="L.weiter()">Weiter</button></div>
  </template>

  <template v-else-if="step() === 2">
    <h2>Baue die Schaltung auf</h2>
    <p>{{ t(L.X.s2) }}</p>
    <template v-if="L.S.niveau === 1 || L.S.niveau === 2 || (L.S.hilfen[2] || 0) >= 3">
      <h3>Schaltplan als Vorlage</h3>
      <div class="muster" v-html="L.plan({teile:['netz','ampere','volt','halter'], kabel:L.MUSTER, prueffling:L.S.prueffling, schalterZu:true}, false)"></div>
    </template>
    <p v-else>Plane selbst eine Schaltung, mit der du Spannung und Stromstärke am Bauteil gleichzeitig misst. Hole die Geräte unter dem Tisch.</p>
    <KabelListe :kabel="L.S.kabel" :namen="L.BUCHSE" @entfernen="L.kabelweg" />
    <Meldung v-if="L.ui.meldung.aufbau" :art="L.ui.meldung.aufbau[0]" :text="L.ui.meldung.aufbau[1]" />
    <div class="knoepfe"><button type="button" class="haupt" id="pruefeAufbau" @click="L.pruefeAufbau()">Aufbau prüfen</button></div>
    <template v-for="(h,i) in L.X.hilfen[2].slice(0,L.S.hilfen[2]||0)" :key="i"><div class="meldung">Hilfe {{ i+1 }}: {{ t(h) }}</div></template>
    <button v-if="(L.S.hilfen[2]||0) < L.X.hilfen[2].length" type="button" id="hilfe" @click="L.hilfe(2)">Hilfe {{ (L.S.hilfen[2]||0)+1 }} von {{ L.X.hilfen[2].length }} zeigen</button>
    <div v-if="L.S.aufbau.ok" class="knoepfe"><button type="button" class="haupt" id="weiter" @click="L.weiter()">Weiter</button></div>
  </template>

  <template v-else-if="step() === 3">
    <h2>Miss die Kennlinien</h2>
    <p>{{ t(L.X.s3) }}</p>
    <div class="umschalter" role="group" aria-label="Bauteil im Halter">
      <button v-for="b in ['R','L']" :key="b" type="button" :id="'bt'+b" :aria-pressed="L.S.prueffling===b" @click="L.bauteil(b)">{{ L.BT[b] }} ({{ good(b) }})</button>
    </div>
    <label for="regler" style="display:block;margin-top:12px">Drehregler am Netzgerät</label>
    <div class="regler">
      <button type="button" id="rm" aria-label="Spannung etwas kleiner" @click="L.stufe(-1)">−</button>
      <input type="range" id="regler" min="0" max="100" :value="L.S.regler" @input="L.stufe(+$event.target.value-L.S.regler)">
      <button type="button" id="rp" aria-label="Spannung etwas größer" @click="L.stufe(1)">+</button>
    </div>
    <div class="skalen" id="skalen" v-html="L.skalenHtml()"></div>
    <p v-if="typeof L.messenZiel() === 'number'"><b>Nächster Wert: ungefähr {{ L.messenZiel() }} V</b></p>
    <div class="zeile">
      <label for="eU">U in V<input v-model="eU" type="text" inputmode="decimal" id="eU" autocomplete="off"></label>
      <label for="eI">I in mA<input v-model="eI" type="text" inputmode="decimal" id="eI" autocomplete="off"></label>
      <button type="button" class="haupt" id="eintragen" @click="eintragen()">Eintragen</button>
    </div>
    <Meldung v-if="L.ui.meldung.messen" :art="L.ui.meldung.messen[0]" :text="L.ui.meldung.messen[1]" />
    <h3>Messreihe {{ L.BT[L.S.prueffling] }}</h3>
    <table v-if="L.S.werte[L.S.prueffling].length">
      <thead><tr><th>U in V</th><th>I in mA</th><th>Ablesung</th><th>Löschen</th></tr></thead>
      <tbody><tr v-for="(w,i) in L.S.werte[L.S.prueffling]" :key="i"><td>{{ L.de(w.U) }}</td><td>{{ L.de(w.I,w.I%1?1:0) }}</td><td>{{ w.ok?'passt':'prüfen' }}</td><td><button type="button" :id="'ww'+i" @click="L.wertweg(i)">×</button></td></tr></tbody>
    </table>
    <template v-for="(h,i) in L.X.hilfen[3].slice(0,L.S.hilfen[3]||0)" :key="i"><div class="meldung">Hilfe {{ i+1 }}: {{ t(h) }}</div></template>
    <button v-if="(L.S.hilfen[3]||0)<L.X.hilfen[3].length" type="button" id="hilfe" @click="L.hilfe(3)">Hilfe {{ (L.S.hilfen[3]||0)+1 }} zeigen</button>
    <div v-if="L.fertig(3)" class="meldung gut">{{ t(L.X.meldung.pause) }}</div>
    <div class="knoepfe"><button type="button" class="haupt" id="weiter" @click="L.weiter()">Weiter</button></div>
    <div class="knoepfe"><button type="button" id="speichern" @click="L.speichern()">Zwischenstand speichern</button></div>
  </template>

  <template v-else-if="step() === 4">
    <h2>Zeichne und rechne</h2><p>{{ t(L.X.s4) }}</p>
    <h3>Achsen</h3>
    <div class="zeile">
      <label for="ax">Nach rechts <select id="ax" :value="L.S.achsen.x" @change="L.setAchse('x',$event.target.value)"><option value="">Bitte wählen</option><option value="U">Spannung U in V</option><option value="I">Stromstärke I in mA</option><option value="R">Widerstand R in Ω</option><option value="t">Zeit t in s</option></select></label>
      <label for="ay">Nach oben <select id="ay" :value="L.S.achsen.y" @change="L.setAchse('y',$event.target.value)"><option value="">Bitte wählen</option><option value="U">Spannung U in V</option><option value="I">Stromstärke I in mA</option><option value="R">Widerstand R in Ω</option><option value="t">Zeit t in s</option></select></label>
    </div>
    <Meldung v-if="L.ui.meldung.achsen" :art="L.ui.meldung.achsen[0]" :text="L.ui.meldung.achsen[1]" />
    <template v-if="L.achsenOk() && L.dran()">
      <h3>Punkte setzen</h3>
      <p><b>U = {{ L.de(L.gute(L.dran())[L.S.punkte[L.dran()]].U) }} V, I = {{ L.de(L.gute(L.dran())[L.S.punkte[L.dran()]].I,1) }} mA</b></p>
      <Meldung v-if="L.ui.meldung.punkt" :art="L.ui.meldung.punkt[0]" :text="L.ui.meldung.punkt[1]" />
    </template>
    <template v-if="L.aufgaben().length === 3">
      <h3>Widerstand berechnen</h3>
      <div v-for="[id,n,w] in L.aufgaben()" :key="id">
        <label :for="'r-'+id">{{ n }}: U = {{ L.de(w.U) }} V, I = {{ L.de(w.I,0) }} mA</label>
        <input type="text" :id="'r-'+id" :value="L.S.rechnung[id]?.text||''" @input="L.setRechnung(id,$event.target.value)">
        <Meldung v-if="L.ui.meldung['r'+id]" :art="L.ui.meldung['r'+id][0]" :text="L.ui.meldung['r'+id][1]" />
      </div>
      <button type="button" class="haupt" id="pruefeR" @click="L.pruefeR()">Rechnung prüfen</button>
    </template>
    <div class="knoepfe"><button type="button" class="haupt" id="weiter" @click="L.weiter()">Weiter</button></div>
  </template>

  <template v-else-if="step() === 5">
    <h2>Was bedeutet das Ergebnis?</h2><p>{{ t(L.X.s5) }}</p>
    <fieldset v-for="q in L.X.deuten" :key="q.id">
      <legend>{{ t(q.f) }}</legend>
      <label v-for="[w,s] in q.a" :key="w" class="wahl">
        <input type="radio" :name="q.id" :id="q.id+'-'+w" :checked="L.S.deuten[q.id]===w" @change="L.setDeuten(q.id,w)">{{ t(s) }}
      </label>
      <Meldung v-if="L.ui.meldung[q.id]" :art="L.ui.meldung[q.id][0]" :text="L.ui.meldung[q.id][1]" />
    </fieldset>
    <button type="button" class="haupt" id="pruefeDeuten" @click="L.pruefeDeuten()">Antworten prüfen</button>
    <Freitext />
    <div class="knoepfe"><button type="button" class="haupt" id="weiter" @click="L.weiter()">Weiter</button></div>
  </template>

  <template v-else>
    <h2>Dein Versuchsnachweis</h2><p>{{ t(L.X.s6) }}</p>
    <NachweisAktionen />
  </template>
</template>
