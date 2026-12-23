// ============================================================================
// SKY LEGENDS 3D - MAIN GAME LOOP, REALISTIC CRASH PHYSICS & MODES (game.js)
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  'use strict';

  if (!window.SkyModels || !window.SkyAudio || !window.SkySystems) {
    alert('必要なJSファイル（models.js / sound.js / systems.js）が読み込めませんでした。');
    return;
  }

  const { AIRCRAFT_SPECS, AircraftBuilder, WorldBuilder, getTerrainHeight } = window.SkyModels;
  const sfx = window.SkyAudio;
  const { AI_DIFFICULTIES, CarrierEntity, AircraftEntity, CombatSystem, FlightController, HUDRenderer } = window.SkySystems;

  // --------------------------------------------------------------------------
  // 1. THREE.JS SCENE, LIGHTING & SKY DOME
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x70a5d8);
  scene.fog = new THREE.FogExp2(0x8bb8e0, 0.00016);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.35, 16000);
  scene.add(new THREE.HemisphereLight(0xdff0ff, 0x32506d, 0.95));

  const sunLight = new THREE.DirectionalLight(0xfff4de, 1.55);
  sunLight.position.set(1600, 2400, 1200);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -2400;
  sunLight.shadow.camera.right = 2400;
  sunLight.shadow.camera.top = 2400;
  sunLight.shadow.camera.bottom = -2400;
  sunLight.shadow.camera.near = 100;
  sunLight.shadow.camera.far = 6500;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x90c8ff, 0.45);
  rimLight.position.set(-1200, 500, -1400);
  scene.add(rimLight);

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 4; skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const grad = sctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#133a72'); grad.addColorStop(0.45, '#4b86c6');
  grad.addColorStop(0.62, '#a7cde8'); grad.addColorStop(1.0, '#cfe5f5');
  sctx.fillStyle = grad; sctx.fillRect(0, 0, 4, 256);
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(12000, 24, 16),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCanvas), side: THREE.BackSide, fog: false })
  ));

  const hangarGroup = new THREE.Group();
  const battleGroup = new THREE.Group();
  scene.add(hangarGroup);
  scene.add(battleGroup);

  const hangarPlatform = new THREE.Mesh(
    new THREE.CylinderGeometry(23.5, 24.5, 0.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x263140, metalness: 0.5, roughness: 0.6 })
  );
  hangarPlatform.position.y = -2.4;
  hangarPlatform.receiveShadow = true;
  hangarGroup.add(hangarPlatform);

  const hangarRing = new THREE.Mesh(
    new THREE.RingGeometry(22.8, 23.3, 48),
    new THREE.MeshBasicMaterial({ color: 0xf0a500, side: THREE.DoubleSide })
  );
  hangarRing.rotation.x = -Math.PI / 2;
  hangarRing.position.y = -2.14;
  hangarGroup.add(hangarRing);

  WorldBuilder.build(battleGroup);

  const capZonesGroup = new THREE.Group();
  battleGroup.add(capZonesGroup);
  const capZones = [
    { id: 'A', pos: new THREE.Vector3(-1200, 420, -450), radius: 360, owner: 0, progress: 0 },
    { id: 'B', pos: new THREE.Vector3(0, 460, 0),       radius: 380, owner: 0, progress: 0 },
    { id: 'C', pos: new THREE.Vector3(1200, 420, 450),   radius: 360, owner: 0, progress: 0 }
  ];
  const capVisuals = [];
  capZones.forEach(cz => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.20, side: THREE.DoubleSide, depthWrite: false });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(cz.radius, cz.radius, 950, 40, 1, true), mat);
    cyl.position.set(cz.pos.x, 475, cz.pos.z);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(cz.radius - 10, cz.radius, 48), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(cz.pos.x, cz.pos.y, cz.pos.z);
    capZonesGroup.add(cyl, ring);
    capVisuals.push({ cz, mat, ringMat });
  });

  // --------------------------------------------------------------------------
  // 2. HANGAR UI MANAGEMENT
  // --------------------------------------------------------------------------
  let mode = 'hangar';
  let gameMode = 'CONQUEST';
  let selectedId = 'a6m5';
  let selectedLiveryIdx = 0;
  let aiDifficulty = 'VETERAN';
  let hangarPreviewModel = null;
  let hangarRotY = -0.65;
  let hangarRotX = 0.22;
  let hangarBayTarget = 0;
  let hangarBayOpen = 0;
  let isDraggingHangar = false;
  let lastMouse = { x: 0, y: 0 };

  const listEl = document.getElementById('aircraft-list');
  Object.values(AIRCRAFT_SPECS).forEach(spec => {
    const card = document.createElement('div');
    card.className = 'aircraft-card' + (spec.id === selectedId ? ' active' : '');
    card.dataset.id = spec.id;
    const isBomber = spec.category === 'BOMBER';
    card.innerHTML = `
      <div>
        <div class="card-name">${spec.shortName}</div>
        <div class="card-nation">${spec.nation} (${spec.dimensions.span}m)</div>
      </div>
      <div class="card-role ${isBomber ? 'bomber' : ''}">${isBomber ? (spec.id === 'ju87b2' ? '急降下爆撃' : '4発重爆') : spec.role.split('/')[0]}</div>
    `;
    card.addEventListener('click', () => { selectedLiveryIdx = 0; selectAircraft(spec.id); });
    listEl.appendChild(card);
  });

  document.querySelectorAll('#mode-btns .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      gameMode = btn.dataset.mode;
      document.querySelectorAll('#mode-btns .opt-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  document.querySelectorAll('#diff-btns .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      aiDifficulty = btn.dataset.diff;
      document.querySelectorAll('#diff-btns .opt-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  const bayPreviewBtn = document.getElementById('btn-bay-preview');
  bayPreviewBtn.addEventListener('click', () => {
    hangarBayTarget = hangarBayTarget > 0.5 ? 0 : 1;
    bayPreviewBtn.textContent = hangarBayTarget > 0.5 ? '💣 爆弾倉を閉じる' : '💣 爆弾倉を展開して確認';
    sfx.playTone(hangarBayTarget ? 480 : 360, 0.10);
  });

  function selectAircraft(id) {
    selectedId = id;
    const spec = AIRCRAFT_SPECS[id];
    if (selectedLiveryIdx >= spec.liveries.length) selectedLiveryIdx = 0;

    document.querySelectorAll('.aircraft-card').forEach(el => el.classList.toggle('active', el.dataset.id === id));
    document.getElementById('spec-name').textContent = spec.name;
    document.getElementById('spec-sub').textContent = `${spec.nation}  |  ${spec.role}`;
    document.getElementById('spec-dim').textContent =
      `実寸サイズ — 翼幅: ${spec.dimensions.span.toFixed(2)}m | 全長: ${spec.dimensions.length.toFixed(2)}m | 全高: ${spec.dimensions.height.toFixed(2)}m`;
    document.getElementById('spec-desc').textContent = spec.desc;
    document.getElementById('spec-arms').innerHTML = spec.armsText.replace('\n', '<br>');

    ['speed', 'turn', 'climb', 'hp', 'fire'].forEach(k => {
      document.getElementById('val-' + k).textContent = spec.stats[k] + ' / 100';
      document.getElementById('bar-' + k).style.width = spec.stats[k] + '%';
    });

    const lBox = document.getElementById('livery-btns');
    lBox.innerHTML = '';
    spec.liveries.forEach((liv, idx) => {
      const btn = document.createElement('button');
      btn.className = 'livery-btn' + (idx === selectedLiveryIdx ? ' active' : '');
      btn.textContent = liv.label;
      btn.addEventListener('click', () => { selectedLiveryIdx = idx; selectAircraft(id); });
      lBox.appendChild(btn);
    });

    hangarBayTarget = 0;
    hangarBayOpen = 0;
    bayPreviewBtn.style.display = spec.bombs ? 'block' : 'none';
    bayPreviewBtn.textContent = '💣 爆弾倉を展開して確認';

    if (hangarPreviewModel) hangarGroup.remove(hangarPreviewModel.mesh);
    hangarPreviewModel = AircraftBuilder.build(spec, spec.liveries[selectedLiveryIdx]);
    hangarPreviewModel.mesh.position.set(0, 0.25, 0);
    hangarGroup.add(hangarPreviewModel.mesh);
  }
  selectAircraft('a6m5');

  canvas.addEventListener('mousedown', e => {
    if (mode === 'hangar') { isDraggingHangar = true; lastMouse = { x: e.clientX, y: e.clientY }; }
  });
  window.addEventListener('mouseup', () => isDraggingHangar = false);
  window.addEventListener('mousemove', e => {
    if (mode === 'hangar' && isDraggingHangar) {
      hangarRotY += (e.clientX - lastMouse.x) * 0.008;
      hangarRotX = THREE.MathUtils.clamp(hangarRotX + (e.clientY - lastMouse.y) * 0.006, -0.20, 0.85);
      lastMouse = { x: e.clientX, y: e.clientY };
    }
  });

  document.getElementById('audio-btn').addEventListener('click', () => {
    const isMuted = sfx.toggleMute();
    document.getElementById('audio-btn').textContent = isMuted ? '🔇 SOUND: OFF' : '🔊 SOUND: ON';
  });

  // --------------------------------------------------------------------------
  // 3. BATTLE STATE, FX, REALISTIC CRASH SEQUENCE & LIFECYCLE
  // --------------------------------------------------------------------------
  const hudCanvas = document.getElementById('hud-overlay');
  const hctx = hudCanvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimap');
  const mctx = minimapCanvas.getContext('2d');

  function resizeAll() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    hudCanvas.width = window.innerWidth;
    hudCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeAll);
  resizeAll();

  const particleGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const debrisGeo = new THREE.BoxGeometry(1.2, 0.08, 0.7);
  const MAX_PARTICLES = 400;

  const battleState = {
    gameMode: 'CONQUEST',
    planes: [], bullets: [], bombs: [], particles: [], debris: [], rings: [],
    carriers: [], capZones,
    player: null, target: null,
    allyScore: 0, enemyScore: 0,
    allyReserves: 5, enemyReserves: 5,
    timeLeft: 360,
    stats: { kills: 0, damage: 0, crits: 0, extra: 0 },
    aimQuat: new THREE.Quaternion(),
    freeCamYaw: 0, freeCamPitch: 0,
    keys: {}, mouseFiring: false, zooming: false,
    firstPerson: false, spectateIdx: 0, spectateTarget: null,
    pointerLocked: false, screenCursor: { x: 0, y: 0 },
    camPos: new THREE.Vector3(),
    fx: null
  };

  function spawnParticle(pos, vel, color, size, life, grow = 1.02) {
    if (battleState.particles.length >= MAX_PARTICLES) {
      const oldest = battleState.particles.shift();
      battleGroup.remove(oldest.mesh);
      oldest.mesh.material.dispose();
    }
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88, depthWrite: false });
    const mesh = new THREE.Mesh(particleGeo, mat);
    mesh.position.copy(pos); mesh.scale.setScalar(size);
    battleGroup.add(mesh);
    battleState.particles.push({ mesh, vel, life, maxLife: life, grow });
  }

  function spawnDebris(pos, baseVel, colorHex) {
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.6, metalness: 0.4 });
    const mesh = new THREE.Mesh(debrisGeo, mat);
    mesh.position.copy(pos); mesh.rotation.set(Math.random()*6, Math.random()*6, Math.random()*6);
    battleGroup.add(mesh);
    const vel = baseVel.clone().add(new THREE.Vector3((Math.random()-0.5)*50, Math.random()*30, (Math.random()-0.5)*50));
    const rotVel = new THREE.Vector3((Math.random()-0.5)*10, (Math.random()-0.5)*10, (Math.random()-0.5)*10);
    battleState.debris.push({ mesh, vel, rotVel, life: 4.0 });
  }

  function spawnSplashRing(x, z, scaleStart = 1.0) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(4 * scaleStart, 14 * scaleStart, 32), mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 2.5, z);
    battleGroup.add(mesh);
    battleState.rings.push({ mesh, life: 1.8, maxLife: 1.8 });
  }

  function addFeed(text, color = '#e8eef7') {
    const feed = document.getElementById('kill-feed');
    const div = document.createElement('div');
    div.className = 'feed-item'; div.style.borderRightColor = color; div.innerHTML = text;
    feed.prepend(div);
    while (feed.children.length > 5) feed.lastChild.remove();
    setTimeout(() => div.remove(), 6500);
  }

  function addRibbon(title, icon) {
    const bar = document.getElementById('ribbon-bar');
    const div = document.createElement('div');
    div.className = 'ribbon-item'; div.innerHTML = `<span>${icon}</span><span>${title}</span>`;
    bar.prepend(div);
    while (bar.children.length > 4) bar.lastChild.remove();
    setTimeout(() => div.remove(), 3500);
  }

  function addAlert(text, color = '#facc15') {
    const box = document.getElementById('center-alerts');
    const div = document.createElement('div');
    div.className = 'alert-msg'; div.style.color = color; div.textContent = text;
    box.appendChild(div);
    setTimeout(() => div.remove(), 2400);
  }

  function startDying(victim, killer, immediateImpact = false) {
    if (victim.state !== 'ALIVE') return;
    victim.hp = 0;
    victim.state = 'DYING';
    victim.dyingTimer = 7.5;
    victim.crashBlastTick = 0.6;
    victim.dyingPropSpeed = 28;
    victim.midAirExplodeTimer = (!immediateImpact && Math.random() < 0.45) ? (1.1 + Math.random() * 2.3) : -1;

    victim.crashVel.copy(victim.getForward()).multiplyScalar(victim.speed);
    const patterns = ['SPIRAL_DIVE', 'WING_ROLL', 'FLAT_SPIN'];
    victim.crashPattern = patterns[Math.floor(Math.random() * patterns.length)];
    const dir = Math.random() < 0.5 ? 1 : -1;
    victim.crashRollRate = dir * (victim.crashPattern === 'WING_ROLL' ? (1.8 + Math.random() * 1.4) : (0.55 + Math.random() * 0.4));
    victim.crashYawRate = dir * (victim.crashPattern === 'FLAT_SPIN' ? (1.6 + Math.random() * 0.9) : (0.35 + Math.random() * 0.25));

    for (let i = 0; i < 12; i++) {
      const v = victim.crashVel.clone().multiplyScalar(0.3).add(new THREE.Vector3((Math.random()-0.5)*42, (Math.random()-0.5)*32, (Math.random()-0.5)*42));
      spawnParticle(victim.mesh.position, v, i % 2 ? 0xff6b00 : 0x222222, 3.4, 0.95, 1.03);
    }
    for (let d = 0; d < 4; d++) spawnDebris(victim.mesh.position, victim.crashVel.clone().multiplyScalar(0.45), victim.livery.top);

    if (battleState.gameMode === 'CONQUEST') {
      if (victim.team === -1) battleState.allyScore += 100;
      else battleState.enemyScore += 100;
    }

    const kName = killer ? killer.name : '対空砲火/地形';
    addFeed(`${kName} ✈撃墜 ${victim.name}`, victim.team === -1 ? '#46c8ff' : '#ff4b4b');
    if (killer && killer.isPlayer) { battleState.stats.kills++; addRibbon('敵機撃墜！', '💥'); sfx.playExplosion(false); }
    else if (victim.isPlayer) { sfx.playExplosion(false); addAlert(immediateImpact ? '激突大破！' : '撃墜されました！', '#ef4444'); }
    if (immediateImpact) finishCrash(victim, false);
  }

  function explodeMidAir(p) {
    const pos = p.mesh.position.clone();
    const isHeavy = p.spec.category === 'BOMBER';
    const count = isHeavy ? 28 : 20;

    for (let i = 0; i < count; i++) {
      const v = p.crashVel.clone().multiplyScalar(0.25).add(
        new THREE.Vector3((Math.random() - 0.5) * 85, (Math.random() - 0.5) * 75, (Math.random() - 0.5) * 85)
      );
      spawnParticle(pos, v, i % 3 === 0 ? 0xffbe0b : (i % 3 === 1 ? 0xff5400 : 0x1e2024), isHeavy ? 7.5 : 5.2, 1.35, 1.035);
    }
    for (let d = 0; d < (isHeavy ? 14 : 9); d++) {
      spawnDebris(pos, p.crashVel.clone().multiplyScalar(0.35), d % 2 ? p.livery.top : 0x1c2128);
    }

    const mat = new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(2, 9, 28), mat);
    ring.position.copy(pos);
    ring.lookAt(battleState.camPos);
    battleGroup.add(ring);
    battleState.rings.push({ mesh: ring, life: 0.75, maxLife: 0.75 });

    if (p.isPlayer || pos.distanceTo(battleState.player.mesh.position) < 2200) sfx.playExplosion(true);
    if (p.isPlayer) addAlert('空中爆散！', '#ef4444');
    finishCrash(p, true);
  }

  function updateDyingPlane(p, dt) {
    p.dyingTimer -= dt;
    if (p.midAirExplodeTimer > 0) {
      p.midAirExplodeTimer -= dt;
      if (p.midAirExplodeTimer <= 0) { explodeMidAir(p); return; }
    }

    p.crashVel.y -= 26.0 * dt;
    p.crashVel.multiplyScalar(1 - 0.16 * dt);

    if (p.crashPattern === 'SPIRAL_DIVE') {
      p.crashVel.addScaledVector(p.getRight(), Math.sign(p.crashRollRate) * 18.0 * dt);
    }
    p.mesh.position.addScaledVector(p.crashVel, dt);

    if (p.crashVel.lengthSq() > 10) {
      const velDir = p.crashVel.clone().normalize();
      if (p.crashPattern === 'FLAT_SPIN') {
        velDir.y = Math.min(-0.45, velDir.y);
        velDir.normalize();
      }
      const alignQ = new THREE.Quaternion().setFromUnitVectors(p.getForward(), velDir);
      p.mesh.quaternion.slerp(alignQ.multiply(p.mesh.quaternion), Math.min(1, 2.4 * dt));
    }

    if (p.crashPattern === 'WING_ROLL') {
      p.mesh.rotateZ(p.crashRollRate * dt);
    } else if (p.crashPattern === 'SPIRAL_DIVE') {
      p.mesh.rotateZ(p.crashRollRate * 0.65 * dt);
      p.mesh.rotateY(p.crashYawRate * dt);
    } else {
      p.mesh.rotateY(p.crashYawRate * dt);
      p.mesh.rotateZ(Math.sin(p.dyingTimer * 4) * 0.6 * dt);
    }

    p.dyingPropSpeed = Math.max(2, p.dyingPropSpeed - 6.0 * dt);
    p.model.props.forEach(pr => pr.rotation.z += p.dyingPropSpeed * dt);

    const smokeOrigin = p.mesh.position.clone().addScaledVector(p.getForward(), -1.2);
    spawnParticle(smokeOrigin, new THREE.Vector3((Math.random()-0.5)*3, 4, (Math.random()-0.5)*3), 0x181a1f, p.spec.category === 'BOMBER' ? 4.2 : 2.6, 2.2, 1.022);
    if (Math.random() < 0.75) {
      spawnParticle(smokeOrigin, new THREE.Vector3((Math.random()-0.5)*5, 2, (Math.random()-0.5)*5), Math.random() < 0.6 ? 0xff5400 : 0xffbe0b, p.spec.category === 'BOMBER' ? 3.2 : 2.0, 0.45, 1.02);
    }

    p.crashBlastTick -= dt;
    if (p.crashBlastTick <= 0) {
      p.crashBlastTick = 1.0 + Math.random() * 1.0;
      spawnParticle(p.mesh.position, new THREE.Vector3(0, 5, 0), 0xff7b00, 4.0, 0.38, 1.05);
      spawnDebris(p.mesh.position, p.crashVel.clone().multiplyScalar(0.35), p.livery.top);
    }

    const groundH = getTerrainHeight(p.mesh.position.x, p.mesh.position.z);
    if (p.mesh.position.y <= groundH + 4 || p.dyingTimer <= 0) finishCrash(p, false);
  }

  function finishCrash(p, midAir = false) {
    p.mesh.visible = false;
    if (!midAir) {
      const groundH = getTerrainHeight(p.mesh.position.x, p.mesh.position.z);
      const hitSea = groundH <= 1 && p.mesh.position.y <= 14;
      const hitLand = groundH > 1 && p.mesh.position.y <= groundH + 8;
      const pos = p.mesh.position.clone(); pos.y = Math.max(groundH + 2, pos.y);
      if (hitSea) {
        spawnSplashRing(pos.x, pos.z, p.spec.category === 'BOMBER' ? 2.1 : 1.0);
        for (let i = 0; i < 22; i++) {
          const upVel = new THREE.Vector3((Math.random()-0.5)*34, 24 + Math.random()*52, (Math.random()-0.5)*34);
          spawnParticle(pos, upVel, i < 15 ? (i % 2 ? 0xe0f2fe : 0xbae6fd) : (i % 2 ? 0xff5400 : 0x262626), 4.5 + Math.random()*2.5, 1.45, 1.025);
        }
        if (p.isPlayer || pos.distanceTo(battleState.player.mesh.position) < 1600) sfx.playExplosion(true);
      } else {
        for (let i = 0; i < 18; i++) {
          const v = new THREE.Vector3((Math.random()-0.5)*46, (hitLand ? 16 : 0) + Math.random()*38, (Math.random()-0.5)*46);
          spawnParticle(pos, v, i % 2 ? 0xff5400 : (hitLand ? 0x57534e : 0x222222), 4.8, 1.35, 1.04);
        }
        if (p.isPlayer || pos.distanceTo(battleState.player.mesh.position) < 1600) sfx.playExplosion(false);
      }
    }

    if (battleState.gameMode === 'SKIRMISH') {
      if (p.team === 1) { if (battleState.allyReserves > 0) { battleState.allyReserves--; p.state = 'DEAD'; p.respawnTimer = 4.2; } else p.state = 'ELIMINATED'; }
      else { if (battleState.enemyReserves > 0) { battleState.enemyReserves--; p.state = 'DEAD'; p.respawnTimer = 4.5; } else p.state = 'ELIMINATED'; }
    } else if (battleState.gameMode === 'DEFENSE') {
      const teamCarrier = battleState.carriers.find(c => c.team === p.team);
      if (teamCarrier && teamCarrier.isOperational()) {
        p.state = 'DEAD'; p.respawnTimer = 5.0;
        if (p.isPlayer) addAlert('5秒後に空母上空から再発進します…', '#facc15');
      } else {
        p.state = 'ELIMINATED';
        if (p.isPlayer) addAlert('味方空母が撃沈されているため再出撃不可！観戦中…', '#ef4444');
      }
    } else {
      p.state = 'DEAD'; p.respawnTimer = 5.0;
      if (p.isPlayer) addAlert('5秒後に再出撃します…', '#facc15');
    }
  }

  function respawnPlane(p) {
    if (battleState.gameMode === 'DEFENSE') {
      const teamCarrier = battleState.carriers.find(c => c.team === p.team);
      if (!teamCarrier || !teamCarrier.isOperational()) {
        p.state = 'ELIMINATED';
        if (p.isPlayer) addAlert('味方空母が喪失したため再出撃不可！', '#ef4444');
        return;
      }
    }

    p.state = 'ALIVE'; p.hp = p.maxHp; p.modules = { engine: 100, wing: 100, ctrl: 100 };
    p.onFire = 0; p.gunHeat = 0; p.overheated = false;
    p.midAirExplodeTimer = -1; p.oobAlertTimer = 0;
    p.bombsLeft = p.bombMax; p.bombReloadTimer = 0;
    p.bombBayOpen = 0; p.bombBayTarget = 0; p.bombBayManual = false; p.pendingBombDrop = false;
    p.speed = p.spec.maxSpeed * 0.78;
    p.mesh.visible = true;

    if (battleState.gameMode === 'DEFENSE') {
      const teamCarrier = battleState.carriers.find(c => c.team === p.team);
      p.mesh.position.set(teamCarrier.mesh.position.x + (Math.random() - 0.5) * 260, 520, teamCarrier.mesh.position.z + (p.team === 1 ? 120 : -120));
    } else {
      const zPos = p.team === 1 ? 2150 : -2150;
      p.mesh.position.set((Math.random() - 0.5) * 900, 620, zPos);
    }
    p.mesh.rotation.set(0, p.team === 1 ? 0 : Math.PI, 0);
    if (p.isPlayer) {
      battleState.aimQuat.identity();
      battleState.spectateTarget = null;
      document.getElementById('spectator-banner').style.display = 'none';
      addAlert('戦線復帰！', '#46c8ff');
    }
  }

  battleState.fx = { spawnParticle, spawnDebris, spawnSplashRing, addFeed, addRibbon, addAlert, startDying };

  function startBattle() {
    mode = 'battle';
    battleState.gameMode = gameMode;
    document.getElementById('hangar-ui').style.display = 'none';
    document.getElementById('result-modal').style.display = 'none';
    document.getElementById('battle-hud').style.display = 'block';
    hangarGroup.visible = false;
    battleGroup.visible = true;

    try { canvas.requestPointerLock(); } catch(e) {}

    battleState.planes.forEach(p => p.destroyMesh());
    battleState.carriers.forEach(c => c.destroyMesh());
    battleState.bullets.forEach(b => battleGroup.remove(b.mesh));
    battleState.bombs.forEach(bm => battleGroup.remove(bm.mesh));
    battleState.particles.forEach(pt => { battleGroup.remove(pt.mesh); pt.mesh.material.dispose(); });
    battleState.debris.forEach(db => { battleGroup.remove(db.mesh); db.mesh.material.dispose(); });
    battleState.rings.forEach(rg => { battleGroup.remove(rg.mesh); rg.mesh.geometry.dispose(); rg.mesh.material.dispose(); });
    WorldBuilder.animatedNodes = [];

    battleState.planes = []; battleState.carriers = [];
    battleState.bullets = []; battleState.bombs = [];
    battleState.particles = []; battleState.debris = []; battleState.rings = [];
    battleState.allyScore = 0; battleState.enemyScore = 0;
    battleState.allyReserves = 5; battleState.enemyReserves = 5;
    battleState.timeLeft = 360;
    battleState.stats = { kills: 0, damage: 0, crits: 0, extra: 0 };
    battleState.target = null;
    battleState.firstPerson = false;
    battleState.spectateIdx = 0;
    battleState.spectateTarget = null;
    document.getElementById('spectator-banner').style.display = 'none';
    document.getElementById('kill-feed').innerHTML = '';
    document.getElementById('ribbon-bar').innerHTML = '';

    capZonesGroup.visible = (gameMode === 'CONQUEST');
    document.getElementById('cap-row').style.display = (gameMode === 'CONQUEST') ? 'flex' : 'none';
    document.getElementById('score-bars-wrap').style.display = (gameMode === 'SKIRMISH') ? 'none' : 'flex';
    document.getElementById('hud-mode-lbl').textContent =
      gameMode === 'CONQUEST' ? '占領戦' : gameMode === 'SKIRMISH' ? '遭遇戦' : '防衛戦(空母)';
    capZones.forEach(c => { c.owner = 0; c.progress = 0; });

    if (gameMode === 'DEFENSE') {
      battleState.carriers.push(
        new CarrierEntity('us', 1, '味方空母 CV-9', 0, 1750, 0, battleGroup),
        new CarrierEntity('jp', -1, '敵空母 翔鶴型', 0, -1750, Math.PI, battleGroup)
      );
    }

    const fighterIds = ['a6m5', 'p51d', 'bf109g6', 'spitfire9'];
    const playerSpec = AIRCRAFT_SPECS[selectedId];
    const playerLiv = playerSpec.liveries[selectedLiveryIdx];
    const skillProf = AI_DIFFICULTIES[aiDifficulty];

    const player = new AircraftEntity(playerSpec, playerLiv, 1, true, 'YOU (' + playerSpec.shortName + ')', new THREE.Vector3(0, 620, 2150), 0, skillProf, battleGroup);
    battleState.player = player;
    battleState.planes.push(player);
    battleState.aimQuat.identity();
    battleState.camPos.copy(player.mesh.position).add(new THREE.Vector3(0, 6, 30));
    document.getElementById('bomb-box').style.display = playerSpec.bombs ? 'flex' : 'none';

    const allyNames = ['隼-2', 'Stuka-3', 'Superfort-4', '疾風-5'];
    for (let i = 0; i < 4; i++) {
      let spId = fighterIds[(i + 1) % fighterIds.length];
      if (gameMode === 'DEFENSE') {
        if (i === 1) spId = 'ju87b2';
        if (i === 2) spId = 'b29';
      }
      const sp = AIRCRAFT_SPECS[spId], liv = sp.liveries[i % sp.liveries.length];
      battleState.planes.push(new AircraftEntity(sp, liv, 1, false, allyNames[i], new THREE.Vector3((i - 1.5) * 260, 580 + i * 35, 2220), 0, skillProf, battleGroup));
    }

    const enemyNames = ['Rot-1', 'Stuka-2', 'Shinzan-3', 'Blitz-4', 'Superfort-5'];
    for (let i = 0; i < 5; i++) {
      let spId = fighterIds[(i + 2) % fighterIds.length];
      if (gameMode === 'DEFENSE') {
        if (i === 1) spId = 'ju87b2';
        if (i === 2) spId = 'g5n2';
        if (i === 4) spId = 'b29';
      }
      const sp = AIRCRAFT_SPECS[spId], liv = sp.liveries[(i + 1) % sp.liveries.length];
      battleState.planes.push(new AircraftEntity(sp, liv, -1, false, enemyNames[i], new THREE.Vector3((i - 2) * 260, 600 + (i % 2) * 55, -2150), Math.PI, skillProf, battleGroup));
    }

    sfx.startEngine(playerSpec);
    if (gameMode === 'CONQUEST') addAlert('占領戦：エリア A・B・C の制空権を確保せよ！', '#46c8ff');
    else if (gameMode === 'SKIRMISH') addAlert('遭遇戦：敵航空隊（計10機）をすべて殲滅せよ！', '#46c8ff');
    else addAlert('防衛戦：空母を守れ！濃厚な対空弾幕を突破し敵空母を撃沈せよ！', '#f0a500');
  }

  document.getElementById('btn-sortie').addEventListener('click', startBattle);
  document.getElementById('btn-hangar').addEventListener('click', () => {
    mode = 'hangar'; sfx.stopEngine();
    if (document.pointerLockElement) document.exitPointerLock();
    document.getElementById('result-modal').style.display = 'none';
    document.getElementById('battle-hud').style.display = 'none';
    document.getElementById('spectator-banner').style.display = 'none';
    document.getElementById('hangar-ui').style.display = 'flex';
    battleGroup.visible = false; hangarGroup.visible = true;
  });

  // --------------------------------------------------------------------------
  // 4. INPUT HANDLERS
  // --------------------------------------------------------------------------
  canvas.addEventListener('click', () => {
    if (mode === 'battle' && !battleState.pointerLocked) { try { canvas.requestPointerLock(); } catch(e) {} }
  });
  document.addEventListener('pointerlockchange', () => {
    battleState.pointerLocked = (document.pointerLockElement === canvas);
    document.getElementById('pointer-hint').style.display = battleState.pointerLocked ? 'none' : 'block';
  });

  window.addEventListener('mousedown', e => {
    if (mode !== 'battle') return;
    if (e.button === 0) {
      if (battleState.player && (battleState.player.state === 'DEAD' || battleState.player.state === 'ELIMINATED')) {
        battleState.spectateIdx++;
      } else {
        battleState.mouseFiring = true;
      }
    }
    if (e.button === 2) battleState.zooming = true;
  });
  window.addEventListener('mouseup', e => {
    if (e.button === 0) battleState.mouseFiring = false;
    if (e.button === 2) battleState.zooming = false;
  });
  window.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('wheel', e => {
    if (mode !== 'battle' || !battleState.player || battleState.player.state !== 'ALIVE') return;
    battleState.player.throttle = THREE.MathUtils.clamp(battleState.player.throttle + (e.deltaY < 0 ? 0.08 : -0.08), 0.1, 1.1);
  }, { passive: true });

  window.addEventListener('mousemove', e => {
    if (mode !== 'battle') return;
    if (battleState.pointerLocked) {
      const sens = battleState.zooming ? 0.0012 : 0.0021;
      if (battleState.keys['KeyC']) {
        battleState.freeCamYaw -= e.movementX * sens * 1.4;
        battleState.freeCamPitch = THREE.MathUtils.clamp(battleState.freeCamPitch - e.movementY * sens * 1.4, -1.25, 1.25);
      } else {
        FlightController.rotateAimQuat(battleState, -e.movementX * sens, -e.movementY * sens);
      }
    } else {
      battleState.screenCursor.x = (e.clientX / window.innerWidth) * 2 - 1;
      battleState.screenCursor.y = -((e.clientY / window.innerHeight) * 2 - 1);
    }
  });

  window.addEventListener('keydown', e => {
    battleState.keys[e.code] = true;
    if (mode !== 'battle' || !battleState.player) return;
    const p = battleState.player;

    if (p.state === 'DEAD' || p.state === 'ELIMINATED') {
      if (e.code === 'ArrowRight') battleState.spectateIdx++;
      if (e.code === 'ArrowLeft') battleState.spectateIdx = Math.max(0, battleState.spectateIdx - 1);
      return;
    }
    if (p.state !== 'ALIVE') return;

    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (!e.repeat) {
        battleState.firstPerson = !battleState.firstPerson;
        sfx.playTone(battleState.firstPerson ? 840 : 560, 0.07);
      }
    }
    if (e.code === 'KeyX') {
      const fwd = p.getForward();
      let best = null, bestScore = Infinity;
      battleState.planes.forEach(ePlane => {
        if (ePlane.state !== 'ALIVE' || ePlane.team === p.team) return;
        const toE = ePlane.mesh.position.clone().sub(p.mesh.position);
        const score = fwd.angleTo(toE.clone().normalize()) * 1400 + toE.length() * 0.25;
        if (score < bestScore) { bestScore = score; best = ePlane; }
      });
      battleState.target = best;
      if (best) sfx.playTone(1120, 0.08);
    }
    if (e.code === 'KeyO') CombatSystem.toggleBombBay(p);
    if (e.code === 'KeyB') CombatSystem.requestBombDrop(p, battleState, battleGroup);
    if (e.code === 'Digit1' && p.cdRepair <= 0) {
      p.modules = { engine: 100, wing: 100, ctrl: 100 }; p.onFire = 0; p.cdRepair = 28;
      addAlert('応急修理完了：全モジュール修復・消火！', '#4ade80'); sfx.playTone(920, 0.16);
    }
    if (e.code === 'Digit2' && p.cdHeal <= 0) {
      p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.22);
      p.engTemp = 65; p.gunHeat = 0; p.overheated = false; p.cdHeal = 38;
      addAlert('緊急冷却・機体応急処置 (+22% HP)', '#38bdf8'); sfx.playTone(1040, 0.16);
    }
    if (e.code === 'Digit3') { p.ammoType = 'AP'; document.getElementById('slot-3').classList.add('active'); document.getElementById('slot-4').classList.remove('active'); sfx.playTone(620, 0.08); }
    if (e.code === 'Digit4') { p.ammoType = 'HE'; document.getElementById('slot-4').classList.add('active'); document.getElementById('slot-3').classList.remove('active'); sfx.playTone(780, 0.08); }
  });

  window.addEventListener('keyup', e => {
    battleState.keys[e.code] = false;
    if (e.code === 'KeyC') { battleState.freeCamYaw = 0; battleState.freeCamPitch = 0; }
  });

  // --------------------------------------------------------------------------
  // 5. BATTLE UPDATE & RENDER LOOP
  // --------------------------------------------------------------------------
  let lastTime = performance.now();

  function getFirstPersonOffset(specId) {
    if (specId === 'b29') return new THREE.Vector3(0, 1.50, -13.9);
    if (specId === 'g5n2') return new THREE.Vector3(0, 1.84, -10.8);
    if (specId === 'ju87b2') return new THREE.Vector3(0, 1.15, -0.95);
    return new THREE.Vector3(0, 1.05, -0.82);
  }

  function endBattle(victory, extraLbl, extraVal) {
    mode = 'result'; sfx.stopEngine();
    if (document.pointerLockElement) document.exitPointerLock();
    document.getElementById('spectator-banner').style.display = 'none';
    document.getElementById('battle-hud').style.display = 'none';
    const modal = document.getElementById('result-modal'); modal.style.display = 'flex';
    const title = document.getElementById('res-title');
    title.textContent = victory ? 'VICTORY' : 'DEFEAT';
    title.className = 'result-title ' + (victory ? 'win' : 'lose');
    document.getElementById('res-sub').textContent =
      gameMode === 'CONQUEST' ? (victory ? '制空権を確保しました！' : '制空権を奪われました。') :
      gameMode === 'SKIRMISH' ? (victory ? '敵航空隊を完全に殲滅しました！' : '味方航空隊が殲滅されました。') :
      (victory ? '敵航空隊を全滅させ、防衛戦に勝利しました！' : '味方空母・航空隊がすべて撃破されました。');
    document.getElementById('res-kills').textContent = battleState.stats.kills;
    document.getElementById('res-dmg').textContent = battleState.stats.damage;
    document.getElementById('res-crits').textContent = battleState.stats.crits;
    document.getElementById('res-extra-lbl').textContent = extraLbl;
    document.getElementById('res-extra').textContent = extraVal;
  }

  function updateBattle(dt, now) {
    battleState.timeLeft = Math.max(0, battleState.timeLeft - dt);
    WorldBuilder.update(dt);
    CombatSystem.updateCarriers(battleState, dt, battleGroup);

    battleState.planes.forEach(p => {
      if (p.state === 'ALIVE') FlightController.updatePlane(p, battleState, dt, now, battleGroup);
      else if (p.state === 'DYING') updateDyingPlane(p, dt);
      else if (p.state === 'DEAD') { p.respawnTimer -= dt; if (p.respawnTimer <= 0) respawnPlane(p); }
    });

    for (let i = battleState.bullets.length - 1; i >= 0; i--) {
      const b = battleState.bullets[i];
      b.life -= dt;
      if (!b.isVisualOnly) b.vel.y -= 9.8 * dt;
      b.pos.addScaledVector(b.vel, dt);
      b.mesh.position.copy(b.pos);

      let hit = false;
      if (!b.isVisualOnly) {
        for (const target of battleState.planes) {
          if (target.state !== 'ALIVE' || target.team === b.team) continue;
          const hitR2 = (target.spec.id === 'b29' || target.spec.id === 'g5n2') ? 190 : (target.spec.id === 'ju87b2' ? 34 : 20);
          if (b.pos.distanceToSquared(target.mesh.position) < hitR2) {
            const distTraveled = b.origin ? b.pos.distanceTo(b.origin) : 0;
            const falloff = THREE.MathUtils.clamp(1.10 - (distTraveled / 950) * 0.60, 0.38, 1.0);
            CombatSystem.applyDamage(target, b.owner, b.dmg * falloff, b.critMult, b.fireChance, b.pos, battleState);
            hit = true; break;
          }
        }
        if (!hit && gameMode === 'DEFENSE' && b.owner !== null) {
          for (const c of battleState.carriers) {
            if (c.state === 'ALIVE' && c.team !== b.team && CombatSystem.checkCarrierOBB(c, b.pos, 1)) {
              CombatSystem.damageCarrier(c, b.owner, b.dmg * 0.12, b.pos, battleState);
              hit = true; break;
            }
          }
        }
        const groundH = getTerrainHeight(b.pos.x, b.pos.z);
        if (!hit && b.pos.y <= Math.max(2, groundH)) {
          hit = true;
          if (groundH > 2) spawnParticle(b.pos, new THREE.Vector3(0, 12, 0), 0x8c7a5b, 1.8, 0.35, 1.04);
          else if (b.isAa) spawnParticle(b.pos, new THREE.Vector3(0, 14, 0), 0xe0f2fe, 1.8, 0.45, 1.03);
        }
        if (!hit && b.isAa && b.life <= 0) {
          // 対空機関砲の射程限界・時限自爆煙
          spawnParticle(b.pos, new THREE.Vector3(0, 1, 0), 0xcbd5e1, 1.9, 0.52, 1.02);
        }
      }
      if (hit || b.life <= 0) { battleGroup.remove(b.mesh); battleState.bullets.splice(i, 1); }
    }

    for (let i = battleState.bombs.length - 1; i >= 0; i--) {
      const bm = battleState.bombs[i];
      bm.vel.y -= 36.0 * dt; bm.pos.addScaledVector(bm.vel, dt);
      bm.mesh.position.copy(bm.pos); bm.mesh.lookAt(bm.pos.clone().add(bm.vel));

      let detonated = false;
      for (const c of battleState.carriers) {
        if (CombatSystem.checkCarrierOBB(c, bm.pos, 8)) {
          detonated = true;
          if (c.team !== bm.team) CombatSystem.damageCarrier(c, bm.owner, bm.dmg, bm.pos, battleState);
          break;
        }
      }
      const groundH = getTerrainHeight(bm.pos.x, bm.pos.z);
      if (!detonated && bm.pos.y <= Math.max(2, groundH)) {
        detonated = true;
        for (const c of battleState.carriers) {
          if (c.team !== bm.team) {
            const dist = bm.pos.distanceTo(c.mesh.position);
            if (dist < 155) {
              const splashMult = THREE.MathUtils.clamp(0.75 - dist / 220, 0.15, 0.65);
              CombatSystem.damageCarrier(c, bm.owner, bm.dmg * splashMult, bm.pos, battleState);
            }
          }
        }
        if (groundH <= 2) spawnSplashRing(bm.pos.x, bm.pos.z, 2.2);
      }
      if (detonated) {
        sfx.playExplosion(true);
        for (let k = 0; k < 16; k++) spawnParticle(bm.pos, new THREE.Vector3((Math.random()-0.5)*36, 18 + Math.random()*42, (Math.random()-0.5)*36), k % 2 ? 0xff6b00 : 0x262626, 5.2, 1.25, 1.03);
        battleGroup.remove(bm.mesh); battleState.bombs.splice(i, 1);
      }
    }

    for (let i = battleState.particles.length - 1; i >= 0; i--) {
      const pt = battleState.particles[i];
      pt.life -= dt; pt.mesh.position.addScaledVector(pt.vel, dt); pt.mesh.scale.multiplyScalar(pt.grow);
      pt.mesh.material.opacity = Math.max(0, (pt.life / pt.maxLife) * 0.85);
      if (pt.life <= 0) { battleGroup.remove(pt.mesh); pt.mesh.material.dispose(); battleState.particles.splice(i, 1); }
    }
    for (let i = battleState.debris.length - 1; i >= 0; i--) {
      const db = battleState.debris[i];
      db.life -= dt; db.vel.y -= 26 * dt; db.mesh.position.addScaledVector(db.vel, dt);
      db.mesh.rotation.x += db.rotVel.x * dt; db.mesh.rotation.y += db.rotVel.y * dt; db.mesh.rotation.z += db.rotVel.z * dt;
      if (db.life <= 0 || db.mesh.position.y < getTerrainHeight(db.mesh.position.x, db.mesh.position.z)) {
        battleGroup.remove(db.mesh); db.mesh.material.dispose(); battleState.debris.splice(i, 1);
      }
    }
    for (let i = battleState.rings.length - 1; i >= 0; i--) {
      const rg = battleState.rings[i];
      rg.life -= dt; rg.mesh.scale.addScalar(dt * 12); rg.mesh.material.opacity = Math.max(0, (rg.life / rg.maxLife) * 0.75);
      if (rg.life <= 0) { battleGroup.remove(rg.mesh); rg.mesh.geometry.dispose(); rg.mesh.material.dispose(); battleState.rings.splice(i, 1); }
    }

    if (gameMode === 'CONQUEST') {
      capZones.forEach((cz, idx) => {
        let alliesIn = 0, enemiesIn = 0;
        battleState.planes.forEach(p => {
          if (p.state !== 'ALIVE') return;
          if (Math.hypot(p.mesh.position.x - cz.pos.x, p.mesh.position.z - cz.pos.z) < cz.radius && p.mesh.position.y < 950) {
            if (p.team === 1) alliesIn++; else enemiesIn++;
          }
        });
        if (alliesIn > 0 && enemiesIn === 0 && cz.owner !== 1) {
          cz.progress += dt * 0.22 * alliesIn;
          if (cz.progress >= 1) {
            cz.owner = 1; cz.progress = 1; addFeed(`味方がエリア ${cz.id} を占領！`, '#46c8ff');
            const p = battleState.player;
            if (p.state === 'ALIVE' && Math.hypot(p.mesh.position.x - cz.pos.x, p.mesh.position.z - cz.pos.z) < cz.radius) {
              battleState.stats.extra++; addRibbon(`エリア${cz.id} 占領`, '🚩');
            }
          }
        } else if (enemiesIn > 0 && alliesIn === 0 && cz.owner !== -1) {
          cz.progress -= dt * 0.22 * enemiesIn;
          if (cz.progress <= -1) { cz.owner = -1; cz.progress = -1; addFeed(`敵がエリア ${cz.id} を占領！`, '#ff4b4b'); }
        }
        if (cz.owner === 1) battleState.allyScore += 4.5 * dt;
        if (cz.owner === -1) battleState.enemyScore += 4.5 * dt;
        const vis = capVisuals[idx], col = cz.owner === 1 ? 0x46c8ff : cz.owner === -1 ? 0xff4b4b : 0xffffff;
        vis.mat.color.setHex(col); vis.ringMat.color.setHex(col);
        document.getElementById('cap-' + cz.id).style.borderColor = cz.owner === 1 ? '#46c8ff' : cz.owner === -1 ? '#ff4b4b' : '#888';
        const bar = document.getElementById('cap-bar-' + cz.id);
        bar.style.width = (Math.abs(cz.progress) * 100) + '%'; bar.style.background = cz.progress >= 0 ? '#46c8ff' : '#ff4b4b';
      });
    }

    const player = battleState.player;
    if (player) {
      const isSuperHeavy = player.spec.id === 'b29' || player.spec.id === 'g5n2';
      const camBack = isSuperHeavy ? 52 : (player.spec.id === 'ju87b2' ? 21.5 : 17.5);
      const camUp   = isSuperHeavy ? 11.5 : (player.spec.id === 'ju87b2' ? 5.2 : 4.2);
      const specBanner = document.getElementById('spectator-banner');

      if (player.state === 'ALIVE') {
        specBanner.style.display = 'none';
        battleState.spectateTarget = null;

        if (battleState.firstPerson) {
          const targetFov = battleState.zooming ? 28 : 58;
          camera.fov += (targetFov - camera.fov) * 0.18; camera.updateProjectionMatrix();

          const eyeWorld = getFirstPersonOffset(player.spec.id).applyQuaternion(player.mesh.quaternion).add(player.mesh.position);
          const pFwd = player.getForward();
          const pUp = player.getUp();
          const lookDir = pFwd.clone();
          if (battleState.keys['KeyC']) {
            lookDir.applyAxisAngle(pUp, battleState.freeCamYaw);
            const r = new THREE.Vector3().crossVectors(lookDir, pUp).normalize();
            lookDir.applyAxisAngle(r, battleState.freeCamPitch);
          }
          camera.position.copy(eyeWorld);
          battleState.camPos.copy(eyeWorld);
          camera.up.lerp(pUp, 0.35).normalize();
          camera.lookAt(eyeWorld.clone().addScaledVector(lookDir, 120));
        } else {
          const targetFov = battleState.zooming ? 32 : 60 + (player.speed / player.spec.maxSpeed) * 10;
          camera.fov += (targetFov - camera.fov) * 0.14; camera.updateProjectionMatrix();

          const aimFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(battleState.aimQuat);
          const aimUp  = new THREE.Vector3(0, 1, 0).applyQuaternion(battleState.aimQuat);
          let camDir = aimFwd.clone();
          if (battleState.keys['KeyC']) {
            camDir.applyAxisAngle(aimUp, battleState.freeCamYaw);
            const r = new THREE.Vector3().crossVectors(camDir, aimUp).normalize();
            camDir.applyAxisAngle(r, battleState.freeCamPitch);
          }
          const desiredCamPos = player.mesh.position.clone().addScaledVector(camDir, -camBack).addScaledVector(aimUp, camUp);
          desiredCamPos.y = Math.max(getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 8, desiredCamPos.y);
          battleState.camPos.lerp(desiredCamPos, 0.24);
          camera.position.copy(battleState.camPos);
          camera.up.lerp(aimUp, 0.15).normalize();
          camera.lookAt(player.mesh.position.clone().addScaledVector(camDir, 45));
        }
      } else {
        camera.fov += (55 - camera.fov) * 0.1; camera.updateProjectionMatrix();
        const liveAllies = battleState.planes.filter(pl => pl.team === 1 && !pl.isPlayer && pl.state === 'ALIVE');
        let spectateTarget = player;

        if (player.state === 'DYING') {
          battleState.spectateTarget = null;
          specBanner.style.display = 'block';
          specBanner.textContent = '撃墜されました — 墜落中...';
          camera.up.set(0, 1, 0);
          const watchPos = player.mesh.position.clone().add(new THREE.Vector3(camBack * 1.4, camBack * 0.9, camBack * 1.4));
          watchPos.y = Math.max(getTerrainHeight(watchPos.x, watchPos.z) + 10, watchPos.y);
          battleState.camPos.lerp(watchPos, 0.08);
          camera.position.copy(battleState.camPos);
          camera.lookAt(player.mesh.position);
        } else if (liveAllies.length > 0) {
          const idx = ((battleState.spectateIdx % liveAllies.length) + liveAllies.length) % liveAllies.length;
          spectateTarget = liveAllies[idx];
          battleState.spectateTarget = spectateTarget;

          const aFwd = spectateTarget.getForward();
          const aUp = spectateTarget.getUp();
          const aHeavy = spectateTarget.spec.id === 'b29' || spectateTarget.spec.id === 'g5n2';
          const sb = aHeavy ? 52 : (spectateTarget.spec.id === 'ju87b2' ? 21 : 18);
          const su = aHeavy ? 11.5 : 4.6;
          const desired = spectateTarget.mesh.position.clone().addScaledVector(aFwd, -sb).addScaledVector(aUp, su);
          desired.y = Math.max(getTerrainHeight(desired.x, desired.z) + 8, desired.y);
          battleState.camPos.lerp(desired, 0.18);
          camera.position.copy(battleState.camPos);
          camera.up.lerp(aUp, 0.14).normalize();
          camera.lookAt(spectateTarget.mesh.position.clone().addScaledVector(aFwd, 42));

          specBanner.style.display = 'block';
          const timerTxt = player.state === 'DEAD' ? ` | 再出撃まで ${Math.ceil(player.respawnTimer)}秒` : ' | 再出撃不可';
          specBanner.textContent = `観戦視点: ${spectateTarget.name} (${spectateTarget.spec.shortName}) [クリック/←→で切替]${timerTxt}`;
        } else {
          const dyingAlly = battleState.planes.find(pl => pl.team === 1 && !pl.isPlayer && pl.state === 'DYING');
          spectateTarget = dyingAlly || player;
          battleState.spectateTarget = spectateTarget;
          camera.up.set(0, 1, 0);
          const watchPos = spectateTarget.mesh.position.clone().add(new THREE.Vector3(camBack * 1.4, camBack * 0.9, camBack * 1.4));
          watchPos.y = Math.max(getTerrainHeight(watchPos.x, watchPos.z) + 10, watchPos.y);
          battleState.camPos.lerp(watchPos, 0.08);
          camera.position.copy(battleState.camPos);
          camera.lookAt(spectateTarget.mesh.position);

          specBanner.style.display = 'block';
          specBanner.textContent = player.state === 'DEAD'
            ? `友軍生存機なし — 再出撃まで ${Math.ceil(player.respawnTimer)}秒`
            : '友軍生存機なし — 戦場観戦中';
        }
      }

      let siren = 0;
      if (player.state === 'ALIVE' && player.spec.id === 'ju87b2') {
        const fwd = player.getForward();
        if (fwd.y < -0.40 && player.speed > 105) siren = THREE.MathUtils.clamp((-fwd.y - 0.40) * 1.8 * ((player.speed - 100) / 55), 0, 1);
      }
      sfx.updateEngine(player.state === 'ALIVE' ? player.throttle : 0.15, player.speed / player.spec.maxSpeed, player.spec, siren);
      HUDRenderer.updateTelemetryUI(player, battleState);
      HUDRenderer.drawOverlay(player, battleState, camera, hudCanvas, hctx);
      HUDRenderer.drawMinimap(player, battleState, mctx);
    }

    if (gameMode === 'CONQUEST') {
      if (battleState.allyScore >= 1000 || battleState.enemyScore >= 1000 || battleState.timeLeft <= 0) {
        endBattle(battleState.allyScore >= battleState.enemyScore, '制空エリア占領数', Math.floor(battleState.stats.extra));
      }
    } else if (gameMode === 'SKIRMISH') {
      const allyLive = battleState.planes.filter(p => p.team === 1 && p.state !== 'ELIMINATED').length + battleState.allyReserves;
      const enemyLive = battleState.planes.filter(p => p.team === -1 && p.state !== 'ELIMINATED').length + battleState.enemyReserves;
      if (enemyLive === 0 || allyLive === 0 || battleState.timeLeft <= 0) {
        endBattle(enemyLive === 0 || (battleState.timeLeft <= 0 && allyLive >= enemyLive), '残存味方戦力', allyLive);
      }
    } else if (gameMode === 'DEFENSE') {
      const allyLive = battleState.planes.filter(p => p.team === 1 && p.state !== 'ELIMINATED').length;
      const enemyLive = battleState.planes.filter(p => p.team === -1 && p.state !== 'ELIMINATED').length;
      if (enemyLive === 0 || allyLive === 0 || battleState.timeLeft <= 0) {
        const allyC = battleState.carriers[0], enemyC = battleState.carriers[1];
        const win = enemyLive === 0 || (allyLive > 0 && (allyLive > enemyLive || (allyLive === enemyLive && allyC.hp >= enemyC.hp)));
        endBattle(win, '空母与ダメージ', Math.round(battleState.stats.extra));
      }
    }
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (mode === 'hangar') {
      battleGroup.visible = false;
      hangarGroup.visible = true;
      camera.up.set(0, 1, 0);
      if (!isDraggingHangar) hangarRotY += 0.22 * dt;
      if (hangarPreviewModel) {
        hangarPreviewModel.props.forEach(pr => pr.rotation.z += 2.4 * dt);
        if (hangarPreviewModel.sirenProps) hangarPreviewModel.sirenProps.forEach(sr => sr.rotation.z += 6.0 * dt);

        if (hangarBayOpen < hangarBayTarget) hangarBayOpen = Math.min(hangarBayTarget, hangarBayOpen + 4.0 * dt);
        else if (hangarBayOpen > hangarBayTarget) hangarBayOpen = Math.max(hangarBayTarget, hangarBayOpen - 4.0 * dt);
        if (hangarPreviewModel.bombDoors) hangarPreviewModel.bombDoors.forEach(d => d.mesh.rotation.z = d.side * hangarBayOpen * 1.48);
        if (hangarPreviewModel.bombArm) hangarPreviewModel.bombArm.rotation.x = -hangarBayOpen * 0.72;
      }

      const spec = AIRCRAFT_SPECS[selectedId];
      const dist = (spec.id === 'b29' || spec.id === 'g5n2') ? 33.5 : (spec.id === 'ju87b2' ? 13.0 : 10.2);
      camera.fov = 45; camera.updateProjectionMatrix();
      camera.position.set(
        Math.sin(hangarRotY) * Math.cos(hangarRotX) * dist,
        Math.sin(hangarRotX) * dist + 1.0,
        Math.cos(hangarRotY) * Math.cos(hangarRotX) * dist
      );
      camera.lookAt(0, 0.3, 0);
    } else if (mode === 'battle') {
      updateBattle(dt, now);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
});