/* Ceas + vreme cu orase la alegere (Zalau, Dej, Cluj-Napoca)
   Inlocuieste initClock si initWeather din index.html, fara sa le modifice.
   Se incarca DUPA scriptul principal, chiar inainte de </body>. */
(function () {
  'use strict';

  var CITIES = {
    zalau: { name: 'Zalău', lat: 47.1911, lng: 23.0572 },
    dej:   { name: 'Dej',   lat: 47.1428, lng: 23.8714 },
    cluj:  { name: 'Cluj-Napoca', lat: 46.7712, lng: 23.6236 }
  };
  /* orasul de acasa al fiecaruia, folosit in weekend la modul "automat" */
  var PEOPLE = [
    { id: 'dan',    label: 'Dan',    home: 'zalau' },
    { id: 'stefan', label: 'Ștefan', home: 'dej' }
  ];
  var TZ = 'Europe/Bucharest';

  function isWeekday() {
    var d = new Date().toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short' });
    return !(d === 'Sat' || d === 'Sun');
  }
  function getPref(id) {
    try { return localStorage.getItem('orase_' + id) || 'auto'; } catch (e) { return 'auto'; }
  }
  function setPref(id, v) {
    try { localStorage.setItem('orase_' + id, v); } catch (e) {}
  }
  function resolveCity(person) {
    var pref = getPref(person.id);
    if (pref !== 'auto' && CITIES[pref]) return pref;
    return isWeekday() ? 'cluj' : person.home;
  }
  function selectHTML(person) {
    var pref = getPref(person.id);
    var opts = '<option value="auto"' + (pref === 'auto' ? ' selected' : '') + '>automat</option>';
    Object.keys(CITIES).forEach(function (k) {
      opts += '<option value="' + k + '"' + (pref === k ? ' selected' : '') + '>' + CITIES[k].name + '</option>';
    });
    return '<select class="orase-select" data-person="' + person.id + '" aria-label="Orașul lui ' + person.label + '">' + opts + '</select>';
  }
  function distanceNote(cityA, cityB) {
    if (cityA === cityB) return 'suntem în același oraș acum 💜';
    var a = CITIES[cityA], b = CITIES[cityB];
    var km = (typeof haversineDistance === 'function')
      ? haversineDistance({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng }) : null;
    return km ? ('doar ' + km.toLocaleString('ro-RO') + ' km între noi, aproape 💜') : 'aproape unul de altul 💜';
  }

  /* stil pentru selector, in tonurile site-ului */
  if (!document.getElementById('oraseStyle')) {
    var st = document.createElement('style');
    st.id = 'oraseStyle';
    st.textContent =
      '.orase-who{font-family:"Special Elite",monospace;font-size:.72rem;letter-spacing:2px;text-transform:uppercase;color:var(--accent);margin-bottom:6px}' +
      '.orase-select{margin-top:8px;font-family:"Special Elite",monospace;font-size:.78rem;color:var(--ink);' +
      'background:var(--paper);border:1.5px dashed var(--lilac-line);border-radius:999px;padding:5px 12px;cursor:pointer;max-width:100%}' +
      '.orase-select:focus{outline:2px solid var(--accent);outline-offset:2px}';
    document.head.appendChild(st);
  }

  /* ---------------- CEAS ---------------- */
  window.initClock = async function () {
    var contentDiv = document.getElementById('clockContent');
    if (!contentDiv) return;

    contentDiv.innerHTML =
      '<div class="dual-clock-wrap">' +
      PEOPLE.map(function (p) {
        return '<div class="clock-card">' +
          '<div class="orase-who">' + p.label + '</div>' +
          '<div class="clock-face"><span class="clock-icon" id="oc_icon_' + p.id + '">☀️</span>' +
          '<span class="clock-time" id="oc_time_' + p.id + '">--:--</span></div>' +
          '<div class="clock-city" id="oc_city_' + p.id + '">—</div>' +
          '<div class="clock-date" id="oc_date_' + p.id + '">—</div>' +
          selectHTML(p) + '</div>';
      }).join('') +
      '</div><div class="clock-diff" id="oc_diff"></div>';

    contentDiv.querySelectorAll('.orase-select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        setPref(sel.dataset.person, sel.value);
        update();
      });
    });

    if (window._clockInterval) clearInterval(window._clockInterval);
    function update() {
      var now = new Date();
      var hour = Number(now.toLocaleString('en-US', { timeZone: TZ, hour: '2-digit', hour12: false }));
      var keys = {};
      PEOPLE.forEach(function (p) {
        var city = resolveCity(p);
        keys[p.id] = city;
        var t = document.getElementById('oc_time_' + p.id);
        if (!t) return;
        t.textContent = now.toLocaleTimeString('ro-RO', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        document.getElementById('oc_city_' + p.id).textContent = CITIES[city].name;
        document.getElementById('oc_date_' + p.id).textContent =
          now.toLocaleDateString('ro-RO', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
        document.getElementById('oc_icon_' + p.id).textContent = (hour >= 7 && hour < 20) ? '☀️' : '🌙';
      });
      var diff = document.getElementById('oc_diff');
      if (diff) diff.textContent = distanceNote(keys.dan, keys.stefan);
    }
    update();
    window._clockInterval = setInterval(update, 1000);
  };

  /* ---------------- VREME ---------------- */
  window.initWeather = async function () {
    var contentDiv = document.getElementById('weatherContent');
    if (!contentDiv) return;

    contentDiv.innerHTML =
      '<div class="dual-clock-wrap">' +
      PEOPLE.map(function (p) {
        return '<div class="clock-card">' +
          '<div class="orase-who">' + p.label + '</div>' +
          '<div class="clock-face" id="ow_face_' + p.id + '"><span class="clock-icon">⏳</span></div>' +
          '<div class="clock-city" id="ow_city_' + p.id + '">—</div>' +
          '<div class="clock-date" id="ow_temp_' + p.id + '">—</div>' +
          selectHTML(p) + '</div>';
      }).join('') +
      '</div><p class="empty-note" style="text-align:center; margin-top:10px;">in suflet facem sa fie soare!</p>';

    var cache = {};
    async function getWeather(cityKey) {
      if (cache[cityKey]) return cache[cityKey];
      var c = CITIES[cityKey];
      var res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lng +
        '&current=temperature_2m,weather_code&timezone=auto');
      var data = await res.json();
      cache[cityKey] = data.current;
      return data.current;
    }
    async function refresh() {
      for (var i = 0; i < PEOPLE.length; i++) {
        var p = PEOPLE[i];
        var city = resolveCity(p);
        var cityEl = document.getElementById('ow_city_' + p.id);
        if (!cityEl) return;
        cityEl.textContent = CITIES[city].name;
        try {
          var w = await getWeather(city);
          var emoji = (typeof weatherEmoji === 'function') ? weatherEmoji(w.weather_code) : '🌡️';
          document.getElementById('ow_face_' + p.id).innerHTML = '<span class="clock-icon">' + emoji + '</span>';
          document.getElementById('ow_temp_' + p.id).textContent = Math.round(w.temperature_2m) + '°C';
        } catch (e) {
          document.getElementById('ow_temp_' + p.id).textContent = 'nu am putut încărca';
        }
      }
    }
    contentDiv.querySelectorAll('.orase-select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        setPref(sel.dataset.person, sel.value);
        refresh();
      });
    });
    refresh();
  };
})();
