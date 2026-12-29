// Backgrounds shared by the activity pages.
// The picture runs from x = -125 to x = 425, with the main subject in the middle (x = 150).

// A few fixed snow dots so even a saved picture looks snowy
const SNOW_DOTS = [
  [-110, 120, 2], [-100, 50, 2], [-95, 230, 2], [-70, 140, 3], [-60, 300, 3], [-40, 70, 2], [-20, 190, 2],
  [30, 40, 2], [40, 200, 2], [60, 300, 3], [80, 110, 3], [110, 160, 2], [120, 60, 2], [180, 95, 2],
  [200, 30, 3], [220, 230, 2], [240, 180, 3], [260, 120, 2], [270, 260, 2],
  [300, 310, 2], [310, 60, 3], [330, 230, 3], [350, 150, 2], [370, 290, 2], [390, 90, 2], [400, 200, 2]
];

function snowDots() {
  return SNOW_DOTS.map(function (dot) {
    return `<circle cx="${dot[0]}" cy="${dot[1]}" r="${dot[2]}" fill="#fff" opacity="0.9"/>`;
  }).join("");
}

// A sky rectangle covering the whole wide picture
function sky(fill) {
  return `<rect x="-125" y="0" width="550" height="400" fill="${fill}"/>`;
}

function ground(colour) {
  return `<ellipse cx="150" cy="400" rx="420" ry="56" fill="${colour}"/>`;
}

function pine(x, y, size) {
  return `<g transform="translate(${x} ${y}) scale(${size})">
            <rect x="-4" y="0" width="8" height="14" fill="#8a5a3c"/>
            <polygon points="0,-62 -24,-22 24,-22" fill="#2F5D50"/>
            <polygon points="0,-42 -30,2 30,2" fill="#3b7365"/>
          </g>`;
}

const BACKGROUNDS = {
  day: `<defs>
          <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#BFD8E6"/><stop offset="1" stop-color="#FFF8EE"/>
          </linearGradient>
        </defs>
        ${sky("url(#sky-day)")}
        <ellipse cx="70" cy="65" rx="34" ry="12" fill="#fff" opacity="0.8"/>
        <ellipse cx="90" cy="55" rx="22" ry="12" fill="#fff" opacity="0.8"/>
        <ellipse cx="225" cy="95" rx="30" ry="10" fill="#fff" opacity="0.7"/>
        <ellipse cx="-60" cy="100" rx="34" ry="11" fill="#fff" opacity="0.75"/>
        <ellipse cx="-40" cy="90" rx="22" ry="11" fill="#fff" opacity="0.75"/>
        <ellipse cx="350" cy="60" rx="36" ry="12" fill="#fff" opacity="0.8"/>
        <ellipse cx="372" cy="50" rx="22" ry="12" fill="#fff" opacity="0.8"/>
        <ellipse cx="310" cy="140" rx="28" ry="9" fill="#fff" opacity="0.65"/>
        <ellipse cx="-30" cy="372" rx="200" ry="38" fill="#f3f8fb"/>
        <ellipse cx="330" cy="378" rx="200" ry="34" fill="#f3f8fb"/>
        ${snowDots()}
        ${ground("#e8f1f8")}`,

  night: `<defs>
            <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#1f2a4a"/><stop offset="1" stop-color="#4a4f7d"/>
            </linearGradient>
          </defs>
          ${sky("url(#sky-night)")}
          <circle cx="330" cy="70" r="24" fill="#F1E3C8"/>
          <circle cx="322" cy="64" r="4" fill="#e6d3ad"/>
          <circle cx="337" cy="78" r="5" fill="#e6d3ad"/>
          <g fill="#FFF8EE">
            <circle cx="-100" cy="180" r="2"/><circle cx="-90" cy="60" r="2"/><circle cx="-50" cy="120" r="1.5"/>
            <circle cx="-10" cy="30" r="2"/><circle cx="20" cy="110" r="2"/><circle cx="40" cy="50" r="2"/>
            <circle cx="60" cy="150" r="1.5"/><circle cx="95" cy="90" r="1.5"/><circle cx="120" cy="130" r="1.5"/>
            <circle cx="150" cy="40" r="2.5"/><circle cx="190" cy="110" r="1.5"/><circle cx="270" cy="160" r="2"/>
            <circle cx="260" cy="30" r="1.5"/><circle cx="300" cy="20" r="2"/><circle cx="380" cy="130" r="2"/>
            <circle cx="410" cy="50" r="1.5"/><circle cx="350" cy="190" r="1.5"/>
          </g>
          <ellipse cx="-30" cy="372" rx="200" ry="38" fill="#7f8cb6"/>
          <ellipse cx="330" cy="378" rx="200" ry="34" fill="#7f8cb6"/>
          ${snowDots()}
          ${ground("#c9d6ec")}`,

  forest: `${sky("#dbe8ef")}
           <ellipse cx="150" cy="372" rx="330" ry="40" fill="#eef5f9"/>
           ${pine(-80, 345, 1.1)}
           ${pine(-30, 350, 0.75)}
           ${pine(40, 345, 1)}
           ${pine(88, 350, 0.7)}
           ${pine(215, 352, 0.75)}
           ${pine(258, 347, 1.1)}
           ${pine(330, 349, 0.8)}
           ${pine(385, 346, 1.2)}
           ${snowDots()}
           ${ground("#e8f1f8")}`,

  sunset: `<defs>
             <linearGradient id="sky-sunset" x1="0" y1="0" x2="0" y2="1">
               <stop offset="0" stop-color="#C9BEDD"/>
               <stop offset="0.55" stop-color="#f4b6c2"/>
               <stop offset="1" stop-color="#F1E3C8"/>
             </linearGradient>
           </defs>
           ${sky("url(#sky-sunset)")}
           <circle cx="300" cy="335" r="42" fill="#FFE9C2" opacity="0.95"/>
           <ellipse cx="-30" cy="372" rx="200" ry="38" fill="#e9d9ef"/>
           <ellipse cx="330" cy="378" rx="190" ry="34" fill="#eedbe9"/>
           ${snowDots()}
           ${ground("#f6e4ec")}`
};