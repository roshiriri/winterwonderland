// ---------- 1. STATE: everything that describes our cake ----------
const DEFAULTS = {
  layers: "2", shape: "round", size: "medium",
  flavour: "strawberry", frosting: "smooth", trim: "white",
  message: "Happy Birthday!", flame: "off", background: "party"
};

// The toppings list is created fresh each time (so two cakes never share one list)
function freshState() {
  return { ...DEFAULTS, toppings: [] };
}

let state = freshState();
let selectedId = null;       // which topping is selected (not saved)
let popNext = false;         // true only for the moment right after the candles are lit

// ---------- 2. CAKE DATA ----------
// side = the cake's side, top = a lighter top, edge = the outline
const FLAVOURS = {
  vanilla:    { side: "#f3e0b8", top: "#fbf1d9", edge: "#d9c08a" },
  strawberry: { side: "#f2a9b9", top: "#f9cdd6", edge: "#d97d93" },
  chocolate:  { side: "#8b5a45", top: "#a8745b", edge: "#5e3a2b" },
  mint:       { side: "#a9d9c2", top: "#cdeede", edge: "#7bb79c" },
  blueberry:  { side: "#aa9bd2", top: "#c9bee6", edge: "#8372b3" }
};

// The "trim" colour is used for drips, piped borders and the message
const TRIMS = {
  white:     { main: "#ffffff", edge: "#e0d7cc" },
  chocolate: { main: "#6b4331", edge: "#4a2d20" },
  cranberry: { main: "#9B2D45", edge: "#7a2236" },
  gold:      { main: "#d9b45f", edge: "#a8843c" }
};

const SIZES = { small: 0.8, medium: 1, large: 1.2 };

const LAYER_HEIGHT = 48;

// A font that exists on most devices. We avoid our web font here because a SAVED
// picture can't load web fonts, and we want live and saved pictures to match.
const TEXT_FONT = "'Arial Rounded MT Bold', 'Trebuchet MS', Verdana, sans-serif";

// ---------- 3. BACKGROUNDS ----------
// A table the cake stands on
function table(cloth, edge) {
  return `<rect x="-125" y="330" width="550" height="70" fill="${cloth}"/>
          <rect x="-125" y="330" width="550" height="7" fill="${edge}"/>`;
}

// A string of little flags across the top
function bunting() {
  const colours = ["#9B2D45", "#C9BEDD", "#C9A45C", "#BFD8E6", "#2F5D50"];
  let flags = "";
  for (let i = 0; i < 14; i++) {
    const t = (i + 0.5) / 14;                  // how far along the string (0 to 1)
    const x = -125 + 550 * t;
    const y = 40 + 140 * t * (1 - t);          // the string sags in the middle
    flags += `<polygon points="${x - 14},${y} ${x + 14},${y} ${x},${y + 30}"
                       fill="${colours[i % colours.length]}"/>`;
  }
  return `<path d="M-125 40 Q150 110 425 40" fill="none" stroke="#8a6d2b" stroke-width="1.5"/>${flags}`;
}

function balloon(x, y, colour) {
  return `<path d="M${x} ${y + 30} Q${x + 12} ${y + 90} ${x - 4} ${y + 150}"
                fill="none" stroke="#b9a8a8" stroke-width="1.5"/>
          <ellipse cx="${x}" cy="${y}" rx="22" ry="28" fill="${colour}"/>
          <polygon points="${x - 4},${y + 33} ${x + 4},${y + 33} ${x},${y + 27}" fill="${colour}"/>
          <ellipse cx="${x - 8}" cy="${y - 10}" rx="5" ry="9" fill="#fff" opacity="0.35"/>`;
}

// "BACKGROUNDS" comes from scenes.js. We reuse its night and day scenes and add a table.
const CAKE_BACKGROUNDS = {
  party: `<defs>
            <linearGradient id="wall-party" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#E3D9F1"/><stop offset="1" stop-color="#F9EEF3"/>
            </linearGradient>
          </defs>
          <rect x="-125" y="0" width="550" height="400" fill="url(#wall-party)"/>
          ${bunting()}
          ${balloon(-75, 190, "#f4b6c2")}
          ${balloon(-30, 230, "#BFD8E6")}
          ${balloon(350, 200, "#C9A45C")}
          ${balloon(395, 245, "#C9BEDD")}
          ${table("#FFF8EE", "#e6d8c0")}`,

  blush: `<defs>
            <linearGradient id="wall-blush" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#fbe0e6"/><stop offset="1" stop-color="#fff3ee"/>
            </linearGradient>
            <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse">
              <circle cx="9" cy="9" r="3" fill="#f4b6c2" opacity="0.5"/>
              <circle cx="27" cy="27" r="3" fill="#C9BEDD" opacity="0.5"/>
            </pattern>
          </defs>
          <rect x="-125" y="0" width="550" height="400" fill="url(#wall-blush)"/>
          <rect x="-125" y="0" width="550" height="330" fill="url(#dots)"/>
          ${table("#ffffff", "#f0cfd6")}`,

  night: `${BACKGROUNDS.night}${table("#5b3f56", "#3f2a3b")}`,
  day:   `${BACKGROUNDS.day}${table("#b98a62", "#8f6544")}`
};

// ---------- 4. LAYER GEOMETRY ----------
// The cake is drawn with the bottom of its lowest layer at (0, 0), growing UPWARDS.
// Each layer is narrower than the one below (78% of its width), like a celebration cake.
// rx = half-width, ry = how "tilted" the top looks, yb = bottom height, yt = top height.
function getLayers() {
  const layers = [];
  const count = Number(state.layers);

  for (let i = 0; i < count; i++) {
    const rx = 85 * Math.pow(0.78, i);
    layers.push({
      rx: rx,
      ry: rx * 0.2,
      yb: -i * LAYER_HEIGHT,
      yt: -(i + 1) * LAYER_HEIGHT
    });
  }
  return layers;
}

// Where is the FRONT edge of a layer's top (or bottom) at horizontal position x?
function frontEdge(yCentre, rx, ry, x) {
  if (state.shape === "square") return yCentre + ry;
  const ratio = Math.min(Math.abs(x) / rx, 0.999);
  return yCentre + ry * Math.sqrt(1 - ratio * ratio);
}

// A row of round blobs along the front edge: the "piped border"
function scallops(yCentre, rx, ry, radius, trim) {
  const round = state.shape === "round";
  const length = round ? Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) : 2 * rx;
  const count = Math.max(6, Math.round(length / (radius * 1.6)));

  let out = "";
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);                                          // 0 (left) to 1 (right)
    const x = round ? -rx * Math.cos(Math.PI * t) : -rx + 2 * rx * t;
    const y = round ? yCentre + ry * Math.sin(Math.PI * t) : yCentre + ry;
    out += `<circle cx="${x}" cy="${y}" r="${radius}" fill="${trim.main}"
                    stroke="${trim.edge}" stroke-width="1"/>`;
  }
  return out;
}

// ---------- 5. DRAWING THE CAKE ----------
// Text typed by a person must be made "safe" before it goes into our drawing
function escapeText(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function drawLayer(layer, flavour, trim) {
  const { rx, ry, yb, yt } = layer;
  const round = state.shape === "round";
  const drippy = state.frosting === "drip";
  let parts = "";

  // 1. The side of the cake
  if (round) {
    parts += `<path d="M${-rx} ${yt} L${-rx} ${yb} A${rx} ${ry} 0 0 0 ${rx} ${yb} L${rx} ${yt} Z"
                    fill="${flavour.side}" stroke="${flavour.edge}" stroke-width="1.5" stroke-linejoin="round"/>`;
  } else {
    parts += `<rect x="${-rx}" y="${yt + ry}" width="${2 * rx}" height="${yb - yt}" rx="5"
                    fill="${flavour.side}" stroke="${flavour.edge}" stroke-width="1.5"/>`;
  }

  // 2. The top (in the trim colour when the cake is drippy)
  const topFill = drippy ? trim.main : flavour.top;
  const topEdge = drippy ? trim.edge : flavour.edge;
  if (round) {
    parts += `<ellipse cx="0" cy="${yt}" rx="${rx}" ry="${ry}" fill="${topFill}"
                      stroke="${topEdge}" stroke-width="1.5"/>`;
  } else {
    parts += `<polygon points="${-rx},${yt + ry} ${rx},${yt + ry} ${rx * 0.9},${yt - ry} ${-rx * 0.9},${yt - ry}"
                       fill="${topFill}" stroke="${topEdge}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }

  // 3. Frosting details
  if (drippy) {
    // A thick line along the front edge, with drips hanging down from it
    const rim = round
      ? `M${-rx} ${yt} A${rx} ${ry} 0 0 0 ${rx} ${yt}`
      : `M${-rx} ${yt + ry} L${rx} ${yt + ry}`;
    parts += `<path d="${rim}" fill="none" stroke="${trim.main}" stroke-width="7" stroke-linecap="round"/>`;

    const lengths = [12, 22, 15, 20, 11, 18, 14];      // drips of different lengths
    const count = Math.max(4, Math.round(rx / 14));
    for (let i = 0; i < count; i++) {
      const x = -rx * 0.86 + rx * 1.72 * (i / (count - 1));
      const edgeY = frontEdge(yt, rx, ry, x);
      const length = lengths[i % lengths.length];
      parts += `<rect x="${x - 4.5}" y="${edgeY - 3}" width="9" height="${length + 3}" rx="4.5"
                      fill="${trim.main}"/>`;
    }
  }

  if (state.frosting === "ruffle") {
    parts += scallops(yt, rx, ry, 6, trim);       // along the top edge
    parts += scallops(yb, rx, ry, 5, trim);       // along the bottom edge
  }

  return parts;
}

// The message, written on the front of the bottom layer
function drawMessage(bottom, trim) {
  const text = state.message.trim();
  if (!text) return "";

  // Longer messages get smaller letters so they always fit
  const fontSize = Math.min(18, (bottom.rx * 1.6) / (text.length * 0.62));
  const middle = bottom.yt + bottom.ry + LAYER_HEIGHT * 0.62;      // a bit below the top edge

  // Chocolate writing on a chocolate cake would be invisible: use white instead
  const colour = state.trim === "chocolate" && state.flavour === "chocolate" ? "#ffffff" : trim.main;

  return `<text x="0" y="${middle + fontSize * 0.35}" text-anchor="middle"
                font-family="${TEXT_FONT}" font-weight="700" font-size="${fontSize}"
                fill="${colour}" stroke="${trim.edge}" stroke-width="0.6">${escapeText(text)}</text>`;
}

function drawCake() {
  const flavour = FLAVOURS[state.flavour];
  const trim = TRIMS[state.trim];
  const scale = SIZES[state.size];
  const layers = getLayers();
  const bottom = layers[0];

  // The plate (with a soft shadow underneath)
  let parts = `<ellipse cx="0" cy="8" rx="${bottom.rx + 24}" ry="${bottom.ry + 10}" fill="#d9ccc4" opacity="0.6"/>
               <ellipse cx="0" cy="3" rx="${bottom.rx + 22}" ry="${bottom.ry + 9}"
                        fill="#fff" stroke="#e2d5cc" stroke-width="2"/>
               <ellipse cx="0" cy="3" rx="${bottom.rx + 10}" ry="${bottom.ry + 4}" fill="#faf5ef"/>`;

  // Bottom layer first, so higher layers are drawn on top
  layers.forEach(function (layer) {
    parts += drawLayer(layer, flavour, trim);
  });

  parts += drawMessage(bottom, trim);

  // Stand the cake on the table (x = 150, y = 336) and apply the size
  return `<g transform="translate(150 336) scale(${scale})">${parts}</g>`;
}

// ---------- 6. TOPPINGS: loose decorations (each drawn centred on 0, 0) ----------
const STAR_SHAPE = `<polygon points="0,-16 3.8,-5.2 15.2,-4.9 6.1,2 9.4,12.9 0,6.4 -9.4,12.9 -6.1,2 -15.2,-4.9 -3.8,-5.2"
                             fill="#C9A45C" stroke="#a8843c" stroke-width="1.5" stroke-linejoin="round"/>`;

const BOW_SHAPE = `<path d="M-3 4 L-12 24 L-4 20 L0 26 Z" fill="#7a2236"/>
                   <path d="M3 4 L12 24 L4 20 L0 26 Z" fill="#7a2236"/>
                   <path d="M0 0 C-14 -20 -30 -8 -22 4 C-16 12 -6 6 0 0 Z" fill="#9B2D45" stroke="#7a2236" stroke-width="1.5"/>
                   <path d="M0 0 C14 -20 30 -8 22 4 C16 12 6 6 0 0 Z" fill="#9B2D45" stroke="#7a2236" stroke-width="1.5"/>
                   <circle cx="0" cy="0" r="5" fill="#b84a62"/>`;

// A flame whose base sits at (0, 0). It pops, flickers and glows (see activity.css).
function flameMarkup() {
  const wrapClass = popNext ? "flame-wrap pop" : "flame-wrap";    // "pop" only right after lighting
  return `<g transform="translate(0 -16)">
            <circle class="flame-glow" cx="0" cy="-11" r="15" fill="#FFD27A" opacity="0.35"/>
            <g class="${wrapClass}"><g class="flame">
              <path d="M0 -24 C-3 -16 -7 -12 -7 -6 C-7 -1 -4 2 0 2 C4 2 7 -1 7 -6 C7 -12 3 -16 0 -24 Z" fill="#FFB347"/>
              <path d="M0 -14 C-2 -10 -4 -8 -4 -5 C-4 -2 -2 0 0 0 C2 0 4 -2 4 -5 C4 -8 2 -10 0 -14 Z" fill="#FFE9A8"/>
            </g></g>
          </g>`;
}

// One candle in any colour, with a flame on top when the candles are lit
function candleShape(colour) {
  const flame = state.flame === "on" ? flameMarkup() : "";
  return `<rect x="-3.5" y="-12" width="7" height="24" rx="2" fill="${colour}"
                stroke="rgba(0,0,0,0.15)" stroke-width="1"/>
          <path d="M-3.5 -6 L3.5 -9 M-3.5 0 L3.5 -3 M-3.5 6 L3.5 3" stroke="#fff" stroke-width="2" opacity="0.7"/>
          <line x1="0" y1="-12" x2="0" y2="-16" stroke="#5b4636" stroke-width="1.2" stroke-linecap="round"/>
          ${flame}`;
}

const CANDLE_COLOURS = {
  candlePink: "#f4b6c2",
  candleBlue: "#8fc4e8",
  candleGold: "#e8c872"
};

const TOPPINGS = {
  strawberry: `<path d="M0 13 C-13 9 -14 -6 -9 -9 C-4 -12 4 -12 9 -9 C14 -6 13 9 0 13 Z"
                     fill="#d94862" stroke="#a82f47" stroke-width="1.2" stroke-linejoin="round"/>
               <path d="M-7 -10 L0 -6 L7 -10 L3 -14 L0 -10 L-3 -14 Z" fill="#3b7365"/>
               <g fill="#ffe6a0">
                 <circle cx="-4" cy="-2" r="1"/><circle cx="3" cy="-3" r="1"/><circle cx="0" cy="3" r="1"/>
                 <circle cx="-5" cy="5" r="1"/><circle cx="5" cy="4" r="1"/>
               </g>`,
  cherries: `<path d="M-6 1 Q-5 -8 0 -13 M6 3 Q4 -8 0 -13" fill="none" stroke="#5b7a3a"
                   stroke-width="1.6" stroke-linecap="round"/>
             <ellipse cx="2" cy="-12" rx="5" ry="2.5" fill="#3b7365" transform="rotate(-20 2 -12)"/>
             <circle cx="-6" cy="7" r="6.5" fill="#9B2D45"/>
             <circle cx="6" cy="9" r="6.5" fill="#b0334f"/>
             <circle cx="-8" cy="5" r="1.8" fill="#fff" opacity="0.55"/>
             <circle cx="4" cy="7" r="1.8" fill="#fff" opacity="0.55"/>`,
  sprinkles: `<g stroke-width="3" stroke-linecap="round">
                <line x1="-12" y1="-4" x2="-8" y2="-7" stroke="#f08aa0"/>
                <line x1="-4" y1="-9" x2="1" y2="-8" stroke="#8fc4e8"/>
                <line x1="6" y1="-6" x2="10" y2="-9" stroke="#e8c872"/>
                <line x1="-9" y1="3" x2="-4" y2="5" stroke="#9ad6b0"/>
                <line x1="0" y1="0" x2="4" y2="-3" stroke="#c9b8f0"/>
                <line x1="8" y1="4" x2="12" y2="7" stroke="#f08aa0"/>
                <line x1="-3" y1="9" x2="2" y2="8" stroke="#e8c872"/>
                <line x1="-14" y1="7" x2="-12" y2="11" stroke="#8fc4e8"/>
                <line x1="11" y1="-1" x2="14" y2="1" stroke="#9ad6b0"/>
              </g>`,
  bow: `<g transform="translate(0 -4) scale(0.7)">${BOW_SHAPE}</g>`,
  star: STAR_SHAPE,
  crown: `<path d="M-12 8 L-14 -8 L-6 -1 L0 -11 L6 -1 L14 -8 L12 8 Z" fill="#d9b45f"
                stroke="#a8843c" stroke-width="1.5" stroke-linejoin="round"/>
          <rect x="-12" y="4" width="24" height="4" fill="#a8843c"/>
          <circle cx="-14" cy="-9" r="2.2" fill="#9B2D45"/>
          <circle cx="0" cy="-12" r="2.2" fill="#9B2D45"/>
          <circle cx="14" cy="-9" r="2.2" fill="#9B2D45"/>`,
  heart: `<path d="M0 12 C-18 -2 -10 -14 0 -6 C10 -14 18 -2 0 12 Z" fill="#e06b86"
                stroke="#9B2D45" stroke-width="1.5" stroke-linejoin="round"/>`,
  flower: `<g fill="#fff" stroke="#e6d8c0" stroke-width="1">
             <ellipse cx="0" cy="-8" rx="4" ry="7"/>
             <ellipse cx="0" cy="-8" rx="4" ry="7" transform="rotate(60)"/>
             <ellipse cx="0" cy="-8" rx="4" ry="7" transform="rotate(120)"/>
             <ellipse cx="0" cy="-8" rx="4" ry="7" transform="rotate(180)"/>
             <ellipse cx="0" cy="-8" rx="4" ry="7" transform="rotate(240)"/>
             <ellipse cx="0" cy="-8" rx="4" ry="7" transform="rotate(300)"/>
           </g>
           <circle cx="0" cy="0" r="4.5" fill="#f2c14e"/>`
};

const ALL_TOPPING_TYPES = Object.keys(CANDLE_COLOURS).concat(Object.keys(TOPPINGS));
const MAX_TOPPINGS = 40;

function toppingMarkup(type) {
  // Candles are drawn by a function (their flame depends on the state)
  if (CANDLE_COLOURS[type]) return candleShape(CANDLE_COLOURS[type]);
  return TOPPINGS[type];
}

// A new topping starts somewhere on top of the cake; the visitor then drags it
function makeTopping(type) {
  const layers = getLayers();
  const top = layers[layers.length - 1];          // the highest layer
  const scale = SIZES[state.size];
  const lift = type.startsWith("candle") ? 14 : 6;   // candles stand UP from the surface

  return {
    id: newId(),
    type: type,
    x: 150 + randomInRange(-top.rx * 0.6, top.rx * 0.6) * scale,
    y: 336 + (top.yt + randomInRange(-top.ry * 0.4, top.ry * 0.4) - lift) * scale
  };
}

function drawToppings() {
  return state.toppings
    .map(function (topping) {
      return `<g class="sticker" data-id="${topping.id}" tabindex="0" role="button"
                  aria-label="${topping.type} decoration"
                  transform="translate(${topping.x} ${topping.y})">
                <circle class="ring" r="26" fill="transparent"
                        stroke="#C9A45C" stroke-width="2" stroke-dasharray="4 4"/>
                <g transform="scale(1.25)">${toppingMarkup(topping.type)}</g>
              </g>`;
    })
    .join("");
}

// ---------- 7. RENDER ----------
const svg = document.getElementById("cake-svg");
const messageInput = document.getElementById("message-input");
const removeBtn = document.getElementById("remove-btn");

const layersOnPage = {
  background: document.getElementById("background-layer"),
  cake: document.getElementById("cake-layer"),
  toppings: document.getElementById("toppings-layer")
};

function render() {
  layersOnPage.background.innerHTML = CAKE_BACKGROUNDS[state.background];
  layersOnPage.cake.innerHTML = drawCake();
  layersOnPage.toppings.innerHTML = drawToppings();
  popNext = false;                       // the "pop" has now been drawn: don't repeat it
  updateButtons();
  updateSelection();

  // Keep the text box in step with the state (for "Start over" and for loading)
  if (messageInput.value !== state.message) {
    messageInput.value = state.message;
  }
}

function updateButtons() {
  document.querySelectorAll("button[data-group]").forEach(function (button) {
    const isSelected = state[button.dataset.group] === button.dataset.value;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", isSelected);
  });
}

// Show the dashed ring on the selected topping, and enable/disable "Remove selected"
function updateSelection() {
  layersOnPage.toppings.querySelectorAll(".sticker").forEach(function (element) {
    element.classList.toggle("selected", element.dataset.id === selectedId);
  });
  removeBtn.disabled = selectedId === null;
}

// ---------- 8. OPTION BUTTONS ----------
const panel = document.getElementById("panel");

panel.addEventListener("click", function (event) {
  // A topping button? ("data-add" tells us which kind)
  const addButton = event.target.closest("button[data-add]");
  if (addButton) {
    addTopping(addButton.dataset.add);
    return;
  }

  // An ordinary option button? ("data-group" and "data-value")
  const button = event.target.closest("button[data-group]");
  if (!button) return;

  // Lighting the candles? Remember to play the "pop" animation.
  if (button.dataset.group === "flame" && button.dataset.value === "on" && state.flame !== "on") {
    popNext = true;
  }

  state[button.dataset.group] = button.dataset.value;
  render();
});

// Every time a letter is typed in the message box
messageInput.addEventListener("input", function () {
  state.message = messageInput.value;
  render();
});

function addTopping(type) {
  if (state.toppings.length >= MAX_TOPPINGS) return;
  const topping = makeTopping(type);
  state.toppings.push(topping);
  selectedId = topping.id;
  render();
}

function removeSelected() {
  if (selectedId === null) return;
  state.toppings = state.toppings.filter(function (topping) {
    return topping.id !== selectedId;
  });
  selectedId = null;
  render();
}

removeBtn.addEventListener("click", removeSelected);

document.getElementById("clear-btn").addEventListener("click", function () {
  state.toppings = [];
  selectedId = null;
  render();
});

// "Surprise me": random value for every option group, plus a few toppings
function randomise() {
  const wasLit = state.flame === "on";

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

  if (!wasLit && state.flame === "on") popNext = true;

  // 2 to 4 candles, plus 2 to 4 other toppings
  const candles = Object.keys(CANDLE_COLOURS);
  const others = Object.keys(TOPPINGS);
  state.toppings = [];

  const candleCount = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < candleCount; i++) {
    state.toppings.push(makeTopping(candles[Math.floor(Math.random() * candles.length)]));
  }
  const otherCount = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < otherCount; i++) {
    state.toppings.push(makeTopping(others[Math.floor(Math.random() * others.length)]));
  }

  selectedId = null;
  render();          // (the message is left alone)
}

document.getElementById("randomise-btn").addEventListener("click", randomise);

document.getElementById("reset-btn").addEventListener("click", function () {
  state = freshState();
  selectedId = null;
  render();
});

// ---------- 9. DRAGGING TOPPINGS ----------
// The dragging code now lives in decorate.js (shared with the snowman and the tree)
enableDragging({
  svg: svg,
  layer: layersOnPage.toppings,
  getItems: function () { return state.toppings; },
  select: function (id) { selectedId = id; updateSelection(); },
  remove: removeSelected
});

// ---------- 10. SAVING AND LOADING ----------
const saveBtn = document.getElementById("save-btn");
const saveStatus = document.getElementById("save-status");
const savedCard = document.getElementById("saved-card");
const savedPreview = document.getElementById("saved-preview");

function showStatus(message, isError) {
  saveStatus.textContent = message;
  saveStatus.classList.toggle("error", Boolean(isError));
}

// Read the saved cake back from storage and show its picture
function showSavedPreview() {
  const saved = loadCreation("cake");
  if (!saved || !saved.picture) return;

  savedPreview.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(saved.picture);
  savedCard.hidden = false;
}

function saveCake() {
  const ok = saveCreation("cake", {
    design: state,                         // every option, the message and topping positions
    picture: svgToString(svg),             // the finished drawing, as SVG text
    savedAt: new Date().toISOString()
  });

  if (ok) {
    showStatus("Saved! Your cake is ready for the memory board ✨", false);
        Sound.play("save");
    showSavedPreview();
  } else {
    showStatus("Oops, we couldn't save. Your browser may be blocking storage, or it is full.", true);
  }
}

saveBtn.addEventListener("click", saveCake);

// Saved data is never trusted: we only accept values that really exist on this page
function restoreDesign(design) {
  const restored = freshState();

  for (const key in DEFAULTS) {
    if (key === "message") continue;      // the message is text, not a button: handled below
    const value = design[key];
    const optionExists = document.querySelector(`button[data-group="${key}"][data-value="${value}"]`);
    if (optionExists) restored[key] = value;
  }

  if (typeof design.message === "string") {
    restored.message = design.message.slice(0, 20);
  }

  if (Array.isArray(design.toppings)) {
    restored.toppings = design.toppings
      .filter(function (topping) {
        return topping
          && ALL_TOPPING_TYPES.includes(topping.type)
          && Number.isFinite(topping.x)
          && Number.isFinite(topping.y)
          && /^s\d+$/.test(topping.id);
      })
      .slice(0, MAX_TOPPINGS);
  }

  return restored;
}

// ---------- 11. START ----------
const savedCake = loadCreation("cake");
if (savedCake && savedCake.design) {
  state = restoreDesign(savedCake.design);
  showSavedPreview();
}

render();

