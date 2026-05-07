const appTitle = document.querySelector("#app-title");
const eyebrow = document.querySelector("#eyebrow");
const soundButton = document.querySelector("#soundButton");
const soundLabel = document.querySelector("#soundLabel");
const backButton = document.querySelector("#backButton");
const menuScreen = document.querySelector("#menuScreen");
const playScreen = document.querySelector("#playScreen");
const playArea = document.querySelector("#playArea");
const preview = document.querySelector("#preview");
const previewIcon = document.querySelector("#previewIcon");
const previewText = document.querySelector("#previewText");
const menuButtons = document.querySelectorAll(".menu-card");

let audioContext;
let soundEnabled = false;
let activeGame = "menu";
let vehicleIndex = 0;
let movingObjects = [];
let updateMoveCounter = null;
let jumpGame = null;
let peekabooTimer = null;
let dominoTimers = [];

const MASTER_VOLUME = 2;

function scaleVolume(value) {
  return value * MASTER_VOLUME;
}

const games = {
  color: {
    title: "いろ",
    subtitle: "タップで ぴかっ",
    label: "いろの あそび",
    color: "#ff7a66",
    tone: 523.25
  },
  shape: {
    title: "かたち",
    subtitle: "まる さんかく",
    label: "かたちの あそび",
    color: "#6bb7ff",
    tone: 659.25
  },
  sound: {
    title: "おと",
    subtitle: "どん しゃん",
    label: "おとの あそび",
    color: "#ffd65a",
    tone: 783.99
  },
  vehicle: {
    title: "のりもの",
    subtitle: "ぶーん",
    label: "のりものの あそび",
    color: "#76d9ae",
    tone: 392
  },
  move: {
    title: "あーぷん",
    subtitle: "ぽこぽこ",
    label: "あーぷん あそび",
    color: "#ff9f7a",
    tone: 880
  },
  jump: {
    title: "まりお",
    subtitle: "ジャンプ",
    label: "ジャンプの あそび",
    color: "#70d6ff",
    tone: 987.77
  },
  piano: {
    title: "ぴあの",
    subtitle: "ドレミ",
    label: "ぴあのの あそび",
    color: "#f7f0ff",
    tone: 523.25
  },
  peekaboo: {
    title: "ばあ",
    subtitle: "いないいない",
    label: "ばあの あそび",
    color: "#ffe4f0",
    tone: 698.46
  },
  domino: {
    title: "どみの",
    subtitle: "ぱたぱた",
    label: "どみのの あそび",
    color: "#dff8ff",
    tone: 392
  }
};

const colorItems = [
  { name: "あか", value: "#ff675d", tone: 440 },
  { name: "きいろ", value: "#ffd65a", tone: 523.25 },
  { name: "みどり", value: "#76d9ae", tone: 587.33 },
  { name: "あお", value: "#6bb7ff", tone: 659.25 },
  { name: "むらさき", value: "#a88cf5", tone: 783.99 }
];

const shapeItems = [
  { name: "まる", className: "shape-circle", tone: 392 },
  { name: "さんかく", className: "shape-triangle", tone: 493.88 },
  { name: "しかく", className: "shape-square", tone: 587.33 },
  { name: "ほし", className: "shape-star", tone: 698.46 }
];

const soundItems = [
  { name: "ぽん", color: "#ff7a66", effect: "pon" },
  { name: "ころん", color: "#ffd65a", effect: "koron" },
  { name: "ぴよ", color: "#76d9ae", effect: "piyo" },
  { name: "きら", color: "#6bb7ff", effect: "kira" },
  { name: "とん", color: "#a88cf5", effect: "ton" },
  { name: "ぱっ", color: "#ff9f7a", effect: "pa" }
];

const vehicleItems = [
  { name: "くるま", type: "car", color: "#ff7a66", tone: 220 },
  { name: "でんしゃ", type: "train", color: "#6bb7ff", tone: 246.94 },
  { name: "ひこうき", type: "plane", color: "#ffd65a", tone: 293.66 },
  { name: "ふね", type: "boat", color: "#76d9ae", tone: 196 }
];

const moveColors = ["#ff7a66", "#ffd65a", "#76d9ae", "#6bb7ff", "#a88cf5", "#ff9f7a"];
const maxMovingObjects = 30;

const jumpObstacles = [
  { x: 260, type: "block", label: "くりぼー" },
  { x: 440, type: "friend", label: "のこのこ" },
  { x: 650, type: "gap", label: "ぴょん" },
  { x: 850, type: "block", label: "くりぼー" },
  { x: 1040, type: "friend", label: "のこのこ" }
];

const pianoNotes = [
  { name: "ド", frequency: 261.63, color: "#ff7a66" },
  { name: "レ", frequency: 293.66, color: "#ff9f7a" },
  { name: "ミ", frequency: 329.63, color: "#ffd65a" },
  { name: "ファ", frequency: 349.23, color: "#76d9ae" },
  { name: "ソ", frequency: 392, color: "#6bb7ff" },
  { name: "ラ", frequency: 440, color: "#a88cf5" },
  { name: "シ", frequency: 493.88, color: "#f08bd4" },
  { name: "ド", frequency: 523.25, color: "#ff7a66" }
];

const drumItems = [
  { name: "どん", color: "#ff7a66", effect: "kick" },
  { name: "たん", color: "#ffd65a", effect: "tom" },
  { name: "しゃん", color: "#6bb7ff", effect: "cymbal" },
  { name: "ちゃ", color: "#76d9ae", effect: "hat" },
  { name: "ぱん", color: "#a88cf5", effect: "clap" },
  { name: "ころ", color: "#ff9f7a", effect: "roll" }
];

const peekabooCharacters = [
  { name: "いぬ", type: "dog", color: "#ffd1a8" },
  { name: "ねこ", type: "cat", color: "#ffe58f" },
  { name: "パンダ", type: "panda", color: "#ffffff" },
  { name: "くま", type: "bear", color: "#c98f62" },
  { name: "うさぎ", type: "rabbit", color: "#fff4f0" }
];

function ensureAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function playTone(frequency, duration = 0.2) {
  if (!soundEnabled) return;

  const context = ensureAudio();
  if (!context) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(scaleVolume(0.16), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playToneSequence(notes) {
  if (!soundEnabled) return;

  notes.forEach((note, index) => {
    window.setTimeout(() => playTone(note.frequency, note.duration), index * 90);
  });
}

function playSlideTone(startFrequency, endFrequency, duration, type = "sine", volume = 0.16) {
  if (!soundEnabled) return;

  const context = ensureAudio();
  if (!context) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(scaleVolume(volume), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playPianoTone(frequency, duration = 0.42) {
  if (!soundEnabled) return;

  const context = ensureAudio();
  if (!context) return;

  const now = context.currentTime;
  const master = context.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(scaleVolume(0.16), now + 0.012);
  master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  master.connect(context.destination);

  [
    { ratio: 1, volume: 1 },
    { ratio: 2, volume: 0.34 },
    { ratio: 3, volume: 0.12 }
  ].forEach((partial) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency * partial.ratio, now);
    gain.gain.setValueAtTime(partial.volume, now);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  });
}

function playNoise(duration = 0.08, volume = 0.12) {
  if (!soundEnabled) return;

  const context = ensureAudio();
  if (!context) return;

  const bufferSize = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const source = context.createBufferSource();
  const gain = context.createGain();
  const now = context.currentTime;

  gain.gain.setValueAtTime(scaleVolume(volume), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.buffer = buffer;
  source.connect(gain);
  gain.connect(context.destination);
  source.start(now);
}

function playDrumEffect(effect) {
  if (!soundEnabled) return;

  if (effect === "kick") {
    playSlideTone(150, 55, 0.2, "sine", 0.22);
    return;
  }

  if (effect === "tom") {
    playSlideTone(260, 150, 0.18, "triangle", 0.18);
    return;
  }

  if (effect === "cymbal") {
    playNoise(0.32, 0.11);
    window.setTimeout(() => playNoise(0.22, 0.07), 50);
    return;
  }

  if (effect === "hat") {
    playNoise(0.06, 0.09);
    return;
  }

  if (effect === "clap") {
    playNoise(0.05, 0.1);
    window.setTimeout(() => playNoise(0.05, 0.08), 55);
    return;
  }

  if (effect === "roll") {
    [0, 70, 140, 210].forEach((delay, index) => {
      window.setTimeout(() => playSlideTone(240 - index * 20, 160 - index * 14, 0.12, "triangle", 0.12), delay);
    });
  }
}

function playPeekabooHideSound() {
  if (!soundEnabled) return;
  playSlideTone(440, 330, 0.28, "sine", 0.1);
  window.setTimeout(() => playSlideTone(392, 294, 0.36, "sine", 0.1), 220);
  window.setTimeout(() => playTone(261.63, 0.16), 620);
}

function playPeekabooBaaSound() {
  if (!soundEnabled) return;
  playNoise(0.05, 0.08);
  window.setTimeout(() => playSlideTone(392, 784, 0.22, "triangle", 0.2), 20);
  window.setTimeout(() => playTone(1046.5, 0.14), 180);
}

function playDominoSound(index) {
  if (!soundEnabled) return;
  playSlideTone(360 + index * 8, 210 + index * 5, 0.09, "triangle", 0.09);
  if (index % 4 === 0) {
    window.setTimeout(() => playNoise(0.035, 0.045), 18);
  }
}

function playSoundEffect(effect) {
  if (!soundEnabled) return;

  if (effect === "pon") {
    playSlideTone(220, 360, 0.18, "sine", 0.18);
    return;
  }

  if (effect === "koron") {
    playSlideTone(620, 340, 0.32, "triangle", 0.15);
    window.setTimeout(() => playSlideTone(420, 260, 0.22, "triangle", 0.11), 160);
    return;
  }

  if (effect === "piyo") {
    playTone(880, 0.1);
    window.setTimeout(() => playTone(1174.66, 0.12), 110);
    return;
  }

  if (effect === "kira") {
    playTone(1046.5, 0.1);
    window.setTimeout(() => playTone(1318.51, 0.1), 80);
    window.setTimeout(() => playTone(1567.98, 0.16), 160);
    return;
  }

  if (effect === "ton") {
    playSlideTone(180, 120, 0.13, "square", 0.12);
    return;
  }

  if (effect === "pa") {
    playNoise(0.09, 0.13);
    window.setTimeout(() => playTone(720, 0.08), 18);
    return;
  }

  if (effect === "coin") {
    playTone(1318.51, 0.08);
    window.setTimeout(() => playTone(1760, 0.12), 75);
  }
}

function pulse(element) {
  element.classList.remove("pop");
  window.requestAnimationFrame(() => element.classList.add("pop"));
}

function updatePreview(gameKey) {
  const game = games[gameKey];
  previewText.textContent = `${game.label}を えらんだよ`;
  previewIcon.style.background = game.color;
  pulse(preview);
  pulse(previewIcon);
  playTone(game.tone);
}

function createButton(className, label, onClick) {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function clearMovingObjects() {
  movingObjects.forEach((item) => {
    window.clearInterval(item.timer);
    item.element.remove();
  });
  movingObjects = [];
  if (updateMoveCounter) updateMoveCounter();
}

function stopJumpGame() {
  if (!jumpGame) return;
  window.cancelAnimationFrame(jumpGame.frameId);
  jumpGame = null;
}

function stopPeekaboo() {
  if (!peekabooTimer) return;
  window.clearTimeout(peekabooTimer);
  peekabooTimer = null;
}

function stopDominoTimers() {
  dominoTimers.forEach((timer) => window.clearTimeout(timer));
  dominoTimers = [];
}

function showMenu() {
  clearMovingObjects();
  stopJumpGame();
  stopPeekaboo();
  stopDominoTimers();
  updateMoveCounter = null;
  activeGame = "menu";
  appTitle.textContent = "ぽんぽん";
  eyebrow.textContent = "おうちあそび";
  menuScreen.classList.remove("hidden");
  playScreen.classList.add("hidden");
  backButton.classList.add("hidden");
  playArea.replaceChildren();
}

function showGame(gameKey) {
  clearMovingObjects();
  stopJumpGame();
  stopPeekaboo();
  stopDominoTimers();
  updateMoveCounter = null;
  activeGame = gameKey;
  const game = games[gameKey];
  appTitle.textContent = game.title;
  eyebrow.textContent = game.subtitle;
  menuScreen.classList.add("hidden");
  playScreen.classList.remove("hidden");
  backButton.classList.remove("hidden");
  playArea.className = `play-area play-${gameKey}`;
  playArea.replaceChildren();

  if (gameKey === "color") renderColorGame();
  if (gameKey === "shape") renderShapeGame();
  if (gameKey === "sound") renderDrumGame();
  if (gameKey === "vehicle") renderVehicleGame();
  if (gameKey === "move") renderMoveGame();
  if (gameKey === "jump") renderJumpGame();
  if (gameKey === "piano") renderPianoGame();
  if (gameKey === "peekaboo") renderPeekabooGame();
  if (gameKey === "domino") renderDominoGame();
}

function renderColorGame() {
  const stage = document.createElement("div");
  stage.className = "color-stage";

  colorItems.forEach((item, index) => {
    const button = createButton("color-bubble", item.name, () => {
      stage.style.background = item.value;
      button.style.transform = `scale(${index % 2 === 0 ? 1.12 : 1.05})`;
      setTimeout(() => {
        button.style.transform = "";
      }, 180);
      playTone(item.tone);
    });
    button.style.background = item.value;
    stage.append(button);
  });

  playArea.append(stage);
}

function renderShapeGame() {
  const stage = document.createElement("div");
  stage.className = "shape-stage";

  const bigShape = document.createElement("button");
  bigShape.className = "big-shape shape-circle";
  bigShape.type = "button";
  bigShape.setAttribute("aria-label", "かたちをかえる");

  const strip = document.createElement("div");
  strip.className = "shape-strip";

  function setShape(item) {
    bigShape.className = `big-shape ${item.className}`;
    pulse(bigShape);
    playTone(item.tone);
  }

  shapeItems.forEach((item) => {
    const button = createButton(`shape-choice shape-choice-${item.className.replace("shape-", "")}`, item.name, () => setShape(item));
    const mark = document.createElement("span");
    mark.className = `shape-choice-mark ${item.className}`;
    mark.setAttribute("aria-hidden", "true");
    button.prepend(mark);
    strip.append(button);
  });

  bigShape.addEventListener("click", () => {
    const current = shapeItems.findIndex((item) => bigShape.classList.contains(item.className));
    const next = shapeItems[(current + 1) % shapeItems.length];
    setShape(next);
  });

  stage.append(bigShape, strip);
  playArea.append(stage);
}

function renderSoundGame() {
  const stage = document.createElement("div");
  stage.className = "sound-stage";

  soundItems.forEach((item) => {
    const button = createButton("sound-pad", item.name, () => {
      pulse(button);
      playSoundEffect(item.effect);
    });
    button.style.background = item.color;
    stage.append(button);
  });

  playArea.append(stage);
}

function renderVehicleGame() {
  const stage = document.createElement("div");
  stage.className = "vehicle-stage";

  const scene = document.createElement("div");
  scene.className = "vehicle-scene scene-car";

  const ground = document.createElement("div");
  ground.className = "vehicle-ground ground-car";

  const vehicle = document.createElement("button");
  vehicle.className = "vehicle-item vehicle-car";
  vehicle.type = "button";
  vehicle.setAttribute("aria-label", "のりものをはしらせる");

  function setVehicle() {
    const item = vehicleItems[vehicleIndex % vehicleItems.length];
    stage.className = `vehicle-stage vehicle-stage-${item.type}`;
    scene.className = `vehicle-scene scene-${item.type}`;
    ground.className = `vehicle-ground ground-${item.type}`;
    vehicle.className = `vehicle-item vehicle-${item.type}`;
    vehicle.style.setProperty("--vehicle-color", item.color);
    vehicle.dataset.label = item.name;
    vehicle.classList.remove("drive");
    window.requestAnimationFrame(() => vehicle.classList.add("drive"));
    playTone(item.tone, 0.34);
    vehicleIndex += 1;
  }

  vehicle.addEventListener("click", setVehicle);
  stage.addEventListener("click", (event) => {
    if (event.target === vehicle) return;
    setVehicle();
  });

  setVehicle();
  scene.append(vehicle);
  stage.append(scene, ground);
  playArea.append(stage);
}

function renderMoveGame() {
  const stage = document.createElement("div");
  stage.className = "move-stage";

  const clearButton = createButton("clear-objects-button", "ぜんぶ きえる", (event) => {
    event.stopPropagation();
    clearMovingObjects();
    playTone(261.63, 0.24);
  });

  const counter = document.createElement("div");
  counter.className = "move-counter";
  counter.textContent = `0 / ${maxMovingObjects}`;

  function updateCounter() {
    counter.textContent = `${movingObjects.length} / ${maxMovingObjects}`;
  }

  updateMoveCounter = updateCounter;

  function moveObject(element) {
    const rect = stage.getBoundingClientRect();
    const size = element.offsetWidth || 74;
    const maxX = Math.max(0, rect.width - size - 12);
    const maxY = Math.max(0, rect.height - size - 92);
    const x = 6 + Math.random() * maxX;
    const y = 6 + Math.random() * maxY;
    element.style.transform = `translate(${x}px, ${y}px) rotate(${Math.random() * 28 - 14}deg)`;
  }

  function removeObject(item) {
    window.clearInterval(item.timer);
    item.element.remove();
    movingObjects = movingObjects.filter((current) => current !== item);
    updateCounter();
    playTone(329.63, 0.16);
  }

  function spawnObject(event) {
    if (event.target !== stage) return;
    if (movingObjects.length >= maxMovingObjects) {
      pulse(counter);
      playTone(196, 0.16);
      return;
    }

    const object = document.createElement("button");
    object.className = "moving-object";
    object.type = "button";
    object.setAttribute("aria-label", "きえる");
    const size = 70 + Math.floor(Math.random() * 28);
    object.style.width = `${size}px`;
    object.style.height = `${size}px`;

    const item = {
      element: object,
      timer: window.setInterval(() => moveObject(object), 900 + Math.random() * 900)
    };

    object.addEventListener("click", (clickEvent) => {
      clickEvent.stopPropagation();
      removeObject(item);
    });

    stage.append(object);
    movingObjects.push(item);
    updateCounter();

    const rect = stage.getBoundingClientRect();
    const objectSize = object.offsetWidth || 82;
    const startX = 6 + Math.random() * Math.max(0, rect.width - objectSize - 12);
    const startY = 6 + Math.random() * Math.max(0, rect.height - objectSize - 98);
    object.style.transform = `translate(${startX}px, ${startY}px)`;
    pulse(object);
    playTone(420 + movingObjects.length * 42, 0.18);
    window.setTimeout(() => moveObject(object), 180);
  }

  stage.addEventListener("click", spawnObject);
  stage.append(clearButton, counter);
  playArea.append(stage);
}

function renderJumpGame() {
  const stage = document.createElement("div");
  stage.className = "jump-stage";

  const sky = document.createElement("div");
  sky.className = "jump-sky";

  const world = document.createElement("div");
  world.className = "jump-world";

  const ground = document.createElement("div");
  ground.className = "jump-ground";

  const hero = document.createElement("div");
  hero.className = "jump-hero";
  hero.setAttribute("aria-hidden", "true");

  const goal = document.createElement("div");
  goal.className = "jump-goal";
  goal.textContent = "ゴール";

  const jumpButton = createButton("jump-button", "ジャンプ", () => {
    if (!jumpGame || jumpGame.isJumping) return;
    jumpGame.isJumping = true;
    jumpGame.jumpStart = performance.now();
    playSoundEffect("piyo");
  });

  const message = document.createElement("div");
  message.className = "jump-message";
  message.textContent = "すすむよ";

  const coinCounter = document.createElement("div");
  coinCounter.className = "coin-counter";
  coinCounter.textContent = "コイン 0";

  jumpObstacles.forEach((item) => {
    const obstacle = document.createElement("div");
    obstacle.className = `jump-obstacle obstacle-${item.type}`;
    obstacle.style.left = `${item.x}px`;
    obstacle.textContent = item.label;
    obstacle.dataset.x = String(item.x);
    obstacle.dataset.hit = "false";
    world.append(obstacle);
  });

  goal.style.left = "1230px";
  world.append(ground, goal);
  sky.append(world, hero);
  stage.append(sky, message, coinCounter, jumpButton);
  playArea.append(stage);

  jumpGame = {
    frameId: 0,
    progress: 0,
    speed: 1.12,
    isJumping: false,
    jumpStart: 0,
    lastTime: performance.now(),
    coins: [],
    coinCount: 0
  };

  function updateCoinCounter() {
    coinCounter.textContent = `コイン ${jumpGame ? jumpGame.coinCount : 0}`;
  }

  function removeCoin(coin) {
    coin.element.remove();
    jumpGame.coins = jumpGame.coins.filter((item) => item !== coin);
  }

  function clearCoins() {
    jumpGame.coins.forEach((coin) => coin.element.remove());
    jumpGame.coins = [];
  }

  function resetRound(text) {
    jumpGame.progress = 0;
    jumpGame.speed = 1.12;
    jumpGame.isJumping = false;
    jumpGame.coinCount = 0;
    clearCoins();
    updateCoinCounter();
    message.textContent = text;
    world.querySelectorAll(".jump-obstacle").forEach((item) => {
      item.dataset.hit = "false";
    });
  }

  function spawnCoin(event) {
    if (!jumpGame) return;
    if (event.target.closest(".jump-button")) return;

    const coin = document.createElement("div");
    coin.className = "jump-coin";
    const item = {
      element: coin,
      x: jumpGame.progress + 210 + Math.random() * 90,
      bottom: 238 + Math.random() * 56,
      velocity: 0
    };

    coin.style.left = `${item.x}px`;
    coin.style.bottom = `${item.bottom}px`;
    world.append(coin);
    jumpGame.coins.push(item);
    playTone(987.77, 0.08);
  }

  sky.addEventListener("click", spawnCoin);

  function tick(now) {
    if (!jumpGame) return;

    const delta = Math.min(32, now - jumpGame.lastTime);
    jumpGame.lastTime = now;
    jumpGame.progress += jumpGame.speed * delta * 0.06;

    let jumpY = 0;
    if (jumpGame.isJumping) {
      const elapsed = now - jumpGame.jumpStart;
      const total = 1120;
      const phase = Math.min(1, elapsed / total);
      jumpY = Math.sin(phase * Math.PI) * 172;
      if (phase >= 1) {
        jumpGame.isJumping = false;
      }
    }

    world.style.transform = `translateX(${-jumpGame.progress}px)`;
    hero.style.transform = `translateY(${-jumpY}px)`;

    const heroBox = {
      left: 104,
      right: 162,
      bottom: 70 + jumpY,
      top: 140 + jumpY
    };

    jumpGame.coins.slice().forEach((coin) => {
      coin.velocity = Math.min(7.8, coin.velocity + 0.18);
      coin.bottom = Math.max(76, coin.bottom - coin.velocity);
      coin.element.style.bottom = `${coin.bottom}px`;

      const coinBox = {
        left: coin.x - jumpGame.progress,
        right: coin.x - jumpGame.progress + 42,
        bottom: coin.bottom,
        top: coin.bottom + 42
      };

      const isTouching =
        coinBox.left < heroBox.right &&
        coinBox.right > heroBox.left &&
        coinBox.bottom < heroBox.top &&
        coinBox.top > heroBox.bottom;

      if (isTouching) {
        removeCoin(coin);
        jumpGame.coinCount += 1;
        updateCoinCounter();
        playSoundEffect("coin");
      }
    });

    world.querySelectorAll(".jump-obstacle").forEach((obstacle) => {
      const obstacleX = Number(obstacle.dataset.x);
      const screenX = obstacleX - jumpGame.progress;
      const isGap = obstacle.classList.contains("obstacle-gap");
      const obstacleWidth = isGap ? 116 : obstacle.classList.contains("obstacle-friend") ? 62 : 58;
      const obstacleHeight = isGap ? 76 : obstacle.classList.contains("obstacle-friend") ? 46 : 58;
      const obstacleBottom = isGap ? 0 : 76;
      const hitPaddingX = isGap ? 12 : obstacleWidth * 0.34;
      const hitPaddingY = isGap ? 0 : obstacleHeight * 0.34;
      const obstacleBox = {
        left: screenX + hitPaddingX,
        right: screenX + obstacleWidth - hitPaddingX,
        bottom: obstacleBottom + hitPaddingY,
        top: obstacleBottom + obstacleHeight - hitPaddingY
      };
      const heroHitBox = {
        left: 120,
        right: 146,
        bottom: 86 + jumpY,
        top: 126 + jumpY
      };
      const isNear =
        heroHitBox.left < obstacleBox.right &&
        heroHitBox.right > obstacleBox.left &&
        heroHitBox.bottom < obstacleBox.top &&
        heroHitBox.top > obstacleBox.bottom;
      const canPass = isGap ? jumpY > 54 : false;

      if (isNear && obstacle.dataset.hit === "false" && !canPass) {
        obstacle.dataset.hit = "true";
        jumpGame.progress = Math.max(0, jumpGame.progress - 72);
        message.textContent = obstacle.classList.contains("obstacle-gap") ? "ぴょん" : "もういっかい";
        pulse(hero);
        playSoundEffect("ton");
      }
    });

    if (jumpGame.progress >= 1160) {
      message.textContent = "ついたよ";
      playSoundEffect("kira");
      jumpGame.coinCount = 0;
      updateCoinCounter();
      window.setTimeout(() => {
        if (jumpGame) resetRound("もういちど");
      }, 900);
    }

    jumpGame.frameId = window.requestAnimationFrame(tick);
  }

  jumpGame.frameId = window.requestAnimationFrame(tick);
}

function renderPianoGame() {
  const stage = document.createElement("div");
  stage.className = "piano-stage";

  const display = document.createElement("div");
  display.className = "piano-display";
  display.textContent = "♪";

  const keys = document.createElement("div");
  keys.className = "piano-keys";

  function playNote(note, key) {
    display.textContent = note.name;
    display.style.setProperty("--display-color", note.color);
    pulse(display);
    pulse(key);
    playPianoTone(note.frequency);
  }

  pianoNotes.forEach((note, index) => {
    const key = createButton("piano-key", note.name, () => playNote(note, key));
    key.style.setProperty("--key-color", note.color);
    key.dataset.note = note.name;
    key.dataset.index = String(index);
    keys.append(key);
  });

  const autoButton = createButton("piano-auto-button", "ドレミ", () => {
    const keyList = [...keys.querySelectorAll(".piano-key")];
    pianoNotes.forEach((note, index) => {
      window.setTimeout(() => playNote(note, keyList[index]), index * 260);
    });
  });

  stage.append(display, keys, autoButton);
  playArea.append(stage);
}

function renderDrumGame() {
  const stage = document.createElement("div");
  stage.className = "drum-stage";

  drumItems.forEach((item) => {
    const pad = createButton("drum-pad", item.name, () => {
      pulse(pad);
      playDrumEffect(item.effect);
    });
    pad.style.setProperty("--pad-color", item.color);
    stage.append(pad);
  });

  playArea.append(stage);
}

function renderPeekabooGame() {
  const stage = document.createElement("div");
  stage.className = "peekaboo-stage";

  const leftButton = createButton("peek-arrow peek-arrow-left", "", () => switchCharacter(-1));
  leftButton.setAttribute("aria-label", "まえの なかま");

  const rightButton = createButton("peek-arrow peek-arrow-right", "", () => switchCharacter(1));
  rightButton.setAttribute("aria-label", "つぎの なかま");

  const characterButton = createButton("peek-character is-hidden", "", reveal);
  characterButton.setAttribute("aria-label", "ばあ");

  const face = document.createElement("span");
  face.className = "peek-face";
  face.setAttribute("aria-hidden", "true");

  const ears = document.createElement("span");
  ears.className = "peek-ears";
  ears.setAttribute("aria-hidden", "true");

  const eyes = document.createElement("span");
  eyes.className = "peek-eyes";
  eyes.setAttribute("aria-hidden", "true");

  const nose = document.createElement("span");
  nose.className = "peek-nose";
  nose.setAttribute("aria-hidden", "true");

  const mouth = document.createElement("span");
  mouth.className = "peek-mouth";
  mouth.setAttribute("aria-hidden", "true");

  const hands = document.createElement("span");
  hands.className = "peek-hands";
  hands.setAttribute("aria-hidden", "true");

  const label = document.createElement("div");
  label.className = "peek-label";

  characterButton.append(ears, face, eyes, nose, mouth, hands);
  const controls = document.createElement("div");
  controls.className = "peek-controls";
  controls.append(leftButton, label, rightButton);

  stage.append(characterButton, controls);
  playArea.append(stage);

  let characterIndex = 0;
  let hidden = true;

  function setCharacter() {
    const character = peekabooCharacters[characterIndex];
    characterButton.className = `peek-character character-${character.type} ${hidden ? "is-hidden" : "is-revealed"}`;
    characterButton.style.setProperty("--character-color", character.color);
    label.textContent = character.name;
  }

  function hide(playSound = true) {
    stopPeekaboo();
    hidden = true;
    setCharacter();
    if (playSound) playPeekabooHideSound();
  }

  function reveal() {
    if (!hidden) return;
    hidden = false;
    setCharacter();
    pulse(characterButton);
    playPeekabooBaaSound();
    peekabooTimer = window.setTimeout(() => hide(true), 1000);
  }

  function switchCharacter(direction) {
    characterIndex = (characterIndex + direction + peekabooCharacters.length) % peekabooCharacters.length;
    hide(true);
  }

  setCharacter();
  window.setTimeout(() => playPeekabooHideSound(), 120);
}

function renderDominoGame() {
  const stage = document.createElement("div");
  stage.className = "domino-stage";

  const message = document.createElement("div");
  message.className = "domino-message";
  message.textContent = "タップ";

  const lane = document.createElement("div");
  lane.className = "domino-lane";

  let isFalling = false;
  const count = 16;

  function layoutDominoes() {
    stopDominoTimers();
    isFalling = false;
    lane.replaceChildren();
    message.textContent = "タップ";

    const width = lane.clientWidth || stage.clientWidth || 320;
    const height = lane.clientHeight || stage.clientHeight || 420;
    const marginX = 56;
    const usableWidth = Math.max(1, width - marginX * 2);
    const baseY = height * (0.5 + (Math.random() - 0.5) * 0.08);
    const amplitude = height * (0.1 + Math.random() * 0.05);
    const wave = Math.PI * (0.9 + Math.random() * 0.35);
    const phase = Math.random() * Math.PI * 2;
    const colorOffset = Math.floor(Math.random() * 6);

    const points = [];
    for (let index = 0; index < count; index += 1) {
      const progress = index / (count - 1);
      const x = marginX + usableWidth * progress;
      const y = baseY + Math.sin(progress * wave + phase) * amplitude;
      points.push({ x, y });
    }

    points.forEach((point, index) => {
      const next = points[Math.min(index + 1, points.length - 1)];
      const prev = points[Math.max(index - 1, 0)];
      const pathAngle = Math.atan2(next.y - prev.y, next.x - prev.x) * 180 / Math.PI;
      const standAngle = Math.max(-20, Math.min(20, pathAngle * 0.35));
      const fallAngle = pathAngle + 86;
      const domino = document.createElement("button");
      domino.className = "domino-piece";
      domino.type = "button";
      domino.style.left = `${point.x}px`;
      domino.style.top = `${point.y}px`;
      domino.style.setProperty("--stand-angle", `${standAngle}deg`);
      domino.style.setProperty("--fall-angle", `${fallAngle}deg`);
      domino.style.setProperty("--domino-color", `var(--domino-${(index + colorOffset) % 6})`);
      domino.setAttribute("aria-label", "ドミノ");
      lane.append(domino);
    });
  }

  function startDominoes() {
    if (isFalling) return;
    isFalling = true;
    message.textContent = "ぱたぱた";
    const dominoes = [...lane.querySelectorAll(".domino-piece")];

    dominoes.forEach((domino, index) => {
      const timer = window.setTimeout(() => {
        domino.classList.add("is-fallen");
        playDominoSound(index);
      }, index * 120);
      dominoTimers.push(timer);
    });

    const resetTimer = window.setTimeout(() => {
      layoutDominoes();
    }, dominoes.length * 120 + 1000);
    dominoTimers.push(resetTimer);
  }

  stage.addEventListener("click", startDominoes);
  stage.append(lane, message);
  playArea.append(stage);
  window.requestAnimationFrame(layoutDominoes);
}

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.classList.toggle("sound-on", soundEnabled);
  soundLabel.textContent = soundEnabled ? "おと オン" : "おと オフ";
  if (soundEnabled) {
    ensureAudio();
    playTone(440);
  }
});

backButton.addEventListener("click", () => {
  playToneSequence([
    { frequency: 392, duration: 0.12 },
    { frequency: 261.63, duration: 0.16 }
  ]);
  showMenu();
});

menuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const gameKey = button.dataset.game;
    updatePreview(gameKey);
    setTimeout(() => showGame(gameKey), 120);
  });
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
