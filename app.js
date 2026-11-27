(() => {
  'use strict';

  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');

  // ---------- 저장 ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }
  };

  const settings = Object.assign({ mode: 'see', rate: 1, daily: 20 }, store.get('ty_settings', {}));
  let stars = store.get('ty_stars', []);
  let doneList = store.get('ty_done', []);
  const saveSettings = () => store.set('ty_settings', settings);
  const saveStars = () => store.set('ty_stars', stars);
  const saveDone = () => store.set('ty_done', doneList);

  const ALL = [];
  SCENARIOS.forEach(sc => sc.lines.forEach((line, i) => {
    line.key = sc.id + ':' + i;
    ALL.push(line);
  }));
  const byKey = k => ALL.find(l => l.key === k);
  stars = stars.filter(byKey);

  // 표현이 여러 개(v)인 문장은 할 때마다 하나를 고름
  function resolveLine(l) {
    if (!l.v) return l;
    const x = l.v[Math.floor(Math.random() * l.v.length)];
    return { s: l.s, ja: x.ja, ko: x.ko, key: l.key };
  }

  // ---------- 유틸 ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = sel => app.querySelector(sel);

  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- 아바타 (SVG) ----------
  const PEOPLE = {
    tanaka: {
      name: '田中 部長 (さくら商事)',
      skin: '#f1c9a5', skinD: '#d9a882',
      hair: '#3d3d40', brow: '#4a4a4e',
      suit: '#3a3f47', suitD: '#2c3036', shirt: '#f4f6f8', tie: '#a8323a',
      glasses: true,
      hairPath: 'M73 104 C70 62 94 44 120 44 C147 44 170 62 167 104 C163 88 159 78 151 73 C140 80 104 80 89 73 C81 79 76 90 73 104 Z',
      extra: '<path d="M89 73 C100 66 140 66 151 73" stroke="#6b6b70" stroke-width="3" fill="none" opacity=".6"/>'
    },
    kim: {
      name: '김민수 (미래씨앤이)',
      skin: '#f3cfae', skinD: '#ddb08c',
      hair: '#16181c', brow: '#1d1f24',
      suit: '#26375a', suitD: '#1c2944', shirt: '#ffffff', tie: '#3a7bd5',
      glasses: false,
      hairPath: 'M71 106 C64 58 94 37 124 39 C154 41 175 62 169 106 C166 90 160 79 152 73 C138 84 110 84 94 74 C84 82 76 93 71 106 Z',
      extra: '<path d="M94 74 C108 64 128 58 152 73" stroke="#2b2e35" stroke-width="2.5" fill="none" opacity=".7"/>'
    },
    me: {
      name: '나 (통역)',
      skin: '#f4d2b4', skinD: '#e0b592',
      hair: '#2a1f1a', brow: '#2f2520',
      suit: '#d9cdb8', suitD: '#c4b69d', shirt: '#ffffff', tie: null,
      glasses: false,
      hairPath: 'M68 116 C58 56 96 34 122 36 C152 38 180 60 172 116 C170 98 164 84 154 76 C140 70 104 66 90 74 C78 82 72 98 68 116 Z',
      extra: ''
    }
  };

  function avatarSVG(role) {
    const p = PEOPLE[role];
    const glasses = p.glasses ? `
      <g fill="none" stroke="#2a2a2e" stroke-width="2.6">
        <rect x="87" y="97" width="28" height="21" rx="7"/>
        <rect x="125" y="97" width="28" height="21" rx="7"/>
        <path d="M115 105 Q120 102 125 105"/>
        <path d="M87 104 L77 101 M153 104 L163 101"/>
      </g>` : '';
    const tie = p.tie ? `<path d="M115 181 L125 181 L128 214 L120 226 L112 214 Z" fill="${p.tie}"/>` : '';
    return `
    <svg class="av" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M34 240 C38 196 70 176 120 174 C170 176 202 196 206 240 Z" fill="${p.suit}"/>
      <path d="M100 176 L120 210 L140 176 Z" fill="${p.shirt}"/>
      ${tie}
      <path d="M100 176 L120 210 L108 240 L84 240 Z" fill="${p.suitD}" opacity=".55"/>
      <path d="M140 176 L120 210 L132 240 L156 240 Z" fill="${p.suitD}" opacity=".55"/>
      <rect x="105" y="146" width="30" height="32" rx="10" fill="${p.skinD}"/>
      <g class="headg">
        <ellipse cx="74" cy="110" rx="8" ry="13" fill="${p.skinD}"/>
        <ellipse cx="166" cy="110" rx="8" ry="13" fill="${p.skinD}"/>
        <ellipse cx="120" cy="106" rx="46" ry="55" fill="${p.skin}"/>
        <path d="${p.hairPath}" fill="${p.hair}"/>
        ${p.extra}
        <path d="M92 92 Q101 87 111 91" stroke="${p.brow}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M129 91 Q139 87 148 92" stroke="${p.brow}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <ellipse class="eye" cx="101" cy="107" rx="4.4" ry="5" fill="#222"/>
        <ellipse class="eye" cx="139" cy="107" rx="4.4" ry="5" fill="#222"/>
        <ellipse cx="96" cy="126" rx="8" ry="4.5" fill="#f08a7a" opacity=".22"/>
        <ellipse cx="144" cy="126" rx="8" ry="4.5" fill="#f08a7a" opacity=".22"/>
        ${glasses}
        <path d="M120 112 Q115 125 121 127" stroke="${p.skinD}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <ellipse class="mouth" cx="120" cy="140" rx="11" ry="7.5" fill="#7a2e2e"/>
      </g>
    </svg>`;
  }

  const ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="#191f28" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const ICON = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    micOff: '<svg viewBox="0 0 24 24" fill="none" stroke="#ff453a" stroke-width="2.2" stroke-linecap="round"><path d="M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.9-.8M5.5 11a6.5 6.5 0 0 0 10.4 5.2M18.5 11c0 .8-.1 1.5-.4 2.2M12 17.5V21M4 4l16 16"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="3"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    cc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.2a2.3 2.3 0 1 0 0 3.6M17 10.2a2.3 2.3 0 1 0 0 3.6" stroke-linecap="round"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/></svg>',
    videoOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M16 10.5l5-3v9l-5-3M14.5 18H6a3 3 0 0 1-3-3V9a3 3 0 0 1 2-2.8M9 6h4a3 3 0 0 1 3 3v3"/><path d="M3 3l18 18" stroke="#ff453a"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.3 10h.01M12.6 10h.01M16 10h.01M7.5 14h9"/></svg>'
  };

  // ---------- 음성 출력 (TTS) ----------
  const synth = window.speechSynthesis;
  let voices = [];
  function loadVoices() { if (synth) voices = synth.getVoices(); }
  loadVoices();
  if (synth && 'onvoiceschanged' in synth) synth.onvoiceschanged = loadVoices;

  function pickVoice(lang) {
    const pre = lang.slice(0, 2);
    const list = voices.filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(pre));
    return list.find(v => /Kyoko|O-ren|Hattori|Yuna|Sora|Google/i.test(v.name)) || list[0] || null;
  }

  // 아이폰은 첫 음성을 터치 안에서 실행해야 해서 미리 깨워둠
  function unlockSpeech() {
    if (!synth) return;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
    } catch (e) {}
  }

  let speakId = 0;
  let talkTimer = null;

  function speak(text, lang, role) {
    if (!synth) { toast('이 브라우저는 음성 재생을 지원하지 않아요'); return; }
    const id = ++speakId;
    synth.cancel();
    clearTalking();
    setTalking(role, true);

    // onend가 안 오는 경우 대비
    const est = (text.length * (lang.startsWith('ja') ? 150 : 130)) / settings.rate + 1200;
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => { if (id === speakId) setTalking(role, false); }, est);

    setTimeout(() => {
      if (id !== speakId) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = settings.rate;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      const end = () => { if (id === speakId) { clearTimeout(talkTimer); setTalking(role, false); } };
      u.onend = end;
      u.onerror = end;
      synth.speak(u);
    }, 80);
  }

  function stopSpeech() {
    speakId++;
    if (synth) synth.cancel();
    clearTimeout(talkTimer);
    clearTalking();
  }

  // ---------- 음성 인식 ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let srBroken = !SR;
  let rec = null;

  // ---------- 화상 미팅 상태 ----------
  let session = null;
  let camStream = null;
  let clockTimer = null;

  const roleOf = line => (line.s === 'jp' ? 'tanaka' : 'kim');
  const srcText = l => (l.s === 'jp' ? l.ja : l.ko);
  const ansText = l => (l.s === 'jp' ? l.ko : l.ja);
  const srcLang = l => (l.s === 'jp' ? 'ja-JP' : 'ko-KR');
  const ansLang = l => (l.s === 'jp' ? 'ko-KR' : 'ja-JP');
  const DIR = { jp: '🇯🇵 일본어 → 🇰🇷 한국어로 통역', kr: '🇰🇷 한국어 → 🇯🇵 일본어로 통역' };

  function tileEl(role) { return app.querySelector(`.tile[data-role="${role}"]`); }

  function setTalking(role, on) {
    const t = role && tileEl(role);
    if (t) t.classList.toggle('talking', on);
  }
  function clearTalking() {
    app.querySelectorAll('.tile.talking').forEach(t => t.classList.remove('talking'));
  }

  // ---------- 홈 (아래 탭) ----------
  let tab = store.get('ty_tab', 'talk');
  const TAB_ICON = {
    talk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/></svg>',
    voca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/></svg>'
  };

  function tabBar() {
    return `
      <nav class="tabbar">
        <button data-tab="talk" class="${tab === 'talk' ? 'on' : ''}">${TAB_ICON.talk}<span>통역 연습</span></button>
        <button data-tab="voca" class="${tab === 'voca' ? 'on' : ''}">${TAB_ICON.voca}<span>단어</span></button>
      </nav>`;
  }
  function bindTabBar() {
    app.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
      if (tab === b.dataset.tab) return;
      tab = b.dataset.tab;
      store.set('ty_tab', tab);
      renderHome();
    }));
  }

  function renderHome() {
    leaveCleanup();
    vSession = null;
    document.body.classList.remove('dark');
    if (tab === 'voca') renderVocaHome();
    else renderTalkHome();
    window.scrollTo(0, 0);
  }

  function renderTalkHome() {
    const item = sc => {
      const isDone = doneList.includes(sc.id);
      const meta = isDone ? '✓ 완료' : sc.lines.length + (sc.full ? '턴' : '문장');
      return `
        <button class="item" data-sc="${sc.id}">
          <div class="em">${sc.emoji}</div>
          <div class="body">
            <div class="tt">${esc(sc.title)}</div>
            <div class="ds">${esc(sc.desc)}</div>
          </div>
          <div class="meta ${isDone ? 'done' : ''}">${meta}</div>
        </button>`;
    };
    const fulls = SCENARIOS.filter(sc => sc.full).map(item).join('');
    const parts = SCENARIOS.filter(sc => !sc.full).map(item).join('');

    app.innerHTML = `
      <div class="home has-tab">
        <h1>통역 연습</h1>
        <p class="sub">팅벨 SOS 플러스 일본 바이어 화상 미팅</p>

        <div class="panel">
          <div class="row">
            <div class="label">자막</div>
            <div class="seg" data-set="mode">
              <button data-v="see" class="${settings.mode === 'see' ? 'on' : ''}">켜고 시작</button>
              <button data-v="listen" class="${settings.mode === 'listen' ? 'on' : ''}">끄고 시작 (듣기만)</button>
            </div>
          </div>
          <div class="row">
            <div class="label">말하는 속도</div>
            <div class="seg" data-set="rate">
              <button data-v="0.8" class="${settings.rate === 0.8 ? 'on' : ''}">천천히</button>
              <button data-v="1" class="${settings.rate === 1 ? 'on' : ''}">보통</button>
              <button data-v="1.15" class="${settings.rate === 1.15 ? 'on' : ''}">빠르게</button>
            </div>
          </div>
        </div>

        <div class="quick">
          <button class="qtile" data-quick="random">
            <div class="ic">🎲</div>
            <div class="tt">랜덤 연습</div>
            <div class="ds">전체에서 15문장</div>
          </button>
          <button class="qtile ${stars.length ? '' : 'disabled'}" data-quick="star">
            <div class="ic">⭐</div>
            <div class="tt">별표 문장</div>
            <div class="ds">${stars.length ? stars.length + '문장 모아둠' : '아직 없어요'}</div>
          </button>
        </div>

        <h2 class="section-title">실전 미팅</h2>
        <p class="sec-desc">처음부터 끝까지 이어지는 미팅이에요. 할 때마다 표현이 조금씩 달라져요.</p>
        <div class="list">${fulls}</div>

        <h2 class="section-title">상황별 연습</h2>
        <div class="list">${parts}</div>

        <div class="howto">
          일본어는 <b>한국어로</b>, 한국어는 <b>일본어로</b> 소리 내서 통역한 뒤 정답을 눌러 모범 통역과 비교해 보세요.
          카메라를 켜면 내 얼굴을 보면서 실전처럼 연습할 수 있어요.
        </div>
      </div>
      ${tabBar()}`;

    app.querySelectorAll('.seg').forEach(seg => {
      seg.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        const key = seg.dataset.set;
        settings[key] = key === 'rate' ? parseFloat(b.dataset.v) : b.dataset.v;
        saveSettings();
        seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        if (key === 'rate') speak('はじめまして', 'ja-JP', null);
      });
    });

    app.querySelectorAll('[data-sc]').forEach(b => b.addEventListener('click', () => {
      const sc = SCENARIOS.find(s => s.id === b.dataset.sc);
      startMeeting({ title: sc.title, lines: sc.lines, scId: sc.id });
    }));
    $('[data-quick="random"]').addEventListener('click', () => {
      startMeeting({ title: '랜덤 연습', lines: shuffle(ALL).slice(0, 15) });
    });
    $('[data-quick="star"]').addEventListener('click', () => {
      if (!stars.length) { toast('미팅 중에 ☆을 누르면 여기에 모여요'); return; }
      startMeeting({ title: '별표 문장', lines: shuffle(stars.map(byKey)) });
    });
    bindTabBar();
  }

  // ---------- 미팅 ----------
  function startMeeting(opts) {
    unlockSpeech();
    session = {
      title: opts.title,
      src: opts.lines,
      lines: opts.lines.map(resolveLine),
      scId: opts.scId || null,
      idx: 0,
      revealed: false,
      cc: settings.mode === 'see',
      mine: '',
      listening: false,
      startedAt: Date.now()
    };
    document.body.classList.add('dark');

    const tile = role => `
      <div class="tile" data-role="${role}">
        <div class="bg"></div>
        ${avatarSVG(role)}
        ${role === 'me' ? '<video playsinline muted autoplay></video>' : ''}
        <div class="nm">
          <span class="mic">${ICON.micOff}</span>
          <span class="bars"><i></i><i></i><i></i></span>
          <span>${esc(PEOPLE[role].name)}</span>
        </div>
      </div>`;

    app.innerHTML = `
      <div class="mtg">
        <div class="mtop">
          <div class="info">
            <div class="ttl"><span class="lock">●</span><span>${esc(session.title)}</span></div>
            <div class="sub2" id="mCount"></div>
          </div>
          <div class="clock"><i></i><span id="mClock">00:00</span></div>
          <button class="leave" id="mLeave">나가기</button>
        </div>
        <div class="grid">${tile('tanaka')}${tile('kim')}${tile('me')}</div>
        <div class="cap" id="mCap"></div>
        <div class="mbar" id="mBar"></div>
        <div class="joining" id="mJoin"><div class="spin"></div><div>미팅에 참가하는 중…</div></div>
      </div>`;

    $('#mLeave').addEventListener('click', renderHome);

    if (camStream) attachCam();

    clearInterval(clockTimer);
    clockTimer = setInterval(updateClock, 1000);
    updateClock();

    layoutTiles();
    renderCap();
    renderBar();

    setTimeout(() => {
      const j = $('#mJoin');
      if (j) j.classList.add('hide');
      playLine();
    }, 1100);
  }

  function updateClock() {
    const el = document.getElementById('mClock');
    if (!el || !session) return;
    const sec = Math.floor((Date.now() - session.startedAt) / 1000);
    el.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }

  // 지금 말하는 사람을 크게
  function layoutTiles() {
    const line = session.lines[session.idx];
    const speaker = roleOf(line);
    ['tanaka', 'kim', 'me'].forEach(role => {
      const t = tileEl(role);
      if (!t) return;
      const isStage = role === speaker;
      t.classList.toggle('stage', isStage);
      t.style.order = isStage ? 0 : (role === 'me' ? 2 : 1);
    });
    const c = document.getElementById('mCount');
    if (c) c.textContent = `${session.idx + 1} / ${session.lines.length} 문장`;
  }

  function playLine() {
    if (!session) return;
    const line = session.lines[session.idx];
    speak(srcText(line), srcLang(line), roleOf(line));
  }

  function renderCap() {
    const s = session;
    const line = s.lines[s.idx];
    const starred = stars.includes(line.key);
    const speakerName = PEOPLE[roleOf(line)].name;

    const sub = (s.cc || s.revealed)
      ? `<div class="line" lang="${line.s === 'jp' ? 'ja' : 'ko'}">${esc(srcText(line))}</div>`
      : `<div class="off">자막이 꺼져 있어요. 잘 듣고 통역해 보세요</div>`;

    const mine = (s.mine || s.listening) ? `
      <div class="bx mine">
        <div class="lb">내 통역</div>
        <div class="tx ${s.mine ? '' : 'empty'}" id="mMine" lang="${line.s === 'jp' ? 'ko' : 'ja'}">${s.mine ? esc(s.mine) : '듣고 있어요…'}</div>
      </div>` : '';

    const input = (srBroken && !s.revealed)
      ? `<input class="inp" id="mInput" placeholder="내 통역 적어보기 (선택)" value="${esc(s.mine)}" autocomplete="off">`
      : '';

    const model = s.revealed ? `
      <div class="bx model">
        <div class="lb">모범 통역 <button class="mini" id="mPlayAns">🔊 다시 듣기</button></div>
        <div class="tx" lang="${line.s === 'jp' ? 'ko' : 'ja'}">${esc(ansText(line))}</div>
      </div>` : '';

    const cap = $('#mCap');
    cap.innerHTML = `
      <div class="head">
        <span class="chip">${DIR[line.s]}</span>
        <button class="star ${starred ? 'on' : ''}" id="mStar" aria-label="별표">${starred ? '★' : '☆'}</button>
      </div>
      <div class="who2">${esc(speakerName)}</div>
      ${sub}
      ${(!srBroken || s.revealed) ? mine : ''}
      ${input}
      ${model}`;

    $('#mStar').addEventListener('click', () => {
      const i = stars.indexOf(line.key);
      if (i >= 0) { stars.splice(i, 1); toast('별표를 뺐어요'); }
      else { stars.push(line.key); toast('별표 문장에 담았어요'); }
      saveStars();
      renderCap();
    });
    const pa = $('#mPlayAns');
    if (pa) pa.addEventListener('click', () => speak(ansText(line), ansLang(line), 'me'));
    const inp = $('#mInput');
    if (inp) inp.addEventListener('input', e => { s.mine = e.target.value; });

    cap.scrollTop = cap.scrollHeight;
  }

  function renderBar() {
    const s = session;
    const btn = (id, icon, label, cls = '') => `<button class="mbtn ${cls}" data-b="${id}">${icon}<span>${label}</span></button>`;

    let micBtn;
    if (s.revealed) micBtn = btn('mic', ICON.mic, '통역하기', 'off');
    else if (srBroken) micBtn = btn('type', ICON.keyboard, '적기');
    else if (s.listening) micBtn = btn('mic', ICON.stop, '멈추기', 'red');
    else micBtn = btn('mic', ICON.mic, '통역하기');

    const last = s.idx === s.lines.length - 1;
    const goBtn = s.revealed
      ? `<button class="mbtn go" data-b="next"><span class="pill">${ICON.next}</span><span>${last ? '미팅 종료' : '다음'}</span></button>`
      : `<button class="mbtn go" data-b="reveal"><span class="pill">${ICON.bulb}</span><span>정답 보기</span></button>`;

    $('#mBar').innerHTML =
      micBtn +
      btn('replay', ICON.replay, '다시 듣기') +
      btn('cc', ICON.cc, s.cc ? '자막 끄기' : '자막 켜기', s.cc ? '' : 'off') +
      btn('cam', camStream ? ICON.video : ICON.videoOff, camStream ? '비디오 끄기' : '비디오 켜기', camStream ? '' : 'off') +
      goBtn;

    $('#mBar').querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => onBar(b.dataset.b)));
  }

  function onBar(act) {
    const s = session;
    if (!s) return;
    const line = s.lines[s.idx];
    switch (act) {
      case 'mic':
        if (s.revealed) { toast('다음 문장에서 다시 통역해 보세요'); break; }
        if (s.listening) stopRec(); else startRec();
        break;
      case 'type': {
        const inp = $('#mInput');
        if (inp) inp.focus();
        break;
      }
      case 'replay':
        playLine();
        break;
      case 'cc':
        s.cc = !s.cc;
        renderCap();
        renderBar();
        break;
      case 'cam':
        toggleCam();
        break;
      case 'reveal':
        stopRec();
        s.listening = false;
        setListening(false);
        s.revealed = true;
        renderCap();
        renderBar();
        // 내 타일이 모범 통역을 말해줌
        speak(ansText(line), ansLang(line), 'me');
        break;
      case 'next':
        if (s.idx < s.lines.length - 1) {
          s.idx++;
          s.revealed = false;
          s.mine = '';
          s.cc = settings.mode === 'see';
          stopSpeech();
          layoutTiles();
          renderCap();
          renderBar();
          setTimeout(playLine, 350);
        } else {
          finish();
        }
        break;
    }
  }

  // ---------- 음성 인식 ----------
  function setListening(on) {
    const t = tileEl('me');
    if (t) t.classList.toggle('listening', on);
  }

  let pulseTimer;
  function pulseMe() {
    setTalking('me', true);
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => setTalking('me', false), 500);
  }

  function stopRec() {
    if (rec) { try { rec.stop(); } catch (e) {} }
  }

  function startRec() {
    const s = session;
    const line = s.lines[s.idx];
    stopSpeech();

    try {
      rec = new SR();
    } catch (e) {
      srBroken = true;
      toast('음성 인식을 쓸 수 없어서 입력칸으로 바꿨어요');
      renderCap(); renderBar();
      return;
    }
    rec.lang = ansLang(line);
    rec.interimResults = true;
    rec.continuous = true;

    let finalText = '';
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      s.mine = (finalText + interim).trim();
      const tx = document.getElementById('mMine');
      if (tx) { tx.textContent = s.mine || '듣고 있어요…'; tx.classList.toggle('empty', !s.mine); }
      pulseMe();
    };
    rec.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        srBroken = true;
        toast('마이크 권한이 없어서 입력칸으로 바꿨어요. 키보드의 마이크로 말해도 돼요');
      } else if (e.error === 'no-speech') {
        toast('목소리가 안 들렸어요. 다시 눌러서 말해보세요');
      }
    };
    rec.onend = () => {
      rec = null;
      setListening(false);
      setTalking('me', false);
      if (session === s && s.listening) {
        s.listening = false;
        renderCap(); renderBar();
      }
    };

    try {
      rec.start();
      s.listening = true;
      s.mine = '';
      setListening(true);
      renderCap(); renderBar();
    } catch (e) {
      toast('음성 인식을 시작하지 못했어요');
    }
  }

  // ---------- 카메라 ----------
  function attachCam() {
    const t = tileEl('me');
    if (!t || !camStream) return;
    const v = t.querySelector('video');
    v.srcObject = camStream;
    v.play().catch(() => {});
    t.classList.add('cam');
  }

  async function toggleCam() {
    const t = tileEl('me');
    if (camStream) {
      camStream.getTracks().forEach(tr => tr.stop());
      camStream = null;
      if (t) { t.classList.remove('cam'); t.querySelector('video').srcObject = null; }
      renderBar();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('이 브라우저에서는 카메라를 쓸 수 없어요');
      return;
    }
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      attachCam();
      renderBar();
    } catch (e) {
      toast('카메라 권한이 없어요. 설정에서 허용해 주세요');
    }
  }

  // ---------- 종료 ----------
  function leaveCleanup() {
    stopRec();
    stopSpeech();
    clearInterval(clockTimer);
    if (camStream) { camStream.getTracks().forEach(tr => tr.stop()); camStream = null; }
    session = null;
  }

  function finish() {
    const s = session;
    if (s.scId && !doneList.includes(s.scId)) { doneList.push(s.scId); saveDone(); }
    const sec = Math.floor((Date.now() - s.startedAt) / 1000);
    const time = `${Math.floor(sec / 60)}분 ${sec % 60}초`;
    const count = s.lines.length;
    const keep = { title: s.title, lines: s.src, scId: s.scId };
    leaveCleanup();

    app.innerHTML = `
      <div class="done dark">
        <div class="center">
          <div class="big">🤝</div>
          <h2>미팅이 끝났어요</h2>
          <p>${esc(keep.title)}</p>
          <div class="stats">
            <div class="stat"><b>${count}</b><span>통역한 문장</span></div>
            <div class="stat"><b>${time}</b><span>미팅 시간</span></div>
          </div>
        </div>
        <div class="btns">
          <button class="btn primary" id="again">한 번 더 하기</button>
          <button class="btn gray" id="home">처음으로</button>
        </div>
      </div>`;
    $('#again').addEventListener('click', () => {
      startMeeting({ title: keep.title, lines: keep.scId ? keep.lines : shuffle(keep.lines), scId: keep.scId });
    });
    $('#home').addEventListener('click', renderHome);
  }

  // ---------- 단어 ----------
  const WORDS = [];
  const CAT = {};
  VOCAB_CATS.forEach(c => {
    CAT[c.id] = c;
    c.words = [];
    c.list.trim().split('\n').forEach(line => {
      const [w, r, m] = line.split('|').map(x => (x || '').trim());
      if (!w || !m) return;
      const item = { w, r, m, cat: c.id };
      WORDS.push(item);
      c.words.push(item);
    });
  });

  let vstate = store.get('ty_vocab', {});
  const vmeta = Object.assign({ streak: 0, last: -9, day: -9, newToday: 0 }, store.get('ty_vmeta', {}));
  const saveV = () => { store.set('ty_vocab', vstate); store.set('ty_vmeta', vmeta); };

  // 상자 번호별 다음 복습까지 날짜 (간격 반복)
  const INTERVAL = [0, 1, 2, 4, 7, 15, 30, 60];
  const MASTER = 4;
  const today = () => {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  };
  const statusOf = w => {
    const st = vstate[w.w];
    if (!st) return 'new';
    return st.b >= MASTER ? 'done' : 'learn';
  };
  const dueWords = cat => WORDS.filter(w => {
    const st = vstate[w.w];
    return st && st.d <= today() && (!cat || w.cat === cat);
  });
  const newWords = cat => WORDS.filter(w => !vstate[w.w] && (!cat || w.cat === cat));
  const learnedToday = () => (vmeta.day === today() ? vmeta.newToday : 0);
  const sayWord = w => speak(w.r || w.w, 'ja-JP', null);
  const readingOf = w => (w.r && w.r !== w.w ? w.r : '');

  const ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="#4e5968" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ICON_SOUND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h4l5 4v-13l-5 4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

  function renderVocaHome() {
    const due = dueWords().length;
    const left = newWords().length;
    const nNew = Math.min(Math.max(0, settings.daily - learnedToday()), left);
    const done = WORDS.filter(w => statusOf(w) === 'done').length;
    const learn = WORDS.filter(w => statusOf(w) === 'learn').length;
    const total = WORDS.length;
    const t = today();
    const streak = (vmeta.last === t || vmeta.last === t - 1) ? vmeta.streak : 0;
    const goalDone = vmeta.last === t && !due && !nNew;

    let title, btn;
    if (due || nNew) { title = '오늘의 학습'; btn = '학습 시작'; }
    else if (left) { title = goalDone ? '오늘 목표 달성! 🎉' : '오늘 할 학습을 다 했어요'; btn = `새 단어 ${Math.min(settings.daily, left)}개 더 배우기`; }
    else { title = '모든 단어를 배웠어요 👏'; btn = ''; }

    const cats = VOCAB_CATS.map(c => {
      const n = c.words.length;
      const d = c.words.filter(w => statusOf(w) === 'done').length;
      const l = c.words.filter(w => statusOf(w) === 'learn').length;
      return `
        <button class="item" data-cat="${c.id}">
          <div class="em">${c.emoji}</div>
          <div class="body">
            <div class="tt">${esc(c.title)}</div>
            <div class="mbar2"><i class="d" style="width:${d / n * 100}%"></i><i class="l" style="width:${l / n * 100}%"></i></div>
          </div>
          <div class="meta">${d} / ${n}</div>
        </button>`;
    }).join('');

    app.innerHTML = `
      <div class="home has-tab">
        <h1>단어</h1>
        <p class="sub">무역, 계약 용어 ${total}개</p>

        <div class="today">
          <div class="tc-top">
            <span class="streak ${streak ? 'on' : ''}">🔥 ${streak}일 연속</span>
            ${vmeta.last === t ? '<span class="okc">오늘 학습 ✓</span>' : ''}
          </div>
          <div class="tc-title">${title}</div>
          <div class="tc-nums">
            <div><b>${nNew}</b><span>새 단어</span></div>
            <div><b>${due}</b><span>복습할 단어</span></div>
          </div>
          ${btn ? `<button class="btn primary" id="vStart">${btn}</button>` : ''}
        </div>

        <div class="panel">
          <div class="label">하루에 배울 새 단어</div>
          <div class="seg" id="vDaily">
            ${[10, 20, 30].map(n => `<button data-v="${n}" class="${settings.daily === n ? 'on' : ''}">${n}개</button>`).join('')}
          </div>
        </div>

        <div class="vstat">
          <div class="mbar2 big"><i class="d" style="width:${done / total * 100}%"></i><i class="l" style="width:${learn / total * 100}%"></i></div>
          <div class="legend">
            <span><i class="dot d"></i>외운 단어 <b>${done}</b></span>
            <span><i class="dot l"></i>학습 중 <b>${learn}</b></span>
            <span><i class="dot n"></i>안 본 단어 <b>${total - done - learn}</b></span>
          </div>
        </div>

        <h2 class="section-title">분야별 단어장</h2>
        <div class="list">
          <button class="item" data-cat="">
            <div class="em">📚</div>
            <div class="body"><div class="tt">전체 단어장</div><div class="ds">검색하고 발음 들어보기</div></div>
            <div class="meta">${total}</div>
          </button>
          ${cats}
        </div>
      </div>
      ${tabBar()}`;

    const sb = $('#vStart');
    if (sb) sb.addEventListener('click', () => startVoca({ extra: !(due || nNew) }));
    $('#vDaily').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      settings.daily = parseInt(b.dataset.v, 10);
      saveSettings();
      renderVocaHome();
    });
    app.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => renderWordList(b.dataset.cat || null)));
    bindTabBar();
  }

  // ----- 단어장 목록 -----
  function renderWordList(catId, query) {
    const c = catId ? CAT[catId] : null;
    const base = c ? c.words : WORDS;
    const q = (query || '').trim();
    const rows = (q ? base.filter(w => w.w.includes(q) || w.r.includes(q) || w.m.includes(q)) : base);
    const due = c ? dueWords(catId).length : 0;
    const nNew = c ? newWords(catId).length : 0;

    app.innerHTML = `
      <div class="wl">
        <div class="wl-top">
          <button class="back" id="wlBack" aria-label="뒤로">${ICON_BACK}</button>
          <div class="t">${c ? c.emoji + ' ' + esc(c.title) : '📚 전체 단어장'}</div>
        </div>
        <div class="wl-head">
          <input class="search" id="wlSearch" placeholder="일본어, 읽는 법, 뜻으로 검색" value="${esc(q)}" autocomplete="off">
          ${c ? `<button class="btn primary" id="wlStudy" ${due || nNew ? '' : 'disabled'}>${due || nNew ? `이 분야 학습하기 (새 단어 ${Math.min(settings.daily, nNew)}, 복습 ${due})` : '이 분야는 오늘 할 게 없어요'}</button>` : ''}
        </div>
        <div class="wl-list">
          ${rows.length ? rows.map(w => `
            <button class="wrow" data-w="${esc(w.w)}">
              <i class="dot ${statusOf(w) === 'done' ? 'd' : statusOf(w) === 'learn' ? 'l' : 'n'}"></i>
              <div class="wj">
                <div class="ww" lang="ja">${esc(w.w)}</div>
                ${readingOf(w) ? `<div class="wr" lang="ja">${esc(w.r)}</div>` : ''}
              </div>
              <div class="wm">${esc(w.m)}</div>
            </button>`).join('') : '<div class="empty-note">찾는 단어가 없어요</div>'}
        </div>
      </div>`;

    $('#wlBack').addEventListener('click', renderHome);
    const s = $('#wlSearch');
    let timer;
    s.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        renderWordList(catId, s.value);
        const s2 = $('#wlSearch');
        s2.focus();
        s2.setSelectionRange(s2.value.length, s2.value.length);
      }, 250);
    });
    const st = $('#wlStudy');
    if (st) st.addEventListener('click', () => startVoca({ cat: catId }));
    app.querySelectorAll('.wrow').forEach(b => b.addEventListener('click', () => {
      const w = WORDS.find(x => x.w === b.dataset.w);
      if (w) sayWord(w);
    }));
    if (!query) window.scrollTo(0, 0);
  }

  // ----- 학습 세션 -----
  let vSession = null;

  function startVoca(opts) {
    unlockSpeech();
    const cat = opts.cat || null;
    const reviews = shuffle(dueWords(cat)).slice(0, 60);
    const want = (opts.extra || cat) ? settings.daily : Math.max(0, settings.daily - learnedToday());
    const news = newWords(cat).slice(0, want);
    if (!reviews.length && !news.length) {
      toast('지금 학습할 단어가 없어요');
      return;
    }

    // 새 단어 5개 보고 바로 5개 퀴즈, 사이사이 복습
    const queue = [];
    const rv = reviews.slice();
    for (let i = 0; i < news.length; i += 5) {
      const g = news.slice(i, i + 5);
      g.forEach(w => queue.push({ t: 'intro', w }));
      shuffle(g).forEach(w => queue.push({ t: 'quiz', w }));
      rv.splice(0, 4).forEach(w => queue.push({ t: 'quiz', w }));
    }
    rv.forEach(w => queue.push({ t: 'quiz', w }));

    vSession = {
      queue,
      pos: 0,
      isNew: new Set(news.map(w => w.w)),
      failed: new Set(),
      correct: 0,
      answered: 0,
      newCount: news.length,
      revCount: reviews.length,
      knew: 0,
      locked: false
    };
    renderVItem();
  }

  function makeQuiz(w) {
    const types = ['ja2ko', 'ja2ko', 'ko2ja', 'listen'];
    const type = types[Math.floor(Math.random() * types.length)];
    let pool = CAT[w.cat].words.filter(x => x !== w && x.m !== w.m);
    if (pool.length < 3) pool = WORDS.filter(x => x !== w && x.m !== w.m);
    const opts = shuffle([w].concat(shuffle(pool).slice(0, 3)));
    return { type, opts };
  }

  function commitWord(w) {
    const v = vSession;
    const t = today();
    const st = vstate[w.w];
    if (v.failed.has(w.w) || !st) {
      vstate[w.w] = { b: 1, d: t + INTERVAL[1] };
    } else {
      const b = Math.min(st.b + 1, INTERVAL.length - 1);
      vstate[w.w] = { b, d: t + INTERVAL[b] };
    }
    if (v.isNew.has(w.w)) {
      if (vmeta.day !== t) { vmeta.day = t; vmeta.newToday = 0; }
      vmeta.newToday++;
      v.isNew.delete(w.w);
    }
    saveV();
  }

  function vTop(v) {
    const pct = (v.pos / v.queue.length) * 100;
    return `
      <div class="vtop">
        <button class="back" id="vBack" aria-label="그만하기">${ICON_X}</button>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="vcount">${v.pos + 1}/${v.queue.length}</div>
      </div>`;
  }

  function renderVItem() {
    const v = vSession;
    if (!v) return;
    if (v.pos >= v.queue.length) { finishVoca(); return; }
    v.locked = false;
    const it = v.queue[v.pos];
    const w = it.w;
    const c = CAT[w.cat];

    if (it.t === 'intro') {
      app.innerHTML = `
        <div class="vs">
          ${vTop(v)}
          <div class="vbody">
            <div class="vlabel new">새 단어</div>
            <div class="vcard">
              <div class="vr" lang="ja">${esc(readingOf(w))}</div>
              <div class="vw" lang="ja">${esc(w.w)}</div>
              <button class="vsound" id="vSay">${ICON_SOUND}</button>
              <div class="vline"></div>
              <div class="vm">${esc(w.m)}</div>
              <div class="vcat">${c.emoji} ${esc(c.title)}</div>
            </div>
          </div>
          <div class="vdock">
            <div class="btns">
              <button class="btn gray" id="vKnow">이미 알아요</button>
              <button class="btn primary" id="vNext">외울게요</button>
            </div>
          </div>
        </div>`;
      $('#vSay').addEventListener('click', () => sayWord(w));
      $('#vNext').addEventListener('click', () => { v.pos++; renderVItem(); });
      $('#vKnow').addEventListener('click', () => {
        const t = today();
        vstate[w.w] = { b: MASTER, d: t + INTERVAL[MASTER] };
        if (vmeta.day !== t) { vmeta.day = t; vmeta.newToday = 0; }
        vmeta.newToday++;
        v.isNew.delete(w.w);
        v.knew++;
        saveV();
        // 이 단어 퀴즈는 빼기
        v.queue = v.queue.filter((x, i) => i <= v.pos || x.w !== w);
        v.pos++;
        renderVItem();
      });
      $('#vBack').addEventListener('click', quitVoca);
      sayWord(w);
      return;
    }

    if (!it.q) it.q = makeQuiz(w);
    const q = it.q;
    let label, prompt;
    if (q.type === 'ja2ko') {
      label = '뜻을 골라주세요';
      prompt = `<div class="vw" lang="ja">${esc(w.w)}</div><div class="vr after" lang="ja">${esc(readingOf(w))}</div>`;
    } else if (q.type === 'ko2ja') {
      label = '일본어를 골라주세요';
      prompt = `<div class="vm big">${esc(w.m)}</div>`;
    } else {
      label = '듣고 뜻을 골라주세요';
      prompt = `<button class="vsound huge" id="vSay">${ICON_SOUND}</button><div class="vw after" lang="ja">${esc(w.w)}</div><div class="vr after" lang="ja">${esc(readingOf(w))}</div>`;
    }

    const optHtml = q.opts.map((o, i) => q.type === 'ko2ja'
      ? `<button class="vopt" data-i="${i}"><span lang="ja">${esc(o.w)}</span><small class="after" lang="ja">${esc(readingOf(o))}</small></button>`
      : `<button class="vopt" data-i="${i}">${esc(o.m)}</button>`).join('');

    app.innerHTML = `
      <div class="vs">
        ${vTop(v)}
        <div class="vbody">
          <div class="vlabel">${label}</div>
          <div class="vprompt">${prompt}</div>
          <div class="vopts">${optHtml}</div>
        </div>
        <div class="vdock" id="vDock"></div>
      </div>`;

    $('#vBack').addEventListener('click', quitVoca);
    const say = $('#vSay');
    if (say) say.addEventListener('click', () => sayWord(w));
    if (q.type === 'listen') sayWord(w);
    app.querySelectorAll('.vopt').forEach(b => b.addEventListener('click', () => answer(parseInt(b.dataset.i, 10))));
  }

  function answer(i) {
    const v = vSession;
    if (!v || v.locked) return;
    v.locked = true;
    const it = v.queue[v.pos];
    const w = it.w;
    const ok = it.q.opts[i] === w;
    v.answered++;

    app.querySelector('.vs').classList.add('answered');
    app.querySelectorAll('.vopt').forEach((b, j) => {
      const o = it.q.opts[j];
      if (o === w) b.classList.add('ok');
      else if (j === i) b.classList.add('ng');
      else b.classList.add('dim');
    });
    if (it.q.type !== 'ja2ko' || ok) sayWord(w);

    if (ok) {
      v.correct++;
      const more = v.queue.slice(v.pos + 1).some(x => x.w === w);
      if (!more) commitWord(w);
      setTimeout(() => { if (vSession === v) { v.pos++; renderVItem(); } }, 950);
    } else {
      v.failed.add(w.w);
      const at = Math.min(v.pos + 4, v.queue.length);
      v.queue.splice(at, 0, { t: 'quiz', w });
      const dock = $('#vDock');
      dock.innerHTML = `
        <div class="vwrong">
          <div class="vw-l">정답</div>
          <div class="vw-a"><span lang="ja">${esc(w.w)}</span> <small lang="ja">${esc(readingOf(w))}</small></div>
          <div class="vw-m">${esc(w.m)}</div>
        </div>
        <div class="btns"><button class="btn primary" id="vGo">다음</button></div>`;
      $('#vGo').addEventListener('click', () => { v.pos++; renderVItem(); });
      sayWord(w);
    }
  }

  function quitVoca() {
    vSession = null;
    stopSpeech();
    renderHome();
  }

  function finishVoca() {
    const v = vSession;
    const t = today();
    if (vmeta.last !== t) {
      vmeta.streak = vmeta.last === t - 1 ? vmeta.streak + 1 : 1;
      vmeta.last = t;
    }
    saveV();
    vSession = null;
    const rate = v.answered ? Math.round((v.correct / v.answered) * 100) : 100;

    app.innerHTML = `
      <div class="done">
        <div class="center">
          <div class="big">🎉</div>
          <h2>학습 완료!</h2>
          <p>🔥 ${vmeta.streak}일 연속 학습 중이에요</p>
          <div class="stats light">
            <div class="stat"><b>${v.newCount}</b><span>새 단어</span></div>
            <div class="stat"><b>${v.revCount}</b><span>복습</span></div>
            <div class="stat"><b>${rate}%</b><span>정답률</span></div>
          </div>
        </div>
        <div class="btns">
          <button class="btn primary" id="vHome">확인</button>
        </div>
      </div>`;
    $('#vHome').addEventListener('click', renderHome);
  }

  // ---------- 시작 ----------
  renderHome();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
