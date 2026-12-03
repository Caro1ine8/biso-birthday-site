
document.addEventListener("DOMContentLoaded", () => {
  const pages = [...document.querySelectorAll(".page")];

  const counter = document.getElementById("page-counter");
  const progress = document.getElementById("progress-bar");
  const previousPage = document.getElementById("previous-page");
  const nextPage = document.getElementById("next-page");

  const lettersContainer = document.getElementById("letters-container");
  const envelopeArea = document.querySelector(".envelope-area");
  const letterView = document.getElementById("letter-view");
  const letterAuthor = document.getElementById("letter-author");
  const letterMessage = document.getElementById("letter-message");
  const letterPhoto = document.getElementById("letter-photo");

  const backLetters = document.getElementById("back-to-letters");
  const previousLetter = document.getElementById("previous-letter");
  const nextLetter = document.getElementById("next-letter");

  let currentPage = 0;
  let letters = [];
  let currentLetter = 0;

  function closeLetter() {
    if (envelopeArea) envelopeArea.hidden = false;
    if (letterView) letterView.hidden = true;
  }

  function showPage(index) {
    currentPage = Math.max(0, Math.min(index, pages.length - 1));

    pages.forEach((page, i) => {
      page.classList.toggle("active", i === currentPage);
    });

    if (counter) {
      counter.textContent =
        String(currentPage + 1).padStart(2, "0") +
        " / " +
        String(pages.length).padStart(2, "0");
    }

    if (progress) {
      progress.style.width =
        ((currentPage + 1) / pages.length) * 100 + "%";
    }

    if (previousPage) {
      previousPage.disabled = currentPage === 0;
    }

    if (nextPage) {
      nextPage.disabled = currentPage === pages.length - 1;
    }

    closeLetter();
  }

  function updateLetterButtons() {
    if (previousLetter) {
      previousLetter.disabled = currentLetter === 0;
    }

    if (nextLetter) {
      nextLetter.disabled = currentLetter === letters.length - 1;
    }
  }

  function openLetter(index) {
    const letter = letters[index];
    if (!letter) return;

    currentLetter = index;

    if (letterAuthor) {
      letterAuthor.textContent = letter.name || "";
    }

    if (letterMessage) {
      letterMessage.textContent = letter.message || "";
      letterMessage.style.whiteSpace = "pre-wrap";
    }

    if (letterPhoto) {
      letterPhoto.replaceChildren();

      if (letter.photo) {
        const image = document.createElement("img");
        image.src = letter.photo;
        image.alt = "Photo from " + (letter.name || "a friend");
        letterPhoto.appendChild(image);
      }
    }

    if (envelopeArea) envelopeArea.hidden = true;
    if (letterView) letterView.hidden = false;

    updateLetterButtons();
  }

  function renderLetters() {
    if (!lettersContainer) return;

    lettersContainer.replaceChildren();

    letters.forEach((letter, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "letter-choice";
      button.textContent = letter.name || "A little letter";

      button.addEventListener("click", () => {
        openLetter(index);
      });

      lettersContainer.appendChild(button);
    });
  }

  async function loadContent() {
    try {
      const response = await fetch("content.json");

      if (!response.ok) {
        throw new Error("Could not load content.json");
      }

      const content = await response.json();

      if (content.site) {
        document.querySelectorAll("[data-site]").forEach(element => {
          const key = element.dataset.site;

          if (content.site[key] !== undefined) {
            element.textContent = content.site[key];
          }
        });
      }

      letters = Array.isArray(content.letters)
        ? content.letters
        : [];

      renderLetters();
    } catch (error) {
      console.error(error);

      if (lettersContainer) {
        lettersContainer.textContent =
          "Letters could not be loaded. Please refresh the page.";
      }
    }
  }

  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      showPage(currentPage + 1);
    });
  });

  if (previousPage) {
    previousPage.addEventListener("click", () => {
      showPage(currentPage - 1);
    });
  }

  if (nextPage) {
    nextPage.addEventListener("click", () => {
      showPage(currentPage + 1);
    });
  }

  if (backLetters) {
    backLetters.addEventListener("click", closeLetter);
  }

  if (previousLetter) {
    previousLetter.addEventListener("click", () => {
      if (currentLetter > 0) {
        openLetter(currentLetter - 1);
      }
    });
  }

  if (nextLetter) {
    nextLetter.addEventListener("click", () => {
      if (currentLetter < letters.length - 1) {
        openLetter(currentLetter + 1);
      }
    });
  }

  // Swipe between pages on mobile
  let touchStartX = 0;
  let touchStartY = 0;

  document.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
    touchStartY = event.changedTouches[0].screenY;
  }, { passive: true });

  document.addEventListener("touchend", event => {
    const touchEndX = event.changedTouches[0].screenX;
    const touchEndY = event.changedTouches[0].screenY;

    const differenceX = touchEndX - touchStartX;
    const differenceY = touchEndY - touchStartY;

    if (Math.abs(differenceX) < 70) return;
    if (Math.abs(differenceX) < Math.abs(differenceY)) return;

    if (letterView && !letterView.hidden) return;

    if (differenceX < 0) {
      showPage(currentPage + 1);
    } else {
      showPage(currentPage - 1);
    }
  }, { passive: true });

  showPage(0);
  loadContent();
});
