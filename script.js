const flowerWrapper = document.getElementById("flower-wrapper");
const flower = document.getElementById("flower");
const progressFill = document.getElementById("progress-fill");
const flowerInstruction = document.getElementById("flower-instruction");
const messageCard = document.getElementById("message-card");
const burstContainer = document.getElementById("burst-container");
const saveButton = document.getElementById("save-btn");

const HOLD_DURATION = 2000;
const RING_LENGTH = 553;

let holdStartTime = 0;
let animationFrame = null;
let isHolding = false;
let messageRevealed = false;
let hideCardTimeout = null;

/* ============================================================
   COMEÇAR A SEGURAR
   ============================================================ */

function startHold(event) {
  if (
    event.type === "keydown" &&
    event.key !== "Enter" &&
    event.key !== " "
  ) {
    return;
  }

  if (event.type === "keydown" && event.repeat) {
    return;
  }

  event.preventDefault();

  /*
    Caso a mensagem já esteja aberta,
    reinicia tudo antes de começar novamente.
  */
  if (messageRevealed) {
    resetInteraction();
  }

  if (isHolding) {
    return;
  }

  isHolding = true;
  holdStartTime = performance.now();

  flowerWrapper.classList.add("is-holding");
  flowerWrapper.setAttribute("aria-pressed", "true");

  flowerInstruction.textContent = "Continue segurando...";
  flowerInstruction.classList.remove("hidden");

  cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(updateProgress);
}

/* ============================================================
   ATUALIZAR PROGRESSO
   ============================================================ */

function updateProgress(currentTime) {
  if (!isHolding) {
    return;
  }

  const elapsedTime = currentTime - holdStartTime;
  const progress = Math.min(elapsedTime / HOLD_DURATION, 1);

  const offset = RING_LENGTH - RING_LENGTH * progress;
  progressFill.style.strokeDashoffset = offset;

  if (progress >= 1) {
    revealMessage();
    return;
  }

  animationFrame = requestAnimationFrame(updateProgress);
}

/* ============================================================
   CANCELAR AO SOLTAR
   ============================================================ */

function cancelHold(event) {
  if (
    event?.type === "keyup" &&
    event.key !== "Enter" &&
    event.key !== " "
  ) {
    return;
  }

  if (!isHolding) {
    return;
  }

  isHolding = false;

  cancelAnimationFrame(animationFrame);
  animationFrame = null;

  flowerWrapper.classList.remove("is-holding");
  flowerWrapper.setAttribute("aria-pressed", "false");

  /*
    Só volta o progresso para zero quando
    a mensagem ainda não foi revelada.
  */
  if (!messageRevealed) {
    progressFill.style.strokeDashoffset = RING_LENGTH;
    flowerInstruction.textContent = "Pressione e segure a flor";
  }
}

/* ============================================================
   REVELAR MENSAGEM
   ============================================================ */

function revealMessage() {
  isHolding = false;
  messageRevealed = true;

  cancelAnimationFrame(animationFrame);
  animationFrame = null;

  flowerWrapper.classList.remove("is-holding");
  flowerWrapper.setAttribute("aria-pressed", "false");

  progressFill.style.strokeDashoffset = 0;

  flower.classList.remove("blooming");

  /*
    Faz a animação funcionar novamente,
    mesmo depois de reiniciar.
  */
  void flower.offsetWidth;

  flower.classList.add("blooming");

  flowerInstruction.textContent =
    "Aperte a flor novamente para reiniciar";

  clearTimeout(hideCardTimeout);

  messageCard.hidden = false;
  messageCard.setAttribute("aria-hidden", "false");

  requestAnimationFrame(() => {
    messageCard.classList.add("is-visible");
  });

  createHeartBurst();

  setTimeout(() => {
    flower.classList.remove("blooming");
  }, 900);
}

/* ============================================================
   REINICIAR INTERAÇÃO
   ============================================================ */

function resetInteraction() {
  messageRevealed = false;
  isHolding = false;

  cancelAnimationFrame(animationFrame);
  animationFrame = null;

  clearTimeout(hideCardTimeout);

  flowerWrapper.classList.remove("is-holding");
  flowerWrapper.setAttribute("aria-pressed", "false");

  flower.classList.remove("blooming");

  progressFill.style.strokeDashoffset = RING_LENGTH;

  flowerInstruction.classList.remove("hidden");
  flowerInstruction.textContent = "Pressione e segure a flor";

  messageCard.classList.remove("is-visible");
  messageCard.setAttribute("aria-hidden", "true");

  /*
    Espera a animação de saída terminar
    antes de aplicar hidden novamente.
  */
  hideCardTimeout = setTimeout(() => {
    if (!messageRevealed) {
      messageCard.hidden = true;
    }
  }, 800);
}

/* ============================================================
   EXPLOSÃO DE CORAÇÕES
   ============================================================ */

function createHeartBurst() {
  const flowerPosition = flowerWrapper.getBoundingClientRect();

  const centerX = flowerPosition.left + flowerPosition.width / 2;
  const centerY = flowerPosition.top + flowerPosition.height / 2;

  const symbols = ["❤️", "💙", "🌹", "✨"];

  for (let index = 0; index < 24; index++) {
    const particle = document.createElement("span");

    particle.classList.add("burst-particle");
    particle.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    const angle = (Math.PI * 2 * index) / 24;
    const distance = 80 + Math.random() * 140;

    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance;
    const rotation = `${Math.random() * 360 - 180}deg`;

    particle.style.left = `${centerX}px`;
    particle.style.top = `${centerY}px`;

    particle.style.setProperty("--dx", `${moveX}px`);
    particle.style.setProperty("--dy", `${moveY}px`);
    particle.style.setProperty("--dr", rotation);

    burstContainer.appendChild(particle);

    particle.addEventListener(
      "animationend",
      () => {
        particle.remove();
      },
      { once: true }
    );
  }
}

/* ============================================================
   BOTÃO GUARDAR
   ============================================================ */



/* ============================================================
   EVENTOS DO MOUSE, TOQUE E TECLADO
   ============================================================ */

flowerWrapper.addEventListener("pointerdown", startHold);
flowerWrapper.addEventListener("pointerup", cancelHold);
flowerWrapper.addEventListener("pointercancel", cancelHold);
flowerWrapper.addEventListener("pointerleave", cancelHold);

flowerWrapper.addEventListener("keydown", startHold);
flowerWrapper.addEventListener("keyup", cancelHold);

flowerWrapper.addEventListener("contextmenu", event => {
  event.preventDefault();
});

/* Evita que a interação continue ao trocar de aba. */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelHold();
  }
});

/* ============================================================
   ESTADO INICIAL
   ============================================================ */

progressFill.style.strokeDasharray = RING_LENGTH;
progressFill.style.strokeDashoffset = RING_LENGTH;

messageCard.hidden = true;
messageCard.setAttribute("aria-hidden", "true");

updateSavedButton();