/* Joculete noi pentru stefan-si-dan.com
   - prima data, retetele noastre, pace dupa cearta, wishing board 2027
   Fisier separat: nu modifica nimic din index.html, doar adauga cele 4 pagini in meniul de Joculete.
   Se incarca DUPA scriptul principal, chiar inainte de </body>. */
(function () {
  'use strict';

  if (typeof gamesList === 'undefined' || typeof GAME_BODIES === 'undefined' ||
      typeof db === 'undefined' || typeof initGameById !== 'function') return;
  if (gamesList.some(function (g) { return g.id === 'wishing'; })) return;

  /* ---------- inregistrare in meniu ---------- */
  var NEW_GAMES = [
    { id: 'primadata', icon: '🌟', title: 'prima data cand...', desc: 'lucrurile pe care le-am incercat impreuna' },
    { id: 'retete',    icon: '🍳', title: 'retetele noastre', desc: 'ce gatim impreuna' },
    { id: 'pace',      icon: '🕊️', title: 'pace dupa cearta', desc: 'ne mai certam, dar facem pace mereu' },
    { id: 'wishing',   icon: '⭐', title: 'wishing board 2027', desc: 'ce ne dorim anul asta' }
  ];
  NEW_GAMES.forEach(function (g) {
    gamesList.push(g);
    GAME_BODIES[g.id] = '<div id="jnRoot"><p class="empty-note">Se încarcă...</p></div>';
  });

  /* ---------- stiluri ---------- */
  var css = [
    '.jn-btn{background:var(--accent);color:var(--paper);border:none;cursor:pointer}',
    '.jn-btn.ghost{background:var(--paper-dark);color:var(--ink)}',
    '.jn-btn.small{font-size:.74rem;padding:5px 12px}',
    '.jn-form{display:flex;flex-direction:column;gap:10px;margin:14px 0 6px;padding:16px;border:2px dashed var(--lilac-line);border-radius:12px;background:var(--paper)}',
    '.jn-form[hidden]{display:none}',
    '.jn-form label{font-family:"Special Elite",monospace;font-size:.74rem;color:var(--accent-deep)}',
    '.jn-form input[type=text],.jn-form input[type=date],.jn-form textarea,.jn-form select{font-family:Poppins,sans-serif;font-size:.9rem;color:var(--ink);background:var(--paper);border:1.5px solid var(--lilac-line);border-radius:8px;padding:8px 10px;width:100%;box-sizing:border-box}',
    '.jn-form textarea{min-height:84px;resize:vertical}',
    '.jn-form input:focus,.jn-form textarea:focus,.jn-form select:focus{outline:2px solid var(--accent);outline-offset:1px}',
    '.jn-row{display:flex;gap:10px;flex-wrap:wrap}.jn-row>*{flex:1 1 150px;min-width:0}',
    '.jn-status{font-size:.8rem;min-height:1.1em;color:var(--accent-deep)}',
    '.jn-author{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-family:"Special Elite",monospace;font-size:.74rem;color:var(--accent-deep)}',
    '.jn-pill{font-family:"Special Elite",monospace;font-size:.78rem;border:1.5px solid var(--lilac-line);background:var(--paper);color:var(--ink);border-radius:999px;padding:4px 14px;cursor:pointer}',
    '.jn-pill.on{background:var(--accent);border-color:var(--accent);color:var(--paper)}',
    '.jn-count{font-family:"Special Elite",monospace;font-size:.78rem;color:var(--accent);margin:12px 0 4px}',
    '.jn-del{background:none;border:none;cursor:pointer;font-size:.95rem;opacity:.55;padding:4px}.jn-del:hover{opacity:1}',
    '.jn-meta{font-family:"Special Elite",monospace;font-size:.7rem;color:var(--accent);letter-spacing:.5px}',
    /* prima data */
    '.jn-timeline{position:relative;margin-top:16px;padding-left:22px;border-left:2px dashed var(--lilac-line)}',
    '.jn-first{position:relative;margin:0 0 20px;padding:14px 16px;background:var(--paper);border:1.5px solid var(--lilac-line);border-radius:12px;box-shadow:0 6px 16px var(--cream-shadow)}',
    '.jn-first::before{content:"";position:absolute;left:-30px;top:20px;width:12px;height:12px;border-radius:50%;background:var(--accent);border:3px solid var(--paper)}',
    '.jn-first h4{font-family:"Playfair Display",serif;font-size:1.1rem;margin:2px 0 6px;color:var(--ink)}',
    '.jn-first p{margin:0;font-size:.88rem;line-height:1.5;white-space:pre-wrap;color:var(--ink)}',
    '.jn-first img{display:block;max-width:100%;max-height:300px;border-radius:8px;margin-top:10px;border:3px solid var(--paper-dark)}',
    '.jn-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}',
    /* retete */
    '.jn-recipes{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px;margin-top:16px}',
    '.jn-recipe{background:var(--paper);border:1.5px solid var(--lilac-line);border-radius:12px;overflow:hidden;box-shadow:0 6px 16px var(--cream-shadow);display:flex;flex-direction:column}',
    '.jn-recipe .ph{aspect-ratio:4/3;background:var(--paper-dark);display:flex;align-items:center;justify-content:center;font-size:2.4rem;overflow:hidden}',
    '.jn-recipe .ph img{width:100%;height:100%;object-fit:cover}',
    '.jn-recipe .bd{padding:12px 14px;display:flex;flex-direction:column;gap:6px;flex:1}',
    '.jn-recipe h4{font-family:"Playfair Display",serif;font-size:1.02rem;margin:0;color:var(--ink)}',
    '.jn-recipe details summary{cursor:pointer;font-family:"Special Elite",monospace;font-size:.76rem;color:var(--accent-deep)}',
    '.jn-recipe details div{font-size:.84rem;line-height:1.5;white-space:pre-wrap;margin-top:6px;color:var(--ink)}',
    '.jn-recipe .ft{display:flex;justify-content:space-between;align-items:center;padding:0 10px 8px 14px}',
    /* pace */
    '.jn-peace{display:flex;flex-direction:column;gap:18px;text-align:center}',
    '.jn-step{border:2px dashed var(--lilac-line);border-radius:14px;padding:18px;background:var(--paper)}',
    '.jn-step h4{font-family:"Playfair Display",serif;margin:0 0 6px;font-size:1.15rem;color:var(--ink)}',
    '.jn-step p{margin:0 0 12px;font-size:.88rem;line-height:1.55;color:var(--ink)}',
    '.jn-timer{font-family:"Special Elite",monospace;font-size:2.6rem;color:var(--accent-deep);margin:6px 0 10px;font-variant-numeric:tabular-nums}',
    '.jn-coin{font-family:"Playfair Display",serif;font-style:italic;font-size:1.5rem;color:var(--accent-deep);min-height:2em;margin:6px 0}',
    '.jn-q{list-style:none;margin:0;padding:0;text-align:left;display:flex;flex-direction:column;gap:10px}',
    '.jn-q li{display:flex;gap:10px;align-items:flex-start;font-size:.9rem;line-height:1.5;color:var(--ink)}',
    '.jn-q input{margin-top:5px;accent-color:var(--accent)}',
    '.jn-peace-count{font-family:"Special Elite",monospace;font-size:.82rem;color:var(--accent);margin-top:10px}',
    /* wishing board */
    '.jn-word{text-align:center;margin:6px 0 14px}',
    '.jn-word small{display:block;font-family:"Special Elite",monospace;font-size:.7rem;letter-spacing:3px;text-transform:uppercase;color:var(--accent)}',
    '.jn-word strong{display:block;font-family:"Playfair Display",serif;font-style:italic;font-size:2.1rem;color:var(--accent-deep);margin:2px 0 4px}',
    '.jn-chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0}',
    '.jn-board{margin-top:14px;padding:22px 16px;border-radius:14px;border:2px dashed var(--lilac-line);background-color:var(--paper-dark);',
    'background-image:radial-gradient(var(--lilac-line) 1px,transparent 1px);background-size:14px 14px}',
    '.jn-notes{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:20px}',
    '.jn-note{position:relative;padding:20px 14px 12px;border-radius:3px;color:#3B2E54;box-shadow:0 8px 14px rgba(59,46,84,.22);display:flex;flex-direction:column;gap:8px;min-height:140px}',
    '.jn-note::before{content:"";position:absolute;top:-7px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#C9A0D8;border:2px solid #7C5CBF;box-shadow:0 2px 3px rgba(0,0,0,.25)}',
    '.jn-note .tx{font-family:"Special Elite",monospace;font-size:.88rem;line-height:1.45;white-space:pre-wrap;word-break:break-word}',
    '.jn-note img{display:block;width:100%;max-height:150px;object-fit:cover;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.2)}',
    '.jn-note .cat{font-size:.68rem;letter-spacing:1px;text-transform:uppercase;opacity:.65;font-family:"Special Elite",monospace}',
    '.jn-note .by{font-size:.7rem;opacity:.7;font-family:"Special Elite",monospace}',
    '.jn-note .act{display:flex;gap:6px;align-items:center;margin-top:auto;flex-wrap:wrap}',
    '.jn-note .act button{font-family:"Special Elite",monospace;font-size:.7rem;border:1.5px solid rgba(59,46,84,.45);background:rgba(255,255,255,.55);color:#3B2E54;border-radius:999px;padding:3px 10px;cursor:pointer}',
    '.jn-note .act button:hover{background:rgba(255,255,255,.9)}',
    '.jn-note .star{font-size:1rem;border:none!important;background:none!important;padding:0 2px!important;cursor:pointer}',
    '.jn-note.done .tx{text-decoration:line-through;opacity:.6}',
    '.jn-stamp{align-self:flex-end;transform:rotate(-8deg);border:3px solid #5FA37C;color:#3C7C57;font-family:"Special Elite",monospace;font-weight:700;font-size:.9rem;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,.6);text-align:center;line-height:1.1}',
    '.jn-stamp small{display:block;font-size:.55rem;font-weight:400}',
    '.jn-top3{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:6px 0 4px}',
    '.jn-top3 span{font-family:"Special Elite",monospace;font-size:.76rem;background:var(--paper);border:1.5px solid var(--accent);color:var(--accent-deep);border-radius:999px;padding:4px 12px}',
    '@media (prefers-reduced-motion: reduce){.jn-note{transition:none}}'
  ].join('\n');
  var st = document.createElement('style');
  st.id = 'jnStyle';
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- ajutoare ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(v) {
    if (!v) return '';
    var d;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      var p = v.split('-'); d = new Date(+p[0], +p[1] - 1, +p[2]);
    } else { d = new Date(v); }
    return d.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function getAuthor() { try { return localStorage.getItem('jn_author'); } catch (e) { return null; } }
  function setAuthor(a) { try { localStorage.setItem('jn_author', a); } catch (e) {} }
  function authorHTML() {
    var a = getAuthor();
    return '<div class="jn-author"><span>scrie:</span>' +
      ['Dan', 'Ștefan'].map(function (n) {
        return '<button type="button" class="jn-pill' + (a === n ? ' on' : '') + '" data-author="' + n + '">' + n + '</button>';
      }).join('') + '</div>';
  }
  function bindAuthor(scope) {
    scope.querySelectorAll('[data-author]').forEach(function (b) {
      b.addEventListener('click', function () {
        setAuthor(b.dataset.author);
        scope.querySelectorAll('[data-author]').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
  }
  async function uploadIfAny(input, statusEl) {
    var f = input && input.files && input.files[0];
    if (!f) return '';
    if (statusEl) statusEl.textContent = 'se încarcă poza...';
    return await uploadPhotoToImgBB(f);
  }
  function docs(snap) { return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); }
  function widen(px) {
    var g = document.querySelector('.games-grid');
    if (g) { g.style.maxWidth = px + 'px'; g.style.margin = '0 auto'; }
  }
  function failMsg(root) {
    root.innerHTML = '<p class="empty-note">Nu am putut încărca acum. Încearcă din nou puțin mai târziu.</p>';
  }

  /* =====================================================
     1. PRIMA DATA
     ===================================================== */
  async function initPrimaData() {
    var root = document.getElementById('jnRoot');
    if (!root) return;
    async function render(formOpen) {
      var items;
      try { items = docs(await db.collection('firstTimes').get()); }
      catch (e) { console.error(e); return failMsg(root); }
      items.sort(function (a, b) {
        return (b.date || '').localeCompare(a.date || '') || (b.timestamp || 0) - (a.timestamp || 0);
      });
      root.innerHTML =
        '<button type="button" class="hero-edit-btn jn-btn" id="jnToggle">+ o primă dată nouă</button>' +
        '<form class="jn-form" id="jnForm" ' + (formOpen ? '' : 'hidden') + '>' +
        '<label for="jnTitle">ce am făcut prima dată?</label>' +
        '<input type="text" id="jnTitle" maxlength="90" placeholder="ex: prima dată când am gătit împreună" required>' +
        '<div class="jn-row"><div><label for="jnDate">când</label><input type="date" id="jnDate" value="' + todayISO() + '"></div>' +
        '<div><label for="jnPlace">unde (opțional)</label><input type="text" id="jnPlace" maxlength="60" placeholder="ex: acasă"></div></div>' +
        '<label for="jnText">povestea pe scurt</label><textarea id="jnText" maxlength="600"></textarea>' +
        '<label for="jnPhoto">o poză (opțional)</label><input type="file" id="jnPhoto" accept="image/*">' +
        authorHTML() +
        '<div class="jn-status" id="jnStatus"></div>' +
        '<button type="submit" class="hero-edit-btn jn-btn" id="jnSave">salvează</button></form>' +
        '<div class="jn-count">' + (items.length ? items.length + (items.length === 1 ? ' primă dată' : ' prime dăți') + ' până acum' : '') + '</div>' +
        (items.length ? '<div class="jn-timeline">' + items.map(function (it) {
          return '<article class="jn-first"><div class="jn-head"><div>' +
            '<div class="jn-meta">' + esc(fmtDate(it.date)) + (it.place ? ' · ' + esc(it.place) : '') + (it.author ? ' · ' + esc(it.author) : '') + '</div>' +
            '<h4>' + esc(it.title) + '</h4></div>' +
            '<button type="button" class="jn-del" data-del="' + esc(it.id) + '" title="șterge" aria-label="șterge">🗑️</button></div>' +
            (it.text ? '<p>' + esc(it.text) + '</p>' : '') +
            (it.photo ? '<img src="' + esc(it.photo) + '" alt="" loading="lazy">' : '') +
            '</article>';
        }).join('') + '</div>' : '<p class="empty-note" style="margin-top:14px">Încă nu am scris nicio primă dată. Prima e chiar asta!</p>');

      var form = root.querySelector('#jnForm');
      bindAuthor(root);
      root.querySelector('#jnToggle').addEventListener('click', function () { form.hidden = !form.hidden; });
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var status = root.querySelector('#jnStatus'), btn = root.querySelector('#jnSave');
        var author = getAuthor();
        if (!author) { status.textContent = 'alege mai întâi cine scrie (Dan sau Ștefan)'; return; }
        var title = root.querySelector('#jnTitle').value.trim();
        if (!title) { status.textContent = 'scrie ce am făcut prima dată'; return; }
        btn.disabled = true;
        try {
          var photo = await uploadIfAny(root.querySelector('#jnPhoto'), status);
          await db.collection('firstTimes').add({
            title: title, date: root.querySelector('#jnDate').value || todayISO(),
            place: root.querySelector('#jnPlace').value.trim(), text: root.querySelector('#jnText').value.trim(),
            photo: photo, author: author, timestamp: Date.now()
          });
          render(false);
        } catch (err) { console.error(err); status.textContent = 'nu s-a putut salva, încearcă din nou'; btn.disabled = false; }
      });
      root.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', async function () {
          if (!confirm('Ștergi această primă dată?')) return;
          try { await db.collection('firstTimes').doc(b.dataset.del).delete(); render(false); }
          catch (err) { console.error(err); }
        });
      });
    }
    render(false);
  }

  /* =====================================================
     2. RETETELE NOASTRE
     ===================================================== */
  async function initRetete() {
    var root = document.getElementById('jnRoot');
    if (!root) return;
    widen(820);
    async function render(formOpen) {
      var items;
      try { items = docs(await db.collection('recipes').get()); }
      catch (e) { console.error(e); return failMsg(root); }
      items.sort(function (a, b) { return (b.timestamp || 0) - (a.timestamp || 0); });
      root.innerHTML =
        '<button type="button" class="hero-edit-btn jn-btn" id="jnToggle">+ o rețetă nouă</button>' +
        '<form class="jn-form" id="jnForm" ' + (formOpen ? '' : 'hidden') + '>' +
        '<label for="jnTitle">cum se numește?</label><input type="text" id="jnTitle" maxlength="80" required>' +
        '<label for="jnWho">cine o face de obicei?</label>' +
        '<select id="jnWho"><option>amândoi</option><option>Dan</option><option>Ștefan</option></select>' +
        '<label for="jnIng">ingrediente (câte unul pe rând)</label><textarea id="jnIng"></textarea>' +
        '<label for="jnSteps">cum se face</label><textarea id="jnSteps"></textarea>' +
        '<label for="jnPhoto">o poză (opțional)</label><input type="file" id="jnPhoto" accept="image/*">' +
        '<div class="jn-status" id="jnStatus"></div>' +
        '<button type="submit" class="hero-edit-btn jn-btn" id="jnSave">salvează rețeta</button></form>' +
        (items.length ? '<div class="jn-recipes">' + items.map(function (r) {
          return '<article class="jn-recipe"><div class="ph">' +
            (r.photo ? '<img src="' + esc(r.photo) + '" alt="" loading="lazy">' : '🍽️') + '</div>' +
            '<div class="bd"><h4>' + esc(r.title) + '</h4><div class="jn-meta">face ' + esc(r.who || 'amândoi') + '</div>' +
            (r.ingredients ? '<details><summary>ingrediente</summary><div>' + esc(r.ingredients) + '</div></details>' : '') +
            (r.steps ? '<details><summary>cum se face</summary><div>' + esc(r.steps) + '</div></details>' : '') + '</div>' +
            '<div class="ft"><span></span><button type="button" class="jn-del" data-del="' + esc(r.id) + '" title="șterge" aria-label="șterge">🗑️</button></div></article>';
        }).join('') + '</div>' : '<p class="empty-note" style="margin-top:14px">Încă nu avem nicio rețetă aici. Adaugă prima!</p>');

      var form = root.querySelector('#jnForm');
      root.querySelector('#jnToggle').addEventListener('click', function () { form.hidden = !form.hidden; });
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var status = root.querySelector('#jnStatus'), btn = root.querySelector('#jnSave');
        var title = root.querySelector('#jnTitle').value.trim();
        if (!title) { status.textContent = 'scrie numele rețetei'; return; }
        btn.disabled = true;
        try {
          var photo = await uploadIfAny(root.querySelector('#jnPhoto'), status);
          await db.collection('recipes').add({
            title: title, who: root.querySelector('#jnWho').value,
            ingredients: root.querySelector('#jnIng').value.trim(), steps: root.querySelector('#jnSteps').value.trim(),
            photo: photo, timestamp: Date.now()
          });
          render(false);
        } catch (err) { console.error(err); status.textContent = 'nu s-a putut salva, încearcă din nou'; btn.disabled = false; }
      });
      root.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', async function () {
          if (!confirm('Ștergi această rețetă?')) return;
          try { await db.collection('recipes').doc(b.dataset.del).delete(); render(false); }
          catch (err) { console.error(err); }
        });
      });
    }
    render(false);
  }

  /* =====================================================
     3. PACE DUPA CEARTA
     ===================================================== */
  async function initPace() {
    var root = document.getElementById('jnRoot');
    if (!root) return;
    var QUESTIONS = [
      'Ce am simțit, de fapt, sub supărare?',
      'Ce aveam nevoie și nu am primit?',
      'Ce pot face eu diferit data viitoare?',
      'Ce apreciez la tine, chiar și acum?'
    ];
    root.innerHTML =
      '<div class="jn-peace">' +
      '<div class="jn-step"><h4>1. o pauză de 10 minute</h4>' +
      '<p>Nu e o fugă, e o pauză. Respirăm, bem apă, ne mișcăm puțin. Nu ne mai spunem nimic care ne doare.</p>' +
      '<div class="jn-timer" id="jnTimer" aria-live="off">10:00</div>' +
      '<button type="button" class="hero-edit-btn jn-btn" id="jnTimerBtn">pornește pauza</button></div>' +
      '<div class="jn-step"><h4>2. cine vorbește primul?</h4>' +
      '<p>Ca să nu ne certăm și pe asta. Dăm cu banul.</p>' +
      '<div class="jn-coin" id="jnCoin">·</div>' +
      '<button type="button" class="hero-edit-btn jn-btn" id="jnCoinBtn">dăm cu banul</button></div>' +
      '<div class="jn-step"><h4>3. ne ascultăm pe rând</h4>' +
      '<p>Fiecare are 3 minute să spună ce simte, fără să fie întrerupt. Cealaltă persoană doar ascultă.</p>' +
      '<ul class="jn-q">' + QUESTIONS.map(function (q, i) {
        return '<li><input type="checkbox" id="jnq' + i + '"><label for="jnq' + i + '">' + q + '</label></li>';
      }).join('') + '</ul></div>' +
      '<div class="jn-step"><h4>4. facem pace</h4>' +
      '<p>O îmbrățișare lungă și un „te iubesc", chiar dacă nu suntem 100% de acord încă.</p>' +
      '<button type="button" class="hero-edit-btn jn-btn" id="jnPeaceBtn">am făcut pace 💜</button>' +
      '<div class="jn-peace-count" id="jnPeaceCount"></div></div></div>';

    /* cronometru */
    var timerEl = root.querySelector('#jnTimer'), timerBtn = root.querySelector('#jnTimerBtn');
    var left = 600, tid = null;
    function showTimer() {
      timerEl.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    }
    timerBtn.addEventListener('click', function () {
      if (tid) { clearInterval(tid); tid = null; left = 600; showTimer(); timerBtn.textContent = 'pornește pauza'; return; }
      timerBtn.textContent = 'oprește';
      tid = setInterval(function () {
        left--;
        showTimer();
        if (left <= 0) {
          clearInterval(tid); tid = null; left = 600;
          timerEl.textContent = 'gata 💜';
          timerBtn.textContent = 'pornește din nou';
        }
      }, 1000);
    });
    /* oprim cronometrul daca se schimba pagina */
    window.addEventListener('hashchange', function once() {
      if (tid) clearInterval(tid);
      window.removeEventListener('hashchange', once);
    });

    /* banul */
    root.querySelector('#jnCoinBtn').addEventListener('click', function () {
      var coin = root.querySelector('#jnCoin');
      coin.textContent = '...';
      setTimeout(function () { coin.textContent = (Math.random() < 0.5 ? 'Dan' : 'Ștefan') + ' vorbește primul'; }, 450);
    });

    /* contor de paci (Firestore: site/peace) */
    var countEl = root.querySelector('#jnPeaceCount'), ref = db.collection('site').doc('peace');
    async function showCount() {
      try {
        var d = await ref.get();
        var n = d.exists ? (d.data().count || 0) : 0;
        countEl.textContent = n ? 'am făcut pace de ' + n + (n === 1 ? ' dată' : ' ori') + ' 💜' : '';
      } catch (e) { console.error(e); }
    }
    showCount();
    root.querySelector('#jnPeaceBtn').addEventListener('click', async function () {
      try {
        var d = await ref.get();
        var n = (d.exists ? (d.data().count || 0) : 0) + 1;
        await ref.set({ count: n, last: Date.now() });
        showCount();
      } catch (e) { console.error(e); countEl.textContent = 'nu am putut salva acum, dar tot am făcut pace 💜'; }
    });
  }

  /* =====================================================
     4. WISHING BOARD 2027
     ===================================================== */
  var CATS = [
    ['calatorii', 'călătorii'], ['acasa', 'acasă'], ['noi', 'noi doi'],
    ['fiecare', 'fiecare pentru el'], ['distractie', 'distracție']
  ];
  var NOTE_COLORS = ['#FFF3A8', '#FFD1E3', '#CFF1DD', '#D9D2F7', '#FFE0C2', '#CFE6FA'];
  var STATUS_NEXT = { vrem: 'inlucru', inlucru: 'facut', facut: 'vrem' };
  var STATUS_LABEL = { vrem: 'vrem', inlucru: 'în lucru', facut: 'făcut' };

  async function initWishing() {
    var root = document.getElementById('jnRoot');
    if (!root) return;
    widen(980);
    var filter = 'toate';
    var wordRef = db.collection('site').doc('wishing2027');

    async function render(formOpen) {
      var items, word = '';
      try {
        items = docs(await db.collection('wishes2027').get());
        try { var wd = await wordRef.get(); word = wd.exists ? (wd.data().word || '') : ''; } catch (e2) {}
      } catch (e) { console.error(e); return failMsg(root); }
      items.sort(function (a, b) { return (a.timestamp || 0) - (b.timestamp || 0); });
      var total = items.length, done = items.filter(function (i) { return i.status === 'facut'; }).length;
      var stars = items.filter(function (i) { return i.star; });
      var shown = items.filter(function (i) { return filter === 'toate' || i.cat === filter; });

      root.innerHTML =
        '<div class="jn-word"><small>cuvântul anului 2027</small><strong>' + (word ? esc(word) : '—') + '</strong>' +
        '<button type="button" class="jn-btn ghost small hero-edit-btn" id="jnWordBtn">✏️ ' + (word ? 'schimbă' : 'alegeți un cuvânt') + '</button></div>' +
        (stars.length ? '<div class="jn-top3" aria-label="top 3">' + stars.map(function (s) { return '<span>⭐ ' + esc(s.text.length > 36 ? s.text.slice(0, 34) + '…' : s.text) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="jn-count" style="text-align:center">' + (total ? done + ' din ' + total + ' dorințe făcute' : '') + '</div>' +
        '<div class="jn-chips" role="group" aria-label="categorii">' +
        '<button type="button" class="jn-pill' + (filter === 'toate' ? ' on' : '') + '" data-filter="toate">toate</button>' +
        CATS.map(function (c) { return '<button type="button" class="jn-pill' + (filter === c[0] ? ' on' : '') + '" data-filter="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
        '<div style="text-align:center"><button type="button" class="hero-edit-btn jn-btn" id="jnToggle">+ o dorință nouă</button></div>' +
        '<form class="jn-form" id="jnForm" ' + (formOpen ? '' : 'hidden') + ' style="max-width:520px;margin-left:auto;margin-right:auto">' +
        '<label for="jnText">ce ne dorim în 2027?</label><textarea id="jnText" maxlength="240" required></textarea>' +
        '<div class="jn-row"><div><label for="jnCat">categoria</label><select id="jnCat">' +
        CATS.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '</select></div>' +
        '<div><label for="jnPhoto">poză (opțional)</label><input type="file" id="jnPhoto" accept="image/*"></div></div>' +
        authorHTML() + '<div class="jn-status" id="jnStatus"></div>' +
        '<button type="submit" class="hero-edit-btn jn-btn" id="jnSave">lipește pe tablă</button></form>' +
        '<div class="jn-board">' + (shown.length
          ? '<div class="jn-notes">' + shown.map(function (w, i) {
              var color = NOTE_COLORS[(w.timestamp || i) % NOTE_COLORS.length];
              var rot = (((w.timestamp || i) % 7) - 3) * 0.55;
              var cat = (CATS.filter(function (c) { return c[0] === w.cat; })[0] || ['', ''])[1];
              var stat = w.status || 'vrem';
              return '<div class="jn-note' + (stat === 'facut' ? ' done' : '') + '" style="background:' + color + ';transform:rotate(' + rot.toFixed(2) + 'deg)">' +
                '<div class="cat">' + esc(cat) + '</div>' +
                '<div class="tx">' + esc(w.text) + '</div>' +
                (w.photo ? '<img src="' + esc(w.photo) + '" alt="" loading="lazy">' : '') +
                '<div class="by">' + esc(w.author || '') + '</div>' +
                (stat === 'facut' ? '<div class="jn-stamp">FĂCUT<small>' + esc(fmtDate(w.doneAt)) + '</small></div>' : '') +
                '<div class="act"><button type="button" data-status="' + esc(w.id) + '">' + STATUS_LABEL[stat] + '</button>' +
                '<button type="button" class="star" data-star="' + esc(w.id) + '" aria-label="top 3" title="top 3">' + (w.star ? '⭐' : '☆') + '</button>' +
                '<button type="button" data-del="' + esc(w.id) + '" aria-label="șterge" title="șterge">🗑️</button></div></div>';
            }).join('') + '</div>'
          : '<p class="empty-note" style="text-align:center">Tabla e goală. Lipiți prima dorință!</p>') + '</div>';

      bindAuthor(root);
      var form = root.querySelector('#jnForm'), status = root.querySelector('#jnStatus');
      root.querySelector('#jnToggle').addEventListener('click', function () { form.hidden = !form.hidden; });
      root.querySelectorAll('[data-filter]').forEach(function (b) {
        b.addEventListener('click', function () { filter = b.dataset.filter; render(false); });
      });
      root.querySelector('#jnWordBtn').addEventListener('click', function () {
        var box = root.querySelector('.jn-word');
        box.innerHTML = '<small>cuvântul anului 2027</small><form id="jnWordForm" style="display:flex;gap:8px;justify-content:center;margin-top:8px">' +
          '<input type="text" id="jnWordIn" maxlength="24" value="' + esc(word) + '" aria-label="cuvântul anului" ' +
          'style="font-family:Poppins,sans-serif;padding:8px 10px;border:1.5px solid var(--lilac-line);border-radius:8px;background:var(--paper);color:var(--ink);min-width:0">' +
          '<button type="submit" class="hero-edit-btn jn-btn small">salvează</button></form>';
        var inp = box.querySelector('#jnWordIn'); inp.focus();
        box.querySelector('#jnWordForm').addEventListener('submit', async function (e) {
          e.preventDefault();
          try { await wordRef.set({ word: inp.value.trim() }); } catch (err) { console.error(err); }
          render(false);
        });
      });
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = root.querySelector('#jnSave'), author = getAuthor();
        var text = root.querySelector('#jnText').value.trim();
        if (!author) { status.textContent = 'alege mai întâi cine scrie (Dan sau Ștefan)'; return; }
        if (!text) { status.textContent = 'scrie dorința'; return; }
        btn.disabled = true;
        try {
          var photo = await uploadIfAny(root.querySelector('#jnPhoto'), status);
          await db.collection('wishes2027').add({
            text: text, cat: root.querySelector('#jnCat').value, author: author,
            photo: photo, status: 'vrem', star: false, timestamp: Date.now()
          });
          render(false);
        } catch (err) { console.error(err); status.textContent = 'nu s-a putut salva, încearcă din nou'; btn.disabled = false; }
      });
      root.querySelectorAll('[data-status]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var w = items.filter(function (i) { return i.id === b.dataset.status; })[0];
          var next = STATUS_NEXT[w.status || 'vrem'];
          try {
            await db.collection('wishes2027').doc(w.id).update({ status: next, doneAt: next === 'facut' ? todayISO() : '' });
            render(false);
          } catch (err) { console.error(err); }
        });
      });
      root.querySelectorAll('[data-star]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var w = items.filter(function (i) { return i.id === b.dataset.star; })[0];
          if (!w.star && stars.length >= 3) { status.textContent = 'top 3 e plin, scoate o stea mai întâi'; form.hidden = false; return; }
          try { await db.collection('wishes2027').doc(w.id).update({ star: !w.star }); render(false); }
          catch (err) { console.error(err); }
        });
      });
      root.querySelectorAll('[data-del]').forEach(function (b) {
        b.addEventListener('click', async function () {
          if (!confirm('Scoți această dorință de pe tablă?')) return;
          try { await db.collection('wishes2027').doc(b.dataset.del).delete(); render(false); }
          catch (err) { console.error(err); }
        });
      });
    }
    render(false);
  }

  /* ---------- legare la sistemul de jocuri ---------- */
  var INITS = { primadata: initPrimaData, retete: initRetete, pace: initPace, wishing: initWishing };
  var originalInit = window.initGameById;
  window.initGameById = function (id) {
    if (INITS[id]) { INITS[id](); return; }
    return originalInit.apply(this, arguments);
  };
})();
