(() => {
  "use strict";

  const canvas = document.getElementById("world");
  const ctx = canvas.getContext("2d", { alpha: false });
  const byId = (id) => document.getElementById(id);
  const screens = {
    intro: byId("introScreen"),
    pause: byId("pauseScreen"),
    puzzle: byId("puzzleScreen"),
    journal: byId("journalScreen"),
    complete: byId("completeScreen")
  };
  const levelData = [
    {
      name: "POWER RULE · LEVEL 01",
      difficulty: "LEVEL 01  /  THE POWER RULE",
      title: "The station archive",
      description: "Start with the basics: find the rate of change using the power rule.",
      palette: ["#6e604a", "#29271f", "#a38b62"],
      item: { name: "Brass key", icon: "⚿", kind: "key", x: 4.8, y: 4.1 },
      note: { title: "The power rule", text: "For xⁿ, bring the exponent down and reduce it by one: d/dx(xⁿ) = n·xⁿ⁻¹. A constant has derivative 0.", x: 5.3, y: 7.5 },
      lock: { title: "The first derivative", prompt: "Differentiate f(x) = 3x² − 4x + 1. What is f′(2)?", answer: 8, tolerance: 0.0001, hint: "f′(x) = 6x − 4. Now substitute x = 2.", success: "Power rule mastered. The answer is 8.", x: 8.2, y: 5.2 },
      journal: "The clock starts ticking again. Somewhere deeper in the station, another mechanism stirs.",
      nextStory: "The archive clock moves for the first time in years. Its hands point toward a glasshouse where two rules must work together."
    },
    {
      name: "PRODUCT RULE · LEVEL 02",
      difficulty: "LEVEL 02  /  THE PRODUCT RULE",
      title: "The sleeping conservatory",
      description: "A little harder: differentiate a product of two changing functions.",
      palette: ["#466344", "#20291f", "#a8a16b"],
      item: { name: "Oil lantern", icon: "♨", kind: "lantern", x: 4.9, y: 7.4 },
      note: { title: "When two things change", text: "Product rule: (u·v)′ = u′v + uv′. Differentiate one factor at a time, then add the two results.", x: 5.3, y: 4.4 },
      lock: { title: "Two functions, one answer", prompt: "For f(x) = x² sin(x), use radians. Find f′(1), rounded to 2 decimal places.", answer: 2.22, tolerance: 0.005, hint: "Use (uv)′ = u′v + uv′. At x = 1: 2 sin(1) + cos(1).", success: "Product rule solved. f′(1) ≈ 2.22.", x: 8.2, y: 5.2 },
      journal: "The greenhouse is no longer frozen. Its lamps point upward, toward the final room.",
      nextStory: "Leaves unfurl along the glass ceiling. A beam of starlight reveals the observatory stairs — the last mechanism needs both rules."
    },
    {
      name: "CHAIN + PRODUCT · LEVEL 03",
      difficulty: "LEVEL 03  /  CHAIN + PRODUCT RULE",
      title: "The underground observatory",
      description: "Final challenge: combine the product rule with the chain rule.",
      palette: ["#44466a", "#1d1d2c", "#b4a27b"],
      item: { name: "Glass star", icon: "✧", kind: "crystal", x: 4.7, y: 4.1 },
      note: { title: "Inside the parentheses", text: "Chain rule: d/dx[g(x)ⁿ] = n·g(x)ⁿ⁻¹·g′(x). Treat the inside as its own function, then multiply by its derivative.", x: 5.3, y: 7.5 },
      lock: { title: "The last calculation", prompt: "For f(x) = x²(3x + 1)⁴, find f′(1). Combine the product and chain rules.", answer: 1280, tolerance: 0.0001, hint: "f′ = 2x(3x + 1)⁴ + 12x²(3x + 1)³. Substitute x = 1.", success: "Both rules, perfectly combined. f′(1) = 1280.", x: 8.2, y: 5.2 },
      journal: "The station clock is running again. You can finally hear the train approaching.",
      nextStory: "The constellations align. One final answer sets the station clock in motion — and brings the train home."
    }
  ];

  const state = {
    active: false,
    level: 0,
    player: { x: 2.2, y: 6, angle: 0 },
    keys: new Set(),
    objects: [],
    inventory: [],
    notes: [],
    solved: false,
    puzzleOpen: false,
    journalOpen: false,
    moveSpeed: 2.3,
    lastFrame: 0,
    toastTimer: 0,
    sound: false,
    maxUnlocked: Number(localStorage.getItem("quietPlacesUnlocked") || 0),
    audio: null,
    wallDepth: new Float32Array(1),
    wallTextures: [],
    map: []
  };

  function makeRoomMap() {
    const size = 12;
    const map = Array.from({ length: size }, (_, y) =>
      Array.from({ length: size }, (_, x) => (x === 0 || y === 0 || x === size - 1 || y === size - 1 ? 1 : 0))
    );
    map[3][3] = 1;
    map[8][3] = 1;
    map[3][8] = 1;
    map[8][8] = 1;
    map[5][6] = 1;
    return map;
  }

  function setupLevel(index) {
    const level = levelData[index];
    state.level = index;
    state.map = makeRoomMap();
    state.player = { x: 2.2, y: 6, angle: 0 };
    state.inventory = [];
    state.notes = [];
    state.solved = false;
    state.objects = [
      { ...level.item, type: "item", used: false },
      { ...level.note, type: "note", used: false },
      { ...level.lock, type: "lock", used: false },
      { type: "exit", name: "The way out", x: 9.5, y: 6, used: false }
    ];
    byId("levelLabel").textContent = level.name;
    byId("roomEyebrow").textContent = level.difficulty;
    byId("roomTitle").textContent = level.title;
    byId("roomDescription").textContent = level.description;
    byId("roomHeading").hidden = false;
    byId("inventory").hidden = false;
    byId("journalButton").hidden = false;
    byId("gameFooter").hidden = false;
    byId("reticle").hidden = false;
    byId("progressLabel").textContent = `ROOM 0${index + 1} / 03`;
    byId("progressBar").style.width = `${((index + 1) / levelData.length) * 100}%`;
    renderInventory();
    render();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    state.wallDepth = new Float32Array(Math.ceil(canvas.width / 2));
    render();
  }

  function render() {
    if (!canvas.width || !canvas.height) return;
    const width = canvas.width;
    const height = canvas.height;
    const level = levelData[state.level] || levelData[0];
    const wallTexture = getWallTexture(state.level);
    const floor = level.palette[1];
    const horizon = height * 0.49;
    const strip = 2;

    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#171914");
    sky.addColorStop(1, level.palette[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon);
    const ground = ctx.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, floor);
    ground.addColorStop(1, "#11120f");
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, width, height - horizon);

    const fov = Math.PI / 3;
    const rayCount = Math.ceil(width / strip);
    if (state.wallDepth.length < rayCount) state.wallDepth = new Float32Array(rayCount);

    drawFloorDetails(width, height, horizon, floor);

    for (let column = 0; column < rayCount; column += 1) {
      const screenX = (column + 0.5) / rayCount;
      const rayAngle = state.player.angle + Math.atan((screenX * 2 - 1) * Math.tan(fov / 2));
      const rayX = Math.cos(rayAngle);
      const rayY = Math.sin(rayAngle);
      let mapX = Math.floor(state.player.x);
      let mapY = Math.floor(state.player.y);
      const deltaX = Math.abs(1 / (rayX || 0.00001));
      const deltaY = Math.abs(1 / (rayY || 0.00001));
      const stepX = rayX < 0 ? -1 : 1;
      const stepY = rayY < 0 ? -1 : 1;
      let sideX = (rayX < 0 ? state.player.x - mapX : mapX + 1 - state.player.x) * deltaX;
      let sideY = (rayY < 0 ? state.player.y - mapY : mapY + 1 - state.player.y) * deltaY;
      let side = 0;
      let hit = false;

      for (let step = 0; step < 32 && !hit; step += 1) {
        if (sideX < sideY) {
          sideX += deltaX;
          mapX += stepX;
          side = 0;
        } else {
          sideY += deltaY;
          mapY += stepY;
          side = 1;
        }
        hit = !state.map[mapY] || state.map[mapY][mapX] !== 0;
      }

      const rawDistance = side === 0 ? sideX - deltaX : sideY - deltaY;
      const distance = Math.max(0.1, rawDistance * Math.cos(rayAngle - state.player.angle));
      state.wallDepth[column] = distance;
      const wallHeight = Math.min(height * 2, height / distance);
      const top = horizon - wallHeight / 2;
      const wallX = side === 0 ? state.player.y + rawDistance * rayY : state.player.x + rawDistance * rayX;
      const texture = wallX - Math.floor(wallX);
      const textureX = Math.min(wallTexture.width - 1, Math.floor(texture * wallTexture.width));
      const shade = Math.max(0.2, 1 - distance / 11) * (side ? 0.72 : 1);
      ctx.drawImage(wallTexture, textureX, 0, 1, wallTexture.height, column * strip, top, strip + 1, wallHeight);
      ctx.fillStyle = `rgba(7,8,7,${Math.min(0.86, 1 - shade)})`;
      ctx.fillRect(column * strip, top, strip + 1, wallHeight);
    }

    drawDecor(width, height, fov);
    drawObjectSprites(width, height, horizon, fov);
    drawAtmosphere(width, height);
  }

  function getWallTexture(levelIndex) {
    if (state.wallTextures[levelIndex]) return state.wallTextures[levelIndex];
    const level = levelData[levelIndex];
    const texture = document.createElement("canvas");
    texture.width = 256;
    texture.height = 256;
    const textureContext = texture.getContext("2d");
    const gradient = textureContext.createLinearGradient(0, 0, 0, texture.height);
    gradient.addColorStop(0, level.palette[0]);
    gradient.addColorStop(1, level.palette[1]);
    textureContext.fillStyle = gradient;
    textureContext.fillRect(0, 0, texture.width, texture.height);

    if (levelIndex === 0) {
      textureContext.fillStyle = "rgba(35,27,19,.22)";
      for (let row = 0; row < 4; row += 1) {
        const y = row * 64;
        textureContext.fillRect(0, y, 256, 2);
        for (let column = row % 2 ? 0 : -64; column < 256; column += 128) {
          textureContext.fillRect(column, y, 2, 64);
        }
      }
      textureContext.fillStyle = "rgba(205,174,120,.08)";
      for (let x = 20; x < 256; x += 83) textureContext.fillRect(x, 0, 3, 256);
    } else if (levelIndex === 1) {
      textureContext.fillStyle = "rgba(182,207,144,.08)";
      for (let x = 8; x < 256; x += 64) textureContext.fillRect(x, 0, 3, 256);
      for (let y = 16; y < 256; y += 96) textureContext.fillRect(0, y, 256, 3);
      textureContext.strokeStyle = "rgba(135,180,102,.6)";
      textureContext.lineWidth = 2;
      textureContext.beginPath();
      textureContext.moveTo(12, 256);
      textureContext.bezierCurveTo(120, 194, 12, 111, 240, 16);
      textureContext.stroke();
      for (let i = 0; i < 10; i += 1) {
        const x = (i * 67 + 22) % 256;
        const y = (i * 97 + 38) % 256;
        textureContext.fillStyle = i % 2 ? "rgba(166,196,111,.54)" : "rgba(86,144,82,.7)";
        textureContext.beginPath();
        textureContext.ellipse(x, y, 12, 4, i % 2 ? -.65 : .65, 0, Math.PI * 2);
        textureContext.fill();
      }
    } else {
      textureContext.fillStyle = "rgba(8,9,24,.2)";
      textureContext.fillRect(0, 0, 256, 256);
      textureContext.strokeStyle = "rgba(151,158,222,.2)";
      textureContext.lineWidth = 1;
      textureContext.beginPath();
      textureContext.arc(128, 128, 85, 0, Math.PI * 2);
      textureContext.arc(128, 128, 54, 0, Math.PI * 2);
      textureContext.moveTo(18, 128);
      textureContext.lineTo(238, 128);
      textureContext.moveTo(128, 18);
      textureContext.lineTo(128, 238);
      textureContext.stroke();
      for (let i = 0; i < 48; i += 1) {
        const x = (i * 83 + 17) % 256;
        const y = (i * 47 + 29) % 256;
        textureContext.fillStyle = i % 4 === 0 ? "rgba(230,225,182,.85)" : "rgba(177,185,235,.54)";
        textureContext.beginPath();
        textureContext.arc(x, y, i % 4 === 0 ? 1.8 : 1, 0, Math.PI * 2);
        textureContext.fill();
      }
    }

    let seed = (levelIndex + 1) * 7919;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 900; i += 1) {
      textureContext.fillStyle = random() > 0.5 ? "rgba(245,231,194,.035)" : "rgba(8,9,7,.05)";
      textureContext.fillRect(random() * 256, random() * 256, 1 + random() * 2, 1 + random() * 2);
    }
    state.wallTextures[levelIndex] = texture;
    return texture;
  }

  function drawFloorDetails(width, height, horizon, floor) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    ctx.strokeStyle = levelData[state.level].palette[2];
    ctx.lineWidth = Math.max(1, width / 1000);
    for (let row = 1; row <= 13; row += 1) {
      const t = row / 14;
      const y = horizon + (height - horizon) * t * t;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    const offset = (state.player.x * 23 + state.player.y * 19) % 70;
    for (let i = -7; i <= 7; i += 1) {
      ctx.beginPath();
      ctx.moveTo(width / 2 + i * 5, horizon);
      ctx.lineTo(width / 2 + (i * 70) + offset, height);
      ctx.stroke();
    }
    ctx.restore();
    const glow = ctx.createRadialGradient(width * 0.52, height * 0.75, 0, width * 0.52, height * 0.75, width * 0.55);
    glow.addColorStop(0, "rgba(201,184,126,.055)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizon, width, height - horizon);
    ctx.fillStyle = floor;
  }

  function drawAtmosphere(width, height) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const time = state.lastFrame * 0.00008;
    const tint = state.level === 2 ? "197,204,255" : state.level === 1 ? "208,219,153" : "239,209,155";
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 173 + Math.sin(time + i) * 24 + width) % width;
      const y = (i * 97 + Math.cos(time * 1.3 + i) * 18 + height) % height;
      const size = i % 6 === 0 ? 2 : 1;
      ctx.fillStyle = `rgba(${tint},${i % 5 === 0 ? 0.32 : 0.14})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function project(position, width, height, fov) {
    const dx = position.x - state.player.x;
    const dy = position.y - state.player.y;
    const depth = dx * Math.cos(state.player.angle) + dy * Math.sin(state.player.angle);
    if (depth <= 0.15) return null;
    const side = -dx * Math.sin(state.player.angle) + dy * Math.cos(state.player.angle);
    const focal = width / (2 * Math.tan(fov / 2));
    return { x: width / 2 + (side * focal) / depth, depth, focal, height };
  }

  function drawDecor(width, height, fov) {
    const anchors = [
      { x: 3.5, y: 2.5, kind: "sconce", side: -1 },
      { x: 7.2, y: 2.5, kind: "frame", side: 1 },
      { x: 3.5, y: 9.4, kind: "sconce", side: -1 },
      { x: 7.2, y: 9.4, kind: "frame", side: 1 }
    ];
    for (const prop of anchors) {
      const projected = project(prop, width, height, fov);
      if (!projected) continue;
      const wallX = Math.floor(width / 2 + (projected.x - width / 2));
      const depthColumn = Math.max(0, Math.min(state.wallDepth.length - 1, Math.floor(wallX / 2)));
      if (projected.depth > state.wallDepth[depthColumn] + 0.12) continue;
      const size = Math.min(height * 0.33, projected.focal / projected.depth);
      const x = projected.x;
      const y = height * 0.49;
      ctx.save();
      ctx.translate(x, y);
      if (prop.kind === "sconce") {
        const lamp = ctx.createRadialGradient(0, -size * .14, 1, 0, -size * .14, size * .42);
        lamp.addColorStop(0, "rgba(239,193,111,.28)");
        lamp.addColorStop(1, "rgba(239,193,111,0)");
        ctx.fillStyle = lamp;
        ctx.fillRect(-size * .5, -size * .7, size, size * .95);
        ctx.fillStyle = "#3e392a";
        ctx.fillRect(-size * .08, -size * .4, size * .16, size * .48);
        ctx.fillStyle = "#c5a165";
        ctx.beginPath();
        ctx.ellipse(0, -size * .18, size * .1, size * .18, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const theme = state.level;
        ctx.fillStyle = "#29271f";
        ctx.fillRect(-size * .18, -size * .36, size * .36, size * .36);
        ctx.strokeStyle = theme === 2 ? "rgba(170,174,225,.7)" : theme === 1 ? "rgba(134,177,116,.7)" : "rgba(187,157,101,.65)";
        ctx.lineWidth = Math.max(1, size * .025);
        ctx.strokeRect(-size * .18, -size * .36, size * .36, size * .36);
        if (theme === 1) {
          ctx.strokeStyle = "rgba(109,157,94,.85)";
          ctx.lineWidth = Math.max(1, size * .035);
          ctx.beginPath();
          ctx.moveTo(0, -size * .08);
          ctx.bezierCurveTo(-size * .12, -size * .2, size * .13, -size * .26, 0, -size * .34);
          ctx.stroke();
          for (const [lx, ly, flip] of [[-.08, -.17, -1], [.07, -.25, 1], [-.03, -.3, -1]]) {
            ctx.fillStyle = "#739365";
            ctx.beginPath();
            ctx.ellipse(size * lx, size * ly, size * .065, size * .025, flip * -.55, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (theme === 2) {
          ctx.strokeStyle = "rgba(170,174,225,.7)";
          ctx.lineWidth = Math.max(1, size * .012);
          ctx.beginPath();
          ctx.arc(0, -size * .19, size * .1, 0, Math.PI * 2);
          ctx.moveTo(-size * .12, -size * .12);
          ctx.lineTo(size * .12, -size * .27);
          ctx.moveTo(-size * .1, -size * .28);
          ctx.lineTo(size * .08, -size * .13);
          ctx.stroke();
          for (const [sx, sy] of [[-.1, -.28], [.12, -.27], [0, -.19], [-.12, -.12], [.08, -.13]]) {
            ctx.fillStyle = "#c4c6f1";
            ctx.beginPath();
            ctx.arc(size * sx, size * sy, Math.max(1, size * .013), 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = "rgba(182,189,137,.12)";
          ctx.fillRect(-size * .14, -size * .32, size * .28, size * .28);
          ctx.fillStyle = "rgba(187,157,101,.45)";
          ctx.fillRect(-size * .07, -size * .28, size * .14, size * .2);
        }
      }
      ctx.restore();
    }
  }

  function drawObjectSprites(width, height, horizon, fov) {
    const visible = state.objects
      .filter((object) => !object.used)
      .map((object) => ({ object, projected: project(object, width, height, fov) }))
      .filter((entry) => entry.projected && entry.projected.x > -100 && entry.projected.x < width + 100)
      .sort((a, b) => b.projected.depth - a.projected.depth);

    for (const { object, projected } of visible) {
      const column = Math.max(0, Math.min(state.wallDepth.length - 1, Math.floor(projected.x / 2)));
      if (projected.depth > state.wallDepth[column] + 0.05) continue;
      const scale = Math.min(height * 0.8, projected.focal / projected.depth);
      const widthScale = scale * (object.type === "exit" ? 0.78 : 0.48);
      const base = horizon + scale * 0.34;
      if (object.type === "exit") {
        drawDoor(projected.x, base, widthScale, scale, state.solved);
      } else {
        drawProp(object, projected.x, base, widthScale, scale);
      }
      if (getFocusedObject() === object) {
        ctx.fillStyle = "rgba(232,222,193,.8)";
        ctx.beginPath();
        ctx.arc(projected.x, base - scale * 1.04, Math.max(2, scale * .025), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawDoor(x, base, w, h, unlocked) {
    ctx.save();
    ctx.translate(x, base);
    ctx.fillStyle = "rgba(0,0,0,.24)";
    ctx.beginPath();
    ctx.ellipse(0, 0, w * .68, h * .08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#29241b";
    ctx.beginPath();
    ctx.moveTo(-w * .5, 0);
    ctx.lineTo(-w * .5, -h * .77);
    ctx.quadraticCurveTo(0, -h * 1.11, w * .5, -h * .77);
    ctx.lineTo(w * .5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = unlocked ? "#b6bd89" : "#806e4a";
    ctx.lineWidth = Math.max(1, w * .055);
    ctx.stroke();
    ctx.fillStyle = "#4a3a29";
    ctx.fillRect(-w * .36, -h * .71, w * .72, h * .71);
    ctx.strokeStyle = "rgba(191,157,103,.35)";
    ctx.lineWidth = Math.max(1, w * .018);
    ctx.strokeRect(-w * .31, -h * .65, w * .62, h * .59);
    ctx.fillStyle = unlocked ? "#c4cc8d" : "#ad8a50";
    ctx.beginPath();
    ctx.arc(w * .22, -h * .38, Math.max(1.5, w * .035), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawProp(object, x, base, w, h) {
    ctx.save();
    ctx.translate(x, base);
    ctx.fillStyle = "rgba(0,0,0,.27)";
    ctx.beginPath();
    ctx.ellipse(0, 0, w * .7, h * .055, 0, 0, Math.PI * 2);
    ctx.fill();
    switch (object.type) {
      case "item":
        drawItem(object, w, h);
        break;
      case "note":
        ctx.fillStyle = "#c6b892";
        ctx.beginPath();
        ctx.moveTo(-w * .4, -h * .11);
        ctx.lineTo(-w * .35, -h * .58);
        ctx.lineTo(w * .35, -h * .61);
        ctx.lineTo(w * .4, -h * .12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(89,71,45,.55)";
        ctx.lineWidth = Math.max(1, w * .04);
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.moveTo(-w * .23, -h * (.49 - i * .09));
          ctx.lineTo(w * .22, -h * (.49 - i * .09));
          ctx.stroke();
        }
        break;
      case "lock":
        ctx.fillStyle = "#453a29";
        ctx.fillRect(-w * .48, -h * .36, w * .96, h * .37);
        ctx.fillStyle = "#9c8558";
        ctx.fillRect(-w * .43, -h * .34, w * .86, h * .06);
        ctx.strokeStyle = "#9b8659";
        ctx.lineWidth = Math.max(2, w * .065);
        ctx.beginPath();
        ctx.arc(0, -h * .43, w * .15, Math.PI, 0);
        ctx.lineTo(w * .15, -h * .31);
        ctx.stroke();
        ctx.fillStyle = "#c7b27c";
        ctx.beginPath();
        ctx.arc(0, -h * .19, Math.max(2, w * .045), 0, Math.PI * 2);
        ctx.fill();
        break;
    }
    ctx.restore();
  }

  function drawItem(object, w, h) {
    if (object.kind === "key") {
      ctx.strokeStyle = "#d1b675";
      ctx.lineWidth = Math.max(2, w * .1);
      ctx.beginPath();
      ctx.arc(-w * .1, -h * .4, w * .17, 0, Math.PI * 2);
      ctx.moveTo(w * .04, -h * .4);
      ctx.lineTo(w * .36, -h * .25);
      ctx.lineTo(w * .3, -h * .19);
      ctx.moveTo(w * .24, -h * .3);
      ctx.lineTo(w * .19, -h * .22);
      ctx.stroke();
    } else if (object.kind === "lantern") {
      const glow = ctx.createRadialGradient(0, -h * .32, 1, 0, -h * .32, h * .36);
      glow.addColorStop(0, "rgba(236,187,94,.48)");
      glow.addColorStop(1, "rgba(236,187,94,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(-w, -h * .88, w * 2, h * .85);
      ctx.strokeStyle = "#b89254";
      ctx.lineWidth = Math.max(2, w * .065);
      ctx.beginPath();
      ctx.arc(0, -h * .48, w * .2, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#3c392d";
      ctx.fillRect(-w * .22, -h * .47, w * .44, h * .36);
      ctx.fillStyle = "#e3b96f";
      ctx.fillRect(-w * .1, -h * .4, w * .2, h * .2);
      ctx.fillStyle = "#a58852";
      ctx.fillRect(-w * .3, -h * .11, w * .6, h * .06);
    } else {
      ctx.shadowColor = "#9e9fe8";
      ctx.shadowBlur = Math.max(5, w * .45);
      ctx.fillStyle = "#c2c4fa";
      ctx.beginPath();
      ctx.moveTo(0, -h * .65);
      ctx.lineTo(w * .28, -h * .35);
      ctx.lineTo(w * .05, -h * .12);
      ctx.lineTo(-w * .22, -h * .28);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(246,239,255,.9)";
      ctx.lineWidth = Math.max(1, w * .025);
      ctx.stroke();
    }
  }

  function getFocusedObject() {
    let nearest = null;
    let bestDistance = 1.75;
    for (const object of state.objects) {
      if (object.used) continue;
      const dx = object.x - state.player.x;
      const dy = object.y - state.player.y;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const difference = Math.atan2(Math.sin(angle - state.player.angle), Math.cos(angle - state.player.angle));
      if (distance < bestDistance && Math.abs(difference) < 0.56) {
        bestDistance = distance;
        nearest = object;
      }
    }
    return nearest;
  }

  function nearestObject() {
    return getFocusedObject();
  }

  function promptText(object) {
    if (!object) return "";
    if (object.type === "item") return `<kbd>E</kbd> PICK UP ${object.name.toUpperCase()}`;
    if (object.type === "note") return `<kbd>E</kbd> READ ${object.title.toUpperCase()}`;
    if (object.type === "lock") return `<kbd>E</kbd> USE ${levelData[state.level].item.name.toUpperCase()} ON ${object.title.toUpperCase()}`;
    if (object.type === "exit") return state.solved ? "<kbd>E</kbd> OPEN THE DOOR" : "<kbd>E</kbd> THE DOOR IS STILL LOCKED";
    return "";
  }

  function interact() {
    const object = nearestObject();
    if (!object) return;
    if (object.type === "item") {
      object.used = true;
      state.inventory.push({ name: object.name, icon: object.icon, kind: object.kind });
      renderInventory();
      showToast(`${object.name} added to your pockets.`);
      playTone(440, 0.09);
    } else if (object.type === "note") {
      object.used = true;
      state.notes.push({ title: object.title, text: object.text });
      renderJournal();
      state.journalOpen = true;
      openDialog("journal");
    } else if (object.type === "lock") {
      const needed = levelData[state.level].item;
      if (!state.inventory.some((item) => item.kind === needed.kind)) {
        showToast(`Find the ${needed.name.toLowerCase()} first.`);
        return;
      }
      openPuzzle();
    } else if (object.type === "exit") {
      if (!state.solved) {
        showToast("Something inside the room is still waiting.");
        return;
      }
      completeLevel();
    }
  }

  function openPuzzle() {
    const lock = levelData[state.level].lock;
    byId("puzzleKicker").textContent = levelData[state.level].difficulty;
    byId("puzzleIcon").textContent = "d/dx";
    byId("puzzleTitle").textContent = lock.title;
    byId("puzzlePrompt").textContent = lock.prompt;
    byId("answerInput").value = "";
    byId("puzzleFeedback").textContent = "";
    byId("puzzleFeedback").classList.remove("success");
    byId("hintCopy").hidden = true;
    byId("hintCopy").textContent = lock.hint;
    state.puzzleOpen = true;
    openDialog("puzzle");
    setTimeout(() => byId("answerInput").focus(), 30);
  }

  function submitAnswer() {
    const lock = levelData[state.level].lock;
    const rawAnswer = byId("answerInput").value.trim();
    const answer = Number(rawAnswer);
    if (rawAnswer !== "" && Number.isFinite(answer) && Math.abs(answer - lock.answer) <= lock.tolerance) {
      state.solved = true;
      const lockObject = state.objects.find((object) => object.type === "lock");
      if (lockObject) lockObject.used = true;
      byId("puzzleFeedback").textContent = lock.success;
      byId("puzzleFeedback").classList.add("success");
      render();
      playTone(659, 0.12);
      setTimeout(() => {
        state.puzzleOpen = false;
        closeDialogs();
        showToast("The door is open. Find your way out.");
      }, 750);
    } else {
      byId("puzzleFeedback").textContent = "Not quite. Check the derivative rule and try again.";
      byId("puzzleFeedback").classList.remove("success");
      playTone(180, 0.1);
    }
  }

  function completeLevel() {
    state.active = false;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    const final = state.level === levelData.length - 1;
    byId("completeKicker").textContent = final ? "THE LAST TRAIN" : `ROOM 0${state.level + 1}  /  COMPLETE`;
    byId("completeTitle").innerHTML = final ? "The way<br><em>home.</em>" : "The next<br><em>place.</em>";
    byId("completeCopy").textContent = final
      ? "The train doors open on a familiar platform. You remember now: this was never a place you were trying to escape. It was a place you were trying to return to."
      : levelData[state.level].nextStory;
    byId("continueButton").innerHTML = final ? "RETURN TO THE BEGINNING <span>↗</span>" : "FOLLOW THE LIGHT <span>↗</span>";
    openDialog("complete");
    playTone(523, 0.28);
  }

  function continueStory() {
    closeDialogs();
    if (state.level >= levelData.length - 1) {
      state.maxUnlocked = 0;
      localStorage.setItem("quietPlacesUnlocked", "0");
      screens.intro.hidden = false;
      byId("roomHeading").hidden = true;
      byId("inventory").hidden = true;
      byId("journalButton").hidden = true;
      byId("gameFooter").hidden = true;
      byId("reticle").hidden = true;
      byId("levelLabel").textContent = "THE BEGINNING";
      return;
    }
    state.maxUnlocked = Math.max(state.maxUnlocked, state.level + 1);
    localStorage.setItem("quietPlacesUnlocked", String(state.maxUnlocked));
    setupLevel(state.level + 1);
    state.active = true;
    showToast("Look around. The room has something to tell you.");
  }

  function renderInventory() {
    const slots = byId("inventorySlots");
    slots.replaceChildren();
    if (!state.inventory.length) {
      const empty = document.createElement("span");
      empty.className = "inventory-empty";
      empty.textContent = "Nothing yet...";
      slots.append(empty);
      return;
    }
    state.inventory.forEach((item) => {
      const slot = document.createElement("span");
      slot.className = "inventory-item";
      slot.title = item.name;
      slot.setAttribute("aria-label", item.name);
      slot.textContent = item.icon;
      slots.append(slot);
    });
  }

  function renderJournal() {
    const entries = byId("journalEntries");
    entries.replaceChildren();
    if (!state.notes.length) {
      const empty = document.createElement("p");
      empty.className = "journal-empty";
      empty.textContent = "No notes yet. Keep looking around.";
      entries.append(empty);
      return;
    }
    state.notes.forEach((note) => {
      const entry = document.createElement("article");
      entry.className = "journal-entry";
      const title = document.createElement("strong");
      title.textContent = note.title.toUpperCase();
      const text = document.createElement("p");
      text.textContent = note.text;
      entry.append(title, text);
      entries.append(entry);
    });
  }

  function openDialog(name) {
    Object.values(screens).forEach((screen) => { screen.hidden = true; });
    screens[name].hidden = false;
    byId("interactionPrompt").hidden = true;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  }

  function closeDialogs() {
    Object.values(screens).forEach((screen) => { screen.hidden = true; });
  }

  function showToast(message) {
    const toast = byId("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2300);
  }

  function toggleJournal() {
    if (state.journalOpen) {
      state.journalOpen = false;
      closeDialogs();
      return;
    }
    state.journalOpen = true;
    renderJournal();
    openDialog("journal");
  }

  function startGame() {
    screens.intro.hidden = true;
    setupLevel(Math.min(state.maxUnlocked, levelData.length - 1));
    state.active = true;
    showToast(state.level === 0 ? "Find the key. Read what the conductor left behind." : "Your journey resumes. Look around the room.");
  }

  function update(dt) {
    if (!state.active || state.puzzleOpen || state.journalOpen) return;
    const turn = (state.keys.has("ArrowRight") || state.keys.has("KeyE") ? 1 : 0) -
      (state.keys.has("ArrowLeft") || state.keys.has("KeyQ") ? 1 : 0);
    state.player.angle += turn * dt * 1.9;
    const forward = (state.keys.has("KeyW") || state.keys.has("ArrowUp") ? 1 : 0) -
      (state.keys.has("KeyS") || state.keys.has("ArrowDown") ? 1 : 0);
    const strafe = (state.keys.has("KeyD") ? 1 : 0) - (state.keys.has("KeyA") ? 1 : 0);
    const length = Math.hypot(forward, strafe) || 1;
    const distance = state.moveSpeed * dt / length;
    const dx = (Math.cos(state.player.angle) * forward - Math.sin(state.player.angle) * strafe) * distance;
    const dy = (Math.sin(state.player.angle) * forward + Math.cos(state.player.angle) * strafe) * distance;
    movePlayer(dx, dy);
  }

  function movePlayer(dx, dy) {
    const radius = 0.2;
    const canOccupy = (x, y) => {
      const points = [[-radius, -radius], [radius, -radius], [-radius, radius], [radius, radius]];
      return points.every(([ox, oy]) => state.map[Math.floor(y + oy)]?.[Math.floor(x + ox)] === 0);
    };
    if (canOccupy(state.player.x + dx, state.player.y)) state.player.x += dx;
    if (canOccupy(state.player.x, state.player.y + dy)) state.player.y += dy;
  }

  function frame(timestamp) {
    const dt = Math.min((timestamp - (state.lastFrame || timestamp)) / 1000, 0.04);
    state.lastFrame = timestamp;
    update(dt);
    if (state.active) {
      render();
      const target = nearestObject();
      const prompt = byId("interactionPrompt");
      prompt.hidden = !target || state.puzzleOpen || state.journalOpen;
      if (target && !state.puzzleOpen && !state.journalOpen) prompt.innerHTML = promptText(target);
    } else if (screens.intro.hidden === false) {
      render();
    }
    requestAnimationFrame(frame);
  }

  function handleKeyDown(event) {
    if (event.target instanceof HTMLInputElement) {
      if (event.key === "Enter") submitAnswer();
      if (event.key === "Escape") {
        closeDialogs();
        state.puzzleOpen = false;
        state.journalOpen = false;
      }
      return;
    }
    if (event.code === "Escape") {
      if (state.puzzleOpen || state.journalOpen) {
        closeDialogs();
        state.puzzleOpen = false;
        state.journalOpen = false;
      } else if (state.active) {
        state.active = false;
        openDialog("pause");
      } else if (!screens.pause.hidden) {
        closeDialogs();
        state.active = true;
      }
      return;
    }
    if (event.code === "KeyJ" && state.active) {
      toggleJournal();
      return;
    }
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyQ", "KeyE", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    if (event.code === "KeyE" && state.active) {
      if (event.repeat) return;
      interact();
      return;
    }
    state.keys.add(event.code);
  }

  function handleKeyUp(event) {
    state.keys.delete(event.code);
  }

  function playTone(frequency, duration) {
    if (!state.sound) return;
    state.audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (state.audio.state === "suspended") state.audio.resume();
    const oscillator = state.audio.createOscillator();
    const gain = state.audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, state.audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, state.audio.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, state.audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(state.audio.destination);
    oscillator.start();
    oscillator.stop(state.audio.currentTime + duration);
  }

  byId("startButton").addEventListener("click", startGame);
  byId("resumeButton").addEventListener("click", () => {
    closeDialogs();
    state.active = true;
  });
  byId("restartButton").addEventListener("click", () => {
    closeDialogs();
    state.active = true;
    setupLevel(0);
  });
  byId("answerButton").addEventListener("click", submitAnswer);
  byId("closePuzzle").addEventListener("click", () => {
    state.puzzleOpen = false;
    closeDialogs();
  });
  byId("hintButton").addEventListener("click", () => {
    byId("hintCopy").hidden = !byId("hintCopy").hidden;
    byId("hintButton").innerHTML = byId("hintCopy").hidden ? "NEED A HINT? <span>+</span>" : "HIDE THE HINT <span>−</span>";
  });
  byId("journalButton").addEventListener("click", toggleJournal);
  byId("closeJournal").addEventListener("click", () => {
    state.journalOpen = false;
    closeDialogs();
  });
  byId("continueButton").addEventListener("click", continueStory);
  byId("soundButton").addEventListener("click", () => {
    state.sound = !state.sound;
    byId("soundLabel").textContent = state.sound ? "SFX ON" : "SFX OFF";
    if (state.sound) playTone(392, 0.12);
  });
  if (state.maxUnlocked > 0) {
    byId("startButton").innerHTML = `CONTINUE FROM ROOM 0${Math.min(state.maxUnlocked + 1, levelData.length)} <span>↗</span>`;
  }
  canvas.addEventListener("click", () => {
    if (state.active && !state.puzzleOpen && !state.journalOpen && canvas.requestPointerLock) {
      canvas.requestPointerLock();
    }
  });
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement !== canvas) state.keys.clear();
  });
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === canvas && state.active) state.player.angle += event.movementX * 0.0025;
  });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", () => state.keys.clear());
  window.addEventListener("resize", resize);
  resize();
  renderJournal();
  requestAnimationFrame(frame);
})();
