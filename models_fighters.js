// ============================================================================
// SKY LEGENDS 3D - PRECISION FIGHTER MODELS & HISTORICAL LIVERIES (models_fighters.js)
// Fighters: A6M5 Zero, P-51D Mustang, Bf 109 G-6, Spitfire Mk.IXc
// ============================================================================
(function (global) {
  'use strict';

  const { TextureFactory, AircraftGeo } = global.SkyModels;

  function getFighterFuselageOrWingTexture(spec, livery, isWing) {
    const key = `f_${spec.id}_${livery.id}_${isWing ? 'w' : 'f'}`;
    if (TextureFactory.cache[key]) return TextureFactory.cache[key];

    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = livery.top; ctx.fillRect(0, 0, 512, 512);

    if (livery.metal) {
      for (let y = 0; y < 512; y += 64) {
        for (let x = 0; x < 512; x += 64) {
          const shade = 184 + ((x * 11 + y * 17) % 28);
          ctx.fillStyle = `rgb(${shade},${shade + 5},${shade + 11})`;
          ctx.fillRect(x, y, 64, 64);
        }
      }
    }

    if (spec.id === 'a6m5') {
      if (!isWing) {
        ctx.fillStyle = livery.bottom; ctx.fillRect(0, 44, 512, 168);
        if (livery.id === 'ijn_green' || livery.id === 'ijn_tiger') {
          for (let i = 0; i < 65; i++) {
            ctx.fillStyle = 'rgba(72,94,64,0.20)';
            ctx.fillRect((i * 89) % 512, 230 + (i * 53) % 260, 42, 22);
          }
        }
        // 風防前方のつや消し黒防眩塗装
        ctx.fillStyle = '#12161d'; ctx.fillRect(0, 326, 128, 116);
        if (livery.id === 'ijn_tiger') {
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(322, 0, 26, 512);
          ctx.fillStyle = '#bd1e24'; ctx.fillRect(354, 0, 14, 512);
        } else if (livery.id === 'ijn_ame') {
          ctx.fillStyle = '#bd1e24'; ctx.fillRect(334, 0, 22, 512);
        }
      } else {
        ctx.fillStyle = '#e69d00'; ctx.fillRect(0, 486, 175, 26);
        ctx.strokeStyle = '#bd1e24'; ctx.lineWidth = 4;
        ctx.strokeRect(10, 45, 76, 380);
        if (livery.id !== 'ijn_ame') {
          ctx.fillStyle = 'rgba(185,195,202,0.18)';
          for (let c = 0; c < 45; c++) ctx.fillRect((c * 17) % 90, 120 + (c * 31) % 240, 5, 3);
        }
      }
    } else if (spec.id === 'p51d') {
      if (!isWing) {
        if (livery.id === 'us_silver') {
          for (let x = 0; x < 64; x += 16) {
            for (let y = 0; y < 512; y += 16) {
              ctx.fillStyle = ((x / 16 + y / 16) % 2 === 0) ? '#d62828' : '#facc15';
              ctx.fillRect(x, y, 16, 16);
            }
          }
          ctx.fillStyle = '#3a462b'; ctx.fillRect(64, 342, 130, 84);
          ctx.fillStyle = '#d62828'; ctx.fillRect(465, 0, 47, 512);
        } else if (livery.id === 'us_blue') {
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, 82, 512);
          ctx.fillStyle = '#3a462b'; ctx.fillRect(82, 342, 110, 84);
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(468, 0, 44, 512);
        } else {
          ctx.fillStyle = livery.bottom; ctx.fillRect(0, 46, 512, 164);
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#f8fafc' : '#111827';
            ctx.fillRect(285 + s * 20, 0, 20, 512);
          }
        }
      } else {
        if (livery.id === 'us_od') {
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#f8fafc' : '#111827';
            ctx.fillRect(105 + s * 24, 0, 24, 512);
          }
        }
        ctx.fillStyle = '#181c22'; ctx.fillRect(12, 60, 12, 380);
      }
    } else if (spec.id === 'bf109g6') {
      if (!isWing) {
        if (livery.id === 'de_gray') {
          ctx.fillStyle = livery.bottom; ctx.fillRect(0, 0, 512, 275);
          ctx.fillStyle = livery.top2; ctx.fillRect(0, 325, 512, 125);
          for (let i = 0; i < 95; i++) {
            ctx.fillStyle = i % 2 ? 'rgba(72,82,76,0.52)' : 'rgba(90,99,104,0.48)';
            const mx = 110 + (i * 67) % 340;
            const my = i % 2 ? (220 + (i * 31) % 60) : (465 + (i * 29) % 45);
            ctx.beginPath(); ctx.arc(mx, my, 5 + (i % 7), 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#eab308'; ctx.fillRect(0, 55, 88, 146);
          ctx.fillStyle = '#181c22'; ctx.fillRect(342, 0, 16, 512);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(358, 0, 18, 512);
          ctx.fillStyle = '#181c22'; ctx.fillRect(376, 0, 16, 512);
        } else if (livery.id === 'de_desert') {
          ctx.fillStyle = livery.bottom; ctx.fillRect(0, 0, 512, 272);
          for (let i = 0; i < 65; i++) {
            ctx.fillStyle = 'rgba(85,97,68,0.55)';
            ctx.beginPath(); ctx.ellipse(90 + (i * 73) % 380, 250 + (i * 41) % 240, 16, 9, i, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(346, 0, 36, 512);
        } else {
          ctx.fillStyle = livery.bottom; ctx.fillRect(0, 0, 512, 270);
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 75; i++) { ctx.beginPath(); ctx.ellipse((i * 83) % 512, 260 + (i * 119) % 250, 22, 12, i, 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = '#eab308'; ctx.fillRect(334, 0, 30, 512);
        }
      } else {
        ctx.fillStyle = livery.top2 || '#48524c';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(290, 0); ctx.lineTo(180, 280); ctx.lineTo(0, 230); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(270, 240); ctx.lineTo(512, 140); ctx.lineTo(512, 430); ctx.lineTo(210, 512); ctx.closePath(); ctx.fill();
        if (livery.id === 'de_desert') { ctx.fillStyle = '#f8fafc'; ctx.fillRect(435, 0, 77, 512); }
      }
    } else if (spec.id === 'spitfire9') {
      if (!isWing) {
        ctx.fillStyle = livery.bottom; ctx.fillRect(0, 44, 512, 168);
        ctx.fillStyle = livery.top2;
        ctx.beginPath(); ctx.ellipse(160, 360, 110, 95, 0.3, 0, Math.PI * 2); ctx.ellipse(390, 360, 95, 110, -0.3, 0, Math.PI * 2); ctx.fill();
        if (livery.id === 'uk_day') {
          ctx.fillStyle = '#98b4a6'; ctx.fillRect(336, 0, 30, 512);
        } else if (livery.id === 'uk_dday') {
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#f8fafc' : '#111827';
            ctx.fillRect(285 + s * 20, 0, 20, 512);
          }
        }
      } else {
        ctx.fillStyle = livery.top2;
        ctx.beginPath(); ctx.ellipse(150, 150, 155, 95, 0.4, 0, Math.PI * 2); ctx.ellipse(390, 360, 140, 110, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.fillRect(195, 492, 265, 20);
        if (livery.id === 'uk_dday') {
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#f8fafc' : '#111827';
            ctx.fillRect(105 + s * 24, 0, 24, 512);
          }
        }
      }
    }

    if (!isWing) {
      const exGrad = ctx.createLinearGradient(95, 0, 210, 0);
      exGrad.addColorStop(0, 'rgba(20, 18, 16, 0.35)'); exGrad.addColorStop(1, 'rgba(20, 18, 16, 0)');
      ctx.fillStyle = exGrad; ctx.fillRect(95, 270, 115, 32); ctx.fillRect(95, 455, 115, 32);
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

  const SkyFighterModels = {
    build(spec, liv) {
      const root = new THREE.Group();
      const base = AircraftGeo.makeBaseMaterials(spec, liv);
      const { darkMat, exhaustMat, silverMat, cowlMat, spinMat, partTopMat, partBotMat, vTailMat, wingBotMat, makeGlassMat } = base;

      const bodyTex = getFighterFuselageOrWingTexture(spec, liv, false);
      const wingTex = getFighterFuselageOrWingTexture(spec, liv, true);
      const insigniaTex = TextureFactory.getInsigniaTex(spec.nationCode);

      const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, metalness: liv.metal ? 0.78 : 0.25, roughness: liv.metal ? 0.26 : 0.56 });
      const wingMat = new THREE.MeshStandardMaterial({ map: wingTex, metalness: liv.metal ? 0.78 : 0.25, roughness: liv.metal ? 0.26 : 0.56 });

      // パーツ別・史実配色用 方向舵マテリアル
      let rudderMat = vTailMat;
      if (spec.id === 'bf109g6') {
        const rCol = liv.id === 'de_desert' ? '#f8fafc' : '#eab308';
        rudderMat = new THREE.MeshStandardMaterial({ map: TextureFactory.getPanelColorTexture(rCol, false), roughness: 0.55 });
      } else if (spec.id === 'p51d') {
        const rCol = liv.id === 'us_silver' ? '#d62828' : (liv.id === 'us_blue' ? '#1d4ed8' : '#434d36');
        rudderMat = new THREE.MeshStandardMaterial({ map: TextureFactory.getPanelColorTexture(rCol, liv.metal && liv.id === 'us_od'), roughness: 0.42, metalness: 0.35 });
      }

      const props = [], sirenProps = [], bombDoors = [], storedBombs = [], ailerons = [], elevators = [], rudders = [], gunBarrels = [];

      let sections = [];
      if (spec.id === 'a6m5') {
        sections = [
          { z: -3.15, rx: 0.56, ryTop: 0.56, ryBot: 0.56, yOff: 0.0 },
          { z: -2.85, rx: 0.58, ryTop: 0.59, ryBot: 0.58, yOff: 0.0 },
          { z: -2.45, rx: 0.54, ryTop: 0.57, ryBot: 0.54, yOff: 0.02 },
          { z: -1.00, rx: 0.52, ryTop: 0.57, ryBot: 0.52, yOff: 0.04 },
          { z: 0.45,  rx: 0.45, ryTop: 0.54, ryBot: 0.45, yOff: 0.06 },
          { z: 2.35,  rx: 0.27, ryTop: 0.39, ryBot: 0.30, yOff: 0.08 },
          { z: 4.35,  rx: 0.10, ryTop: 0.22, ryBot: 0.14, yOff: 0.10 },
          { z: 4.82,  rx: 0.02, ryTop: 0.05, ryBot: 0.04, yOff: 0.10 }
        ];
      } else if (spec.id === 'p51d') {
        sections = [
          { z: -4.45, rx: 0.28, ryTop: 0.28, ryBot: 0.28, yOff: 0.02 },
          { z: -3.70, rx: 0.40, ryTop: 0.45, ryBot: 0.52, yOff: 0.0 },
          { z: -2.20, rx: 0.49, ryTop: 0.56, ryBot: 0.64, yOff: 0.0 },
          { z: -0.55, rx: 0.49, ryTop: 0.58, ryBot: 0.66, yOff: -0.01 },
          { z: 0.90,  rx: 0.43, ryTop: 0.50, ryBot: 0.68, yOff: 0.0 },
          { z: 2.25,  rx: 0.30, ryTop: 0.40, ryBot: 0.40, yOff: 0.05 },
          { z: 4.45,  rx: 0.10, ryTop: 0.24, ryBot: 0.18, yOff: 0.09 },
          { z: 4.92,  rx: 0.02, ryTop: 0.06, ryBot: 0.05, yOff: 0.10 }
        ];
      } else if (spec.id === 'bf109g6') {
        sections = [
          { z: -4.20, rx: 0.26, ryTop: 0.26, ryBot: 0.26, yOff: 0.0 },
          { z: -3.40, rx: 0.37, ryTop: 0.40, ryBot: 0.47, yOff: -0.02, p: 2.2 },
          { z: -2.05, rx: 0.44, ryTop: 0.50, ryBot: 0.52, yOff: 0.0, p: 2.3 },
          { z: -0.45, rx: 0.43, ryTop: 0.52, ryBot: 0.50, yOff: 0.02, p: 2.2 },
          { z: 1.40,  rx: 0.33, ryTop: 0.45, ryBot: 0.38, yOff: 0.04, p: 2.1 },
          { z: 3.95,  rx: 0.10, ryTop: 0.24, ryBot: 0.16, yOff: 0.08, p: 2.0 },
          { z: 4.50,  rx: 0.02, ryTop: 0.05, ryBot: 0.04, yOff: 0.08 }
        ];
      } else {
        sections = [
          { z: -4.55, rx: 0.27, ryTop: 0.27, ryBot: 0.27, yOff: 0.0 },
          { z: -3.55, rx: 0.39, ryTop: 0.45, ryBot: 0.50, yOff: 0.0 },
          { z: -1.90, rx: 0.46, ryTop: 0.55, ryBot: 0.52, yOff: 0.02 },
          { z: -0.40, rx: 0.46, ryTop: 0.56, ryBot: 0.49, yOff: 0.03 },
          { z: 1.50,  rx: 0.36, ryTop: 0.48, ryBot: 0.38, yOff: 0.06 },
          { z: 4.10,  rx: 0.10, ryTop: 0.25, ryBot: 0.16, yOff: 0.09 },
          { z: 4.68,  rx: 0.02, ryTop: 0.06, ryBot: 0.05, yOff: 0.10 }
        ];
      }
      root.add(AircraftGeo.createSmoothLoft(sections, bodyMat, 38, 28, true).mesh);
      [-1, 1].forEach(s => root.add(AircraftGeo.createCurvedFuselageDecal(sections, 1.55, spec.nationCode === 'us' ? 0.55 : 0.36, 0.55, s, insigniaTex)));

      // プロペラ・カウリング
      if (spec.id === 'a6m5') {
        const cowlPts = [
          new THREE.Vector2(0.42, -0.50), new THREE.Vector2(0.51, -0.52), new THREE.Vector2(0.59, -0.38),
          new THREE.Vector2(0.62, -0.08), new THREE.Vector2(0.61, 0.48), new THREE.Vector2(0.53, 0.52),
          new THREE.Vector2(0.49, 0.02),  new THREE.Vector2(0.42, -0.46), new THREE.Vector2(0.42, -0.50)
        ];
        const cowlGeo = new THREE.LatheGeometry(cowlPts, 28); cowlGeo.rotateX(Math.PI / 2);
        const cowl = new THREE.Mesh(cowlGeo, cowlMat); cowl.position.set(0, 0, -3.35); root.add(cowl);

        const firewall = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 20), darkMat);
        firewall.rotation.x = Math.PI / 2; firewall.position.set(0, 0, -3.22); root.add(firewall);

        for (let row = 0; row < 2; row++) {
          for (let c = 0; c < 7; c++) {
            const a = (c / 7) * Math.PI * 2 + row * 0.45;
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.36, 10), darkMat);
            cyl.position.set(Math.cos(a) * 0.30, Math.sin(a) * 0.30, -3.56 + row * 0.16); cyl.rotation.z = a - Math.PI / 2;
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), silverMat);
            rod.position.set(Math.cos(a) * 0.29, Math.sin(a) * 0.29, -3.62 + row * 0.16); rod.rotation.z = a - Math.PI / 2;
            root.add(cyl, rod);
          }
        }
        const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.26, 16), silverMat);
        crank.rotation.x = Math.PI / 2; crank.position.set(0, 0, -3.76); root.add(crank);
        const propShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.32, 12), silverMat);
        propShaft.rotation.x = Math.PI / 2; propShaft.position.set(0, 0, -3.95); root.add(propShaft);

        const propGroup = AircraftGeo.createPropellerAssembly({
          spinR: 0.21, spinnerLen: 0.46, bladeCount: 3, bladeScale: 1.0, spinMat, hubMat: silverMat, darkMat, isRadial: true
        });
        propGroup.position.set(0, 0, -4.10);
        root.add(propGroup); props.push(propGroup);
      } else {
        const noseSec = sections[0];
        const propGroup = AircraftGeo.createPropellerAssembly({
          spinR: noseSec.rx * 0.985, spinnerLen: 0.72, bladeCount: spec.propBlades, bladeScale: 1.0,
          spinMat, hubMat: silverMat, darkMat, isRadial: false, hasCannonHole: spec.id === 'bf109g6'
        });
        propGroup.position.set(0, noseSec.yOff || 0, noseSec.z - 0.025);
        root.add(propGroup); props.push(propGroup);
      }

      // キャノピー＋内部コックピット（防弾背板・照準器）
      const frameStyle = spec.id === 'p51d' ? 'bubble' : (spec.id === 'bf109g6' ? 'erla' : 'greenhouse');
      const fighterGlassMat = makeGlassMat(frameStyle);
      const canopy = spec.id === 'p51d'
        ? AircraftGeo.createLoftedCanopy(-1.15, 0.55, 0.34, 0.40, fighterGlassMat)
        : AircraftGeo.createLoftedCanopy(-1.10, 0.85, 0.34, 0.39, fighterGlassMat);
      canopy.position.set(0, 0.48, 0);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.06), darkMat);
      seatBack.position.set(0, 0.58, 0.05); seatBack.rotation.x = -0.18;
      root.add(canopy, seatBack);

      // 主翼（上下面で色完全分離）
      const wingParams = {
        a6m5:      { halfSpan: 5.50, rootChord: 2.45, tipChord: 1.05, sweepBack: 0.45, dihedralDeg: 5.5, thicknessRoot: 0.14, thicknessTip: 0.08, shapeType: 'rounded' },
        p51d:      { halfSpan: 5.64, rootChord: 2.38, tipChord: 1.12, sweepBack: 0.52, dihedralDeg: 5.0, thicknessRoot: 0.13, thicknessTip: 0.09, shapeType: 'laminar' },
        bf109g6:   { halfSpan: 4.96, rootChord: 2.15, tipChord: 0.96, sweepBack: 0.55, dihedralDeg: 6.2, thicknessRoot: 0.14, thicknessTip: 0.09, shapeType: 'taper' },
        spitfire9: { halfSpan: 5.62, rootChord: 2.55, tipChord: 0.65, sweepBack: 0.40, dihedralDeg: 5.8, thicknessRoot: 0.13, thicknessTip: 0.08, shapeType: 'ellipse' }
      }[spec.id];

      const wingAnchorZ = spec.id === 'a6m5' ? -0.90 : -0.85;
      [-1, 1].forEach(side => {
        const wing = AircraftGeo.createCustomWing({ ...wingParams, side, mat: wingMat, matBot: liv.metal ? null : wingBotMat });
        wing.position.set(0, -0.26, wingAnchorZ); root.add(wing);
        const ail = AircraftGeo.createMatchedControlSurface(wingParams, -0.26, wingAnchorZ, 0.54, 0.88, 0.78, side, partTopMat, liv.metal ? null : partBotMat);
        root.add(ail); ailerons.push({ mesh: ail, side });
        root.add(AircraftGeo.createCurvedWingDecal(wingParams, 0, -0.26, wingAnchorZ, 0.58, 0.44, 0.62, side, insigniaTex));
      });
      AircraftGeo.addGearBayMolds(root, wingParams, -0.26, wingAnchorZ, 0.18, darkMat);
      AircraftGeo.addNavLights(root, wingParams, -0.26, wingAnchorZ);

      // 水平尾翼（上下面専用マテリアル使用、胴体下面色が乗らない）
      const tailZ = sections[sections.length - 2].z - 0.18;
      const hOpts = { halfSpan: 1.88, rootChord: 1.06, tipChord: 0.48, sweepBack: 0.25, dihedralDeg: 0, thicknessRoot: 0.09, thicknessTip: 0.06, shapeType: spec.id === 'spitfire9' ? 'ellipse' : 'taper' };
      [-1, 1].forEach(side => {
        const hStab = AircraftGeo.createCustomWing({ ...hOpts, side, mat: partTopMat, matBot: liv.metal ? null : partBotMat });
        hStab.position.set(0, 0.14, tailZ); root.add(hStab);
        const elev = AircraftGeo.createMatchedControlSurface(hOpts, 0.14, tailZ, 0.16, 0.88, 0.70, side, partTopMat, liv.metal ? null : partBotMat);
        root.add(elev); elevators.push(elev);
      });

      // 垂直尾翼＋方向舵（専用マテリアル使用）
      const { finGroup, rudderPivot } = AircraftGeo.createVerticalTail(spec.id, vTailMat, rudderMat);
      finGroup.position.set(0, 0.15, tailZ + 0.08); root.add(finGroup); rudders.push(rudderPivot);

      // 尾輪＆収納扉
      const tw = new THREE.Group(); tw.position.set(0, -0.10, tailZ - 0.15);
      const twStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 6), silverMat); twStrut.rotation.x = -0.35;
      const twTire = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), darkMat); twTire.rotation.z = Math.PI / 2; twTire.position.set(0, -0.11, 0.04);
      tw.add(twStrut, twTire);
      if (spec.id === 'p51d') {
        [-1, 1].forEach(s => { const door = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.28), partBotMat); door.position.set(s * 0.07, -0.02, 0); door.rotation.z = s * 0.35; tw.add(door); });
      }
      root.add(tw);

      // 各機種固有ディテール（ラジエーター・排気管・バルジ・武装はすべてパーツ専用色を使用）
      if (spec.id === 'p51d') {
        root.add(AircraftGeo.createSmoothLoft([
          { z: tailZ - 1.5, rx: 0.03, ryTop: 0.08, ryBot: 0.06, yOff: 0.25 },
          { z: tailZ - 0.7, rx: 0.05, ryTop: 0.24, ryBot: 0.12, yOff: 0.26 },
          { z: tailZ + 0.05, rx: 0.06, ryTop: 0.36, ryBot: 0.16, yOff: 0.28 }
        ], partTopMat, 12, 14, true).mesh);
        root.add(AircraftGeo.createSmoothLoft([
          { z: -0.35, rx: 0.26, ryTop: 0.16, ryBot: 0.18, yOff: -0.48, p: 2.3 },
          { z: -0.10, rx: 0.33, ryTop: 0.20, ryBot: 0.28, yOff: -0.52, p: 2.4 },
          { z: 0.75,  rx: 0.34, ryTop: 0.22, ryBot: 0.32, yOff: -0.52, p: 2.3 },
          { z: 1.55,  rx: 0.24, ryTop: 0.18, ryBot: 0.22, yOff: -0.44, p: 2.2 },
          { z: 2.10,  rx: 0.08, ryTop: 0.10, ryBot: 0.08, yOff: -0.28, p: 2.0 }
        ], partBotMat, 18, 20, true).mesh);
        const scoopMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16), darkMat);
        scoopMouth.rotation.x = Math.PI / 2; scoopMouth.scale.set(1.15, 0.82, 1); scoopMouth.position.set(0, -0.56, -0.26);
        const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.025, 0.35), partBotMat); splitter.position.set(0, -0.44, -0.30);
        const exitFlap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.28), partBotMat); exitFlap.position.set(0, -0.48, 1.56); exitFlap.rotation.x = 0.28;
        root.add(scoopMouth, splitter, exitFlap);
        const chinCol = liv.id === 'us_blue' ? new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.4 }) : (liv.id === 'us_silver' ? new THREE.MeshStandardMaterial({ color: 0xd62828, metalness: 0.4, roughness: 0.4 }) : partBotMat);
        root.add(AircraftGeo.createSmoothLoft([
          { z: -3.85, rx: 0.13, ryTop: 0.08, ryBot: 0.09, yOff: -0.34 },
          { z: -3.45, rx: 0.17, ryTop: 0.12, ryBot: 0.12, yOff: -0.38 },
          { z: -2.90, rx: 0.10, ryTop: 0.10, ryBot: 0.06, yOff: -0.36 }
        ], chinCol, 10, 14, true).mesh);
        [-1, 1].forEach(s => {
          for (let e = 0; e < 6; e++) {
            const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.14, 8), exhaustMat);
            stack.rotation.z = s * Math.PI / 2; stack.rotation.y = s * -0.45; stack.position.set(s * 0.39, 0.07, -3.55 + e * 0.19); root.add(stack);
          }
          [0.32, 0.38, 0.44].forEach(uGun => {
            const wp = AircraftGeo.evalWingPlanform(wingParams, uGun);
            const gx = s * wp.xBase, gy = -0.26 + wp.yBase + 0.02, gz = wingAnchorZ + wp.leZ;
            const g = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.28, 8), darkMat); g.rotation.x = Math.PI / 2; g.position.set(gx, gy, gz - 0.06); root.add(g);
            gunBarrels.push(new THREE.Vector3(gx, gy, gz - 0.22));
          });
        });
      } else if (spec.id === 'a6m5') {
        [-1, 1].forEach(s => { const trough = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 8), darkMat); trough.rotation.x = Math.PI / 2; trough.position.set(s * 0.14, 0.49, -2.75); root.add(trough); });
        for (let e = 0; e < 6; e++) {
          [-1, 1].forEach(s => {
            const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 8), exhaustMat);
            pipe.position.set(s * 0.52, -0.02 - e * 0.055, -2.74 + e * 0.075); pipe.rotation.set(0.55, s * 0.18, s * -0.35); root.add(pipe);
          });
        }
        // 増槽懸吊架フェアリング（零戦腹部）
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.85), partBotMat);
        pylon.position.set(0, -0.52, -0.35); root.add(pylon);
        [-1, 1].forEach(s => {
          const wp = AircraftGeo.evalWingPlanform(wingParams, 0.38);
          const wx = s * wp.xBase, wy = -0.26 + wp.yBase + 0.02, wz = wingAnchorZ + wp.leZ;
          root.add(AircraftGeo.createSmoothLoft([
            { z: wz - 0.05, rx: 0.055, ryTop: 0.055, ryBot: 0.055, yOff: wy, xOff: wx },
            { z: wz + 0.25, rx: 0.075, ryTop: 0.075, ryBot: 0.075, yOff: wy, xOff: wx }
          ], partTopMat, 8, 12, true).mesh);
          const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.62, 10), darkMat); barrel.rotation.x = Math.PI / 2; barrel.position.set(wx, wy, wz - 0.28);
          const tipRing = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.030, 0.08, 10), darkMat); tipRing.rotation.x = Math.PI / 2; tipRing.position.set(wx, wy, wz - 0.56);
          root.add(barrel, tipRing); gunBarrels.push(new THREE.Vector3(wx, wy, wz - 0.62));
        });
      } else if (spec.id === 'bf109g6') {
        [-1, 1].forEach(s => {
          // 機銃バルジ「ボイレ」（上部迷彩色 partTopMat）
          root.add(AircraftGeo.createSmoothLoft([
            { z: -2.65, rx: 0.05, ryTop: 0.05, ryBot: 0.05, yOff: 0.30, xOff: s * 0.20 },
            { z: -2.25, rx: 0.14, ryTop: 0.13, ryBot: 0.10, yOff: 0.33, xOff: s * 0.26 },
            { z: -1.80, rx: 0.15, ryTop: 0.14, ryBot: 0.11, yOff: 0.33, xOff: s * 0.27 },
            { z: -1.40, rx: 0.05, ryTop: 0.06, ryBot: 0.06, yOff: 0.28, xOff: s * 0.22 }
          ], partTopMat, 12, 16, true).mesh);
          const mg131 = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.42, 8), darkMat); mg131.rotation.x = Math.PI / 2; mg131.position.set(s * 0.15, 0.36, -2.90); root.add(mg131);
          for (let e = 0; e < 6; e++) {
            const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.12, 8), exhaustMat);
            stack.rotation.z = s * Math.PI / 2; stack.rotation.y = s * -0.4; stack.position.set(s * 0.36, 0.02, -3.55 + e * 0.19); root.add(stack);
          }
          const wpWheel = AircraftGeo.evalWingPlanform(wingParams, 0.17);
          root.add(AircraftGeo.createSmoothLoft([
            { z: wingAnchorZ + wpWheel.leZ + 0.08, rx: 0.14, ryTop: 0.04, ryBot: 0.02, yOff: -0.18, xOff: s * wpWheel.xBase },
            { z: wingAnchorZ + wpWheel.leZ + 0.35, rx: 0.26, ryTop: 0.08, ryBot: 0.03, yOff: -0.16, xOff: s * wpWheel.xBase },
            { z: wingAnchorZ + wpWheel.leZ + 0.62, rx: 0.12, ryTop: 0.04, ryBot: 0.02, yOff: -0.18, xOff: s * wpWheel.xBase }
          ], partTopMat, 10, 14, true).mesh);
          const wp = AircraftGeo.evalWingPlanform(wingParams, 0.30);
          const rxPos = s * wp.xBase, ryPos = -0.26 + wp.yBase - 0.06, rzPos = wingAnchorZ + wp.leZ + 0.72;
          root.add(AircraftGeo.createSmoothLoft([
            { z: rzPos - 0.45, rx: 0.22, ryTop: 0.10, ryBot: 0.12, yOff: ryPos, xOff: rxPos, p: 2.3 },
            { z: rzPos,        rx: 0.28, ryTop: 0.12, ryBot: 0.14, yOff: ryPos, xOff: rxPos, p: 2.4 },
            { z: rzPos + 0.50, rx: 0.20, ryTop: 0.08, ryBot: 0.09, yOff: ryPos + 0.02, xOff: rxPos, p: 2.2 }
          ], partBotMat, 10, 14, true).mesh);
        });
        const chinCool = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.45), darkMat); chinCool.position.set(0, -0.45, -3.25); root.add(chinCool);
        const scCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.36, 0.02, -3.15), new THREE.Vector3(-0.49, 0.04, -2.90), new THREE.Vector3(-0.46, 0.06, -2.45), new THREE.Vector3(-0.34, 0.05, -2.15)]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(scCurve, 12, 0.09, 12, false), partTopMat));
        gunBarrels.push(new THREE.Vector3(0, 0, -4.55), new THREE.Vector3(-0.16, 0.34, -3.4), new THREE.Vector3(0.16, 0.34, -3.4));
      } else if (spec.id === 'spitfire9') {
        root.add(AircraftGeo.createSmoothLoft([
          { z: -3.20, rx: 0.11, ryTop: 0.08, ryBot: 0.09, yOff: -0.35 },
          { z: -2.75, rx: 0.14, ryTop: 0.11, ryBot: 0.13, yOff: -0.40 },
          { z: -2.05, rx: 0.08, ryTop: 0.08, ryBot: 0.06, yOff: -0.36 }
        ], partBotMat, 10, 14, true).mesh);
        [-1, 1].forEach(s => {
          for (let e = 0; e < 6; e++) {
            const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.14, 8), exhaustMat);
            stack.rotation.z = s * Math.PI / 2; stack.rotation.y = s * -0.45; stack.position.set(s * 0.39, 0.06, -3.55 + e * 0.21); root.add(stack);
          }
        });
        [1, -1].forEach(s => {
          const wp = AircraftGeo.evalWingPlanform(wingParams, 0.28);
          const rxPos = s * wp.xBase, ryPos = -0.26 + wp.yBase - 0.07, rzPos = wingAnchorZ + wp.leZ + 0.85, sc = s === 1 ? 1.0 : 0.72;
          root.add(AircraftGeo.createSmoothLoft([
            { z: rzPos - 0.45, rx: 0.24 * sc, ryTop: 0.10, ryBot: 0.13 * sc, yOff: ryPos, xOff: rxPos, p: 2.3 },
            { z: rzPos,        rx: 0.30 * sc, ryTop: 0.12, ryBot: 0.16 * sc, yOff: ryPos, xOff: rxPos, p: 2.4 },
            { z: rzPos + 0.52, rx: 0.18 * sc, ryTop: 0.08, ryBot: 0.10 * sc, yOff: ryPos + 0.02, xOff: rxPos, p: 2.2 }
          ], partBotMat, 10, 14, true).mesh);
        });
        [-1, 1].forEach(s => {
          const wp = AircraftGeo.evalWingPlanform(wingParams, 0.36);
          const wx = s * wp.xBase, wy = -0.26 + wp.yBase + 0.02, wz = wingAnchorZ + wp.leZ;
          root.add(AircraftGeo.createSmoothLoft([
            { z: wz - 0.48, rx: 0.036, ryTop: 0.036, ryBot: 0.036, yOff: wy, xOff: wx },
            { z: wz + 0.15, rx: 0.072, ryTop: 0.072, ryBot: 0.072, yOff: wy, xOff: wx }
          ], partTopMat, 8, 12, true).mesh);
          [0.48, 0.56].forEach(ug => {
            const wpg = AircraftGeo.evalWingPlanform(wingParams, ug);
            const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 6), new THREE.MeshBasicMaterial({ color: 0xc81e2b }));
            patch.rotation.x = Math.PI / 2; patch.position.set(s * wpg.xBase, -0.26 + wpg.yBase + 0.02, wingAnchorZ + wpg.leZ); root.add(patch);
          });
          gunBarrels.push(new THREE.Vector3(wx, wy, wz - 0.52));
        });
      }

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.56, 8), darkMat);
      mast.position.set(0, 0.66, 1.05); mast.rotation.x = 0.20; root.add(mast);
      const wpPitot = AircraftGeo.evalWingPlanform(wingParams, 0.62);
      const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.52, 8), darkMat);
      pitot.rotation.x = Math.PI / 2; pitot.position.set(-wpPitot.xBase, -0.26 + wpPitot.yBase - 0.02, wingAnchorZ + wpPitot.leZ - 0.15); root.add(pitot);

      const tipEval = AircraftGeo.evalWingPlanform(wingParams, 0.99);
      return {
        mesh: root, props, sirenProps, bombDoors, storedBombs, bombArm: null, prop: props[0], ailerons, elevators, rudders, rudder: rudders[0],
        gunBarrels: gunBarrels.length ? gunBarrels : [new THREE.Vector3(-1.8, -0.1, -2.0), new THREE.Vector3(1.8, -0.1, -2.0)],
        wingTips: [
          new THREE.Vector3(-tipEval.xBase, -0.26 + tipEval.yBase, wingAnchorZ + tipEval.teZ),
          new THREE.Vector3(tipEval.xBase,  -0.26 + tipEval.yBase, wingAnchorZ + tipEval.teZ)
        ]
      };
    }
  };

  global.SkyFighterModels = SkyFighterModels;
})(window);