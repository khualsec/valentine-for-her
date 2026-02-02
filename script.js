const screenQuestion = document.getElementById("screenQuestion");
const screenLoader = document.getElementById("screenLoader");
const screenResult = document.getElementById("screenResult");

const buttonArea = document.getElementById("buttonArea");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");

const resultVideo = document.getElementById("resultVideo");

const envelope = document.getElementById("envelope");
const openBtn = document.getElementById("openBtn");
const closeBtn = document.getElementById("closeBtn");
const againBtn = document.getElementById("againBtn");


/* NO button escape logic */
let escapeCount = 0;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function tuneNoButton() {
  // Shrinking hitbox
  const scale = clamp(1 - escapeCount * 0.06, 0.45, 1);
  const fontSize = clamp(18 - escapeCount * 0.7, 10, 18);
  const padY = clamp(10 - escapeCount * 0.35, 4, 10);
  const padX = clamp(22 - escapeCount * 0.9, 8, 22);

  // Speed ramps: transition duration gets shorter
  const dur = clamp(140 - escapeCount * 8, 40, 140);

  noBtn.style.fontSize = `${fontSize}px`;
  noBtn.style.padding = `${padY}px ${padX}px`;
  noBtn.style.transition = `left ${dur}ms linear, top ${dur}ms linear, transform ${dur}ms linear`;

  return { scale, dur };
}

function moveNoButton(scale = 1) {
  const areaRect = buttonArea.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const padding = 6;

  const maxX = Math.max(padding, areaRect.width - btnRect.width - padding);
  const maxY = Math.max(padding, areaRect.height - btnRect.height - padding);

  const x = Math.floor(Math.random() * (maxX - padding + 1)) + padding;
  const y = Math.floor(Math.random() * (maxY - padding + 1)) + padding;

  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
  noBtn.style.right = "auto";
  noBtn.style.transform = `translate(0, 0) scale(${scale})`;
}

function escapeNo() {
  escapeCount++;
  const { scale } = tuneNoButton();
  moveNoButton(scale);
}


function showLoaderThenResult() {
  screenQuestion.setAttribute("aria-hidden", "true");
  screenLoader.removeAttribute("aria-hidden");

  // close envelope each time we arrive
  if (envelope) {
    envelope.classList.remove("open");
    envelope.classList.add("close");
  }

  window.setTimeout(() => {
    screenLoader.setAttribute("aria-hidden", "true");
    screenResult.removeAttribute("aria-hidden");

    try {
      resultVideo.play();
    } catch (e) {
      // ignore autoplay issues
    }
  }, 2200);
}

function resetToStart() {
  screenResult.setAttribute("aria-hidden", "true");
  screenQuestion.removeAttribute("aria-hidden");

  // No always stays "No"
  noBtn.textContent = "No";

  // Reset events
  escapeCount = 0;
  noBtn.style.fontSize = "";
  noBtn.style.padding = "";
  noBtn.style.transition = "";
  noBtn.style.transform = "";

  // IMPORTANT: let CSS control default YES/NO positions again
  yesBtn.style.left = "";
  yesBtn.style.top = "";
  yesBtn.style.right = "";
  yesBtn.style.transform = "";

  noBtn.style.left = "";
  noBtn.style.top = "";
  noBtn.style.right = "";
  noBtn.style.transform = "";

  // reset envelope closed if present
  if (envelope) {
    envelope.classList.remove("open");
    envelope.classList.add("close");
  }
}

/* love letter envelope */

function openEnvelope() {
  envelope.classList.add("open");
  envelope.classList.remove("close");
}

function closeEnvelope() {
  envelope.classList.add("close");
  envelope.classList.remove("open");
}

/* event */

// Hover escape
noBtn.addEventListener("mouseenter", () => {
  escapeNo();
});

// speed up
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  escapeNo();

  // faster escapes increase
  const delay = clamp(120 - escapeCount * 6, 20, 120);
  setTimeout(() => escapeNo(), delay);
});

// if No ever gets focus, betray them
noBtn.addEventListener("focus", () => {
  escapeNo();
  yesBtn.focus({ preventScroll: true });
});

// never allow landing on No via keyboard
document.addEventListener("keydown", (e) => {
  if (e.key === "Tab" && document.activeElement === noBtn) {
    e.preventDefault();
    yesBtn.focus({ preventScroll: true });
  }
});

yesBtn.addEventListener("click", showLoaderThenResult);
againBtn.addEventListener("click", resetToStart);

// Envelope interactions
if (envelope) {
  envelope.addEventListener("click", () => {
    if (envelope.classList.contains("open")) closeEnvelope();
    else openEnvelope();
  });

  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (envelope.classList.contains("open")) closeEnvelope();
      else openEnvelope();
    }
  });
}

if (openBtn) openBtn.addEventListener("click", openEnvelope);
if (closeBtn) closeBtn.addEventListener("click", closeEnvelope);

// Ensure clean initial state
window.addEventListener("load", resetToStart);
