(() => {
  "use strict";

  const canvas = document.querySelector("#game-canvas");
  const ctx = canvas.getContext("2d");
  const controls = {
    anchor: document.querySelector("#anchor-button"),
    step: document.querySelector("#step-button"),
    auto: document.querySelector("#auto-button"),
    reset: document.querySelector("#reset-button"),
    rate: document.querySelector("#learning-rate")
  };
  const output = {
    x: document.querySelector("#x-value"),
    loss: document.querySelector("#loss-value"),
    gradient: document.querySelector("#gradient-value"),
    steps: document.querySelector("#steps-value"),
    rate: document.querySelector("#learning-rate-value"),
    status: document.querySelector("#status"),
    instruction: document.querySelector("#instruction")
  };

  const domain = { min: -2, max: 2 };
  const optimum = 0.65;
  let state;
  let autoTimer = null;

  const loss = x => (x - optimum) ** 2;
  const gradient = x => 2 * (x - optimum);
  const signed = value => `${value < 0 ? "−" : ""}${Math.abs(value).toFixed(2)}`;

  function reset() {
    stopAuto();
    state = { x: -1.5, steps: 0, anchorDown: false, won: false };
    controls.anchor.disabled = false;
    controls.step.disabled = true;
    controls.auto.disabled = true;
    controls.anchor.textContent = "Drop anchor";
    output.status.textContent = "Ready";
    output.instruction.textContent = "First, drop the anchor to measure the loss and gradient.";
    update();
  }

  function dropAnchor() {
    state.anchorDown = true;
    controls.anchor.disabled = true;
    controls.step.disabled = false;
    controls.auto.disabled = false;
    controls.anchor.textContent = "Anchor down";
    output.status.textContent = "Gradient measured";
    output.instruction.textContent = gradient(state.x) < 0
      ? "The gradient is negative, so subtracting it moves the boat right."
      : "The gradient is positive, so subtracting it moves the boat left.";
    update();
  }

  function takeStep() {
    if (state.won) return;
    const rate = Number(controls.rate.value);
    const previousX = state.x;
    const previousGradient = gradient(previousX);
    state.x -= rate * previousGradient;
    state.x = Math.max(domain.min - .35, Math.min(domain.max + .35, state.x));
    state.steps += 1;
    state.anchorDown = true;

    if (Math.abs(state.x - optimum) < 0.025) {
      state.won = true;
      stopAuto();
      controls.step.disabled = true;
      controls.auto.disabled = true;
      output.status.textContent = "Minimum reached!";
      output.instruction.textContent = `You converged in ${state.steps} ${state.steps === 1 ? "step" : "steps"}. Try another learning rate.`;
    } else if (state.x < domain.min || state.x > domain.max) {
      output.status.textContent = "Overshot the map";
      output.instruction.textContent = "That learning rate is unstable here. Reset and try a smaller one.";
      stopAuto();
    } else {
      output.status.textContent = loss(state.x) < .12 ? "Almost there" : "Sailing downhill";
      output.instruction.textContent = `x ← ${signed(previousX)} − ${rate.toFixed(2)} × (${signed(previousGradient)})`;
    }
    update();
  }

  function toggleAuto() {
    if (autoTimer) { stopAuto(); return; }
    controls.auto.textContent = "Pause";
    autoTimer = window.setInterval(takeStep, 650);
    takeStep();
  }

  function stopAuto() {
    if (autoTimer) window.clearInterval(autoTimer);
    autoTimer = null;
    if (controls.auto) controls.auto.textContent = "Auto sail";
  }

  function update() {
    output.x.textContent = signed(state.x);
    output.loss.textContent = loss(state.x).toFixed(2);
    output.gradient.textContent = signed(gradient(state.x));
    output.steps.textContent = state.steps;
    output.rate.textContent = Number(controls.rate.value).toFixed(2);
    draw();
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width);
    const h = Math.max(260, rect.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const surface = h * .28;
    const pad = w * .07;
    const mapX = x => pad + ((x - domain.min) / (domain.max - domain.min)) * (w - pad * 2);
    const seabedY = x => surface + h * .18 + (1 - Math.min(loss(x), 7) / 7) * h * .43;

    const sky = ctx.createLinearGradient(0, 0, 0, surface);
    sky.addColorStop(0, "#fff4cf"); sky.addColorStop(1, "#d8f7ff");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, surface);
    const water = ctx.createLinearGradient(0, surface, 0, h);
    water.addColorStop(0, "#6ed2e8"); water.addColorStop(1, "#196e9f");
    ctx.fillStyle = water; ctx.fillRect(0, surface, w, h - surface);

    ctx.strokeStyle = "rgba(255,255,255,.62)"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = surface + Math.sin(x / 24) * 3;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, seabedY(domain.min));
    for (let px = 0; px <= w; px += 3) {
      const modelX = domain.min + ((px - pad) / (w - pad * 2)) * (domain.max - domain.min);
      ctx.lineTo(px, seabedY(modelX));
    }
    ctx.lineTo(w, h); ctx.closePath();
    const sand = ctx.createLinearGradient(0, h * .55, 0, h);
    sand.addColorStop(0, "#f1b66f"); sand.addColorStop(1, "#c87769");
    ctx.fillStyle = sand; ctx.fill();
    ctx.strokeStyle = "rgba(83,42,93,.55)"; ctx.lineWidth = 3; ctx.stroke();

    const targetX = mapX(optimum);
    ctx.fillStyle = "rgba(255,255,255,.9)";
    roundRect(targetX - 50, seabedY(optimum) - 38, 100, 26, 13); ctx.fill();
    ctx.fillStyle = "#49318e"; ctx.font = "700 12px system-ui"; ctx.textAlign = "center";
    ctx.fillText("minimum loss", targetX, seabedY(optimum) - 21);

    const boatX = mapX(state.x);
    if (state.anchorDown) drawAnchor(boatX, surface + 17, seabedY(state.x) - 5);
    drawBoat(boatX, surface - 5);

    if (state.anchorDown && !state.won) {
      const g = gradient(state.x);
      const direction = g > 0 ? -1 : 1;
      const arrowLength = Math.min(72, 25 + Math.abs(g) * 9);
      drawArrow(boatX, surface - 68, boatX + direction * arrowLength, surface - 68);
      ctx.fillStyle = "#49318e"; ctx.font = "700 12px system-ui";
      ctx.fillText("downhill step", boatX + direction * arrowLength / 2, surface - 82);
    }
  }

  function drawBoat(x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#49318e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(38, 0); ctx.lineTo(25, 20); ctx.lineTo(-27, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f28bb6"; ctx.beginPath(); ctx.moveTo(-3, -49); ctx.lineTo(-3, -3); ctx.lineTo(29, -3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#49318e"; ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4, 1); ctx.stroke();
    ctx.restore();
  }

  function drawAnchor(x, top, bottom) {
    ctx.strokeStyle = "rgba(255,255,255,.82)"; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(x, bottom); ctx.strokeStyle = "#332a5c"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 11); ctx.moveTo(-12, 5); ctx.quadraticCurveTo(0, 20, 12, 5); ctx.moveTo(-7, -14); ctx.arc(0, -14, 7, Math.PI, 0); ctx.stroke(); ctx.restore();
  }

  function drawArrow(x1, y1, x2, y2) {
    const sign = Math.sign(x2 - x1);
    ctx.strokeStyle = "#49318e"; ctx.fillStyle = "#49318e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - sign * 12, y2 - 7); ctx.lineTo(x2 - sign * 12, y2 + 7); ctx.closePath(); ctx.fill();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  }

  controls.anchor.addEventListener("click", dropAnchor);
  controls.step.addEventListener("click", takeStep);
  controls.auto.addEventListener("click", toggleAuto);
  controls.reset.addEventListener("click", reset);
  controls.rate.addEventListener("input", update);
  window.addEventListener("resize", draw);
  reset();
})();
