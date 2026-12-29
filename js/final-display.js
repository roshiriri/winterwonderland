// ---------- 1. THE THREE CREATIONS ----------
const CREATIONS = {
  snowman: {
    name: "snowman", caption: "My snowman", alt: "My saved snowman",
    page: "snowman.html", cta: "Build your snowman",
    decos: ["snowflake", "star"]
  },
  tree: {
    name: "Christmas tree", caption: "My tree", alt: "My saved Christmas tree",
    page: "christmas-tree.html", cta: "Decorate your tree",
    decos: ["bauble", "star"]
  },
  cake: {
    name: "birthday cake", caption: "My cake", alt: "My saved birthday cake",
    page: "birthday-cake.html", cta: "Bake your cake",
    decos: ["sparkle", "heart"]
  }
};

// Little sticker drawings, each centred on (0, 0) inside a 36 x 36 box
const DECO_SHAPES = {
  snowflake: `<g stroke="#8fb4cf" stroke-width="3" stroke-linecap="round">
                <line x1="0" y1="-14" x2="0" y2="14"/>
                <line x1="-12.1" y1="-7" x2="12.1" y2="7"/>
                <line x1="-12.1" y1="7" x2="12.1" y2="-7"/>
              </g>
              <circle r="3.5" fill="#fff" stroke="#8fb4cf" stroke-width="2"/>`,
  star: `<polygon points="0,-16 3.8,-5.2 15.2,-4.9 6.1,2 9.4,12.9 0,6.4 -9.4,12.9 -6.1,2 -15.2,-4.9 -3.8,-5.2"
                  fill="#C9A45C" stroke="#a8843c" stroke-width="1.5" stroke-linejoin="round"/>`,
  bauble: `<circle cx="0" cy="3" r="11" fill="#9B2D45"/>
           <rect x="-3" y="-11" width="6" height="4" rx="1" fill="#C9A45C"/>
           <circle cx="-4" cy="0" r="2.5" fill="#fff" opacity="0.6"/>`,
  sparkle: `<path d="M0 -16 C2 -6 6 -2 16 0 C6 2 2 6 0 16 C-2 6 -6 2 -16 0 C-6 -2 -2 -6 0 -16 Z"
                  fill="#C9A45C" stroke="#a8843c" stroke-width="1.2" stroke-linejoin="round"/>`,
  heart: `<path d="M0 13 C-19 -2 -11 -15 0 -6 C11 -15 19 -2 0 13 Z" fill="#e06b86"
                stroke="#9B2D45" stroke-width="1.5" stroke-linejoin="round"/>`
};

// Where the two stickers of each frame go (top-right corner, and lower-left)
const DECO_POSITIONS = [
  "top: -16px; right: -16px; transform: rotate(14deg);",
  "bottom: 30px; left: -18px; transform: rotate(-12deg);"
];

// Fill one frame: the saved picture, or a friendly "not ready yet" box
function fillFrame(figure) {
  const key = figure.dataset.creation;
  const info = CREATIONS[key];
  const saved = loadCreation(key);

  if (saved && typeof saved.picture === "string") {
    figure.innerHTML = `<img src="${pictureToUrl(saved.picture)}" alt="${info.alt}">
                        <figcaption>${info.caption}</figcaption>`;
  } else {
    figure.innerHTML = `<div class="missing-box">
                          <p>Your ${info.name} isn't ready yet.</p>
                          <a class="btn" href="${info.page}">${info.cta}</a>
                        </div>
                        <figcaption>${info.caption}</figcaption>`;
  }

  // Stick on the decorations
  info.decos.forEach(function (name, index) {
    figure.insertAdjacentHTML("beforeend",
      `<svg class="deco" viewBox="-18 -18 36 36" style="${DECO_POSITIONS[index]}"
            aria-hidden="true">${DECO_SHAPES[name]}</svg>`);
  });
}

document.querySelectorAll(".memory[data-creation]").forEach(fillFrame);

// ---------- 2. THE VIDEO ----------
// YOUR featured video. Save the file as assets/video/greeting.mp4
// (If you give it a different name, change the name here.)
const FEATURED_VIDEO = "../assets/video/greeting.mp4";

// Set this to false if you DON'T want visitors to be able to use their own video
const ALLOW_OWN_VIDEO = true;

const videoFrame = document.getElementById("video-frame");
const video = document.getElementById("video");
const fileInput = document.getElementById("video-input");
const featuredBtn = document.getElementById("featured-btn");
const playBtn = document.getElementById("play-btn");
const seek = document.getElementById("seek");
const muteBtn = document.getElementById("mute-btn");
const saveBtn = document.getElementById("save-btn");
const statusLine = document.getElementById("status");

if (!ALLOW_OWN_VIDEO) {
  document.querySelectorAll(".own-video").forEach(function (element) {
    element.remove();
  });
}

let videoUrl = null;          // the temporary address of a visitor's own video
let usingOwnVideo = false;    // false = showing YOUR featured video

function setStatus(message, isError) {
  statusLine.textContent = message;
  statusLine.classList.toggle("error", Boolean(isError));
}

function setControlsEnabled(enabled) {
  playBtn.disabled = !enabled;
  seek.disabled = !enabled;
  muteBtn.disabled = !enabled;
}

// Point the <video> at a file and start loading it
function startVideo(url) {
  videoFrame.classList.add("has-video");
  setControlsEnabled(false);          // switched on again when the video is ready
  video.src = url;
  video.load();
  updatePlayButton();
}

function showFeaturedVideo() {
  usingOwnVideo = false;
  if (videoUrl) {
    URL.revokeObjectURL(videoUrl);
    videoUrl = null;
  }
  featuredBtn.hidden = true;
  setStatus("", false);
  startVideo(FEATURED_VIDEO);
}

// A visitor chose their own video (an optional extra)
fileInput.addEventListener("change", function () {
  const file = fileInput.files[0];
  fileInput.value = "";               // so choosing the same file again still works
  if (!file) return;

  if (!file.type.startsWith("video/")) {
    setStatus("That doesn't look like a video. Please choose a video file, like an MP4.", true);
    return;
  }

  // The video is NOT uploaded: the browser just points at the file on this device.
  if (videoUrl) URL.revokeObjectURL(videoUrl);
  videoUrl = URL.createObjectURL(file);
  usingOwnVideo = true;
  featuredBtn.hidden = false;
  setStatus("Your own video is ready. Press play! ✨", false);
  startVideo(videoUrl);
});

featuredBtn.addEventListener("click", showFeaturedVideo);

// The video is ready: switch the controls on, show the first frame
video.addEventListener("loadedmetadata", function () {
  seek.max = video.duration;
  video.currentTime = Math.min(0.1, video.duration / 2);
  setControlsEnabled(true);
});

// The video couldn't load
video.addEventListener("error", function () {
  videoFrame.classList.remove("has-video");     // brings back the "coming soon" card
  setControlsEnabled(false);

  if (usingOwnVideo) {
    setStatus("Your browser can't play that video. Try an MP4 video, or open this page in another browser.", true);
  } else {
    setStatus("", false);       // the card already says "coming soon": that's expected until you add the file
  }
});

// Play / pause
function updatePlayButton() {
  playBtn.textContent = video.paused ? "▶ Play" : "⏸ Pause";
}

function togglePlay() {
  if (video.paused) {
    video.play().catch(function () {
      setStatus("The browser didn't let the video start. Please press Play again.", true);
    });
  } else {
    video.pause();
  }
}

// While the video plays, background music (Stage 8) politely steps aside
function duckMusic(on) {
  if (typeof Sound !== "undefined") Sound.duck(on);
}

playBtn.addEventListener("click", togglePlay);
video.addEventListener("click", togglePlay);          // tapping the video works too
video.addEventListener("play", function () { updatePlayButton(); duckMusic(true); });
video.addEventListener("pause", function () { updatePlayButton(); duckMusic(false); });
video.addEventListener("ended", function () { updatePlayButton(); duckMusic(false); });

// Seek bar
video.addEventListener("timeupdate", function () {
  seek.value = video.currentTime;
});

seek.addEventListener("input", function () {
  video.currentTime = Number(seek.value);
});

// Sound on / off
muteBtn.addEventListener("click", function () {
  video.muted = !video.muted;
  muteBtn.textContent = video.muted ? "🔇 Sound off" : "🔊 Sound on";
});

// Start with YOUR video
showFeaturedVideo();

// ---------- 3. SAVE THE WHOLE BOARD AS A PICTURE ----------
// We paint the board onto a hidden <canvas> (a digital drawing surface), then download it.

function loadImage(url) {
  return new Promise(function (resolve) {
    const image = new Image();
    image.onload = function () { resolve(image); };
    image.onerror = function () { resolve(null); };      // a missing image is not a crash
    image.src = url;
  });
}

function drawBackdrop(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#BFD8E6");
  gradient.addColorStop(1, "#FFF8EE");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Snow dots in fixed positions
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (let i = 0; i < 90; i++) {
    const x = (i * 197) % width;
    const y = (i * 131) % height;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

// The white frame, with the current video picture (or an invitation) inside
function drawVideoFrame(ctx) {
  const outer = { x: 330, y: 300, w: 940, h: 560 };
  const inner = { x: outer.x + 16, y: outer.y + 16, w: outer.w - 32, h: outer.h - 32 };

  ctx.save();
  ctx.shadowColor = "rgba(47, 93, 80, 0.35)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#fff";
  ctx.fillRect(outer.x, outer.y, outer.w, outer.h);
  ctx.restore();

  ctx.fillStyle = "#1d2433";
  ctx.fillRect(inner.x, inner.y, inner.w, inner.h);

  if (video.videoWidth > 0 && video.readyState >= 2) {
    // Fit the video inside the frame without stretching it
    const scale = Math.min(inner.w / video.videoWidth, inner.h / video.videoHeight);
    const w = video.videoWidth * scale;
    const h = video.videoHeight * scale;
    ctx.drawImage(video, inner.x + (inner.w - w) / 2, inner.y + (inner.h - h) / 2, w, h);
  } else {
    ctx.fillStyle = "#FFF8EE";
    ctx.font = "600 44px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🎬 Your video goes here", inner.x + inner.w / 2, inner.y + inner.h / 2);
  }
}

// One Polaroid, centred on (cx, cy) and tilted by "angle" degrees
function drawPolaroid(ctx, image, cx, cy, angle, caption) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);

  ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#fff";
  ctx.fillRect(-150, -170, 300, 340);
  ctx.shadowColor = "transparent";

  // The picture, cropped to a centred square (the same crop as on the page)
  if (image) {
    const side = Math.min(image.width, image.height);
    const sx = (image.width - side) / 2;
    const sy = (image.height - side) / 2;
    ctx.drawImage(image, sx, sy, side, side, -134, -154, 268, 268);
  } else {
    ctx.fillStyle = "#eef4f8";
    ctx.fillRect(-134, -154, 268, 268);
    ctx.fillStyle = "#9B2D45";
    ctx.font = "600 26px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Not made yet", 0, -10);
  }

  // Washi tape
  ctx.fillStyle = "rgba(201, 190, 221, 0.85)";
  ctx.fillRect(-60, -188, 120, 34);

  // Caption
  ctx.fillStyle = "#2F5D50";
  ctx.font = "600 30px Fredoka, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(caption, 0, 150);

  ctx.restore();
}

function drawNote(ctx, cx, cy, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);

  ctx.fillStyle = "#FFF8EE";
  ctx.strokeStyle = "#C9A45C";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.roundRect(-150, -80, 300, 160, 20);
  ctx.fill();
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = "#9B2D45";
  ctx.font = "600 36px Fredoka, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Merry Christmas", 0, -8);
  ctx.fillText("& Happy Birthday", 0, 38);

  ctx.restore();
}

// "async" and "await" let us WAIT for things (like pictures loading) before carrying on
async function saveBoardPicture() {
  setStatus("Making your picture…", false);
  await document.fonts.ready;                    // wait until the fonts are ready

  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1150;
  const ctx = canvas.getContext("2d");

  drawBackdrop(ctx, canvas.width, canvas.height);
  drawVideoFrame(ctx);

  // Load the three saved pictures
  const keys = ["snowman", "tree", "cake"];
  const images = await Promise.all(keys.map(function (key) {
    const saved = loadCreation(key);
    if (saved && typeof saved.picture === "string") {
      return loadImage(pictureToUrl(saved.picture));
    }
    return Promise.resolve(null);
  }));

  drawPolaroid(ctx, images[0], 230, 215, -5, CREATIONS.snowman.caption);
  drawPolaroid(ctx, images[1], 1370, 215, 4, CREATIONS.tree.caption);
  drawPolaroid(ctx, images[2], 1370, 940, -3, CREATIONS.cake.caption);
  drawNote(ctx, 230, 940, 5);

  // Turn the canvas into a PNG file and start a download
  canvas.toBlob(function (blob) {
    if (!blob) {
      setStatus("Sorry, we couldn't make the picture.", true);
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-memory-board.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus("Your picture has been saved! 🎉", false);
        Sound.play("save");
  }, "image/png");
}

saveBtn.addEventListener("click", saveBoardPicture);