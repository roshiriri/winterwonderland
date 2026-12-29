// Used by every page: gentle sounds, optional music, and smooth page changes.
// It needs storage.js to be loaded first (for saveCreation and loadCreation).

// ---------- 1. SETTINGS (remembered between visits) ----------
const savedSettings = loadCreation("settings") || {};
const soundSettings = {
  effects: savedSettings.effects !== false,     // sound effects: ON unless switched off
  music: savedSettings.music === true           // music: OFF unless switched on
};

function saveSoundSettings() {
  saveCreation("settings", soundSettings);
}

// ---------- 2. THE SOUND ENGINE ----------
// Browsers only allow sound after the visitor has clicked something,
// so the "audio context" is created the first time we need it.
let audioContext = null;

function getAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

// Play one soft note: a pitch (Hz), when to start, how long, how loud, and the wave shape
function playTone(frequency, delay, duration, volume, type) {
  const audio = getAudio();
  if (!audio) return;

  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = type || "sine";
  oscillator.frequency.setValueAtTime(frequency, start);

  // Fade in quickly, then fade out smoothly (this avoids harsh clicks)
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

// Each effect is a short list of notes: [pitch, delay, duration, volume, shape]
const EFFECTS = {
  tick:     [[880, 0, 0.07, 0.04, "triangle"]],
  pop:      [[523, 0, 0.09, 0.06, "sine"], [784, 0.07, 0.14, 0.06, "sine"]],
  light:    [[784, 0, 0.15, 0.05, "triangle"], [988, 0.07, 0.15, 0.05, "triangle"], [1175, 0.14, 0.3, 0.05, "triangle"]],
  surprise: [[659, 0, 0.1, 0.05, "sine"], [784, 0.07, 0.1, 0.05, "sine"], [988, 0.14, 0.1, 0.05, "sine"],
             [1175, 0.21, 0.1, 0.05, "sine"], [1319, 0.28, 0.25, 0.05, "sine"]],
  save:     [[523, 0, 0.25, 0.07, "sine"], [659, 0.1, 0.25, 0.07, "sine"],
             [784, 0.2, 0.25, 0.07, "sine"], [1047, 0.3, 0.5, 0.07, "sine"]]
};

// ---------- 3. BACKGROUND MUSIC ----------
// A short, original, music-box style tune made of simple notes, played over and over.
// null means a rest (a quiet moment).
const MELODY = [
  659.25, 783.99, 880.00, 783.99,
  659.25, null,   587.33, 659.25,
  523.25, 659.25, 783.99, 1046.50,
  880.00, 783.99, 659.25, null
];
const BASS = [130.81, 110.00, 87.31, 98.00];     // low notes under the tune

let musicTimer = null;
let musicStep = 0;
let musicDucked = false;      // true while the memory-board video is playing

function musicTick() {
  const note = MELODY[musicStep % MELODY.length];
  if (note) playTone(note, 0, 1.1, 0.035, "sine");
  if (musicStep % 4 === 0) {
    playTone(BASS[(musicStep / 4) % BASS.length], 0, 1.8, 0.04, "sine");
  }
  musicStep++;
}

function startMusic() {
  if (musicTimer || musicDucked || !soundSettings.music) return;
  getAudio();
  musicTick();
  musicTimer = setInterval(musicTick, 450);     // one note every 0.45 seconds
}

function stopMusic() {
  clearInterval(musicTimer);
  musicTimer = null;
}

// Other files use this: Sound.play("pop"), Sound.duck(true)
const Sound = {
  play: function (name) {
    if (!soundSettings.effects) return;
    const notes = EFFECTS[name];
    if (!notes) return;
    notes.forEach(function (n) {
      playTone(n[0], n[1], n[2], n[3], n[4]);
    });
  },

  // "Duck" = step aside. Used while the video plays so the music doesn't clash with it.
  duck: function (on) {
    musicDucked = on;
    if (on) stopMusic();
    else startMusic();
  }
};

// Pause the music when the tab is hidden
document.addEventListener("visibilitychange", function () {
  if (document.hidden) stopMusic();
  else startMusic();
});

// If the visitor left music ON last time, start it on their first click or key press
// (browsers don't allow sound before that)
if (soundSettings.music) {
  const startOnFirstTouch = function () {
    startMusic();
    document.removeEventListener("pointerdown", startOnFirstTouch);
    document.removeEventListener("keydown", startOnFirstTouch);
  };
  document.addEventListener("pointerdown", startOnFirstTouch);
  document.addEventListener("keydown", startOnFirstTouch);
}

// ---------- 4. THE TWO SOUND BUTTONS ----------
function buildSoundDock() {
  const dock = document.createElement("div");
  dock.className = "sound-dock";
  dock.innerHTML = `
    <button type="button" class="dock-btn" id="fx-toggle" aria-label="Sound effects" title="Sound effects">🔔</button>
    <button type="button" class="dock-btn" id="music-toggle" aria-label="Background music" title="Background music">🎵</button>`;
  document.body.appendChild(dock);

  const fxButton = document.getElementById("fx-toggle");
  const musicButton = document.getElementById("music-toggle");

  function refresh() {
    fxButton.setAttribute("aria-pressed", soundSettings.effects);
    musicButton.setAttribute("aria-pressed", soundSettings.music);
  }

  fxButton.addEventListener("click", function () {
    soundSettings.effects = !soundSettings.effects;
    saveSoundSettings();
    refresh();
    Sound.play("tick");           // (silent when switching OFF, a tick when switching ON)
  });

  musicButton.addEventListener("click", function () {
    soundSettings.music = !soundSettings.music;
    saveSoundSettings();
    refresh();
    if (soundSettings.music) startMusic();
    else stopMusic();
  });

  refresh();
}

buildSoundDock();

// ---------- 5. SOUNDS FOR BUTTON CLICKS ----------
// One listener for the whole page: it works out which sound each button deserves
document.addEventListener("click", function (event) {
  const target = event.target.closest("button, a.btn, label.btn");
  if (!target || target.disabled || target.closest(".sound-dock")) return;

  if (target.matches("[data-add]")) {
    Sound.play("pop");
  } else if (target.id === "randomise-btn") {
    Sound.play("surprise");
  } else if (target.matches('[data-group="flame"][data-value="on"]')) {
    Sound.play("light");
  } else if (target.id === "save-btn") {
    return;                       // the save code plays its own chime, once saving has worked
  } else {
    Sound.play("tick");
  }
});

// ---------- 6. SMOOTH PAGE CHANGES ----------
const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("click", function (event) {
  if (prefersLessMotion) return;

  const link = event.target.closest("a[href]");
  if (!link || link.target || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return;            // links to other websites: leave alone
  if (url.pathname === location.pathname) return;        // same page: leave alone

  event.preventDefault();
  document.body.classList.add("leaving");                // fade the page out...
  setTimeout(function () {
    location.href = link.href;                           // ...then go
  }, 220);
});

// If someone presses the Back button, the old page can come back still "faded out". Undo that.
window.addEventListener("pageshow", function () {
  document.body.classList.remove("leaving");
});

// ---------- 7. A SNOWFLAKE IN THE BROWSER TAB ----------
if (!document.querySelector('link[rel="icon"]')) {
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">❄️</text></svg>'
  );
  document.head.appendChild(icon);
}