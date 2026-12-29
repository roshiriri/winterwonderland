// Check whether the visitor has asked their device to reduce motion
const reduceMotion = false;
// How many flakes? Fewer on small screens so phones stay smooth
const FLAKE_COUNT = window.innerWidth < 600 ? 25 : 185;

// A full-screen layer that will hold all the flakes
const snowLayer = document.createElement("div");
snowLayer.className = "snowfall-layer";
document.body.appendChild(snowLayer);

// Helper: a random number between min and max
function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

// Make ONE snowflake with random size, position and speed
function createSnowflake() {
  const flake = document.createElement("div");
  flake.className = "snowflake";

  const size = randomBetween(4, 10);
  flake.style.width = size + "px";
  flake.style.height = size + "px";
  flake.style.left = randomBetween(0, 100) + "vw";
  flake.style.opacity = randomBetween(0.5, 0.9);
  flake.style.animationDuration = randomBetween(9, 18) + "s";
  flake.style.animationDelay = "-" + randomBetween(0, 18) + "s";
  flake.style.setProperty("--drift", randomBetween(-40, 40) + "px");

  snowLayer.appendChild(flake);
}

// Make all the flakes (unless motion is reduced)
if (!reduceMotion) {
  for (let i = 0; i < FLAKE_COUNT; i++) {
    createSnowflake();
  }
}