
const state = {
  page: 0,
  content: null,
  openLetter: null
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

async function loadContent() {
  try {
    const response = await fetch("content.json");
    state.content = await response.json();
  } catch (error) {
    state.content = { site: {}, letters: [] };
  }

  $$("[data-site]").forEach((element) => {
    const key = element.dataset.site;
    element.textContent = state.content.site?.[key] || "";
  });

  renderLetters();
}

function showPage(number) {
  state.page = Math.max(0, Math.min(6, number));

  $$(".page").forEach((page, index) => {
    page.classList.toggle("active", index === state.page);
  });

  $("#pageCount").textContent =
    String(state.page + 1).padStart(2, "0") + " — 07";

  $("#prevPage").disabled = state.page === 0;
  $("#nextPage").disabled = state.page === 6;
}

function renderLetters() {
  const list = $("#letterList");
  list.innerHTML = "";

  (state.content.letters || []).forEach((letter, index) => {
    const button = document.createElement("button");
    button.className = "letter-choice";

    const name = document.createElement("span");
    name.textContent = letter.name || `Letter ${index + 1}`;

    const label = document.createElement("span");
    label.textContent = "OPEN ↗";

    button.append(name, label);
    button.addEventListener("click", () => openLetter(index));
    list.appendChild(button);
  });
}

function openLetter(index) {
  const letter = state.content.letters[index];
  if (!letter) return;

  $("#letterList").classList.add("hidden");
  $("#letterView").classList.remove("hidden");

  $("#letterFrom").textContent =
    "A LETTER FROM " + (letter.name || "A FRIEND").toUpperCase();

  $("#letterMessage").textContent =
    "Dear Biso,\n\n" + (letter.message || "") + "\n\n";

  const photoBox = $("#senderPhoto");
  photoBox.innerHTML = "";

  if (letter.photo) {
    const image = document.createElement("img");
    image.src = letter.photo;
    image.alt = "Photo from " + letter.name;
    photoBox.appendChild(image);
  } else {
    const placeholder = document.createElement("span");
    placeholder.textContent = "A LITTLE PHOTO TO KEEP";
    photoBox.appendChild(placeholder);
  }

  state.openLetter = index;
}

function closeLetter() {
  $("#letterView").classList.add("hidden");
  $("#letterList").classList.remove("hidden");
  state.openLetter = null;
}

$("#prevPage").addEventListener("click", () => showPage(state.page - 1));
$("#nextPage").addEventListener("click", () => showPage(state.page + 1));

$$("[data-next]").forEach((button) => {
  button.addEventListener("click", () => showPage(state.page + 1));
});

$("#backLetters").addEventListener("click", closeLetter);

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") showPage(state.page + 1);
  if (event.key === "ArrowLeft") showPage(state.page - 1);
});

let touchX = 0;

document.addEventListener("touchstart", (event) => {
  touchX = event.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].screenX - touchX;

  if (Math.abs(distance) > 65) {
    showPage(state.page + (distance < 0 ? 1 : -1));
  }
}, { passive: true });

loadContent();
showPage(0);
