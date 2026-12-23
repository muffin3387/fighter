// ============================================================================
// SKY LEGENDS 3D - PRECISION BOMBER MODELS & HISTORICAL LIVERIES (models_bombers.js)
// Bombers: Junkers Ju 87 B-2 Stuka, Nakajima G5N2 Shinzan, Boeing B-29 Superfortress
// ============================================================================
(function (global) {
  'use strict';

  const { TextureFactory, AircraftGeo } = global.SkyModels;

  function getBomberFuselageOrWingTexture(spec, livery, isWing) {
    const key = `b_${spec.id}_${livery.id}_${isWing ? 'w' : 'f'}`;
    if (TextureFactory.cache[key]) return TextureFactory.cache[key];

    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = livery.top; ctx.fillRect(0, 0, 512, 512);

    if (livery.metal) {
      for (let y = 0; y < 512; y += 64) {
        for (let x = 0; x < 512; x += 64) {
          const shade = 186 + ((x * 11 + y * 17) % 26);
          ctx.fillStyle = `rgb(${shade},${shade + 5},${shade + 11})`;
          ctx.fillRect(x, y, 64, 64);
        }
      }
    }

    if (spec.id === 'ju87b2') {
      if (!isWing) {
        ctx.fillStyle = livery.bottom; ctx.fillRect(0, 44, 512, 168);
        if (livery.id === 'stuka_eu') {
          ctx.fillStyle = livery.top2;
          ctx.fillRect(40, 235, 165, 277);
          ctx.fillRect(300, 235, 140, 277);
          ctx.fillStyle = '#eab308'; ctx.fillRect(352, 0, 28, 512);
          ctx.fillStyle = '#eab308'; ctx.fillRect(0, 48, 86, 160);
        } else if (livery.id === 'stuka_desert') {
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 45; i++) {
            ctx.beginPath(); ctx.ellipse(70 + (i * 89) % 380, 240 + (i * 47) % 250, 22, 11, i, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(352, 0, 30, 512);
        } else {
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.ellipse((i * 83) % 512, 230 + (i * 119) % 280, 24, 14, i, 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = '#eab308'; ctx.fillRect(352, 0, 28, 512);
        }
      } else {
        if (livery.id === 'stuka_eu') {
          ctx.fillStyle = livery.top2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(290, 0); ctx.lineTo(180, 260); ctx.lineTo(0, 210); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(260, 220); ctx.lineTo(512, 140); ctx.lineTo(512, 420); ctx.lineTo(210, 512); ctx.closePath(); ctx.fill();
        } else if (livery.id === 'stuka_desert') {
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 45; i++) { ctx.beginPath(); ctx.ellipse((i * 97) % 512, (i * 131) % 512, 26, 14, i, 0, Math.PI * 2); ctx.fill(); }
        } else {
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.ellipse((i * 79) % 512, (i * 113) % 512, 24, 14, i, 0, Math.PI * 2); ctx.fill(); }
        }
      }
    } else if (spec.id === 'g5n2') {
      if (!isWing) {
        if (livery.id === 'g5n_green') {
          // 深山（G5N2）特徴的な胴体下面明灰白色＋側面の波型迷彩境界
          ctx.fillStyle = livery.bottom;
          ctx.beginPath();
          for (let x = 0; x <= 512; x += 4) {
            const amp = x < 410 ? (15 - x * 0.022) : 6;
            const wave = Math.sin(x * 0.072) * amp;
            if (x === 0) ctx.moveTo(x, 18 + wave);
            else ctx.lineTo(x, 18 + wave);
          }
          for (let x = 512; x >= 0; x -= 4) {
            const amp = x < 410 ? (15 - x * 0.022) : 6;
            const wave = Math.sin(x * 0.072) * amp;
            ctx.lineTo(x, 238 - wave);
          }
          ctx.closePath();
          ctx.fill();

          // 機首側面の白い機番「05」（左右両側面）
          ctx.fillStyle = '#f1f5f9';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.save(); ctx.translate(106, 286); ctx.scale(-1, -1); ctx.fillText('05', 0, 0); ctx.restore();
          ctx.save(); ctx.translate(106, 482); ctx.fillText('05', 0, 0); ctx.restore();
        } else if (livery.id === 'g5n_ame') {
          ctx.fillStyle = livery.bottom; ctx.fillRect(0, 36, 512, 184);
          ctx.fillStyle = '#12161d'; ctx.fillRect(42, 336, 60, 96);
          ctx.fillStyle = '#c81e2b'; ctx.fillRect(340, 0, 20, 512);
        } else {
          ctx.fillStyle = livery.bottom; ctx.fillRect(0, 20, 512, 216);
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 85; i++) {
            ctx.beginPath(); ctx.arc((i * 73) % 512, 240 + (i * 137) % 270, 9 + (i % 13), 0, Math.PI * 2); ctx.fill();
          }
        }
      } else {
        // 深山主翼上面：前縁（y=480..512）の黄色味方識別帯
        ctx.fillStyle = '#e69d00'; ctx.fillRect(0, 480, 340, 32);
        if (livery.id === 'g5n_mottle') {
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 85; i++) {
            ctx.beginPath(); ctx.arc((i * 89) % 512, (i * 127) % 470, 11 + (i % 14), 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    } else if (spec.id === 'b29') {
      if (!isWing) {
        ctx.fillStyle = '#2f3a29'; ctx.fillRect(40, 342, 58, 84);
        if (livery.id === 'b29_silver') {
          ctx.fillStyle = '#181c22'; ctx.fillRect(0, 26, 512, 204);
          ctx.fillStyle = '#181c22'; ctx.fillRect(428, 0, 30, 512);
        } else if (livery.id === 'b29_red') {
          ctx.fillStyle = '#b91c1c'; ctx.fillRect(425, 0, 87, 512);
        } else if (livery.id === 'b29_yellow') {
          ctx.fillStyle = '#eab308'; ctx.fillRect(418, 0, 54, 512);
        }
      } else {
        // B-29 主翼前縁の黒いゴム製防氷ブーツ
        ctx.fillStyle = '#14171c'; ctx.fillRect(0, 490, 512, 22);
      }
    }

    ctx.strokeStyle = 'rgba(12,18,24,0.24)'; ctx.lineWidth = 1.2;
    for (let i = 64; i < 512; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let x = 8; x < 512; x += 64) { for (let y = 8; y < 512; y += 16) ctx.fillRect(x, y, 2, 2); }

    const tex = new THREE.CanvasTexture(canvas); tex.anisotropy = 4;
    TextureFactory.cache[key] = tex;
    return tex;
  }

  // B-29 専用：ジンクロメート内装・曲線沿い非貫通爆弾倉
  function createB29BombBayInterior(bayInfo, zcMat, darkMat, silverMat) {
    const grp = new THREE.Group();
    const ceilY = -0.36;
    grp.add(AircraftGeo.createCurvedBayShell(bayInfo, ceilY, zcMat));

    const bayLen = bayInfo.zEnd - bayInfo.zStart - 0.14;
    const bayZCenter = bayInfo.zMidBay;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.66, bayLen), silverMat);
    spine.position.set(0, ceilY - 0.34, bayZCenter);
    grp.add(spine);

    const oliveBombMat = new THREE.MeshStandardMaterial({ color: 0x3b472b, metalness: 0.25, roughness: 0.60 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 });

    const storedBombs = [];
    for (let i = 0; i < 6; i++) {
      const sideCol = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2); // 0, 1, 2
      const bx = sideCol * 0.30;
      const by = ceilY - 0.18 - tier * 0.27; // -0.54, -0.81, -1.08 (閉扉の内側に十分収まる)
      const bz = bayZCenter + (tier === 1 ? 0.16 : -0.16);

      const bGrp = new THREE.Group();
      bGrp.position.set(bx, by, bz);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.24, 10), oliveBombMat); cyl.rotation.x = Math.PI / 2;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 10), oliveBombMat); nose.rotation.x = -Math.PI / 2; nose.position.z = -0.75;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.12, 10), yellowMat); band.rotation.x = Math.PI / 2; band.position.z = -0.46;
      const finBox = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.21, 0.26), oliveBombMat); finBox.position.z = 0.72;
      const shackle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.08), darkMat); shackle.position.set(-sideCol * 0.10, 0.09, 0);
      bGrp.add(cyl, nose, band, finBox, shackle);
      grp.add(bGrp);
      storedBombs.push(bGrp);
    }

    bayInfo.doors.forEach(d => grp.add(d.mesh));
    return { bayGrp: grp, bombDoors: bayInfo.doors, storedBombs };
  }

  // 深山（G5N2）専用：青竹色内装・曲線沿い非貫通爆弾倉
  function createG5N2BombBayInterior(bayInfo, aotakeMat, darkMat, silverMat) {
    const grp = new THREE.Group();
    const ceilY = -0.34;
    grp.add(AircraftGeo.createCurvedBayShell(bayInfo, ceilY, aotakeMat));

    const bayLen = bayInfo.zEnd - bayInfo.zStart - 0.14;
    const bayZCenter = bayInfo.zMidBay;
    [-1.7, 0, 1.7].forEach(rz => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.08), aotakeMat);
      rib.position.set(0, ceilY - 0.04, bayZCenter + rz);
      grp.add(rib);
    });
    [-0.31, 0.31].forEach(rx => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, bayLen), darkMat);
      beam.position.set(rx, ceilY - 0.08, bayZCenter);
      grp.add(beam);
    });

    const navyBombMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, metalness: 0.45, roughness: 0.48 });
    const redBandMat = new THREE.MeshStandardMaterial({ color: 0xbd1e24, roughness: 0.45 });

    const storedBombs = [];
    for (let i = 0; i < 8; i++) {
      const col = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const bx = col * 0.31;
      const bz = THREE.MathUtils.lerp(bayInfo.zStart + 0.85, bayInfo.zEnd - 0.85, row / 3);
      const by = ceilY - 0.36; // -0.70 (閉扉から約39cm余裕で内側)

      const bGrp = new THREE.Group();
      bGrp.position.set(bx, by, bz);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.00, 10), navyBombMat); cyl.rotation.x = Math.PI / 2;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 10), navyBombMat); nose.rotation.x = -Math.PI / 2; nose.position.z = -0.65;
      const fuze = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.07, 8), silverMat); fuze.rotation.x = Math.PI / 2; fuze.position.z = -0.82;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 10), redBandMat); band.rotation.x = Math.PI / 2; band.position.z = -0.36;
      const fin1 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.02, 0.24), navyBombMat); fin1.position.z = 0.58;
      const fin2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.30, 0.24), navyBombMat); fin2.position.z = 0.58;
      const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.07), darkMat); hanger.position.set(0, 0.18, 0);
      bGrp.add(cyl, nose, fuze, band, fin1, fin2, hanger);
      grp.add(bGrp);
      storedBombs.push(bGrp);
    }

    bayInfo.doors.forEach(d => grp.add(d.mesh));
    return { bayGrp: grp, bombDoors: bayInfo.doors, storedBombs };
  }

  function createHeavyNacelle(type, isInboard, posX, posY, posZ, radius, bladeScale, cowlMat, nacTopMat, nacBotMat, darkMat, silverMat, spinMat, propsOut) {
    const nacGroup = new THREE.Group(); nacGroup.position.set(posX, posY, posZ);
    const cowlZ = type === 'b29' ? -1.45 : -1.85;

    if (type === 'b29') {
      nacGroup.add(AircraftGeo.createSmoothLoft([
        { z: cowlZ + 0.16, rx: radius * 0.90, ryTop: radius * 0.88, ryBot: radius * 1.15, yOff: -0.08 },
        { z: -0.80,        rx: radius,        ryTop: radius * 0.92, ryBot: radius * 1.24, yOff: -0.10 },
        { z: 1.50,         rx: radius * 0.84, ryTop: radius * 0.84, ryBot: radius * 0.84, yOff: 0.0 },
        { z: 3.35,         rx: radius * 0.18, ryTop: radius * 0.20, ryBot: radius * 0.15, yOff: 0.0 }
      ], nacTopMat, 16, 22, true).mesh);
      [-1, 1].forEach(s => {
        nacGroup.add(AircraftGeo.createSmoothLoft([
          { z: -0.40, rx: 0.14, ryTop: 0.16, ryBot: 0.16, yOff: -0.08, xOff: s * radius * 0.82 },
          { z: 0.65,  rx: 0.20, ryTop: 0.22, ryBot: 0.22, yOff: -0.08, xOff: s * radius * 0.88 },
          { z: 1.55,  rx: 0.10, ryTop: 0.12, ryBot: 0.12, yOff: -0.06, xOff: s * radius * 0.78 }
        ], silverMat, 10, 12, true).mesh);
      });
      const chinScoop = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.90, radius * 0.32, 0.24), darkMat);
      chinScoop.position.set(0, -radius * 0.96, cowlZ - 0.38);
      nacGroup.add(chinScoop);
    } else {
      const rearZ = isInboard ? 6.10 : 3.45;
      nacGroup.add(AircraftGeo.createSmoothLoft([
        { z: cowlZ + 0.16, rx: radius * 0.92, ryTop: radius * 0.92, ryBot: radius * 0.92 },
        { z: -1.10,        rx: radius,        ryTop: radius,        ryBot: radius * 1.02 },
        { z: 1.80,         rx: radius * 0.82, ryTop: radius * 0.82, ryBot: radius * 0.72 },
        { z: rearZ,        rx: radius * 0.14, ryTop: radius * 0.18, ryBot: radius * 0.12 }
      ], nacTopMat, 16, 22, true).mesh);
      const lowerFair = AircraftGeo.createSmoothLoft([
        { z: -1.45, rx: radius * 0.62, ryTop: 0.08, ryBot: radius * 0.42, yOff: -radius * 0.56 },
        { z: 1.40,  rx: radius * 0.58, ryTop: 0.08, ryBot: radius * 0.36, yOff: -radius * 0.46 },
        { z: rearZ * 0.82, rx: 0.12, ryTop: 0.05, ryBot: 0.10, yOff: -0.18 }
      ], nacBotMat, 10, 14, true).mesh;
      const topIntake = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.85, 8), nacTopMat);
      topIntake.rotation.x = Math.PI / 2; topIntake.position.set(0, radius * 0.98, -1.55);
      const oilCooler = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.95), darkMat);
      oilCooler.position.set(0, -radius * 0.94, -1.45);
      nacGroup.add(lowerFair, topIntake, oilCooler);
    }

    const cowlPts = [
      new THREE.Vector2(radius * 0.72, -0.42), new THREE.Vector2(radius * 0.94, -0.44),
      new THREE.Vector2(radius * 1.04, -0.18), new THREE.Vector2(radius * 1.03, 0.48),
      new THREE.Vector2(radius * 0.90, 0.50),  new THREE.Vector2(radius * 0.76, -0.05),
      new THREE.Vector2(radius * 0.72, -0.42)
    ];
    const cowlGeo = new THREE.LatheGeometry(cowlPts, 24); cowlGeo.rotateX(Math.PI / 2);
    const cowl = new THREE.Mesh(cowlGeo, cowlMat); cowl.position.z = cowlZ; nacGroup.add(cowl);

    const firewall = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.06, 18), darkMat);
    firewall.rotation.x = Math.PI / 2; firewall.position.z = cowlZ + 0.12; nacGroup.add(firewall);

    for (let c = 0; c < 9; c++) {
      const a = (c / 9) * Math.PI * 2;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.14, radius * 0.14, radius * 0.62, 8), darkMat);
      cyl.position.set(Math.cos(a) * radius * 0.48, Math.sin(a) * radius * 0.48, cowlZ - 0.06);
      cyl.rotation.z = a - Math.PI / 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, radius * 0.55, 5), silverMat);
      rod.position.set(Math.cos(a) * radius * 0.46, Math.sin(a) * radius * 0.46, cowlZ - 0.15);
      rod.rotation.z = a - Math.PI / 2;
      nacGroup.add(cyl, rod);
    }

    const crank = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.25, radius * 0.34, 0.36, 14), silverMat);
    crank.rotation.x = Math.PI / 2; crank.position.z = cowlZ - 0.24; nacGroup.add(crank);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.11, radius * 0.13, 0.38, 12), silverMat);
    shaft.rotation.x = Math.PI / 2; shaft.position.z = cowlZ - 0.46; nacGroup.add(shaft);

    const propGroup = AircraftGeo.createPropellerAssembly({
      spinR: radius * 0.25, spinnerLen: 0.42 * bladeScale, bladeCount: 4, bladeScale,
      spinMat, hubMat: silverMat, darkMat, isRadial: true
    });
    propGroup.position.set(0, 0, cowlZ - 0.65);
    nacGroup.add(propGroup); propsOut.push(propGroup);
    return nacGroup;
  }

  const SkyBomberModels = {
    build(spec, liv) {
      const root = new THREE.Group();
      const base = AircraftGeo.makeBaseMaterials(spec, liv);
      const { darkMat, exhaustMat, silverMat, cowlMat, spinMat, bombMat, partTopMat, partBotMat, vTailMat, wingBotMat, makeGlassMat } = base;

      const bodyTex = getBomberFuselageOrWingTexture(spec, liv, false);
      const wingTex = getBomberFuselageOrWingTexture(spec, liv, true);
      const insigniaTex = TextureFactory.getInsigniaTex(spec.nationCode);

      const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, metalness: liv.metal ? 0.78 : 0.25, roughness: liv.metal ? 0.26 : 0.56 });
      const wingMat = new THREE.MeshStandardMaterial({ map: wingTex, metalness: liv.metal ? 0.78 : 0.25, roughness: liv.metal ? 0.26 : 0.56 });

      const props = [], sirenProps = [], ailerons = [], elevators = [], rudders = [], gunBarrels = [];
      let bombDoors = [], storedBombs = [], bombArm = null;

      // =====================================================================
      // 1. BOEING B-29 SUPERFORTRESS
      // =====================================================================
      if (spec.id === 'b29') {
        const sections = [
          { z: -15.08, rx: 0.14, ryTop: 0.14, ryBot: 0.14, yOff: 0.0 },
          { z: -14.70, rx: 0.66, ryTop: 0.64, ryBot: 0.66, yOff: 0.0 },
          { z: -13.90, rx: 1.04, ryTop: 1.04, ryBot: 1.04, yOff: 0.0 },
          { z: -13.15, rx: 1.24, ryTop: 1.24, ryBot: 1.22, yOff: 0.0 },
          { z: -12.60, rx: 1.32, ryTop: 1.34, ryBot: 1.32, yOff: 0.0 },
          { z: -11.40, rx: 1.40, ryTop: 1.42, ryBot: 1.39, yOff: 0.0 },
          { z: -10.50, rx: 1.43, ryTop: 1.45, ryBot: 1.42, yOff: 0.0 },
          { z: -6.50,  rx: 1.45, ryTop: 1.46, ryBot: 1.44, yOff: 0.0 },
          { z: 1.50,   rx: 1.44, ryTop: 1.45, ryBot: 1.42, yOff: 0.02 },
          { z: 8.50,   rx: 1.02, ryTop: 1.15, ryBot: 1.00, yOff: 0.12 },
          { z: 13.50,  rx: 0.44, ryTop: 0.60, ryBot: 0.44, yOff: 0.25 },
          { z: 15.10,  rx: 0.22, ryTop: 0.34, ryBot: 0.24, yOff: 0.32 }
        ];

        const noseGlassMat = makeGlassMat('b29_nose');
        const cpGlassMat   = makeGlassMat('b29_cockpit');
        const plainGlassMat = makeGlassMat('plain');
        const zcMat = new THREE.MeshStandardMaterial({ color: 0x5c6e3b, metalness: 0.35, roughness: 0.55, side: THREE.DoubleSide });
        const zcDoorInnerMat = new THREE.MeshStandardMaterial({ color: 0x5c6e3b, metalness: 0.35, roughness: 0.55, side: THREE.BackSide });

        const hull = AircraftGeo.createZonedFuselageLoft(
          sections,
          [bodyMat, noseGlassMat, cpGlassMat],
          [
            { matIdx: 1, zMin: -15.20, zMax: -13.15, tMin: 0, tMax: Math.PI * 2 },
            { matIdx: 2, zMin: -12.85, zMax: -11.40, tMin: Math.PI * 0.12, tMax: Math.PI * 0.88 }
          ],
          80, 48,
          [
            { id: 'fwd', zMin: -6.1, zMax: -2.2, rMin: 32, rMax: 40, innerMat: zcDoorInnerMat },
            { id: 'aft', zMin: 0.6,  zMax: 4.5,  rMin: 32, rMax: 40, innerMat: zcDoorInnerMat }
          ]
        );
        root.add(hull.mesh);

        const fwdBay = createB29BombBayInterior(hull.bayResults.fwd, zcMat, darkMat, silverMat);
        const aftBay = createB29BombBayInterior(hull.bayResults.aft, zcMat, darkMat, silverMat);
        root.add(fwdBay.bayGrp, aftBay.bayGrp);
        bombDoors = [...fwdBay.bombDoors, ...aftBay.bombDoors];
        storedBombs = [...fwdBay.storedBombs, ...aftBay.storedBombs];

        const radome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), darkMat);
        radome.scale.set(0.95, 0.65, 1.35); radome.position.set(0, -1.32, -0.8); root.add(radome);

        const ufDome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), silverMat);
        ufDome.scale.set(1, 0.46, 1); ufDome.position.set(0, 1.38, -5.8); root.add(ufDome);
        [-0.24, -0.08, 0.08, 0.24].forEach(gx => {
          const g = AircraftGeo.createGunAssembly('12.7mm', darkMat, silverMat, false);
          g.rotation.y = Math.PI; g.rotation.x = 0.14; g.position.set(gx, 1.54, -5.55); root.add(g);
        });

        const uaDome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), silverMat);
        uaDome.scale.set(1, 0.46, 1); uaDome.position.set(0, 1.34, 4.2); root.add(uaDome);
        [-0.12, 0.12].forEach(gx => {
          const g = AircraftGeo.createGunAssembly('12.7mm', darkMat, silverMat, false);
          g.rotation.y = Math.PI; g.rotation.x = 0.14; g.position.set(gx, 1.48, 4.45); root.add(g);
        });

        [-5.2, 4.8].forEach(vz => {
          const vd = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52), silverMat);
          vd.scale.set(1, 0.46, 1); vd.position.set(0, -1.30, vz); root.add(vd);
          [-0.12, 0.12].forEach(gx => {
            const g = AircraftGeo.createGunAssembly('12.7mm', darkMat, silverMat, false);
            g.rotation.y = Math.PI; g.rotation.x = -0.14; g.position.set(gx, -1.44, vz + 0.18); root.add(g);
          });
        });

        const tailWin = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), plainGlassMat);
        tailWin.scale.set(0.9, 1.0, 1.4); tailWin.position.set(0, 0.44, 14.95); root.add(tailWin);
        [-0.12, 0.12].forEach(gx => {
          const g = AircraftGeo.createGunAssembly('12.7mm', darkMat, silverMat, false);
          g.rotation.y = Math.PI; g.position.set(gx, 0.34, 15.14); root.add(g);
        });
        const tail20 = AircraftGeo.createGunAssembly('20mm', darkMat, silverMat, false);
        tail20.rotation.y = Math.PI; tail20.position.set(0, 0.24, 15.14); root.add(tail20);

        const dorsalSight = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), plainGlassMat);
        dorsalSight.scale.set(1, 0.65, 1.2); dorsalSight.position.set(0, 1.36, 1.8); root.add(dorsalSight);
        [-1, 1].forEach(s => {
          const wSight = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), plainGlassMat);
          wSight.scale.set(0.50, 0.85, 1.45); wSight.position.set(s * 1.12, 0.28, 6.2); root.add(wSight);
        });

        [-1, 1].forEach(s => root.add(AircraftGeo.createCurvedFuselageDecal(sections, 7.2, 1.35, 0.50, s, insigniaTex)));

        // 主翼は rootX=1.05 から外へ延ばし、胴体中央の爆弾倉内部を横切らないようにする
        const wingParams = { rootX: 1.05, halfSpan: 21.525, rootChord: 5.05, tipChord: 2.05, sweepBack: 1.85, dihedralDeg: 4.5, thicknessRoot: 0.15, thicknessTip: 0.08, shapeType: 'b29' };
        const wingAnchorZ = -3.60;
        const b29BotMat = liv.pattern === 'b29_black'
          ? new THREE.MeshStandardMaterial({ map: TextureFactory.getPanelColorTexture('#181c22', false), metalness: 0.2, roughness: 0.65 })
          : wingBotMat;
        const b29NacTopMat = partTopMat;
        [-1, 1].forEach(side => {
          const wing = AircraftGeo.createCustomWing({ ...wingParams, side, mat: wingMat, matBot: b29BotMat }); wing.position.set(0, -0.05, wingAnchorZ); root.add(wing);
          const ail = AircraftGeo.createMatchedControlSurface(wingParams, -0.05, wingAnchorZ, 0.62, 0.94, 0.78, side, partTopMat, b29BotMat);
          root.add(ail); ailerons.push({ mesh: ail, side });
          root.add(AircraftGeo.createCurvedWingDecal(wingParams, 0, -0.05, wingAnchorZ, 0.70, 0.44, 1.65, side, insigniaTex));

          [0.17, 0.40].forEach((uEng, idx) => {
            const wp = AircraftGeo.evalWingPlanform(wingParams, uEng);
            root.add(createHeavyNacelle('b29', idx === 0, side * wp.xBase, -0.05 + wp.yBase + 0.04, wingAnchorZ + wp.leZ, 0.78, 1.48, cowlMat, b29NacTopMat, b29BotMat, darkMat, silverMat, spinMat, props));
          });
        });
        AircraftGeo.addNavLights(root, wingParams, -0.05, wingAnchorZ);

        const tailZ = 11.45;
        const hOpts = { halfSpan: 7.25, rootChord: 3.05, tipChord: 1.30, sweepBack: 1.05, dihedralDeg: 0, thicknessRoot: 0.10, thicknessTip: 0.06, shapeType: 'taper' };
        [-1, 1].forEach(side => {
          const hs = AircraftGeo.createCustomWing({ ...hOpts, side, mat: partTopMat, matBot: b29BotMat }); hs.position.set(0, 0.48, tailZ); root.add(hs);
          const el = AircraftGeo.createMatchedControlSurface(hOpts, 0.48, tailZ, 0.14, 0.90, 0.68, side, partTopMat, b29BotMat);
          root.add(el); elevators.push(el);
        });
        const b29RudderMat = liv.id === 'b29_red'
          ? new THREE.MeshStandardMaterial({ map: TextureFactory.getPanelColorTexture('#b91c1c', false), roughness: 0.45 })
          : partTopMat;
        const { finGroup, rudderPivot } = AircraftGeo.createVerticalTail('b29', vTailMat, b29RudderMat);
        finGroup.position.set(0, 0.70, 11.20); root.add(finGroup); rudders.push(rudderPivot);

        gunBarrels.push(new THREE.Vector3(-0.3, -0.5, -14.8), new THREE.Vector3(0.3, -0.5, -14.8));
        const tipEval = AircraftGeo.evalWingPlanform(wingParams, 0.99);
        return {
          mesh: root, props, sirenProps, bombDoors, storedBombs, bombArm, prop: props[0], ailerons, elevators, rudders, rudder: rudders[0], gunBarrels,
          wingTips: [new THREE.Vector3(-tipEval.xBase, -0.05 + tipEval.yBase, wingAnchorZ + tipEval.teZ), new THREE.Vector3(tipEval.xBase, -0.05 + tipEval.yBase, wingAnchorZ + tipEval.teZ)]
        };
      }

      // =====================================================================
      // 2. NAKAJIMA G5N2 SHINZAN (深山)
      // =====================================================================
      if (spec.id === 'g5n2') {
        const sections = [
          { z: -15.40, rx: 0.16, ryTop: 0.16, ryBot: 0.16, yOff: -0.35, p: 2.2 },
          { z: -14.60, rx: 0.72, ryTop: 0.62, ryBot: 0.66, yOff: -0.25, p: 2.2 },
          { z: -13.10, rx: 1.06, ryTop: 0.94, ryBot: 1.02, yOff: -0.10, p: 2.2 },
          { z: -11.45, rx: 1.24, ryTop: 1.04, ryBot: 1.18, yOff: -0.04, p: 2.2 },
          { z: -10.15, rx: 1.32, ryTop: 1.62, ryBot: 1.26, yOff: 0.0,   p: 2.4 },
          { z: -6.20,  rx: 1.38, ryTop: 1.68, ryBot: 1.32, yOff: 0.0,   p: 2.4 },
          { z: 1.50,   rx: 1.34, ryTop: 1.62, ryBot: 1.28, yOff: 0.04,  p: 2.3 },
          { z: 8.50,   rx: 0.92, ryTop: 1.15, ryBot: 0.92, yOff: 0.14,  p: 2.2 },
          { z: 13.60,  rx: 0.44, ryTop: 0.58, ryBot: 0.42, yOff: 0.25 },
          { z: 15.45,  rx: 0.24, ryTop: 0.36, ryBot: 0.24, yOff: 0.30 }
        ];

        const noseGlassMat = makeGlassMat('g5n_nose');
        const cpGlassMat   = makeGlassMat('g5n_cockpit');
        const domeGlassMat = makeGlassMat('greenhouse');
        const aotakeMat = new THREE.MeshStandardMaterial({ color: 0x1b6b63, metalness: 0.58, roughness: 0.34, side: THREE.DoubleSide });
        const aotakeDoorInnerMat = new THREE.MeshStandardMaterial({ color: 0x1b6b63, metalness: 0.58, roughness: 0.34, side: THREE.BackSide });

        const hull = AircraftGeo.createZonedFuselageLoft(
          sections,
          [bodyMat, noseGlassMat, cpGlassMat],
          [
            { matIdx: 1, zMin: -15.50, zMax: -13.10, tMin: 0, tMax: Math.PI * 2 },
            { matIdx: 2, zMin: -11.45, zMax: -9.85,  tMin: Math.PI * 0.10, tMax: Math.PI * 0.90 }
          ],
          80, 48,
          [
            { id: 'main', zMin: -5.4, zMax: 0.6, rMin: 32, rMax: 40, innerMat: aotakeDoorInnerMat }
          ]
        );
        root.add(hull.mesh);

        const bay = createG5N2BombBayInterior(hull.bayResults.main, aotakeMat, darkMat, silverMat);
        root.add(bay.bayGrp);
        bombDoors = bay.bombDoors;
        storedBombs = bay.storedBombs;

        [-0.42, 0.42].forEach((ax, i) => {
          const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 1.35, 6), darkMat);
          mast.position.set(ax, 2.22, -9.1 + i * 1.4);
          root.add(mast);
        });
        const noseLoop = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.72, 6), darkMat);
        noseLoop.position.set(0, -1.25, -11.6); noseLoop.rotation.x = -0.22; root.add(noseLoop);

        const noseGun = AircraftGeo.createGunAssembly('7.7mm', darkMat, silverMat, true); noseGun.position.set(0, -0.35, -14.95);
        gunBarrels.push(new THREE.Vector3(0, -0.35, -15.85));
        root.add(noseGun);

        // 背部銃座台座は上部迷彩色 partTopMat（下面色が混ざらない）
        const dorsalBase = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.74, 0.28, 18), partTopMat); dorsalBase.position.set(0, 1.56, -3.6);
        const dorsalDome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), domeGlassMat); dorsalDome.position.set(0, 1.66, -3.6);
        const dorsal20 = AircraftGeo.createGunAssembly('20mm', darkMat, silverMat, true); dorsal20.rotation.y = Math.PI; dorsal20.rotation.x = 0.22; dorsal20.position.set(0, 1.84, -3.35);
        root.add(dorsalBase, dorsalDome, dorsal20);

        [-1, 1].forEach(s => {
          const blister = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 12), domeGlassMat);
          blister.scale.set(0.55, 0.85, 1.75); blister.position.set(s * 1.12, 0.24, 4.5);
          const bGun = AircraftGeo.createGunAssembly('7.7mm', darkMat, silverMat, true);
          bGun.rotation.y = s * -Math.PI / 2 + s * 0.35; bGun.position.set(s * 1.16, 0.24, 4.55);
          root.add(blister, bGun);
        });
        const ventralDome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 10), domeGlassMat); ventralDome.position.set(0, -1.14, 4.0);
        const ventralGun = AircraftGeo.createGunAssembly('7.7mm', darkMat, silverMat, true); ventralGun.rotation.y = Math.PI; ventralGun.rotation.x = -0.25; ventralGun.position.set(0, -1.30, 4.25);
        root.add(ventralDome, ventralGun);

        const tailDome = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.05, 12), domeGlassMat); tailDome.rotation.x = Math.PI / 2; tailDome.position.set(0, 0.32, 15.48);
        const tail20 = AircraftGeo.createGunAssembly('20mm', darkMat, silverMat, true); tail20.rotation.y = Math.PI; tail20.position.set(0, 0.32, 15.28);
        root.add(tailDome, tail20);

        [-1, 1].forEach(s => root.add(AircraftGeo.createCurvedFuselageDecal(sections, 7.6, 1.25, 0.50, s, insigniaTex)));

        // 主翼は rootX=1.00 から外へ延ばし、爆弾倉内部を横切らないようにする
        const wingParams = { rootX: 1.00, halfSpan: 21.07, rootChord: 7.05, tipChord: 2.15, sweepBack: 4.15, dihedralDeg: 5.5, thicknessRoot: 0.16, thicknessTip: 0.08, shapeType: 'dc4e' };
        const wingAnchorZ = -3.40;
        [-1, 1].forEach(side => {
          const wing = AircraftGeo.createCustomWing({ ...wingParams, side, mat: wingMat, matBot: wingBotMat }); wing.position.set(0, -0.02, wingAnchorZ); root.add(wing);
          const ail = AircraftGeo.createMatchedControlSurface(wingParams, -0.02, wingAnchorZ, 0.60, 0.92, 0.78, side, partTopMat, wingBotMat);
          root.add(ail); ailerons.push({ mesh: ail, side });
          root.add(AircraftGeo.createCurvedWingDecal(wingParams, 0, -0.02, wingAnchorZ, 0.62, 0.44, 1.70, side, insigniaTex));

          [0.17, 0.39].forEach((uEng, idx) => {
            const wp = AircraftGeo.evalWingPlanform(wingParams, uEng);
            root.add(createHeavyNacelle('g5n2', idx === 0, side * wp.xBase, -0.02 + wp.yBase, wingAnchorZ + wp.leZ, 0.76, 1.44, cowlMat, partTopMat, wingBotMat, darkMat, silverMat, spinMat, props));
          });
        });
        AircraftGeo.addNavLights(root, wingParams, -0.02, wingAnchorZ);

        // 水平尾翼（上=濃緑 partTopMat, 下=明灰白 partBotMat）＋双垂直尾翼（純粋な濃緑 vTailMat＋黄色機番）
        const tailZ = 12.15;
        const hOpts = { halfSpan: 6.85, rootChord: 3.15, tipChord: 2.25, sweepBack: 0.75, dihedralDeg: 0, thicknessRoot: 0.10, thicknessTip: 0.07, shapeType: 'taper', flushTip: true };
        const tailNumTex = TextureFactory.getTailCodeTex('240', '#facc15');
        const tailNumMat = new THREE.MeshBasicMaterial({ map: tailNumTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
        [-1, 1].forEach(side => {
          const hs = AircraftGeo.createCustomWing({ ...hOpts, side, mat: partTopMat, matBot: partBotMat }); hs.position.set(0, 0.45, tailZ); root.add(hs);
          const el = AircraftGeo.createMatchedControlSurface(hOpts, 0.45, tailZ, 0.14, 0.90, 0.70, side, partTopMat, partBotMat);
          root.add(el); elevators.push(el);

          const tipH = AircraftGeo.evalWingPlanform(hOpts, 0.996);
          const { finGroup, rudderPivot } = AircraftGeo.createVerticalTail('g5n2', vTailMat, vTailMat);
          finGroup.position.set(side * tipH.xBase, 0.45, tailZ + tipH.leZ + tipH.chord * 0.48);
          const numPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), tailNumMat);
          numPlane.position.set(side * 0.22, 1.25, 0.20);
          numPlane.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
          finGroup.add(numPlane);
          root.add(finGroup);
          rudders.push(rudderPivot);
        });

        const tipEval = AircraftGeo.evalWingPlanform(wingParams, 0.99);
        return {
          mesh: root, props, sirenProps, bombDoors, storedBombs, bombArm, prop: props[0], ailerons, elevators, rudders, rudder: rudders[0], gunBarrels,
          wingTips: [new THREE.Vector3(-tipEval.xBase, -0.02 + tipEval.yBase, wingAnchorZ + tipEval.teZ), new THREE.Vector3(tipEval.xBase, -0.02 + tipEval.yBase, wingAnchorZ + tipEval.teZ)]
        };
      }

      // =====================================================================
      // 3. JUNKERS JU 87 B-2 "STUKA"
      // =====================================================================
      const sections = [
        { z: -5.10, rx: 0.34, ryTop: 0.34, ryBot: 0.34, yOff: 0.02 },
        { z: -4.25, rx: 0.44, ryTop: 0.48, ryBot: 0.54, yOff: 0.0,  p: 2.2 },
        { z: -2.40, rx: 0.52, ryTop: 0.56, ryBot: 0.58, yOff: 0.02, p: 2.3 },
        { z: -0.40, rx: 0.52, ryTop: 0.58, ryBot: 0.58, yOff: 0.04, p: 2.3 },
        { z: 2.00,  rx: 0.40, ryTop: 0.50, ryBot: 0.44, yOff: 0.08, p: 2.2 },
        { z: 4.90,  rx: 0.14, ryTop: 0.28, ryBot: 0.20, yOff: 0.14, p: 2.1 },
        { z: 5.75,  rx: 0.04, ryTop: 0.08, ryBot: 0.06, yOff: 0.16 }
      ];
      root.add(AircraftGeo.createSmoothLoft(sections, bodyMat, 38, 28, true).mesh);

      const chinColMat = liv.id === 'stuka_eu'
        ? new THREE.MeshStandardMaterial({ map: TextureFactory.getPanelColorTexture('#eab308', false), roughness: 0.55 })
        : partBotMat;
      root.add(AircraftGeo.createSmoothLoft([
        { z: -4.95, rx: 0.28, ryTop: 0.12, ryBot: 0.34, yOff: -0.34, p: 2.6 },
        { z: -4.35, rx: 0.34, ryTop: 0.16, ryBot: 0.46, yOff: -0.42, p: 2.7 },
        { z: -3.45, rx: 0.32, ryTop: 0.16, ryBot: 0.44, yOff: -0.40, p: 2.6 },
        { z: -2.65, rx: 0.16, ryTop: 0.12, ryBot: 0.18, yOff: -0.30, p: 2.3 }
      ], chinColMat, 14, 18, true).mesh);
      const chinGrill = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.10), darkMat); chinGrill.position.set(0, -0.58, -4.55); root.add(chinGrill);

      [-1, 1].forEach(s => {
        for (let e = 0; e < 6; e++) {
          const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.15, 8), exhaustMat);
          stack.rotation.z = s * Math.PI / 2; stack.rotation.y = s * -0.45; stack.position.set(s * 0.47, 0.06, -4.35 + e * 0.22); root.add(stack);
        }
      });

      const propGroup = AircraftGeo.createPropellerAssembly({
        spinR: 0.335, spinnerLen: 0.65, bladeCount: 3, bladeScale: 1.08, spinMat, hubMat: silverMat, darkMat, isRadial: false
      });
      propGroup.position.set(0, 0.02, -5.125);
      root.add(propGroup); props.push(propGroup);

      const glassMat = makeGlassMat('greenhouse');
      const canopy = AircraftGeo.createLoftedCanopy(-1.65, 1.35, 0.38, 0.48, glassMat);
      canopy.position.set(0, 0.48, 0);
      const rearMG = AircraftGeo.createGunAssembly('7.7mm', darkMat, silverMat, true);
      rearMG.rotation.y = Math.PI; rearMG.rotation.x = 0.22; rearMG.position.set(0, 0.80, 0.85);
      root.add(canopy, rearMG);

      const wingParams = { halfSpan: 6.90, rootChord: 2.95, tipChord: 1.35, sweepBack: 0.45, dihedralDeg: 0, thicknessRoot: 0.14, thicknessTip: 0.09, shapeType: 'gull' };
      const wingAnchorZ = -1.15;
      [-1, 1].forEach(side => {
        const wing = AircraftGeo.createCustomWing({ ...wingParams, side, mat: wingMat, matBot: wingBotMat }); wing.position.set(0, -0.32, wingAnchorZ); root.add(wing);
        const ail = AircraftGeo.createMatchedControlSurface(wingParams, -0.32, wingAnchorZ, 0.56, 0.90, 0.78, side, partTopMat, wingBotMat);
        root.add(ail); ailerons.push({ mesh: ail, side });
        root.add(AircraftGeo.createCurvedWingDecal(wingParams, 0, -0.32, wingAnchorZ, 0.60, 0.44, 0.78, side, insigniaTex));

        const wpElbow = AircraftGeo.evalWingPlanform(wingParams, 0.28);
        const ex = side * wpElbow.xBase, ey = -0.32 + wpElbow.yBase, ez = wingAnchorZ + wpElbow.leZ + 0.55;
        root.add(AircraftGeo.createSmoothLoft([
          { z: ez - 0.65, rx: 0.08, ryTop: 0.14, ryBot: 0.14, yOff: ey - 1.15, xOff: ex },
          { z: ez - 0.15, rx: 0.16, ryTop: 0.28, ryBot: 0.26, yOff: ey - 1.15, xOff: ex },
          { z: ez + 0.45, rx: 0.13, ryTop: 0.22, ryBot: 0.20, yOff: ey - 1.15, xOff: ex },
          { z: ez + 0.95, rx: 0.03, ryTop: 0.08, ryBot: 0.08, yOff: ey - 1.15, xOff: ex }
        ], partBotMat, 12, 16, true).mesh);
        root.add(AircraftGeo.createSmoothLoft([
          { z: ez - 0.12, rx: 0.07, ryTop: 0.55, ryBot: 0.55, yOff: ey - 0.55, xOff: ex },
          { z: ez + 0.25, rx: 0.05, ryTop: 0.55, ryBot: 0.55, yOff: ey - 0.55, xOff: ex }
        ], partBotMat, 6, 12, true).mesh);
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 16), darkMat); tire.rotation.z = Math.PI / 2; tire.position.set(ex, ey - 1.32, ez - 0.05); root.add(tire);

        const sirenGrp = new THREE.Group(); sirenGrp.position.set(ex, ey - 0.22, ez - 0.28);
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.32), darkMat); bracket.position.set(0, 0.04, 0.16);
        const hornBell = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.055, 0.32, 14), silverMat); hornBell.rotation.x = Math.PI / 2;
        const slottedRear = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.045, 0.14, 12), darkMat); slottedRear.rotation.x = Math.PI / 2; slottedRear.position.z = 0.18;
        const sirenRotor = new THREE.Group(); sirenRotor.position.set(0, 0, -0.18);
        const sHub = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 8), darkMat); sHub.rotation.x = -Math.PI / 2;
        const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.042, 0.015), silverMat); sBlade.rotation.y = 0.35;
        sirenRotor.add(sHub, sBlade); sirenGrp.add(bracket, hornBell, slottedRear, sirenRotor);
        root.add(sirenGrp); sirenProps.push(sirenRotor);

        const wpGun = AircraftGeo.evalWingPlanform(wingParams, 0.46), gx = side * wpGun.xBase, gy = -0.32 + wpGun.yBase, gz = wingAnchorZ + wpGun.leZ;
        const brake = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.20), darkMat); brake.position.set(gx, gy - 0.18, gz + 0.45);
        [-0.4, 0.4].forEach(stx => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), darkMat); st.position.set(gx + stx, gy - 0.10, gz + 0.45); root.add(st); });
        const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.35, 8), darkMat); gun.rotation.x = Math.PI / 2; gun.position.set(gx, gy, gz - 0.12);
        root.add(brake, gun); gunBarrels.push(new THREE.Vector3(gx, gy, gz - 0.32));

        [0.37, 0.43].forEach(ub => {
          const wpb = AircraftGeo.evalWingPlanform(wingParams, ub);
          const sc50 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 8), bombMat);
          sc50.rotation.x = Math.PI / 2; sc50.position.set(side * wpb.xBase, -0.32 + wpb.yBase - 0.24, wingAnchorZ + wpb.leZ + 0.75); root.add(sc50);
        });
      });
      AircraftGeo.addNavLights(root, wingParams, -0.32, wingAnchorZ);

      bombArm = new THREE.Group(); bombArm.position.set(0, -0.48, -0.85);
      const swingFork = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.55), silverMat); swingFork.position.set(0, -0.15, 0);
      const sc500Grp = new THREE.Group(); sc500Grp.position.set(0, -0.32, 0);
      const bombBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.45, 14), bombMat); bombBody.rotation.x = Math.PI / 2;
      const bombNose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 14), bombMat); bombNose.rotation.x = -Math.PI / 2; bombNose.position.z = -0.93;
      const fin1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.35), bombMat); fin1.position.z = 0.85;
      const fin2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.44, 0.35), bombMat); fin2.position.z = 0.85;
      sc500Grp.add(bombBody, bombNose, fin1, fin2);
      bombArm.add(swingFork, sc500Grp); root.add(bombArm); storedBombs.push(sc500Grp);

      [-1, 1].forEach(s => root.add(AircraftGeo.createCurvedFuselageDecal(sections, 2.75, 0.45, 0.52, s, insigniaTex)));

      const tailZ = 4.95;
      const hOpts = { halfSpan: 2.25, rootChord: 1.25, tipChord: 0.72, sweepBack: 0.15, dihedralDeg: 0, thicknessRoot: 0.09, thicknessTip: 0.06, shapeType: 'taper' };
      [-1, 1].forEach(side => {
        const hs = AircraftGeo.createCustomWing({ ...hOpts, side, mat: partTopMat, matBot: partBotMat }); hs.position.set(0, 0.22, tailZ); root.add(hs);
        const el = AircraftGeo.createMatchedControlSurface(hOpts, 0.22, tailZ, 0.16, 0.88, 0.70, side, partTopMat, partBotMat); root.add(el); elevators.push(el);
      });
      const { finGroup, rudderPivot } = AircraftGeo.createVerticalTail('ju87b2', vTailMat, vTailMat);
      finGroup.position.set(0, 0.22, tailZ + 0.05); root.add(finGroup); rudders.push(rudderPivot);

      const tw = new THREE.Group(); tw.position.set(0, -0.05, tailZ - 0.15);
      const twStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 6), silverMat); twStrut.rotation.x = -0.35;
      const twTire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), darkMat); twTire.rotation.z = Math.PI / 2; twTire.position.set(0, -0.16, 0.06);
      tw.add(twStrut, twTire); root.add(tw);

      const tipEval = AircraftGeo.evalWingPlanform(wingParams, 0.99);
      return {
        mesh: root, props, sirenProps, bombDoors, storedBombs, bombArm, prop: props[0], ailerons, elevators, rudders, rudder: rudders[0], gunBarrels,
        wingTips: [new THREE.Vector3(-tipEval.xBase, -0.32 + tipEval.yBase, wingAnchorZ + tipEval.teZ), new THREE.Vector3(tipEval.xBase, -0.32 + tipEval.yBase, wingAnchorZ + tipEval.teZ)]
      };
    }
  };

  global.SkyBomberModels = SkyBomberModels;
})(window);