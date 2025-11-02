// ======================================================
// GLOBAL STATE
// ======================================================

let history = [];
let redoStack = [];
let compiledItems = []; // Store compiled items with images

const messageBoxContainer = document.getElementById("messageBoxContainer");
const iconsArea = document.getElementById("iconsArea");

// Buttons
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const speakBtn = document.getElementById("speakBtn");

// ======================================================
// LOAD BUTTONS FROM EXPRESS BACKEND
// ======================================================

async function loadButtons() {
  try {
    const res = await fetch("http://localhost:3000/api/buttons");
    const buttons = await res.json();

    renderCategory("house", buttons);
    handleCategorySelection(buttons);

  } catch (err) {
    console.error("❌ Failed to load buttons:", err);
  }
}

function handleCategorySelection(buttons) {
  const categoryBtns = document.querySelectorAll(".category-btn");

  categoryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      categoryBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const chosenCat = btn.getAttribute("data-cat");
      renderCategory(chosenCat, buttons);
    });
  });
}

function renderCategory(category, buttons) {
  iconsArea.innerHTML = ""; // clear icons

  const filtered = buttons.filter((b) => b.category === category);

  filtered.forEach((btn) => {
    const card = document.createElement("div");
    card.className = "col-4 col-md-3 text-center";

    card.innerHTML = `
      <div class="icon-card p-2 border rounded shadow-sm position-relative">
          <img src="${btn.image_path}" class="img-fluid" />
          <p class="mt-1 fw-semibold">${btn.label}</p>
      </div>
    `;

    // Add to message when clicking card
    card.addEventListener("click", (e) => {
      addToMessage(btn.label, btn.image_path, btn.audio_path);
    });

    iconsArea.appendChild(card);
  });
}

// ======================================================
// MESSAGE FUNCTIONS
// ======================================================

function addToMessage(text, imagePath, audio) {
  saveHistory();
  compiledItems.push({ label: text, image: imagePath, audio: audio });
  renderMessageBox();

  const member = document.getElementById("memberSelect").value;
  const audioFile = audio.split("/").pop(); // extract filename (ex: hello.mp3)
  const audioPath = `audio/${member}/${audioFile}`;

  const sound = new Audio(audioPath);
  sound.play().catch(err => console.log("Audio error:", err));
}

function renderMessageBox() {
  messageBoxContainer.innerHTML = "";

  compiledItems.forEach((item, index) => {
    const itemDiv = document.createElement("div");
    itemDiv.className = "compiled-item";

    itemDiv.innerHTML = `
      <img src="${item.image}" alt="${item.label}" />
      <span class="compiled-item-label">${item.label}</span>
      <button class="compiled-delete-btn" type="button">✕</button>
    `;

    const deleteBtn = itemDiv.querySelector(".compiled-delete-btn");
    deleteBtn.addEventListener("click", () => {
      saveHistory();
      compiledItems.splice(index, 1);
      renderMessageBox();
    });

    messageBoxContainer.appendChild(itemDiv);
  });
}

function saveHistory() {
  history.push(JSON.stringify(compiledItems));
  redoStack = [];
}

undoBtn.addEventListener("click", () => {
  if (history.length > 0) {
    redoStack.push(JSON.stringify(compiledItems));
    compiledItems = JSON.parse(history.pop());
    renderMessageBox();
  }
});

redoBtn.addEventListener("click", () => {
  if (redoStack.length > 0) {
    history.push(JSON.stringify(compiledItems));
    compiledItems = JSON.parse(redoStack.pop());
    renderMessageBox();
  }
});

deleteAllBtn.addEventListener("click", () => {
  saveHistory();
  compiledItems = [];
  renderMessageBox();
});

// ======================================================
// SPEAK MESSAGE (browser TTS)
// ======================================================

speakBtn.addEventListener("click", () => {
  const member = document.getElementById("memberSelect").value;
  if (compiledItems.length === 0) return;

  let index = 0;
  function playNext() {
    if (index >= compiledItems.length) return;

    const filename = compiledItems[index].label.toLowerCase() + ".mp3";
    const audioPath = `audio/${member}/${filename}`;

    const sound = new Audio(audioPath);
    sound.onended = () => {
      index++;
      playNext();
    };
    sound.play();
  }

  playNext();
});

// ======================================================
// INITIAL LOAD
// ======================================================

loadButtons();