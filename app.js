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

  const settings = Object.assign({ mode: 'see', rate: 1 }, store.get('ty_settings', {}));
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

  // ---------- 홈 ----------
  function renderHome() {
    leaveCleanup();
    document.body.classList.remove('dark');

    const items = SCENARIOS.map(sc => {
      const isDone = doneList.includes(sc.id);
      return `
        <button class="item" data-sc="${sc.id}">
          <div class="em">${sc.emoji}</div>
          <div class="body">
            <div class="tt">${esc(sc.title)}</div>
            <div class="ds">${esc(sc.desc)}</div>
          </div>
          <div class="meta ${isDone ? 'done' : ''}">${isDone ? '✓ 완료' : sc.lines.length + '문장'}</div>
        </button>`;
    }).join('');

    app.innerHTML = `
      <div class="home">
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
          <button class="tile" data-quick="random">
            <div class="ic">🎲</div>
            <div class="tt">랜덤 연습</div>
            <div class="ds">전체에서 15문장</div>
          </button>
          <button class="tile ${stars.length ? '' : 'disabled'}" data-quick="star">
            <div class="ic">⭐</div>
            <div class="tt">별표 문장</div>
            <div class="ds">${stars.length ? stars.length + '문장 모아둠' : '아직 없어요'}</div>
          </button>
        </div>

        <h2 class="section-title">상황별 미팅</h2>
        <div class="list">${items}</div>

        <div class="howto">
          화상 미팅처럼 다나카 부장과 김민수 담당자가 번갈아 말해요.
          일본어는 <b>한국어로</b>, 한국어는 <b>일본어로</b> 소리 내서 통역한 뒤 정답을 눌러 모범 통역과 비교해 보세요.
          카메라를 켜면 내 얼굴을 보면서 실전처럼 연습할 수 있어요.
        </div>
      </div>`;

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

    window.scrollTo(0, 0);
  }

  // ---------- 미팅 ----------
  function startMeeting(opts) {
    unlockSpeech();
    session = {
      title: opts.title,
      lines: opts.lines,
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
    const keep = { title: s.title, lines: s.lines, scId: s.scId };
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

  // ---------- 시작 ----------
  renderHome();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
