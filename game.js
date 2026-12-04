(() => {
  "use strict";

  /* --------------------------------------------------------------------------
     AXIS —a minimal Cartesian defense game.
     World units are Cartesian: +x right, +y up. The view is a fixed 16 × 16
     square at the start; the camera pans only near the two portals.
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
  const restartBtn = document.getElementById("restartBtn");
  const toolButtons = Array.from(document.querySelectorAll(".build-tool"));

  /* Constants */
  const VIEW_SIZE = 16;
  const HALF_VIEW = VIEW_SIZE / 2;
  const WORLD_LEFT = -11;
  const WORLD_RIGHT = 11;
  const WORLD_TOP = 7.15;
  const START_POINTS = 500;
  const MAX_HP = 10;

  const PLAYER_HW = 0.38;
  const PLAYER_HH = 0.52;
  const MOVE_SPEED = 4.6;
  const GRAVITY = -29;
  const JUMP_SPEED = 11.6;

  const FIRE_INTERVAL = 1;
  const BOLT_SPEED = 24;
  const BOLT_LIFE = 2.2;
  const GRAPPLE_RANGE = 7.5;
  const GRAPPLE_SPEED = 38;
  const GRAPPLE_PULL_SPEED = 22;

  const PORTAL_X = 10;
  const PORTAL_PERIOD = 20;
  const PORTAL_OPEN_TIME = 2.8;
  const PORTAL_VISIBLE_WIDTH = 1.16;
  const PORTAL_HEIGHT = 2.25;

  const MONSTER_HP = 5;
  const MONSTER_R = 0.43;
  const MONSTER_REWARD = 100;
  const MONSTER_WAVE_CAP = 5;

  const COST = { tower: 400, platform: 50 };
  const BUILD_MS = { tower: 2000, platform: 1000 };
  const REFUND_RATE = 0.25;
  const TOWER_RANGE = 7.2;
  const TOWER_DAMAGE = 1;
  const TOWER_FIRE_INTERVAL = 1;

  const COLORS = {
    ink: "#0b0b0b",
    red: "#dc3f31",
    blue: "#2d5bd1",
    grid: "#efede7",
    gridMajor: "#e7e4dc",
    muted: "#aaa69c",
    faint: "#d8d4c9",
    white: "#ffffff",
  };

  /* View state */
  let W = 1;
  let H = 1;
  let DPR = 1;
  let scale = 1;
  let camX = 0;
  let camTarget = 0;

  /* Runtime state */
  let game;
  let player;
  let lastTimestamp = 0;
  let debugEnabled = false;

  const keys = new Set();
  const mouse = { sx: 0, sy: 0, inside: false };

  /* --------------------------------------------------------------------------
     Setup
     -------------------------------------------------------------------------- */

  buildHealthPips();
  bindEvents();
  resize();
  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(stage);
  } else {
    window.addEventListener("resize", resize);
  }
  resetGame();
  requestAnimationFrame(frame);

  function buildHealthPips() {
    healthPipsEl.innerHTML = "";
    for (let i = 0; i < MAX_HP; i += 1) {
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
  }

  function resetGame() {
    game = {
      wave: 0,
      points: START_POINTS,
      hp: MAX_HP,
      time: 0,
      portalTimer: PORTAL_PERIOD,
      portalOpenT: 0,
      portalAmount: 0,
      spawnClock: 0,
      spawnPlan: [],
      monsters: [],
      bolts: [],
      particles: [],
      texts: [],
      buildings: [],
      nextBuildingId: 1,
      kills: 0,
      gameOver: false,
      build: {
        active: false,
        tool: "platform",
      },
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
      fireTimer: 0.35,
      recoil: 0,
      muzzle: 0,
      aimAngle: -0.15,
      facing: 1,
      grapple: null,
      grappleCd: 0,
      bob: 0,
    };

    camX = 0;
    camTarget = 0;
    keys.clear();
    gameOverEl.hidden = true;
    document.body.classList.remove("is-building");
    buildBar.hidden = true;
    controlHint.hidden = false;

    selectTool("platform", false);
    syncHealth();
    syncPoints(false);
    syncWave(false);
    syncBuildAffordability();
    updateClock(true);
  }

  function bindEvents() {
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", () => keys.clear());
    document.addEventListener("contextmenu", (event) => event.preventDefault());

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerenter", onPointerMove);
    canvas.addEventListener("pointerleave", () => {
      mouse.inside = false;
    });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", () => {
      /* reserved */
    });

    restartBtn.addEventListener("click", () => {
      resetGame();
      restartBtn.blur();
    });

    for (const button of toolButtons) {
      button.addEventListener("click", () => {
        if (!game.build.active) return;
        selectTool(button.dataset.tool, true);
        button.blur();
      });
    }
  }

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.sx = event.clientX - rect.left;
    mouse.sy = event.clientY - rect.top;
    mouse.inside = true;
  }

  function onPointerDown(event) {
    if (!game) return;
    const rect = canvas.getBoundingClientRect();
    mouse.sx = event.clientX - rect.left;
    mouse.sy = event.clientY - rect.top;
    mouse.inside = true;

    if (event.button === 2) {
      event.preventDefault();
      toggleBuildMode();
      return;
    }

    if (event.button === 0 && game.build.active && !game.gameOver) {
      const point = mouseWorld();
      applyBuildAction(point.x, point.y);
    }
  }

  function onKeyDown(event) {
    if (!game) return;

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
        selectTool("demolish", true);
      } else if (event.code === "KeyE" || event.code === "Space") {
        event.preventDefault();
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
      toggleGrapple();
    }

    if (event.code === "Space" && !event.repeat) {
      if (player.grounded || player.onPlatform) {
        player.vy = JUMP_SPEED;
        player.grounded = false;
        player.onPlatform = null;
        player.dropTimer = 0;
      }
    }

    if (event.code === "KeyS" && !event.repeat && player.onPlatform && !player.grapple) {
      player.dropTimer = 0.34;
      player.onPlatform = null;
      player.grounded = false;
      player.y -= 0.035;
      player.vy = -0.6;
    }
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function toggleBuildMode() {
    if (game.gameOver) return;
    if (game.build.active) exitBuildMode();
    else enterBuildMode();
  }

  function enterBuildMode() {
    if (!game) return;
    game.build.active = true;
    keys.clear();
    document.body.classList.add("is-building");
    buildBar.hidden = false;
    controlHint.hidden = true;
    selectTool(game.build.tool, false);
  }

  function exitBuildMode() {
    game.build.active = false;
    document.body.classList.remove("is-building");
    buildBar.hidden = true;
    controlHint.hidden = false;
  }

  function selectTool(tool, withSound) {
    if (!["tower", "platform", "demolish"].includes(tool)) return;
    game.build.tool = tool;
    for (const button of toolButtons) {
      button.classList.toggle("is-active", button.dataset.tool === tool);
    }
    syncBuildAffordability();
  }

  /* --------------------------------------------------------------------------
     HUD
     -------------------------------------------------------------------------- */

  function syncPoints(animate) {
    const value = Math.max(0, Math.floor(game.points));
    if (pointsValueEl.textContent !== String(value)) {
      pointsValueEl.textContent = String(value);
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

  function syncHealth() {
    const pips = healthPipsEl.children;
    for (let i = 0; i < pips.length; i += 1) {
      pips[i].classList.toggle("is-lost", i >= game.hp);
    }
    healthPipsEl.setAttribute("aria-label", `生命值${Math.max(0, game.hp)} / ${MAX_HP}`);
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
    const remaining = Math.max(0, Math.ceil(game.portalTimer));
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    const text = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    if (force || waveClockEl.textContent !== text) {
      waveClockEl.textContent = text;
    }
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
    if (!game.gameOver) {
      updateConstruction(performance.now());
    }

    if (!game.build.active && !game.gameOver) {
      simulate(dt);
      updateCamera(dt);
    } else {
      // Building continues on wall-clock time while the simulation is frozen.
      // Let construction sparks and small feedback finish animating.
      updateEffects(dt);
    }

    updateClock(false);
  }

  function updateCamera(dt) {
    camTarget = clamp(player.x, -3.45, 3.45);
    camX += (camTarget - camX) * (1 - Math.exp(-9 * dt));
  }

  function simulate(dt) {
    game.time += dt;

    // Portal cycle
    game.portalTimer -= dt;
    if (game.portalTimer <= 0) {
      triggerWave();
    }

    if (game.portalOpenT > 0) {
      game.portalOpenT = Math.max(0, game.portalOpenT - dt);
      game.spawnClock += dt;
      while (game.spawnPlan.length && game.spawnPlan[0].at <= game.spawnClock) {
        const plan = game.spawnPlan.shift();
        spawnMonster(plan.side);
      }
    }

    const portalTarget = game.portalOpenT > 0 ? 1 : 0;
    game.portalAmount += (portalTarget - game.portalAmount) * (1 - Math.exp(-13 * dt));

    updatePlayer(dt);
    updateMonsters(dt);
    updateTowers(dt);
    updateBolts(dt);
    updateEffects(dt);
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

  function mouseWorld() {
    return {
      x: (mouse.sx - W / 2) / scale + camX,
      y: (H / 2 - mouse.sy) / scale,
    };
  }

  function worldToScreen(x, y) {
    return {
      x: W / 2 + (x - camX) * scale,
      y: H / 2 - y * scale,
    };
  }

  function aimDirection() {
    if (!mouse.inside) {
      return { x: player.facing, y: 0 };
    }
    const target = mouseWorld();
    const dx = target.x - player.x;
    const dy = target.y - (player.y + 0.08);
    const len = Math.hypot(dx, dy);
    if (len < 0.15) {
      return { x: player.facing, y: 0 };
    }
    return { x: dx / len, y: dy / len };
  }

  /* --------------------------------------------------------------------------
     Player
     -------------------------------------------------------------------------- */

  function updatePlayer(dt) {
    const p = player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.dropTimer = Math.max(0, p.dropTimer - dt);
    p.grappleCd = Math.max(0, p.grappleCd - dt);
    p.recoil = Math.max(0, p.recoil - dt * 9);
    p.muzzle = Math.max(0, p.muzzle - dt);

    updateAim();

    p.fireTimer -= dt;
    if (p.fireTimer <= 0) {
      firePlayerBolt();
      p.fireTimer += FIRE_INTERVAL;
      if (p.fireTimer <= 0) p.fireTimer = FIRE_INTERVAL;
    }

    if (p.grapple) {
      updateGrapple(dt);
      return;
    }

    const left = keys.has("KeyA") || keys.has("ArrowLeft");
    const right = keys.has("KeyD") || keys.has("ArrowRight");
    const move = (right ? 1 : 0) - (left ? 1 : 0);
    if (move !== 0) p.facing = move;

    p.vx = move * MOVE_SPEED;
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

    // One-way platforms. Skip them briefly after pressing S.
    if (p.vy <= 0 && p.dropTimer <= 0) {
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
    if (game.gameOver || game.build.active) return;
    const direction = aimDirection();
    const originX = player.x + direction.x * 0.62;
    const originY = player.y + 0.06 + direction.y * 0.62;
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
    if (game.gameOver || game.build.active) return;
    if (player.grapple) {
      player.grapple = null;
      player.grappleCd = 0.16;
      return;
    }
    if (player.grappleCd > 0) return;

    const direction = aimDirection();
    player.grapple = {
      mode: "fly",
      dirX: direction.x,
      dirY: direction.y,
      tipX: player.x + direction.x * 0.45,
      tipY: player.y + 0.08 + direction.y * 0.45,
      distance: 0.45,
      maxDistance: GRAPPLE_RANGE,
      anchor: null,
      target: null,
      kind: null,
      platform: null,
    };
    player.aimAngle = Math.atan2(direction.y, direction.x);
  }

  function updateGrapple(dt) {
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
      const dy = player.y + 0.08 - grapple.tipY;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.45) {
        player.grapple = null;
        player.grappleCd = 0.12;
        return;
      }
      const step = Math.min(GRAPPLE_SPEED * 1.7 * dt, distance);
      grapple.tipX += (dx / distance) * step;
      grapple.tipY += (dy / distance) * step;
      return;
    }

    if (grapple.mode === "pull") {
      const dx = grapple.target.x - player.x;
      const dy = grapple.target.y - player.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.32) {
        player.x = grapple.target.x;
        player.y = grapple.target.y;
        player.vx = 0;
        player.vy = 0;
        player.kbx = 0;
        player.kby = 0;
        player.grounded = grapple.kind === "platform" || grapple.kind === "floor";
        player.onPlatform = grapple.kind === "platform" ? grapple.platform : null;
        player.grapple = null;
        player.grappleCd = 0.1;
        return;
      }

      const step = Math.min(GRAPPLE_PULL_SPEED * dt, distance);
      player.x += (dx / distance) * step;
      player.y += (dy / distance) * step;
      player.x = clamp(player.x, WORLD_LEFT + player.halfW, WORLD_RIGHT - player.halfW);
      player.y = clamp(player.y, player.halfH, WORLD_TOP - player.halfH);
      player.vx = 0;
      player.vy = 0;
    }
  }

  function findGrappleHit(x1, y1, x2, y2) {
    let best = null;
    const consider = (t, x, y, kind, platform) => {
      if (t < 0.015 || t > 1) return;
      const dx = x - player.x;
      const dy = y - player.y;
      if (Math.hypot(dx, dy) < 0.55) return;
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
    player.vx = 0;
    player.vy = 0;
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

  function triggerWave() {
    game.wave += 1;
    const count = Math.min(game.wave + 1, MONSTER_WAVE_CAP);
    const startSide = game.wave % 2 === 0 ? 1 : -1;
    game.spawnPlan = [];
    for (let i = 0; i < count; i += 1) {
      game.spawnPlan.push({
        at: 0.28 + i * 0.27,
        side: i % 2 === 0 ? startSide : -startSide,
      });
    }
    game.spawnClock = 0;
    game.portalOpenT = PORTAL_OPEN_TIME;
    game.portalTimer = PORTAL_PERIOD;
    syncWave(true);
    updateClock(true);
  }

  function spawnMonster(side) {
    const x = side * (PORTAL_X - PORTAL_VISIBLE_WIDTH / 2 - MONSTER_R + 0.15);
    game.monsters.push({
      x,
      y: 1.2,
      vx: 0,
      vy: -0.3,
      kb: 0,
      r: MONSTER_R,
      hp: MONSTER_HP,
      maxHp: MONSTER_HP,
      grounded: false,
      jumpCd: 0.8 + Math.random() * 0.8,
      flash: 0,
      age: 0,
      spawnT: 0,
      dead: false,
    });
  }

  function updateMonsters(dt) {
    const p = player;

    for (const monster of game.monsters) {
      if (monster.dead) continue;
      monster.age += dt;
      monster.spawnT = Math.min(1, monster.spawnT + dt * 4.4);
      monster.flash = Math.max(0, monster.flash - dt * 6.5);
      monster.jumpCd -= dt;

      const dx = p.x - monster.x;
      const speed = 0.9 + Math.min(0.95, game.wave * 0.055);
      const targetVx = Math.abs(dx) > 0.16 ? Math.sign(dx) * speed : 0;
      monster.kb *= Math.exp(-6 * dt);
      monster.vx = targetVx + monster.kb;

      if (monster.grounded && p.y > monster.y + 1.1 && Math.abs(dx) < 4.6 && monster.jumpCd <= 0) {
        monster.vy = 10.7;
        monster.grounded = false;
        monster.jumpCd = 1.25 + Math.random() * 0.9;
      }

      monster.vy += GRAVITY * dt;
      const prevFeet = monster.y - monster.r;
      monster.x += monster.vx * dt;
      monster.y += monster.vy * dt;
      monster.x = clamp(monster.x, WORLD_LEFT + monster.r, WORLD_RIGHT - monster.r);
      monster.grounded = false;

      if (monster.vy <= 0) {
        for (const building of game.buildings) {
          if (!building.built || building.type !== "platform") continue;
          if (Math.abs(monster.x - building.x) > 0.52 + monster.r * 0.42) continue;
          const top = building.y;
          if (prevFeet >= top - 0.035 && monster.y - monster.r <= top && monster.y > top) {
            monster.y = top + monster.r;
            monster.vy = 0;
            monster.grounded = true;
            break;
          }
        }
      }

      if (monster.y < monster.r) {
        monster.y = monster.r;
        monster.vy = 0;
        monster.grounded = true;
      }

      if (monster.y > WORLD_TOP) {
        monster.y = WORLD_TOP;
        monster.vy = Math.min(0, monster.vy);
      }

      // Contact damage
      const closestX = clamp(monster.x, p.x - p.halfW, p.x + p.halfW);
      const closestY = clamp(monster.y, p.y - p.halfH, p.y + p.halfH);
      const distance = Math.hypot(monster.x - closestX, monster.y - closestY);
      if (distance < monster.r && p.invuln <= 0 && !game.gameOver) {
        damagePlayer(monster);
      }
    }

    // Keep circles from collapsing into a single point.
    for (let i = 0; i < game.monsters.length; i += 1) {
      const a = game.monsters[i];
      if (a.dead) continue;
      for (let j = i + 1; j < game.monsters.length; j += 1) {
        const b = game.monsters[j];
        if (b.dead) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r - 0.03;
        if (Math.abs(dx) < minDist && Math.abs(dy) < minDist) {
          const push = (minDist - Math.abs(dx)) * 0.5;
          const dir = dx === 0 ? 1 : Math.sign(dx);
          a.x -= dir * push;
          b.x += dir * push;
        }
      }
    }

    game.monsters = game.monsters.filter((monster) => !monster.dead);
  }

  function damagePlayer(monster) {
    game.hp -= 1;
    player.invuln = 1.3;
    player.vy = Math.max(player.vy, 3.8);
    player.kbx = Math.sign(player.x - monster.x || 1) * 3.2;
    monster.kb = -Math.sign(monster.x - player.x || 1) * 3.8;
    monster.jumpCd = Math.max(monster.jumpCd, 0.6);
    syncHealth();
    spawnPlayerHitParticles(player.x, player.y);
    if (game.hp <= 0) {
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
    keys.clear();
    player.grapple = null;
    finalWaveEl.textContent = `WAVE ${String(game.wave).padStart(2, "0")}`;
    finalPointsEl.textContent = String(Math.max(0, Math.floor(game.points)));
    gameOverEl.hidden = false;
  }

  /* --------------------------------------------------------------------------
     Towers and bolts
     -------------------------------------------------------------------------- */

  function updateConstruction(now) {
    let changed = false;
    for (const building of game.buildings) {
      if (building.built) continue;
      const progress = clamp((now - building.startedAt) / BUILD_MS[building.type], 0, 1);
      building.progress = progress;
      if (progress >= 1) {
        building.built = true;
        building.progress = 1;
        changed = true;
        spawnBuildCompleteParticles(building);
      }
    }
    if (changed) {
      syncBuildAffordability();
    }
  }

  function updateTowers(dt) {
    for (const building of game.buildings) {
      if (building.type !== "tower" || !building.built) continue;
      building.recoil = Math.max(0, (building.recoil || 0) - dt * 8);
      building.cooldown = (building.cooldown || 0) - dt;

      let target = null;
      let targetDistance = Infinity;
      const turretY = building.y + 1.04;
      for (const monster of game.monsters) {
        if (monster.dead) continue;
        const distance = Math.hypot(monster.x - building.x, monster.y - turretY);
        if (distance < targetDistance && distance <= TOWER_RANGE) {
          target = monster;
          targetDistance = distance;
        }
      }

      if (target) {
        building.angle = Math.atan2(target.y - turretY, target.x - building.x);
        if (building.cooldown <= 0) {
          fireTowerBolt(building, target);
          building.cooldown = TOWER_FIRE_INTERVAL;
          building.recoil = 1;
        }
      } else {
        building.angle = -0.12;
      }
    }
  }

  function fireTowerBolt(building, target) {
    const originY = building.y + 1.04;
    const angle = Math.atan2(target.y - originY, target.x - building.x);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    game.bolts.push({
      x: building.x + dx * 0.4,
      y: originY + dy * 0.4,
      vx: dx * BOLT_SPEED,
      vy: dy * BOLT_SPEED,
      life: BOLT_LIFE,
      damage: TOWER_DAMAGE,
      source: "tower",
    });
    spawnMuzzleParticles(building.x + dx * 0.45, originY + dy * 0.45, { x: dx, y: dy }, true);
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
        const t = segmentCircleT(oldX, oldY, newX, newY, monster.x, monster.y, monster.r + 0.02);
        if (t !== null && t < hitT) {
          hitT = t;
          hitMonster = monster;
        }
      }

      if (hitMonster) {
        bolt.x = oldX + (newX - oldX) * hitT;
        bolt.y = oldY + (newY - oldY) * hitT;
        damageMonster(hitMonster, bolt.damage, bolt.vx, bolt.vy);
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

  function damageMonster(monster, damage, vx, vy) {
    if (monster.dead) return;
    monster.hp -= damage;
    monster.flash = 1;
    const speed = Math.hypot(vx, vy) || 1;
    monster.kb += (vx / speed) * 1.8;
    spawnMonsterHitParticles(monster.x, monster.y);

    if (monster.hp <= 0) {
      monster.dead = true;
      game.kills += 1;
      game.points += MONSTER_REWARD;
      syncPoints(true);
      spawnMonsterDeathParticles(monster.x, monster.y);
      game.texts.push({
        x: monster.x,
        y: monster.y + 0.2,
        text: `+${MONSTER_REWARD}`,
        life: 0.85,
        maxLife: 0.85,
      });
    }
  }

  /* --------------------------------------------------------------------------
     Build mode
     -------------------------------------------------------------------------- */

  function findSupport(x, cursorY) {
    let best = null;
    for (const building of game.buildings) {
      if (!building.built || building.type !== "platform") continue;
      if (Math.abs(building.x - x) > 0.06) continue;
      if (building.y < cursorY - 1.32 || building.y > cursorY + 0.36) continue;
      if (!best || building.y > best.y) {
        best = { kind: "platform", y: building.y, platform: building };
      }
    }

    if (!best && cursorY <= 1.35) {
      best = { kind: "ground", y: 0, platform: null };
    }
    return best;
  }

  function validateTower(x, support) {
    if (!support) return { ok: false, reason: "support" };
    if (game.points < COST.tower) return { ok: false, reason: "points" };
    if (x < WORLD_LEFT + 0.5 || x > WORLD_RIGHT - 0.5) return { ok: false, reason: "bounds" };
    if (support.y + 1.3 > WORLD_TOP + 0.4) return { ok: false, reason: "height" };
    if (Math.abs(Math.abs(x) - PORTAL_X) < 0.92 && support.y < 2.3) {
      return { ok: false, reason: "portal" };
    }

    for (const building of game.buildings) {
      if (building.type === "platform") {
        if (Math.abs(building.x - x) < 0.06 && building.y > support.y + 0.06 && building.y < support.y + 1.36) {
          return { ok: false, reason: "overhead" };
        }
        continue;
      }
      if (Math.abs(building.x - x) < 0.8 && Math.abs(building.y - support.y) < 0.45) {
        return { ok: false, reason: "occupied" };
      }
    }
    return { ok: true, reason: "" };
  }

  function validatePlatform(x, y) {
    if (game.points < COST.platform) return { ok: false, reason: "points" };
    if (y < 0.8) return { ok: false, reason: "ground" };
    if (y > WORLD_TOP - 0.2) return { ok: false, reason: "height" };
    if (x < WORLD_LEFT + 0.5 || x > WORLD_RIGHT - 0.5) return { ok: false, reason: "bounds" };
    if (Math.abs(Math.abs(x) - PORTAL_X) < 0.98 && y < 2.5) {
      return { ok: false, reason: "portal" };
    }

    for (const building of game.buildings) {
      if (building.type === "platform") {
        if (Math.abs(building.x - x) < 0.98 && Math.abs(building.y - y) < 0.24) {
          return { ok: false, reason: "occupied" };
        }
      } else if (
        Math.abs(building.x - x) < 0.78 &&
        y + 0.14 > building.y - 0.05 &&
        y < building.y + 1.32
      ) {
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

  function getBuildPreview() {
    if (!game.build.active || !mouse.inside || game.gameOver) return null;
    const point = mouseWorld();
    const tool = game.build.tool;

    if (tool === "demolish") {
      const target = findBuildingAt(point.x, point.y);
      return {
        tool,
        target,
        valid: Boolean(target),
        x: point.x,
        y: point.y,
      };
    }

    if (tool === "platform") {
      const x = tileCenter(point.x);
      const y = Math.round(point.y * 2) / 2;
      const check = validatePlatform(x, y);
      return { tool, x, y, valid: check.ok, reason: check.reason };
    }

    const x = tileCenter(point.x);
    const support = findSupport(x, point.y);
    const check = validateTower(x, support);
    return {
      tool,
      x,
      y: support ? support.y : Math.round(point.y * 2) / 2,
      support,
      valid: check.ok,
      reason: check.reason,
    };
  }

  function applyBuildAction(wx, wy) {
    if (!game.build.active || game.gameOver) return;
    const tool = game.build.tool;

    if (tool === "demolish") {
      demolishAt(wx, wy);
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
    const support = findSupport(x, wy);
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
      cooldown: 0.25,
      angle: -0.12,
      recoil: 0,
    });
    spawnBuildStartParticles(x, support.y);
  }

  function spendPoints(amount) {
    game.points = Math.max(0, game.points - amount);
    syncPoints(true);
    syncBuildAffordability();
  }

  function findBuildingAt(x, y) {
    for (let i = game.buildings.length - 1; i >= 0; i -= 1) {
      const building = game.buildings[i];
      if (building.type === "platform") {
        if (Math.abs(x - building.x) <= 0.53 && y >= building.y - 0.2 && y <= building.y + 0.15) {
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
        if (building.type === "tower" && building.supportId === target.id) {
          removed.push(building);
        }
      }
    }

    const removedIds = new Set(removed.map((building) => building.id));
    let refund = 0;
    for (const building of removed) {
      refund += Math.floor(building.cost * REFUND_RATE);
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
        text: `+${refund}`,
        life: 0.9,
        maxLife: 0.9,
      });
    }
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

    ctx.save();
    ctx.transform(scale, 0, 0, -scale, W / 2 - camX * scale, H / 2);
    drawGrid();
    drawAxes();
    ctx.restore();

    drawCoordinateLabels();

    ctx.save();
    ctx.transform(scale, 0, 0, -scale, W / 2 - camX * scale, H / 2);
    drawPortals();
    drawPlatforms();
    drawTowers();
    drawMonsters();
    drawBolts();
    drawGrapple();
    drawPlayer();
    drawParticles();
    drawBuildOverlayWorld();
    ctx.restore();

    drawFloatingTexts();
    drawBuildOverlayScreen();
    drawReticle();
  }

  function drawGrid() {
    const left = camX - HALF_VIEW;
    const right = camX + HALF_VIEW;
    const startX = Math.floor(left);
    const endX = Math.ceil(right);

    for (let x = startX; x <= endX; x += 1) {
      if (x === 0) continue;
      const major = x % 4 === 0;
      ctx.strokeStyle = major ? COLORS.gridMajor : COLORS.grid;
      ctx.lineWidth = px(major ? 1 : 0.8);
      ctx.beginPath();
      ctx.moveTo(x, -HALF_VIEW);
      ctx.lineTo(x, HALF_VIEW);
      ctx.stroke();
    }

    for (let y = -HALF_VIEW; y <= HALF_VIEW; y += 1) {
      if (y === 0) continue;
      const major = y % 4 === 0;
      ctx.strokeStyle = major ? COLORS.gridMajor : COLORS.grid;
      ctx.lineWidth = px(major ? 1 : 0.8);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }
  }

  function drawAxes() {
    // Red x-axis
    ctx.strokeStyle = COLORS.red;
    ctx.lineWidth = px(2.15);
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(camX - HALF_VIEW, 0);
    ctx.lineTo(camX + HALF_VIEW, 0);
    ctx.stroke();

    // Blue y-axis
    ctx.strokeStyle = COLORS.blue;
    ctx.beginPath();
    ctx.moveTo(0, -HALF_VIEW);
    ctx.lineTo(0, HALF_VIEW);
    ctx.stroke();

    ctx.fillStyle = COLORS.red;
    const arrowX = camX + HALF_VIEW - 0.18;
    ctx.beginPath();
    ctx.moveTo(arrowX + 0.18, 0);
    ctx.lineTo(arrowX - 0.12, 0.16);
    ctx.lineTo(arrowX - 0.12, -0.16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = COLORS.blue;
    const arrowY = HALF_VIEW - 0.18;
    ctx.beginPath();
    ctx.moveTo(0, arrowY + 0.18);
    ctx.lineTo(-0.16, arrowY - 0.12);
    ctx.lineTo(0.16, arrowY - 0.12);
    ctx.closePath();
    ctx.fill();

    // Small ticks
    ctx.strokeStyle = "rgba(11,11,11,0.16)";
    ctx.lineWidth = px(1);
    for (let x = Math.floor(camX - HALF_VIEW); x <= Math.ceil(camX + HALF_VIEW); x += 1) {
      if (x === 0) continue;
      const size = x % 2 === 0 ? 0.1 : 0.055;
      ctx.beginPath();
      ctx.moveTo(x, -size);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let y = -HALF_VIEW; y <= HALF_VIEW; y += 1) {
      if (y === 0) continue;
      const size = y % 2 === 0 ? 0.1 : 0.055;
      ctx.beginPath();
      ctx.moveTo(-size, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  function drawCoordinateLabels() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = "#b8b4aa";
    ctx.font = "8px " + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    const start = Math.ceil((camX - HALF_VIEW) / 2) * 2;
    const end = camX + HALF_VIEW;
    for (let x = start; x <= end; x += 2) {
      if (x === 0) continue;
      const screen = worldToScreen(x, 0);
      if (screen.x < 18 || screen.x > W - 18) continue;
      ctx.fillText(String(x), screen.x, screen.y + 10);
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const axisX = worldToScreen(0, 0).x;
    for (let y = -HALF_VIEW + 2; y <= HALF_VIEW - 2; y += 2) {
      if (y === 0) continue;
      const screen = worldToScreen(0, y);
      if (screen.y < 26 || screen.y > H - 20) continue;
      ctx.fillText(String(y), axisX - 9, screen.y);
    }

    // Axis letters
    ctx.font = 'italic 13px "Times New Roman", serif';
    ctx.fillStyle = COLORS.red;
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("x", W - 10, H / 2 - 8);

    ctx.fillStyle = COLORS.blue;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("y", axisX + 9, 14);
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

  function drawCrossbowMechanism(x, y, angle, size, recoil) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const back = recoil * 0.06;
    ctx.strokeStyle = COLORS.ink;
    ctx.fillStyle = COLORS.ink;
    ctx.lineWidth = px(1.3);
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
    ctx.lineWidth = px(0.8);
    ctx.beginPath();
    ctx.moveTo(size * 0.53 + back, 0.19);
    ctx.lineTo(size * 0.3 + back, 0);
    ctx.lineTo(size * 0.53 + back, -0.19);
    ctx.stroke();

    // Bolt
    ctx.lineWidth = px(1);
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

  function drawMonsters() {
    for (const monster of game.monsters) {
      if (monster.dead) continue;
      const scaleIn = smoothstep(clamp(monster.spawnT, 0, 1));
      const r = monster.r * (0.42 + 0.58 * scaleIn);
      ctx.save();
      ctx.translate(monster.x, monster.y);
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Five white pips are the HP.
      if (scaleIn > 0.6) {
        ctx.fillStyle = "#fff";
        const pipR = px(1.65);
        for (let i = 0; i < monster.hp; i += 1) {
          const offset = (i - (monster.hp - 1) / 2) * 0.105;
          ctx.beginPath();
          ctx.arc(offset, 0.015, pipR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (monster.flash > 0.02) {
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * monster.flash})`;
        ctx.lineWidth = px(1.5);
        ctx.beginPath();
        ctx.arc(0, 0, r + 0.075, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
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

  function drawGrapple() {
    const grapple = player.grapple;
    if (!grapple) return;
    const endX = grapple.tipX;
    const endY = grapple.tipY;
    const startX = player.x;
    const startY = player.y + 0.08;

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

  function drawPlayer() {
    const p = player;
    const bob = p.grounded ? Math.sin(p.bob) * 0.012 : 0;
    const blink = p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0;

    ctx.save();
    ctx.globalAlpha = blink ? 0.42 : 1;
    ctx.translate(p.x, p.y + bob);

    // A white cursor icon with a black outline — the character itself.
    ctx.fillStyle = COLORS.white;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = px(2.15);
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

    drawCrossbowMechanism(0.02, 0, p.aimAngle, 1.18, p.recoil);

    if (p.muzzle > 0) {
      ctx.save();
      ctx.rotate(p.aimAngle);
      ctx.strokeStyle = `rgba(11,11,11,${p.muzzle / 0.075})`;
      ctx.lineWidth = px(1.4);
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

  function drawParticles() {
    for (const particle of game.particles) {
      const alpha = clamp(particle.life / (particle.maxLife || 1), 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = COLORS.ink;
      ctx.translate(particle.x, particle.y);
      if (particle.type === "square") {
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
      ctx.fillStyle = `rgba(11,11,11,${alpha})`;
      ctx.fillText(text.text, screen.x, screen.y);
    }
  }

  function drawBuildOverlayWorld() {
    if (!game.build.active) return;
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

        if (valid) {
          ctx.globalAlpha = 0.14;
          ctx.strokeStyle = color;
          ctx.setLineDash([px(2), px(4)]);
          ctx.beginPath();
          ctx.arc(preview.x, base + 1.04, TOWER_RANGE, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 0.88;
        }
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
    } else {
      ctx.strokeRect(building.x - 0.48, building.y, 0.96, 1.25);
    }
    ctx.setLineDash([]);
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
          player: { x: player.x, y: player.y, grounded: player.grounded, grapple: Boolean(player.grapple) },
          monsters: game.monsters.map((m) => ({ x: m.x, y: m.y, hp: m.hp })),
          buildings: game.buildings.map((b) => ({
            type: b.type,
            x: b.x,
            y: b.y,
            built: b.built,
            progress: b.progress,
            supportId: b.supportId,
          })),
          bolts: game.bolts.length,
          portalTimer: game.portalTimer,
          portalOpenT: game.portalOpenT,
          portalAmount: game.portalAmount,
          buildMode: game.build.active,
          tool: game.build.tool,
          camera: camX,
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
        game.portalTimer = 0.03;
      },
      setPortalTimer(seconds) {
        game.portalTimer = seconds;
      },
      setPlayer(x, y) {
        player.x = clamp(x, WORLD_LEFT + player.halfW, WORLD_RIGHT - player.halfW);
        player.y = clamp(y, player.halfH, WORLD_TOP - player.halfH);
        player.vx = 0;
        player.vy = 0;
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
