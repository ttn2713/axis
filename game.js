(() => {
  "use strict";

  /* --------------------------------------------------------------------------
     AXIS — a minimal Cartesian defense game.
     World units are Cartesian: +x right, +y up. The fullscreen view is fitted
     to 16 units on the shorter axis, so the starting frame covers at least
     [-8, 8] on both axes. The world itself extends from -20 to 20.
     -------------------------------------------------------------------------- */

  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("stage");
  const waveValueEl = document.getElementById("waveValue");
  const waveClockEl = document.getElementById("waveClock");
  const pointsValueEl = document.getElementById("pointsValue");
  const pointsEl = document.querySelector(".points");
  const healthPipsEl = document.getElementById("healthPips");
  const buildBar = document.getElementById("buildBar");
  const controlHint = document.getElementById("controlHint");
  const gameOverEl = document.getElementById("gameOver");
  const finalWaveEl = document.getElementById("finalWave");
  const finalPointsEl = document.getElementById("finalPoints");
  const buildToolInfoEl = document.getElementById("buildToolInfo");
  const weaponPromptEl = document.getElementById("weaponPrompt");
  const dayVisitsEl = document.getElementById("dayVisits");
  const coinIconImage = new Image();
  coinIconImage.src = "coin-icon.png";
  const restartBtn = document.getElementById("restartBtn");
  const configDialog = document.getElementById("configDialog");
  const configForm = document.getElementById("configForm");
  const configTitleEl = document.getElementById("configTitle");
  const configBodyEl = document.getElementById("configBody");
  const configErrorEl = document.getElementById("configError");
  const configConfirmBtn = document.getElementById("configConfirm");
  const tutorialOneEl = document.getElementById("tutorialOne");
  const tutorialTwoEl = document.getElementById("tutorialTwo");
  const levelUpGuideEl = document.getElementById("levelUpGuide");
  const mainMenuEl = document.getElementById("mainMenu");
  const startGameBtn = document.getElementById("startGameBtn");
  const characterCards = Array.from(document.querySelectorAll(".character-card"));
  const meleeHintEl = document.getElementById("meleeHint");
  const buildTooltipEl = document.getElementById("buildTooltip");
  const skipWaveBtn = document.getElementById("skipWaveBtn");
  const buildTimeNoticeEl = document.getElementById("buildTimeNotice");
  const turretCapacityEl = document.getElementById("turretCapacity");
  const levelReadoutEl = document.getElementById("levelReadout");
  const toolButtons = Array.from(document.querySelectorAll(".build-tool"));

  /* Constants */
  const VIEW_SIZE = 16;
  const WORLD_LEFT = -20;
  const WORLD_RIGHT = 20;
  const WORLD_BOTTOM = -20;
  const WORLD_TOP = 20;
  const START_POINTS = 0;
  const MAX_HP = 10;
  const XP_TO_LEVEL_2 = 50;
  const XP_CIRCLE = 1;
  const XP_TRIANGLE = 3;
  const XP_CRESCENT = 3;
  const XP_BOSS = 10;
  const MAX_LEVEL = 2;

  const PLAYER_DRAW_SCALE = 0.5;
  const PLAYER_HW = 0.19;
  const PLAYER_HH = 0.26;
  const MOVE_SPEED = 4.6;
  const GRAVITY = -29;
  const JUMP_SPEED = 11.6;

  const FIRE_INTERVAL = 1;
  const BOLT_SPEED = 24;
  const BOLT_LIFE = 2.2;
  const GRAPPLE_RANGE = 7.5;
  const GRAPPLE_SPEED = 38;
  const GRAPPLE_PULL_ACCEL = 105;
  const GRAPPLE_MAX_SPEED = 24;

  const PORTAL_X = 20;
  const FIRST_WAVE_DELAY = 10;
  const WAVE_INTERVAL = 40;
  const PORTAL_OPEN_TIME = 3.2;
  const PORTAL_VISIBLE_WIDTH = 1.16;
  const PORTAL_HEIGHT = 2.25;

  const MONSTER_HP = 5;
  const MONSTER_R = 0.43;
  const MONSTER_REWARD = 100;
  const TRIANGLE_HP = 15;
  const TRIANGLE_HW = 0.62;
  const TRIANGLE_HH = 0.76;
  const TRIANGLE_REWARD = 200;
  const CRESCENT_HP = 10;
  const CRESCENT_RADIUS = 0.48;
  const CRESCENT_REWARD = 200;
  const CRESCENT_SPEED = 1.25;
  const CRESCENT_AMPLITUDE = 1.35;
  const CRESCENT_BOMB_INTERVAL = 2.2;
  const CRESCENT_BOMB_DAMAGE = 2;

  const COST = { tower: 300, platform: 100, healer: 1200, fireball: 800 };
  const BUILD_MS = { tower: 2000, platform: 1000, healer: 2000, fireball: 2000 };
  const REFUND_RATE = 0.25;
  const TOWER_DAMAGE = 1;
  const TOWER_FIRE_INTERVAL = 1;
  const TOWER_L2_DAMAGE = 2;
  const TOWER_L2_FIRE_INTERVAL = 0.85;
  const TOWER_L2_COST = 400;
  const FIREBALL_L2_COST = 1200;
  const PATH_SHOT_SPEED = 15;
  const PATH_SHOT_LIFE = 4;
  const HEALER_W = 2;
  const HEALER_H = 2;
  const HEAL_INTERVAL = 10;
  const HEAL_AMOUNT = 1;
  const HEAL_INTERVAL_L2 = 9.5;
  const HEAL_AMOUNT_L2 = 2;
  const HEALER_L2_COST = 600;
  const FIREBALL_TOWER_H = 1;
  const FIREBALL_TOWER_W = 2;
  const FIREBALL_SIZE = 0.5;
  const FIREBALL_SPEED = 13;
  const FIREBALL_INTERVAL = 2;
  const FIREBALL_DAMAGE = 4;
  const FIREBALL_L2_DAMAGE = 6;
  const FIREBALL_L2_INTERVAL = 1.7;
  const FIREBALL_BLAST_RADIUS = 1;
  const BURN_WIDTH = 2;
  const BURN_DURATION = 4;
  const BURN_DURATION_L2 = 7;
  const BURN_INTERVAL = 1;
  const BURN_DAMAGE = 1;
  const BURN_DAMAGE_L2 = 2;
  const FIREBALL_RANGE_AREA = 40;
  const FIREBALL_RANGE_SCAN = 24;
  const MAX_TURRETS = 10;
  const LEVEL2_TURRET_BONUS = 5;
  const LEVEL2_HP_BONUS = 2;
  const PLAYER_IFRAME = 0.5;
  const BOSS_HP = 100;
  const BOSS_HW = 1.5;
  const BOSS_HH = 2;
  const BOSS_DAMAGE = 5;
  const BOSS_REWARD = 500;
  const BOSS_SPEED = 0.34;
  const BOSS_ATTACK_GAP = 2;
  const BOSS_WARNING_TIME = 1.5;
  const BOSS_GRAB_INTERVAL = 5;
  const BOSS_GRAB_COUNT = 2;
  const MELEE_RANGE = 4.32;
  const MELEE_DAMAGE = 4;
  const MELEE_COOLDOWN = 1.0;
  const MELEE_COMBO_WINDOW = 1.1;
  const BEAM_META = {
    total: 118,
    columns: 12,
    frameWidth: 200,
    frameHeight: 220,
    fps: 30,
  };
  const MELEE_EFFECT_DURATION = 0.52;
  const BEAM_DURATION = BEAM_META.total / BEAM_META.fps;

  const COLORS = {
    ink: "#0b0b0b",
    red: "#dc3f31",
    blue: "#2d5bd1",
    grid: "#efede7",
    gridMajor: "#e7e4dc",
    muted: "#aaa69c",
    faint: "#d8d4c9",
    white: "#ffffff",
    cyan: "#19e3c8",
    cyanLight: "#c7fff8",
    cyanDark: "#0b8f86",
    green: "#2fb86f",
    greenLight: "#c9ffe2",
  };

  /* View state */
  let W = 1;
  let H = 1;
  let DPR = 1;
  let scale = 1;
  let camX = 0;
  let camY = 0;
  let camTargetX = 0;
  let camTargetY = 0;

  /* Runtime state */
  let game;
  let player;
  let lastTimestamp = 0;
  let debugEnabled = false;
  let tutorialTimers = [];
  let levelUpGuideTimer = null;
  let selectedCharacter = "mouse";
  let configCardPos = null;
  let configDrag = null;
  let audioContext = null;

  const keys = new Set();
  const mouse = { sx: 0, sy: 0, inside: false, leftDown: false };
  const weaponImage = new Image();
  let weaponImageReady = false;
  weaponImage.addEventListener("load", () => {
    weaponImageReady = true;
  });
  weaponImage.src = "weapon.png";

  const beamRuneImage = new Image();
  let beamRuneReady = false;
  beamRuneImage.addEventListener("load", () => {
    beamRuneReady = true;
  });
  beamRuneImage.src = "beam-rune.png";

  const beamSheetImage = new Image();
  let beamSheetReady = false;
  beamSheetImage.addEventListener("load", () => {
    beamSheetReady = true;
  });
  beamSheetImage.src = "beam-sheet.png";

  const fireballBodyImage = new Image();
  let fireballBodyReady = false;
  fireballBodyImage.addEventListener("load", () => {
    fireballBodyReady = true;
  });
  fireballBodyImage.src = "fireball-body.png";

  const fireballBarrelImage = new Image();
  let fireballBarrelReady = false;
  fireballBarrelImage.addEventListener("load", () => {
    fireballBarrelReady = true;
  });
  fireballBarrelImage.src = "fireball-barrel.png";

  loadSpriteMetadata("beam-cast.json", BEAM_META);

  /* --------------------------------------------------------------------------
     Setup
     -------------------------------------------------------------------------- */

  buildHealthPips();
  syncCoinCosts();
  syncDailyVisits();
  bindEvents();
  resize();
  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(stage);
  } else {
    window.addEventListener("resize", resize);
  }
  resetGame();
  requestAnimationFrame(frame);

  function loadSpriteMetadata(url, target) {
    if (location.protocol === "file:" || typeof fetch !== "function") return;
    fetch(url)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const pixelfx = data && data.meta && data.meta.pixelfx;
        if (!pixelfx || !Array.isArray(data.frames)) return;
        target.total = data.frames.length;
        target.columns = pixelfx.columns || target.columns;
        target.frameWidth = pixelfx.frameSize[0];
        target.frameHeight = pixelfx.frameSize[1];
        target.fps = pixelfx.fps || target.fps;
      })
      .catch(() => {});
  }

  function buildHealthPips() {
    healthPipsEl.innerHTML = "";
    for (let i = 0; i < MAX_HP + LEVEL2_HP_BONUS; i += 1) {
      const pip = document.createElement("i");
      healthPipsEl.appendChild(pip);
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    DPR = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    scale = Math.min(W, H) / VIEW_SIZE;
    if (game && game.config) {
      window.requestAnimationFrame(clampConfigCardPosition);
    }
  }

  function resetGame() {
    game = {
      wave: 0,
      points: START_POINTS,
      hp: MAX_HP,
      maxHp: MAX_HP,
      time: 0,
      portalTimer: FIRST_WAVE_DELAY,
      portalOpenT: 0,
      portalAmount: 0,
      spawnClock: 0,
      spawnPlan: [],
      waveActive: false,
      waveHasSpawned: false,
      inInterval: true,
      monsters: [],
      bolts: [],
      pathShots: [],
      fireballs: [],
      burns: [],
      healerShots: [],
      crescentBombs: [],
      fireballShots: 0,
      particles: [],
      texts: [],
      buildings: [],
      nextBuildingId: 1,
      kills: 0,
      gameOver: false,
      started: false,
      character: selectedCharacter,
      config: null,
      configPreview: null,
      configQueue: [],
      build: {
        active: false,
        tool: "platform",
        origin: null,
      },
      bossBeams: [],
      bossTelegraphs: [],
      weaponDrop: null,
      weaponHintTimer: 0,
      rewind: null,
      meleeEffects: [],
      levelBanner: 0,
    };

    player = {
      x: 0,
      y: PLAYER_HH,
      vx: 0,
      vy: 0,
      kbx: 0,
      kby: 0,
      halfW: PLAYER_HW,
      halfH: PLAYER_HH,
      grounded: true,
      onPlatform: null,
      dropTimer: 0,
      invuln: 0,
      fireTimer: 0,
      weapon: "ranged",
      level: 1,
      xp: 0,
      recoil: 0,
      muzzle: 0,
      aimAngle: -0.15,
      facing: 1,
      grapple: null,
      grappleCd: 0,
      bob: 0,
      character: selectedCharacter,
      hasMelee: false,
      meleeCombo: 0,
      meleeComboTimer: 0,
      hitStop: 0,
      shakeTime: 0,
      shakePower: 0,
      meleeCooldown: 0,
      meleeSwing: null,
    };

    camX = 0;
    camY = 0;
    camTargetX = 0;
    camTargetY = 0;
    configCardPos = null;
    keys.clear();
    gameOverEl.hidden = true;
    configDialog.hidden = true;
    mainMenuEl.hidden = false;
    document.body.classList.remove("is-building");
    buildBar.hidden = true;
    controlHint.hidden = false;
    meleeHintEl.hidden = true;
    hideBuildTooltip();
    buildTimeNoticeEl.hidden = true;
    weaponPromptEl.hidden = true;
    hideTutorials();
    hideLevelUpGuide();

    selectTool("platform", false);
    syncHealth();
    syncPoints(false);
    syncWave(false);
    syncTurretCapacity();
    syncLevel();
    syncBuildAffordability();
    updateClock(true);
  }

  function startGame() {
    game.started = true;
    game.character = selectedCharacter;
    player.character = selectedCharacter;
    mainMenuEl.hidden = true;
    game.portalTimer = FIRST_WAVE_DELAY;
    game.inInterval = true;
    updateClock(true);
    startTutorials();
  }

  function startTutorials() {
    for (const timer of tutorialTimers) window.clearTimeout(timer);
    tutorialTimers = [];
    tutorialOneEl.hidden = true;
    tutorialTwoEl.hidden = true;
    tutorialOneEl.classList.remove("is-out");
    tutorialTwoEl.classList.remove("is-out");

    tutorialOneEl.hidden = false;
    tutorialTimers.push(
      window.setTimeout(() => {
        tutorialOneEl.classList.add("is-out");
        tutorialTimers.push(
          window.setTimeout(() => {
            tutorialOneEl.hidden = true;
            if (countTurrets() === 0) {
              tutorialTwoEl.hidden = false;
              tutorialTwoEl.classList.remove("is-out");
            }
          }, 440)
        );
      }, 5000)
    );
  }

  function hideTutorials() {
    for (const timer of tutorialTimers) window.clearTimeout(timer);
    tutorialTimers = [];
    tutorialOneEl.hidden = true;
    tutorialTwoEl.hidden = true;
  }

  function hideFirstBuildTutorial() {
    tutorialTwoEl.hidden = true;
    tutorialTwoEl.classList.remove("is-out");
  }

  function showLevelUpGuide() {
    hideFirstBuildTutorial();
    if (levelUpGuideTimer) window.clearTimeout(levelUpGuideTimer);
    levelUpGuideEl.hidden = false;
    levelUpGuideEl.classList.remove("is-out");
    levelUpGuideTimer = window.setTimeout(() => {
      levelUpGuideEl.classList.add("is-out");
      levelUpGuideTimer = window.setTimeout(() => {
        levelUpGuideEl.hidden = true;
      }, 460);
    }, 5500);
  }

  function hideLevelUpGuide() {
    if (levelUpGuideTimer) window.clearTimeout(levelUpGuideTimer);
    levelUpGuideTimer = null;
    levelUpGuideEl.hidden = true;
    levelUpGuideEl.classList.remove("is-out");
  }

  function bindEvents() {
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", () => {
      keys.clear();
      mouse.leftDown = false;
    });
    window.addEventListener("pointerup", () => {
      mouse.leftDown = false;
    });
    window.addEventListener("pointercancel", () => {
      mouse.leftDown = false;
    });
    document.addEventListener("contextmenu", (event) => event.preventDefault());

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerenter", onPointerMove);
    canvas.addEventListener("pointerleave", () => {
      mouse.inside = false;
      hideBuildTooltip();
    });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", () => {
      /* reserved */
    });

    restartBtn.addEventListener("click", () => {
      resetGame();
      restartBtn.blur();
    });

    startGameBtn.addEventListener("click", () => {
      ensureAudio();
      startGame();
      startGameBtn.blur();
    });

    skipWaveBtn.addEventListener("click", () => {
      if (
        !game ||
        !game.started ||
        !game.inInterval ||
        game.wave === 0 ||
        game.config ||
        game.build.active ||
        game.gameOver
      ) {
        return;
      }
      triggerWave();
      skipWaveBtn.blur();
    });

    for (const card of characterCards) {
      card.addEventListener("click", () => {
        selectedCharacter = card.dataset.character;
        player.character = selectedCharacter;
        for (const candidate of characterCards) {
          const selected = candidate === card;
          candidate.classList.toggle("is-selected", selected);
          candidate.setAttribute("aria-checked", selected ? "true" : "false");
        }
        card.blur();
      });
    }

    configForm.addEventListener("submit", (event) => {
      event.preventDefault();
      submitConfig();
    });

    configTitleEl.addEventListener("pointerdown", beginConfigDrag);
    window.addEventListener("pointermove", moveConfigDrag);
    window.addEventListener("pointerup", endConfigDrag);

    for (const button of toolButtons) {
      button.addEventListener("click", () => {
        if (!game.build.active) return;
        selectTool(button.dataset.tool, true);
        button.blur();
      });
      button.addEventListener("pointerenter", () => {
        if (game.build.active) syncBuildToolInfo(button.dataset.tool);
      });
      button.addEventListener("focus", () => {
        if (game.build.active) syncBuildToolInfo(button.dataset.tool);
      });
    }
  }

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.sx = event.clientX - rect.left;
    mouse.sy = event.clientY - rect.top;
    mouse.inside = true;
    updateBuildTooltip();
  }

  function onPointerDown(event) {
    if (!game || game.config || !game.started) return;
    if (event.isTrusted) ensureAudio();
    const rect = canvas.getBoundingClientRect();
    mouse.sx = event.clientX - rect.left;
    mouse.sy = event.clientY - rect.top;
    mouse.inside = true;

    if (event.button === 2) {
      event.preventDefault();
      if (game.build.active) {
        const point = mouseWorld();
        const target = findBuildingAt(point.x, point.y);
        if (target && target.built && (target.type === "tower" || target.type === "fireball")) {
          requestBuildingConfig(target, true);
          return;
        }
      }
      toggleBuildMode();
      return;
    }

    if (event.button === 0 && game.build.active && !game.gameOver) {
      const point = mouseWorld();
      applyBuildAction(point.x, point.y);
      updateBuildTooltip();
      return;
    }

    if (event.button === 0 && !game.build.active) {
      mouse.leftDown = true;
      if (player.weapon === "melee" && player.hasMelee) {
        startMeleeAttack();
      } else {
        fireManualBolt();
      }
    }
  }

  function onKeyDown(event) {
    if (!game || !game.started) return;

    if (game.config) return;

    if (event.code === "KeyR" && game.gameOver) {
      event.preventDefault();
      resetGame();
      return;
    }

    if (game.gameOver) return;

    if (event.code === "Escape" && game.build.active) {
      event.preventDefault();
      exitBuildMode();
      return;
    }

    if (game.build.active) {
      if (event.code === "Digit1") {
        event.preventDefault();
        selectTool("tower", true);
      } else if (event.code === "Digit2") {
        event.preventDefault();
        selectTool("platform", true);
      } else if (event.code === "Digit3") {
        event.preventDefault();
        selectTool("healer", true);
      } else if (event.code === "Digit4") {
        event.preventDefault();
        selectTool("fireball", true);
      } else if (event.code === "Digit5") {
        event.preventDefault();
        selectTool("demolish", true);
      } else if (event.code === "KeyE" && !event.repeat) {
        event.preventDefault();
        toggleGrapple();
      } else if (["KeyA", "ArrowLeft", "KeyD", "ArrowRight"].includes(event.code)) {
        event.preventDefault();
        keys.add(event.code);
      } else if ((event.code === "Space" || event.code === "KeyW") && !event.repeat) {
        event.preventDefault();
        if (event.code === "Space") releaseGrapple();
        tryJump();
      } else if (event.code === "KeyS" && !event.repeat) {
        event.preventDefault();
        tryDropThroughPlatform();
      }
      return;
    }

    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
      event.preventDefault();
    }

    if (event.code === "KeyA" || event.code === "KeyD" || event.code === "ArrowLeft" || event.code === "ArrowRight") {
      keys.add(event.code);
    }

    if (event.code === "KeyE" && !event.repeat) {
      tryPickupWeapon();
    }

    if (event.code === "KeyQ" && !event.repeat) {
      toggleWeapon();
    }

    if ((event.code === "Space" || event.code === "KeyW") && !event.repeat) {
      if (event.code === "Space") releaseGrapple();
      tryJump();
    }

    if (event.code === "KeyS" && !event.repeat) {
      tryDropThroughPlatform();
    }
  }

  function tryJump() {
    if (player.grounded || player.onPlatform) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
      player.onPlatform = null;
      player.dropTimer = 0;
      playSound("jump");
    }
  }

  function ensureAudio() {
    if (!audioContext) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      audioContext = new Context();
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
  }

  function playTone(startFrequency, endFrequency, duration, type, volume, delay = 0) {
    if (!audioContext || audioContext.state !== "running") return;
    const now = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFrequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function playSound(name) {
    if (!audioContext || audioContext.state !== "running") return;
    if (name === "jump") {
      playTone(280, 560, 0.11, "triangle", 0.05);
    } else if (name === "build") {
      playTone(520, 760, 0.1, "triangle", 0.045);
      playTone(760, 980, 0.13, "triangle", 0.035, 0.09);
    } else if (name === "arrow") {
      playTone(1250, 240, 0.055, "square", 0.025);
    } else if (name === "fireball") {
      playTone(140, 42, 0.28, "sawtooth", 0.055);
      playTone(90, 30, 0.22, "triangle", 0.035, 0.02);
    } else if (name === "slash") {
      playTone(1500, 320, 0.07, "sawtooth", 0.022);
      playTone(380, 90, 0.14, "triangle", 0.035, 0.015);
    }
  }

  function releaseGrapple() {
    if (player.grapple) {
      player.grapple = null;
      player.grappleCd = 0.16;
    }
  }

  function tryPickupWeapon() {
    const drop = game.weaponDrop;
    if (!drop || game.build.active || game.rewind) return;
    if (Math.hypot(player.x - drop.x, player.y - drop.y) > 2.2) return;
    game.weaponDrop = null;
    player.hasMelee = true;
    updateWeaponHint();
    game.weaponHintTimer = 3.2;
    meleeHintEl.hidden = false;
    meleeHintEl.textContent = "按 Q 切换武器";
    weaponPromptEl.hidden = true;
    spawnCyanBurst(drop.x, drop.y, 14);
  }

  function syncWeaponPrompt() {
    const drop = game.weaponDrop;
    const visible =
      Boolean(drop) &&
      !game.build.active &&
      !game.config &&
      !game.rewind &&
      !game.gameOver &&
      Math.hypot(player.x - drop.x, player.y - drop.y) <= 2.2;
    weaponPromptEl.hidden = !visible;
    if (!visible) return;
    const screen = worldToScreen(drop.x, drop.y + 0.92);
    weaponPromptEl.style.left = `${screen.x}px`;
    weaponPromptEl.style.top = `${screen.y}px`;
  }

  function fireManualBolt() {
    if (!player || player.weapon !== "ranged") return;
    if (player.fireTimer > 0) return;
    firePlayerBolt();
    player.fireTimer = FIRE_INTERVAL;
  }

  function toggleWeapon() {
    if (!player.hasMelee) return;
    player.weapon = player.weapon === "melee" ? "ranged" : "melee";
    updateWeaponHint();
  }

  function updateWeaponHint() {
    if (!player.hasMelee) {
      meleeHintEl.hidden = true;
      return;
    }
    meleeHintEl.hidden = false;
    meleeHintEl.textContent = player.weapon === "melee" ? "Q 切换 · 近战" : "Q 切换 · 弩箭";
  }

  function angleDifference(a, b) {
    let difference = a - b;
    while (difference > Math.PI) difference -= Math.PI * 2;
    while (difference < -Math.PI) difference += Math.PI * 2;
    return difference;
  }

  function startMeleeAttack() {
    if (!player.hasMelee || player.weapon !== "melee") return;
    if (player.meleeCooldown > 0 || game.build.active || game.config) return;
    const angle = player.aimAngle;
    player.meleeCooldown = MELEE_COOLDOWN;

    if (player.meleeComboTimer <= 0) player.meleeCombo = 0;
    else player.meleeCombo = (player.meleeCombo + 1) % 3;
    player.meleeComboTimer = MELEE_COMBO_WINDOW;
    const comboType = ["slash", "thrust", "spin"][player.meleeCombo];
    const duration =
      comboType === "thrust" ? 0.38 : comboType === "spin" ? 0.56 : MELEE_EFFECT_DURATION;

    game.meleeEffects.push({
      x: player.x,
      y: player.y,
      angle,
      life: duration,
      maxLife: duration,
      type: comboType,
      dir: player.meleeCombo % 2 === 0 ? 1 : -1,
      spin: Math.random() * Math.PI * 2,
      seed: Math.random() * 1000,
    });
    playSound("slash");

    let hits = 0;
    for (const monster of game.monsters) {
      if (monster.dead) continue;
      const dx = monster.x - player.x;
      const dy = monster.y - player.y;
      const distance = Math.hypot(dx, dy);
      const delta = angleDifference(Math.atan2(dy, dx), angle);
      const inReach = distance <= MELEE_RANGE + monster.collisionR;
      let hit = false;
      if (comboType === "slash") {
        hit = inReach && Math.abs(delta) <= 1.18;
      } else if (comboType === "thrust") {
        hit = inReach && Math.abs(delta) <= 0.4;
      } else {
        hit = inReach;
      }
      if (!hit) continue;
      damageMonster(monster, MELEE_DAMAGE, dx || Math.cos(angle), dy || Math.sin(angle));
      spawnJadeHitParticles(monster.x, monster.y);
      spawnMeleeSparks(monster);
      hits += 1;
    }

    if (hits > 0) {
      player.hitStop = Math.max(player.hitStop, 0.06);
      player.shakeTime = 0.16;
      player.shakePower = 0.085;
    }
  }

  function tryDropThroughPlatform() {
    if (player.onPlatform && !player.grapple) {
      player.dropTimer = 0.34;
      player.onPlatform = null;
      player.grounded = false;
      player.y -= 0.03;
      player.vy = -0.6;
    }
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function toggleBuildMode() {
    if (game.gameOver || game.config || game.rewind) return;
    if (game.build.active) exitBuildMode();
    else enterBuildMode();
  }

  function enterBuildMode() {
    if (!game || game.rewind) return;
    game.build.origin = { x: player.x, y: player.y };
    game.build.active = true;
    keys.clear();
    document.body.classList.add("is-building");
    buildBar.hidden = false;
    controlHint.hidden = true;
    hideBuildTooltip();
    selectTool(game.build.tool, false);
    syncBuildTimeNotice();
  }

  function exitBuildMode() {
    const origin = game.build.origin;
    game.build.active = false;
    releaseGrapple();
    if (origin) {
      game.rewind = {
        fromX: player.x,
        fromY: player.y,
        toX: origin.x,
        toY: origin.y,
        time: 0,
        duration: 0.46,
      };
      player.vx = 0;
      player.vy = 0;
      player.kbx = 0;
      player.kby = 0;
      player.onPlatform = null;
      player.grounded = false;
    }
    game.build.origin = null;
    hideBuildTooltip();
    buildTimeNoticeEl.hidden = true;
    document.body.classList.remove("is-building");
    buildBar.hidden = true;
    controlHint.hidden = false;
  }

  function withinBuildRange(x, y) {
    return Math.hypot(x - player.x, y - player.y) <= GRAPPLE_RANGE * 0.5;
  }

  function syncBuildToolInfo(tool) {
    const info = {
      tower: ["箭塔", "线性方程攻击 · 自动瞄准轨迹上最近的敌人", COST.tower],
      platform: ["平台", "承载箭塔 / 治疗仪 / 火球炮塔", COST.platform],
      healer: ["治疗仪", "每 10 秒恢复 1 HP · Lv.2 后 9.5 秒恢复 2 HP", COST.healer],
      fireball: ["火球炮塔", "二次方程范围 · 锁定范围内最远敌人", COST.fireball],
      demolish: ["拆除", "返还已花费金币的 25%", null],
    };
    const entry = info[tool] || info.tower;
    const price =
      entry[2] === null ? "" : ` · ${formatGold(entry[2])} ${goldIconMarkup()}`;
    buildToolInfoEl.innerHTML = `<b>${entry[0]}</b> · ${entry[1]}${price}`;
  }

  function selectTool(tool, withSound) {
    if (!["tower", "platform", "healer", "fireball", "demolish"].includes(tool)) return;
    game.build.tool = tool;
    for (const button of toolButtons) {
      button.classList.toggle("is-active", button.dataset.tool === tool);
    }
    syncBuildToolInfo(tool);
    syncBuildAffordability();
  }

  /* --------------------------------------------------------------------------
     HUD
     -------------------------------------------------------------------------- */

  function formatGold(points) {
    return String(Math.max(0, Math.round(points / 100)));
  }

  function goldIconMarkup() {
    return '<img class="coin-icon" src="coin-icon.gif" alt="">';
  }

  function syncCoinCosts() {
    for (const element of document.querySelectorAll(".coin-cost[data-cost]")) {
      const cost = Number(element.dataset.cost || 0);
      element.innerHTML = `<span>${formatGold(cost)}</span>${goldIconMarkup()}`;
    }
  }

  function syncDailyVisits() {
    const key = `axis-visits-${new Date().toISOString().slice(0, 10)}`;
    let count = 1;
    try {
      count = Number(window.localStorage.getItem(key) || 0) + 1;
      window.localStorage.setItem(key, String(count));
    } catch (error) {
      count = 1;
    }
    dayVisitsEl.textContent = String(count);
  }

  function syncPoints(animate) {
    const value = Math.max(0, Math.floor(game.points));
    const display = formatGold(value);
    if (pointsValueEl.textContent !== display) {
      pointsValueEl.textContent = display;
      if (animate) {
        pointsEl.classList.remove("is-bump");
        void pointsEl.offsetWidth;
        pointsEl.classList.add("is-bump");
        window.setTimeout(() => pointsEl.classList.remove("is-bump"), 260);
      }
    }
    syncBuildAffordability();
  }

  function syncWave(animate) {
    waveValueEl.textContent = String(game.wave).padStart(2, "0");
    if (animate) {
      waveValueEl.classList.remove("is-bump");
      void waveValueEl.offsetWidth;
      waveValueEl.classList.add("is-bump");
      window.setTimeout(() => waveValueEl.classList.remove("is-bump"), 300);
    }
  }

  function maxTurretCapacity() {
    return MAX_TURRETS + (player && player.level >= MAX_LEVEL ? LEVEL2_TURRET_BONUS : 0);
  }

  function syncTurretCapacity() {
    turretCapacityEl.textContent = `${countTurrets()}/${maxTurretCapacity()} 炮台`;
  }

  function syncLevel() {
    if (!player) return;
    levelReadoutEl.textContent =
      player.level >= MAX_LEVEL
        ? `Lv.${player.level} · MAX`
        : `Lv.${player.level} · ${player.xp}/${XP_TO_LEVEL_2}`;
  }

  function addExperience(amount) {
    if (!player || player.level >= MAX_LEVEL) return;
    player.xp += amount;
    if (player.xp >= XP_TO_LEVEL_2) {
      player.xp = XP_TO_LEVEL_2;
      player.level = MAX_LEVEL;
      game.maxHp = MAX_HP + LEVEL2_HP_BONUS;
      game.hp = Math.min(game.maxHp, game.hp + LEVEL2_HP_BONUS);
      game.levelBanner = 2.2;
      game.texts.push({
        x: player.x,
        y: player.y + 0.9,
        text: "LEVEL 2",
        life: 1.4,
        maxLife: 1.4,
        color: COLORS.blue,
      });
      syncHealth();
      syncTurretCapacity();
      showLevelUpGuide();
    }
    syncLevel();
  }

  function syncHealth() {
    const pips = healthPipsEl.children;
    for (let i = 0; i < pips.length; i += 1) {
      pips[i].hidden = i >= game.maxHp;
      pips[i].classList.toggle("is-lost", i >= game.hp);
    }
    healthPipsEl.setAttribute("aria-label", `生命值 ${Math.max(0, game.hp)} / ${game.maxHp}`);
  }

  function syncBuildAffordability() {
    if (!game) return;
    for (const button of toolButtons) {
      const tool = button.dataset.tool;
      if (tool === "demolish") {
        button.classList.remove("is-poor");
      } else {
        button.classList.toggle("is-poor", game.points < COST[tool]);
      }
    }
  }

  function updateClock(force) {
    let text = "--:--";
    if (game.inInterval) {
      const remaining = Math.max(0, Math.ceil(game.portalTimer));
      const minutes = Math.floor(remaining / 60);
      const seconds = remaining % 60;
      text = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }
    if (force || waveClockEl.textContent !== text) {
      waveClockEl.textContent = text;
    }
    syncSkipButton();
  }

  function syncSkipButton() {
    const visible = Boolean(
      game &&
        game.started &&
        game.inInterval &&
        game.wave > 0 &&
        !game.config &&
        !game.build.active &&
        !game.gameOver
    );
    skipWaveBtn.hidden = !visible;
  }

  /* --------------------------------------------------------------------------
     Main loop
     -------------------------------------------------------------------------- */

  function frame(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    let dt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    dt = Math.min(dt, 0.05);

    tick(dt);
    render();
    requestAnimationFrame(frame);
  }

  function tick(dt) {
    if (!game.started) {
      return;
    }

    if (game.config) {
      updateClock(false);
      return;
    }

    player.shakeTime = Math.max(0, player.shakeTime - dt);
    if (player.hitStop > 0) {
      player.hitStop = Math.max(0, player.hitStop - dt);
      updateClock(false);
      return;
    }

    if (game.rewind) {
      updateRewind(dt);
      updateCamera(dt);
      updateEffects(dt);
      updateClock(false);
      return;
    }

    if (!game.gameOver && !game.build.active) {
      updateConstruction(dt);
      if (game.config) {
        updateClock(false);
        return;
      }
    }

    if (game.build.active && !game.gameOver) {
      syncBuildTimeNotice();
      updatePlayer(dt, false);
      updateCamera(dt);
      updateEffects(dt);
    } else if (!game.gameOver) {
      simulate(dt);
      updateCamera(dt);
    } else {
      updateEffects(dt);
    }

    updateClock(false);
  }

  function updateRewind(dt) {
    const rewind = game.rewind;
    rewind.time += dt;
    const t = smoothstep(clamp(rewind.time / rewind.duration, 0, 1));
    player.x = lerp(rewind.fromX, rewind.toX, t);
    player.y =
      lerp(rewind.fromY, rewind.toY, t) + Math.sin(t * Math.PI) * 0.18;
    player.vx = 0;
    player.vy = 0;
    if (rewind.time >= rewind.duration) {
      player.x = rewind.toX;
      player.y = rewind.toY;
      player.grounded = player.y - player.halfH <= 0.02;
      game.rewind = null;
    }
  }

  function updateCamera(dt) {
    const view = viewBounds();
    const targetX = player.x;
    const targetY = player.y;

    const minX = WORLD_LEFT + view.halfW;
    const maxX = WORLD_RIGHT - view.halfW;
    const minY = WORLD_BOTTOM + view.halfH;
    const maxY = WORLD_TOP - view.halfH;
    camTargetX = minX > maxX ? (WORLD_LEFT + WORLD_RIGHT) / 2 : clamp(targetX, minX, maxX);
    camTargetY = minY > maxY ? (WORLD_BOTTOM + WORLD_TOP) / 2 : clamp(targetY, minY, maxY);

    const easing = 1 - Math.exp(-9 * dt);
    camX += (camTargetX - camX) * easing;
    camY += (camTargetY - camY) * easing;
  }

  function simulate(dt) {
    game.time += dt;

    // Wave interval only runs between cleared waves (and before wave 1).
    if (game.inInterval) {
      game.portalTimer -= dt;
      if (game.portalTimer <= 0) {
        triggerWave();
      }
    }

    if (game.portalOpenT > 0) {
      game.portalOpenT = Math.max(0, game.portalOpenT - dt);
      game.spawnClock += dt;
      while (game.spawnPlan.length && game.spawnPlan[0].at <= game.spawnClock) {
        const plan = game.spawnPlan.shift();
        spawnMonster(plan.side, plan.kind, plan.hpMult || 1);
      }
    }

    const portalTarget = game.portalOpenT > 0 ? 1 : 0;
    game.portalAmount += (portalTarget - game.portalAmount) * (1 - Math.exp(-13 * dt));

    updatePlayer(dt, true);
    updateMonsters(dt);
    updateBosses(dt);
    updateTowers(dt);
    updatePathShots(dt);
    updateFireballTowers(dt);
    updateFireballs(dt);
    updateBurns(dt);
    updateBolts(dt);
    updateHealers(dt);
    updateHealerShots(dt);
    updateCrescentBombs(dt);
    updateEffects(dt);

    if (
      game.waveActive &&
      game.waveHasSpawned &&
      game.spawnPlan.length === 0 &&
      !game.inInterval
    ) {
      game.inInterval = true;
      game.portalTimer = WAVE_INTERVAL;
    }
  }

  /* --------------------------------------------------------------------------
     World helpers
     -------------------------------------------------------------------------- */

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function tileCenter(x) {
    return Math.floor(x) + 0.5;
  }

  function px(value) {
    return value / scale;
  }

  function viewBounds() {
    const halfW = W / (2 * scale);
    const halfH = H / (2 * scale);
    return {
      halfW,
      halfH,
      left: camX - halfW,
      right: camX + halfW,
      bottom: camY - halfH,
      top: camY + halfH,
    };
  }

  function mouseWorld() {
    return {
      x: (mouse.sx - W / 2) / scale + camX,
      y: (H / 2 - mouse.sy) / scale + camY,
    };
  }

  function worldToScreen(x, y) {
    return {
      x: W / 2 + (x - camX) * scale,
      y: H / 2 - (y - camY) * scale,
    };
  }

  function aimDirection() {
    if (!mouse.inside) {
      return { x: player.facing, y: 0 };
    }
    const target = mouseWorld();
    const dx = target.x - player.x;
    const dy = target.y - (player.y + 0.04);
    const len = Math.hypot(dx, dy);
    if (len < 0.08) {
      return { x: player.facing, y: 0 };
    }
    return { x: dx / len, y: dy / len };
  }

  /* --------------------------------------------------------------------------
     Player
     -------------------------------------------------------------------------- */

  function updatePlayer(dt, allowCombat) {
    const p = player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.dropTimer = Math.max(0, p.dropTimer - dt);
    p.grappleCd = Math.max(0, p.grappleCd - dt);
    p.recoil = Math.max(0, p.recoil - dt * 9);
    p.muzzle = Math.max(0, p.muzzle - dt);
    p.meleeCooldown = Math.max(0, p.meleeCooldown - dt);
    p.meleeComboTimer = Math.max(0, p.meleeComboTimer - dt);
    if (game.weaponHintTimer > 0) {
      game.weaponHintTimer = Math.max(0, game.weaponHintTimer - dt);
      if (game.weaponHintTimer === 0) updateWeaponHint();
    }
    syncWeaponPrompt();
    p.fireTimer = Math.max(0, p.fireTimer - dt);

    updateAim();

    if (
      allowCombat &&
      mouse.leftDown &&
      !game.build.active &&
      !game.config &&
      !game.gameOver
    ) {
      if (p.weapon === "melee" && p.hasMelee) {
        if (p.meleeCooldown <= 0) startMeleeAttack();
      } else if (p.weapon === "ranged" && p.fireTimer <= 0) {
        fireManualBolt();
      }
    }

    // The hook itself extends even while the character keeps moving normally.
    if (p.grapple && (p.grapple.mode === "fly" || p.grapple.mode === "retract")) {
      updateGrappleTip(dt);
    }

    if (p.grapple && p.grapple.mode === "hold") {
      p.x = p.grapple.target.x;
      p.y = p.grapple.target.y;
      p.vx = 0;
      p.vy = 0;
      p.grounded = p.grapple.kind === "floor" || p.grapple.kind === "platform";
      p.onPlatform = p.grapple.kind === "platform" ? p.grapple.platform : null;
      p.bob += dt * 2;
      return;
    }

    const pulling = p.grapple && p.grapple.mode === "pull";
    const left = keys.has("KeyA") || keys.has("ArrowLeft");
    const right = keys.has("KeyD") || keys.has("ArrowRight");
    const move = (right ? 1 : 0) - (left ? 1 : 0);
    if (move !== 0) p.facing = move;

    if (!pulling) {
      p.vx = move * MOVE_SPEED;
    } else {
      const dx = p.grapple.target.x - p.x;
      const dy = p.grapple.target.y - p.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.32) {
        p.grapple.mode = "hold";
        p.x = p.grapple.target.x;
        p.y = p.grapple.target.y;
        p.vx = 0;
        p.vy = 0;
        p.grounded = p.grapple.kind === "floor" || p.grapple.kind === "platform";
        p.onPlatform = p.grapple.kind === "platform" ? p.grapple.platform : null;
        return;
      }
      p.vx += (dx / distance) * GRAPPLE_PULL_ACCEL * dt;
      p.vy += (dy / distance) * GRAPPLE_PULL_ACCEL * dt;
      p.vx += move * MOVE_SPEED * 1.8 * dt;
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > GRAPPLE_MAX_SPEED) {
        p.vx = (p.vx / speed) * GRAPPLE_MAX_SPEED;
        p.vy = (p.vy / speed) * GRAPPLE_MAX_SPEED;
      }
    }

    p.vy += GRAVITY * dt;
    p.kbx *= Math.exp(-9 * dt);
    p.kby *= Math.exp(-9 * dt);

    const prevFeet = p.y - p.halfH;
    p.x += (p.vx + p.kbx) * dt;
    p.y += (p.vy + p.kby) * dt;

    p.x = clamp(p.x, WORLD_LEFT + p.halfW, WORLD_RIGHT - p.halfW);
    p.y = Math.min(p.y, WORLD_TOP - p.halfH);

    p.grounded = false;
    p.onPlatform = null;

    // One-way platforms are build scaffolding only; in combat the player
    // cannot stand on them.
    if (!allowCombat && p.vy <= 0 && p.dropTimer <= 0) {
      for (const building of game.buildings) {
        if (!building.built || building.type !== "platform") continue;
        if (Math.abs(p.x - building.x) > 0.5 + p.halfW * 0.55) continue;
        const top = building.y;
        if (prevFeet >= top - 0.025 && p.y - p.halfH <= top) {
          p.y = top + p.halfH;
          p.vy = 0;
          p.kby = 0;
          p.grounded = true;
          p.onPlatform = building;
          break;
        }
      }
    }

    // The x-axis is solid.
    if (p.y - p.halfH < 0) {
      p.y = p.halfH;
      p.vy = 0;
      p.grounded = true;
      p.onPlatform = null;
    }

    p.bob += dt * (p.grounded ? 6 : 3);
  }

  function updateAim() {
    const direction = aimDirection();
    player.aimAngle = Math.atan2(direction.y, direction.x);
    if (direction.x !== 0) player.facing = direction.x >= 0 ? 1 : -1;
  }

  function firePlayerBolt() {
    if (game.gameOver || game.build.active || game.config) return;
    const direction = aimDirection();
    const originX = player.x + direction.x * 0.3;
    const originY = player.y + 0.03 + direction.y * 0.3;
    game.bolts.push({
      x: originX,
      y: originY,
      vx: direction.x * BOLT_SPEED,
      vy: direction.y * BOLT_SPEED,
      life: BOLT_LIFE,
      damage: 1,
      source: "player",
    });
    player.recoil = 1;
    player.muzzle = 0.075;
    spawnMuzzleParticles(originX, originY, direction);
  }

  function toggleGrapple() {
    if (game.gameOver || game.config || !game.build.active) return;
    if (player.grapple) {
      releaseGrapple();
      return;
    }
    if (player.grappleCd > 0) return;

    const direction = aimDirection();
    player.grapple = {
      mode: "fly",
      dirX: direction.x,
      dirY: direction.y,
      tipX: player.x + direction.x * 0.28,
      tipY: player.y + 0.04 + direction.y * 0.28,
      distance: 0.28,
      maxDistance: GRAPPLE_RANGE,
      anchor: null,
      target: null,
      kind: null,
      platform: null,
    };
    player.aimAngle = Math.atan2(direction.y, direction.x);
  }

  function updateGrappleTip(dt) {
    const grapple = player.grapple;
    if (!grapple) return;

    if (grapple.mode === "fly") {
      const remaining = grapple.maxDistance - grapple.distance;
      if (remaining <= 0.001) {
        grapple.mode = "retract";
        return;
      }
      const step = Math.min(GRAPPLE_SPEED * dt, remaining);
      const oldX = grapple.tipX;
      const oldY = grapple.tipY;
      const newX = oldX + grapple.dirX * step;
      const newY = oldY + grapple.dirY * step;
      grapple.distance += step;
      grapple.tipX = newX;
      grapple.tipY = newY;

      const hit = findGrappleHit(oldX, oldY, newX, newY);
      if (hit) {
        attachGrapple(hit);
        return;
      }

      if (grapple.distance >= grapple.maxDistance) {
        grapple.mode = "retract";
      }
      return;
    }

    if (grapple.mode === "retract") {
      const dx = player.x - grapple.tipX;
      const dy = player.y + 0.04 - grapple.tipY;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.35) {
        player.grapple = null;
        player.grappleCd = 0.12;
        return;
      }
      const step = Math.min(GRAPPLE_SPEED * 1.7 * dt, distance);
      grapple.tipX += (dx / distance) * step;
      grapple.tipY += (dy / distance) * step;
    }
  }

  function findGrappleHit(x1, y1, x2, y2) {
    let best = null;
    const consider = (t, x, y, kind, platform) => {
      if (t < 0.015 || t > 1) return;
      const dx = x - player.x;
      const dy = y - player.y;
      if (Math.hypot(dx, dy) < 0.3) return;
      if (!best || t < best.t) {
        best = { t, x, y, kind, platform };
      }
    };

    // Blue y-axis
    if ((x1 < 0 && x2 >= 0) || (x1 > 0 && x2 <= 0)) {
      const t = (0 - x1) / (x2 - x1);
      const y = y1 + (y2 - y1) * t;
      if (y >= 0 && y <= WORLD_TOP) {
        consider(t, 0, y, "yaxis", null);
      }
    }

    // Red x-axis
    if (y1 > 0 && y2 <= 0) {
      const t = (0 - y1) / (y2 - y1);
      const x = x1 + (x2 - x1) * t;
      if (x >= WORLD_LEFT && x <= WORLD_RIGHT) {
        consider(t, x, 0, "floor", null);
      }
    }

    // Platforms also accept the hook.
    for (const building of game.buildings) {
      if (!building.built || building.type !== "platform") continue;
      const t = segmentRectT(x1, y1, x2, y2, building.x - 0.5, building.x + 0.5, building.y - 0.14, building.y);
      if (t !== null) {
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        consider(t, x, y, "platform", building);
      }
    }

    return best;
  }

  function attachGrapple(hit) {
    const grapple = player.grapple;
    grapple.mode = "pull";
    grapple.anchor = { x: hit.x, y: hit.y };
    grapple.kind = hit.kind;
    grapple.platform = hit.platform;
    grapple.tipX = hit.x;
    grapple.tipY = hit.y;

    if (hit.kind === "floor") {
      grapple.target = { x: hit.x, y: player.halfH };
    } else if (hit.kind === "platform") {
      const left = hit.platform.x - 0.5 + player.halfW * 0.72;
      const right = hit.platform.x + 0.5 - player.halfW * 0.72;
      grapple.target = {
        x: clamp(hit.x, left, right),
        y: hit.platform.y + player.halfH,
      };
    } else {
      grapple.target = {
        x: 0,
        y: clamp(hit.y, player.halfH, WORLD_TOP - player.halfH),
      };
    }

    player.grounded = false;
    player.onPlatform = null;
  }

  function segmentRectT(x1, y1, x2, y2, left, right, bottom, top) {
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;

    const clip = (p, q) => {
      if (Math.abs(p) < 1e-9) return q >= 0;
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
      return true;
    };

    if (!clip(-dx, x1 - left)) return null;
    if (!clip(dx, right - x1)) return null;
    if (!clip(-dy, y1 - bottom)) return null;
    if (!clip(dy, top - y1)) return null;
    if (t0 > t1) return null;
    return t0;
  }

  /* --------------------------------------------------------------------------
     Portals, waves, monsters
     -------------------------------------------------------------------------- */

  function waveComposition(wave) {
    const level = Math.min(9, Math.max(1, wave));
    const table = {
      1: [["circle", 2, 1]],
      2: [["circle", 2, 2]],
      3: [["circle", 3, 2]],
      4: [["circle", 4, 3]],
      5: [["circle", 3, 3], ["crescent", 1, 1]],
      6: [["circle", 4, 3], ["triangle", 1, 1], ["crescent", 1, 1]],
      7: [["circle", 4, 3], ["triangle", 2, 1], ["crescent", 1, 1]],
      8: [["circle", 4, 3], ["triangle", 2, 1], ["crescent", 1, 1]],
      9: [["circle", 4, 3], ["triangle", 3, 2], ["crescent", 2, 1]],
    };
    return table[level];
  }

  function triggerWave() {
    game.wave += 1;
    const composition = waveComposition(game.wave);
    game.spawnPlan = [];
    let lastAt = 0;

    for (const side of [-1, 1]) {
      const sideOffset = side > 0 ? 0.08 : 0;
      let at = 0.24 + sideOffset;
      for (const [kind, count, hpMult] of composition) {
        for (let i = 0; i < count; i += 1) {
          game.spawnPlan.push({ at, side, kind, hpMult });
          lastAt = Math.max(lastAt, at);
          at += kind === "triangle" ? 0.28 : kind === "crescent" ? 0.3 : 0.22;
        }
      }
    }

    if (game.wave === 10) {
      const bossAt = lastAt + 0.45;
      game.spawnPlan.push({ at: bossAt, side: -1, kind: "boss" });
      lastAt = Math.max(lastAt, bossAt);
    }

    game.spawnPlan.sort((a, b) => a.at - b.at);
    game.spawnClock = 0;
    game.portalOpenT = Math.max(PORTAL_OPEN_TIME, lastAt + 0.85);
    game.portalTimer = 0;
    game.inInterval = false;
    game.waveActive = true;
    game.waveHasSpawned = false;
    syncWave(true);
    updateClock(true);
  }

  function spawnMonster(side, kind, hpMult = 1) {
    if (kind === "boss") {
      spawnBoss();
      return;
    }

    const crescent = kind === "crescent";
    const triangle = kind === "triangle";
    const radius = crescent ? CRESCENT_RADIUS : triangle ? TRIANGLE_HW : MONSTER_R;
    const baseHp = crescent ? CRESCENT_HP : triangle ? TRIANGLE_HP : MONSTER_HP;
    const x = side * (PORTAL_X - PORTAL_VISIBLE_WIDTH / 2 - radius + 0.15);
    game.waveHasSpawned = true;

    if (crescent) {
      game.monsters.push({
        x,
        y: 3.2 + Math.random() * 0.8,
        vx: 0,
        vy: 0,
        kb: 0,
        shape: "crescent",
        r: CRESCENT_RADIUS,
        halfW: CRESCENT_RADIUS,
        halfH: CRESCENT_RADIUS,
        collisionR: CRESCENT_RADIUS,
        hp: baseHp * hpMult,
        maxHp: baseHp * hpMult,
        reward: CRESCENT_REWARD,
        xp: XP_CRESCENT,
        damage: 0,
        flying: true,
        baseY: 3.2 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        bombTimer: 0,
        grounded: false,
        jumpCd: 99,
        flash: 0,
        age: 0,
        spawnT: 0,
        dead: false,
      });
      return;
    }

    game.monsters.push({
      x,
      y: triangle ? 1.5 : 1.2,
      vx: 0,
      vy: -0.3,
      kb: 0,
      shape: triangle ? "triangle" : "circle",
      r: triangle ? 0 : MONSTER_R,
      halfW: triangle ? TRIANGLE_HW : MONSTER_R,
      halfH: triangle ? TRIANGLE_HH : MONSTER_R,
      collisionR: triangle ? TRIANGLE_HW : MONSTER_R,
      hp: baseHp * hpMult,
      maxHp: baseHp * hpMult,
      reward: triangle ? TRIANGLE_REWARD : MONSTER_REWARD,
      xp: triangle ? XP_TRIANGLE : XP_CIRCLE,
      damage: 1,
      grounded: false,
      jumpCd: 0.8 + Math.random() * 0.8,
      flash: 0,
      age: 0,
      spawnT: 0,
      dead: false,
    });
  }

  function spawnBoss() {
    game.waveHasSpawned = true;
    game.monsters.push({
      x: -PORTAL_X + 0.25,
      y: BOSS_HH + 0.2,
      vx: 0,
      vy: -0.2,
      kb: 0,
      shape: "diamond",
      r: 0,
      halfW: BOSS_HW,
      halfH: BOSS_HH,
      collisionR: BOSS_HW,
      hp: BOSS_HP,
      maxHp: BOSS_HP,
      reward: BOSS_REWARD,
      xp: XP_BOSS,
      damage: BOSS_DAMAGE,
      speed: BOSS_SPEED,
      grounded: false,
      jumpCd: 99,
      flash: 0,
      age: 0,
      spawnT: 0,
      dead: false,
      boss: true,
      attackState: "idle",
      attackTimer: 2,
      warningTimer: 0,
      warnEquation: null,
      warnLine: null,
      lockedLine: null,
      beam: null,
      attacking: false,
      grabTimer: BOSS_GRAB_INTERVAL,
      grab: null,
      mouthTimer: 0,
    });
  }

  function updateMonsters(dt) {
    const p = player;

    for (const monster of game.monsters) {
      if (monster.dead) continue;
      monster.age += dt;
      monster.spawnT = Math.min(1, monster.spawnT + dt * 4.4);
      monster.flash = Math.max(0, monster.flash - dt * 6.5);
      monster.wobble = Math.max(0, (monster.wobble || 0) - dt * 4.6);
      monster.jumpCd -= dt;

      if (monster.shape === "crescent") {
        const dx = p.x - monster.x;
        monster.x += Math.sign(dx) * CRESCENT_SPEED * dt;
        monster.x = clamp(monster.x, WORLD_LEFT + monster.r, WORLD_RIGHT - monster.r);
        monster.y = monster.baseY + Math.sin(monster.age * 2.1 + monster.phase) * CRESCENT_AMPLITUDE;
        if (Math.abs(dx) < 0.75) {
          monster.bombTimer -= dt;
          if (monster.bombTimer <= 0) {
            monster.bombTimer = CRESCENT_BOMB_INTERVAL;
            game.crescentBombs.push({
              x: monster.x,
              y: monster.y - CRESCENT_RADIUS,
              vy: -1.8,
              age: 0,
              dead: false,
            });
          }
        }
        continue;
      }

      const footOffset = monster.shape === "circle" ? monster.r : monster.halfH;
      const dx = p.x - monster.x;
      const baseSpeed = monster.boss
        ? monster.speed
        : monster.shape === "triangle"
          ? 0.65
          : 0.9;
      const speed = monster.boss ? baseSpeed : baseSpeed + Math.min(0.95, game.wave * 0.045);
      const targetVx = monster.boss && monster.attacking
        ? 0
        : Math.abs(dx) > 0.16
          ? Math.sign(dx) * speed
          : 0;
      monster.kb *= Math.exp(-6 * dt);
      monster.vx = targetVx + monster.kb;

      if (
        !monster.boss &&
        monster.grounded &&
        p.y > monster.y + footOffset + 0.7 &&
        Math.abs(dx) < 4.6 &&
        monster.jumpCd <= 0
      ) {
        monster.vy = 10.9;
        monster.grounded = false;
        monster.jumpCd = 1.25 + Math.random() * 0.9;
      }

      monster.vy += GRAVITY * dt;
      const prevFeet = monster.y - footOffset;
      monster.x += monster.vx * dt;
      monster.y += monster.vy * dt;
      const edge = monster.shape === "circle" ? monster.r : monster.halfW;
      monster.x = clamp(monster.x, WORLD_LEFT + edge, WORLD_RIGHT - edge);
      monster.grounded = false;

      if (monster.vy <= 0) {
        for (const building of game.buildings) {
          if (!building.built || building.type !== "platform") continue;
          if (Math.abs(monster.x - building.x) > 0.52 + edge * 0.42) continue;
          const top = building.y;
          if (prevFeet >= top - 0.035 && monster.y - footOffset <= top && monster.y > top) {
            monster.y = top + footOffset;
            monster.vy = 0;
            monster.grounded = true;
            break;
          }
        }
      }

      if (monster.y < footOffset) {
        monster.y = footOffset;
        monster.vy = 0;
        monster.grounded = true;
      }

      if (monster.y > WORLD_TOP) {
        monster.y = WORLD_TOP;
        monster.vy = Math.min(0, monster.vy);
      }

      // Contact damage
      if (monster.shape === "circle") {
        const closestX = clamp(monster.x, p.x - p.halfW, p.x + p.halfW);
        const closestY = clamp(monster.y, p.y - p.halfH, p.y + p.halfH);
        const distance = Math.hypot(monster.x - closestX, monster.y - closestY);
        if (distance < monster.r && p.invuln <= 0 && !game.gameOver) {
          damagePlayer(monster);
        }
      } else if (
        Math.abs(monster.x - p.x) < monster.halfW + p.halfW &&
        Math.abs(monster.y - p.y) < monster.halfH + p.halfH &&
        p.invuln <= 0 &&
        !game.gameOver
      ) {
        damagePlayer(monster);
      }
    }

    // Keep geometric bodies from collapsing into a single point.
    for (let i = 0; i < game.monsters.length; i += 1) {
      const a = game.monsters[i];
      if (a.dead) continue;
      for (let j = i + 1; j < game.monsters.length; j += 1) {
        const b = game.monsters[j];
        if (b.dead) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.collisionR + b.collisionR - 0.03;
        if (Math.abs(dx) < minDist && Math.abs(dy) < minDist) {
          if (a.boss || b.boss) {
            const boss = a.boss ? a : b;
            const other = a.boss ? b : a;
            const bossDir = dx === 0 ? 1 : Math.sign(other.x - boss.x) || 1;
            other.x = boss.x + bossDir * (minDist + 0.01);
            continue;
          }
          const push = (minDist - Math.abs(dx)) * 0.5;
          const dir = dx === 0 ? 1 : Math.sign(dx);
          a.x -= dir * push;
          b.x += dir * push;
        }
      }
    }

    game.monsters = game.monsters.filter((monster) => !monster.dead);
  }

  function bossAimLine(boss) {
    const dx = player.x - boss.x;
    const dy = player.y - boss.y;
    let text;
    if (Math.abs(dx) < 0.08) {
      text = `x = ${formatNumber(boss.x)}`;
    } else {
      const slope = dy / dx;
      const intercept = boss.y - slope * boss.x;
      const sign = intercept >= 0 ? "+" : "−";
      text =
        Math.abs(slope) < 0.005
          ? `y = ${formatNumber(boss.y)}`
          : `y = ${formatNumber(slope)}x ${sign} ${formatNumber(Math.abs(intercept))}`;
    }
    return {
      x1: boss.x,
      y1: boss.y,
      x2: player.x,
      y2: player.y,
      text,
    };
  }

  function updateBosses(dt) {
    for (const boss of game.monsters) {
      if (boss.dead || !boss.boss) continue;
      boss.mouthTimer = Math.max(0, boss.mouthTimer - dt);

      if (boss.grab) {
        updateBossGrab(boss, dt);
      }

      if (!boss.grab) {
        boss.grabTimer -= dt;
        if (boss.grabTimer <= 0 && boss.attackState !== "warn") {
          startBossGrab(boss);
        }
      }

      if (boss.attackState === "idle" && !boss.grab) {
        boss.attackTimer -= dt;
        if (boss.attackTimer <= 0) {
          boss.attackState = "warn";
          boss.warningTimer = BOSS_WARNING_TIME;
          boss.lockedLine = null;
        }
      }

      if (boss.attackState === "warn") {
        boss.warningTimer -= dt;
        if (boss.warningTimer > 1) {
          boss.lockedLine = null;
          const line = bossAimLine(boss);
          boss.warnLine = line;
          boss.warnEquation = line.text;
        } else {
          if (!boss.lockedLine) {
            boss.lockedLine = boss.warnLine || bossAimLine(boss);
            boss.attacking = true;
          }
          boss.warnLine = boss.lockedLine;
          boss.warnEquation = boss.lockedLine.text;
        }
        if (boss.warningTimer <= 0) {
          const line = boss.lockedLine || boss.warnLine || bossAimLine(boss);
          const dx = line.x2 - line.x1;
          const dy = line.y2 - line.y1;
          const distance = Math.hypot(dx, dy) || 1;
          const beam = {
            x: line.x1,
            y: line.y1,
            dirX: dx / distance,
            dirY: dy / distance,
            elapsed: 0,
            checked: false,
            hit: false,
            source: boss,
          };
          boss.beam = beam;
          boss.attackState = "beam";
          boss.attacking = true;
          boss.warnLine = null;
          boss.warnEquation = null;
          boss.lockedLine = null;
          game.bossBeams.push(beam);
        }
      }

      if (boss.attackState === "beam" && boss.beam) {
        const beam = boss.beam;
        beam.elapsed += dt;
        if (!beam.checked && beam.elapsed >= 0.18) {
          beam.checked = true;
          const px = player.x - beam.x;
          const py = player.y - beam.y;
          const projection = px * beam.dirX + py * beam.dirY;
          const perpendicular = Math.abs(px * beam.dirY - py * beam.dirX);
          if (projection > 0 && perpendicular <= 0.88 && player.invuln <= 0) {
            beam.hit = true;
            damagePlayer(boss);
          }
        }
        if (beam.elapsed >= BEAM_DURATION) {
          game.bossBeams = game.bossBeams.filter((candidate) => candidate !== beam);
          boss.beam = null;
          boss.attackState = "idle";
          boss.attackTimer = BOSS_ATTACK_GAP;
          boss.attacking = Boolean(boss.grab);
        }
      }
    }
  }

  function startBossGrab(boss) {
    const candidates = game.buildings.filter(
      (building) => building.built && building.type !== "platform" && !building.bossGrabbed
    );
    for (let i = candidates.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const selected = candidates.slice(0, BOSS_GRAB_COUNT);
    if (!selected.length) {
      boss.grabTimer = BOSS_GRAB_INTERVAL;
      return;
    }

    for (const building of selected) {
      building.bossGrabbed = true;
    }
    boss.grab = {
      phase: "reach",
      time: 0,
      entries: selected.map((building) => ({
        building,
        startX: building.x,
        startY: building.y,
      })),
    };
    boss.attacking = true;
    boss.grabTimer = BOSS_GRAB_INTERVAL;
    boss.warnLine = null;
    boss.warnEquation = null;
  }

  function updateBossGrab(boss, dt) {
    const grab = boss.grab;
    grab.time += dt;

    if (grab.phase === "reach" && grab.time >= 0.48) {
      grab.phase = "pull";
      grab.time = 0;
    } else if (grab.phase === "pull" && grab.time >= 0.72) {
      grab.phase = "eat";
      grab.time = 0;
      boss.mouthTimer = 1.05;
      for (const entry of grab.entries) {
        entry.building.x = boss.x;
        entry.building.y = boss.y;
      }
    } else if (grab.phase === "eat" && grab.time >= 0.34) {
      for (const entry of grab.entries) {
        const building = entry.building;
        building.bossGrabbed = false;
        game.buildings = game.buildings.filter((candidate) => candidate.id !== building.id);
        syncTurretCapacity();
        spawnDemolishParticles(building.x, building.y);
      }
      boss.grab = null;
      boss.attacking = boss.attackState === "beam";
      return;
    }

    if (grab.phase === "pull") {
      const t = smoothstep(clamp(grab.time / 0.72, 0, 1));
      for (const entry of grab.entries) {
        if (!game.buildings.includes(entry.building)) continue;
        entry.building.x = lerp(entry.startX, boss.x, t);
        entry.building.y = lerp(entry.startY, boss.y, t);
      }
    }
  }

  function dropBossWeapon(boss) {
    game.weaponDrop = {
      x: boss.x,
      y: 0.08,
      age: 0,
    };
  }

  function damagePlayer(monster) {
    game.hp -= monster.damage || 1;
    player.invuln = PLAYER_IFRAME;
    player.vy = Math.max(player.vy, 3.8);
    player.kbx = Math.sign(player.x - monster.x || 1) * 3.2;
    monster.kb = -Math.sign(monster.x - player.x || 1) * 3.8;
    monster.jumpCd = Math.max(monster.jumpCd, 0.6);
    syncHealth();
    spawnPlayerHitParticles(player.x, player.y);
    if (game.hp <= 0) {
      game.hp = 0;
      endGame();
    }
  }

  function endGame() {
    game.gameOver = true;
    game.hp = 0;
    syncHealth();
    if (game.build.active) {
      game.build.active = false;
      document.body.classList.remove("is-building");
      buildBar.hidden = true;
      controlHint.hidden = false;
    }
    hideBuildTooltip();
    buildTimeNoticeEl.hidden = true;
    weaponPromptEl.hidden = true;
    if (game.config) {
      game.config = null;
      configDialog.hidden = true;
      configBodyEl.innerHTML = "";
      configErrorEl.textContent = "";
    }
    game.configQueue = [];
    keys.clear();
    player.grapple = null;
    hideTutorials();
    hideLevelUpGuide();
    finalWaveEl.textContent = `WAVE ${String(game.wave).padStart(2, "0")}`;
    finalPointsEl.innerHTML = `${formatGold(Math.max(0, Math.floor(game.points)))} ${goldIconMarkup()}`;
    gameOverEl.hidden = false;
  }

  /* --------------------------------------------------------------------------
     Towers and bolts
     -------------------------------------------------------------------------- */

  function updateConstruction(dt) {
    let changed = false;
    for (const building of game.buildings) {
      if (building.built) continue;
      building.buildElapsed = (building.buildElapsed || 0) + dt;
      const progress = clamp(building.buildElapsed / (BUILD_MS[building.type] / 1000), 0, 1);
      building.progress = progress;
      if (progress >= 1) {
        building.built = true;
        building.progress = 1;
        changed = true;
        playSound("build");
        spawnBuildCompleteParticles(building);
        if (
          (building.type === "tower" || building.type === "fireball") &&
          !building.configured
        ) {
          requestBuildingConfig(building);
        }
      }
    }
    if (changed) {
      syncBuildAffordability();
      syncBuildTimeNotice();
    }
  }

  function requestBuildingConfig(building, edit = false) {
    if (game.gameOver || building.type === "healer") return;
    if (building.configured && !edit) return;
    const exists = game.configQueue.some((entry) => entry.id === building.id);
    if (!exists) {
      game.configQueue.push({ id: building.id, edit });
    }
    maybeOpenConfigDialog();
  }

  function maybeOpenConfigDialog() {
    if (game.config || game.gameOver) return;
    while (game.configQueue.length) {
      const entry = game.configQueue.shift();
      const building = game.buildings.find((candidate) => candidate.id === entry.id);
      if (!building || !building.built || building.type === "platform") continue;
      if (building.type === "healer") continue;
      if (building.configured && !entry.edit) continue;
      openConfigDialog(building, entry.edit);
      return;
    }
  }

  function openConfigDialog(building, editing = false) {
    game.config = { buildingId: building.id, type: building.type, editing };
    hideBuildTooltip();
    buildTimeNoticeEl.hidden = true;
    weaponPromptEl.hidden = true;
    keys.clear();
    configErrorEl.textContent = "";
    const centerY = building.y + 0.5;
    const towerX = formatNumber(building.x);

    if (building.type === "healer") {
      const current = editing && building.threshold !== null ? formatNumber(building.threshold) : "";
      configTitleEl.textContent = "治疗仪 · 治疗区域";
      configBodyEl.innerHTML = `
        <div class="config-row">
          <span class="config-prefix">x &gt;</span>
          <input id="configNumber" class="config-input config-number" inputmode="decimal" placeholder="0" value="${current}" autocomplete="off">
        </div>
      `;
    } else {
      const isFireball = building.type === "fireball";
      const defaultEquation = isFireball
        ? "y = -(x - 1)² + 3"
        : `y = ${formatNumber(centerY)}`;
      const equation = editing && building.equationSource
        ? formatEquationExponents(building.equationSource).value
        : defaultEquation;
      configTitleEl.textContent = `${isFireball ? "火球炮塔" : "箭塔"} (${towerX}, ${formatNumber(centerY)})`;
      configBodyEl.innerHTML = `
        <div class="config-row">
          <input id="configEquation" class="config-input" placeholder="y = ..." autocomplete="off" spellcheck="false" value="${equation}">
        </div>
        <div class="config-footnote">${
          isFireball
            ? "仅限二次方程 · 以炮塔为原点 · 曲线下方"
            : "仅限线性方程 · 自动瞄准最近敌人"
        }</div>
      `;
    }

    configDialog.hidden = false;
    positionConfigCard();
    bindEquationEditor();
    updateConfigPreview();
  }

  function positionConfigCard() {
    if (!configCardPos) {
      const width = configForm.offsetWidth || 346;
      const height = configForm.offsetHeight || 230;
      configCardPos = {
        x: Math.max(12, (W - width) / 2),
        y: Math.max(12, (H - height) / 2),
      };
    }
    clampConfigCardPosition();
  }

  function clampConfigCardPosition() {
    if (!configCardPos) return;
    const width = configForm.offsetWidth || 346;
    const height = configForm.offsetHeight || 230;
    configCardPos.x = clamp(configCardPos.x, 8, Math.max(8, W - width - 8));
    configCardPos.y = clamp(configCardPos.y, 8, Math.max(8, H - height - 8));
    configForm.style.left = `${configCardPos.x}px`;
    configForm.style.top = `${configCardPos.y}px`;
  }

  function beginConfigDrag(event) {
    if (event.button !== 0) return;
    event.preventDefault();
    configDrag = {
      offsetX: event.clientX - configForm.offsetLeft,
      offsetY: event.clientY - configForm.offsetTop,
    };
  }

  function moveConfigDrag(event) {
    if (!configDrag) return;
    configCardPos = {
      x: event.clientX - configDrag.offsetX,
      y: event.clientY - configDrag.offsetY,
    };
    clampConfigCardPosition();
  }

  function endConfigDrag() {
    configDrag = null;
  }

  function bindEquationEditor() {
    const equationInput = document.getElementById("configEquation");
    if (equationInput) {
      equationInput.value = formatEquationExponents(equationInput.value).value;
      equationInput.addEventListener("input", () => {
        const formatted = formatEquationExponents(
          equationInput.value,
          equationInput.selectionStart ?? equationInput.value.length
        );
        if (formatted.value !== equationInput.value) {
          equationInput.value = formatted.value;
          equationInput.setSelectionRange(formatted.caret, formatted.caret);
        }
        updateConfigPreview();
      });
    }

    const signInput = document.getElementById("configSign");
    if (signInput) {
      signInput.addEventListener("input", updateConfigPreview);
    }

    const numberInput = document.getElementById("configNumber");
    if (numberInput) {
      numberInput.addEventListener("input", updateConfigPreview);
    }
  }



  function submitConfig() {
    if (!game.config) return;
    const building = game.buildings.find((candidate) => candidate.id === game.config.buildingId);
    if (!building) {
      closeConfigDialog();
      return;
    }

    if (building.type === "healer") {
      const input = document.getElementById("configNumber");
      const threshold = Number.parseFloat(input ? input.value : "");
      if (!Number.isFinite(threshold)) {
        configErrorEl.textContent = "请输入数字";
        return;
      }
      building.threshold = threshold;
      building.configured = true;
      if (!game.config.editing) building.healTimer = HEAL_INTERVAL;
      closeConfigDialog();
      return;
    }

    const equationInput = document.getElementById("configEquation");
    const rawEquation = equationInput ? equationInput.value : "";
    const isFireball = building.type === "fireball";

    try {
      const parsed = parseEquationSource(rawEquation, building.type);
      const degree = polynomialDegree(parsed.coefficients);
      if (isFireball) {
        if (degree !== 2) throw new Error("火球炮塔只能使用二次方程");
        const range = analyzeFireballRange({ ...building, equationFn: parsed.fn });
        if (!range) throw new Error("攻击范围为空");
        if (!range.towerInside) throw new Error("攻击范围需包含炮塔自身");
        if (range.area > FIREBALL_RANGE_AREA) throw new Error("攻击范围面积不能超过40");
      } else if (degree === null || degree > 1) {
        throw new Error("基础箭塔只能使用线性方程");
      } else {
        const volume = defenseVolume(building);
        const entryRight = findPathIntersection(parsed.fn, volume, 1);
        const entryLeft = findPathIntersection(parsed.fn, volume, -1);
        if (!entryRight && !entryLeft) {
          throw new Error("发射路径需途径基础箭塔");
        }
      }

      building.equationSource = formatEquationExponents(rawEquation.trim()).value;
      building.equationFn = parsed.fn;
      building.direction = 1;
      building.pathStartX = null;
      building.pathStartY = null;
      building.impactX = null;
      building.configured = true;
      building.cooldown = 0.25;
      building.angle = isFireball ? Math.PI : 0;
      closeConfigDialog();
    } catch (error) {
      configErrorEl.textContent = error && error.message ? error.message : "方程式无法识别";
    }
  }

  function closeConfigDialog() {
    game.config = null;
    configDialog.hidden = true;
    configBodyEl.innerHTML = "";
    configErrorEl.textContent = "";
    game.configPreview = null;
    maybeOpenConfigDialog();
  }

  function formatNumber(value) {
    return Number(value.toFixed(2)).toString();
  }

  const SUPERSCRIPT_DIGITS = {
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
    "-": "⁻",
    "+": "⁺",
  };

  const SUPERSCRIPT_VALUES = {
    "⁰": "0",
    "¹": "1",
    "²": "2",
    "³": "3",
    "⁴": "4",
    "⁵": "5",
    "⁶": "6",
    "⁷": "7",
    "⁸": "8",
    "⁹": "9",
    "⁻": "-",
    "⁺": "+",
  };

  function formatEquationExponents(value, caret = String(value || "").length) {
    const source = String(value || "");
    const map = new Array(source.length + 1).fill(0);
    let output = "";
    let index = 0;

    while (index < source.length) {
      map[index] = output.length;
      const character = source[index];
      if (character === "*") {
        output += "·";
        index += 1;
        map[index] = output.length;
        continue;
      }
      if (character === "^") {
        let end = index + 1;
        let sign = "";
        if (source[end] === "+" || source[end] === "-") {
          sign = source[end];
          end += 1;
        }
        const digitsStart = end;
        while (end < source.length && source[end] >= "0" && source[end] <= "9") end += 1;
        if (end > digitsStart) {
          output += sign === "-" ? "⁻" : sign === "+" ? "⁺" : "";
          for (let k = digitsStart; k < end; k += 1) {
            output += SUPERSCRIPT_DIGITS[source[k]];
          }
          for (let k = index; k <= end; k += 1) map[k] = output.length;
          index = end;
          continue;
        }
      }

      if (
        source[index] >= "0" &&
        source[index] <= "9" &&
        output.length > 0 &&
        SUPERSCRIPT_VALUES[output[output.length - 1]] !== undefined &&
        SUPERSCRIPT_VALUES[output[output.length - 1]] >= "0" &&
        SUPERSCRIPT_VALUES[output[output.length - 1]] <= "9"
      ) {
        output += SUPERSCRIPT_DIGITS[source[index]];
        index += 1;
        map[index] = output.length;
        continue;
      }

      output += character;
      index += 1;
      map[index] = output.length;
    }

    const safeCaret = Math.max(0, Math.min(source.length, Number.isFinite(caret) ? caret : source.length));
    return { value: output, caret: map[safeCaret] ?? output.length };
  }

  function normalizeSuperscripts(source) {
    const text = String(source || "");
    let output = "";
    let index = 0;
    while (index < text.length) {
      if (SUPERSCRIPT_VALUES[text[index]] !== undefined) {
        let value = "";
        while (index < text.length && SUPERSCRIPT_VALUES[text[index]] !== undefined) {
          value += SUPERSCRIPT_VALUES[text[index]];
          index += 1;
        }
        if (value.startsWith("-") || value.startsWith("+")) {
          output += `^(${value})`;
        } else {
          output += `^${value}`;
        }
        continue;
      }
      output += text[index];
      index += 1;
    }
    return output;
  }

  function updateConfigPreview() {
    if (!game.config) {
      game.configPreview = null;
      return;
    }
    const building = game.buildings.find((candidate) => candidate.id === game.config.buildingId);
    if (!building) {
      game.configPreview = null;
      return;
    }

    if (building.type === "healer") {
      const input = document.getElementById("configNumber");
      const threshold = Number.parseFloat(input ? input.value : "");
      game.configPreview = {
        buildingId: building.id,
        type: "healer",
        threshold: Number.isFinite(threshold) ? threshold : null,
      };
      return;
    }

    const equationInput = document.getElementById("configEquation");
    const source = equationInput ? equationInput.value : "";
    const preview = {
      buildingId: building.id,
      type: building.type,
      equationFn: null,
      valid: false,
      degree: null,
    };

    try {
      const parsed = parseEquationSource(source, building.type);
      preview.equationFn = parsed.fn;
      preview.degree = polynomialDegree(parsed.coefficients);
      const isFireball = building.type === "fireball";
      const degreeOk = isFireball ? preview.degree === 2 : preview.degree !== null && preview.degree <= 1;
      if (isFireball) {
        preview.valid = Boolean(degreeOk && fireballRangeHasArea(parsed.fn, building));
      } else {
        const volume = defenseVolume(building);
        const entryRight = findPathIntersection(parsed.fn, volume, 1);
        const entryLeft = findPathIntersection(parsed.fn, volume, -1);
        preview.valid = Boolean(degreeOk && (entryRight || entryLeft));
      }
    } catch (error) {
      preview.equationFn = null;
    }

    game.configPreview = preview;
  }

  function analyzeFireballRange(building) {
    if (!building.equationFn) return null;
    const fn = building.equationFn;
    const step = 0.05;
    let left = Infinity;
    let right = -Infinity;
    let maxY = 0;
    for (let x = -FIREBALL_RANGE_SCAN; x <= FIREBALL_RANGE_SCAN; x += step) {
      const y = fn(x);
      if (!Number.isFinite(y) || y <= 0.02) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      maxY = Math.max(maxY, y);
    }
    if (!Number.isFinite(left) || !Number.isFinite(right)) return null;
    if (maxY <= 0.02 || right <= left) return null;

    const width = right - left;
    const height = maxY;
    const area = width * height;
    const atTower = fn(0);
    const towerInside =
      Number.isFinite(atTower) &&
      atTower >= FIREBALL_TOWER_H - 0.02 &&
      left <= 0 &&
      right >= 0;
    return {
      left,
      right,
      maxY,
      width,
      height,
      area,
      towerInside,
      valid: towerInside && area <= FIREBALL_RANGE_AREA,
    };
  }

  function fireballBoundary(fn, x) {
    const y = fn(x);
    if (!Number.isFinite(y)) return 0;
    return Math.max(0, y);
  }

  function fireballRangeHasArea(fn, building) {
    const probe = { ...building, equationFn: fn };
    return Boolean(analyzeFireballRange(probe)?.valid);
  }

  function pointInFireballRange(building, fn, x, y, range = null) {
    const area = range || analyzeFireballRange({ ...building, equationFn: fn });
    if (!area || !area.valid) return false;
    const localX = x - building.x;
    const localY = y - building.y;
    if (localX < area.left || localX > area.right) return false;
    if (localY <= 0 || localY > area.maxY) return false;
    const limit = fn(localX);
    return Number.isFinite(limit) && localY <= limit;
  }

  function defenseVolume(building) {
    const halfWidth = building.type === "fireball" ? FIREBALL_TOWER_W / 2 : 0.5;
    return {
      left: building.x - halfWidth,
      right: building.x + halfWidth,
      bottom: building.y,
      top: building.y + 1,
    };
  }

  function findPathIntersection(fn, volume, direction) {
    let best = null;
    const samples = 240;
    for (let i = 0; i <= samples; i += 1) {
      const x = volume.left + ((volume.right - volume.left) * i) / samples;
      const y = fn(x);
      if (!Number.isFinite(y) || y < volume.bottom - 0.015 || y > volume.top + 0.015) continue;
      if (!best || (direction > 0 ? x > best.x : x < best.x)) {
        best = { x, y };
      }
    }
    return best;
  }

  function findGroundImpact(fn, startX, direction) {
    const step = 0.035;
    let previousX = startX;
    let previousY = fn(startX);
    if (!Number.isFinite(previousY)) return null;
    if (previousY <= 0) return startX;

    const limit = direction > 0 ? WORLD_RIGHT : WORLD_LEFT;
    for (let x = startX + direction * step; direction > 0 ? x <= limit : x >= limit; x += direction * step) {
      const y = fn(x);
      if (!Number.isFinite(y)) return null;
      if (y <= 0) {
        const span = y - previousY;
        if (Math.abs(span) < 1e-9) return x;
        return previousX + (x - previousX) * (previousY / (previousY - y));
      }
      previousX = x;
      previousY = y;
    }
    return null;
  }

  function parseEquationSource(source, type) {
    let raw = normalizeSuperscripts(
      String(source || "")
        .replace(/＝/g, "=")
        .replace(/[−–—]/g, "-")
        .replace(/＜/g, "<")
        .replace(/＞/g, ">")
        .replace(/[·⋅×]/g, "*")
        .replace(/π/g, "pi")
    ).trim();

    const verticalMessage = type === "tower" ? "基础箭塔无法垂直打击" : "火球炮塔无法垂直打击";
    if (!raw) throw new Error("方程式无法识别");
    if (/^x\s*=/i.test(raw)) throw new Error(verticalMessage);

    let expression = raw;
    const equalsIndex = raw.indexOf("=");
    if (equalsIndex >= 0) {
      if (raw.indexOf("=", equalsIndex + 1) >= 0) throw new Error("方程式无法识别");
      const left = raw.slice(0, equalsIndex).trim().toLowerCase();
      const right = raw.slice(equalsIndex + 1).trim();
      if (left === "x") throw new Error(verticalMessage);
      if (left !== "y") throw new Error("方程式无法识别");
      expression = right;
    }
    if (!expression) throw new Error("方程式无法识别");

    const ast = parseMathExpression(expression);
    return {
      fn: (x) => evalMath(ast, x),
      coefficients: polynomialCoefficients(ast),
    };
  }

  function polynomialDegree(coefficients) {
    if (!coefficients) return null;
    for (let degree = coefficients.length - 1; degree >= 0; degree -= 1) {
      if (Math.abs(coefficients[degree]) > 1e-9) return degree;
    }
    return 0;
  }

  function polynomialCoefficients(node) {
    if (!node) return null;
    if (node.type === "number") return [node.value];
    if (node.type === "variable") return [0, 1];
    if (node.type === "negate") {
      const values = polynomialCoefficients(node.value);
      return values ? values.map((value) => -value) : null;
    }
    if (node.type === "function") return null;

    const left = polynomialCoefficients(node.left);
    const right = polynomialCoefficients(node.right);
    if (!left || !right) return null;

    if (node.op === "+" || node.op === "-") {
      const length = Math.max(left.length, right.length);
      const result = new Array(length).fill(0);
      for (let i = 0; i < left.length; i += 1) result[i] += left[i];
      for (let i = 0; i < right.length; i += 1) result[i] += node.op === "-" ? -right[i] : right[i];
      return result;
    }

    if (node.op === "*") {
      if (left.length + right.length - 1 > 8) return null;
      const result = new Array(left.length + right.length - 1).fill(0);
      for (let i = 0; i < left.length; i += 1) {
        for (let j = 0; j < right.length; j += 1) result[i + j] += left[i] * right[j];
      }
      return result;
    }

    if (node.op === "/") {
      if (right.length > 1 || Math.abs(right[0]) < 1e-9) return null;
      return left.map((value) => value / right[0]);
    }

    if (node.op === "^") {
      if (right.length !== 1) return null;
      const exponent = right[0];
      if (!Number.isInteger(exponent) || exponent < 0 || exponent > 6) return null;
      let result = [1];
      for (let i = 0; i < exponent; i += 1) {
        const product = new Array(result.length + left.length - 1).fill(0);
        for (let a = 0; a < result.length; a += 1) {
          for (let b = 0; b < left.length; b += 1) product[a + b] += result[a] * left[b];
        }
        result = product;
      }
      return result;
    }

    return null;
  }

  function parseMathExpression(source) {
    const tokens = tokenizeMath(source);
    let position = 0;

    const peek = () => tokens[position];
    const consume = () => tokens[position++];
    const isOp = (value) => peek() && peek().type === "op" && peek().value === value;
    const startsPrimary = (token) => {
      if (!token) return false;
      if (token.type === "num") return true;
      if (token.type === "name") return true;
      return token.type === "op" && token.value === "(";
    };

    function parsePrimary() {
      const token = consume();
      if (!token) throw new Error("方程式无法识别");
      if (token.type === "num") return { type: "number", value: token.value };
      if (token.type === "op" && token.value === "(") {
        const node = parseExpression();
        if (!isOp(")")) throw new Error("方程式无法识别");
        consume();
        return node;
      }
      if (token.type === "name") {
        if (token.value === "x") return { type: "variable" };
        if (token.value === "pi") return { type: "number", value: Math.PI };
        if (token.value === "e") return { type: "number", value: Math.E };
        if (MATH_FUNCTIONS.has(token.value)) {
          if (!isOp("(")) throw new Error("方程式无法识别");
          consume();
          const argument = parseExpression();
          if (!isOp(")")) throw new Error("方程式无法识别");
          consume();
          return { type: "function", name: token.value, argument };
        }
      }
      throw new Error("方程式无法识别");
    }

    function parseUnary() {
      if (isOp("+")) {
        consume();
        return parseUnary();
      }
      if (isOp("-")) {
        consume();
        return { type: "negate", value: parseUnary() };
      }
      return parsePower();
    }

    function parsePower() {
      const base = parsePrimary();
      if (isOp("^")) {
        consume();
        return { type: "binary", op: "^", left: base, right: parseUnary() };
      }
      return base;
    }

    function parseTerm() {
      let left = parseUnary();
      while (true) {
        if (isOp("*") || isOp("/")) {
          const op = consume().value;
          left = { type: "binary", op, left, right: parseUnary() };
        } else if (startsPrimary(peek())) {
          left = { type: "binary", op: "*", left, right: parseUnary() };
        } else {
          break;
        }
      }
      return left;
    }

    function parseExpression() {
      let left = parseTerm();
      while (isOp("+") || isOp("-")) {
        const op = consume().value;
        left = { type: "binary", op, left, right: parseTerm() };
      }
      return left;
    }

    const ast = parseExpression();
    if (position !== tokens.length) throw new Error("方程式无法识别");
    return ast;
  }

  function tokenizeMath(source) {
    const tokens = [];
    let index = 0;
    while (index < source.length) {
      const char = source[index];
      if (/\s/.test(char)) {
        index += 1;
        continue;
      }
      if (/[0-9.]/.test(char)) {
        let end = index;
        while (end < source.length && /[0-9.]/.test(source[end])) end += 1;
        const value = Number.parseFloat(source.slice(index, end));
        if (!Number.isFinite(value)) throw new Error("方程式无法识别");
        tokens.push({ type: "num", value });
        index = end;
        continue;
      }
      if (/[a-z]/i.test(char)) {
        let end = index;
        while (end < source.length && /[a-z]/i.test(source[end])) end += 1;
        tokens.push({ type: "name", value: source.slice(index, end).toLowerCase() });
        index = end;
        continue;
      }
      if (char === "*" && source[index + 1] === "*") {
        tokens.push({ type: "op", value: "^" });
        index += 2;
        continue;
      }
      if ("+-*/^()".includes(char)) {
        tokens.push({ type: "op", value: char });
        index += 1;
        continue;
      }
      throw new Error("方程式无法识别");
    }
    return tokens;
  }

  const MATH_FUNCTIONS = new Set(["sin", "cos", "tan", "sqrt", "abs", "ln", "log", "exp"]);

  function evalMath(node, x) {
    if (node.type === "number") return node.value;
    if (node.type === "variable") return x;
    if (node.type === "negate") return -evalMath(node.value, x);
    if (node.type === "function") {
      const value = evalMath(node.argument, x);
      switch (node.name) {
        case "sin":
          return Math.sin(value);
        case "cos":
          return Math.cos(value);
        case "tan":
          return Math.tan(value);
        case "sqrt":
          return Math.sqrt(value);
        case "abs":
          return Math.abs(value);
        case "ln":
          return Math.log(value);
        case "log":
          return Math.log(value);
        case "exp":
          return Math.exp(value);
        default:
          return NaN;
      }
    }
    const left = evalMath(node.left, x);
    const right = evalMath(node.right, x);
    switch (node.op) {
      case "+":
        return left + right;
      case "-":
        return left - right;
      case "*":
        return left * right;
      case "/":
        return left / right;
      case "^":
        return Math.pow(left, right);
      default:
        return NaN;
    }
  }

  function updateTowers(dt) {
    for (const building of game.buildings) {
      if (building.type !== "tower" || !building.built || !building.configured || building.bossGrabbed) {
        continue;
      }
      building.recoil = Math.max(0, (building.recoil || 0) - dt * 8);
      building.cooldown = (building.cooldown || 0) - dt;
      const target = findTowerTarget(building);
      if (!target) continue;

      const direction = Math.sign(target.x - building.x) || 1;
      building.direction = direction;
      const startX = building.x + direction * 0.5;
      const startY = building.equationFn(startX);
      const nextY = building.equationFn(startX + direction * 0.1);
      if (Number.isFinite(startY) && Number.isFinite(nextY)) {
        building.angle = Math.atan2(nextY - startY, direction * 0.1);
      }

      if (building.cooldown <= 0) {
        firePathShot(building, target);
        building.cooldown =
          building.level >= 2 ? TOWER_L2_FIRE_INTERVAL : TOWER_FIRE_INTERVAL;
        building.recoil = 1;
      }
    }
  }

  function findTowerTarget(building) {
    const anchorY = building.y + 0.5;
    let best = null;
    let bestDistance = Infinity;
    for (const monster of game.monsters) {
      if (monster.dead || monster.spawnT < 0.18) continue;
      const pathY = building.equationFn(monster.x);
      if (!Number.isFinite(pathY) || pathY < 0 || pathY > WORLD_TOP) continue;
      const tolerance = monster.shape === "triangle" ? 0.9 : 0.58;
      if (Math.abs(monster.y - pathY) > tolerance) continue;
      const distance = Math.hypot(monster.x - building.x, monster.y - anchorY);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = monster;
      }
    }
    return best;
  }

  function firePathShot(building, target) {
    const direction = Math.sign(target.x - building.x) || 1;
    const startX = building.x + direction * 0.5;
    let startY = building.equationFn(startX);
    if (!Number.isFinite(startY) || startY < 0) startY = building.y + 0.5;
    game.pathShots.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      direction,
      equationFn: building.equationFn,
      life: PATH_SHOT_LIFE,
      damage: building.level >= 2 ? TOWER_L2_DAMAGE : TOWER_DAMAGE,
      color: building.level >= 2 ? COLORS.blue : COLORS.ink,
      sourceId: building.id,
    });
    const nextY = building.equationFn(startX + direction * 0.1);
    const angle = Number.isFinite(nextY)
      ? Math.atan2(nextY - startY, direction * 0.1)
      : (direction > 0 ? 0 : Math.PI);
    spawnMuzzleParticles(startX, startY, { x: Math.cos(angle), y: Math.sin(angle) }, true);
  }

  function updatePathShots(dt) {
    for (const shot of game.pathShots) {
      shot.life -= dt;
      if (shot.life <= 0) {
        shot.dead = true;
        continue;
      }

      shot.prevX = shot.x;
      shot.prevY = shot.y;
      const nextX = shot.x + shot.direction * PATH_SHOT_SPEED * dt;
      const nextY = shot.equationFn(nextX);

      if (
        !Number.isFinite(nextY) ||
        nextX < WORLD_LEFT ||
        nextX > WORLD_RIGHT ||
        nextY > WORLD_TOP + 2
      ) {
        shot.dead = true;
        continue;
      }

      if (nextY < 0) {
        shot.dead = true;
        spawnGroundHitParticles(nextX);
        continue;
      }

      let hitMonster = null;
      let hitT = 1;
      for (const monster of game.monsters) {
        if (monster.dead || monster.spawnT < 0.18) continue;
        const t = segmentMonsterT(shot.prevX, shot.prevY, nextX, nextY, monster);
        if (t !== null && t < hitT) {
          hitT = t;
          hitMonster = monster;
        }
      }

      if (hitMonster) {
        const tangentY = shot.equationFn(shot.prevX + shot.direction * 0.08) - shot.prevY;
        damageMonster(hitMonster, shot.damage, shot.direction, tangentY * 10);
        playSound("arrow");
        shot.dead = true;
        continue;
      }

      shot.x = nextX;
      shot.y = nextY;
    }

    game.pathShots = game.pathShots.filter((shot) => !shot.dead);
  }

  function updateHealers(dt) {
    for (const building of game.buildings) {
      if (building.type !== "healer" || !building.built || building.bossGrabbed) {
        continue;
      }
      building.pulse = Math.max(0, (building.pulse || 0) - dt * 1.8);
      building.healTimer -= dt;
      if (building.healTimer <= 0) {
        const interval = building.level >= 2 ? HEAL_INTERVAL_L2 : HEAL_INTERVAL;
        building.healTimer += interval;
        building.pulse = 1;
        game.healerShots.push({
          x: building.x,
          y: building.y + HEALER_H * 0.62,
          life: 5,
          dead: false,
          amount: building.level >= 2 ? HEAL_AMOUNT_L2 : HEAL_AMOUNT,
        });
      }
    }
  }

  function updateCrescentBombs(dt) {
    for (const bomb of game.crescentBombs) {
      bomb.age += dt;
      bomb.vy += GRAVITY * dt;
      bomb.y += bomb.vy * dt;
      if (bomb.y <= 0.04) {
        bomb.dead = true;
        spawnGroundHitParticles(bomb.x);
        continue;
      }
      if (
        player.invuln <= 0 &&
        Math.abs(bomb.x - player.x) <= player.halfW + 0.12 &&
        bomb.y >= player.y - player.halfH - 0.08 &&
        bomb.y <= player.y + player.halfH + 0.08
      ) {
        bomb.dead = true;
        damagePlayer({
          x: bomb.x,
          y: bomb.y,
          damage: CRESCENT_BOMB_DAMAGE,
          kb: 0,
          jumpCd: 0,
        });
      }
    }
    game.crescentBombs = game.crescentBombs.filter((bomb) => !bomb.dead);
  }

  function updateHealerShots(dt) {
    for (const shot of game.healerShots) {
      shot.life -= dt;
      if (shot.life <= 0) {
        shot.dead = true;
        continue;
      }
      const dx = player.x - shot.x;
      const dy = player.y + 0.04 - shot.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= 0.32) {
        shot.dead = true;
        if (game.hp < game.maxHp) {
          const amount = shot.amount || HEAL_AMOUNT;
          game.hp = Math.min(game.maxHp, game.hp + amount);
          syncHealth();
          game.texts.push({
            x: player.x,
            y: player.y + 0.45,
            text: `+${amount}`,
            life: 0.9,
            maxLife: 0.9,
            color: COLORS.green,
          });
          spawnHealParticles(player.x, player.y);
        }
        continue;
      }
      const speed = 8.5;
      shot.x += (dx / distance) * speed * dt;
      shot.y += (dy / distance) * speed * dt;
    }
    game.healerShots = game.healerShots.filter((shot) => !shot.dead);
  }

  function findFireballTarget(building) {
    const range = analyzeFireballRange(building);
    if (!range || !range.valid) return null;
    let best = null;
    let bestDistance = -1;
    for (const monster of game.monsters) {
      if (monster.dead || monster.spawnT < 0.18) continue;
      if (!pointInFireballRange(building, building.equationFn, monster.x, monster.y, range)) {
        continue;
      }
      const distance = Math.hypot(
        monster.x - building.x,
        monster.y - (building.y + 0.5)
      );
      if (distance > bestDistance) {
        bestDistance = distance;
        best = monster;
      }
    }
    return best;
  }

  function updateFireballTowers(dt) {
    for (const building of game.buildings) {
      if (building.type !== "fireball" || !building.built || !building.configured || building.bossGrabbed) {
        continue;
      }
      building.recoil = Math.max(0, (building.recoil || 0) - dt * 6);
      building.cooldown = (building.cooldown || 0) - dt;
      const target = findFireballTarget(building);
      if (!target) continue;

      building.angle = Math.atan2(
        target.y - (building.y + 0.64),
        target.x - building.x
      );
      if (building.cooldown <= 0) {
        fireFireball(building, target);
        building.cooldown =
          building.level >= 2 ? FIREBALL_L2_INTERVAL : FIREBALL_INTERVAL;
        building.recoil = 1;
      }
    }
  }

  function fireFireball(building, target) {
    const startX = building.x;
    const startY = building.y + 0.64;
    game.fireballShots += 1;
    game.fireballs.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      targetX: target.x,
      targetY: target.y,
      target,
      level: building.level || 1,
      damage: building.level >= 2 ? FIREBALL_L2_DAMAGE : FIREBALL_DAMAGE,
      burnDamage: building.level >= 2 ? BURN_DAMAGE_L2 : BURN_DAMAGE,
      burnDuration: building.level >= 2 ? BURN_DURATION_L2 : BURN_DURATION,
      speed: FIREBALL_SPEED,
      life: 5,
      color: building.level >= 2 ? COLORS.red : COLORS.ink,
      sourceId: building.id,
    });
    const angle = building.angle || 0;
    spawnMuzzleParticles(startX, startY, { x: Math.cos(angle), y: Math.sin(angle) }, true);
  }

  function updateFireballs(dt) {
    for (const fireball of game.fireballs) {
      fireball.life -= dt;
      if (fireball.life <= 0) {
        fireball.dead = true;
        continue;
      }

      if (fireball.target && !fireball.target.dead) {
        fireball.targetX = fireball.target.x;
        fireball.targetY = fireball.target.y;
      }

      const dx = fireball.targetX - fireball.x;
      const dy = fireball.targetY - fireball.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= 0.22) {
        explodeFireball(fireball.targetX, fireball);
        fireball.dead = true;
        continue;
      }

      fireball.prevX = fireball.x;
      fireball.prevY = fireball.y;
      const step = Math.min(distance, fireball.speed * dt);
      fireball.x += (dx / distance) * step;
      fireball.y += (dy / distance) * step;
    }

    game.fireballs = game.fireballs.filter((fireball) => !fireball.dead);
  }

  function explodeFireball(impactX, fireball) {
    const burnDuration = fireball ? fireball.burnDuration : BURN_DURATION;
    const burnDamage = fireball ? fireball.burnDamage : BURN_DAMAGE;
    const targetIsAirborne = Boolean(
      fireball && fireball.target && (fireball.target.flying || fireball.target.shape === "crescent")
    );
    if (!targetIsAirborne) {
      game.burns.push({
        x: impactX,
        life: burnDuration,
        tick: BURN_INTERVAL,
        age: 0,
        damage: burnDamage,
      });
    }

    if (fireball && fireball.target && !fireball.target.dead) {
      damageMonster(fireball.target, fireball.damage, 0, 1);
    }

    playSound("fireball");
    spawnFireballBurst(impactX);
    spawnGroundHitParticles(impactX);
  }

  function updateBurns(dt) {
    for (const burn of game.burns) {
      burn.life -= dt;
      burn.age += dt;
      burn.tick -= dt;

      while (burn.tick <= 0) {
        burn.tick += BURN_INTERVAL;
        for (const monster of game.monsters) {
          if (monster.dead || monster.y <= 0 || monster.flying) continue;
          if (monster.x < burn.x - BURN_WIDTH / 2 || monster.x > burn.x + BURN_WIDTH / 2) continue;
          damageMonster(monster, burn.damage || BURN_DAMAGE, 0, 1);
        }
      }
    }

    game.burns = game.burns.filter((burn) => burn.life > 0);
  }

  function updateBolts(dt) {
    for (const bolt of game.bolts) {
      bolt.life -= dt;
      if (bolt.life <= 0) {
        bolt.dead = true;
        continue;
      }

      const oldX = bolt.x;
      const oldY = bolt.y;
      const newX = oldX + bolt.vx * dt;
      const newY = oldY + bolt.vy * dt;

      let hitMonster = null;
      let hitT = 1;
      for (const monster of game.monsters) {
        if (monster.dead || monster.spawnT < 0.18) continue;
        const t = segmentMonsterT(oldX, oldY, newX, newY, monster);
        if (t !== null && t < hitT) {
          hitT = t;
          hitMonster = monster;
        }
      }

      if (hitMonster) {
        bolt.x = oldX + (newX - oldX) * hitT;
        bolt.y = oldY + (newY - oldY) * hitT;
        damageMonster(hitMonster, bolt.damage, bolt.vx, bolt.vy);
        playSound("arrow");
        bolt.dead = true;
        continue;
      }

      // Bolts stop at the solid x-axis.
      if (newY <= 0 && oldY > 0 && bolt.vy < 0) {
        const t = (0 - oldY) / (newY - oldY);
        bolt.x = oldX + (newX - oldX) * t;
        bolt.y = 0;
        bolt.dead = true;
        spawnGroundHitParticles(bolt.x);
        continue;
      }

      bolt.x = newX;
      bolt.y = newY;
      if (bolt.x < WORLD_LEFT - 1 || bolt.x > WORLD_RIGHT + 1 || bolt.y < -1 || bolt.y > WORLD_TOP + 2) {
        bolt.dead = true;
      }
    }

    game.bolts = game.bolts.filter((bolt) => !bolt.dead);
  }

  function segmentCircleT(x1, y1, x2, y2, cx, cy, radius) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSq = dx * dx + dy * dy;
    let t = 0;
    if (lengthSq > 1e-9) {
      t = clamp(((cx - x1) * dx + (cy - y1) * dy) / lengthSq, 0, 1);
    }
    const closestX = x1 + dx * t;
    const closestY = y1 + dy * t;
    return Math.hypot(cx - closestX, cy - closestY) <= radius ? t : null;
  }

  function segmentMonsterT(x1, y1, x2, y2, monster) {
    if (monster.shape === "triangle" || monster.shape === "diamond") {
      const vertices =
        monster.shape === "diamond"
          ? [
              { x: monster.x, y: monster.y + monster.halfH },
              { x: monster.x + monster.halfW, y: monster.y },
              { x: monster.x, y: monster.y - monster.halfH },
              { x: monster.x - monster.halfW, y: monster.y },
            ]
          : [
              { x: monster.x, y: monster.y + monster.halfH },
              { x: monster.x - monster.halfW, y: monster.y - monster.halfH },
              { x: monster.x + monster.halfW, y: monster.y - monster.halfH },
            ];
      if (pointInPolygon(x1, y1, vertices)) return 0;
      let best = null;
      for (let i = 0; i < vertices.length; i += 1) {
        const t = segmentSegmentT(
          x1,
          y1,
          x2,
          y2,
          vertices[i].x,
          vertices[i].y,
          vertices[(i + 1) % vertices.length].x,
          vertices[(i + 1) % vertices.length].y
        );
        if (t !== null && (best === null || t < best)) best = t;
      }
      return best;
    }
    return segmentCircleT(x1, y1, x2, y2, monster.x, monster.y, monster.r + 0.02);
  }

  function pointInPolygon(px, py, vertices) {
    let inside = false;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i, i += 1) {
      const a = vertices[i];
      const b = vertices[j];
      const intersect =
        a.y > py !== b.y > py &&
        px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function segmentSegmentT(ax, ay, bx, by, cx, cy, dx, dy) {
    const rX = bx - ax;
    const rY = by - ay;
    const sX = dx - cx;
    const sY = dy - cy;
    const denominator = rX * sY - rY * sX;
    if (Math.abs(denominator) < 1e-9) return null;
    const qpx = cx - ax;
    const qpy = cy - ay;
    const t = (qpx * sY - qpy * sX) / denominator;
    const u = (qpx * rY - qpy * rX) / denominator;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return t;
    return null;
  }

  function damageMonster(monster, damage, vx, vy) {
    if (monster.dead) return;
    monster.hp -= damage;
    monster.flash = 1;
    monster.wobble = Math.min(1.4, (monster.wobble || 0) + 0.9);
    const speed = Math.hypot(vx, vy) || 1;
    monster.kb += (vx / speed) * 1.8;
    spawnMonsterHitParticles(monster.x, monster.y);

    if (monster.hp <= 0) {
      monster.dead = true;
      game.kills += 1;
      const reward = monster.reward || MONSTER_REWARD;
      game.points += reward;
      addExperience(monster.xp || 0);
      syncPoints(true);
      spawnMonsterDeathParticles(monster.x, monster.y);
      game.texts.push({
        x: monster.x,
        y: monster.y + 0.2,
        text: `+${formatGold(reward)}`,
        life: 0.85,
        maxLife: 0.85,
        coin: true,
      });

      if (monster.boss) {
        if (monster.grab) {
          for (const entry of monster.grab.entries) {
            const building = entry.building;
            building.bossGrabbed = false;
            if (game.buildings.includes(building)) {
              building.x = entry.startX;
              building.y = entry.startY;
            }
          }
          monster.grab = null;
        }
        if (monster.beam) {
          game.bossBeams = game.bossBeams.filter((beam) => beam !== monster.beam);
          monster.beam = null;
        }
        dropBossWeapon(monster);
      }
    }
  }

  /* --------------------------------------------------------------------------
     Build mode
     -------------------------------------------------------------------------- */

  function findSupport(x, cursorY, maxAbove = 1.32) {
    let best = null;
    for (const building of game.buildings) {
      if (building.type !== "platform") continue;
      if (Math.abs(building.x - x) > 0.06) continue;
      if (building.y < cursorY - maxAbove || building.y > cursorY + 0.36) continue;
      if (!best || building.y > best.y) {
        best = { kind: "platform", y: building.y, platform: building };
      }
    }

    if (!best && cursorY <= 1.35) {
      best = { kind: "ground", y: 0, platform: null };
    }
    return best;
  }

  function buildingBounds(building) {
    if (building.type === "platform") {
      return { left: building.x - 0.5, right: building.x + 0.5, bottom: building.y - 0.14, top: building.y };
    }
    if (building.type === "healer") {
      return {
        left: building.x - HEALER_W / 2,
        right: building.x + HEALER_W / 2,
        bottom: building.y,
        top: building.y + HEALER_H,
      };
    }
    if (building.type === "fireball") {
      return {
        left: building.x - FIREBALL_TOWER_W / 2,
        right: building.x + FIREBALL_TOWER_W / 2,
        bottom: building.y,
        top: building.y + FIREBALL_TOWER_H,
      };
    }
    return { left: building.x - 0.5, right: building.x + 0.5, bottom: building.y, top: building.y + 1.3 };
  }

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.bottom < b.top && a.top > b.bottom;
  }

  function validateTower(x, support) {
    if (!support) return { ok: false, reason: "support" };
    if (game.points < COST.tower) return { ok: false, reason: "points" };
    if (x < WORLD_LEFT + 0.5 || x > WORLD_RIGHT - 0.5) return { ok: false, reason: "bounds" };
    if (support.y + 1.3 > WORLD_TOP - 0.2) return { ok: false, reason: "height" };
    if (Math.abs(Math.abs(x) - PORTAL_X) < 0.92 && support.y < 2.3) {
      return { ok: false, reason: "portal" };
    }

    const bounds = { left: x - 0.5, right: x + 0.5, bottom: support.y, top: support.y + 1.3 };
    for (const building of game.buildings) {
      if (building.type === "platform") {
        if (
          Math.abs(building.x - x) < 0.06 &&
          building.y > support.y + 0.06 &&
          building.y < support.y + 1.36
        ) {
          return { ok: false, reason: "overhead" };
        }
        continue;
      }
      if (rectsOverlap(bounds, buildingBounds(building))) {
        return { ok: false, reason: "occupied" };
      }
    }
    return { ok: true, reason: "" };
  }

  function validatePlatform(x, y) {
    if (game.points < COST.platform) return { ok: false, reason: "points" };
    if (y < 0.8) return { ok: false, reason: "ground" };
    if (y > WORLD_TOP - 0.5) return { ok: false, reason: "height" };
    if (x < WORLD_LEFT + 0.5 || x > WORLD_RIGHT - 0.5) return { ok: false, reason: "bounds" };
    if (Math.abs(Math.abs(x) - PORTAL_X) < 0.98 && y < 2.5) {
      return { ok: false, reason: "portal" };
    }

    const bounds = { left: x - 0.5, right: x + 0.5, bottom: y - 0.14, top: y };
    for (const building of game.buildings) {
      if (building.type === "platform") {
        if (Math.abs(building.x - x) < 0.98 && Math.abs(building.y - y) < 0.24) {
          return { ok: false, reason: "occupied" };
        }
        continue;
      }
      if (rectsOverlap(bounds, buildingBounds(building))) {
        return { ok: false, reason: "occupied" };
      }
    }

    if (
      Math.abs(player.x - x) < 0.5 + PLAYER_HW &&
      player.y + PLAYER_HH + 0.05 > y &&
      player.y - PLAYER_HH - 0.05 < y + 0.14
    ) {
      return { ok: false, reason: "player" };
    }
    return { ok: true, reason: "" };
  }

  function validateHealer(x, support) {
    if (!support || support.kind !== "platform") return { ok: false, reason: "support" };
    if (game.points < COST.healer) return { ok: false, reason: "points" };
    if (x - HEALER_W / 2 < WORLD_LEFT || x + HEALER_W / 2 > WORLD_RIGHT) {
      return { ok: false, reason: "bounds" };
    }
    if (support.y + HEALER_H > WORLD_TOP - 0.2) return { ok: false, reason: "height" };
    if (Math.abs(Math.abs(x) - PORTAL_X) < 1.35 && support.y < 2.5) {
      return { ok: false, reason: "portal" };
    }

    const bounds = {
      left: x - HEALER_W / 2,
      right: x + HEALER_W / 2,
      bottom: support.y,
      top: support.y + HEALER_H,
    };
    for (const building of game.buildings) {
      if (rectsOverlap(bounds, buildingBounds(building))) return { ok: false, reason: "occupied" };
    }

    if (
      Math.abs(player.x - x) < HEALER_W / 2 + PLAYER_HW &&
      player.y + PLAYER_HH + 0.05 > support.y &&
      player.y - PLAYER_HH - 0.05 < support.y + HEALER_H
    ) {
      return { ok: false, reason: "player" };
    }
    return { ok: true, reason: "" };
  }

  function validateFireball(x, support) {
    if (!support) return { ok: false, reason: "support" };
    if (game.points < COST.fireball) return { ok: false, reason: "points" };
    if (x - FIREBALL_TOWER_W / 2 < WORLD_LEFT || x + FIREBALL_TOWER_W / 2 > WORLD_RIGHT) {
      return { ok: false, reason: "bounds" };
    }
    if (support.y + FIREBALL_TOWER_H > WORLD_TOP - 0.2) return { ok: false, reason: "height" };
    if (Math.abs(Math.abs(x) - PORTAL_X) < 1.35 && support.y < 2.5) {
      return { ok: false, reason: "portal" };
    }

    const bounds = {
      left: x - FIREBALL_TOWER_W / 2,
      right: x + FIREBALL_TOWER_W / 2,
      bottom: support.y,
      top: support.y + FIREBALL_TOWER_H,
    };
    for (const building of game.buildings) {
      if (rectsOverlap(bounds, buildingBounds(building))) return { ok: false, reason: "occupied" };
    }

    if (
      Math.abs(player.x - x) < FIREBALL_TOWER_W / 2 + PLAYER_HW &&
      player.y + PLAYER_HH + 0.05 > support.y &&
      player.y - PLAYER_HH - 0.05 < support.y + FIREBALL_TOWER_H
    ) {
      return { ok: false, reason: "player" };
    }
    return { ok: true, reason: "" };
  }

  function getBuildPreview() {
    if (!game.build.active || !mouse.inside || game.gameOver) return null;
    const point = mouseWorld();
    const tool = game.build.tool;
    const inRange = withinBuildRange(point.x, point.y);

    if (tool === "demolish") {
      const target = findBuildingAt(point.x, point.y);
      return {
        tool,
        target,
        valid: Boolean(target) && inRange,
        x: point.x,
        y: point.y,
      };
    }

    if (tool === "platform") {
      const x = tileCenter(point.x);
      const y = Math.round(point.y * 2) / 2;
      const check = validatePlatform(x, y);
      return { tool, x, y, valid: check.ok && inRange, reason: check.reason };
    }

    const x = tileCenter(point.x);
    const support = findSupport(x, point.y, tool === "healer" ? 2.15 : 1.32);
    if (tool === "healer") {
      const check = validateHealer(x, support);
      return {
        tool,
        x,
        y: support ? support.y : Math.round(point.y * 2) / 2,
        support,
        valid: check.ok && inRange,
        reason: check.reason,
      };
    }

    if (tool === "fireball") {
      const check = validateFireball(x, support);
      return {
        tool,
        x,
        y: support ? support.y : Math.round(point.y * 2) / 2,
        support,
        valid: check.ok && inRange,
        reason: check.reason,
      };
    }

    const check = validateTower(x, support);
    return {
      tool,
      x,
      y: support ? support.y : Math.round(point.y * 2) / 2,
      support,
      valid: check.ok && inRange,
      reason: check.reason,
    };
  }

  function applyBuildAction(wx, wy) {
    if (!game.build.active || game.gameOver) return;
    if (!withinBuildRange(wx, wy)) return;
    const tool = game.build.tool;

    if (tool === "demolish") {
      demolishAt(wx, wy);
      return;
    }

    const target = findBuildingAt(wx, wy);
    if (
      target &&
      target.built &&
      (target.type === "tower" || target.type === "fireball" || target.type === "healer")
    ) {
      tryUpgradeBuilding(target);
      return;
    }

    if (tool === "platform") {
      const x = tileCenter(wx);
      const y = Math.round(wy * 2) / 2;
      const check = validatePlatform(x, y);
      if (!check.ok) return;
      spendPoints(COST.platform);
      game.buildings.push({
        id: game.nextBuildingId++,
        type: "platform",
        x,
        y,
        cost: COST.platform,
        built: false,
        progress: 0,
        startedAt: performance.now(),
        supportId: null,
      });
      spawnBuildStartParticles(x, y);
      return;
    }

    const x = tileCenter(wx);
    const support = findSupport(x, wy, tool === "healer" ? 2.15 : 1.32);
    if (tool === "healer") {
      const check = validateHealer(x, support);
      if (!check.ok) return;
      spendPoints(COST.healer);
      game.buildings.push({
        id: game.nextBuildingId++,
        type: "healer",
        x,
        y: support.y,
        cost: COST.healer,
        built: false,
        progress: 0,
        startedAt: performance.now(),
        supportId: support.platform ? support.platform.id : null,
        configured: true,
        healTimer: HEAL_INTERVAL,
        pulse: 0,
      });
      spawnBuildStartParticles(x, support.y);
      return;
    }

    if (tool === "fireball") {
      if (countTurrets() >= maxTurretCapacity()) return;
      const check = validateFireball(x, support);
      if (!check.ok) return;
      spendPoints(COST.fireball);
      game.buildings.push({
        id: game.nextBuildingId++,
        type: "fireball",
        x,
        y: support.y,
        cost: COST.fireball,
        built: false,
        progress: 0,
        startedAt: performance.now(),
        supportId: support.platform ? support.platform.id : null,
        configured: false,
        equationSource: null,
        equationFn: null,
        direction: 1,
        pathStartX: null,
        pathStartY: null,
        impactX: null,
        cooldown: 0.5,
        angle: Math.PI,
        recoil: 0,
        level: 1,
      });
      syncTurretCapacity();
      hideFirstBuildTutorial();
      spawnBuildStartParticles(x, support.y);
      return;
    }

    if (countTurrets() >= maxTurretCapacity()) return;
    const check = validateTower(x, support);
    if (!check.ok) return;
    spendPoints(COST.tower);
    game.buildings.push({
      id: game.nextBuildingId++,
      type: "tower",
      x,
      y: support.y,
      cost: COST.tower,
      built: false,
      progress: 0,
      startedAt: performance.now(),
      supportId: support.platform ? support.platform.id : null,
      configured: false,
      equationSource: null,
      equationFn: null,
      direction: 1,
      pathStartX: null,
      pathStartY: null,
      cooldown: 0.25,
      angle: -0.12,
      recoil: 0,
      level: 1,
    });
    syncTurretCapacity();
    hideFirstBuildTutorial();
    spawnBuildStartParticles(x, support.y);
  }

  function countTurrets() {
    return game.buildings.filter(
      (building) => building.type === "tower" || building.type === "fireball"
    ).length;
  }

  function upgradeCost(building) {
    if (building.type === "fireball") return FIREBALL_L2_COST;
    if (building.type === "healer") return HEALER_L2_COST;
    return TOWER_L2_COST;
  }

  function tryUpgradeBuilding(building) {
    if (!building || building.level >= 2 || player.level < MAX_LEVEL) return;
    if (
      building.type !== "tower" &&
      building.type !== "fireball" &&
      building.type !== "healer"
    ) {
      return;
    }
    const cost = upgradeCost(building);
    if (game.points < cost) return;
    game.points -= cost;
    building.level = 2;
    building.cooldown = 0;
    building.recoil = 1;
    if (building.type === "healer") {
      building.healTimer = HEAL_INTERVAL_L2;
      building.pulse = 1;
    }
    spawnBuildCompleteParticles(building);
    playSound("build");
    syncPoints(true);
    syncBuildAffordability();
    syncTurretCapacity();
  }

  function spendPoints(amount) {
    game.points = Math.max(0, game.points - amount);
    syncPoints(true);
    syncBuildAffordability();
  }

  function syncBuildTimeNotice() {
    buildTimeNoticeEl.hidden = !(
      game.build.active && game.buildings.some((building) => !building.built)
    );
  }

  function hideBuildTooltip() {
    buildTooltipEl.hidden = true;
  }

  function updateBuildTooltip() {
    if (!game || !game.started || !game.build.active || game.config || !mouse.inside) {
      hideBuildTooltip();
      return;
    }
    const point = mouseWorld();
    const building = findBuildingAt(point.x, point.y);
    if (!building) {
      hideBuildTooltip();
      return;
    }

    const baseTitle =
      building.type === "tower"
        ? "箭塔"
        : building.type === "fireball"
          ? "火球炮塔"
          : building.type === "healer"
            ? "治疗仪"
            : "平台";
    const title =
      (building.type === "tower" || building.type === "fireball" || building.type === "healer") &&
      building.level >= 2
        ? `${baseTitle} Lv.2`
        : baseTitle;
    buildTooltipEl.innerHTML = "";
    const heading = document.createElement("b");
    heading.textContent = title;
    buildTooltipEl.appendChild(heading);

    const line = (text, className = "") => {
      const element = document.createElement("div");
      element.textContent = text;
      if (className) element.className = className;
      buildTooltipEl.appendChild(element);
    };
    const htmlLine = (html, className = "") => {
      const element = document.createElement("div");
      element.innerHTML = html;
      if (className) element.className = className;
      buildTooltipEl.appendChild(element);
    };

    if (!building.built) {
      line(`施工中 ${Math.round((building.progress || 0) * 100)}%`, "tooltip-muted");
    } else if (building.type === "tower") {
      const upgraded = building.level >= 2;
      line(
        `伤害 ${upgraded ? TOWER_L2_DAMAGE : TOWER_DAMAGE} · 间隔 ${
          upgraded ? TOWER_L2_FIRE_INTERVAL : TOWER_FIRE_INTERVAL
        }s`
      );
      line("自动瞄准左右两侧直线距离最近的敌人", "tooltip-muted");
      if (building.configured && building.equationSource) {
        line(building.equationSource, "tooltip-equation");
      } else {
        line("方程待设置", "tooltip-muted");
      }
    } else if (building.type === "fireball") {
      const upgraded = building.level >= 2;
      line(
        `直接伤害 ${upgraded ? FIREBALL_L2_DAMAGE : FIREBALL_DAMAGE} · 间隔 ${
          upgraded ? FIREBALL_L2_INTERVAL : FIREBALL_INTERVAL
        }s`
      );
      line(
        `燃烧 ${upgraded ? BURN_DAMAGE_L2 : BURN_DAMAGE} 点/秒 · ${
          upgraded ? BURN_DURATION_L2 : BURN_DURATION
        }s`,
        "tooltip-muted"
      );
      line("锁定范围方程内距离最远的敌人", "tooltip-muted");
      if (building.configured && building.equationSource) {
        line(building.equationSource, "tooltip-equation");
        const range = analyzeFireballRange(building);
        if (range) {
          line(
            `范围 ${formatNumber(range.width)}×${formatNumber(range.height)} · 面积 ${formatNumber(
              range.area
            )}/40`,
            "tooltip-muted"
          );
          line("以炮塔为原点", "tooltip-muted");
          line(range.towerInside ? "包含炮塔自身" : "未包含炮塔自身", "tooltip-muted");
        }
      } else {
        line("方程待设置", "tooltip-muted");
      }
    } else if (building.type === "healer") {
      const upgraded = building.level >= 2;
      line(
        `每 ${upgraded ? HEAL_INTERVAL_L2 : HEAL_INTERVAL}s 恢复 ${
          upgraded ? HEAL_AMOUNT_L2 : HEAL_AMOUNT
        } HP`
      );
      line("治疗弹会追踪玩家", "tooltip-muted");
    } else {
      line("可承载建筑", "tooltip-muted");
    }

    if (
      building.built &&
      game.build.tool !== "demolish" &&
      (building.type === "tower" || building.type === "fireball" || building.type === "healer")
    ) {
      if (building.level >= 2) {
        line("已升级 Lv.2", "tooltip-muted");
      } else if (player.level < MAX_LEVEL) {
        line("升级需角色 Lv.2", "tooltip-muted");
      } else if (game.points < upgradeCost(building)) {
        htmlLine(
          `升级需 ${formatGold(upgradeCost(building))} ${goldIconMarkup()}`,
          "tooltip-muted"
        );
      } else {
        htmlLine(
          `左键升级 Lv.2 · ${formatGold(upgradeCost(building))} ${goldIconMarkup()}`,
          "tooltip-muted"
        );
      }
    }

    htmlLine(`造价 ${formatGold(building.cost)} ${goldIconMarkup()}`, "tooltip-muted");
    buildTooltipEl.hidden = false;
    const width = buildTooltipEl.offsetWidth;
    const height = buildTooltipEl.offsetHeight;
    const left = clamp(mouse.sx + 14, 8, Math.max(8, W - width - 8));
    const top = clamp(mouse.sy + 14, 8, Math.max(8, H - height - 8));
    buildTooltipEl.style.left = `${left}px`;
    buildTooltipEl.style.top = `${top}px`;
  }

  function findBuildingAt(x, y) {
    for (let i = game.buildings.length - 1; i >= 0; i -= 1) {
      const building = game.buildings[i];
      if (building.type === "platform") {
        if (Math.abs(x - building.x) <= 0.53 && y >= building.y - 0.2 && y <= building.y + 0.15) {
          return building;
        }
      } else if (building.type === "healer") {
        if (
          Math.abs(x - building.x) <= HEALER_W / 2 &&
          y >= building.y &&
          y <= building.y + HEALER_H
        ) {
          return building;
        }
      } else if (building.type === "fireball") {
        if (
          Math.abs(x - building.x) <= FIREBALL_TOWER_W / 2 &&
          y >= building.y &&
          y <= building.y + FIREBALL_TOWER_H
        ) {
          return building;
        }
      } else if (Math.abs(x - building.x) <= 0.52 && y >= building.y + 0.08 && y <= building.y + 1.3) {
        return building;
      }
    }
    return null;
  }

  function demolishAt(x, y) {
    const target = findBuildingAt(x, y);
    if (!target) return;

    const removed = [];
    removed.push(target);
    if (target.type === "platform") {
      for (const building of game.buildings) {
        if (building.supportId === target.id) {
          removed.push(building);
        }
      }
    }

    const removedIds = new Set(removed.map((building) => building.id));
    let refund = 0;
    for (const building of removed) {
      const coinCost = Math.max(0, Math.round(building.cost / 100));
      const refundCoins = Math.max(0, Math.round(coinCost * REFUND_RATE));
      refund += refundCoins * 100;
    }
    game.buildings = game.buildings.filter((building) => !removedIds.has(building.id));
    if (refund > 0) {
      game.points += refund;
      syncPoints(true);
      for (const building of removed) {
        spawnDemolishParticles(building.x, building.y);
      }
      game.texts.push({
        x,
        y: y + 0.25,
        text: `+${formatGold(refund)}`,
        life: 0.9,
        maxLife: 0.9,
        coin: true,
      });
    }
    syncTurretCapacity();
    syncBuildAffordability();
  }

  /* --------------------------------------------------------------------------
     Effects
     -------------------------------------------------------------------------- */

  function addParticle(particle) {
    if (game.particles.length > 420) game.particles.shift();
    game.particles.push(particle);
  }

  function spawnMuzzleParticles(x, y, dir, small) {
    const count = small ? 2 : 3;
    for (let i = 0; i < count; i += 1) {
      const a = Math.atan2(dir.y, dir.x) + (Math.random() - 0.5) * 0.85;
      const speed = 1.2 + Math.random() * (small ? 1.2 : 2);
      addParticle({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 0.14 + Math.random() * 0.08,
        maxLife: 0.22,
        size: 0.025 + Math.random() * 0.02,
        gravity: 0,
        type: "dot",
      });
    }
  }

  function spawnGroundHitParticles(x) {
    for (let i = 0; i < 3; i += 1) {
      addParticle({
        x,
        y: 0.02,
        vx: (Math.random() - 0.5) * 3.2,
        vy: 1.2 + Math.random() * 2,
        life: 0.16 + Math.random() * 0.12,
        maxLife: 0.3,
        size: 0.025,
        gravity: -16,
        type: "dot",
      });
    }
  }

  function spawnMonsterHitParticles(x, y) {
    for (let i = 0; i < 3; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 2.5;
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.18 + Math.random() * 0.15,
        maxLife: 0.35,
        size: 0.025 + Math.random() * 0.025,
        gravity: -10,
        type: "square",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 8,
      });
    }
  }

  function spawnMeleeSparks(monster) {
    const dx = monster.x - player.x;
    const dy = monster.y - player.y;
    const distance = Math.hypot(dx, dy) || 1;
    const nx = dx / distance;
    const ny = dy / distance;
    const backX = monster.x + nx * (monster.collisionR + 0.12);
    const backY = monster.y + ny * (monster.collisionR + 0.12);
    for (let i = 0; i < 9; i += 1) {
      const spread = (Math.random() - 0.5) * 2.1;
      const speed = 2.4 + Math.random() * 4.2;
      const angle = Math.atan2(ny, nx) + Math.PI + spread;
      addParticle({
        x: backX + (Math.random() - 0.5) * 0.16,
        y: backY + (Math.random() - 0.5) * 0.16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 1.2,
        life: 0.12 + Math.random() * 0.16,
        maxLife: 0.28,
        size: 0.018 + Math.random() * 0.018,
        gravity: -13,
        type: "spark",
        color: Math.random() > 0.35 ? "#ffffff" : "#a8fff0",
      });
    }
  }

  function spawnJadeHitParticles(x, y) {
    for (let i = 0; i < 7; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 3.4;
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.6,
        life: 0.16 + Math.random() * 0.22,
        maxLife: 0.38,
        size: 0.022 + Math.random() * 0.03,
        gravity: -9,
        type: Math.random() > 0.4 ? "square" : "dot",
        color: Math.random() > 0.35 ? "#15b594" : "#d8fff7",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 9,
      });
    }
  }

  function spawnMonsterDeathParticles(x, y) {
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 3.6;
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 1.5,
        life: 0.38 + Math.random() * 0.36,
        maxLife: 0.74,
        size: 0.04 + Math.random() * 0.05,
        gravity: -15,
        type: Math.random() > 0.5 ? "square" : "dot",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 10,
      });
    }
  }

  function spawnPlayerHitParticles(x, y) {
    for (let i = 0; i < 4; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 2.5;
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.2 + Math.random() * 0.2,
        maxLife: 0.4,
        size: 0.03 + Math.random() * 0.02,
        gravity: -12,
        type: "dot",
      });
    }
  }

  function spawnFireballBurst(x) {
    for (let i = 0; i < 12; i += 1) {
      const angle = Math.random() * Math.PI;
      const speed = 1.4 + Math.random() * 3.2;
      addParticle({
        x: x + (Math.random() - 0.5) * 0.35,
        y: 0.08,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 1.2,
        life: 0.25 + Math.random() * 0.34,
        maxLife: 0.59,
        size: 0.025 + Math.random() * 0.04,
        gravity: -13,
        type: Math.random() > 0.45 ? "square" : "dot",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 9,
      });
    }
  }

  function spawnCyanBurst(x, y, count = 10) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 2.2;
      addParticle({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + 0.6,
        life: 0.25 + Math.random() * 0.3,
        maxLife: 0.55,
        size: 0.025 + Math.random() * 0.025,
        gravity: -6,
        type: Math.random() > 0.4 ? "square" : "dot",
        color: Math.random() > 0.3 ? COLORS.cyan : COLORS.cyanLight,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 8,
      });
    }
  }

  function spawnHealParticles(x, y) {
    for (let i = 0; i < 6; i += 1) {
      addParticle({
        x: x + (Math.random() - 0.5) * 0.35,
        y: y + (Math.random() - 0.5) * 0.4,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 0.9 + Math.random() * 1.4,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 0.025 + Math.random() * 0.02,
        gravity: -2,
        type: "dot",
      });
    }
  }

  function spawnBuildStartParticles(x, y) {
    for (let i = 0; i < 4; i += 1) {
      addParticle({
        x: x + (Math.random() - 0.5) * 0.8,
        y: y + Math.random() * 0.3,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.4 + Math.random() * 0.8,
        life: 0.35,
        maxLife: 0.35,
        size: 0.025,
        gravity: 0,
        type: "dot",
      });
    }
  }

  function spawnBuildCompleteParticles(building) {
    for (let i = 0; i < 5; i += 1) {
      addParticle({
        x: building.x + (Math.random() - 0.5) * 0.8,
        y: building.y + 0.2 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 2,
        vy: 0.7 + Math.random() * 1.2,
        life: 0.36,
        maxLife: 0.36,
        size: 0.025,
        gravity: -3,
        type: "dot",
      });
    }
  }

  function spawnDemolishParticles(x, y) {
    for (let i = 0; i < 5; i += 1) {
      addParticle({
        x: x + (Math.random() - 0.5) * 0.7,
        y: y + 0.2 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 2,
        life: 0.3,
        maxLife: 0.3,
        size: 0.03,
        gravity: -12,
        type: "square",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 9,
      });
    }
  }

  function updateEffects(dt) {
    for (const particle of game.particles) {
      particle.life -= dt;
      particle.vy += (particle.gravity || 0) * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.rot = (particle.rot || 0) + (particle.vr || 0) * dt;
    }
    game.particles = game.particles.filter((particle) => particle.life > 0);

    for (const effect of game.meleeEffects) {
      effect.life -= dt;
    }
    game.meleeEffects = game.meleeEffects.filter((effect) => effect.life > 0);

    if (game.weaponDrop) {
      game.weaponDrop.age += dt;
    }

    for (const text of game.texts) {
      text.life -= dt;
      text.y += 0.7 * dt;
    }
    game.texts = game.texts.filter((text) => text.life > 0);
  }

  /* --------------------------------------------------------------------------
     Rendering
     -------------------------------------------------------------------------- */

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = COLORS.white;
    ctx.fillRect(0, 0, W, H);

    let shakeX = 0;
    let shakeY = 0;
    if (player && player.shakeTime > 0) {
      const strength = player.shakePower * scale * (player.shakeTime / 0.16);
      const phase = performance.now() * 0.075;
      shakeX = Math.sin(phase) * strength;
      shakeY = Math.cos(phase * 1.37) * strength * 0.55;
    }

    ctx.save();
    ctx.transform(
      scale,
      0,
      0,
      -scale,
      W / 2 - camX * scale + shakeX,
      H / 2 + camY * scale + shakeY
    );
    drawGrid();
    drawAxes();
    drawWorldBoundary();
    ctx.restore();

    drawCoordinateLabels();

    ctx.save();
    ctx.transform(
      scale,
      0,
      0,
      -scale,
      W / 2 - camX * scale + shakeX,
      H / 2 + camY * scale + shakeY
    );
    drawPortals();
    drawPlatforms();
    drawHealers();
    drawHealerShots();
    drawTowerPaths();
    drawTowers();
    drawFireballTowers();
    drawBurns();
    drawMonsters();
    drawCrescentBombs();
    drawBossAttackEffects();
    drawBolts();
    drawPathShots();
    drawFireballs();
    drawGrapple();
    drawBuildOriginGhost();
    drawRewindTrail();
    drawPlayer();
    drawWeaponDrop();
    drawParticles();
    drawBuildOverlayWorld();
    drawConfigPreview();
    ctx.restore();

    drawMeleeEffects();
    drawBossBeamScreen();
    drawFloatingTexts();
    drawBossEquationsScreen();
    drawBuildOverlayScreen();
    drawReticle();
  }

  function drawGrid() {
    const view = viewBounds();
    const startX = Math.floor(view.left);
    const endX = Math.ceil(view.right);

    for (let x = startX; x <= endX; x += 1) {
      if (x === 0) continue;
      const major = x % 4 === 0;
      ctx.strokeStyle = major ? COLORS.gridMajor : COLORS.grid;
      ctx.lineWidth = px(major ? 1 : 0.8);
      ctx.beginPath();
      ctx.moveTo(x, view.bottom);
      ctx.lineTo(x, view.top);
      ctx.stroke();
    }

    for (let y = Math.floor(view.bottom); y <= Math.ceil(view.top); y += 1) {
      if (y === 0) continue;
      const major = y % 4 === 0;
      ctx.strokeStyle = major ? COLORS.gridMajor : COLORS.grid;
      ctx.lineWidth = px(major ? 1 : 0.8);
      ctx.beginPath();
      ctx.moveTo(view.left, y);
      ctx.lineTo(view.right, y);
      ctx.stroke();
    }
  }

  function drawAxes() {
    const view = viewBounds();

    // Red x-axis
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = px(2.15);
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(view.left, 0);
    ctx.lineTo(view.right, 0);
    ctx.stroke();

    // Blue y-axis
    ctx.strokeStyle = COLORS.blue;
    ctx.beginPath();
    ctx.moveTo(0, view.bottom);
    ctx.lineTo(0, view.top);
    ctx.stroke();

    ctx.fillStyle = COLORS.red;
    const arrowX = view.right - 0.18;
    ctx.beginPath();
    ctx.moveTo(arrowX + 0.18, 0);
    ctx.lineTo(arrowX - 0.12, 0.16);
    ctx.lineTo(arrowX - 0.12, -0.16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.blue;
    const arrowY = view.top - 0.18;
    ctx.beginPath();
    ctx.moveTo(0, arrowY + 0.18);
    ctx.lineTo(-0.16, arrowY - 0.12);
    ctx.lineTo(0.16, arrowY - 0.12);
    ctx.closePath();
    ctx.fill();

    // Small ticks
    ctx.strokeStyle = "rgba(11,11,11,0.16)";
    ctx.lineWidth = px(1);
    for (let x = Math.floor(view.left); x <= Math.ceil(view.right); x += 1) {
      if (x === 0) continue;
      const size = x % 2 === 0 ? 0.1 : 0.055;
      ctx.beginPath();
      ctx.moveTo(x, -size);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let y = Math.floor(view.bottom); y <= Math.ceil(view.top); y += 1) {
      if (y === 0) continue;
      const size = y % 2 === 0 ? 0.1 : 0.055;
      ctx.beginPath();
      ctx.moveTo(-size, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  function drawWorldBoundary() {
    ctx.save();
    ctx.strokeStyle = "rgba(11,11,11,0.11)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(4), px(5)]);
    ctx.strokeRect(WORLD_LEFT, WORLD_BOTTOM, WORLD_RIGHT - WORLD_LEFT, WORLD_TOP - WORLD_BOTTOM);
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCoordinateLabels() {
    const view = viewBounds();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = "#b8b4aa";
    ctx.font = "8px " + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const xAxis = worldToScreen(0, 0);
    if (xAxis.y > 14 && xAxis.y < H - 10) {
      const start = Math.ceil(view.left / 2) * 2;
      for (let x = start; x <= view.right; x += 2) {
        if (x === 0) continue;
        const screen = worldToScreen(x, 0);
        if (screen.x < 18 || screen.x > W - 18) continue;
        ctx.fillText(String(x), screen.x, screen.y + 10);
      }
    }

    const axisX = worldToScreen(0, 0).x;
    if (axisX > -10 && axisX < W + 10) {
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const startY = Math.ceil(view.bottom / 2) * 2;
      for (let y = startY; y <= view.top; y += 2) {
        if (y === 0) continue;
        const screen = worldToScreen(0, y);
        if (screen.y < 26 || screen.y > H - 20) continue;
        ctx.fillText(String(y), axisX - 9, screen.y);
      }
    }

    // Axis letters
    ctx.font = 'italic 13px "Times New Roman", serif';
    if (xAxis.y > 0 && xAxis.y < H) {
      ctx.fillStyle = COLORS.red;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("x", W - 10, xAxis.y - 8);
    }

    if (axisX > 0 && axisX < W) {
      ctx.fillStyle = COLORS.blue;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("y", axisX + 9, 14);
    }
  }

  function drawPortals() {
    const amount = smoothstep(clamp(game.portalAmount, 0, 1));
    const width = lerp(0.055, PORTAL_VISIBLE_WIDTH, amount);
    const height = lerp(PORTAL_HEIGHT - 0.15, PORTAL_HEIGHT, amount);

    ctx.fillStyle = "#000";
    for (const side of [-1, 1]) {
      const x = side * PORTAL_X;
      ctx.fillRect(x - width / 2, 0, width, height);
    }
  }

  function drawPlatforms() {
    for (const building of game.buildings) {
      if (building.type !== "platform") continue;
      const x = building.x;
      const y = building.y;
      if (!building.built) {
        drawConstructionPlatform(x, y, building.progress);
        continue;
      }

      ctx.fillStyle = COLORS.white;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = px(1.55);
      ctx.beginPath();
      ctx.rect(x - 0.5, y - 0.13, 1, 0.13);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(11,11,11,0.46)";
      ctx.lineWidth = px(1);
      ctx.beginPath();
      ctx.moveTo(x - 0.5, y - 0.075);
      ctx.lineTo(x + 0.5, y - 0.075);
      ctx.stroke();

      // Small bracket ticks at the ends.
      ctx.strokeStyle = "rgba(11,11,11,0.38)";
      ctx.beginPath();
      ctx.moveTo(x - 0.43, y - 0.145);
      ctx.lineTo(x - 0.43, y - 0.23);
      ctx.moveTo(x + 0.43, y - 0.145);
      ctx.lineTo(x + 0.43, y - 0.23);
      ctx.stroke();
    }
  }

  function drawConstructionPlatform(x, y, progress) {
    ctx.save();
    ctx.strokeStyle = "rgba(11,11,11,0.43)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(3), px(3)]);
    ctx.beginPath();
    ctx.rect(x - 0.5, y - 0.13, 1, 0.13);
    ctx.stroke();
    ctx.setLineDash([]);
    drawProgressBar(x, y - 0.28, progress);
    ctx.restore();
  }

  function drawHealerShots() {
    for (const shot of game.healerShots) {
      ctx.save();
      ctx.fillStyle = "rgba(47,184,111,0.2)";
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.green;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.greenLight;
      ctx.beginPath();
      ctx.arc(shot.x - 0.025, shot.y + 0.025, 0.035, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHealers() {
    for (const building of game.buildings) {
      if (building.type !== "healer") continue;
      if (!building.built) {
        drawConstructionHealer(building);
        continue;
      }

      if (building.pulse > 0) {
        const radius = lerp(1.1, 3.2, 1 - building.pulse);
        ctx.save();
        ctx.strokeStyle = `rgba(47,184,111,${0.28 * building.pulse})`;
        ctx.lineWidth = px(1);
        ctx.beginPath();
        ctx.arc(building.x, building.y + HEALER_H / 2, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const left = building.x - HEALER_W / 2;
      const bottom = building.y;
      ctx.fillStyle = COLORS.white;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = px(2);
      ctx.beginPath();
      ctx.rect(left, bottom, HEALER_W, HEALER_H);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(11,11,11,0.22)";
      ctx.lineWidth = px(1);
      ctx.beginPath();
      ctx.moveTo(left, bottom + 0.34);
      ctx.lineTo(left + HEALER_W, bottom + 0.34);
      ctx.stroke();

      ctx.strokeStyle = building.configured ? COLORS.ink : "rgba(11,11,11,0.34)";
      ctx.lineWidth = px(3);
      ctx.beginPath();
      ctx.moveTo(building.x, bottom + 0.78);
      ctx.lineTo(building.x, bottom + 1.62);
      ctx.moveTo(building.x - 0.42, bottom + 1.2);
      ctx.lineTo(building.x + 0.42, bottom + 1.2);
      ctx.stroke();

      if (building.level >= 2) {
        ctx.strokeStyle = COLORS.green;
        ctx.lineWidth = px(1.8);
        ctx.beginPath();
        ctx.moveTo(left + 0.16, bottom + 0.52);
        ctx.lineTo(left + HEALER_W - 0.16, bottom + 0.52);
        ctx.stroke();
        ctx.fillStyle = COLORS.green;
        ctx.beginPath();
        ctx.arc(building.x, bottom + 0.52, 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawConstructionHealer(building) {
    const left = building.x - HEALER_W / 2;
    const bottom = building.y;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.strokeStyle = "rgba(11,11,11,0.45)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(3), px(3)]);
    ctx.beginPath();
    ctx.rect(left, bottom, HEALER_W, HEALER_H);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(11,11,11,0.3)";
    ctx.beginPath();
    ctx.moveTo(left + 0.25, bottom + 0.25);
    ctx.lineTo(left + HEALER_W - 0.25, bottom + HEALER_H - 0.25);
    ctx.moveTo(left + HEALER_W - 0.25, bottom + 0.25);
    ctx.lineTo(left + 0.25, bottom + HEALER_H - 0.25);
    ctx.stroke();
    drawProgressBar(building.x, bottom + HEALER_H + 0.18, building.progress);
    ctx.restore();
  }

  function drawTowerPaths() {
    if (!game.build.active) return;
    for (const building of game.buildings) {
      if (
        (building.type !== "tower" && building.type !== "fireball") ||
        !building.built ||
        !building.configured
      ) {
        continue;
      }
      if (game.config && game.config.buildingId === building.id) continue;
      ctx.save();
      if (building.type === "fireball") {
        const range = analyzeFireballRange(building);
        if (range) {
          const baseX = building.x;
          const baseY = building.y;
          ctx.beginPath();
          ctx.moveTo(baseX + range.left, baseY);
          for (let i = 0; i <= 120; i += 1) {
            const localX = lerp(range.left, range.right, i / 120);
            ctx.lineTo(
              baseX + localX,
              baseY + fireballBoundary(building.equationFn, localX)
            );
          }
          ctx.lineTo(baseX + range.right, baseY);
          ctx.closePath();
          ctx.fillStyle = range.valid ? "rgba(11,11,11,0.025)" : "rgba(220,63,49,0.055)";
          ctx.fill();
          ctx.strokeStyle = range.valid ? "rgba(11,11,11,0.11)" : "rgba(220,63,49,0.35)";
          ctx.lineWidth = px(1);
          ctx.setLineDash([px(2), px(4)]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        ctx.strokeStyle = "rgba(11,11,11,0.16)";
        ctx.lineWidth = px(1);
        ctx.setLineDash([px(2), px(4)]);
        ctx.beginPath();
        let started = false;
        const view = viewBounds();
        for (let i = 0; i <= 300; i += 1) {
          const x = lerp(view.left, view.right, i / 300);
          const y = building.equationFn(x);
          if (!Number.isFinite(y) || y < 0 || y > WORLD_TOP + 1) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  function drawTowers() {
    for (const building of game.buildings) {
      if (building.type !== "tower") continue;
      if (!building.built) {
        drawConstructionTower(building);
        continue;
      }
      drawTower(building, 1);
    }
  }

  function drawFireballTowers() {
    for (const building of game.buildings) {
      if (building.type !== "fireball") continue;
      if (!building.built) {
        drawConstructionFireball(building);
        continue;
      }
      drawFireballTurret(building);
    }
  }

  function drawFireballTurret(building) {
    const x = building.x;
    const base = building.y;
    const bodyWidth = 1.74;
    const bodyHeight = bodyWidth * (40 / 72);

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (fireballBodyReady) {
      ctx.save();
      ctx.translate(x, base + bodyHeight);
      ctx.scale(1, -1);
      ctx.drawImage(
        fireballBodyImage,
        -bodyWidth / 2,
        0,
        bodyWidth,
        bodyHeight
      );
      ctx.restore();
    } else {
      ctx.fillStyle = "#4a4a48";
      ctx.fillRect(x - bodyWidth / 2, base, bodyWidth, bodyHeight);
      ctx.fillStyle = "#9d1c1c";
      ctx.fillRect(x - bodyWidth / 2, base + bodyHeight * 0.82, bodyWidth, bodyHeight * 0.18);
    }

    if (fireballBarrelReady) {
      const barrelLength = 1.12;
      const barrelHeight = 0.44;
      const pivotY = base + 0.57;
      ctx.save();
      ctx.translate(x, pivotY);
      ctx.rotate(building.angle || Math.PI);
      ctx.scale(1, -1);
      ctx.drawImage(
        fireballBarrelImage,
        0,
        -barrelHeight / 2,
        barrelLength,
        barrelHeight
      );
      ctx.restore();

      if (building.level >= 2) {
        const muzzleX = x + Math.cos(building.angle || Math.PI) * barrelLength;
        const muzzleY =
          pivotY + Math.sin(building.angle || Math.PI) * barrelLength;
        ctx.fillStyle = COLORS.red;
        ctx.beginPath();
        ctx.arc(muzzleX, muzzleY, 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = px(2.1);
      ctx.beginPath();
      ctx.moveTo(x, base + 0.55);
      ctx.lineTo(x + 0.95, base + 0.55);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawConstructionFireball(building) {
    const x = building.x;
    const base = building.y;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    ctx.strokeStyle = "rgba(11,11,11,0.45)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(3), px(3)]);
    ctx.beginPath();
    ctx.rect(x - FIREBALL_TOWER_W / 2, base, FIREBALL_TOWER_W, FIREBALL_TOWER_H);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(11,11,11,0.3)";
    ctx.beginPath();
    ctx.moveTo(x - 0.7, base + 0.15);
    ctx.lineTo(x + 0.7, base + 0.85);
    ctx.moveTo(x + 0.7, base + 0.15);
    ctx.lineTo(x - 0.7, base + 0.85);
    ctx.stroke();
    drawProgressBar(x, base + 1.18, building.progress);
    ctx.restore();
  }

  function drawTower(building, alpha) {
    const x = building.x;
    const base = building.y;
    ctx.save();
    ctx.globalAlpha = alpha;

    // Footprint line, barely there.
    ctx.strokeStyle = "rgba(11,11,11,0.24)";
    ctx.lineWidth = px(1);
    ctx.beginPath();
    ctx.moveTo(x - 0.5, base + 0.03);
    ctx.lineTo(x + 0.5, base + 0.03);
    ctx.stroke();

    // Plinth
    ctx.fillStyle = COLORS.white;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = px(1.6);
    ctx.beginPath();
    ctx.rect(x - 0.42, base + 0.035, 0.84, 0.105);
    ctx.fill();
    ctx.stroke();

    // Shaft
    ctx.fillStyle = COLORS.white;
    ctx.beginPath();
    ctx.rect(x - 0.27, base + 0.14, 0.54, 0.73);
    ctx.fill();
    ctx.stroke();

    // A quiet geometric detail.
    ctx.strokeStyle = "rgba(11,11,11,0.36)";
    ctx.lineWidth = px(1);
    ctx.beginPath();
    ctx.moveTo(x - 0.27, base + 0.35);
    ctx.lineTo(x + 0.27, base + 0.35);
    ctx.stroke();

    // Ballista head
    const headY = base + 1.04;
    ctx.fillStyle = COLORS.white;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = px(1.65);
    ctx.beginPath();
    ctx.arc(x, headY, 0.255, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawCrossbowMechanism(x, headY, building.angle || -0.12, 0.72, building.recoil || 0);

    if (building.level >= 2) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = px(1.8);
      ctx.beginPath();
      ctx.moveTo(x - 0.45, base + 0.58);
      ctx.lineTo(x + 0.45, base + 0.58);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawConstructionTower(building) {
    const x = building.x;
    const base = building.y;
    ctx.save();
    ctx.strokeStyle = "rgba(11,11,11,0.45)";
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(3), px(3)]);
    ctx.beginPath();
    ctx.rect(x - 0.5, base, 1, 1.05);
    ctx.fill();
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(11,11,11,0.35)";
    ctx.beginPath();
    ctx.moveTo(x - 0.3, base + 0.1);
    ctx.lineTo(x + 0.3, base + 0.95);
    ctx.moveTo(x + 0.3, base + 0.1);
    ctx.lineTo(x - 0.3, base + 0.95);
    ctx.stroke();
    drawProgressBar(x, base + 1.22, building.progress);
    ctx.restore();
  }

  function drawCrossbowMechanism(x, y, angle, size, recoil, widthScale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const back = recoil * 0.06;
    ctx.strokeStyle = COLORS.ink;
    ctx.fillStyle = COLORS.ink;
    ctx.lineWidth = px(1.3) / widthScale;
    ctx.lineCap = "round";

    // Stock
    ctx.beginPath();
    ctx.moveTo(-0.03 + back, 0);
    ctx.lineTo(size * 0.66 + back, 0);
    ctx.stroke();

    // Limbs
    ctx.beginPath();
    ctx.moveTo(size * 0.35 + back, 0);
    ctx.lineTo(size * 0.53 + back, 0.19);
    ctx.moveTo(size * 0.35 + back, 0);
    ctx.lineTo(size * 0.53 + back, -0.19);
    ctx.stroke();

    // String
    ctx.lineWidth = px(0.8) / widthScale;
    ctx.beginPath();
    ctx.moveTo(size * 0.53 + back, 0.19);
    ctx.lineTo(size * 0.3 + back, 0);
    ctx.lineTo(size * 0.53 + back, -0.19);
    ctx.stroke();

    // Bolt
    ctx.lineWidth = px(1) / widthScale;
    ctx.beginPath();
    ctx.moveTo(size * 0.22 + back, 0);
    ctx.lineTo(size * 0.74 + back, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.74 + back, 0);
    ctx.lineTo(size * 0.67 + back, 0.055);
    ctx.lineTo(size * 0.67 + back, -0.055);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawProgressBar(x, y, progress) {
    const width = 0.78;
    ctx.save();
    ctx.strokeStyle = "rgba(11,11,11,0.2)";
    ctx.lineWidth = px(2);
    ctx.beginPath();
    ctx.moveTo(x - width / 2, y);
    ctx.lineTo(x + width / 2, y);
    ctx.stroke();
    ctx.strokeStyle = COLORS.ink;
    ctx.beginPath();
    ctx.moveTo(x - width / 2, y);
    ctx.lineTo(x - width / 2 + width * clamp(progress || 0, 0, 1), y);
    ctx.stroke();
    ctx.restore();
  }

  function drawCrescentBody(color = "#000") {
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.18;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-0.44, side * 0.32);
      ctx.quadraticCurveTo(0, side * 0.03, 0.44, -side * 0.32);
      ctx.stroke();
    }
  }

  function drawCrescentBombs() {
    for (const bomb of game.crescentBombs) {
      ctx.save();
      ctx.fillStyle = COLORS.ink;
      ctx.beginPath();
      ctx.arc(bomb.x, bomb.y, 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(11,11,11,0.22)";
      ctx.beginPath();
      ctx.arc(bomb.x, bomb.y + 0.16, 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawMonsters() {
    for (const monster of game.monsters) {
      if (monster.dead) continue;
      const scaleIn = smoothstep(clamp(monster.spawnT, 0, 1));
      const drawScale = 0.42 + 0.58 * scaleIn;
      const wobble = Math.sin(monster.age * 44) * 0.1 * (monster.wobble || 0);
      ctx.save();
      ctx.translate(monster.x, monster.y);
      ctx.scale(drawScale * (1 + wobble), drawScale * (1 - wobble * 0.72));
      ctx.fillStyle = "#000";

      if (monster.shape === "diamond") {
        ctx.beginPath();
        ctx.moveTo(0, monster.halfH);
        ctx.lineTo(monster.halfW, 0);
        ctx.lineTo(0, -monster.halfH);
        ctx.lineTo(-monster.halfW, 0);
        ctx.closePath();
        ctx.fill();
      } else if (monster.shape === "crescent") {
        drawCrescentBody();
      } else if (monster.shape === "triangle") {
        ctx.beginPath();
        ctx.moveTo(0, monster.halfH);
        ctx.lineTo(-monster.halfW, -monster.halfH);
        ctx.lineTo(monster.halfW, -monster.halfH);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, monster.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (monster.flash > 0.02) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, monster.flash) * 0.78;
        ctx.fillStyle = "#fff";
        if (monster.shape === "diamond") {
          ctx.beginPath();
          ctx.moveTo(0, monster.halfH);
          ctx.lineTo(monster.halfW, 0);
          ctx.lineTo(0, -monster.halfH);
          ctx.lineTo(-monster.halfW, 0);
          ctx.closePath();
          ctx.fill();
        } else if (monster.shape === "crescent") {
          drawCrescentBody("#fff");
        } else if (monster.shape === "triangle") {
          ctx.beginPath();
          ctx.moveTo(0, monster.halfH);
          ctx.lineTo(-monster.halfW, -monster.halfH);
          ctx.lineTo(monster.halfW, -monster.halfH);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, monster.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const barW = monster.shape === "diamond" ? 2.35 : monster.shape === "triangle" ? 1.12 : 0.86;
      const barH = monster.shape === "diamond" ? 0.11 : 0.075;
      const barY = (monster.shape === "circle" ? monster.r : monster.halfH) + 0.14;
      const ratio = clamp(monster.hp / monster.maxHp, 0, 1);
      ctx.fillStyle = "rgba(11,11,11,0.14)";
      ctx.fillRect(-barW / 2, barY, barW, barH);
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(-barW / 2, barY, barW * ratio, barH);
      ctx.strokeStyle = "rgba(11,11,11,0.32)";
      ctx.lineWidth = px(0.8) / drawScale;
      ctx.strokeRect(-barW / 2, barY, barW, barH);

      if (monster.shape === "diamond" && monster.mouthTimer > 0) {
        drawBossMouth(monster.mouthTimer);
      }

      if (monster.flash > 0.02) {
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * monster.flash})`;
        ctx.lineWidth = px(1.5) / drawScale;
        ctx.beginPath();
        if (monster.shape === "crescent") {
          ctx.arc(0, 0, monster.r + 0.08, 0, Math.PI * 2);
        } else if (monster.shape === "diamond") {
          ctx.moveTo(0, monster.halfH + 0.08);
          ctx.lineTo(monster.halfW + 0.08, 0);
          ctx.lineTo(0, -monster.halfH - 0.08);
          ctx.lineTo(-monster.halfW - 0.08, 0);
          ctx.closePath();
        } else if (monster.shape === "triangle") {
          ctx.moveTo(0, monster.halfH + 0.07);
          ctx.lineTo(-monster.halfW - 0.06, -monster.halfH - 0.07);
          ctx.lineTo(monster.halfW + 0.06, -monster.halfH - 0.07);
          ctx.closePath();
        } else {
          ctx.arc(0, 0, monster.r + 0.075, 0, Math.PI * 2);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawBurns() {
    for (const burn of game.burns) {
      const alpha = clamp(burn.life / BURN_DURATION, 0.2, 1);
      const left = burn.x - BURN_WIDTH / 2;
      const right = burn.x + BURN_WIDTH / 2;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = px(1.4);
      ctx.beginPath();
      ctx.moveTo(left, 0.02);
      ctx.lineTo(right, 0.02);
      ctx.moveTo(burn.x, 0.02);
      ctx.lineTo(burn.x, 0.14);
      ctx.stroke();

      ctx.fillStyle = COLORS.ink;
      for (let i = 0; i < 8; i += 1) {
        const x = left + 0.14 + (i * (BURN_WIDTH - 0.28)) / 7;
        const flicker = 0.5 + 0.5 * Math.sin(burn.age * 16 + i * 1.7);
        const height = 0.09 + flicker * 0.18;
        ctx.beginPath();
        ctx.moveTo(x - 0.055, 0.03);
        ctx.quadraticCurveTo(x - 0.025, height * 0.55, x, height);
        ctx.quadraticCurveTo(x + 0.035, height * 0.5, x + 0.055, 0.03);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFireballs() {
    ctx.lineCap = "round";
    for (const fireball of game.fireballs) {
      if (fireball.dead) continue;
      ctx.fillStyle = fireball.color || COLORS.ink;
      ctx.strokeStyle = fireball.color || COLORS.ink;
      ctx.lineWidth = px(2.4);
      ctx.beginPath();
      ctx.moveTo(fireball.prevX, fireball.prevY);
      ctx.lineTo(fireball.x, fireball.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fireball.x, fireball.y, FIREBALL_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBossMouth(timer) {
    const open = clamp(Math.sin(clamp(timer / 1.05, 0, 1) * Math.PI), 0, 1);
    ctx.save();
    ctx.translate(0, -0.1);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.95, 0.16 + open * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000";
    for (let i = 0; i < 6; i += 1) {
      const x = -0.72 + i * 0.29;
      const height = 0.1 + open * 0.18;
      ctx.beginPath();
      ctx.moveTo(x - 0.09, -0.02);
      ctx.lineTo(x, height);
      ctx.lineTo(x + 0.09, -0.02);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 0.09, 0.02);
      ctx.lineTo(x, -height);
      ctx.lineTo(x + 0.09, 0.02);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBossAttackEffects() {
    for (const monster of game.monsters) {
      if (monster.dead || !monster.boss) continue;

      if (monster.grab) {
        drawBossTentacles(monster);
      }

      if (monster.warnLine && beamRuneReady) {
        const dx = monster.warnLine.x2 - monster.warnLine.x1;
        const dy = monster.warnLine.y2 - monster.warnLine.y1;
        const beamAngle = Math.atan2(dy, dx);
        const runeX = monster.x - Math.cos(beamAngle) * 0.72;
        const runeY = monster.y - Math.sin(beamAngle) * 0.6;
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.translate(runeX, runeY);
        ctx.rotate(beamAngle + Math.PI / 2);
        ctx.rotate(monster.age * 2.35);
        ctx.scale(1, 0.86);
        ctx.drawImage(beamRuneImage, -1.9, -1.5, 3.8, 3.0);
        ctx.restore();
      }

      if (monster.warnLine) {
        const line = monster.warnLine;
        const dx = line.x2 - line.x1;
        const dy = line.y2 - line.y1;
        const distance = Math.hypot(dx, dy) || 1;
        const nx = dx / distance;
        const ny = dy / distance;
        const extendedX = line.x2 + nx * 3.2;
        const extendedY = line.y2 + ny * 3.2;
        const pulse = 0.68 + Math.sin(monster.age * 10) * 0.18;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = `rgba(220,63,49,${0.1 * pulse})`;
        ctx.lineWidth = px(30);
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(extendedX, extendedY);
        ctx.stroke();
        ctx.strokeStyle = `rgba(220,63,49,${0.17 * pulse})`;
        ctx.lineWidth = px(14);
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(extendedX, extendedY);
        ctx.stroke();
        ctx.strokeStyle = `rgba(220,63,49,${0.9 * pulse})`;
        ctx.lineWidth = px(1.6);
        ctx.setLineDash([px(7), px(5)]);
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(extendedX, extendedY);
        ctx.stroke();
        ctx.setLineDash([]);
        const triangleSize = px(7);
        for (let i = 1; i <= 4; i += 1) {
          const t = (i / 5) * distance;
          const px0 = line.x1 + nx * t;
          const py0 = line.y1 + ny * t;
          ctx.save();
          ctx.translate(px0, py0);
          ctx.rotate(Math.atan2(ny, nx));
          ctx.fillStyle = `rgba(220,63,49,${0.55 * pulse})`;
          ctx.beginPath();
          ctx.moveTo(triangleSize, 0);
          ctx.lineTo(-triangleSize * 0.7, -triangleSize * 0.65);
          ctx.lineTo(-triangleSize * 0.7, triangleSize * 0.65);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    }

  }

  function drawBossBeamScreen() {
    if (!game.bossBeams.length) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    for (const beam of game.bossBeams) {
      const origin = worldToScreen(beam.x, beam.y);
      const far = worldToScreen(
        beam.x + beam.dirX * 80,
        beam.y + beam.dirY * 80
      );
      const angle = Math.atan2(far.y - origin.y, far.x - origin.x);
      const beamWidth = 1.12 * scale;
      const beamLength = Math.hypot(W, H) * 1.7;

      // Procedural core guarantees the beam is visible and thick even before
      // the animated sprite sheet finishes decoding.
      ctx.save();
      ctx.translate(origin.x, origin.y);
      ctx.rotate(angle);
      const gradient = ctx.createLinearGradient(0, 0, beamLength, 0);
      gradient.addColorStop(0, "rgba(220,63,49,0.3)");
      gradient.addColorStop(0.12, "rgba(220,63,49,0.55)");
      gradient.addColorStop(0.72, "rgba(220,63,49,0.22)");
      gradient.addColorStop(1, "rgba(220,63,49,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, -beamWidth * 0.62, beamLength, beamWidth * 1.24);
      ctx.fillStyle = "rgba(255,245,240,0.72)";
      ctx.fillRect(0, -beamWidth * 0.13, beamLength, beamWidth * 0.26);
      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.fillRect(0, -beamWidth * 0.035, beamLength, beamWidth * 0.07);
      ctx.restore();

      if (!beamSheetReady) continue;

      const frame = Math.min(
        BEAM_META.total - 1,
        Math.floor(beam.elapsed * BEAM_META.fps)
      );
      const column = frame % BEAM_META.columns;
      const row = Math.floor(frame / BEAM_META.columns);
      const sourceX = column * BEAM_META.frameWidth;
      const sourceY = row * BEAM_META.frameHeight;

      ctx.save();
      ctx.translate(origin.x, origin.y);

      const baseWidth = 3.0 * scale;
      const baseHeight = baseWidth * 0.35;
      ctx.drawImage(
        beamSheetImage,
        sourceX,
        sourceY + 150,
        BEAM_META.frameWidth,
        70,
        -baseWidth / 2,
        -baseHeight * 0.72,
        baseWidth,
        baseHeight
      );

      ctx.rotate(angle + Math.PI / 2);
      ctx.drawImage(
        beamSheetImage,
        sourceX + 70,
        sourceY,
        60,
        155,
        -beamWidth / 2,
        -beamLength,
        beamWidth,
        beamLength
      );
      ctx.restore();
    }
  }

  function drawBossTentacles(boss) {
    const grab = boss.grab;
    if (!grab) return;
    ctx.save();
    ctx.strokeStyle = COLORS.ink;
    ctx.fillStyle = COLORS.ink;
    ctx.lineCap = "round";
    ctx.lineWidth = px(5.5);
    for (const entry of grab.entries) {
      const building = entry.building;
      if (!game.buildings.includes(building)) continue;
      const endX = building.x;
      const endY = building.y + 0.3;
      const segments = 8;
      const points = [];
      ctx.beginPath();
      ctx.moveTo(boss.x, boss.y);
      for (let i = 1; i <= segments; i += 1) {
        const t = i / segments;
        const x = lerp(boss.x, endX, t);
        const y = lerp(boss.y, endY, t) + Math.sin(t * Math.PI) * 0.55;
        points.push({ x, y });
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = COLORS.white;
      for (let i = 2; i < points.length; i += 2) {
        ctx.beginPath();
        ctx.arc(points[i].x, points[i].y, px(1.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = COLORS.ink;
      ctx.beginPath();
      ctx.arc(endX, endY, 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBossEquationsScreen() {
    if (!game.monsters.some((monster) => monster.boss && monster.warnEquation)) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.font = "600 12px " + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    for (const monster of game.monsters) {
      if (monster.dead || !monster.boss || !monster.warnEquation) continue;
      const screen = worldToScreen(monster.x, monster.y + monster.halfH + 0.48);
      if (screen.x < 20 || screen.x > W - 20 || screen.y < 0 || screen.y > H) continue;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.strokeText(monster.warnEquation, screen.x, screen.y);
      ctx.fillStyle = COLORS.red;
      ctx.fillText(monster.warnEquation, screen.x, screen.y);
    }
  }

  function drawBolts() {
    ctx.strokeStyle = COLORS.ink;
    ctx.fillStyle = COLORS.ink;
    ctx.lineCap = "butt";

    for (const bolt of game.bolts) {
      const speed = Math.hypot(bolt.vx, bolt.vy) || 1;
      const dx = bolt.vx / speed;
      const dy = bolt.vy / speed;
      const tailX = bolt.x - dx * 0.48;
      const tailY = bolt.y - dy * 0.48;

      ctx.lineWidth = px(1.45);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(bolt.x, bolt.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x - dx * 0.13 - dy * 0.055, bolt.y - dy * 0.13 + dx * 0.055);
      ctx.lineTo(bolt.x - dx * 0.13 + dy * 0.055, bolt.y - dy * 0.13 - dx * 0.055);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawPathShots() {
    ctx.lineCap = "round";
    for (const shot of game.pathShots) {
      if (shot.dead) continue;
      ctx.strokeStyle = shot.color || COLORS.ink;
      ctx.fillStyle = shot.color || COLORS.ink;
      ctx.lineWidth = px(1.7);
      ctx.beginPath();
      ctx.moveTo(shot.prevX, shot.prevY);
      ctx.lineTo(shot.x, shot.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, px(1.4), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGrapple() {
    const grapple = player.grapple;
    if (!grapple) return;
    const endX = grapple.tipX;
    const endY = grapple.tipY;
    const startX = player.x;
    const startY = player.y + 0.04;

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = px(1.15);
    ctx.setLineDash(grapple.mode === "retract" ? [px(3), px(2)] : []);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Hook claw
    const angle = Math.atan2(endY - startY, endX - startX);
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(angle);
    ctx.lineWidth = px(1.7);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-0.18, 0.1);
    ctx.moveTo(0, 0);
    ctx.lineTo(-0.18, -0.1);
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(0, 0, px(1.6), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlayerGhostAt(x, y, alpha, color = COLORS.ink) {
    const p = player;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(PLAYER_DRAW_SCALE, PLAYER_DRAW_SCALE);
    ctx.strokeStyle = color;
    ctx.fillStyle = "rgba(255,255,255,0.58)";
    ctx.lineWidth = px(1.6) / PLAYER_DRAW_SCALE;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.setLineDash([px(3) / PLAYER_DRAW_SCALE, px(3) / PLAYER_DRAW_SCALE]);
    if (p.character === "stickman") {
      ctx.beginPath();
      ctx.arc(0.04, 0.29, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.04, 0.11);
      ctx.lineTo(0.04, -0.2);
      ctx.moveTo(-0.25, 0.02);
      ctx.lineTo(0.04, 0.07);
      ctx.lineTo(0.31, -0.03);
      ctx.moveTo(0.04, -0.2);
      ctx.lineTo(-0.16, -0.5);
      ctx.moveTo(0.04, -0.2);
      ctx.lineTo(0.26, -0.49);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-0.34, 0.58);
      ctx.lineTo(-0.34, -0.22);
      ctx.lineTo(-0.11, -0.04);
      ctx.lineTo(0.12, -0.5);
      ctx.lineTo(0.35, -0.36);
      ctx.lineTo(0.09, 0.08);
      ctx.lineTo(0.4, 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBuildOriginGhost() {
    if (!game.build.active || !game.build.origin) return;
    const origin = game.build.origin;
    ctx.save();
    ctx.strokeStyle = "rgba(11,11,11,0.22)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(3), px(4)]);
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawPlayerGhostAt(origin.x, origin.y, 0.32, "rgba(11,11,11,0.65)");
  }

  function drawRewindTrail() {
    const rewind = game.rewind;
    if (!rewind) return;
    const t = smoothstep(clamp(rewind.time / rewind.duration, 0, 1));
    ctx.save();
    ctx.strokeStyle = "rgba(21,181,148,0.35)";
    ctx.lineWidth = px(1.2);
    ctx.setLineDash([px(4), px(4)]);
    ctx.beginPath();
    ctx.moveTo(rewind.fromX, rewind.fromY);
    ctx.lineTo(player.x, player.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (let i = 1; i <= 4; i += 1) {
      const trailT = Math.max(0, t - i * 0.08);
      const x = lerp(rewind.fromX, rewind.toX, trailT);
      const y =
        lerp(rewind.fromY, rewind.toY, trailT) +
        Math.sin(trailT * Math.PI) * 0.18;
      drawPlayerGhostAt(x, y, 0.22 - i * 0.035, "rgba(21,181,148,0.55)");
    }
  }

  function drawPlayer() {
    const p = player;
    const bob = p.grounded ? Math.sin(p.bob) * 0.012 : 0;
    const blink = p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0;

    ctx.save();
    ctx.globalAlpha = blink ? 0.42 : 1;
    ctx.translate(p.x, p.y + bob);
    ctx.scale(PLAYER_DRAW_SCALE, PLAYER_DRAW_SCALE);

    if (p.character === "stickman") {
      ctx.strokeStyle = COLORS.ink;
      ctx.fillStyle = COLORS.white;
      ctx.lineWidth = px(2.1) / PLAYER_DRAW_SCALE;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.arc(0.04, 0.29, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0.04, 0.11);
      ctx.lineTo(0.04, -0.2);
      ctx.moveTo(-0.25, 0.02);
      ctx.lineTo(0.04, 0.07);
      ctx.lineTo(0.31, -0.03);
      ctx.moveTo(0.04, -0.2);
      ctx.lineTo(-0.16, -0.5);
      ctx.moveTo(0.04, -0.2);
      ctx.lineTo(0.26, -0.49);
      ctx.stroke();
    } else {
      // A white cursor icon with a black outline — the character itself.
      ctx.fillStyle = COLORS.white;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = px(2.15) / PLAYER_DRAW_SCALE;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-0.34, 0.58);
      ctx.lineTo(-0.34, -0.22);
      ctx.lineTo(-0.11, -0.04);
      ctx.lineTo(0.12, -0.5);
      ctx.lineTo(0.35, -0.36);
      ctx.lineTo(0.09, 0.08);
      ctx.lineTo(0.4, 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (p.hasMelee && p.weapon === "ranged") {
      ctx.save();
      if (weaponImageReady) {
        ctx.translate(-0.48, -0.04);
        ctx.rotate(-0.42);
        ctx.drawImage(weaponImage, -0.38, -0.78, 0.76, 0.76);
      } else {
        ctx.fillStyle = COLORS.cyanDark;
        ctx.fillRect(-0.42, -0.45, 0.12, 0.4);
        ctx.fillStyle = COLORS.cyan;
        ctx.fillRect(-0.46, -0.55, 0.18, 0.16);
      }
      ctx.restore();
    }

    if (p.weapon === "ranged") {
      drawCrossbowMechanism(0.02, 0, p.aimAngle, 1.18, p.recoil, PLAYER_DRAW_SCALE);
    } else if (p.hasMelee) {
      ctx.save();
      ctx.translate(0.28, 0.02);
      ctx.rotate(p.aimAngle - 0.35);
      if (weaponImageReady) {
        ctx.drawImage(weaponImage, -0.18, -0.68, 0.4, 0.72);
      } else {
        ctx.fillStyle = COLORS.cyan;
        ctx.fillRect(-0.04, -0.7, 0.09, 0.55);
      }
      ctx.restore();
    }

    if (p.muzzle > 0 && p.weapon === "ranged") {
      ctx.save();
      ctx.rotate(p.aimAngle);
      ctx.strokeStyle = `rgba(11,11,11,${p.muzzle / 0.075})`;
      ctx.lineWidth = px(1.4) / PLAYER_DRAW_SCALE;
      ctx.beginPath();
      ctx.moveTo(1.15, 0);
      ctx.lineTo(1.32, 0.08);
      ctx.moveTo(1.15, 0);
      ctx.lineTo(1.36, 0);
      ctx.moveTo(1.15, 0);
      ctx.lineTo(1.32, -0.08);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function meleeRand(seed, index) {
    const value = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  function traceCrescentBlade(start, end, radius, thickness) {
    const span = Math.abs(end - start);
    const steps = Math.max(10, Math.ceil(span * 34));
    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const angle = start + (end - start) * t;
      const taper = Math.pow(Math.sin(Math.PI * t), 0.58);
      const r = radius * (0.985 + taper * 0.015);
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i -= 1) {
      const t = i / steps;
      const angle = start + (end - start) * t;
      const taper = Math.pow(Math.sin(Math.PI * t), 0.58);
      const r = radius - thickness * taper;
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
  }

  function drawMeleeThrust(origin, angle, radius, progress, fade) {
    const reveal = smoothstep(clamp(progress / 0.32, 0, 1));
    const opacity = progress < 0.5 ? 1 : clamp(1 - (progress - 0.5) / 0.5, 0, 1);
    const length = radius * reveal;
    if (length < 2) return;

    ctx.save();
    ctx.globalAlpha = fade * opacity;
    ctx.translate(origin.x, origin.y);
    ctx.rotate(angle);

    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(8,24,21,0.88)";
    ctx.lineWidth = Math.max(2, radius * 0.105);
    ctx.beginPath();
    ctx.moveTo(radius * 0.12, 0);
    ctx.lineTo(length, 0);
    ctx.stroke();

    ctx.strokeStyle = "rgba(21,181,148,0.92)";
    ctx.lineWidth = Math.max(2, radius * 0.052);
    ctx.beginPath();
    ctx.moveTo(radius * 0.14, 0);
    ctx.lineTo(length * 0.86, 0);
    ctx.stroke();

    ctx.strokeStyle = "rgba(245,255,252,0.96)";
    ctx.lineWidth = Math.max(1, radius * 0.012);
    ctx.beginPath();
    ctx.moveTo(radius * 0.2, 0);
    ctx.lineTo(length * 0.94, 0);
    ctx.stroke();

    const tipWidth = radius * 0.085;
    const tipGradient = ctx.createLinearGradient(length * 0.55, 0, length, 0);
    tipGradient.addColorStop(0, "rgba(21,181,148,0.55)");
    tipGradient.addColorStop(0.62, "rgba(225,255,247,0.98)");
    tipGradient.addColorStop(1, "rgba(255,255,255,1)");
    ctx.fillStyle = tipGradient;
    ctx.strokeStyle = "rgba(8,24,21,0.95)";
    ctx.lineWidth = Math.max(1, radius * 0.01);
    ctx.beginPath();
    ctx.moveTo(length * 0.54, 0);
    ctx.lineTo(length - radius * 0.055, -tipWidth);
    ctx.lineTo(length + radius * 0.045, 0);
    ctx.lineTo(length - radius * 0.055, tipWidth);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(248,255,253,0.7)";
    ctx.lineWidth = Math.max(1, radius * 0.006);
    for (let i = 0; i < 5; i += 1) {
      const y = (i - 2) * radius * 0.038;
      const start = radius * (0.45 + i * 0.06);
      const end = radius * (1.0 - i * 0.04);
      ctx.beginPath();
      ctx.moveTo(start, y);
      ctx.lineTo(end, y * 0.3);
      ctx.stroke();
    }

    const tipGlow = ctx.createRadialGradient(
      length, 0, 0, length, 0, radius * 0.24
    );
    tipGlow.addColorStop(0, "rgba(255,255,255,0.95)");
    tipGlow.addColorStop(0.35, "rgba(219,255,248,0.6)");
    tipGlow.addColorStop(1, "rgba(21,181,148,0)");
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(length, 0, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawMeleeSpin(origin, radius, progress, fade, spin) {
    const reveal = smoothstep(clamp(progress / 0.4, 0, 1));
    const opacity = progress < 0.55 ? 1 : clamp(1 - (progress - 0.55) / 0.45, 0, 1);
    const ringRadius = radius * (0.45 + reveal * 0.55);
    if (ringRadius < 2) return;

    ctx.save();
    ctx.globalAlpha = fade * opacity;
    ctx.translate(origin.x, origin.y);
    ctx.rotate(spin + progress * Math.PI * 3.2);

    ctx.strokeStyle = "rgba(8,24,21,0.9)";
    ctx.lineWidth = Math.max(3, radius * 0.16);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(21,181,148,0.9)";
    ctx.lineWidth = Math.max(2, radius * 0.075);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(245,255,251,0.95)";
    ctx.lineWidth = Math.max(1, radius * 0.014);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i += 1) {
      const start = i * (Math.PI / 2);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.9)" : "rgba(21,181,148,0.9)";
      ctx.lineWidth = Math.max(2, radius * 0.027);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, start, start + Math.PI * 0.42);
      ctx.stroke();
    }

    for (let i = 0; i < 8; i += 1) {
      const a = i * (Math.PI / 4);
      const inner = ringRadius * 0.86;
      const outer = ringRadius * 1.08;
      ctx.strokeStyle = `rgba(230,255,249,${0.65 * opacity})`;
      ctx.lineWidth = Math.max(1, radius * 0.006);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMeleeEffects() {
    if (!game.meleeEffects.length) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    for (const effect of game.meleeEffects) {
      const progress = clamp(1 - effect.life / effect.maxLife, 0, 1);
      const origin = worldToScreen(effect.x, effect.y);
      const forward = worldToScreen(
        effect.x + Math.cos(effect.angle),
        effect.y + Math.sin(effect.angle)
      );
      const angle = Math.atan2(forward.y - origin.y, forward.x - origin.x);
      const radius = MELEE_RANGE * scale * 0.98;
      const dir = effect.dir || 1;
      const seed = effect.seed || 0;
      const sweep = 2.46;
      const start = (-sweep / 2) * dir;
      const end = (sweep / 2) * dir;
      const reveal = smoothstep(clamp(progress / 0.48, 0, 1));
      const head = start + (end - start) * reveal;
      const fade = progress < 0.62
        ? 1
        : clamp(1 - (progress - 0.62) / 0.38, 0, 1);
      const range = Math.abs(head - start);

      const type = effect.type || "slash";
      if (type === "thrust") {
        drawMeleeThrust(origin, angle, radius, progress, fade);
        continue;
      }
      if (type === "spin") {
        drawMeleeSpin(origin, radius, progress, fade, effect.spin || 0);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = fade;

      if (range > 0.012) {
        ctx.translate(origin.x, origin.y);
        ctx.rotate(angle);

        // Broad ink under-stroke gives the crescent a calligraphic edge.
        ctx.fillStyle = `rgba(8, 24, 21, ${0.88 * fade})`;
        traceCrescentBlade(start, head, radius, radius * 0.235);
        ctx.fill();

        // Main jade blade body with a white-hot cutting edge.
        const gradient = ctx.createRadialGradient(
          0, 0, radius * 0.5,
          0, 0, radius * 1.02
        );
        gradient.addColorStop(0, "rgba(17, 160, 132, 0)");
        gradient.addColorStop(0.5, "rgba(21, 181, 148, 0.2)");
        gradient.addColorStop(0.78, "rgba(21, 181, 148, 0.78)");
        gradient.addColorStop(0.92, "rgba(238, 255, 250, 0.98)");
        gradient.addColorStop(1, "rgba(21, 181, 148, 0.9)");
        ctx.fillStyle = gradient;
        traceCrescentBlade(start, head, radius * 0.985, radius * 0.17);
        ctx.fill();

        // Blade lip.
        ctx.save();
        ctx.strokeStyle = `rgba(236, 255, 250, ${0.92 * fade})`;
        ctx.lineWidth = Math.max(1.2, radius * 0.012);
        ctx.shadowColor = "rgba(21, 181, 148, 0.9)";
        ctx.shadowBlur = Math.max(6, radius * 0.11);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.99, start, head, dir < 0);
        ctx.stroke();
        ctx.restore();

        // Thin inner afterimage arcs create layered blade speed.
        for (let layer = 1; layer <= 2; layer += 1) {
          ctx.strokeStyle =
            layer === 1
              ? `rgba(21, 181, 148, ${0.48 * fade})`
              : `rgba(255,255,255,${0.75 * fade})`;
          ctx.lineWidth = Math.max(1, radius * (layer === 1 ? 0.017 : 0.008));
          ctx.beginPath();
          ctx.arc(
            0,
            0,
            radius * (0.865 - layer * 0.075),
            start + dir * 0.08,
            head,
            dir < 0
          );
          ctx.stroke();
        }

        // Dragon-scale teeth along the inner edge.
        ctx.strokeStyle = `rgba(214, 255, 245, ${0.55 * fade})`;
        ctx.lineWidth = Math.max(1, radius * 0.007);
        for (let i = 0; i < 13; i += 1) {
          const t = (i + 0.5) / 13;
          const scaleAngle = start + (head - start) * t;
          const scaleRadius = radius * 0.78;
          const scaleSize = radius * (0.035 + meleeRand(seed, i) * 0.025);
          ctx.beginPath();
          ctx.arc(
            Math.cos(scaleAngle) * scaleRadius,
            Math.sin(scaleAngle) * scaleRadius,
            scaleSize,
            scaleAngle + Math.PI * 0.5 - 0.48,
            scaleAngle + Math.PI * 0.5 + 0.48
          );
          ctx.stroke();
        }

        // Ragged ink fracture spikes on the outside edge.
        ctx.fillStyle = `rgba(8, 24, 21, ${0.8 * fade})`;
        for (let i = 0; i < 17; i += 1) {
          if (meleeRand(seed + 3, i) < 0.52) continue;
          const t = (i + 0.5) / 17;
          const spikeAngle = start + (head - start) * t;
          const baseRadius = radius * 0.992;
          const length = radius * (0.018 + meleeRand(seed + 7, i) * 0.085);
          const spread = 0.014;
          ctx.beginPath();
          ctx.moveTo(
            Math.cos(spikeAngle - spread) * baseRadius,
            Math.sin(spikeAngle - spread) * baseRadius
          );
          ctx.lineTo(
            Math.cos(spikeAngle) * (baseRadius + length),
            Math.sin(spikeAngle) * (baseRadius + length)
          );
          ctx.lineTo(
            Math.cos(spikeAngle + spread) * baseRadius,
            Math.sin(spikeAngle + spread) * baseRadius
          );
          ctx.closePath();
          ctx.fill();
        }

        // Hot blade tip and trailing sparks.
        if (range > 0.2) {
          const headX = Math.cos(head) * radius;
          const headY = Math.sin(head) * radius;
          const tipGlow = ctx.createRadialGradient(
            headX, headY, 0,
            headX, headY, radius * 0.19
          );
          tipGlow.addColorStop(0, "rgba(255,255,255,0.95)");
          tipGlow.addColorStop(0.28, "rgba(220,255,248,0.7)");
          tipGlow.addColorStop(0.62, "rgba(21,181,148,0.3)");
          tipGlow.addColorStop(1, "rgba(21,181,148,0)");
          ctx.fillStyle = tipGlow;
          ctx.beginPath();
          ctx.arc(headX, headY, radius * 0.19, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(239, 255, 251, ${0.8 * fade})`;
          ctx.lineWidth = Math.max(1, radius * 0.006);
          for (let i = 0; i < 9; i += 1) {
            const t = meleeRand(seed + 11, i);
            const sparkAngle = head - dir * (0.035 + t * 0.72);
            const inner = radius * (0.58 + meleeRand(seed + 17, i) * 0.3);
            const outer = inner + radius * (0.04 + meleeRand(seed + 23, i) * 0.16);
            ctx.beginPath();
            ctx.moveTo(Math.cos(sparkAngle) * inner, Math.sin(sparkAngle) * inner);
            ctx.lineTo(Math.cos(sparkAngle) * outer, Math.sin(sparkAngle) * outer);
            ctx.stroke();
          }

          // Scale-shaped sparks flung from the cut.
          ctx.fillStyle = `rgba(21, 181, 148, ${0.7 * fade})`;
          for (let i = 0; i < 7; i += 1) {
            const t = meleeRand(seed + 29, i);
            const sparkAngle = head - dir * (0.08 + t * 0.9);
            const sparkRadius = radius * (0.7 + meleeRand(seed + 31, i) * 0.36);
            const size = radius * (0.012 + meleeRand(seed + 37, i) * 0.022);
            ctx.beginPath();
            ctx.arc(
              Math.cos(sparkAngle) * sparkRadius,
              Math.sin(sparkAngle) * sparkRadius,
              size,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      }

      ctx.restore();
    }
  }

  function drawWeaponDrop() {
    const drop = game.weaponDrop;
    if (!drop) return;
    const bob = Math.sin(drop.age * 3) * 0.06;
    const pixel = px(3.5);
    ctx.save();
    if (weaponImageReady) {
      ctx.translate(drop.x, drop.y + 0.46 + bob);
      ctx.drawImage(weaponImage, -0.5, -0.5, 1, 1);
    } else {
      ctx.translate(drop.x, drop.y + 0.35 + bob);
      ctx.rotate(-0.72);
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(-0.48, -pixel * 0.45, 0.8, pixel * 0.9);
      ctx.fillStyle = COLORS.cyanDark;
      ctx.fillRect(0.28, -pixel * 0.7, 0.18, pixel * 1.4);
      ctx.fillStyle = COLORS.cyan;
      ctx.fillRect(0.42, -pixel * 0.95, 0.25, pixel * 1.9);
      ctx.fillStyle = COLORS.cyanLight;
      ctx.fillRect(0.5, -pixel * 1.15, 0.18, pixel * 0.55);
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const particle of game.particles) {
      const alpha = clamp(particle.life / (particle.maxLife || 1), 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color || COLORS.ink;
      ctx.strokeStyle = particle.color || COLORS.ink;
      ctx.translate(particle.x, particle.y);
      if (particle.type === "spark") {
        ctx.lineWidth = Math.max(0.6, particle.size * 1.2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-particle.vx * 0.045, -particle.vy * 0.045);
        ctx.stroke();
      } else if (particle.type === "square") {
        ctx.rotate(particle.rot || 0);
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingTexts() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.font = "600 10px " + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const text of game.texts) {
      const screen = worldToScreen(text.x, text.y);
      const alpha = clamp(text.life / text.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = text.color || COLORS.ink;
      ctx.fillText(text.text, screen.x, screen.y);
      if (text.coin && coinIconImage.complete && coinIconImage.naturalWidth) {
        const width = ctx.measureText(text.text).width;
        ctx.drawImage(coinIconImage, screen.x + width / 2 + 2, screen.y - 6, 12, 12);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawBuildOverlayWorld() {
    if (!game.build.active) return;
    ctx.save();
    ctx.strokeStyle = "rgba(11,11,11,0.13)";
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(4), px(5)]);
    ctx.beginPath();
    ctx.arc(player.x, player.y, GRAPPLE_RANGE * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const preview = getBuildPreview();
    if (!preview) return;

    if (preview.tool === "demolish") {
      if (preview.target) {
        drawDemolishTarget(preview.target);
      }
      return;
    }

    const valid = preview.valid;
    const color = valid ? COLORS.ink : COLORS.red;
    ctx.save();
    ctx.globalAlpha = 0.88;

    if (preview.tool === "platform") {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.strokeStyle = color;
      ctx.lineWidth = px(1.35);
      ctx.setLineDash([px(4), px(3)]);
      ctx.beginPath();
      ctx.rect(preview.x - 0.5, preview.y - 0.13, 1, 0.13);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = color;
      ctx.lineWidth = px(0.9);
      ctx.beginPath();
      ctx.moveTo(preview.x - 0.5, preview.y + 0.08);
      ctx.lineTo(preview.x + 0.5, preview.y + 0.08);
      ctx.stroke();
    } else if (preview.tool === "healer") {
      const base = preview.y;
      if (preview.support) {
        ctx.strokeStyle = color;
        ctx.fillStyle = "rgba(255,255,255,0.42)";
        ctx.lineWidth = px(1.2);
        ctx.setLineDash([px(4), px(3)]);
        ctx.beginPath();
        ctx.rect(preview.x - HEALER_W / 2, base, HEALER_W, HEALER_H);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = px(2);
        ctx.beginPath();
        ctx.moveTo(preview.x, base + 0.72);
        ctx.lineTo(preview.x, base + 1.5);
        ctx.moveTo(preview.x - 0.42, base + 1.11);
        ctx.lineTo(preview.x + 0.42, base + 1.11);
        ctx.stroke();
      }
    } else if (preview.tool === "fireball") {
      const base = preview.y;
      if (preview.support) {
        ctx.strokeStyle = color;
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = px(1.2);
        ctx.setLineDash([px(4), px(3)]);
        ctx.beginPath();
        ctx.rect(
          preview.x - FIREBALL_TOWER_W / 2,
          base,
          FIREBALL_TOWER_W,
          FIREBALL_TOWER_H
        );
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(preview.x, base + 0.58, 0.32, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      const base = preview.y;
      if (preview.support) {
        ctx.strokeStyle = color;
        ctx.lineWidth = px(1);
        ctx.setLineDash([px(2), px(3)]);
        ctx.beginPath();
        ctx.rect(preview.x - 0.5, base, 1, 1.0);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      drawTowerGhost(preview.x, base, color);
    }
    ctx.restore();
  }

  function drawTowerGhost(x, base, color) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = color;
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = px(1.2);
    ctx.setLineDash([px(3), px(3)]);
    ctx.beginPath();
    ctx.rect(x - 0.4, base + 0.04, 0.8, 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(x - 0.27, base + 0.14, 0.54, 0.73);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, base + 1.04, 0.255, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawDemolishTarget(building) {
    ctx.save();
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = px(1.4);
    ctx.setLineDash([px(4), px(3)]);
    if (building.type === "platform") {
      ctx.strokeRect(building.x - 0.52, building.y - 0.18, 1.04, 0.25);
    } else if (building.type === "healer") {
      ctx.strokeRect(building.x - HEALER_W / 2, building.y, HEALER_W, HEALER_H);
    } else if (building.type === "fireball") {
      ctx.strokeRect(
        building.x - FIREBALL_TOWER_W / 2,
        building.y,
        FIREBALL_TOWER_W,
        FIREBALL_TOWER_H
      );
    } else {
      ctx.strokeRect(building.x - 0.48, building.y, 0.96, 1.25);
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawConfigPreview() {
    if (!game.config || !game.configPreview) return;
    const building = game.buildings.find((candidate) => candidate.id === game.config.buildingId);
    const preview = game.configPreview;
    if (!building) return;

    const view = viewBounds();
    ctx.save();

    if (preview.type === "healer") {
      ctx.strokeStyle = "rgba(11,11,11,0.22)";
      ctx.lineWidth = px(1);
      ctx.setLineDash([px(4), px(4)]);
      ctx.strokeRect(building.x - HEALER_W / 2, building.y, HEALER_W, HEALER_H);
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    const color = preview.valid ? "rgba(11,11,11,0.42)" : "rgba(220,63,49,0.55)";
    const volume = defenseVolume(building);
    ctx.strokeStyle = color;
    ctx.lineWidth = px(1);
    ctx.setLineDash([px(4), px(3)]);
    ctx.strokeRect(volume.left, volume.bottom, volume.right - volume.left, volume.top - volume.bottom);
    ctx.setLineDash([]);

    if (preview.equationFn) {
      if (preview.type === "fireball") {
        const range = analyzeFireballRange({
          ...building,
          equationFn: preview.equationFn,
        });
        if (range) {
          const baseX = building.x;
          const baseY = building.y;
          ctx.fillStyle = preview.valid
            ? "rgba(11,11,11,0.055)"
            : "rgba(220,63,49,0.07)";
          ctx.beginPath();
          ctx.moveTo(baseX + range.left, baseY);
          for (let i = 0; i <= 160; i += 1) {
            const localX = lerp(range.left, range.right, i / 160);
            ctx.lineTo(
              baseX + localX,
              baseY + fireballBoundary(preview.equationFn, localX)
            );
          }
          ctx.lineTo(baseX + range.right, baseY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = color;
          ctx.lineWidth = px(1.4);
          ctx.beginPath();
          let started = false;
          for (let i = 0; i <= 220; i += 1) {
            const localX = lerp(range.left, range.right, i / 220);
            const y = preview.equationFn(localX);
            if (!Number.isFinite(y) || y < 0) {
              started = false;
              continue;
            }
            const worldX = baseX + localX;
            const worldY = baseY + y;
            if (!started) {
              ctx.moveTo(worldX, worldY);
              started = true;
            } else {
              ctx.lineTo(worldX, worldY);
            }
          }
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = px(1.4);
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 280; i += 1) {
          const x = view.left + ((view.right - view.left) * i) / 280;
          const y = preview.equationFn(x);
          if (!Number.isFinite(y)) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawBuildOverlayScreen() {
    if (!game.build.active) return;
    const preview = getBuildPreview();
    if (!preview) return;
    if (preview.tool === "demolish") return;

    const valid = preview.valid;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!valid) {
      // A small red cross marks an invalid cell; no words.
      const screen = worldToScreen(preview.x, preview.y);
      ctx.strokeStyle = COLORS.red;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(screen.x - 4, screen.y - 4);
      ctx.lineTo(screen.x + 4, screen.y + 4);
      ctx.moveTo(screen.x + 4, screen.y - 4);
      ctx.lineTo(screen.x - 4, screen.y + 4);
      ctx.stroke();
    }
  }

  function drawReticle() {
    if (!mouse.inside) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const x = mouse.sx;
    const y = mouse.sy;
    const building = game.build.active;

    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, building ? 5 : 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, building ? 5 : 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x - 7, y);
    ctx.moveTo(x + 7, y);
    ctx.lineTo(x + 11, y);
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x, y - 7);
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x, y + 11);
    ctx.stroke();

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x - 7, y);
    ctx.moveTo(x + 7, y);
    ctx.lineTo(x + 11, y);
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x, y - 7);
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x, y + 11);
    ctx.stroke();

    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(x, y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  /* --------------------------------------------------------------------------
     Debug bridge (only with ?debug in the URL)
     -------------------------------------------------------------------------- */

  debugEnabled = new URLSearchParams(window.location.search).has("debug");
  if (debugEnabled) {
    window.__AXIS_DEBUG__ = {
      state() {
        return {
          wave: game.wave,
          points: game.points,
          hp: game.hp,
          maxHp: game.maxHp,
          player: {
            x: player.x,
            y: player.y,
            grounded: player.grounded,
            grapple: Boolean(player.grapple),
            grappleMode: player.grapple ? player.grapple.mode : null,
            aimAngle: player.aimAngle,
          },
          monsters: game.monsters.map((m) => ({
            x: m.x,
            y: m.y,
            hp: m.hp,
            shape: m.shape,
            reward: m.reward,
            boss: Boolean(m.boss),
            warnEquation: m.warnEquation || null,
            grabPhase: m.grab ? m.grab.phase : null,
            mouthTimer: m.mouthTimer || 0,
            attackState: m.attackState || null,
            attackTimer: m.attackTimer,
            beamElapsed: m.beam ? m.beam.elapsed : null,
          })),
          buildings: game.buildings.map((b) => ({
            id: b.id,
            type: b.type,
            x: b.x,
            y: b.y,
            built: b.built,
            progress: b.progress,
            supportId: b.supportId,
            configured: Boolean(b.configured),
            level: b.level || 1,
            threshold: b.threshold,
            healTimer: b.healTimer,
            equationSource: b.equationSource,
            direction: b.direction,
            pathStartX: b.pathStartX,
            pathStartY: b.pathStartY,
            impactX: b.impactX,
            grabbed: Boolean(b.bossGrabbed),
          })),
          bolts: game.bolts.length,
          pathShots: game.pathShots.length,
          fireballs: game.fireballs.length,
          fireballShots: game.fireballShots,
          burns: game.burns.map((burn) => ({ x: burn.x, life: burn.life })),
          healerShots: game.healerShots.length,
          crescentBombs: game.crescentBombs.length,
          waveActive: game.waveActive,
          waveHasSpawned: game.waveHasSpawned,
          inInterval: game.inInterval,

          portalTimer: game.portalTimer,
          portalOpenT: game.portalOpenT,
          portalAmount: game.portalAmount,
          buildMode: game.build.active,
          tool: game.build.tool,
          configOpen: Boolean(game.config),
          configQueue: game.configQueue.slice(),
          camera: camX,
          cameraY: camY,
          started: game.started,
          character: game.character,
          hasMelee: player.hasMelee,
          weapon: player.weapon,
          level: player.level,
          xp: player.xp,
          weaponDrop: game.weaponDrop ? { x: game.weaponDrop.x, y: game.weaponDrop.y } : null,
          meleeCombo: player.meleeCombo,
          meleeComboTimer: player.meleeComboTimer,
          hitStop: player.hitStop,
          meleeTypes: game.meleeEffects.map((effect) => effect.type || "slash"),
          meleeEffects: game.meleeEffects.length,
          bossBeams: game.bossBeams.length,
        };
      },
      grantPoints(amount) {
        game.points += amount;
        syncPoints(true);
      },
      setPoints(amount) {
        game.points = amount;
        syncPoints(false);
      },
      openPortalNow() {
        game.inInterval = true;
        game.portalTimer = 0.03;
      },
      setPortalTimer(seconds) {
        game.inInterval = true;
        game.portalTimer = seconds;
      },
      setPlayer(x, y) {
        player.x = clamp(x, WORLD_LEFT + player.halfW, WORLD_RIGHT - player.halfW);
        player.y = clamp(y, player.halfH, WORLD_TOP - player.halfH);
        player.vx = 0;
        player.vy = 0;
      },
      start() {
        startGame();
      },
      setCharacter(character) {
        selectedCharacter = character === "stickman" ? "stickman" : "mouse";
        player.character = selectedCharacter;
        game.character = selectedCharacter;
      },
      setWave(wave) {
        game.wave = Math.max(0, Math.floor(wave));
        syncWave(false);
      },
      nextWave() {
        triggerWave();
      },
      spawnBoss() {
        spawnBoss();
      },
      giveMelee() {
        player.hasMelee = true;
        updateWeaponHint();
      },
      setAim(angle) {
        player.aimAngle = angle;
      },
      melee() {
        player.hasMelee = true;
        player.weapon = "melee";
        player.meleeCooldown = 0;
        updateWeaponHint();
        startMeleeAttack();
      },
      clearMonsters() {
        game.monsters = [];
      },
      setHp(hp) {
        game.hp = clamp(Math.floor(hp), 0, game.maxHp);
        syncHealth();
      },
      forceGameOver() {
        game.hp = 0;
        syncHealth();
        endGame();
      },
      spawnEnemy(kind, side = 1) {
        spawnMonster(
          side >= 0 ? 1 : -1,
          kind === "triangle" ? "triangle" : kind === "crescent" ? "crescent" : "circle"
        );
      },
      spawnEnemyAt(kind, x, y) {
        spawnMonster(
          1,
          kind === "triangle" ? "triangle" : kind === "crescent" ? "crescent" : "circle"
        );
        const monster = game.monsters[game.monsters.length - 1];
        if (monster) {
          monster.x = x;
          monster.y = y;
          if (monster.flying) monster.baseY = y;
          monster.spawnT = 1;
        }
      },
      setHealerTimers(seconds) {
        for (const building of game.buildings) {
          if (building.type === "healer") building.healTimer = seconds;
        }
      },
      setCooldowns(seconds) {
        for (const building of game.buildings) {
          if (building.type === "tower" || building.type === "fireball") {
            building.cooldown = seconds;
          }
        }
      },
      damagePlayer(amount) {
        for (let i = 0; i < amount && !game.gameOver; i += 1) {
          if (player.invuln > 0) player.invuln = 0;
          damagePlayer({
            x: player.x + 0.5,
            y: player.y,
            kb: 0,
            jumpCd: 0,
          });
        }
      },
      killAllMonsters() {
        for (const monster of game.monsters) {
          if (!monster.dead) damageMonster(monster, 999, 1, 0);
        }
      },
    };
  }
})();
