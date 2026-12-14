(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);

  const ELEMENTS = {
    fire: { icon: "🔥", color: "#ff6b35", label: "Огонь" },
    water: { icon: "💧", color: "#49a8ff", label: "Вода" },
    lightning: { icon: "⚡", color: "#ffe36e", label: "Молния" },
    earth: { icon: "🌿", color: "#9a7a4d", label: "Земля" }
  };

  // Original clean-room combinations. No original Magicka spell list is copied.
  const SPELLS = [
    { id: "ember_bolt", name: "Угольный заряд", stack: ["fire"], kind: "bolt", damage: 15, cost: 8, color: "#ff6b35" },
    { id: "flame_burst", name: "Пламенный взрыв", stack: ["fire", "fire"], kind: "burst", damage: 22, cost: 14, color: "#ff7a28", radius: 76 },
    { id: "fire_lightning", name: "Громовой жар", stack: ["fire", "lightning"], kind: "burst", damage: 30, cost: 18, color: "#ffb347", radius: 88 },
    { id: "fire_earth", name: "Пепельный прорыв", stack: ["fire", "earth"], kind: "quake", damage: 28, cost: 18, color: "#c96532", radius: 100 },
    { id: "fire_water", name: "Паровой удар", stack: ["fire", "water"], kind: "burst", damage: 24, cost: 16, color: "#ffd1a3", radius: 82, slow: 1.8 },
    { id: "water_bolt", name: "Водяная струя", stack: ["water"], kind: "bolt", damage: 13, cost: 7, color: "#49a8ff", slow: 1.8 },
    { id: "water_water", name: "Прилив", stack: ["water", "water"], kind: "burst", damage: 18, cost: 13, color: "#69c0ff", radius: 82, slow: 2.4 },
    { id: "water_lightning", name: "Штормовой удар", stack: ["water", "lightning"], kind: "chain", damage: 27, cost: 17, color: "#a6e1ff", chain: 3 },
    { id: "water_earth", name: "Грязевой капкан", stack: ["water", "earth"], kind: "quake", damage: 21, cost: 15, color: "#799263", radius: 92, slow: 2.6 },
    { id: "lightning_bolt", name: "Искра", stack: ["lightning"], kind: "bolt", damage: 17, cost: 9, color: "#ffe36e" },
    { id: "lightning_lightning", name: "Цепной разряд", stack: ["lightning", "lightning"], kind: "chain", damage: 25, cost: 15, color: "#fff09a", chain: 4 },
    { id: "lightning_earth", name: "Камнепад грома", stack: ["lightning", "earth"], kind: "quake", damage: 29, cost: 18, color: "#d3bf74", radius: 90 },
    { id: "earth_bolt", name: "Каменный удар", stack: ["earth"], kind: "bolt", damage: 16, cost: 8, color: "#9a7a4d" },
    { id: "earth_earth", name: "Каменная стена", stack: ["earth", "earth"], kind: "shield", damage: 10, cost: 13, color: "#a98255", shield: 45 },
    { id: "earth_shield", name: "Земляной оплот", stack: ["earth", "water", "fire"], kind: "shield", damage: 18, cost: 20, color: "#8a9a68", shield: 65, radius: 80 },
    { id: "storm", name: "Буря четырёх стихий", stack: ["fire", "water", "lightning", "earth"], kind: "storm", damage: 48, cost: 34, color: "#f4d58d", radius: 120, chain: 4, slow: 2.2 }
  ];

  const ENEMIES = {
    goblin: { name: "Гоблин", hp: 30, speed: 105, damage: 8, color: "#73a44e", radius: 14, score: 1 },
    orc: { name: "Орк", hp: 62, speed: 72, damage: 13, color: "#4f7b4c", radius: 20, score: 1 },
    skeleton: { name: "Скелет", hp: 42, speed: 92, damage: 10, color: "#ded8c5", radius: 16, score: 1 },
    troll: { name: "Тролль", hp: 110, speed: 48, damage: 18, color: "#416b45", radius: 27, score: 2 },
    wisp: { name: "Огненный невидимец", hp: 38, speed: 122, damage: 11, color: "#ff8f52", radius: 15, score: 1 },
    frost_wolf: { name: "Ледяной волк", hp: 52, speed: 126, damage: 12, color: "#a7d4e8", radius: 18, score: 1 },
    boss: { name: "Тёмный маг", hp: 720, speed: 54, damage: 24, color: "#7d5fb3", radius: 38, score: 5 }
  };

  const MISSIONS = [
    { world: "Солнечная долина", name: "Пробуждение", desc: "Защитите академию от первых гоблинов.", kills: 8, pool: ["goblin"], rate: 1.25 },
    { world: "Солнечная долина", name: "Разорённая тропа", desc: "Орки и гоблины блокируют лесную дорогу.", kills: 12, pool: ["goblin", "orc"], rate: 1.05 },
    { world: "Солнечная долина", name: "Кости в корнях", desc: "Скелеты поднимаются из старых руин.", kills: 14, pool: ["skeleton", "goblin"], rate: 0.95 },
    { world: "Лесные горы", name: "Горные тропы", desc: "Тролли охраняют вход в горы.", kills: 16, pool: ["orc", "troll", "goblin"], rate: 0.9 },
    { world: "Лесные горы", name: "Тёплые пещеры", desc: "Огненные существа мешают проходу.", kills: 18, pool: ["wisp", "orc", "goblin"], rate: 0.82 },
    { world: "Лесные горы", name: "Каменные залы", desc: "Смешанная стая в горных залах.", kills: 20, pool: ["troll", "skeleton", "wisp"], rate: 0.78 },
    { world: "Руины Севера", name: "Ледяной порог", desc: "Ледяные волки атакуют у замка.", kills: 18, pool: ["frost_wolf", "skeleton"], rate: 0.82 },
    { world: "Руины Севера", name: "Хранилище рун", desc: "Хранители защищают древние руны.", kills: 22, pool: ["frost_wolf", "troll", "orc"], rate: 0.72 },
    { world: "Руины Севера", name: "Зал эхо", desc: "Все враги приходят к финальной зале.", kills: 24, pool: ["goblin", "orc", "skeleton", "wisp", "frost_wolf", "troll"], rate: 0.65 },
    { world: "Чёрный замок", name: "Отравленные поля", desc: "Мёртвые поля перед чёрными воротами.", kills: 22, pool: ["skeleton", "wisp", "frost_wolf"], rate: 0.68 },
    { world: "Чёрный замок", name: "Тронный холм", desc: "Последние стражи чёрного мага.", kills: 26, pool: ["troll", "orc", "wisp", "frost_wolf", "skeleton"], rate: 0.58 },
    { world: "Чёрный замок", name: "Внутренний круг", desc: "Прорвитесь к запертым воротам.", kills: 28, pool: ["all"], rate: 0.52 },
    { world: "Чёрный замок", name: "Финальный босс", desc: "Тёмный маг против одного волшебника.", kills: 1, pool: ["boss"], rate: 1, boss: true }
  ];

  const SAVE_KEY = "runesSquareCleanroomProgressV1";
  let progress = loadProgress();
  let W = 390, H = 844, DPR = 1;
  let mode = "menu";
  let missionIndex = 0;
  let mission = null;
  let player = null;
  let enemies = [];
  let projectiles = [];
  let effects = [];
  let kills = 0;
  let spawned = 0;
  let spawnTimer = 0;
  let elapsed = 0;
  let last = performance.now();
  let spellStack = [];
  let move = { x: 0, y: 0 };
  let joy = { active: false, id: null, dx: 0, dy: 0 };
  let castCooldown = 0;
  let shake = 0;
  let audioCtx = null;
  let tilePattern = null;
  const sprites = {};

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
      return { unlocked: Math.max(1, Math.min(MISSIONS.length, parseInt(saved.unlocked, 10) || 1)), completed: Array.isArray(saved.completed) ? saved.completed.filter((n) => Number.isInteger(n) && n >= 0 && n < MISSIONS.length) : [] };
    } catch (e) { return { unlocked: 1, completed: [] }; }
  }
  function saveProgress() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) {} }
  function resetProgress() { progress = { unlocked: 1, completed: [] }; saveProgress(); renderMissionGrid(); }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); // cap 2: at 3 the full-screen repaint costs 2.25x pixels (lag)
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    W = Math.round(vw); H = Math.round(vh); // visualViewport = real screen on iPhone 17, no letterbox
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    makePattern();
    if (player) {
      const topBound = Math.min(player.r + 70, Math.max(player.r, H * .35));
      const bottomBound = Math.max(topBound, H - player.r - 110);
      player.x = Math.max(player.r, Math.min(W - player.r, player.x));
      player.y = Math.max(topBound, Math.min(bottomBound, player.y));
    }
  }

  function makePattern() {
    const t = document.createElement("canvas"); t.width = 96; t.height = 96;
    const c = t.getContext("2d");
    c.fillStyle = "#111722"; c.fillRect(0,0,96,96);
    // Original procedural stone tiles + noise + cracks; no external proprietary texture.
    for (let y=0;y<3;y++) for (let x=0;x<3;x++) {
      const inset=2, pad=2, size=29;
      c.fillStyle = ((x+y)%2 ? "#151c28" : "#121923");
      c.fillRect(x*32+inset+pad-2,y*32+inset+pad-2,size,size);
      c.strokeStyle="rgba(0,0,0,.45)";c.lineWidth=2;c.strokeRect(x*32+2,y*32+2,29,29);
      c.strokeStyle="rgba(244,213,141,.045)";c.lineWidth=1;c.strokeRect(x*32+3,y*32+3,27,27);
    }
    for (let i=0;i<350;i++){ const x=Math.random()*96,y=Math.random()*96,a=Math.random()*.08;c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(x,y,1,1); }
    for (let i=0;i<18;i++){ c.strokeStyle="rgba(0,0,0,.25)";c.lineWidth=1;c.beginPath();const x=Math.random()*96,y=Math.random()*96;c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*16,y+(Math.random()-.5)*16);c.stroke(); }
    c.strokeStyle="rgba(244,213,141,.035)";c.lineWidth=1;c.beginPath();c.arc(48,48,18,0,Math.PI*2);c.stroke();
    tilePattern = ctx.createPattern(t, "repeat");
  }

  function runeIcon(key) {
    const c=document.createElement("canvas");c.width=64;c.height=64;const x=c.getContext("2d");x.translate(32,32);x.strokeStyle=ELEMENTS[key].color;x.fillStyle=ELEMENTS[key].color;x.lineWidth=4;x.lineCap="round";x.lineJoin="round";
    x.shadowColor=ELEMENTS[key].color;x.shadowBlur=8;x.strokeRect(-25,-25,50,50);x.shadowBlur=4;
    if(key==="fire"){ x.beginPath();x.moveTo(0,17);x.bezierCurveTo(-15,5,-9,-4,-4,-17);x.bezierCurveTo(3,-5,12,-7,9,4);x.bezierCurveTo(17,0,9,17,0,17);x.fill();x.strokeStyle="#fff3b0";x.lineWidth=2;x.beginPath();x.moveTo(0,12);x.quadraticCurveTo(-4,3,-1,-5);x.quadraticCurveTo(5,2,0,12);x.stroke(); }
    else if(key==="water"){ x.beginPath();x.moveTo(0,-18);x.bezierCurveTo(16,-2,16,15,0,19);x.bezierCurveTo(-16,15,-16,-2,0,-18);x.fill();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;x.beginPath();x.moveTo(-5,3);x.quadraticCurveTo(-8,8,-4,12);x.stroke(); }
    else if(key==="lightning"){ x.beginPath();x.moveTo(4,-19);x.lineTo(-9,2);x.lineTo(1,2);x.lineTo(-4,19);x.lineTo(12,-3);x.lineTo(2,-3);x.closePath();x.fill(); }
    else { x.beginPath();x.arc(0,5,10,0,Math.PI*2);x.stroke();x.beginPath();x.moveTo(0,-18);x.quadraticCurveTo(13,-8,10,4);x.quadraticCurveTo(0,12,-10,4);x.quadraticCurveTo(-13,-8,0,-18);x.stroke();x.beginPath();x.moveTo(0,15);x.lineTo(0,19);x.stroke(); }
    return c.toDataURL();
  }

  function showScreen(id) {
    ["menu","worldMap","endScreen","pauseScreen"].forEach((name) => $(name).classList.toggle("active", name === id));
    const inGame = id === null;
    $("hud").classList.toggle("hidden", !inGame);
    $("controls").classList.toggle("hidden", !inGame);
    mode = id === null ? "playing" : id;
    if (mode !== "playing") resetJoy(); // joystick must not stick across pause/map exits
  }

  function renderMissionGrid() {
    const grid = $("missionGrid"); grid.innerHTML = "";
    MISSIONS.forEach((m, i) => {
      const locked = i + 1 > progress.unlocked;
      const done = progress.completed.includes(i);
      const b = document.createElement("button");
      b.className = "missionCard" + (locked ? " locked" : "") + (done ? " done" : "");
      b.disabled = locked;
      b.innerHTML = `<span class="world">${m.world}${done ? " · готово" : ""}</span><span class="name">${i+1}. ${m.name}</span><span class="desc">${m.desc}</span>`;
      b.addEventListener("click", () => startMission(i));
      grid.appendChild(b);
    });
  }

  function renderRuneButtons() {
    const holder = $("runes"); holder.innerHTML = "";
    Object.entries(ELEMENTS).forEach(([key, val]) => {
      const b = document.createElement("button");
      b.className = "runeBtn " + key; b.setAttribute("aria-label", val.label);
      const img = document.createElement("img"); img.src = runeIcon(key); img.alt = val.label; img.draggable = false; img.style.width="32px";img.style.height="32px";img.style.pointerEvents="none";
      b.replaceChildren(img);
      b.addEventListener("click", () => addRune(key));
      holder.appendChild(b);
    });
  }

  function addRune(key) {
    if (mode !== "playing") return;
    if (spellStack.length >= 4) return;
    spellStack.push(key); updateSpellUI(); beep(420 + Object.keys(ELEMENTS).indexOf(key) * 80, .05);
  }
  function clearRunes() { spellStack = []; updateSpellUI(); }

  function sortedEqual(a, b) {
    if (a.length !== b.length) return false;
    const aa = [...a].sort(); const bb = [...b].sort();
    return aa.every((v,i) => v === bb[i]);
  }
  function findSpell(stack) {
    // Order-insensitive matching, like dynamic element combinations; exact stack sizes matter.
    return SPELLS.find((s) => sortedEqual(s.stack, stack)) || null;
  }
  // Any 1–4 runes must cast something. shortcut: generic mixed spell until a combo table exists.
  function genericSpell(stack) {
    if (!stack.length) return null;
    const counts = {};
    stack.forEach((k) => { counts[k] = (counts[k] || 0) + 1; });
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    return { id: "mixed", name: "Смешанное заклинание", kind: "bolt", damage: 10 + stack.length * 5, cost: 6 + stack.length * 4, color: ELEMENTS[dominant].color };
  }
  function resolveSpell(stack) { return findSpell(stack) || genericSpell(stack); }
  function updateSpellUI() {
    const stackEl = $("stack"); stackEl.innerHTML = "";
    spellStack.forEach((key) => {
      const chip = document.createElement("span"); chip.className = "runeChip";
      chip.textContent = ELEMENTS[key].icon; chip.style.background = ELEMENTS[key].color + "33";
      stackEl.appendChild(chip);
    });
    const spell = resolveSpell(spellStack);
    $("spellName").textContent = spell ? spell.name : "Выберите руны";
  }

  function startMission(index) {
    missionIndex = index; mission = MISSIONS[index];
    kills = 0; spawned = 0; spawnTimer = .5; elapsed = 0;
    enemies = []; projectiles = []; effects = []; spellStack = []; clearRunes();
    player = { x: W / 2, y: H / 2, r: 17, hp: 100, maxHp: 100, mana: 100, maxMana: 100, speed: 165, shield: 0, invuln: 0, animPhase: 0, castPulse: 0 };
    $("missionTitle").textContent = `${index + 1}. ${mission.name}`;
    updateSpellUI(); updateHud();
    showScreen(null); mode = "playing";
    soundChord([220,277,330], .12);
  }

  function spawnEnemy(forceType) {
    if (!mission) return;
    let type = forceType;
    if (!type) {
      let pool = mission.pool || ["goblin"];
      if (pool.includes("all")) pool = Object.keys(ENEMIES).filter((k) => k !== "boss");
      type = pool[Math.floor(Math.random() * pool.length)];
    }
    const cfg = ENEMIES[type] || ENEMIES.goblin;
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = Math.random() * W; y = -30; }
    else if (side === 1) { x = W + 30; y = Math.random() * H; }
    else if (side === 2) { x = Math.random() * W; y = H + 30; }
    else { x = -30; y = Math.random() * H; }
    const levelScale = 1 + missionIndex * .035;
    enemies.push({ type, x, y, r: cfg.radius, hp: cfg.hp * (type === "boss" ? 1 : levelScale), maxHp: cfg.hp * (type === "boss" ? 1 : levelScale), speed: cfg.speed, damage: cfg.damage, color: cfg.color, slowTimer: 0, burnTimer: 0, burnTick: 0, hitFlash: 0, name: cfg.name, age: 0 });
  }

  function castSpell() {
    if (mode !== "playing" || castCooldown > 0 || !player) return;
    // visual pulse happens only after validation below when a matching spell exists.
    const spell = resolveSpell(spellStack);
    if (!spell) { beep(130,.05); return; }
    if (player.mana < spell.cost) { beep(110,.07); return; }
    player.mana -= spell.cost; castCooldown = .18; player.castPulse = .32;
    const target = nearestEnemy(340) || { x: player.x + Math.cos(elapsed) * 120, y: player.y + Math.sin(elapsed) * 120 };
    const angle = Math.atan2(target.y - player.y, target.x - player.x);
    const speed = spell.kind === "bolt" ? 390 : 300;

    if (spell.kind === "shield") {
      player.shield = Math.min(100, player.shield + (spell.shield || 40));
      addEffect(player.x, player.y, spell.color, spell.radius || 80, .5, "shield");
      soundChord([260,320,390], .08);
    } else if (spell.kind === "quake") {
      areaDamage(player.x, player.y, spell.radius || 90, spell.damage, spell, angle);
      addEffect(player.x, player.y, spell.color, spell.radius || 90, .45, "quake");
      shake = .18; beep(90,.12);
    } else if (spell.kind === "burst") {
      // Fire a short-lived projectile; impact expands.
      projectiles.push({ x: player.x, y: player.y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, r: 9, damage: spell.damage, color: spell.color, kind: "burst", radius: spell.radius || 80, slow: spell.slow || 0, life: 1.4, spell });
    } else if (spell.kind === "chain") {
      chainDamage(target, spell.damage, spell.chain || 3, spell.color, spell.slow || 0);
      addEffect(player.x, player.y, spell.color, 50, .25, "chain");
    } else if (spell.kind === "storm") {
      areaDamage(player.x, player.y, spell.radius || 110, spell.damage * .65, spell, angle);
      chainDamage(target, spell.damage * .7, spell.chain || 4, spell.color, spell.slow || 0);
      addEffect(player.x, player.y, spell.color, spell.radius || 110, .6, "storm");
      shake = .22; soundChord([180,270,360,540], .12);
    } else {
      projectiles.push({ x: player.x, y: player.y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, r: 7, damage: spell.damage, color: spell.color, kind: "bolt", slow: spell.slow || 0, life: 1.5, spell });
      beep(520,.04);
    }
    spellStack = []; updateSpellUI();
  }

  function nearestEnemy(range) {
    let best = null; let bestD = range * range;
    for (const e of enemies) { const d = dist2(player.x,player.y,e.x,e.y); if (d < bestD) { bestD=d; best=e; } }
    return best;
  }
  function dist2(ax,ay,bx,by) { const dx=ax-bx, dy=ay-by; return dx*dx+dy*dy; }

  function damageEnemy(enemy, amount, color, slow, knockbackAngle) {
    if (!enemy || enemy.hp <= 0) return;
    enemy.hp -= amount; enemy.hitFlash = .12; if (slow) enemy.slowTimer = Math.max(enemy.slowTimer, slow);
    if (knockbackAngle !== undefined) { const push = 16; enemy.x += Math.cos(knockbackAngle)*push; enemy.y += Math.sin(knockbackAngle)*push; }
    addEffect(enemy.x, enemy.y, color || "#fff", enemy.r + 8, .18, "hit");
    if (enemy.hp <= 0) killEnemy(enemy);
  }
  function killEnemy(enemy) {
    kills++; addEffect(enemy.x,enemy.y,enemy.color,enemy.r*2,.45,"death");
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;effects.push({type:"spark",x:enemy.x,y:enemy.y,x2:enemy.x+Math.cos(a)*(20+Math.random()*20),y2:enemy.y+Math.sin(a)*(20+Math.random()*20),color:i%3===0?"#f4d58d":enemy.color,life:.45,maxLife:.45});}
    beep(180,.05);
  }
  function areaDamage(x,y,radius,amount,spell,angle) {
    const hit = [...enemies];
    for (const e of hit) { if (dist2(x,y,e.x,e.y) <= radius*radius) damageEnemy(e, amount, spell.color, spell.slow || 0, angle); }
  }
  function chainDamage(first, amount, chainCount, color, slow) {
    let current = (first && first.hp > 0) ? first : nearestEnemy(500); if (!current) return; // first may be the fake no-enemy aim point from castSpell
    const hit = new Set();
    for (let i=0;i<chainCount;i++) {
      if (!current || hit.has(current)) break;
      hit.add(current); damageEnemy(current, amount * (1 - i * .12), color, slow);
      const remaining = enemies.filter((e) => e.hp > 0 && !hit.has(e));
      let next=null,best=180*180;
      for (const e of remaining) { const d=dist2(current.x,current.y,e.x,e.y); if(d<best){best=d;next=e;} }
      if (next) { effects.push({ type:"lightningLine", x:current.x,y:current.y,x2:next.x,y2:next.y,color,life:.18,maxLife:.18 }); }
      current = next;
    }
  }
  function addEffect(x,y,color,size,life,type) { effects.push({ x,y,color,size,life,maxLife:life,type }); }

  function update(dt) {
    if (mode !== "playing" || !mission || !player) return;
    elapsed += dt; castCooldown = Math.max(0, castCooldown - dt); shake = Math.max(0, shake - dt);
    player.mana = Math.min(player.maxMana, player.mana + dt * 14); player.invuln = Math.max(0, player.invuln - dt); player.shield = Math.max(0, player.shield - dt * 3); player.castPulse = Math.max(0, (player.castPulse || 0) - dt);

    const moveLen = Math.hypot(move.x, move.y); player.animPhase = (player.animPhase || 0) + dt * (moveLen > .05 ? 11 : 3);
    if (moveLen > .05) { const speed = player.speed; player.x += (move.x / Math.max(moveLen,1)) * speed * dt * Math.min(moveLen,1); player.y += (move.y / Math.max(moveLen,1)) * speed * dt * Math.min(moveLen,1); }
    // keep the wizard reachable on short landscape screens too
    const topBound = Math.min(player.r + 70, Math.max(player.r, H * .35));
    const bottomBound = Math.max(topBound, H - player.r - 110);
    player.x = Math.max(player.r, Math.min(W - player.r, player.x)); player.y = Math.max(topBound, Math.min(bottomBound, player.y));

    // Spawning
    if (mission.boss) {
      if (spawned === 0) { spawnEnemy("boss"); spawned = 1; }
    } else if (spawned < mission.kills) {
      spawnTimer -= dt;
      const activeLimit = Math.min(10, 3 + Math.floor(missionIndex / 3));
      if (spawnTimer <= 0 && enemies.filter(e=>e.hp>0).length < activeLimit) {
        spawnEnemy(); spawned++; spawnTimer = mission.rate || 1;
      }
    }

    // Enemies
    for (const e of enemies) {
      if (e.hp <= 0) { e.hitFlash = Math.max(0,e.hitFlash - dt); continue; }
      e.age = (e.age || 0) + dt; e.hitFlash = Math.max(0,e.hitFlash - dt); e.slowTimer = Math.max(0,e.slowTimer-dt); e.burnTimer = Math.max(0,e.burnTimer-dt);
      if (e.burnTimer > 0) { e.burnTick -= dt; if (e.burnTick <= 0) { e.burnTick=.5; e.hp -= 4; if(e.hp<=0) killEnemy(e); } }
      const dx = player.x - e.x; const dy=player.y-e.y; const d = Math.max(1,Math.hypot(dx,dy));
      const slowFactor = e.slowTimer > 0 ? .48 : 1;
      const travel = Math.max(0, Math.min(e.speed * slowFactor * dt, d - (e.r + player.r) + 4)); // stop at contact, don't stack on the wizard's center
      e.x += (dx/d) * travel; e.y += (dy/d) * travel;
      const hitR = e.r + player.r;
      if (d < hitR && player.invuln <= 0) {
        let damage = e.damage;
        if (player.shield > 0) { const blocked=Math.min(player.shield,damage); player.shield-=blocked; damage-=blocked; }
        player.hp -= damage; player.invuln=.55; shake=.12; beep(100,.05);
        if (player.hp <= 0) { player.hp=0; missionFailed(); return; }
      }
    }
    for (let i = 0; i < enemies.length; i++) for (let j = i + 1; j < enemies.length; j++) {
      const a = enemies[i], b = enemies[j]; if (a.hp <= 0 || b.hp <= 0) continue;
      const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, dd = dx * dx + dy * dy;
      if (dd > 0 && dd < rr * rr) { const dist = Math.sqrt(dd), push = (rr - dist) / 2, ux = dx / dist, uy = dy / dist; a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; }
    } // cheap separation: horde must not collapse into one blob
    enemies = enemies.filter((e)=>e.hp>0 || e.hitFlash>0);

    // Projectiles
    for (const p of projectiles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      let hitEnemy = null;
      for (const e of enemies) { if (e.hp > 0 && dist2(p.x,p.y,e.x,e.y) <= (p.r + e.r)*(p.r + e.r)) { hitEnemy=e; break; } }
      if (hitEnemy || p.life <= 0 || p.x < -50 || p.x > W+50 || p.y < -50 || p.y > H+50) {
        if (hitEnemy) {
          if (p.kind === "burst") { areaDamage(p.x,p.y,p.radius || 80,p.damage,p.spell || {color:p.color}, Math.atan2(p.vy,p.vx)); addEffect(p.x,p.y,p.color,p.radius || 80,.45,"burst"); }
          else { damageEnemy(hitEnemy,p.damage,p.color,p.slow || 0,Math.atan2(p.vy,p.vx)); }
        }
        p.life = -1;
      }
    }
    projectiles = projectiles.filter((p)=>p.life > 0);

    // Effects
    for (const fx of effects) fx.life -= dt;
    effects = effects.filter((fx)=>fx.life>0);

    if (kills >= mission.kills) missionComplete();
    updateHud();
  }

  function missionFailed() {
    mode = "endScreen"; showScreen("endScreen");
    $("endTitle").textContent = "Миссия провалена"; $("endText").textContent = "Академия пока не спасена. Попробуйте ещё раз.";
    $("nextBtn").textContent = "Заново"; $("nextBtn").onclick = () => startMission(missionIndex);
  }

  function missionComplete() {
    const idx = missionIndex;
    if (!progress.completed.includes(idx)) progress.completed.push(idx);
    progress.unlocked = Math.max(progress.unlocked, Math.min(MISSIONS.length, idx + 2)); saveProgress();
    showScreen("endScreen");
    if (idx === MISSIONS.length - 1) {
      $("endTitle").textContent = "Финальный босс побеждён!";
      $("endText").textContent = "Четыре мира спасены. Тёмный маг остановлен. Это original clean-room remake, а не копия оригинальной Magicka. Спасибо за игру.";
      $("nextBtn").textContent = "Карта мира"; $("nextBtn").onclick = showMap;
    } else {
      $("endTitle").textContent = "Миссия выполнена";
      $("endText").textContent = `${MISSIONS[idx].name}: ${kills}/${MISSIONS[idx].kills}. Новая миссия открыта.`;
      $("nextBtn").textContent = "Продолжить"; $("nextBtn").onclick = () => startMission(idx + 1);
    }
    soundChord([330,440,550,660], .18);
  }

  function showMap() { renderMissionGrid(); showScreen("worldMap"); }
  function updateHud() {
    if (!player) return;
    $("hpBar").style.transform = `scaleX(${Math.max(0,player.hp/player.maxHp)})`;
    $("hpText").textContent = Math.ceil(player.hp);
    $("manaBar").style.transform = `scaleX(${Math.max(0,player.mana/player.maxMana)})`;
    $("manaText").textContent = Math.ceil(player.mana);
    $("kills").textContent = mission ? `${kills} / ${mission.kills}` : "";
  }

  // ---------- Rendering ----------
  function draw() {
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = tilePattern || "#101621"; ctx.fillRect(0,0,W,H);
    drawVignette();
    if (mode === "menu" || mode === "worldMap") { drawMenuAmbient(); return; }

    let ox=0,oy=0; if(shake>0 && mode==="playing"){ ox=(Math.random()-.5)*8; oy=(Math.random()-.5)*8; } ctx.save(); ctx.translate(ox,oy); // shake decays only in update(): gate it or pause/end screens jitter forever

    drawArenaDecor();
    drawEffectsBelow();
    for (const e of enemies) drawEnemy(e); // includes 0.12s death-flash corpses (removed by the update filter)
    drawPlayer();
    drawProjectiles();
    drawEffectsAbove();
    ctx.restore();
  }

  function drawVignette() { const g=ctx.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.75); g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.55)"); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  function drawMenuAmbient() { for(let i=0;i<20;i++){ const x=(i*97 % Math.max(W,1)); const y=(i*53 % Math.max(H,1)); ctx.globalAlpha=.08; ctx.fillStyle=i%4===0?"#f4d58d":i%4===1?"#ff6b35":i%4===2?"#49a8ff":"#9a7a4d"; ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill(); } ctx.globalAlpha=1; }
  function drawArenaDecor() { ctx.strokeStyle="rgba(244,213,141,.08)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W,H)*.28,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="rgba(244,213,141,.045)";ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W,H)*.38,0,Math.PI*2);ctx.stroke(); }

  function drawPlayer() {
    if(!player) return; const p=player; const walking=Math.hypot(move.x,move.y)>.05;
    const bob=(walking ? Math.abs(Math.sin(p.animPhase || elapsed*5))*3.5 : Math.sin((p.animPhase || elapsed*3))*1.2);
    const sway=Math.sin(p.animPhase || elapsed*5)*.08; const castPulse=p.castPulse || 0; const scale=1+castPulse*.12;
    if(p.shield>0){ ctx.strokeStyle="rgba(154,122,77,.65)";ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r+9+p.shield*.03 + castPulse*5,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="rgba(244,213,141,.25)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,p.r+15+p.shield*.03,0,Math.PI*2);ctx.stroke(); }
    if(castPulse>0){ctx.strokeStyle=`rgba(244,213,141,${castPulse*1.5})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r+12+(1-castPulse)*24,0,Math.PI*2);ctx.stroke();}
    ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(p.x,p.y+p.r*.85,p.r*.9,p.r*.35,0,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(p.x,p.y+bob);ctx.rotate(sway);ctx.scale(scale,1/scale);
    ctx.fillStyle="#28314a";ctx.beginPath();ctx.moveTo(-p.r,p.r);ctx.lineTo(-p.r*.55,-p.r*.1);ctx.lineTo(p.r*.55,-p.r*.1);ctx.lineTo(p.r,p.r);ctx.closePath();ctx.fill();
    ctx.fillStyle="#f4d58d";ctx.beginPath();ctx.arc(0,-4,p.r*.62,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#182031";ctx.beginPath();ctx.arc(-5,-6,2,0,Math.PI*2);ctx.arc(5,-6,2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#6b4f9e";ctx.beginPath();ctx.moveTo(-p.r*.75,-2);ctx.lineTo(-p.r*.35,-p.r*1.45);ctx.lineTo(p.r*.35,-p.r*1.45);ctx.lineTo(p.r*.75,-2);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#f4d58d";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.r*.65,p.r*.4);ctx.lineTo(p.r*.65,-p.r*1.6);ctx.stroke();
    ctx.fillStyle="#f4d58d";ctx.fillRect(p.r*.45,p.r*.15,4,8);ctx.restore();
  }

  function drawEnemy(e) {
    const flash=e.hitFlash>0; const color=flash?"#ffffff":e.color; const slowed=e.slowTimer>0; const age=e.age || 0;
    const bob=Math.sin(age*7 + e.x*.02)*1.5; const sway=Math.sin(age*5 + e.y*.02)*.08; const hitScale=flash?1.12:1; const pulse=1+Math.sin(age*3)*.03;
    const ex=e.x, ey=e.y+bob;
    ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.8,e.r*.85,e.r*.3,0,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(ex,ey);ctx.rotate(sway);ctx.scale(hitScale*pulse,1/(hitScale*pulse)); // no ctx.filter: unsupported on older iOS Safari, flash color already shows the hit
    if(e.type==="skeleton"){ ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,e.r*.55,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(0,e.r*.5);ctx.lineTo(0,e.r);ctx.stroke();ctx.beginPath();ctx.moveTo(-e.r*.4,0);ctx.lineTo(e.r*.4,0);ctx.stroke(); }
    else if(e.type==="frost_wolf"){ ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,0,e.r,e.r*.55,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(e.r*.55,-3,e.r*.4,0,Math.PI*2);ctx.fill();ctx.strokeStyle="rgba(200,240,255,.65)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-e.r*.5,-2);ctx.lineTo(-e.r*.9,0);ctx.moveTo(-e.r*.5,2);ctx.lineTo(-e.r*.9,4);ctx.stroke(); }
    else if(e.type==="wisp"){ const glow=ctx.createRadialGradient(0,0,1,0,0,e.r*1.5);glow.addColorStop(0,"#fff3a0");glow.addColorStop(.45,color);glow.addColorStop(1,"rgba(255,107,53,0)");ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,e.r*1.35,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff3a0";ctx.beginPath();ctx.arc(0,0,e.r*.35,0,Math.PI*2);ctx.fill(); }
    else { ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,e.r,0,Math.PI*2);ctx.fill();if(e.type==="troll"||e.type==="orc"){ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.arc(-e.r*.3,-e.r*.2,e.r*.12,0,Math.PI*2);ctx.arc(e.r*.3,-e.r*.2,e.r*.12,0,Math.PI*2);ctx.fill();} }
    ctx.restore();
    if(e.type==="boss"){ ctx.strokeStyle="#f4d58d";ctx.lineWidth=3;ctx.beginPath();ctx.arc(ex,ey,e.r+5 + Math.sin(age*4)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#171223";ctx.fillRect(ex-e.r*.45,ey-5,e.r*.9,4);ctx.fillStyle="#ff6b35";ctx.fillRect(ex-e.r*.45,ey-5,e.r*.9*(e.hp/e.maxHp),4); }
    if(slowed){ ctx.strokeStyle="rgba(73,168,255,.6)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(ex,ey,e.r+3,0,Math.PI*2);ctx.stroke(); }
    if(flash){ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(ex,ey,e.r+5,0,Math.PI*2);ctx.stroke();}
    // HP bar
    const w=e.r*2;ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(ex-e.r,ey-e.r-9,w,4);ctx.fillStyle="#d86b76";ctx.fillRect(ex-e.r,ey-e.r-9,w*Math.max(0,e.hp/e.maxHp),4);
  }

  function drawProjectiles() { for(const p of projectiles){ ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0; } }

  function drawEffectsBelow() { for(const fx of effects){ if(fx.type==="quake"||fx.type==="shield"||fx.type==="storm") drawRing(fx); } }
  function drawEffectsAbove() { for(const fx of effects){ if(fx.type==="hit"||fx.type==="death"||fx.type==="burst"||fx.type==="chain") drawBurst(fx); if(fx.type==="lightningLine"||fx.type==="spark"){ctx.strokeStyle=fx.color;ctx.globalAlpha=fx.life/fx.maxLife;ctx.lineWidth=fx.type==="spark"?2:2;ctx.beginPath();const t=1-fx.life/fx.maxLife;if(fx.type==="spark"){ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.x + (fx.x2-fx.x)*t,fx.y + (fx.y2-fx.y)*t);}else{ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.x2,fx.y2);}ctx.stroke();ctx.globalAlpha=1;} } }
  function drawRing(fx) { const t=1-fx.life/fx.maxLife;ctx.globalAlpha=fx.life/fx.maxLife;ctx.strokeStyle=fx.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.size||60)*(.4+t*.6),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1; }
  function drawBurst(fx) { const t=1-fx.life/fx.maxLife;ctx.globalAlpha=fx.life/fx.maxLife;ctx.strokeStyle=fx.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.size||30)*t,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1; }

  function loop(now) { const dt=Math.min(.033,(now-last)/1000); last=now; update(dt); draw(); requestAnimationFrame(loop); }

  // ---------- Sound ----------
  function audio() { if(!audioCtx){ try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){} } if(audioCtx && audioCtx.state==="suspended") audioCtx.resume(); return audioCtx; }
  function beep(freq,duration) { const a=audio();if(!a)return; try{const o=a.createOscillator();const g=a.createGain();o.frequency.value=freq;o.type="sine";g.gain.value=.05;o.connect(g);g.connect(a.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,a.currentTime+duration);o.stop(a.currentTime+duration);}catch(e){} }
  function soundChord(freqs,duration){ freqs.forEach((f,i)=>setTimeout(()=>beep(f,duration),i*30)); }

  // ---------- iPhone controls ----------
  const joystick=$("joystick"), stick=$("stick");
  function setJoy(clientX,clientY){ const r=joystick.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2; let dx=clientX-cx,dy=clientY-cy; const max=r.width/2-24; const len=Math.hypot(dx,dy); if(len>max){dx=dx/len*max;dy=dy/len*max;} stick.style.transform=`translate(${dx}px,${dy}px)`; move.x=dx/max;move.y=dy/max; }
  function resetJoy(){ joy.active=false;joy.id=null;move={x:0,y:0};stick.style.transform="translate(0,0)"; }
  joystick.addEventListener("pointerdown",(ev)=>{ev.preventDefault();joy.active=true;joy.id=ev.pointerId;try{joystick.setPointerCapture(ev.pointerId);}catch(err){}setJoy(ev.clientX,ev.clientY);});
  joystick.addEventListener("pointermove",(ev)=>{if(!joy.active||joy.id!==ev.pointerId)return;ev.preventDefault();setJoy(ev.clientX,ev.clientY);});
  joystick.addEventListener("pointerup",(ev)=>{if(joy.id===ev.pointerId)resetJoy();}); joystick.addEventListener("pointercancel",resetJoy); joystick.addEventListener("lostpointercapture",resetJoy);
  $("castBtn").addEventListener("pointerdown",(ev)=>{ev.preventDefault();castSpell();});
  $("clearRunes").addEventListener("click",clearRunes); $("pauseBtn").addEventListener("click",()=>{if(mode==="playing")showScreen("pauseScreen");});
  $("startBtn").addEventListener("click",showMap); $("backMenuBtn").addEventListener("click",()=>showScreen("menu")); $("resetBtn").addEventListener("click",resetProgress);
  $("endMapBtn").addEventListener("click",showMap); $("resumeBtn").addEventListener("click",()=>showScreen(null)); $("restartBtn").addEventListener("click",()=>startMission(missionIndex)); $("pauseMapBtn").addEventListener("click",showMap);
  document.addEventListener("keydown",(ev)=>{ if(ev.key===" "){ev.preventDefault();castSpell();} if(ev.key==="Escape"&&mode==="playing")showScreen("pauseScreen"); }); // preventDefault: space must not re-click a focused rune button

  // iOS WebView: prevent accidental gestures while playing
  document.addEventListener("gesturestart",(e)=>e.preventDefault()); document.addEventListener("dblclick",(e)=>e.preventDefault());

  renderRuneButtons(); renderMissionGrid(); updateSpellUI(); resize(); showScreen("menu"); requestAnimationFrame(loop); window.addEventListener("resize",resize); window.addEventListener("orientationchange",()=>setTimeout(resize,250));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
})();
