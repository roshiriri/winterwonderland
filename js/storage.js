// Shared helpers used by every activity page.
// Everything is saved under names starting with "wonderland:" so we never
// clash with anything else stored by this website.
const STORAGE_PREFIX = "wonderland:";

// Save any data (an object, list, text...) under a name. Returns true or false.
function saveCreation(name, data) {
  try {
    localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(data));
    return true;
  } catch (error) {
    // Storage can be full, or blocked by the browser. Don't crash: report it.
    console.warn("Could not save " + name, error);
    return false;
  }
}

// Load saved data by name. Returns null if there is nothing (or it is unreadable).
function loadCreation(name) {
  try {
    const text = localStorage.getItem(STORAGE_PREFIX + name);
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.warn("Could not load " + name, error);
    return null;
  }
}

// Turn a drawing on the page into SVG text we can store and show later.
function svgToString(svgElement) {
  const clone = svgElement.cloneNode(true);           // work on a copy

  // The dashed "selected" rings are only for editing: leave them out
  clone.querySelectorAll(".ring").forEach(function (ring) {
    ring.remove();
  });

  // A standalone SVG needs these to display properly in an <img>
  const box = svgElement.viewBox.baseVal;
  clone.removeAttribute("id");
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", box.width);
  clone.setAttribute("height", box.height);

  return new XMLSerializer().serializeToString(clone);
}



// Small maths helpers used by several pages
function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}


// Turn saved SVG text into something an <img> tag can show
function pictureToUrl(svgText) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
}