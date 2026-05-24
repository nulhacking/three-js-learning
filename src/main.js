import { Game } from "./game/Game.js";

const canvas = document.getElementById("webgl-canvas");
const game = new Game(canvas);

const loadingScreen = document.getElementById("loading-screen");
const progressFill = document.querySelector(".progress-fill");
const instructions = document.getElementById("instructions");

let progress = 0;
const loadInterval = setInterval(() => {
  progress += Math.random() * 30 + 10;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loadInterval);
    setTimeout(() => {
      loadingScreen.classList.add("hidden");
      // Auto-start after loading screen disappears
      setTimeout(() => {
        startGame();
      }, 2000);
    }, 300);
  }
  progressFill.style.width = progress + "%";
}, 200);

function startGame() {
  instructions.classList.add("hidden");
  game.start();
}

instructions.addEventListener("click", startGame);
instructions.addEventListener("touchstart", startGame);
document.addEventListener("keydown", () => {
  if (!instructions.classList.contains("hidden")) {
    startGame();
  }
});
