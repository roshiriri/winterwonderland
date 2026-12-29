// ---------- 1. STATE: everything that describes our tree ----------
const DEFAULTS = {
  colour: "evergreen", style: "classic", size: "medium",
  snow: "off", topper: "star", lights: "off", background: "night"
};

// The ornaments list is created fresh each time (so two trees never share one list)
function freshState() {
  return { ...DEFAULTS, ornaments: [] };
}

let state = freshState();
let selectedId = null;       // which ornament is selected (not saved)

// ---------- 2. TREE DATA ----------
// Three shades per colour: dark (outline), main, and light (every second tier)
const TREE_COLOURS = {
  evergreen: { dark: "#244a40", main: "#2F5D50", light: "#3b7365" },
  sage:      { dark: "#4d6b5c", main: "#6f9380", light: "#85a995" },
  blue:      { dark: "#32596b", main: "#4f7d90", light: "#6a97aa" },
  lavender:  { dark: "#7a6aa3", main: "#9d8fc0", light: "#b3a7d1" },
  white:     { dark: "#cfc7b5", main: "#f3eee2", light: "#fffaf0" }
};

// The tree is drawn with its base at (0, 0) and grows UPWARDS (negative y).
// Each tier is a triangle: half-width w, base height, apex (tip) height.
const CLASSIC_TIERS = [
  { w: 90, base: 0,    apex: -105 },
  { w: 72, base: -70,  apex: -165 },
  { w: 52, base: -135, apex: -225 }
];

const STYLES = {
  classic: { tiers: CLASSIC_TIERS, puffy: false },
  fluffy:  { tiers: CLASSIC_TIERS, puffy: true },
  slim: {
    tiers: [
      { w: 62, base: 0,    apex: -80 },
      { w: 52, base: -55,  apex: -140 },
      { w: 42, base: -110, apex: -195 },
      { w: 32, base: -165, apex: -250 }
    ],
    puffy: false
  }
};

const SIZES = { small: 0.8, medium: 1, large: 1.25 };

// ---------- 3. SHAPES: toppers (also reused as ornaments) ----------
const STAR_SHAPE = `<polygon points="0,-16 3.8,-5.2 15.2,-4.9 6.1,2 9.4,12.9 0,6.4 -9.4,12.9 -6.1,2 -15.2,-4.9 -3.8,-5.2"
                             fill="#C9A45C" stroke="#a8843c" stroke-width="1.5" stroke-linejoin="round"/>`;

const BOW_SHAPE = `<path d="M-3 4 L-12 24 L-4 20 L0 26 Z" fill="#7a2236"/>
                   <path d="M3 4 L12 24 L4 20 L0 26 Z" fill="#7a2236"/>
                   <path d="M0 0 C-14 -20 -30 -8 -22 4 C-16 12 -6 6 0 0 Z" fill="#9B2D45" stroke="#7a2236" stroke-width="1.5"/>
                   <path d="M0 0 C14 -20 30 -8 22 4 C16 12 6 6 0 0 Z" fill="#9B2D45" stroke="#7a2236" stroke-width="1.5"/>
                   <circle cx="0" cy="0" r="5" fill="#b84a62"/>`;

// ---------- 4. EXTRA BACKGROUND: a cosy room (only the tree has this one) ----------
function cosyWindow(x) {
  return `<rect x="${x}" y="60" width="110" height="150" rx="6" fill="#FFF8EE" stroke="#d9c4a0" stroke-width="2"/>
          <rect x="${x + 8}" y="68" width="94" height="134" fill="url(#window-night)"/>
          <g fill="#fff">
            <circle cx="${x + 30}" cy="95" r="2"/><circle cx="${x + 70}" cy="120" r="2.5"/>
            <circle cx="${x + 50}" cy="160" r="2"/><circle cx="${x + 85}" cy="85" r="1.5"/>
            <circle cx="${x + 20}" cy="140" r="1.5"/>
          </g>
          <path d="M${x + 8} 202 Q${x + 40} 188 ${x + 55} 196 Q${x + 80} 186 ${x + 102} 202 Z" fill="#fff"/>
          <line x1="${x + 55}" y1="68" x2="${x + 55}" y2="202" stroke="#FFF8EE" stroke-width="4"/>
          <line x1="${x + 8}" y1="135" x2="${x + 102}" y2="135" stroke="#FFF8EE" stroke-width="4"/>
          <rect x="${x - 12}" y="52" width="24" height="170" rx="10" fill="#9B2D45"/>
          <rect x="${x + 98}" y="52" width="24" height="170" rx="10" fill="#9B2D45"/>`;
}

// "..." copies every background from scenes.js, then we ADD one more called "cosy"
const TREE_BACKGROUNDS = {
  ...BACKGROUNDS,
  cosy: `<defs>
           <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#F6E9D2"/><stop offset="1" stop-color="#EAD5B0"/>
           </linearGradient>
           <linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#b98a62"/><stop offset="1" stop-color="#8f6544"/>
           </linearGradient>
           <linearGradient id="window-night" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#1f2a4a"/><stop offset="1" stop-color="#4a4f7d"/>
           </linearGradient>
           <pattern id="stripes" width="30" height="10" patternUnits="userSpaceOnUse">
             <rect width="14" height="10" fill="#efdfc0"/>
           </pattern>
         </defs>
         <rect x="-125" y="0" width="550" height="400" fill="url(#room-wall)"/>
         <rect x="-125" y="0" width="550" height="335" fill="url(#stripes)"/>
         ${cosyWindow(-85)}
         ${cosyWindow(275)}
         <rect x="-125" y="328" width="550" height="10" fill="#FFF8EE"/>
         <rect x="-125" y="338" width="550" height="62" fill="url(#room-floor)"/>
         <g stroke="#7d583b" stroke-width="1.5" opacity="0.5">
           <line x1="-125" y1="358" x2="425" y2="358"/>
           <line x1="-125" y1="380" x2="425" y2="380"/>
         </g>
         <ellipse cx="150" cy="368" rx="105" ry="12" fill="#9B2D45" stroke="#C9A45C" stroke-width="3"/>`
};

// ---------- 5. FAIRY LIGHT COLOURS ----------
const LIGHT_COLOURS = {
  warm: ["#FFE29A"],
  colourful: ["#f08aa0", "#ffe29a", "#8fc4e8", "#c9b8f0", "#9ad6b0"]
};

// ---------- 6. ORNAMENTS: loose decorations (each drawn centred on 0, 0) ----------
function baubleShape(body, cap) {
  return `<path d="M0 -9 Q0 -14 3 -14" fill="none" stroke="${cap}" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="0" cy="4" r="10" fill="${body}"/>
          <rect x="-3" y="-9" width="6" height="4" rx="1" fill="${cap}"/>
          <circle cx="-3.5" cy="1" r="2.5" fill="#fff" opacity="0.6"/>`;
}

const ORNAMENTS = {
  star: STAR_SHAPE,
  bow: `<g transform="translate(0 -3) scale(0.7)">${BOW_SHAPE}</g>`,
  bauble: baubleShape("#9B2D45", "#C9A45C"),
  baubleGold: baubleShape("#d9b45f", "#8a6d2b"),
  baubleBlue: baubleShape("#6f9bbd", "#C9A45C"),
  candycane: `<path d="M-5 14 V-4 A6 6 0 0 1 7 -4" fill="none" stroke="#d9c9c9" stroke-width="8" stroke-linecap="round"/>
              <path d="M-5 14 V-4 A6 6 0 0 1 7 -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
              <path d="M-5 14 V-4 A6 6 0 0 1 7 -4" fill="none" stroke="#9B2D45" stroke-width="6" stroke-dasharray="3.5 3.5"/>`,
  snowflake: `<g stroke="#8fb4cf" stroke-width="2.5" stroke-linecap="round">
                <line x1="0" y1="-14" x2="0" y2="14"/>
                <line x1="-12.1" y1="-7" x2="12.1" y2="7"/>
                <line x1="-12.1" y1="7" x2="12.1" y2="-7"/>
              </g>
              <circle r="3" fill="#fff" stroke="#8fb4cf" stroke-width="2"/>`,
  present: `<rect x="-11" y="-6" width="22" height="18" rx="2" fill="#6f9bbd" stroke="#4f7d90" stroke-width="1.5"/>
            <rect x="-2.5" y="-6" width="5" height="18" fill="#FFF8EE"/>
            <rect x="-11" y="1" width="22" height="5" fill="#FFF8EE"/>
            <path d="M0 -6 C-8 -16 -14 -8 -6 -6 Z" fill="#9B2D45"/>
            <path d="M0 -6 C8 -16 14 -8 6 -6 Z" fill="#9B2D45"/>`,
  bell: `<path d="M-9 8 Q-9 -8 0 -9 Q9 -8 9 8 Z" fill="#C9A45C" stroke="#a8843c" stroke-width="1.5" stroke-linejoin="round"/>
         <rect x="-11" y="8" width="22" height="3.5" rx="1.75" fill="#a8843c"/>
         <circle cx="0" cy="13.5" r="3" fill="#a8843c"/>`,
  heart: `<path d="M0 12 C-18 -2 -10 -14 0 -6 C10 -14 18 -2 0 12 Z" fill="#e06b86" stroke="#9B2D45" stroke-width="1.5" stroke-linejoin="round"/>`
};

const MAX_ORNAMENTS = 40;

function makeOrnament(type) {
  const y = randomInRange(140, 330);
  const halfWidth = Math.max(15, (y - 110) * 0.28);   // the tree is narrower near the top
  return {
    id: "s" + Date.now() + Math.floor(Math.random() * 1000),   // a unique name tag
    type: type,
    x: 150 + randomInRange(-halfWidth, halfWidth),             // start ON the tree...
    y: y                                                       // ...then the visitor drags it
  };
}

// ---------- 7. DRAWING FUNCTIONS ----------
function drawTier(tier, index, colour, puffy) {
  const points = `${-tier.w},${tier.base} ${tier.w},${tier.base} 0,${tier.apex}`;
  const fill = index % 2 === 0 ? colour.main : colour.light;   // alternate shades

  if (puffy) {
    // A thick ROUNDED outline makes the tier look soft and fluffy
    return `<polygon points="${points}" fill="${colour.dark}" stroke="${colour.dark}"
                     stroke-width="22" stroke-linejoin="round"/>
            <polygon points="${points}" fill="${fill}" stroke="${fill}"
                     stroke-width="16" stroke-linejoin="round"/>`;
  }
  return `<polygon points="${points}" fill="${fill}" stroke="${colour.dark}"
                   stroke-width="3" stroke-linejoin="round"/>`;
}

// A little snowy cap over the top part of a tier, with a wavy lower edge
function drawSnowCap(tier) {
  const fraction = 0.4;
  const edgeY = tier.apex + (tier.base - tier.apex) * fraction;
  const edgeX = tier.w * fraction;
  return `<polygon points="0,${tier.apex} ${edgeX},${edgeY}
                           ${edgeX / 2},${edgeY - 6} 0,${edgeY + 4}
                           ${-edgeX / 2},${edgeY - 6} ${-edgeX},${edgeY}"
                   fill="#fff" stroke="#dbe6ee" stroke-width="1" stroke-linejoin="round"/>`;
}

function drawTopper(apex) {
  if (state.topper === "star") {
    return `<g transform="translate(0 ${apex - 4}) scale(1.6)">${STAR_SHAPE}</g>`;
  }
  if (state.topper === "bow") {
    return `<g transform="translate(0 ${apex + 2})">${BOW_SHAPE}</g>`;
  }
  return "";
}

// Fairy lights: a wire that sags across each tier, with bulbs along it
function drawLights(style) {
  if (state.lights === "off") return "";

  const colours = LIGHT_COLOURS[state.lights];
  const sag = 9;               // how far the wire droops in the middle
  let wires = "";
  let bulbs = "";
  let count = 0;               // counts bulbs so colours and timing vary

  style.tiers.forEach(function (tier) {
    const fraction = 0.78;                                              // how far down the tier
    const y0 = tier.apex + (tier.base - tier.apex) * fraction;          // height of the wire's ends
    const xw = tier.w * fraction;                                       // half-width at that height

    // A curved wire from the left edge to the right edge
    wires += `<path d="M${-xw} ${y0} Q0 ${y0 + 2 * sag} ${xw} ${y0}"
                    fill="none" stroke="#8a6d2b" stroke-width="1.2" opacity="0.8"/>`;

    // Bulbs spaced evenly along the same curve
    const n = Math.max(4, Math.round(xw / 11));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);                      // 0 at the left end, 1 at the right end
      const x = xw * (2 * t - 1);
      const y = y0 + 4 * sag * t * (1 - t);       // lowest point in the middle
      const colour = colours[count % colours.length];
      const delay = ((count * 0.37) % 2).toFixed(2);   // each bulb twinkles at a different moment

      bulbs += `<circle class="light-halo" cx="${x}" cy="${y}" r="9" fill="${colour}"
                        opacity="0.4" style="animation-delay:${delay}s"/>
                <circle class="light-core" cx="${x}" cy="${y}" r="3.6" fill="${colour}"
                        stroke="#FFF8EE" stroke-width="0.8" style="animation-delay:${delay}s"/>`;
      count++;
    }
  });

  return wires + bulbs;
}

function drawTree() {
  const style = STYLES[state.style];
  const colour = TREE_COLOURS[state.colour];
  const scale = SIZES[state.size];

  let parts = `<rect x="-14" y="0" width="28" height="22" rx="3" fill="#8a5a3c"/>`;   // trunk

  // Bottom tier first, so higher tiers are drawn on top of it
  style.tiers.forEach(function (tier, index) {
    parts += drawTier(tier, index, colour, style.puffy);
    if (state.snow === "on") parts += drawSnowCap(tier);
  });

  parts += drawLights(style);          // after ALL tiers, so no tier can cover a bulb

  const topApex = style.tiers[style.tiers.length - 1].apex;
  parts += drawTopper(topApex);

  // Put the whole tree on the ground (x = 150, y = 360) and apply the size
  return `<g transform="translate(150 360) scale(${scale})">${parts}</g>`;
}

// Each ornament: a group moved to its (x, y), with a ring that shows when selected.
// (We reuse the "sticker" style names from the snowman page, so the same CSS works.)
function drawOrnaments() {
  return state.ornaments
    .map(function (ornament) {
      return `<g class="sticker" data-id="${ornament.id}" tabindex="0" role="button"
                  aria-label="${ornament.type} ornament"
                  transform="translate(${ornament.x} ${ornament.y})">
                <circle class="ring" r="26" fill="transparent"
                        stroke="#C9A45C" stroke-width="2" stroke-dasharray="4 4"/>
                <g transform="scale(1.25)">${ORNAMENTS[ornament.type]}</g>
              </g>`;
    })
    .join("");
}

// ---------- 8. RENDER ----------
const svg = document.getElementById("tree-svg");
const removeBtn = document.getElementById("remove-btn");

const layers = {
  background: document.getElementById("background-layer"),
  tree: document.getElementById("tree-layer"),
  ornaments: document.getElementById("ornaments-layer")
};

function render() {
  layers.background.innerHTML = TREE_BACKGROUNDS[state.background];
  layers.tree.innerHTML = drawTree();
  layers.ornaments.innerHTML = drawOrnaments();
  updateButtons();
  updateSelection();
}

function updateButtons() {
  document.querySelectorAll("button[data-group]").forEach(function (button) {
    const isSelected = state[button.dataset.group] === button.dataset.value;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", isSelected);
  });
}

// Show the dashed ring on the selected ornament, and enable/disable "Remove selected"
function updateSelection() {
  layers.ornaments.querySelectorAll(".sticker").forEach(function (element) {
    element.classList.toggle("selected", element.dataset.id === selectedId);
  });
  removeBtn.disabled = selectedId === null;
}

// ---------- 9. OPTION BUTTONS ----------
const panel = document.getElementById("panel");

panel.addEventListener("click", function (event) {
  // An ornament button? ("data-add" tells us which kind)
  const addButton = event.target.closest("button[data-add]");
  if (addButton) {
    addOrnament(addButton.dataset.add);
    return;
  }

  // An ordinary option button? ("data-group" and "data-value")
  const button = event.target.closest("button[data-group]");
  if (!button) return;

  state[button.dataset.group] = button.dataset.value;
  render();
});

function addOrnament(type) {
  if (state.ornaments.length >= MAX_ORNAMENTS) return;
  const ornament = makeOrnament(type);
  state.ornaments.push(ornament);
  selectedId = ornament.id;
  render();
}

function removeSelected() {
  if (selectedId === null) return;
  state.ornaments = state.ornaments.filter(function (ornament) {
    return ornament.id !== selectedId;
  });
  selectedId = null;
  render();
}

removeBtn.addEventListener("click", removeSelected);

document.getElementById("clear-btn").addEventListener("click", function () {
  state.ornaments = [];
  selectedId = null;
  render();
});

// "Surprise me": random value for every option group, plus a few ornaments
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

  const types = Object.keys(ORNAMENTS);
  state.ornaments = [];
  const count = 4 + Math.floor(Math.random() * 4);     // 4 to 7
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    state.ornaments.push(makeOrnament(type));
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

// ---------- 10. DRAGGING ORNAMENTS ----------
// The dragging code now lives in decorate.js (shared with the snowman and the cake)
enableDragging({
  svg: svg,
  layer: layers.ornaments,
  getItems: function () { return state.ornaments; },
  select: function (id) { selectedId = id; updateSelection(); },
  remove: removeSelected
});

// ---------- 11. SAVING AND LOADING ----------
const saveBtn = document.getElementById("save-btn");
const saveStatus = document.getElementById("save-status");
const savedCard = document.getElementById("saved-card");
const savedPreview = document.getElementById("saved-preview");

function showStatus(message, isError) {
  saveStatus.textContent = message;
  saveStatus.classList.toggle("error", Boolean(isError));
}

// Read the saved tree back from storage and show its picture
function showSavedPreview() {
  const saved = loadCreation("tree");
  if (!saved || !saved.picture) return;

  savedPreview.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(saved.picture);
  savedCard.hidden = false;
}

function saveTree() {
  const ok = saveCreation("tree", {
    design: state,                         // every option and ornament position
    picture: svgToString(svg),             // the finished drawing, as SVG text
    savedAt: new Date().toISOString()
  });

  if (ok) {
    showStatus("Saved! Your tree is ready for the memory board ✨", false);
        Sound.play("save");
    showSavedPreview();
  } else {
    showStatus("Oops, we couldn't save. Your browser may be blocking storage, or it is full.", true);
  }
}

saveBtn.addEventListener("click", saveTree);

// Saved data is never trusted: we only accept values that really exist on this page
function restoreDesign(design) {
  const restored = freshState();

  for (const key in DEFAULTS) {
    const value = design[key];
    const optionExists = document.querySelector(`button[data-group="${key}"][data-value="${value}"]`);
    if (optionExists) restored[key] = value;
  }

  if (Array.isArray(design.ornaments)) {
    restored.ornaments = design.ornaments
      .filter(function (ornament) {
        return ornament
          && ORNAMENTS[ornament.type]
          && Number.isFinite(ornament.x)
          && Number.isFinite(ornament.y)
          && /^s\d+$/.test(ornament.id);
      })
      .slice(0, MAX_ORNAMENTS);
  }

  return restored;
}

// ---------- 12. START ----------
const savedTree = loadCreation("tree");
if (savedTree && savedTree.design) {
  state = restoreDesign(savedTree.design);
  showSavedPreview();
}

render();