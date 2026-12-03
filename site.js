
document.addEventListener("DOMContentLoaded", () => {
  const pages = [...document.querySelectorAll(".page")];

  const counter = document.getElementById("page-counter");
  const progress = document.getElementById("progress-bar");
  const previousPage = document.getElementById("previous-page");
  const nextPage = document.getElementById("next-page");

  // Letters
  const lettersContainer = document.getElementById("letters-container");
  const envelopeArea = document.querySelector(".envelope-area");
  const letterView = document.getElementById("letter-view");
  const letterAuthor = document.getElementById("letter-author");
  const letterMessage = document.getElementById("letter-message");
  const letterPhoto = document.getElementById("letter-photo");

  const backLetters = document.getElementById("back-to-letters");
  const previousLetter = document.getElementById("previous-letter");
  const nextLetter = document.getElementById("next-letter");

  // Collage journal
  const collageContent = document.querySelector(".collage-content");
  const collageBookOpen = document.getElementById("collage-book-open");
  const collageBookPages = document.getElementById("collage-book-pages");

  const collageSpreadOne = document.getElementById("collage-spread-one");
  const collageSpreadTwo = document.getElementById("collage-spread-two");

  const collagePagePrevious = document.getElementById("collage-page-previous");
  const collagePageNext = document.getElementById("collage-page-next");
  const collageBookClose = document.getElementById("collage-book-close");

  const collagePhotoOne = document.getElementById("collage-photo-one");
  const collagePhotoTwo = document.getElementById("collage-photo-two");

  let currentPage = 0;
  let letters = [];
  let currentLetter = 0;
  let currentSpread = 1;

  function setHidden(element, hidden) {
    if (element) element.hidden = hidden;
  }

  function closeLetter() {
    setHidden(envelopeArea, false);
    setHidden(letterView, true);
  }

  // Main page navigation
  function showPage(index) {
    if (!pages.length) return;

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

    if (previousPage) previousPage.disabled = currentPage === 0;
    if (nextPage) nextPage.disabled = currentPage === pages.length - 1;

    closeLetter();
    closeCollageBook();
  }

  // Letter navigation
  function updateLetterButtons() {
    if (previousLetter) previousLetter.disabled = currentLetter === 0;
    if (nextLetter) nextLetter.disabled = currentLetter === letters.length - 1;
  }

  function showLetterPhoto(photo, author) {
    if (!letterPhoto) return;

    letterPhoto.replaceChildren();

    if (photo && photo.trim()) {
      const image = document.createElement("img");
      image.src = photo;
      image.alt = "Photo from " + (author || "a friend");

      image.addEventListener("error", () => {
        image.remove();

        const placeholder = document.createElement("span");
        placeholder.className = "photo-placeholder";
        placeholder.textContent = "YOUR PHOTO GOES HERE";
        letterPhoto.appendChild(placeholder);
      });

      letterPhoto.appendChild(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "photo-placeholder";
      placeholder.textContent = "YOUR PHOTO GOES HERE";
      letterPhoto.appendChild(placeholder);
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

    showLetterPhoto(letter.photo || "", letter.name || "");
    setHidden(envelopeArea, true);
    setHidden(letterView, false);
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

      button.addEventListener("click", () => openLetter(index));
      lettersContainer.appendChild(button);
    });
  }

  // Load content from content.json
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

      letters = Array.isArray(content.letters) ? content.letters : [];
      renderLetters();

    } catch (error) {
      console.error(error);

      if (lettersContainer) {
        lettersContainer.textContent =
          "Letters could not be loaded. Please refresh the page.";
      }
    }
  }

  // Prepare collage images and download links
  function prepareCollageImage(image) {
    if (!image || image.dataset.prepared === "true") return;

    image.dataset.prepared = "true";

    const placeholder = image.parentElement
      ? image.parentElement.querySelector(".photo-placeholder")
      : null;

    const downloadButton = document.querySelector(
      `[data-download-for="${image.id}"]`
    );

    function hideDownload() {
      if (!downloadButton) return;

      downloadButton.removeAttribute("href");
      setHidden(downloadButton, true);
    }

    function showDownload() {
      if (!downloadButton || !image.naturalWidth) return;

      downloadButton.href = image.src;
      setHidden(downloadButton, false);
    }

    image.addEventListener("load", () => {
      image.hidden = false;

      if (placeholder) placeholder.hidden = true;

      showDownload();
    });

    image.addEventListener("error", () => {
      image.hidden = true;

      if (placeholder) placeholder.hidden = false;

      hideDownload();
    });

    if (image.complete && image.naturalWidth > 0) {
      image.hidden = false;

      if (placeholder) placeholder.hidden = true;

      showDownload();
    } else if (image.complete && image.naturalWidth === 0) {
      image.hidden = true;

      if (placeholder) placeholder.hidden = false;

      hideDownload();
    } else {
      image.hidden = false;

      if (placeholder) placeholder.hidden = true;

      hideDownload();
    }
  }

  // Journal spread navigation
  function showSpread(number) {
    currentSpread = number;

    setHidden(collageSpreadOne, number !== 1);
    setHidden(collageSpreadTwo, number !== 2);

    setHidden(collagePagePrevious, number === 1);
    setHidden(collagePageNext, number === 2);
  }

  function openCollageBook() {
    setHidden(collageBookOpen, true);
    setHidden(collageBookPages, false);

    if (collageBookPages) {
      collageBookPages.classList.add("is-open");
    }

    if (collageContent) {
      collageContent.classList.add("journal-is-open");
    }

    prepareCollageImage(collagePhotoOne);
    prepareCollageImage(collagePhotoTwo);

    showSpread(1);
  }

  function showNextSpread() {
    if (currentSpread === 1) {
      showSpread(2);
    }
  }

  function showPreviousSpread() {
    if (currentSpread === 2) {
      showSpread(1);
    }
  }

  function closeCollageBook() {
    setHidden(collageBookPages, true);
    setHidden(collageBookOpen, false);

    if (collageBookPages) {
      collageBookPages.classList.remove("is-open");
    }

    if (collageContent) {
      collageContent.classList.remove("journal-is-open");
    }

    showSpread(1);
  }

  if (collageBookOpen) {
    collageBookOpen.addEventListener("click", openCollageBook);
  }

  if (collagePageNext) {
    collagePageNext.addEventListener("click", showNextSpread);
  }

  if (collagePagePrevious) {
    collagePagePrevious.addEventListener("click", showPreviousSpread);
  }

  if (collageBookClose) {
    collageBookClose.addEventListener("click", closeCollageBook);
  }

  prepareCollageImage(collagePhotoOne);
  prepareCollageImage(collagePhotoTwo);

  // Text navigation buttons
  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      showPage(currentPage + 1);
    });
  });

  // Main navigation arrows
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

  // Back to the letters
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

  // Start on the cover
  closeCollageBook();
  showPage(0);
  loadContent();
});
