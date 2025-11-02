// ======================================================
// GLOBAL STATE
// ======================================================

let history = [];
let redoStack = [];

const messageBox = document.getElementById("messageBox");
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
      <div class="icon-card p-2 border rounded shadow-sm">
          <img src="${btn.image_path}" class="img-fluid" />
          <p class="mt-1 fw-semibold">${btn.label}</p>
      </div>
    `;

   card.addEventListener("click", () => addToMessage(btn.label, btn.audio_path));

    iconsArea.appendChild(card);
  });
}

// ======================================================
// MESSAGE FUNCTIONS
// ======================================================

function addToMessage(text, audio) {
  history.push(messageBox.value);
  redoStack = [];
  messageBox.value += text + " ";

  const member = document.getElementById("memberSelect").value;
  const audioFile = audio.split("/").pop(); // extract filename (ex: hello.mp3)
  const audioPath = `audio/${member}/${audioFile}`;

  const sound = new Audio(audioPath);
  sound.play().catch(err => console.log("Audio error:", err));
}



undoBtn.addEventListener("click", () => {
  if (history.length > 0) {
    redoStack.push(messageBox.value);
    messageBox.value = history.pop();
  }
});

redoBtn.addEventListener("click", () => {
  if (redoStack.length > 0) {
    history.push(messageBox.value);
    messageBox.value = redoStack.pop();
  }
});

deleteAllBtn.addEventListener("click", () => {
  history.push(messageBox.value);
  messageBox.value = "";
});

// ======================================================
// SPEAK MESSAGE (browser TTS)
// ======================================================

speakBtn.addEventListener("click", () => {
  const member = document.getElementById("memberSelect").value;
  const text = messageBox.value.trim();
  if (!text) return;

  const words = text.split(" ");

  let index = 0;
  function playNext() {
    if (index >= words.length) return;

    const filename = words[index].toLowerCase() + ".mp3";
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
