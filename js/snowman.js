// ---------- 1. STATE: everything that describes our snowman ----------
const DEFAULTS = {
  body: "classic", eyes: "dots", mouth: "smile", blush: "on",
  hat: "none", scarf: "none", buttons: "none", arms: "none",
  background: "day"
};

// A brand-new state. The stickers list is created fresh every time, so a new
// snowman never shares its list with an old one.
function freshState() {
  return { ...DEFAULTS, stickers: [] };
}

let state = freshState();
let selectedId = null;       // which sticker is selected (not part of the saved design)

// ---------- 2. BODY SHAPES ----------
// Each body is a list of snowballs: centre (cx, cy) and radius r.
// The LAST ball is the head. The one before it is the "torso".
const BODIES = {
  simple:  [ { cx: 150, cy: 290, r: 80 }, { cx: 150, cy: 165, r: 58 } ],
  classic: [ { cx: 150, cy: 300, r: 70 }, { cx: 150, cy: 210, r: 52 }, { cx: 150, cy: 128, r: 38 } ],
  chubby:  [ { cx: 150, cy: 280, r: 90 }, { cx: 150, cy: 148, r: 68 } ]
};

const INK = "#3b2a2f";

// ---------- 3. HELPERS ----------
function getHead() {
  const balls = BODIES[state.body];
  return balls[balls.length - 1];
}

function getTorso() {
  const balls = BODIES[state.body];
  return balls[balls.length - 2];
}

// Wraps drawing in a group that is moved to the head and scaled to fit it.
// Inside, we draw as if the head is centred at (0, 0) with radius 50.
function onHead(content) {
  const head = getHead();
  const scale = head.r / 50;
  return `<g transform="translate(${head.cx} ${head.cy}) scale(${scale})">${content}</g>`;
}



// ---------- 4. FACE PIECES ----------
const EYES = {
  dots: `<circle cx="-16" cy="-10" r="4.5" fill="${INK}"/>
         <circle cx="16" cy="-10" r="4.5" fill="${INK}"/>`,
  sparkly: `<circle cx="-16" cy="-10" r="7" fill="${INK}"/><circle cx="-14" cy="-12" r="2.5" fill="#fff"/>
            <circle cx="16" cy="-10" r="7" fill="${INK}"/><circle cx="18" cy="-12" r="2.5" fill="#fff"/>`,
  happy: `<path d="M-24 -8 Q-16 -20 -8 -8 M8 -8 Q16 -20 24 -8"
                fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
  sleepy: `<path d="M-24 -10 Q-16 -2 -8 -10 M8 -10 Q16 -2 24 -10"
                 fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
};

const MOUTHS = {
  smile: `<path d="M-16 18 Q0 32 16 18" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
  grin: `<path d="M-18 16 Q0 40 18 16 Z" fill="${INK}"/>
         <ellipse cx="0" cy="24" rx="7" ry="3.5" fill="#f4b6c2"/>`,
  surprised: `<ellipse cx="0" cy="24" rx="6" ry="8" fill="${INK}"/>`,
  coal: `<circle cx="-20" cy="18" r="3.2" fill="${INK}"/>
         <circle cx="-10" cy="23" r="3.2" fill="${INK}"/>
         <circle cx="0" cy="25" r="3.2" fill="${INK}"/>
         <circle cx="10" cy="23" r="3.2" fill="${INK}"/>
         <circle cx="20" cy="18" r="3.2" fill="${INK}"/>`
};

const NOSE = `<polygon points="0,0 24,6 0,12" fill="#E58A3B"/>`;
const BLUSH = `<circle cx="-34" cy="8" r="7" fill="#f4b6c2" opacity="0.85"/>
               <circle cx="34" cy="8" r="7" fill="#f4b6c2" opacity="0.85"/>`;

// ---------- 5. HATS (drawn on the head scale: head radius 50) ----------
const HATS = {
  none: "",
  tophat: `<rect x="-26" y="-100" width="52" height="48" rx="4" fill="#2F5D50"/>
           <rect x="-26" y="-64" width="52" height="9" fill="#9B2D45"/>
           <rect x="-42" y="-56" width="84" height="10" rx="5" fill="#2F5D50"/>`,
  beanie: `<path d="M-46 -26 Q-46 -76 0 -76 Q46 -76 46 -26 Z" fill="#6f9bbd"/>
           <rect x="-48" y="-36" width="96" height="14" rx="7" fill="#FFF8EE" stroke="#e6d8c0" stroke-width="2"/>
           <circle cx="0" cy="-80" r="10" fill="#FFF8EE" stroke="#e6d8c0" stroke-width="2"/>`,
  santa: `<path d="M-44 -32 Q-40 -72 10 -98 Q30 -78 44 -32 Z" fill="#9B2D45"/>
          <rect x="-48" y="-40" width="96" height="14" rx="7" fill="#FFF8EE" stroke="#e6d8c0" stroke-width="2"/>
          <circle cx="12" cy="-98" r="9" fill="#FFF8EE" stroke="#e6d8c0" stroke-width="2"/>`,
  earmuffs: `<path d="M-56 4 C-56 -76 56 -76 56 4" fill="none" stroke="#C9A45C" stroke-width="6" stroke-linecap="round"/>
             <circle cx="-56" cy="4" r="14" fill="#9B2D45" stroke="#C9A45C" stroke-width="3"/>
             <circle cx="56" cy="4" r="14" fill="#9B2D45" stroke="#C9A45C" stroke-width="3"/>
             <circle cx="-56" cy="4" r="6" fill="#b84a62"/>
             <circle cx="56" cy="4" r="6" fill="#b84a62"/>`
};

// ---------- 6. SCARF COLOURS ----------
const SCARF_COLOURS = {
  cranberry: "#9B2D45",
  striped: "#9B2D45",       // same base colour; stripes are added on top
  blue: "#6f9bbd",
  lavender: "#a99bc9"
};



// ---------- 8. STICKERS: loose decorations (each drawn centred on 0, 0) ----------
const STICKERS = {
  star: `<polygon points="0,-16 3.8,-5.2 15.2,-4.9 6.1,2 9.4,12.9 0,6.4 -9.4,12.9 -6.1,2 -15.2,-4.9 -3.8,-5.2"
                  fill="#C9A45C" stroke="#a8843c" stroke-width="1.5" stroke-linejoin="round"/>`,
  snowflake: `<g stroke="#8fb4cf" stroke-width="2.5" stroke-linecap="round">
                <line x1="0" y1="-14" x2="0" y2="14"/>
                <line x1="-12.1" y1="-7" x2="12.1" y2="7"/>
                <line x1="-12.1" y1="7" x2="12.1" y2="-7"/>
              </g>
              <circle r="3" fill="#fff" stroke="#8fb4cf" stroke-width="2"/>`,
  holly: `<ellipse cx="-8" cy="0" rx="10" ry="5" fill="#2F5D50" transform="rotate(-25 -8 0)"/>
          <ellipse cx="8" cy="0" rx="10" ry="5" fill="#3b7365" transform="rotate(25 8 0)"/>
          <circle cx="-3" cy="3" r="4" fill="#9B2D45"/>
          <circle cx="3" cy="3" r="4" fill="#9B2D45"/>
          <circle cx="0" cy="-2" r="4" fill="#b84a62"/>`,
  candycane: `<path d="M-5 14 V-4 A6 6 0 0 1 7 -4" fill="none" stroke="#d9c9c9" stroke-width="8" stroke-linecap="round"/>
              <path d="M-5 14 V-4 A6 6 0 0 1 7 -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
              <path d="M-5 14 V-4 A6 6 0 0 1 7 -4" fill="none" stroke="#9B2D45" stroke-width="6" stroke-dasharray="3.5 3.5"/>`,
  heart: `<path d="M0 12 C-18 -2 -10 -14 0 -6 C10 -14 18 -2 0 12 Z" fill="#e06b86" stroke="#9B2D45" stroke-width="1.5" stroke-linejoin="round"/>`,
  bauble: `<circle cx="0" cy="4" r="10" fill="#9B2D45"/>
           <rect x="-3" y="-9" width="6" height="4" rx="1" fill="#C9A45C"/>
           <circle cx="-3" cy="1" r="2.5" fill="#fff" opacity="0.6"/>`
};

const MAX_STICKERS = 40;

function makeSticker(type) {
  return {
        id: newId(),   // a unique name tag
    type: type,
    x: 150 + randomInRange(-70, 70),     // start somewhere near the snowman...
    y: 200 + randomInRange(-90, 60)      // ...then the visitor drags it
  };
}

// ---------- 9. DRAWING FUNCTIONS: each returns SVG markup as text ----------
function drawBackground() {
  return BACKGROUNDS[state.background];
}

// Draws one arm. "side" is -1 for left, +1 for right (this mirrors the maths).
function drawArm(torso, side, lift) {
  const reach = Math.min(torso.r * 1.7, 135);
  const x1 = torso.cx + side * torso.r * 0.8;
  const y1 = torso.cy - torso.r * 0.1;
  const x2 = torso.cx + side * reach;
  const y2 = torso.cy - torso.r * lift;
  const tx = x1 + (x2 - x1) * 0.65;
  const ty = y1 + (y2 - y1) * 0.65;

  return `<g stroke="#8a5a3c" stroke-linecap="round" fill="none">
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="5"/>
            <line x1="${tx}" y1="${ty}" x2="${tx + side * 9}" y2="${ty - 16}" stroke-width="3.5"/>
          </g>`;
}

function drawArms() {
  if (state.arms === "none") return "";
  const torso = getTorso();
  const rightLift = state.arms === "waving" ? 1.5 : 0.6;
  return drawArm(torso, -1, 0.6) + drawArm(torso, 1, rightLift);
}

function drawBody() {
  return BODIES[state.body]
    .map(function (ball) {
      return `<circle cx="${ball.cx}" cy="${ball.cy}" r="${ball.r}"
                      fill="#fff" stroke="#BFD8E6" stroke-width="4"/>`;
    })
    .join("");
}

function drawButtons() {
  if (state.buttons === "none") return "";
  const torso = getTorso();
  const radius = torso.r * 0.09;
  const positions = [-0.3, 0.1, 0.5];
  const colours = state.buttons === "coal" ? [INK, INK, INK] : ["#9B2D45", "#C9A45C", "#a99bc9"];

  return positions
    .map(function (position, index) {
      return `<circle cx="${torso.cx}" cy="${torso.cy + torso.r * position}"
                      r="${radius}" fill="${colours[index]}"/>`;
    })
    .join("");
}

function drawScarf() {
  if (state.scarf === "none") return "";
  const colour = SCARF_COLOURS[state.scarf];

  let stripes = "";
  if (state.scarf === "striped") {
    stripes = `<g fill="#FFF8EE">
                 <rect x="-28" y="40" width="8" height="17"/>
                 <rect x="-8" y="40" width="8" height="17"/>
                 <rect x="12" y="40" width="8" height="17"/>
                 <rect x="16" y="58" width="17" height="7"/>
                 <rect x="16" y="73" width="17" height="7"/>
               </g>`;
  }

  return onHead(`<rect x="-40" y="40" width="80" height="17" rx="8.5" fill="${colour}"/>
                 <rect x="16" y="50" width="17" height="36" rx="6" fill="${colour}"/>
                 ${stripes}`);
}

function drawFace() {
  const blush = state.blush === "on" ? BLUSH : "";
  return onHead(`${blush}${EYES[state.eyes]}${NOSE}${MOUTHS[state.mouth]}`);
}

function drawHat() {
  if (state.hat === "none") return "";
  return onHead(HATS[state.hat]);
}

// Each sticker: a group moved to its (x, y), with an invisible-until-selected ring
function drawStickers() {
  return state.stickers
    .map(function (sticker) {
      return `<g class="sticker" data-id="${sticker.id}" tabindex="0" role="button"
                  aria-label="${sticker.type} decoration"
                  transform="translate(${sticker.x} ${sticker.y})">
                <circle class="ring" r="26" fill="transparent"
                        stroke="#C9A45C" stroke-width="2" stroke-dasharray="4 4"/>
                <g transform="scale(1.25)">${STICKERS[sticker.type]}</g>
              </g>`;
    })
    .join("");
}

// ---------- 10. RENDER: redraw every layer from the state ----------
const svg = document.getElementById("snowman-svg");
const removeBtn = document.getElementById("remove-btn");

const layers = {
  background: document.getElementById("background-layer"),
  arms: document.getElementById("arms-layer"),
  body: document.getElementById("body-layer"),
  buttons: document.getElementById("buttons-layer"),
  scarf: document.getElementById("scarf-layer"),
  face: document.getElementById("face-layer"),
  hat: document.getElementById("hat-layer"),
  stickers: document.getElementById("stickers-layer")
};

function render() {
  layers.background.innerHTML = drawBackground();
  layers.arms.innerHTML = drawArms();
  layers.body.innerHTML = drawBody();
  layers.buttons.innerHTML = drawButtons();
  layers.scarf.innerHTML = drawScarf();
  layers.face.innerHTML = drawFace();
  layers.hat.innerHTML = drawHat();
  layers.stickers.innerHTML = drawStickers();
  updateButtons();
  updateSelection();
}

// Highlight the option buttons that match the current state
function updateButtons() {
  document.querySelectorAll("button[data-group]").forEach(function (button) {
    const isSelected = state[button.dataset.group] === button.dataset.value;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", isSelected);
  });
}

// Show the dashed ring on the selected sticker, and enable/disable "Remove selected"
function updateSelection() {
  layers.stickers.querySelectorAll(".sticker").forEach(function (element) {
    element.classList.toggle("selected", element.dataset.id === selectedId);
  });
  removeBtn.disabled = selectedId === null;
}

// ---------- 11. OPTION BUTTONS ----------
const panel = document.getElementById("panel");

panel.addEventListener("click", function (event) {
  // A decoration button? ("data-add" tells us which kind)
  const addButton = event.target.closest("button[data-add]");
  if (addButton) {
    addSticker(addButton.dataset.add);
    return;
  }

  // An ordinary option button? ("data-group" and "data-value")
  const button = event.target.closest("button[data-group]");
  if (!button) return;

  state[button.dataset.group] = button.dataset.value;
  render();
});

function addSticker(type) {
  if (state.stickers.length >= MAX_STICKERS) return;
  const sticker = makeSticker(type);
  state.stickers.push(sticker);
  selectedId = sticker.id;
  render();
}

function removeSelected() {
  if (selectedId === null) return;
  state.stickers = state.stickers.filter(function (sticker) {
    return sticker.id !== selectedId;
  });
  selectedId = null;
  render();
}

removeBtn.addEventListener("click", removeSelected);

document.getElementById("clear-btn").addEventListener("click", function () {
  state.stickers = [];
  selectedId = null;
  render();
});

// "Surprise me": random value for every option group, plus a few decorations
function randomise() {
  const groups = {};
  document.querySelectorAll("button[data-group]").forEach(function (button) {
    const group = button.dataset.group;
    if (!groups[group]) groups[group] = [];
    groups[group].push(button.dataset.value);
  });

  for (const group in groups) {
    const choices = groups[group];
    state[group] = choices[Math.floor(Math.random() * choices.length)];
  }

  const types = Object.keys(STICKERS);
  state.stickers = [];
  const count = 3 + Math.floor(Math.random() * 3);     // 3, 4 or 5
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    state.stickers.push(makeSticker(type));
  }
  selectedId = null;
  render();
}

document.getElementById("randomise-btn").addEventListener("click", randomise);

document.getElementById("reset-btn").addEventListener("click", function () {
  state = freshState();
  selectedId = null;
  render();
});

// ---------- 12. DRAGGING STICKERS ----------
// The dragging code now lives in decorate.js (shared with the tree and the cake)
enableDragging({
  svg: svg,
  layer: layers.stickers,
  getItems: function () { return state.stickers; },
  select: function (id) { selectedId = id; updateSelection(); },
  remove: removeSelected
});

// ---------- 13. SAVING AND LOADING ----------
const saveBtn = document.getElementById("save-btn");
const saveStatus = document.getElementById("save-status");
const savedCard = document.getElementById("saved-card");
const savedPreview = document.getElementById("saved-preview");

function showStatus(message, isError) {
  saveStatus.textContent = message;
  saveStatus.classList.toggle("error", Boolean(isError));
}

// Read the saved snowman back from storage and show its picture
function showSavedPreview() {
  const saved = loadCreation("snowman");
  if (!saved || !saved.picture) return;

  // An <img> can show SVG text when it is wrapped as a "data URL".
  // encodeURIComponent makes the text safe to put inside a web address.
  savedPreview.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(saved.picture);
  savedCard.hidden = false;
}

function saveSnowman() {
  const ok = saveCreation("snowman", {
    design: state,                         // every option and decoration position
    picture: svgToString(svg),             // the finished drawing, as SVG text
    savedAt: new Date().toISOString()
  });

  if (ok) {
    showStatus("Saved! Your snowman is ready for the memory board ✨", false);
        Sound.play("save");
    showSavedPreview();
  } else {
    showStatus("Oops, we couldn't save. Your browser may be blocking storage, or it is full.", true);
  }
}

saveBtn.addEventListener("click", saveSnowman);

// Saved data can be old (from an earlier version of the site), damaged, or even edited by hand.
// So we NEVER trust it: we only accept values that really exist on this page.
function restoreDesign(design) {
  const restored = freshState();

  for (const key in DEFAULTS) {
    const value = design[key];
    const optionExists = document.querySelector(`button[data-group="${key}"][data-value="${value}"]`);
    if (optionExists) restored[key] = value;
  }

  if (Array.isArray(design.stickers)) {
    restored.stickers = design.stickers
      .filter(function (sticker) {
        return sticker
          && STICKERS[sticker.type]
          && Number.isFinite(sticker.x)
          && Number.isFinite(sticker.y)
          && /^s\d+$/.test(sticker.id);
      })
      .slice(0, MAX_STICKERS);
  }

  return restored;
}

// ---------- 14. START ----------
const savedSnowman = loadCreation("snowman");
if (savedSnowman && savedSnowman.design) {
  state = restoreDesign(savedSnowman.design);
  showSavedPreview();
}

render();

