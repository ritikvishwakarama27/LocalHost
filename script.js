const QUESTIONS = [
  {
    question: "Which HTML element is used to define the largest heading?",
    options: ["<heading>", "<h6>", "<h1>", "<head>"],
    answer: 2,
  },
  {
    question: "In CSS, which property controls the text size?",
    options: ["font-style", "font-weight", "font-size", "text-style"],
    answer: 2,
  },
  {
    question: "What does JavaScript use to store multiple values in a single variable?",
    options: ["Integer", "Array", "Boolean", "String"],
    answer: 1,
  },
  {
    question: "Which HTML attribute is used to define inline styles?",
    options: ["class", "style", "id", "css"],
    answer: 1,
  },
  {
    question: "What is the correct syntax for referring to an external script file in HTML?",
    options: ["<script href='app.js'>", "<script src='app.js'>", "<script ref='app.js'>", "<script name='app.js'>"],
    answer: 1,
  },
];

const STORAGE_KEY = "collegeQuizState";
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const progressText = document.getElementById("progressText");
const scoreText = document.getElementById("scoreText");
const timerText = document.getElementById("timerText");
const nextButton = document.getElementById("nextButton");
const restartButton = document.getElementById("restartButton");
const restartSummaryButton = document.getElementById("restartSummaryButton");
const summaryCard = document.getElementById("summaryCard");
const finalScore = document.getElementById("finalScore");
const totalQuestions = document.getElementById("totalQuestions");
const quizCard = document.querySelector(".quiz-card");

const TIMER_SECONDS = 10;
let timerId = null;
let timeLeft = TIMER_SECONDS;

let state = {
  currentQuestion: 0,
  score: 0,
  answered: false,
};

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    if (
      typeof parsed.currentQuestion === "number" &&
      typeof parsed.score === "number" &&
      parsed.currentQuestion >= 0 &&
      parsed.currentQuestion < QUESTIONS.length
    ) {
      state.currentQuestion = parsed.currentQuestion;
      state.score = parsed.score;
      state.answered = false;
    }
  } catch (error) {
    console.warn("Unable to load saved quiz state", error);
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      currentQuestion: state.currentQuestion,
      score: state.score,
    })
  );
}

function resetState() {
  state = {
    currentQuestion: 0,
    score: 0,
    answered: false,
  };
  saveState();
}

function updateTimerText() {
  timerText.textContent = `Time left: ${timeLeft}s`;
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  timeLeft = TIMER_SECONDS;
  updateTimerText();

  timerId = setInterval(() => {
    timeLeft -= 1;
    updateTimerText();

    if (timeLeft <= 0) {
      stopTimer();
      if (!state.answered) {
        handleTimeExpired();
      }
    }
  }, 1000);
}

function renderQuestion() {
  const current = QUESTIONS[state.currentQuestion];
  questionText.textContent = current.question;
  progressText.textContent = `Question ${state.currentQuestion + 1} / ${QUESTIONS.length}`;
  scoreText.textContent = `Score: ${state.score}`;
  optionsContainer.innerHTML = "";
  nextButton.disabled = true;
  state.answered = false;

  current.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.textContent = option;
    button.dataset.index = index;
    button.addEventListener("click", handleOptionClick);
    optionsContainer.appendChild(button);
  });

  startTimer();
}

function revealAnswer(selectedIndex) {
  const current = QUESTIONS[state.currentQuestion];
  const optionButtons = Array.from(optionsContainer.children);

  optionButtons.forEach((button) => {
    const index = Number(button.dataset.index);
    button.classList.add("disabled");
    button.disabled = true;

    if (index === current.answer) {
      button.classList.add("correct");
    }

    if (index === selectedIndex && selectedIndex !== current.answer) {
      button.classList.add("wrong");
    }
  });
}

function handleOptionClick(event) {
  if (state.answered) return;
  stopTimer();
  const selectedIndex = Number(event.currentTarget.dataset.index);
  const current = QUESTIONS[state.currentQuestion];
  state.answered = true;

  if (selectedIndex === current.answer) {
    state.score += 1;
  }

  revealAnswer(selectedIndex);
  scoreText.textContent = `Score: ${state.score}`;
  nextButton.disabled = false;
  saveState();
}

function handleTimeExpired() {
  state.answered = true;
  revealAnswer(-1);
  nextButton.disabled = false;
  saveState();
}

function showSummary() {
  stopTimer();
  quizCard.classList.add("hidden");
  summaryCard.classList.remove("hidden");
  finalScore.textContent = state.score;
  totalQuestions.textContent = QUESTIONS.length;
}

function nextQuestion() {
  if (!state.answered) return;
  state.currentQuestion += 1;
  state.answered = false;

  if (state.currentQuestion >= QUESTIONS.length) {
    saveState();
    showSummary();
    return;
  }

  renderQuestion();
  saveState();
}

function restartQuiz() {
  resetState();
  quizCard.classList.remove("hidden");
  summaryCard.classList.add("hidden");
  renderQuestion();
}

nextButton.addEventListener("click", nextQuestion);
restartButton.addEventListener("click", restartQuiz);
restartSummaryButton.addEventListener("click", restartQuiz);

loadState();
if (state.currentQuestion >= QUESTIONS.length) {
  showSummary();
} else {
  renderQuestion();
}
