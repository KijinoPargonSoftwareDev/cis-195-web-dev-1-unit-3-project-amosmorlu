const questions = [
  {
    question: "Which file format is the most common compressed format for PPSSPP games?",
    options: [".EXE", ".CSO", ".APK", ".DMG"],
    correctIndex: 1
  },
  {
    question: "What does PPSSPP stand for?",
    options: [
      "PlayStation Portable Simulator Suitable for Playing Portably",
      "Portable PlayStation System Software Player",
      "PSP System Simulator Performance Program",
      "PlayStation Software Emulator Pro"
    ],
    correctIndex: 0
  },
  {
    question: "Which graphics backend is generally fastest for PPSSPP on modern devices?",
    options: ["Software Rendering", "Direct3D 9", "Vulkan", "OpenGL 1.1"],
    correctIndex: 2
  },
  {
    question: "Which feature lets you instantly save and load your exact spot in a PPSSPP game?",
    options: ["Memory Stick Format", "Save States", "Ad-Hoc Mode", "Texture Scaling"],
    correctIndex: 1
  }
];

let currentQuestionIndex = 0;
let score = 0;
let streak = 0;
let xp = 0;

const progressText = document.getElementById("progress-text");
const statsText = document.getElementById("stats-text");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedbackText = document.getElementById("feedback-text");
const restartBtn = document.getElementById("restart-btn");

function playRetroSound(type) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === "win") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } else {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }
}

function updateHUD() {
  progressText.textContent = `Question ${Math.min(currentQuestionIndex + 1, questions.length)}/${questions.length}`;
  statsText.textContent = `XP: ${xp} | 🔥 ${streak}`;
}

function loadQuestion() {
  optionsContainer.innerHTML = "";
  updateHUD();
  const currentQ = questions[currentQuestionIndex];
  questionText.textContent = currentQ.question;

  for (let i = 0; i < currentQ.options.length; i++) {
    const btn = document.createElement("button");
    btn.textContent = currentQ.options[i];
    btn.addEventListener("click", () => checkAnswer(i));
    optionsContainer.appendChild(btn);
  }
}

function checkAnswer(selectedIndex) {
  const correctIndex = questions[currentQuestionIndex].correctIndex;

  if (selectedIndex === correctIndex) {
    score++;
    streak++;
    const bonus = streak * 50;
    xp += 100 + bonus;
    playRetroSound("win");
    feedbackText.textContent = `👾 Correct! +${100 + bonus} XP (${streak}x Combo!)`;
    feedbackText.style.color = "#4caf50";
  } else {
    streak = 0;
    playRetroSound("lose");
    feedbackText.textContent = `💥 Wrong! Answer: ${questions[currentQuestionIndex].options[correctIndex]}`;
    feedbackText.style.color = "#f44336";
  }

  currentQuestionIndex++;

  if (currentQuestionIndex < questions.length) {
    loadQuestion();
  } else {
    endQuiz();
  }
}

function endQuiz() {
  optionsContainer.innerHTML = "";
  progressText.textContent = "Complete!";
  statsText.textContent = `XP: ${xp} | 🔥 ${streak}`;

  let rank = "Memory Stick Rookie 💾";
  if (score === questions.length) rank = "60FPS Vulkan God ⚡";
  else if (score >= 2) rank = "UMD Collector 💿";

  questionText.innerHTML = `🏆 Quiz Over!<br><br>Score: ${score}/${questions.length} • Total XP: ${xp}<br>Rank: <strong>${rank}</strong>`;
  restartBtn.classList.remove("hidden");
}

restartBtn.addEventListener("click", () => {
  score = 0;
  streak = 0;
  xp = 0;
  currentQuestionIndex = 0;
  feedbackText.textContent = "";
  restartBtn.classList.add("hidden");
  loadQuestion();
});

loadQuestion();
