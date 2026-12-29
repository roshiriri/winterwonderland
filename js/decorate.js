// Shared by the snowman, tree and cake pages.
// 1. newId() gives every decoration its own unique name tag.
// 2. enableDragging() lets decorations be grabbed, moved, selected and removed.

let idCounter = 0;

function newId() {
  return "s" + Date.now() + (idCounter++);      // digits only, and never repeated
}

// "config" describes this page:
//   svg      - the picture
//   layer    - the layer holding the decorations
//   getItems - a function returning the list of decorations
//   select   - a function called with an id (or null) when the selection changes
//   remove   - a function that removes the selected decoration
function enableDragging(config) {
  const svg = config.svg;
  const layer = config.layer;
  let dragging = null;     // while dragging: { item, element, offsetX, offsetY }

  // Convert a mouse/finger position on the SCREEN into a position inside the SVG picture
  function toSvgPoint(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }

  function findItem(id) {
    return config.getItems().find(function (item) {
      return item.id === id;
    });
  }

  // Move a decoration: update its data AND its on-screen position (without a full redraw)
  function moveItem(item, element, x, y) {
    item.x = clamp(x, -110, 410);
    item.y = clamp(y, 15, 385);
    element.setAttribute("transform", `translate(${item.x} ${item.y})`);
  }

  layer.addEventListener("pointerdown", function (event) {
    const element = event.target.closest(".sticker");
    if (!element) return;

    const item = findItem(element.dataset.id);
    if (!item) return;
    const point = toSvgPoint(event);

    dragging = {
      item: item,
      element: element,
      offsetX: point.x - item.x,     // where inside the decoration we grabbed it,
      offsetY: point.y - item.y      // so it doesn't "jump" to the pointer
    };

    config.select(item.id);
    element.setPointerCapture(event.pointerId);
    element.focus({ preventScroll: true });
    event.preventDefault();
  });

  layer.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    const point = toSvgPoint(event);
    moveItem(dragging.item, dragging.element,
             point.x - dragging.offsetX, point.y - dragging.offsetY);
  });

  ["pointerup", "pointercancel"].forEach(function (name) {
    layer.addEventListener(name, function () {
      dragging = null;
    });
  });

  // Tabbing onto a decoration with the keyboard selects it
  layer.addEventListener("focusin", function (event) {
    const element = event.target.closest(".sticker");
    if (element) config.select(element.dataset.id);
  });

  // Tapping empty picture space un-selects
  svg.addEventListener("pointerdown", function (event) {
    if (event.target.closest(".sticker")) return;
    config.select(null);
  });

  // Keyboard: arrow keys move the focused decoration, Delete removes it
  document.addEventListener("keydown", function (event) {
    const element = event.target.closest ? event.target.closest(".sticker") : null;
    if (!element) return;

    const item = findItem(element.dataset.id);
    if (!item) return;

    const step = event.shiftKey ? 15 : 5;
    const moves = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0],
      ArrowUp: [0, -step],   ArrowDown: [0, step]
    };

    if (moves[event.key]) {
      event.preventDefault();
      moveItem(item, element, item.x + moves[event.key][0], item.y + moves[event.key][1]);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      config.remove();
    }
  });
}