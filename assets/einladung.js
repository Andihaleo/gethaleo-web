/* Gemeinsam für /f/ (Freund) und /g/ (Gruppe): Was sehen Eingeladene, die Haleo noch nicht haben?
   ZUM LAUNCH: IM_APP_STORE bzw. IM_PLAY_STORE auf true stellen, sobald Haleo dort öffentlich ist.
   Vorher bleibt beides aus, weil der Store-Link sonst ins Leere führt.
   Vor IM_PLAY_STORE außerdem /.well-known/assetlinks.json mit dem SHA-256 aus der Play Console
   anlegen, sonst öffnet der Link auf Android nie die App, sondern immer den Store. */
var HALEO = (function () {
  var IM_APP_STORE = false;
  var IM_PLAY_STORE = false;
  var APP_STORE = 'https://apps.apple.com/app/id6822059115'; // Apple-ID der App (ascAppId in eas.json)
  var PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.andi0980.halo';

  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  // iPads geben sich als Mac aus, haben aber einen Touchscreen.
  var ios = /iPhone|iPod|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  // Eingebaute Browser (Instagram, Facebook …) öffnen Haleo nie von selbst, auch wenn es installiert ist.
  var inApp = /(FBAN|FBAV|Instagram|Line|WebView|; wv|GSA\/)/i.test(ua) ||
              (/(iPhone|iPod|iPad)/.test(ua) && !/Safari/.test(ua));

  var store = null; // { url, label } – nur wenn Haleo im passenden Store ist
  if (android) { if (IM_PLAY_STORE) store = { url: PLAY_STORE, label: 'Bei Google Play laden' }; }
  else if (IM_APP_STORE) store = { url: APP_STORE, label: 'Im App Store laden' };

  // Kasten auf der Gruppen-Seite
  var beta = document.getElementById('beta'), btn = document.getElementById('store');
  if (store && beta && btn) {
    btn.setAttribute('href', store.url);
    btn.textContent = store.label;
    beta.setAttribute('data-store', '');
  }
  return { store: store, phone: android || ios, android: android, inApp: inApp };
})();
