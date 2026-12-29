<script setup>
// Bei Änderungen an der Speicherung oder am Hosting mit anpassen. Kontaktdaten: src/betreiber.js
import { BETREIBER } from '../betreiber.js';
import Icon from './Icon.vue';
</script>

<template>
  <header class="kopf">
    <div class="appbar">
      <a id="zumMenue" class="icon" href="#start" aria-label="Zurück zur Übersicht" title="Zurück zur Übersicht"><Icon name="zurueck" :groesse="22" /></a>
      <a class="marke" href="#start">Physiklabor</a>
    </div>
  </header>
  <main class="menue textseite">
    <h1 tabindex="-1">Datenschutzhinweise</h1>
    <section>
      <h2>Kurz gesagt</h2>
      <ul>
        <li>Du brauchst kein Konto und keine Anmeldung.</li>
        <li>Deine Eingaben bleiben in deinem Browser. Wir bekommen sie nicht.</li>
        <li>Es gibt keine Werbung, keine Cookies und keine Auswertung deines Verhaltens.</li>
        <li>Beim Öffnen der Seite sieht der Anbieter GitHub deine IP-Adresse. Das ist die Adresse deines Internetanschlusses.</li>
      </ul>
    </section>
    <section>
      <h2>Wer ist verantwortlich?</h2>
      <p>{{ BETREIBER.name }}</p>
      <p v-if="BETREIBER.email">E-Mail: <a :href="'mailto:' + BETREIBER.email">{{ BETREIBER.email }}</a></p>
      <p>Kontakt über GitHub ({{ BETREIBER.githubName }}): <a :href="BETREIBER.github" rel="noopener noreferrer">Nachricht schreiben</a>. Nachrichten dort sind öffentlich. Schreibe keine persönlichen Daten hinein.</p>
    </section>
    <section>
      <h2>Aufruf der Website</h2>
      <p>Die Website liegt bei GitHub Pages, einem Dienst von GitHub (GitHub, Inc., USA, und GitHub B.V., Niederlande). GitHub speichert beim Aufruf die IP-Adresse aus Sicherheitsgründen, auch ohne GitHub-Konto. Dabei können Daten in die USA übertragen werden. Wir haben keinen Zugriff auf diese Protokolle und können die Dauer der Speicherung nicht beeinflussen.</p>
      <p>Ohne IP-Adresse kann die Seite nicht ausgeliefert werden. Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO. Unser berechtigtes Interesse ist, die Website sicher und zuverlässig bereitzustellen.</p>
      <p>Mehr dazu: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer">Datenschutzerklärung von GitHub</a></p>
    </section>
    <section>
      <h2>Speicherung in deinem Browser</h2>
      <p>Damit du später weiterarbeiten kannst, merkt sich die App im lokalen Speicher deines Browsers (localStorage):</p>
      <ul>
        <li>deinen Stand im Versuch mit Aufbau, Messwerten, Antworten und Texten</li>
        <li>dein Kürzel, falls du eines einträgst, und einen zufälligen Startcode</li>
        <li>Einstellungen wie Niveau, einfache Sprache und Zahl der Gruppen</li>
      </ul>
      <p>Das gewählte Niveau merkt sie sich zusätzlich, bis du den Tab schließt (sessionStorage).</p>
      <p>Diese Daten werden nicht an uns oder GitHub gesendet. Die Speicherung ist nötig, damit die App wie gewünscht funktioniert (§ 25 Abs. 2 Nr. 2 TDDDG).</p>
      <p>Die Daten bleiben, bis du sie löschst. Am gemeinsam genutzten Gerät kann die nächste Person sie sehen. Tippe deshalb am Ende im Schritt „Nachweis“ auf „Für die Nächsten leeren“. Alles löschst du in den Einstellungen des Browsers unter „Websitedaten“.</p>
    </section>
    <section>
      <h2>Gespeicherter Nachweis</h2>
      <p>Wenn du deinen Nachweis speicherst, erstellt dein Browser eine PDF-Datei auf deinem Gerät. Sie wird nirgendwohin geschickt. Du entscheidest, wem du sie gibst. Dasselbe gilt für „Stand speichern“ in den Einstellungen und für den Nachweis im echten Versuch. Diese Dateien kannst du später wieder laden, das liest nur dein Browser. Nutze ein Kürzel statt deines vollen Namens.</p>
    </section>
    <section>
      <h2>Deine Rechte</h2>
      <p>Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit. Du kannst der Verarbeitung aus Gründen widersprechen, die sich aus deiner besonderen Situation ergeben. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>
    </section>
    <p class="klein">Stand: Dezember 2026</p>
  </main>
</template>
