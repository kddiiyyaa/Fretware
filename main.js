// ============================================================
// BUILD THE RIFF — game logic
// ============================================================

// ── 1. BLOCK DEFINITIONS ────────────────────────────────────
const GENRE_SOUNDS = {
  metal: new Audio('sounds/metal.mp3'),
  blues: new Audio('sounds/blues.mp3'),
  rock:  new Audio('sounds/rock.mp3'),
  jazz:  new Audio('sounds/jazz.mp3'),
  indie: new Audio('sounds/indie.mp3'),
};

function stopAllSounds() {
  Object.values(GENRE_SOUNDS).forEach(a => {
    a.pause();
    a.currentTime = 0;
  });
}

const BLOCKS = [
  { id:'distortion',  icon:'', name:'Distortion',    desc:'Clipped, overdriven signal',  color:'#C4431A' },
  { id:'clean',       icon:'', name:'Clean Tone',    desc:'Pure, unaffected guitar',      color:'#1A5C8A' },
  { id:'fastpick',    icon:'', name:'Fast Picking',  desc:'Rapid alternate picking',      color:'#7A1A1A' },
  { id:'slowbend',    icon:'', name:'Slow Bend',     desc:'String pushed for vibrato',    color:'#1A4A6E' },
  { id:'lowtuning',   icon:'', name:'Low Tuning',    desc:'Down-tuned, heavy strings',    color:'#2A1505' },
  { id:'reverb',      icon:'', name:'Reverb',        desc:'Ambient room echo effect',     color:'#2E6B2A' },
  { id:'arpeggio',    icon:'', name:'Arpeggio',      desc:'Notes of chord played one by one', color:'#5A2D82' },
  { id:'palmmute',    icon:'', name:'Palm Mute',     desc:'Muted percussive chug',        color:'#8B3A0A' },
  { id:'jazzchomp',   icon:'', name:'Jazz Voicing',  desc:'Extended 7th/9th chords',      color:'#4A2060' },
  { id:'jangle',      icon:'', name:'Jangle',        desc:'Bright chiming clean chords',  color:'#3A6B2A' },
];

// ── 2. GENRE RECIPES ────────────────────────────────────────
// Each genre needs exactly these 3 blocks (in any order)
const RECIPES = [
  {
    genre:   'Blues',
    era:     '1900s — 1960s · Mississippi Delta',
    needs:   ['clean', 'slowbend', 'reverb'],
    color:   '#1A5C8A',
    bgPattern: 'radial-gradient(circle at 20% 50%, rgba(26,92,138,0.3) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(74,159,212,0.2) 0%, transparent 50%)',
    explain: `You built the <strong>Blues</strong> — the root of almost everything. A clean tone lets the string's natural voice sing. A slow bend is the emotional cry that defines the genre. Reverb adds the space of a small juke joint at night.`,
    facts:   [
      'Clean tone = the guitar sings, not screams',
      'Slow bend = string pushed sideways, pitch rises — emotional, vocal',
      'Reverb = the acoustic space of a smoky Delta bar',
    ],
    page:    'blues'
  },
  {
    genre:   'Jazz',
    era:     '1920s — 1970s · New Orleans to New York',
    needs:   ['jazzchomp', 'clean', 'arpeggio'],
    color:   '#5A2D82',
    bgPattern: 'radial-gradient(circle at 70% 30%, rgba(90,45,130,0.25) 0%, transparent 55%)',
    explain: `You built <strong>Jazz</strong> — the most harmonically complex genre in the guitar world. Jazz voicings use notes that other genres avoid: 7ths, 9ths, 13ths. Clean tone keeps every note audible. Arpeggios let the guitarist walk through chord changes melodically.`,
    facts:   [
      'Jazz voicing = chords with 4, 5, 6 notes stacked',
      'Clean tone = clarity — every note in the chord must be heard',
      'Arpeggio = playing chord notes individually, like a conversation',
    ],
    page:    'jazz'
  },
  {
    genre:   'Rock',
    era:     '1950s — 1990s · USA & United Kingdom',
    needs:   ['distortion', 'fastpick', 'slowbend'],
    color:   '#E8572A',
    bgPattern: 'radial-gradient(circle at 50% 60%, rgba(232,87,42,0.2) 0%, transparent 55%)',
    explain: `You built <strong>Rock</strong> — the electric guitar's greatest moment. Distortion gave it teeth. Fast picking drove the rhythm forward. Slow bends brought the Blues inheritance into every guitar solo. Chuck Berry started it. Hendrix exploded it.`,
    facts:   [
      'Distortion = amp overdriven until the signal clips and growls',
      'Fast picking = the engine of rock rhythm guitar',
      'Slow bend = blues DNA kept alive inside every rock solo',
    ],
    page:    'rock'
  },
  {
    genre:   'Metal',
    era:     '1970s — Present · UK & USA',
    needs:   ['distortion', 'palmmute', 'lowtuning'],
    color:   '#444444',
    bgPattern: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 2px, transparent 2px, transparent 20px)',
    explain: `You built <strong>Metal</strong> — Rock pushed to its heaviest extreme. Down-tuning drops the guitar's pitch to a crushing register. Palm muting creates the tight mechanical chug. Distortion at maximum gain makes the amp walls vibrate. Black Sabbath invented this recipe in 1970.`,
    facts:   [
      'Low tuning = strings detuned below standard — heavier, darker',
      'Palm mute = side of picking hand rests on strings near bridge',
      'Distortion = maximum gain, square wave clipping — the wall of sound',
    ],
    page:    'metal'
  },
  {
    genre:   'Indie',
    era:     '1980s — Present · UK & US Independent Scenes',
    needs:   ['jangle', 'reverb', 'arpeggio'],
    color:   '#2E6B2A',
    bgPattern: 'radial-gradient(circle at 30% 70%, rgba(46,107,42,0.15) 0%, transparent 55%)',
    explain: `You built <strong>Indie</strong> — the guitar as atmosphere. Jangle is the bright, chiming clean tone of The Smiths and R.E.M. Reverb turns a small room into a cathedral. Arpeggios let single notes breathe instead of strumming everything at once. Restraint is the technique.`,
    facts:   [
      'Jangle = bright, clean chords with natural high-end shimmer',
      'Reverb = space and depth — the sound of a large empty room',
      'Arpeggio = one note at a time, texture over power',
    ],
    page:    'indie'
  },
];

// ── 3. STATE ────────────────────────────────────────────────
let slots       = [null, null, null]; // block ids in each slot
let selected    = null;               // currently selected block id
let discovered  = new Set();
let audioCtx    = null;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// ── 4. RENDER BLOCKS ────────────────────────────────────────
function renderBlocks() {
  const grid = document.getElementById('blocksGrid');
  grid.innerHTML = '';
  BLOCKS.forEach(b => {
    const inSlot = slots.includes(b.id);
    const div = document.createElement('div');
    div.className = 'block' + (inSlot ? ' used' : '') + (selected === b.id ? ' selected' : '');
    div.id = 'block-' + b.id;
    div.innerHTML = `
      <span class="block-icon">${b.icon}</span>
      <span class="block-name">${b.name}</span>
      <span class="block-desc">${b.desc}</span>
    `;
    div.addEventListener('click', () => selectBlock(b.id));
    grid.appendChild(div);
  });
}

// ── 5. SELECT A BLOCK ───────────────────────────────────────
function selectBlock(id) {
  if (slots.includes(id)) return; // already used
  if (selected === id) {
    selected = null;
    renderBlocks();
    return;
  }
  selected = id;
  renderBlocks();
  // Auto-place into first empty slot
  const emptySlot = slots.indexOf(null);
  if (emptySlot !== -1) placeInSlot(emptySlot, id);
}

// ── 6. PLACE IN SLOT ────────────────────────────────────────
function placeInSlot(slotIdx, blockId) {
  slots[slotIdx] = blockId;
  selected = null;
  updateSlotUI(slotIdx, blockId);
  renderBlocks();
  updatePlayBtn();
  // GSAP bounce
  gsap.fromTo(`#slot-${slotIdx}`,
    { scale:0.9, y:6 },
    { scale:1, y:0, duration:0.35, ease:'back.out(2)' }
  );
}

function updateSlotUI(idx, blockId) {
  const slot = document.getElementById('slot-' + idx);
  const block = BLOCKS.find(b => b.id === blockId);
  slot.classList.add('filled');
  slot.querySelector('.slot-icon').textContent  = block ? block.icon : '';
  slot.querySelector('.slot-label').textContent = block ? block.name : '';
}

// ── 7. REMOVE FROM SLOT ─────────────────────────────────────
function removeSlot(e, idx) {
  e.stopPropagation();
  slots[idx] = null;
  const slot = document.getElementById('slot-' + idx);
  slot.classList.remove('filled');
  slot.querySelector('.slot-icon').textContent  = '';
  slot.querySelector('.slot-label').textContent = '';
  renderBlocks();
  updatePlayBtn();
  gsap.fromTo(`#slot-${idx}`, { scale:0.95 }, { scale:1, duration:0.2 });
}

function handleSlotClick(idx) {
  if (!slots[idx] && selected) placeInSlot(idx, selected);
}

// ── 8. CLEAR ALL ────────────────────────────────────────────
function clearAll() {

  stopAllSounds();

  slots = [null, null, null];
  selected = null;
  for (let i = 0; i < 3; i++) {
    const slot = document.getElementById('slot-' + i);
    slot.classList.remove('filled');
    slot.querySelector('.slot-icon').textContent  = '';
    slot.querySelector('.slot-label').textContent = '';
  }
  document.getElementById('result-panel').style.display = 'none';
  renderBlocks();
  updatePlayBtn();
}

// ── 9. PLAY BTN STATE ───────────────────────────────────────
function updatePlayBtn() {
  const filled = slots.filter(s => s !== null).length;
  document.getElementById('playBtn').disabled = filled < 3;
}

// ── 10. WEB AUDIO SOUND SYNTHESIS ───────────────────────────
// Each block has its own audio character
function playBlockSound(id, startTime, ctx) {
  const t = startTime;
  switch(id) {
    case 'distortion': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const ws = ctx.createWaveShaper();
      ws.curve = distortionCurve(300);
      osc.type = 'sawtooth';
      osc.frequency.value = 82.4;
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      osc.connect(ws); ws.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.9);
      break;
    }
    case 'clean': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 329.63;
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + 1.4);
      break;
    }
    case 'fastpick': {
      for (let i = 0; i < 8; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const ws = ctx.createWaveShaper();
        ws.curve = distortionCurve(150);
        o.type = 'sawtooth';
        o.frequency.value = 164.81;
        g.gain.setValueAtTime(0.15, t + i*0.07);
        g.gain.exponentialRampToValueAtTime(0.001, t + i*0.07 + 0.1);
        o.connect(ws); ws.connect(g); g.connect(ctx.destination);
        o.start(t + i*0.07); o.stop(t + i*0.07 + 0.12);
      }
      break;
    }
    case 'slowbend': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(196, t);
      osc.frequency.linearRampToValueAtTime(247, t + 0.4);
      osc.frequency.linearRampToValueAtTime(220, t + 0.8);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + 1.6);
      break;
    }
    case 'lowtuning': {
      [41.2, 55, 61.7].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const ws = ctx.createWaveShaper();
        ws.curve = distortionCurve(400);
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass'; flt.frequency.value = 400;
        o.type = 'sawtooth';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.18, t + i*0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
        o.connect(ws); ws.connect(flt); flt.connect(g); g.connect(ctx.destination);
        o.start(t + i*0.02); o.stop(t + 1.2);
      });
      break;
    }
    case 'reverb': {
      // Simulate reverb with multiple delayed copies
      [0, 0.08, 0.18, 0.32].forEach((delay, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 261.63;
        g.gain.setValueAtTime(0.15 / (i+1), t + delay);
        g.gain.exponentialRampToValueAtTime(0.001, t + delay + 1.8);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + delay); o.stop(t + delay + 2);
      });
      break;
    }
    case 'arpeggio': {
      [261.63, 329.63, 392, 523.25, 392, 329.63].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.18, t + i*0.1);
        g.gain.exponentialRampToValueAtTime(0.001, t + i*0.1 + 0.5);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i*0.1); o.stop(t + i*0.1 + 0.55);
      });
      break;
    }
    case 'palmmute': {
      for (let i = 0; i < 6; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass'; flt.frequency.value = 500;
        const ws = ctx.createWaveShaper();
        ws.curve = distortionCurve(200);
        o.type = 'sawtooth';
        o.frequency.value = 82.4;
        g.gain.setValueAtTime(0.3, t + i*0.12);
        g.gain.exponentialRampToValueAtTime(0.001, t + i*0.12 + 0.09);
        o.connect(ws); ws.connect(flt); flt.connect(g); g.connect(ctx.destination);
        o.start(t + i*0.12); o.stop(t + i*0.12 + 0.1);
      }
      break;
    }
    case 'jazzchomp': {
      // Jazz 7th chord — Cmaj7
      [261.63, 329.63, 392, 493.88].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.12, t + i*0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i*0.04); o.stop(t + 2.4);
      });
      break;
    }
    case 'jangle': {
      [329.63, 415.3, 493.88, 659.25].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.14, t + i*0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + i*0.06 + 1.8);
        o.connect(g); g.connect(ctx.destination);
        o.start(t + i*0.06); o.stop(t + i*0.06 + 2);
      });
      break;
    }
  }
}

function distortionCurve(amount) {
  const n = 256, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

// ── 11. PLAY THE RIFF ───────────────────────────────────────
function playRiff() {
  const filled = slots.filter(s => s !== null);
  if (filled.length < 3) return;

  const ctx = getCtx();
  const now = ctx.currentTime + 0.05;

  // Play all 3 sounds simultaneously
  slots.forEach((id, i) => {
    if (id) playBlockSound(id, now + i * 0.05, ctx);
  });

  // Waveform animation
  const wf = document.getElementById('waveform');
  wf.classList.add('playing');
  setTimeout(() => wf.classList.remove('playing'), 2000);

  // Check for genre match
  setTimeout(() => showResult(filled), 800);

  // Button feedback
  gsap.to('#playBtn', { scale:0.97, duration:0.1, yoyo:true, repeat:1 });
}

// ── 12. SHOW RESULT ─────────────────────────────────────────
function showResult(usedBlocks) {
  const sorted = [...usedBlocks].sort();

  let match = null;
  for (const recipe of RECIPES) {
    const rSorted = [...recipe.needs].sort();
    if (JSON.stringify(sorted) === JSON.stringify(rSorted)) {
      match = recipe;
      break;
    }
  }

  const panel = document.getElementById('result-panel');
  panel.style.display = 'block';

  if (match) {
    // Correct genre found!
    discovered.add(match.genre);
    updateScore();

    stopAllSounds();
    GENRE_SOUNDS[match.page].play();

    document.getElementById('resultLabel').textContent  = 'You built →';
    document.getElementById('resultName').textContent   = match.genre.toUpperCase();
    document.getElementById('resultName').style.color   = match.color;
    document.getElementById('resultEra').textContent    = match.era;
    document.getElementById('resultExplain').innerHTML  = match.explain;
    document.getElementById('resultBg').style.background = match.bgPattern;

    const factsList = document.getElementById('resultFacts');
    factsList.innerHTML = match.facts
      .map(f => `<li>${f}</li>`).join('');

    const explBtn = document.getElementById('exploreBtn');
    explBtn.style.display = 'block';
    explBtn.textContent = `Explore ${match.genre} →`;
    explBtn.onclick = () => {
    const url = match.page + '.html';
    console.log('Navigating to:', url);
    window.location.assign(url);
};

    document.getElementById('resultCard').style.borderColor = match.color;

    // GSAP reveal
    gsap.fromTo('#result-panel',
      { opacity:0, y:40 },
      { opacity:1, y:0, duration:0.7, ease:'expo.out' }
    );
    gsap.fromTo('#resultName',
      { scale:0.6, opacity:0 },
      { scale:1, opacity:1, duration:0.8, delay:0.2, ease:'back.out(1.4)' }
    );
    gsap.fromTo('.result-explain, .result-facts',
      { y:20, opacity:0 },
      { y:0, opacity:1, duration:0.5, delay:0.5, stagger:0.1 }
    );

  } else {
    // No match — give a hint
    document.getElementById('resultLabel').textContent  = 'Interesting combo...';
    document.getElementById('resultName').textContent   = '?';
    document.getElementById('resultName').style.color   = 'var(--brown)';
    document.getElementById('resultEra').textContent    = 'That combination doesn\'t match any genre — yet.';
    document.getElementById('resultExplain').innerHTML  =
      `Not every combination of techniques creates a recognizable genre — and that's okay! Real musicians experiment too. Try swapping one ingredient and see what changes. <strong>Hint:</strong> start with Clean Tone + Slow Bend + Reverb.`;
    document.getElementById('resultFacts').innerHTML = '';
    document.getElementById('resultBg').style.background = 'none';
    document.getElementById('resultCard').style.borderColor = 'var(--orange)';
    document.getElementById('exploreBtn').style.display = 'none';

    gsap.fromTo('#result-panel',
      { opacity:0, y:30 },
      { opacity:1, y:0, duration:0.5, ease:'power2.out' }
    );
  }

  // Scroll to result
  setTimeout(() => {
    panel.scrollIntoView({ behavior:'smooth', block:'start' });
  }, 200);
}

// ── 13. SCORE ───────────────────────────────────────────────
function updateScore() {
  document.getElementById('scoreVal').textContent = `${discovered.size} / 5`;
  gsap.fromTo('#scoreVal',
    { scale:1.3, color:'var(--orange)' },
    { scale:1,   color:'var(--orange)', duration:0.4, ease:'back.out(2)' }
  );
  if (discovered.size === 5) {
    setTimeout(() => {
      alert('🎸 You discovered all 5 genres! You understand how music evolved through the guitar.');
    }, 600);
  }
}

// ── 14. INIT ────────────────────────────────────────────────
renderBlocks();

