const TIME_PER_QUESTION = 12;

const quizData = [
  { type: "single", question: "Which planet is known as the Red Planet?", options: ["Earth", "Venus", "Mars", "Jupiter"], answer: "Mars" },
  { type: "single", question: "What does CSS stand for?", options: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style System", "Custom Sheet Style"], answer: "Cascading Style Sheets" },
  { type: "multi", question: "Which are JavaScript frameworks?", options: ["React", "Angular", "Django", "Vue"], answer: ["React", "Angular", "Vue"] },
  { type: "fill", question: "The square root of 64 is ____.", answer: "8" },
  { type: "single", question: "Who painted the Mona Lisa?", options: ["Leonardo da Vinci", "Pablo Picasso", "Vincent van Gogh", "Michelangelo"], answer: "Leonardo da Vinci" },
  { type: "multi", question: "Which of the following are mammals?", options: ["Whale", "Shark", "Dolphin", "Crocodile"], answer: ["Whale", "Dolphin"] },
  { type: "fill", question: "The tallest mountain in the world is ____.", answer: "Mount Everest" },
  { type: "single", question: "What is the chemical symbol for Gold?", options: ["Au", "Ag", "Gd", "Go"], answer: "Au" },
  { type: "multi", question: "Which of these are operating systems?", options: ["Linux", "Windows", "Android", "Oracle"], answer: ["Linux", "Windows", "Android"] },
  { type: "fill", question: "The fastest land animal is ____.", answer: "Cheetah" }
];

let currentQuestion = 0, score = 0, remaining = TIME_PER_QUESTION, timerId = null;

const quizContainer = document.getElementById("quiz");
const nextBtn = document.getElementById("nextBtn");
const scoreText = document.getElementById("score");
const timerEl = document.getElementById("timer");
const qNoEl = document.getElementById("qNo");
const barFill = document.getElementById("barFill");

const arraysEqualAsSets = (a, b) => a.length === b.length && a.every(v => b.includes(v));

function startTimer() {
  clearInterval(timerId);
  remaining = TIME_PER_QUESTION;
  updateTimerUI();
  timerId = setInterval(() => {
    remaining -= 1;
    updateTimerUI();
    if (remaining <= 0) { clearInterval(timerId); autoSubmitAndNext(); }
  }, 1000);
}
function stopTimer() { clearInterval(timerId); }
function updateTimerUI() {
  timerEl.textContent = remaining;
  barFill.style.width = (remaining / TIME_PER_QUESTION) * 100 + "%";
}

function loadQuestion() {
  if (currentQuestion >= quizData.length) { endQuiz(); return; }
  scoreText.textContent = "";
  const q = quizData[currentQuestion];
  qNoEl.textContent = `Q ${currentQuestion + 1}/${quizData.length}`;
  quizContainer.innerHTML = `<h3>${q.question}</h3>`;

  if (q.type === "single") {
    q.options.forEach(option => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio"; input.name = "answer"; input.value = option;
      label.appendChild(input); label.append(" " + option);
      quizContainer.appendChild(label);
    });
  }

  if (q.type === "multi") {
    q.options.forEach(opt => {
      const label = document.createElement("label");
      label.innerHTML = `<input type="checkbox" name="answer" value="${opt}"> ${opt}`;
      quizContainer.appendChild(label);
    });
  }
  if (q.type === "fill") {
    const input = document.createElement("input");
    input.type = "text"; input.id = "fillAnswer"; input.placeholder = "Type your answer...";
    quizContainer.appendChild(input);
  }
  nextBtn.textContent = currentQuestion === quizData.length - 1 ? "Finish" : "Next";
  startTimer();
}

function collectUserAnswer() {
  const q = quizData[currentQuestion];
  if (q.type === "single") {
    const selected = document.querySelector("input[name='answer']:checked");
    return selected ? selected.value : null;
  }
  if (q.type === "multi") {
    const selected = document.querySelectorAll("input[name='answer']:checked");
    return Array.from(selected).map(i => i.value);
  }
  if (q.type === "fill") {
    return document.getElementById("fillAnswer")?.value.trim();
  }
}

function gradeCurrent() {
  const q = quizData[currentQuestion], userAnswer = collectUserAnswer();
  let correct = false;

  if (q.type === "multi") {
    if (userAnswer && arraysEqualAsSets(userAnswer, q.answer)) correct = true;
  } else if (typeof q.answer === "string") {
    if (userAnswer && userAnswer.toLowerCase() === q.answer.toLowerCase()) correct = true;
  }

  if (correct) score++;
  if (q.type === "single" || q.type === "multi") {
    document.querySelectorAll("label").forEach(label => {
      const input = label.querySelector("input");
      if (q.answer instanceof Array) {
        if (q.answer.includes(input.value)) label.classList.add("correct");
        else if (input.checked) label.classList.add("wrong");
      } else {
        if (input.value === q.answer) label.classList.add("correct");
        else if (input.checked) label.classList.add("wrong");
      }
    });
  } else if (q.type === "fill") {
    const input = document.getElementById("fillAnswer");
    if (userAnswer && userAnswer.toLowerCase() === q.answer.toLowerCase()) {
      input.classList.add("correct");
    } else {
      input.classList.add("wrong");
    }
  }
}

function goNext() { stopTimer(); gradeCurrent(); setTimeout(() => { currentQuestion++; loadQuestion(); }, 1200); }
function autoSubmitAndNext() { gradeCurrent(); setTimeout(() => { currentQuestion++; loadQuestion(); }, 1200); }

function endQuiz() {
  stopTimer();
  quizContainer.innerHTML = `<h2>🎉 Quiz Completed!</h2>`;
  scoreText.textContent = `Your Score: ${score} / ${quizData.length}`;
  nextBtn.textContent = "Play Again";
  nextBtn.onclick = restart;
  launchConfetti();
}

function restart() {
  currentQuestion = 0; score = 0; loadQuestion();
  nextBtn.onclick = goNext;
}

function launchConfetti() {
  const duration = 4 * 1000;
  const end = Date.now() + duration;
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const pieces = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    r: Math.random() * 6 + 4,
    d: Math.random() * 0.5 + 0.5,
    color: `hsl(${Math.random()*360},100%,50%)`
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });
    update();
  }
  function update() {
    pieces.forEach(p => {
      p.y += p.d*5;
      if (p.y > canvas.height) {
        p.y = -10; p.x = Math.random()*canvas.width;
      }
    });
  }
  (function run() {
    draw();
    if (Date.now() < end) requestAnimationFrame(run);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}

nextBtn.addEventListener("click", goNext);
loadQuestion();
