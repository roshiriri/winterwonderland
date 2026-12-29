// Which creations has this visitor saved? Mark their cards, and update the hint.
const keys = ["snowman", "tree", "cake"];
let savedCount = 0;

document.querySelectorAll(".card[data-creation]").forEach(function (card) {
  if (loadCreation(card.dataset.creation)) {
    card.classList.add("done");
    savedCount++;
  }
});

const hint = document.getElementById("board-hint");

if (savedCount === keys.length) {
  hint.textContent = "All three creations are saved. Your memory board is ready! ✨";
} else if (savedCount > 0) {
  hint.textContent = savedCount + " of 3 creations saved so far. You can make your board at any time.";
}

