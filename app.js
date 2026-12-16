"use strict";
const STORAGE_KEY = "shower-randomizer/names-v1";
const defaults = ["Person 1", "Person 2"];
const normalize = (value, fallback) => typeof value === "string" && value.trim() ? value.trim().slice(0, 32) : fallback;

function readNames() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length === 2) {
      return saved.map((name, i) => normalize(name, defaults[i]));
    }
  } catch (_) { /* The app still works without storage. */ }
  return [...defaults];
}
function persistNames(names) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(names)); return true; }
  catch (_) { return false; }
}
function randomIndex() {
  if (globalThis.crypto && typeof crypto.getRandomValues === "function") {
    return crypto.getRandomValues(new Uint8Array(1))[0] & 1;
  }
  return Math.random() < 0.5 ? 0 : 1;
}
let names = readNames();
// A private setup link can prefill names without sending a fragment to the web server.
const setup = new URLSearchParams(location.hash.slice(1));
if (setup.has("first") && setup.has("second")) {
  names = [normalize(setup.get("first"), defaults[0]), normalize(setup.get("second"), defaults[1])];
  if (persistNames(names)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
}

const cards = [document.getElementById("candidate-0"), document.getElementById("candidate-1")];
const nameEls = [document.getElementById("name-0"), document.getElementById("name-1")];
const inputs = [document.getElementById("first"), document.getElementById("second")];
const label = document.getElementById("result-label");
const result = document.getElementById("result-name");
const note = document.getElementById("result-note");
const pick = document.getElementById("pick");

function renderNames() {
  names.forEach((name, i) => {
    nameEls[i].textContent = name;
    inputs[i].value = name;
  });
}
function resetResult() {
  cards.forEach(card => {
    card.classList.remove("chosen");
    card.querySelector(".selection").textContent = "";
  });
  label.textContent = "Ready when you are";
  result.hidden = true;
  result.textContent = "";
  note.hidden = true;
  pick.textContent = "Pick randomly";
}
function choose() {
  const winner = randomIndex();
  cards.forEach((card, i) => {
    card.classList.toggle("chosen", i === winner);
    card.querySelector(".selection").textContent = i === winner ? "Selected" : "";
  });
  label.textContent = "The randomizer picked";
  result.textContent = names[winner];
  result.hidden = false;
  note.hidden = false;
  pick.textContent = "Pick again";
}

renderNames();
pick.addEventListener("click", choose);
document.getElementById("names-form").addEventListener("submit", event => {
  event.preventDefault();
  names = inputs.map((input, i) => normalize(input.value, defaults[i]));
  const saved = persistNames(names);
  renderNames();
  resetResult();
  document.getElementById("save-note").textContent = saved ? "Names stay on this device." : "Names saved for this session only.";
  if (saved) document.getElementById("settings").open = false;
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => { document.getElementById("offline-status").hidden = false; })
    .catch(() => { /* Online use remains available. */ });
}

let installPrompt = null;
const installButton = document.getElementById("install");
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  installButton.hidden = true;
});
