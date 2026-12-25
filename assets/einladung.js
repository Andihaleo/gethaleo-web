/* Gemeinsam für /f/ und /g/: Was sehen Eingeladene, die Haleo noch nicht haben?
   ZUM LAUNCH: IM_APP_STORE auf true stellen, sobald Haleo im App Store öffentlich ist.
   Vorher bleibt der Knopf aus, weil der Store-Link sonst ins Leere führt. */
(function () {
  var IM_APP_STORE = false;
  var STORE_URL = 'https://apps.apple.com/app/id6822059115'; // Apple-ID der App (ascAppId in eas.json)

  if (!IM_APP_STORE) return;
  document.getElementById('store').setAttribute('href', STORE_URL);
  document.getElementById('beta').setAttribute('data-store', '');
})();
