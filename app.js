"use strict";
const STORAGE_KEY = "shower-randomizer/names-v2";
const LEGACY_KEY = "shower-randomizer/names-v1";
const MIN_CHOICES = 2;
const MAX_CHOICES = 20;
const defaultName = i => "Person " + (i + 1);
const defaults = [defaultName(0), defaultName(1)];
const normalize = (value, fallback) => typeof value === "string" && value.trim() ? value.trim().slice(0, 32) : fallback;

function readNames() {
  try {
    for (const key of [STORAGE_KEY, LEGACY_KEY]) {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved) && saved.length >= MIN_CHOICES && saved.length <= MAX_CHOICES) {
        return saved.map((name, i) => normalize(name, defaultName(i)));
      }
    }
  } catch (_) { /* The app still works without storage. */ }
  return [...defaults];
}
function persistNames(names) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(names)); return true; }
  catch (_) { return false; }
}

// Rejection sampling avoids modulo bias for counts that are not powers of two.
function randomIndex(count) {
  if (globalThis.crypto && typeof crypto.getRandomValues === "function") {
    const values = new Uint32Array(1);
    const range = 2 ** 32;
    const limit = range - (range % count);
    do { crypto.getRandomValues(values); } while (values[0] >= limit);
    return values[0] % count;
  }
  return Math.floor(Math.random() * count);
}
let names = readNames();
const setup = new URLSearchParams(location.hash.slice(1));
if (setup.has("first") && setup.has("second")) {
  names = [normalize(setup.get("first"), defaults[0]), normalize(setup.get("second"), defaults[1])];
  if (persistNames(names)) history.replaceState(null, "", location.pathname + location.search);
}

const participants = document.getElementById("participants");
const fields = document.getElementById("choice-fields");
const settings = document.getElementById("settings");
const addButton = document.getElementById("add-choice");
const countLabel = document.getElementById("choice-count");
const label = document.getElementById("result-label");
const result = document.getElementById("result-name");
const note = document.getElementById("result-note");
const pick = document.getElementById("pick");
const odds = document.querySelector(".odds");
let cards = [];
let inputs = [];

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderNames() {
  participants.replaceChildren();
  participants.classList.toggle("many", names.length > 4);
  cards = names.map((name, i) => {
    const card = element("div", "participant");
    const avatar = element("span", "avatar " + (i % 2 ? "avatar-two" : "avatar-one"), String(i + 1));
    avatar.setAttribute("aria-hidden", "true");
    const nameEl = element("span", "name", name);
    const selection = element("span", "selection", "");
    selection.setAttribute("aria-hidden", "true");
    card.append(avatar, nameEl, selection);
    participants.append(card);
    return {card, selection};
  });
  odds.textContent = names.length === 2 ? "Equal 50/50 chance every time" : "Equal 1 in " + names.length + " chance every time";
  participants.scrollTop = 0;
}

function resetResult() {
  cards.forEach(({card, selection}) => {
    card.classList.remove("chosen");
    selection.textContent = "";
  });
  label.textContent = "Ready when you are";
  result.hidden = true;
  result.textContent = "";
  note.hidden = true;
  pick.textContent = "Pick randomly";
}
function choose() {
  const winner = randomIndex(names.length);
  cards.forEach(({card, selection}, i) => {
    card.classList.toggle("chosen", i === winner);
    selection.textContent = i === winner ? "Selected" : "";
  });
  const winningCard = cards[winner].card;
  if (participants.classList.contains("many")) {
    const top = winningCard.offsetTop;
    const bottom = top + winningCard.offsetHeight;
    if (top < participants.scrollTop) participants.scrollTop = top;
    if (bottom > participants.scrollTop + participants.clientHeight) participants.scrollTop = bottom - participants.clientHeight;
  }
  label.textContent = "The randomizer picked";
  result.textContent = names[winner];
  result.hidden = false;
  note.hidden = false;
  pick.textContent = "Pick again";
}

function readDraft() { return inputs.map(input => input.value); }
function renderEditor(draft, focusIndex = -1) {
  fields.replaceChildren();
  inputs = draft.map((name, i) => {
    const row = element("div", "choice-row");
    const field = element("div", "choice-field");
    const input = element("input");
    input.id = "choice-" + i;
    input.value = name;
    input.maxLength = 32;
    input.autocomplete = "off";
    input.required = true;
    const fieldLabel = element("label", "", "Choice " + (i + 1));
    fieldLabel.htmlFor = input.id;
    field.append(fieldLabel, input);
    const remove = element("button", "remove-choice", "×");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove choice " + (i + 1));
    remove.disabled = draft.length <= MIN_CHOICES;
    remove.addEventListener("click", () => {
      const current = readDraft();
      if (current.length <= MIN_CHOICES) return;
      current.splice(i, 1);
      renderEditor(current, Math.min(i, current.length - 1));
    });
    row.append(field, remove);
    fields.append(row);
    return input;
  });
  countLabel.textContent = draft.length + " choices (2–20)";
  addButton.disabled = draft.length >= MAX_CHOICES;
  if (focusIndex >= 0 && inputs[focusIndex]) {
    inputs[focusIndex].focus();
    inputs[focusIndex].select();
  }
}

renderNames();
renderEditor(names);
pick.addEventListener("click", choose);
addButton.addEventListener("click", () => {
  const draft = readDraft();
  if (draft.length >= MAX_CHOICES) return;
  draft.push(defaultName(draft.length));
  renderEditor(draft, draft.length - 1);
});
document.getElementById("cancel-edit").addEventListener("click", () => {
  renderEditor(names);
  settings.open = false;
});
document.getElementById("names-form").addEventListener("submit", event => {
  event.preventDefault();
  names = readDraft().map((name, i) => normalize(name, defaultName(i)));
  const saved = persistNames(names);
  renderNames();
  renderEditor(names);
  resetResult();
  document.getElementById("save-note").textContent = saved ? "Choices stay on this device." : "Choices saved for this session only.";
  if (saved) settings.open = false;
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
