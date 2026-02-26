// ===============================
// CONFIGURAÇÕES
// ===============================

const allCardsArray = [
  "img/caveira.jpg",
  "img/doc.jpg",
  "img/dokkaebi.jpg",
  "img/mute.jpg",
  "img/nook.jpg",
  "img/thermite.jpg",
  "img/valkyrie.jpg",
  "img/vigil.jpg",
  "img/warden.jpg"
];

const params = new URLSearchParams(window.location.search);
const difficulty = params.get("difficulty") || "easy";
const mode = params.get("mode") || "single";

const game = document.getElementById("game");
const startBtn = document.getElementById("startBtn");
const winScreen = document.getElementById("winScreen");
const timerElement = document.getElementById("timer");
const restartBtn = document.getElementById("restartBtn");

let totalPairs;
let firstCard = null;
let secondCard = null;
let lockBoard = true;
let matches = 0;

let time = 0;
let interval = null;
let bestRecord = parseInt(localStorage.getItem("bestRecord"));

let currentPlayer = 1;
let p1 = 0;
let p2 = 0;

// ===============================
// MULTIPLAYER
// ===============================

if (mode === "multi") {
  document.getElementById("scoreboard").style.display = "block";
}

function getBestColumns(total) {
  for (let i = Math.floor(Math.sqrt(total)); i >= 1; i--) {
    if (total % i === 0) {
      return total / i;
    }
  }
  return Math.ceil(Math.sqrt(total));
}

// ===============================
// CRIAR TABULEIRO
// ===============================

function createBoard() {

  game.innerHTML = "";
  matches = 0;

  let pairCount = 6;
  if (difficulty === "medium") pairCount = 8;
  if (difficulty === "hard") pairCount = 9;

  totalPairs = pairCount;

  const selected = allCardsArray.slice(0, pairCount);
  const cards = [...selected, ...selected].sort(() => 0.5 - Math.random());

  const columns = getBestColumns(cards.length);
  game.style.gridTemplateColumns = `repeat(${columns}, 120px)`;

  cards.forEach(src => {

    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">
          <img src="${src}">
        </div>
        <div class="card-back">
          <img src="img/r6.jpg">
        </div>
      </div>
    `;

    card.addEventListener("click", () => flipCard(card));
    game.appendChild(card);
  });
}

// ===============================
// VIRAR CARTA
// ===============================

function flipCard(card) {

  if (lockBoard || card === firstCard || card.classList.contains("matched")) return;

  card.classList.add("flip");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  checkMatch();
}

// ===============================
// VERIFICAR MATCH
// ===============================

function checkMatch() {

  lockBoard = true;

  const img1 = firstCard.querySelector(".card-front img").src;
  const img2 = secondCard.querySelector(".card-front img").src;

  if (img1 === img2) {

    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    matches++;

    if (mode === "multi") {
      if (currentPlayer === 1) {
        p1++;
        document.getElementById("p1").textContent = p1;
      } else {
        p2++;
        document.getElementById("p2").textContent = p2;
      }
    }

    resetTurn();

    if (matches >= totalPairs) {
      setTimeout(() => {
        stopTimer();
        showWinScreen();
      }, 600);
    }

  } else {

    firstCard.classList.add("shake");
    secondCard.classList.add("shake");

    setTimeout(() => {

      firstCard.classList.remove("flip", "shake");
      secondCard.classList.remove("flip", "shake");

      if (mode === "multi") {
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        document.getElementById("turn").textContent = currentPlayer;
      }

      resetTurn();

    }, 800);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

// ===============================
// TIMER
// ===============================

function startTimer() {

    if (interval) clearInterval(interval);

    time = 0;
    timerElement.textContent = "Tempo: 0s";

    interval = setInterval(() => {
        time++;
        timerElement.textContent = "Tempo: " + time + "s";
    }, 1000);
}

function stopTimer() {
    clearInterval(interval);
    interval = null;
}

// ===============================
// EFEITO STACK + REDISTRIBUIÇÃO
// ===============================

function stackAndRedistribute() {

  const allCards = Array.from(document.querySelectorAll(".card"));
  const gameRect = game.getBoundingClientRect();

  const centerX = gameRect.width / 2;
  const centerY = gameRect.height / 2;

  // Puxar para o centro
  allCards.forEach(card => {

    const rect = card.getBoundingClientRect();

    const cardCenterX = rect.left - gameRect.left + rect.width / 2;
    const cardCenterY = rect.top - gameRect.top + rect.height / 2;

    const deltaX = centerX - cardCenterX;
    const deltaY = centerY - cardCenterY;

    card.style.transition = "transform 0.8s ease";
    card.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    card.style.zIndex = 1000;
  });

  // Redistribuir suavemente
  setTimeout(() => {

    const shuffled = [...allCards].sort(() => Math.random() - 0.5);

    shuffled.forEach(card => {
      game.appendChild(card);
    });

    void game.offsetHeight;

    shuffled.forEach(card => {
      card.style.transition = "transform 0.8s ease";
      card.style.transform = "translate(0, 0)";
      card.style.zIndex = "";
    });

  }, 800);
}

// ===============================
// TELA DE VITÓRIA
// ===============================

function showWinScreen() {

  const finalTime = document.getElementById("finalTime");
  const recordTime = document.getElementById("recordTime"); // ⚠ ID corrigido
  const winMessage = document.getElementById("winMessage");

  finalTime.textContent = time + "s";

  if (!bestRecord || time < bestRecord) {
    bestRecord = time;
    localStorage.setItem("bestRecord", bestRecord);
  }

  recordTime.textContent = bestRecord + "s";
  /*winMessage.textContent = "Você venceu!";*/
  if (mode === "multi") {
    if (p1 > p2) {
      winMessage.textContent = "Jogador 1 venceu!";
    } else if (p2 > p1) {
      winMessage.textContent = "Jogador 2 venceu!";
    } else {
      winMessage.textContent = "Empate!";
    }
  } else {
    winMessage.textContent = "Você venceu!";
  }

  winScreen.style.display = "flex";
}

// ===============================
// BOTÃO INICIAR
// ===============================

startBtn.addEventListener("click", async () => {

    if (interval) clearInterval(interval); // evita timer duplicado

    const cards = document.querySelectorAll(".card");

    lockBoard = true;
    startBtn.disabled = true;

    // 🔹 1. Virar todas para trás
    cards.forEach(card => card.classList.remove("flip"));
    await new Promise(r => setTimeout(r, 600));

    // 🔹 2. Puxar cada carta direto para o centro
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();

        const deltaX = centerX - (rect.left + rect.width / 2);
        const deltaY = centerY - (rect.top + rect.height / 2);

        card.style.transition = "transform 0.8s ease";
        card.style.transform =
            `translate(${deltaX}px, ${deltaY}px) scale(0.8) rotate(${index * 6}deg)`;

        card.style.zIndex = index;
    });

    await new Promise(r => setTimeout(r, 900));

    // 🔹 3. Rotação cinematográfica
    cards.forEach(card => {
        card.style.transition = "transform 0.6s ease";
        card.style.transform += " rotate(360deg)";
    });

    await new Promise(r => setTimeout(r, 700));

    // 🔹 4. Embaralhar visualmente
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    shuffled.forEach(card => game.appendChild(card));

    // 🔹 5. Voltar suavemente para o grid
    shuffled.forEach(card => {
        card.style.transition = "transform 1s cubic-bezier(0.25, 1, 0.5, 1)";
        card.style.transform = "translate(0,0) scale(1)";
        card.style.zIndex = "";
    });

    await new Promise(r => setTimeout(r, 900));

    // 🔹 6. Resetar estado do jogo
    matches = 0;
    firstCard = null;
    secondCard = null;

    // 🔹 7. Iniciar cronômetro
    startTimer();

    lockBoard = false;
});

// ===============================
// RESTART
// ===============================

restartBtn.addEventListener("click", () => {

    stopTimer();
    time = 0;
    timerElement.textContent = "Tempo: 0s";

    winScreen.style.display = "none";

    p1 = 0;
    p2 = 0;
    currentPlayer = 1;

    if (mode === "multi") {
        document.getElementById("p1").textContent = "0";
        document.getElementById("p2").textContent = "0";
        document.getElementById("turn").textContent = "1";
    }

    createBoard();

    const allCards = document.querySelectorAll(".card");
    allCards.forEach(card => card.classList.add("flip"));

    lockBoard = true;
    startBtn.disabled = false;
});

// ===============================
// IR PARA HOME
// ===============================

function goHome() {
  window.location.href = "home.html";
}

// ===============================
// AO CARREGAR
// ===============================

window.addEventListener("load", () => {

  createBoard();

  const allCards = document.querySelectorAll(".card");
  allCards.forEach(card => card.classList.add("flip"));

  lockBoard = true;
});