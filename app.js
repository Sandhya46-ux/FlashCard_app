const STORAGE_KEY = "flashcard_quiz_cards_v1";

const DEFAULT_CARDS = [
  {
    id: "card-1",
    topic: "Web Basics",
    question: "What does HTML stand for?",
    answer: "HyperText Markup Language — the standard markup language used to structure content on the web."
  },
  {
    id: "card-2",
    topic: "CSS",
    question: "What is the CSS Box Model made of?",
    answer: "Content, Padding, Border, and Margin — wrapping every HTML element from inside out."
  },
  {
    id: "card-3",
    topic: "JavaScript",
    question: "What is the difference between let and const?",
    answer: "Variables declared with let can be reassigned, while const creates a binding that cannot be reassigned."
  },
  {
    id: "card-4",
    topic: "Computer Science",
    question: "What is the time complexity of binary search on a sorted array?",
    answer: "O(log n), because the search interval is halved on each comparison."
  },
  {
    id: "card-5",
    topic: "HTTP",
    question: "Which HTTP status code indicates a resource was successfully created?",
    answer: "201 Created."
  }
];

const state = {
  cards: [],
  currentIndex: 0,
  isFlipped: false,
  editingCardId: null
};

// DOM elements
const studyContent = document.getElementById("studyContent");
const emptyState = document.getElementById("emptyState");
const cardCounter = document.getElementById("cardCounter");
const progressFill = document.getElementById("progressFill");
const flashcard = document.getElementById("flashcard");
const frontTopic = document.getElementById("frontTopic");
const backTopic = document.getElementById("backTopic");
const questionText = document.getElementById("questionText");
const answerText = document.getElementById("answerText");

const toggleAnswerBtn = document.getElementById("toggleAnswerBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const addCardBtn = document.getElementById("addCardBtn");
const editCardBtn = document.getElementById("editCardBtn");
const deleteCardBtn = document.getElementById("deleteCardBtn");
const emptyAddBtn = document.getElementById("emptyAddBtn");
const restoreDefaultsBtn = document.getElementById("restoreDefaultsBtn");

// Add/Edit Modal
const cardModalBackdrop = document.getElementById("cardModalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const cardForm = document.getElementById("cardForm");
const topicInput = document.getElementById("topicInput");
const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const questionError = document.getElementById("questionError");
const answerError = document.getElementById("answerError");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const saveCardBtn = document.getElementById("saveCardBtn");

// Delete Modal
const deleteModalBackdrop = document.getElementById("deleteModalBackdrop");
const closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

const toast = document.getElementById("toast");
let toastTimer = null;

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `card-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function cloneDefaultCards() {
  return DEFAULT_CARDS.map((card) => ({ ...card }));
}

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const defaults = cloneDefaultCards();
      saveCards(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return cloneDefaultCards();
    }
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.question === "string" &&
        typeof item.answer === "string"
    );
  } catch {
    return cloneDefaultCards();
  }
}

function saveCards(cards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Ignore storage quota or private-mode errors gracefully.
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2400);
}

function render() {
  const total = state.cards.length;

  if (total === 0) {
    studyContent.classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  studyContent.classList.remove("hidden");

  if (state.currentIndex >= total) {
    state.currentIndex = total - 1;
  }
  if (state.currentIndex < 0) {
    state.currentIndex = 0;
  }

  const card = state.cards[state.currentIndex];
  const cardNumber = state.currentIndex + 1;

  cardCounter.textContent = `Card ${cardNumber} of ${total}`;
  progressFill.style.width = `${(cardNumber / total) * 100}%`;

  const topicLabel = (card.topic || "").trim();
  frontTopic.textContent = topicLabel;
  backTopic.textContent = topicLabel;

  questionText.textContent = card.question;
  answerText.textContent = card.answer;

  flashcard.classList.toggle("is-flipped", state.isFlipped);
  toggleAnswerBtn.textContent = state.isFlipped ? "Show Question" : "Show Answer";
  toggleAnswerBtn.setAttribute("aria-pressed", String(state.isFlipped));

  prevBtn.disabled = state.currentIndex === 0;
  nextBtn.disabled = state.currentIndex === total - 1;
}

function toggleFlip() {
  if (state.cards.length === 0) return;
  state.isFlipped = !state.isFlipped;
  render();
}

function goToPrevious() {
  if (state.currentIndex > 0) {
    state.currentIndex -= 1;
    state.isFlipped = false;
    render();
  }
}

function goToNext() {
  if (state.currentIndex < state.cards.length - 1) {
    state.currentIndex += 1;
    state.isFlipped = false;
    render();
  }
}

function clearFormErrors() {
  questionError.textContent = "";
  answerError.textContent = "";
  questionInput.classList.remove("invalid");
  answerInput.classList.remove("invalid");
}

function openCardModal(mode) {
  clearFormErrors();

  if (mode === "edit") {
    const currentCard = state.cards[state.currentIndex];
    if (!currentCard) return;
    state.editingCardId = currentCard.id;
    modalTitle.textContent = "Edit Flashcard";
    saveCardBtn.textContent = "Save Changes";
    topicInput.value = currentCard.topic || "";
    questionInput.value = currentCard.question;
    answerInput.value = currentCard.answer;
  } else {
    state.editingCardId = null;
    modalTitle.textContent = "Add Flashcard";
    saveCardBtn.textContent = "Add Flashcard";
    topicInput.value = "";
    questionInput.value = "";
    answerInput.value = "";
  }

  cardModalBackdrop.classList.remove("hidden");
  questionInput.focus();
}

function closeCardModal() {
  cardModalBackdrop.classList.add("hidden");
  state.editingCardId = null;
}

function handleCardSubmit(event) {
  event.preventDefault();
  clearFormErrors();

  const topic = topicInput.value.trim();
  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  let hasError = false;

  if (!question) {
    questionError.textContent = "Please enter a question.";
    questionInput.classList.add("invalid");
    hasError = true;
  }

  if (!answer) {
    answerError.textContent = "Please enter an answer.";
    answerInput.classList.add("invalid");
    hasError = true;
  }

  if (hasError) {
    if (!question) {
      questionInput.focus();
    } else {
      answerInput.focus();
    }
    return;
  }

  if (state.editingCardId) {
    const targetIndex = state.cards.findIndex((c) => c.id === state.editingCardId);
    if (targetIndex !== -1) {
      state.cards[targetIndex] = {
        ...state.cards[targetIndex],
        topic,
        question,
        answer
      };
      state.currentIndex = targetIndex;
      state.isFlipped = false;
      saveCards(state.cards);
      render();
      showToast("Flashcard updated");
    }
  } else {
    const newCard = {
      id: createId(),
      topic,
      question,
      answer
    };
    state.cards.push(newCard);
    state.currentIndex = state.cards.length - 1;
    state.isFlipped = false;
    saveCards(state.cards);
    render();
    showToast("Flashcard added");
  }

  closeCardModal();
}

function openDeleteModal() {
  if (state.cards.length === 0) return;
  deleteModalBackdrop.classList.remove("hidden");
  confirmDeleteBtn.focus();
}

function closeDeleteModal() {
  deleteModalBackdrop.classList.add("hidden");
}

function handleConfirmDelete() {
  if (state.cards.length === 0) return;
  state.cards.splice(state.currentIndex, 1);
  if (state.currentIndex >= state.cards.length) {
    state.currentIndex = Math.max(0, state.cards.length - 1);
  }
  state.isFlipped = false;
  saveCards(state.cards);
  closeDeleteModal();
  render();
  showToast("Flashcard deleted");
}

function handleRestoreDefaults() {
  state.cards = cloneDefaultCards();
  state.currentIndex = 0;
  state.isFlipped = false;
  saveCards(state.cards);
  render();
  showToast("Sample flashcards loaded");
}

function isModalOpen() {
  return (
    !cardModalBackdrop.classList.contains("hidden") ||
    !deleteModalBackdrop.classList.contains("hidden")
  );
}

// Event Listeners
toggleAnswerBtn.addEventListener("click", toggleFlip);
flashcard.addEventListener("click", toggleFlip);

prevBtn.addEventListener("click", goToPrevious);
nextBtn.addEventListener("click", goToNext);

addCardBtn.addEventListener("click", () => openCardModal("add"));
emptyAddBtn.addEventListener("click", () => openCardModal("add"));
editCardBtn.addEventListener("click", () => openCardModal("edit"));
deleteCardBtn.addEventListener("click", openDeleteModal);
restoreDefaultsBtn.addEventListener("click", handleRestoreDefaults);

cardForm.addEventListener("submit", handleCardSubmit);
closeModalBtn.addEventListener("click", closeCardModal);
cancelModalBtn.addEventListener("click", closeCardModal);
cardModalBackdrop.addEventListener("click", (event) => {
  if (event.target === cardModalBackdrop) {
    closeCardModal();
  }
});

closeDeleteModalBtn.addEventListener("click", closeDeleteModal);
cancelDeleteBtn.addEventListener("click", closeDeleteModal);
confirmDeleteBtn.addEventListener("click", handleConfirmDelete);
deleteModalBackdrop.addEventListener("click", (event) => {
  if (event.target === deleteModalBackdrop) {
    closeDeleteModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!cardModalBackdrop.classList.contains("hidden")) {
      closeCardModal();
    } else if (!deleteModalBackdrop.classList.contains("hidden")) {
      closeDeleteModal();
    }
    return;
  }

  if (isModalOpen()) return;

  const activeTag = document.activeElement?.tagName;
  if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    goToPrevious();
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    goToNext();
  } else if (event.key === " " && activeTag !== "BUTTON") {
    event.preventDefault();
    toggleFlip();
  } else if (event.key === "Enter" && document.activeElement === flashcard) {
    event.preventDefault();
    toggleFlip();
  }
});

// Initialize
state.cards = loadCards();
render();
