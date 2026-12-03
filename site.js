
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
  const collageBookOpen = document.getElementById("collage-book-open");
  const collageBookPages = document.getElementById("collage-book-pages");
  const collagePageOne = document.getElementById("collage-page-one");
  const collagePageTwo = document.getElementById("collage-page-two");
  const collagePagePrevious = document.getElementById("collage-page-previous");
  const collagePageNext = document.getElementById("collage-page-next");
  const collageBookClose = document.getElementById("collage-book-close");

  const collagePhotoOne = document.getElementById("collage-photo-one");
  const collagePhotoTwo = document.getElementById("collage-photo-two");

  let currentPage = 0;
  let letters = [];
  let currentLetter = 0;

  function setHidden(element, hidden) {
    if (element) {
      element.hidden = hidden;
    }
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

    if (previousPage) {
      previousPage.disabled = currentPage === 0;
    }

    if (nextPage) {
      nextPage.disabled = currentPage === pages.length - 1;
    }

    closeLetter();
  }

  // Letter navigation
  function updateLetterButtons() {
    if (previousLetter) {
      previousLetter.disabled = currentLetter === 0;
    }

    if (nextLetter) {
      nextLetter.disabled = currentLetter === letters.length - 1;
    }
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

      button.addEventListener("click", () => {
        openLetter(index);
      });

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

  // Collage journal navigation
  function openCollageBook() {
    setHidden(collageBookOpen, true);
    setHidden(collageBookPages, false);

    if (collageBookPages) {
      collageBookPages.classList.add("is-open");
    }

    setHidden(collagePageOne, false);
    setHidden(collagePageTwo, true);

    setHidden(collagePagePrevious, true);
    setHidden(collagePageNext, false);

    prepareCollageImage(collagePhotoOne);
    prepareCollageImage(collagePhotoTwo);
  }

  function showCollageSecondPage() {
    setHidden(collagePageOne, true);
    setHidden(collagePageTwo, false);

    setHidden(collagePagePrevious, false);
    setHidden(collagePageNext, true);
  }

  function showCollageFirstPage() {
    setHidden(collagePageOne, false);
    setHidden(collagePageTwo, true);

    setHidden(collagePagePrevious, true);
    setHidden(collagePageNext, false);
  }

  function closeCollageBook() {
    setHidden(collageBookPages, true);
    setHidden(collageBookOpen, false);

    if (collageBookPages) {
      collageBookPages.classList.remove("is-open");
    }

    showCollageFirstPage();
  }

  if (collageBookOpen) {
    collageBookOpen.addEventListener("click", openCollageBook);
  }

  if (collagePageNext) {
    collagePageNext.addEventListener("click", showCollageSecondPage);
  }

  if (collagePagePrevious) {
    collagePagePrevious.addEventListener("click", showCollageFirstPage);
  }

  if (collageBookClose) {
    collageBookClose.addEventListener("click", closeCollageBook);
  }

  // Connect each download button to its photo
  function prepareDownloadButton(image) {
    if (!image) return;

    const downloadButton = document.querySelector(
      `[data-download-for="${image.id}"]`
    );

    if (!downloadButton) return;

    function updateDownloadButton() {
      const source = image.getAttribute("src");

      if (source && source.trim() && !image.hidden) {
        downloadButton.href = image.src;
        setHidden(downloadButton, false);
      } else {
        downloadButton.removeAttribute("href");
        setHidden(downloadButton, true);
      }
    }

    image.addEventListener("load", updateDownloadButton);

    image.addEventListener("error", () => {
      downloadButton.removeAttribute("href");
      setHidden(downloadButton, true);
    });

    updateDownloadButton();
  }

  // Show collage images when an image path has been added in the HTML
  function prepareCollageImage(image) {
    if (!image) return;

    const placeholder = image.parentElement
      ? image.parentElement.querySelector(".photo-placeholder")
      : null;

    const imageSource = image.getAttribute("src");

    if (imageSource && imageSource.trim()) {
      image.hidden = false;

      if (placeholder) {
        placeholder.hidden = true;
      }

      prepareDownloadButton(image);

      if (image.complete && image.naturalWidth > 0) {
        const downloadButton = document.querySelector(
          `[data-download-for="${image.id}"]`
        );

        if (downloadButton) {
          downloadButton.href = image.src;
          setHidden(downloadButton, false);
        }
      }

      image.addEventListener("error", () => {
        image.hidden = true;

        if (placeholder) {
          placeholder.hidden = false;
        }

        const downloadButton = document.querySelector(
          `[data-download-for="${image.id}"]`
        );

        if (downloadButton) {
          downloadButton.removeAttribute("href");
          setHidden(downloadButton, true);
        }
      });
    } else {
      image.hidden = true;

      if (placeholder) {
        placeholder.hidden = false;
      }

      const downloadButton = document.querySelector(
        `[data-download-for="${image.id}"]`
      );

      if (downloadButton) {
        downloadButton.removeAttribute("href");
        setHidden(downloadButton, true);
      }
    }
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
