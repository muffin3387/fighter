// ============================================================================
// SKY LEGENDS 3D - FLIGHT PHYSICS, CPU AI, REALISTIC CARRIER AAA & HUD (systems.js)
// ============================================================================
(function (global) {
  'use strict';

  const { AircraftBuilder, WorldBuilder, ISLAND_SPECS, getTerrainHeight } = global.SkyModels;
  const sfx = global.SkyAudio;

  // --------------------------------------------------------------------------
  // 1. CPU DIFFICULTY PROFILES
  // --------------------------------------------------------------------------
  const AI_DIFFICULTIES = {
    ROOKIE:  { aimJitter: 0.135, turnScale: 0.58, burstLen: 0.28, burstGap: 1.75, leadFactor: 0.58, evadeSkill: 0.50, turretMult: 1.55 },
    VETERAN: { aimJitter: 0.062, turnScale: 0.80, burstLen: 0.48, burstGap: 1.05, leadFactor: 0.82, evadeSkill: 0.76, turretMult: 1.25 },
    ACE:     { aimJitter: 0.030, turnScale: 0.96, burstLen: 0.68, burstGap: 0.62, leadFactor: 0.95, evadeSkill: 0.96, turretMult: 1.00 }
  };

  let sharedGeos = null;
  function getSharedGeos() {
    if (sharedGeos) return sharedGeos;
    const bulletGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.4, 5);
    bulletGeo.rotateX(Math.PI / 2);
    const aaBulletGeo = new THREE.CylinderGeometry(0.20, 0.20, 8.5, 5);
    aaBulletGeo.rotateX(Math.PI / 2);
    const flakShellGeo = new THREE.CylinderGeometry(0.26, 0.26, 12.0, 5);
    flakShellGeo.rotateX(Math.PI / 2);
    const bombGeo = new THREE.CylinderGeometry(0.28, 0.34, 2.4, 10);
    bombGeo.rotateX(Math.PI / 2);
    sharedGeos = {
      bulletGeo,
      aaBulletGeo,
      flakShellGeo,
      bombGeo,
      bulletMatAP: new THREE.MeshBasicMaterial({ color: 0xffd166 }),
      bulletMatHE: new THREE.MeshBasicMaterial({ color: 0xff5436 }),
      bulletMatEnemy: new THREE.MeshBasicMaterial({ color: 0xff3b3b }),
      aaMatUS: new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      aaMatJP: new THREE.MeshBasicMaterial({ color: 0xff4d2e }),
      flakShellMat: new THREE.MeshBasicMaterial({ color: 0xffae34 }),
      bombMat: new THREE.MeshStandardMaterial({ color: 0x26292e, metalness: 0.6, roughness: 0.4 })
    };
    return sharedGeos;
  }

  // --------------------------------------------------------------------------
  // 2. ENTITY CLASSES (80,000 HP FORTRESS CARRIER & AIRCRAFT)
  // --------------------------------------------------------------------------
  class CarrierEntity {
    constructor(style, team, name, posX, posZ, rotY, battleGroup) {
      const built = WorldBuilder.buildBattleCarrier(style, posX, posZ, rotY);
      this.style = style;
      this.mesh = built.mesh;
      this.aaLocalPoints = built.aaLocalPoints;
      this.heavyAaLocalPoints = built.heavyAaLocalPoints || built.aaLocalPoints;
      this.dimensions = built.dimensions;
      this.team = team;
      this.name = name;
      this.maxHp = 80000;
      this.hp = 80000;
      this.state = 'ALIVE'; // 'ALIVE' | 'SINKING' | 'SUNK'
      this.aaTimer = 0.25;
      this.closeAaTimer = 0.18;
      this.flakTimer = 0.50;
      this.sinkTime = 0;
      this.smokeTick = 0;
      this.parentGroup = battleGroup;
      battleGroup.add(this.mesh);
    }
    isOperational() { return this.state === 'ALIVE'; }
    destroyMesh() { this.parentGroup.remove(this.mesh); }
  }

  class AircraftEntity {
    constructor(spec, livery, team, isPlayer, name, spawnPos, spawnYaw, skillProfile, battleGroup) {
      this.spec = spec;
      this.livery = livery;
      this.team = team;
      this.isPlayer = isPlayer;
      this.name = name;
      this.model = AircraftBuilder.build(spec, livery);
      this.mesh = this.model.mesh;
      this.mesh.position.copy(spawnPos);
      this.mesh.rotation.set(0, spawnYaw, 0);
      this.parentGroup = battleGroup;
      battleGroup.add(this.mesh);

      this.hp = spec.maxHp;
      this.maxHp = spec.maxHp;
      this.state = 'ALIVE';

      this.speed = spec.maxSpeed * 0.74;
      this.throttle = 0.85;
      this.engTemp = 75;
      this.gunHeat = 0;
      this.overheated = false;
      this.fireTimer = 0;

      this.bombsLeft = spec.bombs ? spec.bombs.count : 0;
      this.bombMax = spec.bombs ? spec.bombs.count : 0;
      this.bombReloadTimer = 0;
      this.bombDropCd = 0;
      this.bombBayOpen = 0;
      this.bombBayTarget = 0;
      this.bombBayManual = false;
      this.bombBayAutoCloseTimer = 0;
      this.pendingBombDrop = false;

      this.turretTimers = spec.turrets.map(() => Math.random() * 0.3);

      this.modules = { engine: 100, wing: 100, ctrl: 100 };
      this.onFire = 0;
      this.ammoType = 'AP';
      this.cdRepair = 0;
      this.cdHeal = 0;

      this.dyingTimer = 0;
      this.crashVel = new THREE.Vector3();
      this.crashPattern = 'SPIRAL_DIVE';
      this.crashRollRate = 0;
      this.crashYawRate = 0;
      this.crashBlastTick = 0;
      this.dyingPropSpeed = 28;
      this.midAirExplodeTimer = -1;
      this.respawnTimer = 0;

      this.skill = skillProfile || AI_DIFFICULTIES.VETERAN;
      this.aiState = 'ENGAGE';
      this.aiTarget = null;
      this.aiTimer = 0;
      this.aiBurstTimer = 0;
      this.aiBurstCooldown = 0;
      this.aiJitterSeed = Math.random() * 100;
      this.orbitDir = Math.random() < 0.5 ? 1 : -1;
      this.turnSign = Math.random() < 0.5 ? 1 : -1;
      this.evadeDir = 1;
      this.evadeFlipTimer = 0;
      this.lastDamager = null;
      this.lastHitTime = 0;
      this.vaporTimer = 0;
      this.fireAlarmTick = 0;
      this.oobAlertTimer = 0;
    }

    getForward() { return new THREE.Vector3(0, 0, -1).applyQuaternion(this.mesh.quaternion).normalize(); }
    getUp()      { return new THREE.Vector3(0, 1, 0).applyQuaternion(this.mesh.quaternion).normalize(); }
    getRight()   { return new THREE.Vector3(1, 0, 0).applyQuaternion(this.mesh.quaternion).normalize(); }
    destroyMesh() { this.parentGroup.remove(this.mesh); }
  }

  // --------------------------------------------------------------------------
  // 3. COMBAT, BALLISTICS, BOMB BAY, CONSTRAINED TURRETS & REALISTIC CARRIER AAA
  // --------------------------------------------------------------------------
  const CombatSystem = {
    fireWeapons(plane, state, battleGroup) {
      if (plane.overheated || plane.fireTimer > 0) return;
      const g = plane.spec.guns;
      const sg = getSharedGeos();
      plane.fireTimer = g.rof;
      plane.gunHeat = Math.min(1, plane.gunHeat + g.heatPerShot);
      if (plane.gunHeat >= 1) {
        plane.overheated = true;
        if (plane.isPlayer) state.fx.addAlert('機銃オーバーヒート！', '#ef4444');
      }

      plane.mesh.updateMatrixWorld();
      const fwd = plane.getForward();
      const isAP = plane.ammoType === 'AP';
      const baseMat = plane.team === 1 ? (isAP ? sg.bulletMatAP : sg.bulletMatHE) : sg.bulletMatEnemy;
      const hasCannon = g.dmgCannon > 0;
      const convPoint = plane.mesh.position.clone().add(fwd.clone().multiplyScalar(380));

      plane.model.gunBarrels.forEach((offset, idx) => {
        const worldOrigin = offset.clone().applyMatrix4(plane.mesh.matrixWorld);
        const dir = convPoint.clone().sub(worldOrigin).normalize();
        const disp = plane.isPlayer ? 0.017 : 0.025;
        dir.x += (Math.random() - 0.5) * disp;
        dir.y += (Math.random() - 0.5) * disp;
        dir.z += (Math.random() - 0.5) * disp;
        dir.normalize();

        const vel = dir.clone().multiplyScalar(g.muzzleSpeed + plane.speed * 0.5);
        const bMesh = new THREE.Mesh(sg.bulletGeo, baseMat);
        bMesh.position.copy(worldOrigin);
        bMesh.lookAt(worldOrigin.clone().add(vel));
        battleGroup.add(bMesh);

        const isCannonBarrel = hasCannon && (plane.spec.id === 'bf109g6' ? idx === 0 : idx < 2);
        const dmg = (isCannonBarrel ? g.dmgCannon : g.dmgMg) * (isAP ? 0.92 : 1.12);
        state.bullets.push({
          mesh: bMesh, origin: worldOrigin.clone(), pos: worldOrigin.clone(), vel, owner: plane, team: plane.team,
          dmg, critMult: isAP ? 1.45 : 0.75,
          fireChance: (isAP ? 0.015 : 0.045) * (plane.spec.id === 'p51d' ? 1.25 : 1.0),
          life: 1.75
        });
      });

      if (plane.isPlayer) sfx.playGun(g.caliber || hasCannon);
    },

    // 各銃座の向いている方向・許容射界(coneDeg)・機体遮蔽判定内のみ射撃
    updateBomberTurrets(plane, state, dt, battleGroup) {
      if (!plane.spec.turrets || plane.spec.turrets.length === 0) return;
      const sg = getSharedGeos();
      const invQ = plane.mesh.quaternion.clone().invert();
      const mat = plane.team === 1 ? sg.bulletMatAP : sg.bulletMatEnemy;
      const turretMult = plane.isPlayer ? 1.05 : (plane.skill ? plane.skill.turretMult : 1.25);
      let updatedMatrix = false;

      plane.spec.turrets.forEach((tur, idx) => {
        plane.turretTimers[idx] -= dt;
        if (plane.turretTimers[idx] > 0) return;

        const turDir = new THREE.Vector3(...tur.dir).normalize();
        const maxAngleRad = THREE.MathUtils.degToRad(tur.coneDeg || 55);
        let bestEnemy = null, bestDist = tur.range;

        for (const other of state.planes) {
          if (other.state !== 'ALIVE' || other.team === plane.team) continue;
          const d = other.mesh.position.distanceTo(plane.mesh.position);
          if (d > bestDist) continue;

          const localDir = other.mesh.position.clone().sub(plane.mesh.position).applyQuaternion(invQ).normalize();
          if (localDir.angleTo(turDir) > maxAngleRad) continue;

          // 機体本体・尾翼による物理的遮蔽の回避
          let clearOfHull = true;
          if (tur.arc === 'UPPER') clearOfHull = localDir.y > 0.14;
          else if (tur.arc === 'LOWER') clearOfHull = localDir.y < -0.18;
          else if (tur.arc === 'REAR') clearOfHull = localDir.z > 0.45 && (Math.abs(localDir.x) > 0.06 || localDir.y > 0.18 || localDir.y < -0.12);
          else if (tur.arc === 'LEFT') clearOfHull = localDir.x < -0.45 && Math.abs(localDir.y) < 0.65;
          else if (tur.arc === 'RIGHT') clearOfHull = localDir.x > 0.45 && Math.abs(localDir.y) < 0.65;
          else if (tur.arc === 'FRONT') clearOfHull = localDir.z < -0.45;

          if (clearOfHull) { bestDist = d; bestEnemy = other; }
        }

        if (bestEnemy) {
          if (!updatedMatrix) { plane.mesh.updateMatrixWorld(); updatedMatrix = true; }
          plane.turretTimers[idx] = tur.rof * turretMult;
          const worldOrigin = new THREE.Vector3(...tur.pos).applyMatrix4(plane.mesh.matrixWorld);
          const tLead = bestDist / 700;
          const aimPos = bestEnemy.mesh.position.clone().addScaledVector(bestEnemy.getForward(), bestEnemy.speed * tLead);
          const dir = aimPos.sub(worldOrigin).normalize();
          const tDisp = plane.isPlayer ? 0.085 : 0.105;
          dir.x += (Math.random() - 0.5) * tDisp;
          dir.y += (Math.random() - 0.5) * tDisp;
          dir.z += (Math.random() - 0.5) * tDisp;
          dir.normalize();

          const vel = dir.multiplyScalar(700).addScaledVector(plane.getForward(), plane.speed * 0.4);
          const bMesh = new THREE.Mesh(sg.bulletGeo, mat);
          bMesh.position.copy(worldOrigin);
          bMesh.lookAt(worldOrigin.clone().add(vel));
          battleGroup.add(bMesh);
          state.bullets.push({
            mesh: bMesh, origin: worldOrigin.clone(), pos: worldOrigin, vel, owner: plane, team: plane.team,
            dmg: tur.dmg, critMult: 0.9, fireChance: 0.025, life: 1.25
          });
        }
      });
    },

    toggleBombBay(plane) {
      if (!plane.spec.bombs) return;
      plane.bombBayTarget = plane.bombBayTarget > 0.5 ? 0 : 1;
      plane.bombBayManual = (plane.bombBayTarget === 1);
      plane.bombBayAutoCloseTimer = 0;
      if (plane.isPlayer) sfx.playTone(plane.bombBayTarget ? 480 : 360, 0.10);
    },

    requestBombDrop(plane, state, battleGroup) {
      if (!plane.spec.bombs || plane.bombsLeft <= 0 || plane.bombDropCd > 0) return;
      if (plane.bombBayOpen < 0.85 && plane.model.bombDoors && plane.model.bombDoors.length > 0) {
        plane.bombBayTarget = 1;
        plane.bombBayAutoCloseTimer = 2.4;
        plane.pendingBombDrop = true;
        return;
      }
      this._executeBombRelease(plane, state, battleGroup);
    },

    _executeBombRelease(plane, state, battleGroup) {
      if (!plane.spec.bombs || plane.bombsLeft <= 0 || plane.bombDropCd > 0) return;
      const sg = getSharedGeos();
      plane.bombsLeft--;
      plane.bombDropCd = 0.45;
      plane.pendingBombDrop = false;
      if (!plane.bombBayManual) {
        plane.bombBayTarget = 1;
        plane.bombBayAutoCloseTimer = 1.8;
      }
      if (plane.bombsLeft === 0) plane.bombReloadTimer = plane.spec.bombs.reload;

      const origin = plane.mesh.position.clone().addScaledVector(plane.getUp(), -1.6);
      const vel = plane.getForward().multiplyScalar(plane.speed);
      const bMesh = new THREE.Mesh(sg.bombGeo, sg.bombMat);
      bMesh.position.copy(origin);
      bMesh.lookAt(origin.clone().add(vel));
      battleGroup.add(bMesh);

      state.bombs.push({
        mesh: bMesh, pos: origin, vel, owner: plane, team: plane.team,
        dmg: plane.spec.bombs.dmg, blastRadius: plane.spec.bombs.blastRadius
      });
      if (plane.isPlayer) sfx.playBombDrop();
    },

    updateBombBayAnim(plane, state, dt, battleGroup) {
      if (!plane.spec.bombs) return;
      if (plane.bombBayAutoCloseTimer > 0) {
        plane.bombBayAutoCloseTimer -= dt;
        if (plane.bombBayAutoCloseTimer <= 0 && !plane.bombBayManual) {
          plane.bombBayTarget = 0;
        }
      }
      const speed = 4.2;
      if (plane.bombBayOpen < plane.bombBayTarget) {
        plane.bombBayOpen = Math.min(plane.bombBayTarget, plane.bombBayOpen + speed * dt);
      } else if (plane.bombBayOpen > plane.bombBayTarget) {
        plane.bombBayOpen = Math.max(plane.bombBayTarget, plane.bombBayOpen - speed * dt);
      }

      if (plane.pendingBombDrop && plane.bombBayOpen >= 0.85) {
        this._executeBombRelease(plane, state, battleGroup);
      }

      if (plane.model.bombDoors) {
        plane.model.bombDoors.forEach(d => { d.mesh.rotation.z = d.side * plane.bombBayOpen * 1.48; });
      }
      if (plane.model.bombArm) {
        plane.model.bombArm.rotation.x = -plane.bombBayOpen * 0.72;
      }
      if (plane.model.storedBombs) {
        plane.model.storedBombs.forEach((bm, idx) => { bm.visible = idx < plane.bombsLeft; });
      }
    },

    checkCarrierOBB(carrier, worldPt, margin = 0) {
      if (carrier.state === 'SUNK') return false;
      const local = carrier.mesh.worldToLocal(worldPt.clone());
      return (
        Math.abs(local.x) < carrier.dimensions.width * 0.56 + margin &&
        Math.abs(local.z) < carrier.dimensions.length * 0.51 + margin &&
        local.y > -4 && local.y < carrier.dimensions.height + margin + 14
      );
    },

    damageCarrier(carrier, attacker, dmg, hitPos, state) {
      if (carrier.state !== 'ALIVE') return;
      carrier.hp = Math.max(0, carrier.hp - dmg);
      if (attacker && attacker.isPlayer) {
        state.stats.damage += Math.round(dmg);
        state.stats.extra += Math.round(dmg);
        sfx.playHitConfirm(dmg > 300);
        if (dmg >= 500) state.fx.addRibbon(`空母命中 +${Math.round(dmg)}`, '💣');
      }
      state.fx.spawnParticle(hitPos, new THREE.Vector3(0, 14, 0), 0xff6b00, dmg > 300 ? 8.5 : 2.8, 0.65, 1.04);

      if (carrier.hp <= 0) {
        carrier.state = 'SINKING';
        const teamLabel = carrier.team === 1 ? '味方' : '敵';
        state.fx.addFeed(`🔥 ${carrier.name} 撃沈！（${teamLabel}軍リスポーン停止）`, carrier.team === -1 ? '#46c8ff' : '#ff4b4b');
        state.fx.addAlert(`${carrier.name} 撃沈！ ${teamLabel}航空隊は出撃不可になりました！`, carrier.team === -1 ? '#4ade80' : '#ef4444');
        sfx.playExplosion(true);

        state.planes.forEach(pl => {
          if (pl.team === carrier.team && pl.state === 'DEAD') pl.state = 'ELIMINATED';
        });

        for (let i = 0; i < 28; i++) {
          state.fx.spawnParticle(
            carrier.mesh.position.clone().add(new THREE.Vector3((Math.random()-0.5)*34, 24, (Math.random()-0.5)*160)),
            new THREE.Vector3((Math.random()-0.5)*26, 22 + Math.random()*42, (Math.random()-0.5)*26),
            i % 2 ? 0xff5400 : 0x222222, 9.5, 2.0, 1.04
          );
        }
      }
    },

    // 現実の空母対空砲火3層構造（高角砲フラック弾幕 ＋ 40mm/25mm機関砲連射 ＋ 近距離20mm弾幕）
    updateCarriers(state, dt, battleGroup) {
      const sg = getSharedGeos();
      const playerPos = state.player ? state.player.mesh.position : new THREE.Vector3();

      for (const c of state.carriers) {
        if (c.state === 'ALIVE') {
          const hpRatio = c.hp / c.maxHp;
          const fireRateMult = hpRatio > 0.5 ? 1.0 : 1.45;

          c.aaTimer -= dt;
          c.closeAaTimer -= dt;
          c.flakTimer -= dt;

          const enemiesInFlakRange = state.planes.filter(
            p => p.state === 'ALIVE' && p.team !== c.team && p.mesh.position.distanceTo(c.mesh.position) < 1650
          );
          const enemiesInMidRange = enemiesInFlakRange.filter(
            p => p.mesh.position.distanceTo(c.mesh.position) < 1200
          );
          const enemiesInCloseRange = enemiesInMidRange.filter(
            p => p.mesh.position.distanceTo(c.mesh.position) < 650
          );

          const tracerMat = c.style === 'jp' ? sg.aaMatJP : sg.aaMatUS;

          // 第1層：5インチ/12.7cm 高角砲 時限信管フラック弾幕（砲煙＋上昇弾道＋黒煙クラスター炸裂）
          if (c.flakTimer <= 0 && enemiesInFlakRange.length > 0) {
            c.flakTimer = 0.48 * fireRateMult;
            const burstCount = Math.min(3, Math.max(1, enemiesInFlakRange.length));

            for (let fIdx = 0; fIdx < burstCount; fIdx++) {
              const tgt = enemiesInFlakRange[Math.floor(Math.random() * enemiesInFlakRange.length)];
              const heavyPt = c.heavyAaLocalPoints[Math.floor(Math.random() * c.heavyAaLocalPoints.length)];
              const gunOrigin = heavyPt.clone().applyMatrix4(c.mesh.matrixWorld);

              // 高角砲のマズルフラッシュ＋立ち昇る砲煙
              state.fx.spawnParticle(gunOrigin, new THREE.Vector3(0, 6, 0), 0xff9f1c, 3.8, 0.16, 1.02);
              state.fx.spawnParticle(gunOrigin.clone().add(new THREE.Vector3(0, 2, 0)), new THREE.Vector3((Math.random()-0.5)*4, 10, (Math.random()-0.5)*4), 0xcbd5e1, 4.4, 1.15, 1.025);

              // 目標進行方向前方の予測空域に弾幕ボックス展開
              const leadSec = 0.35 + Math.random() * 0.55;
              const flakCenter = tgt.mesh.position.clone()
                .addScaledVector(tgt.getForward(), tgt.speed * leadSec)
                .add(new THREE.Vector3((Math.random() - 0.5) * 95, (Math.random() - 0.5) * 56, (Math.random() - 0.5) * 95));
              flakCenter.y = Math.max(35, flakCenter.y);

              // 砲台から炸裂空域へ昇る高角砲上昇曳光弾（視覚演出用）
              const shellDist = gunOrigin.distanceTo(flakCenter);
              const shellDir = flakCenter.clone().sub(gunOrigin).normalize();
              const shellVel = shellDir.multiplyScalar(920);
              const sMesh = new THREE.Mesh(sg.flakShellGeo, sg.flakShellMat);
              sMesh.position.copy(gunOrigin);
              sMesh.lookAt(gunOrigin.clone().add(shellVel));
              battleGroup.add(sMesh);
              state.bullets.push({
                mesh: sMesh, origin: gunOrigin.clone(), pos: gunOrigin, vel: shellVel,
                owner: null, team: c.team, dmg: 0, critMult: 0, fireChance: 0,
                life: Math.min(0.85, shellDist / 920), isVisualOnly: true
              });

              // 高空に滞留する複数層の黒煙フラック雲＋炸裂閃光
              state.fx.spawnParticle(flakCenter, new THREE.Vector3((Math.random()-0.5)*3, 1.2, (Math.random()-0.5)*3), 0x14161c, 9.2, 2.35, 1.018);
              state.fx.spawnParticle(flakCenter.clone().add(new THREE.Vector3(3, -2, -2)), new THREE.Vector3(0, 1.8, 0), 0x22262e, 6.8, 1.85, 1.020);
              state.fx.spawnParticle(flakCenter, new THREE.Vector3(0, 0, 0), 0xff8c1a, 4.6, 0.22, 1.05);

              // 破片ダメージ（中心ほど高威力、回避すればかすり傷）
              for (const p of enemiesInFlakRange) {
                const dFlak = p.mesh.position.distanceTo(flakCenter);
                if (dFlak < 50) {
                  const shrapDmg = (1 - dFlak / 50) * 16;
                  this.applyDamage(p, null, shrapDmg, 0.45, 0.010, p.mesh.position, state);
                }
              }

              const distToPlayer = flakCenter.distanceTo(playerPos);
              if (distToPlayer < 1300) {
                sfx.playFlakBurst(Math.max(0, 1 - distToPlayer / 1300));
              }
            }
          }

          // 第2層：40mmボフォース / 九六式25mm 高射機関砲（リズムよく3連バースト曳光弾＋砲口白煙）
          if (c.aaTimer <= 0 && enemiesInMidRange.length > 0) {
            c.aaTimer = 0.24 * fireRateMult;
            const mountCount = Math.min(2, Math.max(1, enemiesInMidRange.length));

            for (let mIdx = 0; mIdx < mountCount; mIdx++) {
              const tgt = enemiesInMidRange[Math.floor(Math.random() * enemiesInMidRange.length)];
              const localPt = c.aaLocalPoints[Math.floor(Math.random() * c.aaLocalPoints.length)];
              const worldOrigin = localPt.clone().applyMatrix4(c.mesh.matrixWorld);
              const dist = worldOrigin.distanceTo(tgt.mesh.position);
              const baseAimPos = tgt.mesh.position.clone().addScaledVector(tgt.getForward(), tgt.speed * (dist / 780));
              const baseDir = baseAimPos.sub(worldOrigin).normalize();

              state.fx.spawnParticle(worldOrigin, new THREE.Vector3(0, 4, 0), 0xffc300, 2.0, 0.12, 1.02);
              state.fx.spawnParticle(worldOrigin, new THREE.Vector3(0, 6, 0), 0xd1d5db, 2.2, 0.65, 1.02);

              // 1基から連射バースト（間隔を少しずつずらして曳光弾の連なりを再現）
              for (let r = 0; r < 2; r++) {
                const dir = baseDir.clone();
                dir.x += (Math.random() - 0.5) * 0.11;
                dir.y += (Math.random() - 0.5) * 0.11;
                dir.z += (Math.random() - 0.5) * 0.11;
                dir.normalize();

                const spawnAt = worldOrigin.clone().addScaledVector(dir, r * 14);
                const vel = dir.multiplyScalar(780);
                const bMesh = new THREE.Mesh(sg.aaBulletGeo, tracerMat);
                bMesh.position.copy(spawnAt);
                bMesh.lookAt(spawnAt.clone().add(vel));
                battleGroup.add(bMesh);

                state.bullets.push({
                  mesh: bMesh, origin: spawnAt.clone(), pos: spawnAt, vel, owner: null, team: c.team,
                  dmg: 6, critMult: 0.65, fireChance: 0.014, life: 1.45, isAa: true
                });
              }
            }

            const pDist = playerPos.distanceTo(c.mesh.position);
            if (pDist < 1300) sfx.playAaFire(Math.max(0, 1 - pDist / 1300));
          }

          // 第3層：650m以内 近接20mm/25mm防空カーテン（低空突入・急降下爆撃時に濃密な弾幕）
          if (c.closeAaTimer <= 0 && enemiesInCloseRange.length > 0) {
            c.closeAaTimer = 0.15 * fireRateMult;
            const tgt = enemiesInCloseRange[Math.floor(Math.random() * enemiesInCloseRange.length)];
            const localPt = c.aaLocalPoints[Math.floor(Math.random() * c.aaLocalPoints.length)];
            const worldOrigin = localPt.clone().applyMatrix4(c.mesh.matrixWorld);
            const dist = worldOrigin.distanceTo(tgt.mesh.position);
            const aimPos = tgt.mesh.position.clone().addScaledVector(tgt.getForward(), tgt.speed * (dist / 720));
            const dir = aimPos.sub(worldOrigin).normalize();
            dir.x += (Math.random() - 0.5) * 0.125;
            dir.y += (Math.random() - 0.5) * 0.125;
            dir.z += (Math.random() - 0.5) * 0.125;
            dir.normalize();

            const vel = dir.multiplyScalar(720);
            const bMesh = new THREE.Mesh(sg.aaBulletGeo, tracerMat);
            bMesh.position.copy(worldOrigin);
            bMesh.lookAt(worldOrigin.clone().add(vel));
            battleGroup.add(bMesh);
            state.bullets.push({
              mesh: bMesh, origin: worldOrigin.clone(), pos: worldOrigin, vel, owner: null, team: c.team,
              dmg: 4, critMult: 0.5, fireChance: 0.01, life: 0.95, isAa: true
            });
          }

          if (c.hp < c.maxHp * 0.55 && Math.random() < 0.45) {
            state.fx.spawnParticle(c.mesh.position.clone().add(new THREE.Vector3((Math.random()-0.5)*22, 24, (Math.random()-0.5)*95)), new THREE.Vector3(0, 10, 0), 0x222222, 6.2, 1.9, 1.02);
          }
        } else if (c.state === 'SINKING') {
          c.sinkTime += dt;
          c.mesh.position.y -= 2.3 * dt;
          c.mesh.rotation.z += 0.042 * dt;
          c.mesh.rotation.x += 0.014 * dt;
          c.smokeTick -= dt;
          if (c.smokeTick <= 0) {
            c.smokeTick = 0.14;
            state.fx.spawnParticle(c.mesh.position.clone().add(new THREE.Vector3((Math.random()-0.5)*26, 18, (Math.random()-0.5)*100)), new THREE.Vector3(0, 12, 0), Math.random() < 0.4 ? 0xff5400 : 0x1e2024, 8.0, 1.6, 1.03);
          }
          if (c.sinkTime > 9.5) c.state = 'SUNK';
        }
      }
    },

    applyDamage(target, attacker, dmg, critMult, fireChance, hitPos, state) {
      if (target.state !== 'ALIVE') return;
      target.hp -= dmg;
      target.lastDamager = attacker;
      target.lastHitTime = performance.now();

      if (attacker && attacker.isPlayer) {
        state.stats.damage += Math.round(dmg);
        sfx.playHitConfirm(false);
      }
      if (Math.random() < 0.18 * critMult) {
        const roll = Math.random();
        let modName = '';
        if (roll < 0.34) { target.modules.engine = Math.max(20, target.modules.engine - 35); modName = 'エンジン損傷'; }
        else if (roll < 0.68) { target.modules.wing = Math.max(25, target.modules.wing - 35); modName = '主翼損傷'; }
        else { target.modules.ctrl = Math.max(25, target.modules.ctrl - 35); modName = '動翼損傷'; }
        if (attacker && attacker.isPlayer) { state.stats.crits++; state.fx.addRibbon(modName, '⚙️'); sfx.playHitConfirm(true); }
        if (target.isPlayer) { state.fx.addAlert(`警告：${modName}！`, '#facc15'); sfx.playAlarm('damage'); }
      }
      if (target.onFire <= 0 && Math.random() < fireChance * target.spec.fireChanceMod) {
        target.onFire = 5.5;
        if (attacker && attacker.isPlayer) state.fx.addRibbon('火災発生！', '🔥');
        if (target.isPlayer) { state.fx.addAlert('火災発生！ [1]キーで消火せよ！', '#ef4444'); sfx.playAlarm('fire'); }
      }
      state.fx.spawnParticle(hitPos, new THREE.Vector3(0, 4, 0), 0xffb703, 1.4, 0.28, 1.05);
      if (target.hp <= 0) state.fx.startDying(target, attacker, false);
    }
  };

  // --------------------------------------------------------------------------
  // 4. FLIGHT PHYSICS, MOUSE-AIM INSTRUCTOR & CPU AI
  // --------------------------------------------------------------------------
  const FlightController = {
    rotateAimQuat(state, dYaw, dPitch) {
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dYaw);
      const qPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dPitch);
      state.aimQuat.multiply(qYaw).multiply(qPitch).normalize();
    },

    updatePlayerControl(p, state, dt, battleGroup) {
      let pitchCmd = 0, rollCmd = 0, yawCmd = 0;

      if (state.keys['KeyW']) p.throttle = Math.min(1.1, p.throttle + 0.55 * dt);
      if (state.keys['KeyS']) p.throttle = Math.max(0.1, p.throttle - 0.55 * dt);

      if (!state.pointerLocked && !state.keys['KeyC']) {
        const cx = state.screenCursor.x, cy = state.screenCursor.y, dead = 0.05;
        const sx = Math.abs(cx) > dead ? Math.sign(cx) * Math.pow((Math.abs(cx) - dead) / (1 - dead), 1.45) : 0;
        const sy = Math.abs(cy) > dead ? Math.sign(cy) * Math.pow((Math.abs(cy) - dead) / (1 - dead), 1.45) : 0;
        if (sx !== 0 || sy !== 0) this.rotateAimQuat(state, -sx * 1.55 * dt, sy * 1.35 * dt);
      }

      const aimFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(state.aimQuat);
      if (Math.abs(aimFwd.y) < 0.85) {
        const aimUp = new THREE.Vector3(0, 1, 0).applyQuaternion(state.aimQuat);
        const worldUpProj = new THREE.Vector3(0, 1, 0).addScaledVector(aimFwd, -aimFwd.y).normalize();
        const aimRight = new THREE.Vector3(1, 0, 0).applyQuaternion(state.aimQuat);
        const rollErr = Math.atan2(aimRight.dot(worldUpProj), aimUp.dot(worldUpProj));
        state.aimQuat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, -1), rollErr * Math.min(1, 2.2 * dt))).normalize();
      }

      const invQ = p.mesh.quaternion.clone().invert();
      const localAim = aimFwd.clone().applyQuaternion(invQ).normalize();
      const angleErr = Math.acos(THREE.MathUtils.clamp(-localAim.z, -1, 1));

      if (state.keys['KeyA'] || state.keys['KeyD']) {
        rollCmd = (state.keys['KeyA'] ? 1 : 0) - (state.keys['KeyD'] ? 1 : 0);
        pitchCmd = THREE.MathUtils.clamp(localAim.y * 3.0, -1, 1);
      } else if (state.keys['ArrowUp'] || state.keys['ArrowDown']) {
        pitchCmd = (state.keys['ArrowUp'] ? 1 : 0) - (state.keys['ArrowDown'] ? 1 : 0);
      } else {
        if (angleErr > 0.16) {
          const bankAngle = Math.atan2(localAim.x, Math.max(0.08, localAim.y));
          rollCmd = THREE.MathUtils.clamp(-bankAngle * 2.4, -1, 1);
          pitchCmd = THREE.MathUtils.clamp(localAim.y * 3.8, -1, 1);
          yawCmd = THREE.MathUtils.clamp(-localAim.x * 1.4, -0.4, 0.4);
        } else {
          const worldUpLocal = new THREE.Vector3(0, 1, 0).applyQuaternion(invQ);
          const horizonErr = Math.atan2(worldUpLocal.x, worldUpLocal.y);
          rollCmd = THREE.MathUtils.clamp(-horizonErr * 1.15 - localAim.x * 1.2, -0.65, 0.65);
          pitchCmd = THREE.MathUtils.clamp(localAim.y * 5.2, -1, 1);
          yawCmd = THREE.MathUtils.clamp(-localAim.x * 3.6, -0.75, 0.75);
        }
      }

      if (state.keys['KeyQ']) yawCmd = 0.85;
      if (state.keys['KeyE']) yawCmd = -0.85;
      if (state.mouseFiring || state.keys['Space']) CombatSystem.fireWeapons(p, state, battleGroup);

      return { rollCmd, pitchCmd, yawCmd };
    },

    steerTowardGoal(p, goalPos, authority, isBomber = false) {
      const desiredDir = goalPos.clone().sub(p.mesh.position).normalize();
      const invQ = p.mesh.quaternion.clone().invert();
      const localAim = desiredDir.applyQuaternion(invQ).normalize();

      // 目標が機体後方（localAim.z > 0.15）にある場合も確実にバンク旋回して折り返す
      if (localAim.z > 0.15) {
        const turnSide = Math.abs(localAim.x) > 0.12 ? Math.sign(localAim.x) : p.turnSign;
        const worldUpLocal = new THREE.Vector3(0, 1, 0).applyQuaternion(invQ);
        const currentBank = Math.atan2(worldUpLocal.x, worldUpLocal.y);
        const targetBank = turnSide * (isBomber ? 0.92 : 1.22); // バンク角（爆撃機53° / 戦闘機70°）
        const rollErr = targetBank - currentBank;
        const bankAligned = Math.max(0.25, 1 - Math.abs(rollErr) * 0.65);
        return {
          rollCmd: THREE.MathUtils.clamp(-rollErr * (isBomber ? 1.8 : 2.5), -1, 1) * authority,
          pitchCmd: THREE.MathUtils.clamp((0.88 * bankAligned) + localAim.y * 1.4, -0.9, 1) * authority,
          yawCmd: THREE.MathUtils.clamp(-turnSide * 0.35, -0.45, 0.45) * authority
        };
      }

      if (isBomber) {
        // 大型爆撃機は過度な横転を防ぎつつ座標を滑らかに旋回追従
        const worldUpLocal = new THREE.Vector3(0, 1, 0).applyQuaternion(invQ);
        const currentBank = Math.atan2(worldUpLocal.x, worldUpLocal.y);
        const desiredBank = THREE.MathUtils.clamp(localAim.x * 1.65, -0.95, 0.95);
        const rollErr = desiredBank - currentBank;
        return {
          rollCmd: THREE.MathUtils.clamp(-rollErr * 1.9, -0.9, 0.9) * authority,
          pitchCmd: THREE.MathUtils.clamp(localAim.y * 2.8 + Math.abs(localAim.x) * 0.55, -0.85, 0.95) * authority,
          yawCmd: THREE.MathUtils.clamp(-localAim.x * 1.1, -0.45, 0.45) * authority
        };
      }

      const bankAngle = Math.atan2(localAim.x, Math.max(0.06, localAim.y));
      return {
        rollCmd: THREE.MathUtils.clamp(-bankAngle * 2.1, -1, 1) * authority,
        pitchCmd: THREE.MathUtils.clamp(localAim.y * 3.0, -1, 1) * authority,
        yawCmd: THREE.MathUtils.clamp(-localAim.x * 1.5, -0.45, 0.45) * authority
      };
    },

    updateCPUControl(p, state, dt, now, battleGroup) {
      const sk = p.skill;
      p.aiTimer -= dt;
      p.aiBurstTimer = Math.max(0, p.aiBurstTimer - dt);
      p.aiBurstCooldown = Math.max(0, p.aiBurstCooldown - dt);
      const myFwd = p.getForward();

      // === 爆撃機AI（戦闘空域内で旋回・周回を維持） ===
      if (p.spec.category === 'BOMBER') {
        let goalPos = new THREE.Vector3(0, 680, 0);
        const isDive = p.spec.aiStyle === 'DIVE_BOMBER';
        const enemyCarrier = state.gameMode === 'DEFENSE'
          ? state.carriers.find(c => c.team !== p.team && c.state === 'ALIVE')
          : null;

        const horizOriginDist = Math.hypot(p.mesh.position.x, p.mesh.position.z);

        if (enemyCarrier) {
          const toC = enemyCarrier.mesh.position.clone().sub(p.mesh.position);
          const horizDist = Math.hypot(toC.x, toC.z);

          if (p.bombsLeft > 0) {
            goalPos.set(enemyCarrier.mesh.position.x, (isDive && horizDist <= 440) ? 95 : (isDive ? 740 : 440), enemyCarrier.mesh.position.z);
            if (horizDist < 720) { p.bombBayTarget = 1; p.bombBayAutoCloseTimer = 2.0; }
            const tFall = Math.sqrt(Math.max(1, (p.mesh.position.y - 20) / 18));
            const dropPredX = p.mesh.position.x + myFwd.x * p.speed * tFall;
            const dropPredZ = p.mesh.position.z + myFwd.z * p.speed * tFall;
            if (Math.hypot(dropPredX - enemyCarrier.mesh.position.x, dropPredZ - enemyCarrier.mesh.position.z) < (isDive ? 58 : 82) && horizDist < 560) {
              CombatSystem.requestBombDrop(p, state, battleGroup);
            }
          } else {
            // 投下後のリロード待機中も戦闘空域中心付近で旋回待機
            const ang = Math.atan2(p.mesh.position.z, p.mesh.position.x) + p.orbitDir * 0.55;
            const loiterR = 850;
            goalPos.set(Math.cos(ang) * loiterR, 650, Math.sin(ang) * loiterR);
          }

          if (horizOriginDist > 2150) {
            goalPos.set(enemyCarrier.mesh.position.x * 0.3, 660, enemyCarrier.mesh.position.z * 0.3);
          }
          p.throttle = isDive ? 0.90 : 0.80;
        } else {
          // 占領戦・遭遇戦：戦場中央（半径920m）を滑らかに周回して戦闘機と交戦可能にする
          const orbitR = 920;
          const curAng = Math.atan2(p.mesh.position.z, p.mesh.position.x);
          const nextAng = curAng + p.orbitDir * 0.48;
          goalPos.set(Math.cos(nextAng) * orbitR, 660 + Math.sin(p.aiJitterSeed) * 60, Math.sin(nextAng) * orbitR);
          if (horizOriginDist > 1650) goalPos.set(0, 680, 0);
          p.throttle = isDive ? 0.88 : 0.78;
        }

        const lookAhead = p.mesh.position.clone().addScaledVector(myFwd, 340);
        const maxG = Math.max(getTerrainHeight(lookAhead.x, lookAhead.z), getTerrainHeight(p.mesh.position.x, p.mesh.position.z));
        if (p.mesh.position.y < maxG + (isDive ? 110 : 210)) goalPos.y = maxG + 360;

        return this.steerTowardGoal(p, goalPos, isDive ? 0.92 : 0.95, !isDive);
      }

      // === 戦闘機AI ===
      let threat = null, threatDist = Infinity, nearestEnemy = null, nearestDist = Infinity, priorityBomber = null;
      for (const other of state.planes) {
        if (other === p || other.state !== 'ALIVE' || other.team === p.team) continue;
        const toMe = p.mesh.position.clone().sub(other.mesh.position), d = toMe.length();
        if (d < nearestDist) { nearestDist = d; nearestEnemy = other; }
        if (state.gameMode === 'DEFENSE' && other.spec.category === 'BOMBER' && d < 2400) priorityBomber = other;
        if (d < 550 && other.getForward().dot(toMe.normalize()) > 0.72 && d < threatDist) { threatDist = d; threat = other; }
      }

      if (p.aiTimer <= 0) {
        p.aiTimer = 0.75 + Math.random() * 0.8;
        p.aiTarget = priorityBomber || nearestEnemy;
        const recentlyHit = (now - p.lastHitTime) < 2200;
        if (p.onFire > 0 || threat || (recentlyHit && p.hp < p.maxHp * 0.65)) p.aiState = 'EVADE';
        else if (state.gameMode === 'CONQUEST' && (!p.aiTarget || nearestDist > 1300)) p.aiState = 'CAP';
        else if (p.spec.aiStyle === 'BOOM_ZOOM' && p.speed < p.spec.minSpeed * 1.45 && nearestDist > 420) p.aiState = 'CLIMB_RESET';
        else if (p.spec.aiStyle === 'ENERGY' && p.aiTarget && p.mesh.position.y < p.aiTarget.mesh.position.y - 120 && nearestDist > 550) p.aiState = 'CLIMB_RESET';
        else p.aiState = 'ENGAGE';
      }

      let goalPos = new THREE.Vector3(0, 560, 0);
      if (p.aiState === 'CAP') {
        const unowned = state.capZones.find(c => c.owner !== p.team) || state.capZones[1];
        goalPos.copy(unowned.pos); p.throttle = 0.94;
      } else if (p.aiState === 'EVADE') {
        p.evadeFlipTimer -= dt;
        if (p.evadeFlipTimer <= 0) {
          p.evadeFlipTimer = sk.evadeSkill > 0.75 ? (0.65 + Math.random() * 0.65) : (1.1 + Math.random() * 1.1);
          p.evadeDir = -p.evadeDir;
        }
        const vertBias = p.mesh.position.y < 360 ? 240 : (sk.evadeSkill > 0.75 ? 160 * p.evadeDir : -90 * p.evadeDir);
        goalPos.copy(p.mesh.position).add(p.getRight().multiplyScalar(p.evadeDir * 420)).add(new THREE.Vector3(0, vertBias, 0));
        p.throttle = 1.06;
      } else if (p.aiState === 'CLIMB_RESET') {
        goalPos.copy(p.mesh.position).addScaledVector(myFwd, 300); goalPos.y = Math.min(1350, p.mesh.position.y + 280);
        p.throttle = 1.06;
      } else if (p.aiTarget && p.aiTarget.state === 'ALIVE') {
        const target = p.aiTarget, dist = target.mesh.position.distanceTo(p.mesh.position);
        if (dist < 145) {
          goalPos.copy(p.mesh.position).addScaledVector(myFwd, 260).add(p.getRight().multiplyScalar(p.evadeDir * 180));
          goalPos.y += 180;
          p.throttle = 0.85;
        } else {
          const tLead = (dist / p.spec.guns.muzzleSpeed) * sk.leadFactor;
          const leadPos = target.mesh.position.clone().addScaledVector(target.getForward(), target.speed * tLead);
          leadPos.y += 4.9 * tLead * tLead;
          const jTime = now * 0.002 + p.aiJitterSeed;
          leadPos.x += Math.sin(jTime * 1.7) * dist * sk.aimJitter;
          leadPos.y += Math.cos(jTime * 2.3) * dist * sk.aimJitter;
          leadPos.z += Math.sin(jTime * 1.3) * dist * sk.aimJitter;
          goalPos.copy(leadPos);

          if (p.spec.aiStyle === 'TURNFIGHT') p.throttle = dist < 420 ? 0.76 : (dist > 950 ? 1.02 : 0.88);
          else if (p.spec.aiStyle === 'BOOM_ZOOM') p.throttle = dist > 500 ? 1.05 : 0.90;
          else p.throttle = dist > 650 ? 1.03 : 0.86;

          if (dist < 780 && myFwd.angleTo(leadPos.clone().sub(p.mesh.position).normalize()) < 0.095 && !p.overheated) {
            if (p.aiBurstTimer <= 0 && p.aiBurstCooldown <= 0) { p.aiBurstTimer = sk.burstLen; p.aiBurstCooldown = sk.burstLen + sk.burstGap; }
            if (p.aiBurstTimer > 0) CombatSystem.fireWeapons(p, state, battleGroup);
          }
        }
      }

      for (const other of state.planes) {
        if (other !== p && other.state === 'ALIVE') {
          const diff = p.mesh.position.clone().sub(other.mesh.position), d = diff.length();
          if (d < 75 && d > 0.1) goalPos.addScaledVector(diff.normalize(), (75 - d) * 6);
        }
      }

      const look1 = p.mesh.position.clone().addScaledVector(myFwd, 200);
      const look2 = p.mesh.position.clone().addScaledVector(myFwd, 440);
      const maxGround = Math.max(getTerrainHeight(p.mesh.position.x, p.mesh.position.z), getTerrainHeight(look1.x, look1.z), getTerrainHeight(look2.x, look2.z));
      if (p.mesh.position.y < maxGround + 165 || p.mesh.position.y < 140) { goalPos.set(look2.x, maxGround + 420, look2.z); p.throttle = 1.05; }
      if (p.mesh.position.length() > 2800) goalPos.set(0, 620, 0);

      const authority = p.aiState === 'EVADE' ? sk.evadeSkill : sk.turnScale;
      return this.steerTowardGoal(p, goalPos, authority, false);
    },

    updatePlane(p, state, dt, now, battleGroup) {
      const cmd = p.isPlayer
        ? this.updatePlayerControl(p, state, dt, battleGroup)
        : this.updateCPUControl(p, state, dt, now, battleGroup);

      const modWing = p.modules.wing / 100, modCtrl = p.modules.ctrl / 100, modEng = p.modules.engine / 100;
      const speedAuthority = THREE.MathUtils.clamp(p.speed / (p.spec.minSpeed * 1.35), 0.38, 1.15);
      const highSpeedLockup = p.speed > p.spec.maxSpeed * 0.92 ? 0.86 : 1.0;

      p.mesh.rotateZ(cmd.rollCmd * p.spec.rollRate * modWing * dt);
      p.mesh.rotateX(cmd.pitchCmd * p.spec.turnRate * modCtrl * speedAuthority * highSpeedLockup * dt);
      p.mesh.rotateY(cmd.yawCmd * 0.65 * modCtrl * dt);

      p.model.props.forEach(pr => pr.rotation.z += (28 + p.throttle * 42) * dt);
      p.model.elevators.forEach(el => el.rotation.x = -cmd.pitchCmd * 0.35);
      if (p.model.rudders) p.model.rudders.forEach(r => r.rotation.y = cmd.yawCmd * 0.35);
      p.model.ailerons.forEach(a => a.mesh.rotation.x = a.side * cmd.rollCmd * 0.35);

      const fwd = p.getForward();
      if (p.model.sirenProps && p.model.sirenProps.length > 0) {
        const sirenSpin = fwd.y < -0.30 ? (42 + p.speed * 0.28) : 6;
        p.model.sirenProps.forEach(sr => sr.rotation.z += sirenSpin * dt);
      }

      const targetSpeed = THREE.MathUtils.lerp(p.spec.minSpeed, p.spec.maxSpeed * p.throttle * modEng, p.throttle);
      const thrustAcc = (targetSpeed - p.speed) * (p.spec.accel / p.spec.maxSpeed);
      const gravityAcc = -fwd.y * 34.0;
      const turnDrag = Math.abs(cmd.pitchCmd) * p.speed * (1 - p.spec.energyRetention) * 18.0;

      p.speed = THREE.MathUtils.clamp(p.speed + (thrustAcc + gravityAcc - turnDrag) * dt, p.spec.minSpeed * 0.65, p.spec.maxSpeed * 1.25);
      p.mesh.position.addScaledVector(fwd, p.speed * dt);

      CombatSystem.updateBomberTurrets(p, state, dt, battleGroup);
      CombatSystem.updateBombBayAnim(p, state, dt, battleGroup);

      p.bombDropCd = Math.max(0, p.bombDropCd - dt);
      if (p.spec.bombs && p.bombsLeft === 0) {
        p.bombReloadTimer -= dt;
        if (p.bombReloadTimer <= 0) { p.bombsLeft = p.bombMax; if (p.isPlayer) state.fx.addAlert('爆弾倉リロード完了！', '#4ade80'); }
      }

      if (Math.abs(cmd.pitchCmd) > 0.55 && p.speed > p.spec.maxSpeed * 0.62) {
        p.vaporTimer -= dt;
        if (p.vaporTimer <= 0) {
          p.vaporTimer = 0.04;
          p.model.wingTips.forEach(wt => state.fx.spawnParticle(wt.clone().applyMatrix4(p.mesh.matrixWorld), new THREE.Vector3(), 0xf8fafc, 0.30, 0.35, 1.01));
        }
      }

      if (p.throttle > 1.0) p.engTemp = Math.min(125, p.engTemp + 7.5 * dt);
      else p.engTemp = Math.max(68, p.engTemp - 5.0 * dt);
      if (p.engTemp >= 120) {
        p.hp -= 12 * dt;
        if (p.hp <= 0) state.fx.startDying(p, p.lastDamager, false);
      }

      p.fireTimer = Math.max(0, p.fireTimer - dt);
      p.gunHeat = Math.max(0, p.gunHeat - (p.overheated ? 0.24 : 0.32) * dt);
      if (p.overheated && p.gunHeat <= 0.12) p.overheated = false;
      p.cdRepair = Math.max(0, p.cdRepair - dt);
      p.cdHeal = Math.max(0, p.cdHeal - dt);

      if (p.onFire > 0) {
        p.onFire -= dt; p.hp -= 28 * dt;
        if (p.isPlayer) { p.fireAlarmTick -= dt; if (p.fireAlarmTick <= 0) { p.fireAlarmTick = 1.1; sfx.playAlarm('fire'); } }
        if (Math.random() < 0.45) state.fx.spawnParticle(p.mesh.position, new THREE.Vector3(0, 3, 0), Math.random() < 0.5 ? 0xff5400 : 0x222222, 2.0, 0.55, 1.03);
        if (p.hp <= 0) state.fx.startDying(p, p.lastDamager, false);
      } else if (p.hp < p.maxHp * 0.4 && Math.random() < 0.25) {
        state.fx.spawnParticle(p.mesh.position, new THREE.Vector3(0, 2, 0), 0x4b5563, 1.4, 0.6, 1.03);
      }

      const terrainH = getTerrainHeight(p.mesh.position.x, p.mesh.position.z);
      if (p.mesh.position.y <= Math.max(8, terrainH + 3.5)) state.fx.startDying(p, p.lastDamager, true);
      for (const c of state.carriers) {
        if (CombatSystem.checkCarrierOBB(c, p.mesh.position, 2.5)) {
          CombatSystem.damageCarrier(c, p, 350, p.mesh.position, state);
          state.fx.startDying(p, null, true);
        }
      }

      p.oobAlertTimer = Math.max(0, p.oobAlertTimer - dt);
      if (p.isPlayer && p.mesh.position.length() > 3800) {
        if (p.oobAlertTimer <= 0) {
          state.fx.addAlert('戦場離脱警告：戦域へ戻れ！', '#facc15');
          p.oobAlertTimer = 2.2;
        }
        if (p.mesh.position.length() > 4300) {
          p.mesh.position.setLength(4250);
          const backDir = p.mesh.position.clone().negate().setY(0.1).normalize();
          state.aimQuat.setFromUnitVectors(new THREE.Vector3(0, 0, -1), backDir);
        }
      }
    }
  };

  // --------------------------------------------------------------------------
  // 5. HUD, CCIP BOMB SIGHT, 1ST-PERSON GUNSIGHT & MINIMAP RENDERER
  // --------------------------------------------------------------------------
  const HUDRenderer = {
    projectToScreen(pos, camera, hudCanvas) {
      const v = pos.clone().project(camera);
      return { x: (v.x * 0.5 + 0.5) * hudCanvas.width, y: (-v.y * 0.5 + 0.5) * hudCanvas.height, behind: v.z > 1 };
    },

    updateTelemetryUI(p, state) {
      const allyPlanes = state.planes.filter(pl => pl.team === 1);
      const enemyPlanes = state.planes.filter(pl => pl.team === -1);
      const renderPips = (elId, list, cls) => {
        document.getElementById(elId).innerHTML = list.map(pl => {
          const st = pl.state === 'ALIVE' || pl.state === 'DEAD' ? 'alive' : pl.state === 'DYING' ? 'dying' : '';
          return `<div class="pip ${cls} ${st}">✈</div>`;
        }).join('');
      };
      renderPips('pips-ally', allyPlanes, 'ally');
      renderPips('pips-enemy', enemyPlanes, 'enemy');

      if (state.gameMode === 'CONQUEST') {
        document.getElementById('hud-score-ally').textContent = Math.floor(state.allyScore);
        document.getElementById('hud-score-enemy').textContent = Math.floor(state.enemyScore);
        document.getElementById('bar-score-ally').style.width = Math.min(100, state.allyScore / 10) + '%';
        document.getElementById('bar-score-enemy').style.width = Math.min(100, state.enemyScore / 10) + '%';
      } else if (state.gameMode === 'SKIRMISH') {
        document.getElementById('hud-score-ally').textContent = allyPlanes.filter(pl => pl.state !== 'ELIMINATED').length + state.allyReserves;
        document.getElementById('hud-score-enemy').textContent = enemyPlanes.filter(pl => pl.state !== 'ELIMINATED').length + state.enemyReserves;
      } else {
        const aC = state.carriers[0], eC = state.carriers[1];
        const aPct = Math.round((aC.hp / aC.maxHp) * 100), ePct = Math.round((eC.hp / eC.maxHp) * 100);
        document.getElementById('hud-score-ally').textContent = aC.isOperational() ? `${aPct}%` : '沈没';
        document.getElementById('hud-score-enemy').textContent = eC.isOperational() ? `${ePct}%` : '沈没';
        document.getElementById('bar-score-ally').style.width = aPct + '%';
        document.getElementById('bar-score-enemy').style.width = ePct + '%';
      }

      const m = Math.floor(state.timeLeft / 60), s = Math.floor(state.timeLeft % 60);
      document.getElementById('hud-timer').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

      const thrPct = Math.round(p.throttle * 100), thrEl = document.getElementById('tel-thr');
      thrEl.textContent = p.throttle > 1.0 ? 'WEP' : thrPct + '%';
      thrEl.className = 'tel-val' + (p.throttle > 1.0 ? ' wep-hot' : '');
      document.getElementById('tel-spd').textContent = Math.round(p.speed * 3.58) + ' km/h';
      document.getElementById('tel-alt').textContent = Math.round(p.mesh.position.y) + ' m';
      const engEl = document.getElementById('tel-eng');
      engEl.textContent = Math.round(p.engTemp) + '°C';
      engEl.className = 'tel-val' + (p.engTemp > 108 ? ' wep-hot' : '');

      document.getElementById('hud-plane-name').textContent = p.spec.shortName;
      document.getElementById('hud-hp-text').textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
      const hpPct = Math.max(0, (p.hp / p.maxHp) * 100), hpBar = document.getElementById('hud-hp-bar');
      hpBar.style.width = hpPct + '%';
      hpBar.style.background = hpPct > 55 ? '#4ade80' : hpPct > 25 ? '#facc15' : '#ef4444';

      const setMod = (id, val, lbl) => {
        const el = document.getElementById(id);
        el.className = 'mod-box' + (val < 50 ? ' crit' : val < 90 ? ' dmg' : '');
        el.innerHTML = `${lbl}<br>${val < 50 ? '重傷' : val < 90 ? '損傷' : '正常'}`;
      };
      setMod('mod-eng', p.modules.engine, 'ENG');
      setMod('mod-wing', p.modules.wing, 'WING');
      setMod('mod-ctrl', p.modules.ctrl, 'CTRL');
      const fEl = document.getElementById('mod-fire');
      fEl.className = 'mod-box' + (p.onFire > 0 ? ' crit' : '');
      fEl.innerHTML = `TANK<br>${p.onFire > 0 ? '火災!' : '安全'}`;

      if (p.spec.bombs) {
        const bayStr = p.bombBayTarget > 0.5 ? '[開]' : '[閉]';
        document.getElementById('bomb-status').textContent = p.bombsLeft > 0
          ? `${p.bombsLeft}/${p.bombMax}発 ${bayStr}`
          : `装填中 ${Math.ceil(p.bombReloadTimer)}s ${bayStr}`;
      }
      document.getElementById('slot-1').classList.toggle('cooldown', p.cdRepair > 0);
      document.getElementById('slot-2').classList.toggle('cooldown', p.cdHeal > 0);
      document.getElementById('gun-heat-fill').style.width = (p.gunHeat * 100) + '%';
    },

    drawOverlay(p, state, camera, hudCanvas, hctx) {
      const w = hudCanvas.width, h = hudCanvas.height;
      hctx.clearRect(0, 0, w, h);

      const refPlane = (p.state === 'ALIVE') ? p : (state.spectateTarget || p);

      if (p.state === 'ALIVE') {
        const aimFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(state.aimQuat);
        const aimScr = this.projectToScreen(p.mesh.position.clone().addScaledVector(aimFwd, 450), camera, hudCanvas);
        if (!aimScr.behind) {
          hctx.strokeStyle = state.firstPerson ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.85)';
          hctx.lineWidth = state.firstPerson ? 1.5 : 2;
          hctx.beginPath(); hctx.arc(aimScr.x, aimScr.y, state.firstPerson ? 12 : 18, 0, Math.PI * 2); hctx.stroke();
        }

        const noseScr = this.projectToScreen(p.mesh.position.clone().addScaledVector(p.getForward(), 450), camera, hudCanvas);
        if (!noseScr.behind) {
          if (state.firstPerson) {
            const col = p.overheated ? '#ef4444' : '#fbbf24';
            hctx.strokeStyle = col; hctx.lineWidth = 1.8;
            hctx.beginPath(); hctx.arc(noseScr.x, noseScr.y, 26, 0, Math.PI * 2); hctx.stroke();
            hctx.beginPath(); hctx.arc(noseScr.x, noseScr.y, 6, 0, Math.PI * 2); hctx.stroke();
            hctx.beginPath();
            hctx.moveTo(noseScr.x - 42, noseScr.y); hctx.lineTo(noseScr.x - 10, noseScr.y);
            hctx.moveTo(noseScr.x + 10, noseScr.y); hctx.lineTo(noseScr.x + 42, noseScr.y);
            hctx.moveTo(noseScr.x, noseScr.y - 42); hctx.lineTo(noseScr.x, noseScr.y - 10);
            hctx.moveTo(noseScr.x, noseScr.y + 10); hctx.lineTo(noseScr.x, noseScr.y + 42);
            hctx.stroke();
            hctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
            hctx.font = 'bold 11px Consolas, monospace'; hctx.textAlign = 'center';
            hctx.fillText('1ST-PERSON GUNSIGHT [SHIFT]', w / 2, 74);
          } else {
            hctx.strokeStyle = p.overheated ? '#ef4444' : '#4ade80'; hctx.lineWidth = 2;
            const s = 10;
            hctx.beginPath();
            hctx.moveTo(noseScr.x - s, noseScr.y); hctx.lineTo(noseScr.x - 3, noseScr.y);
            hctx.moveTo(noseScr.x + 3, noseScr.y); hctx.lineTo(noseScr.x + s, noseScr.y);
            hctx.moveTo(noseScr.x, noseScr.y - s); hctx.lineTo(noseScr.x, noseScr.y - 3);
            hctx.moveTo(noseScr.x, noseScr.y + 3); hctx.lineTo(noseScr.x, noseScr.y + s);
            hctx.stroke();
          }
          if (!aimScr.behind) {
            hctx.strokeStyle = 'rgba(255,255,255,0.22)'; hctx.lineWidth = 1;
            hctx.beginPath(); hctx.moveTo(noseScr.x, noseScr.y); hctx.lineTo(aimScr.x, aimScr.y); hctx.stroke();
          }
        }

        if (p.spec.bombs && p.bombsLeft > 0) {
          const simPos = p.mesh.position.clone(), simVel = p.getForward().multiplyScalar(p.speed);
          for (let step = 0; step < 80; step++) {
            simVel.y -= 36.0 * 0.1; simPos.addScaledVector(simVel, 0.1);
            const gh = Math.max(18, getTerrainHeight(simPos.x, simPos.z));
            if (simPos.y <= gh) break;
          }
          const bsp = this.projectToScreen(simPos, camera, hudCanvas);
          if (!bsp.behind) {
            hctx.strokeStyle = 'rgba(240, 165, 0, 0.9)'; hctx.lineWidth = 2;
            hctx.beginPath(); hctx.arc(bsp.x, bsp.y, 16, 0, Math.PI * 2); hctx.stroke();
            hctx.beginPath(); hctx.moveTo(bsp.x - 22, bsp.y); hctx.lineTo(bsp.x + 22, bsp.y);
            hctx.moveTo(bsp.x, bsp.y - 22); hctx.lineTo(bsp.x, bsp.y + 22); hctx.stroke();
            hctx.fillStyle = '#facc15'; hctx.font = 'bold 11px sans-serif'; hctx.textAlign = 'center';
            hctx.fillText('BOMB SIGHT', bsp.x, bsp.y + 28);
          }
        }
      }

      if (state.gameMode === 'CONQUEST') {
        state.capZones.forEach(cz => {
          const sp = this.projectToScreen(cz.pos.clone().add(new THREE.Vector3(0, 140, 0)), camera, hudCanvas);
          if (!sp.behind && sp.x > 0 && sp.x < w && sp.y > 0 && sp.y < h) {
            hctx.fillStyle = cz.owner === 1 ? '#46c8ff' : cz.owner === -1 ? '#ff4b4b' : '#ffffff';
            hctx.font = 'bold 15px sans-serif'; hctx.textAlign = 'center'; hctx.fillText(`[${cz.id}]`, sp.x, sp.y);
          }
        });
      }

      if (state.gameMode === 'DEFENSE') {
        state.carriers.forEach(c => {
          if (c.state === 'SUNK') return;
          const sp = this.projectToScreen(c.mesh.position.clone().add(new THREE.Vector3(0, 68, 0)), camera, hudCanvas);
          const col = c.team === 1 ? '#46c8ff' : '#ff4b4b';
          if (!sp.behind && sp.x > 20 && sp.x < w - 20 && sp.y > 20 && sp.y < h - 20) {
            const dist = Math.round(c.mesh.position.distanceTo(refPlane.mesh.position));
            hctx.strokeStyle = col; hctx.lineWidth = 2; hctx.strokeRect(sp.x - 16, sp.y - 10, 32, 20);
            hctx.fillStyle = 'rgba(0,0,0,0.65)'; hctx.fillRect(sp.x - 36, sp.y - 20, 72, 5);
            hctx.fillStyle = col; hctx.fillRect(sp.x - 36, sp.y - 20, 72 * (c.hp / c.maxHp), 5);
            hctx.font = 'bold 11px sans-serif'; hctx.textAlign = 'center';
            hctx.fillText(`${c.name} ${Math.round(c.hp)}HP (${dist}m)`, sp.x, sp.y - 25);
          }
        });
      }

      state.planes.forEach(e => {
        if (e === refPlane || e.state === 'DEAD' || e.state === 'ELIMINATED') return;
        const dist = e.mesh.position.distanceTo(refPlane.mesh.position), sp = this.projectToScreen(e.mesh.position, camera, hudCanvas);
        const isEnemy = e.team !== refPlane.team, col = e.state === 'DYING' ? '#9ca3af' : (isEnemy ? '#ff4b4b' : '#46c8ff');

        if (sp.behind || sp.x < 20 || sp.x > w - 20 || sp.y < 20 || sp.y > h - 20) {
          if (isEnemy && e.state === 'ALIVE' && dist < 3600) {
            let dx = sp.x - w / 2, dy = sp.y - h / 2; if (sp.behind) { dx = -dx; dy = -dy; }
            const ang = Math.atan2(dy, dx), ax = w / 2 + Math.cos(ang) * (Math.min(w, h) * 0.43), ay = h / 2 + Math.sin(ang) * (Math.min(w, h) * 0.43);
            hctx.save(); hctx.translate(ax, ay); hctx.rotate(ang); hctx.fillStyle = col;
            hctx.beginPath(); hctx.moveTo(10, 0); hctx.lineTo(-6, -6); hctx.lineTo(-6, 6); hctx.closePath(); hctx.fill(); hctx.restore();
          }
          return;
        }

        const isLocked = (p.state === 'ALIVE' && state.target === e && e.state === 'ALIVE');
        const boxS = (e.spec.id === 'b29' || e.spec.id === 'g5n2') ? 20 : (e.spec.id === 'ju87b2' ? 15 : 13);
        hctx.strokeStyle = isLocked ? '#facc15' : col; hctx.lineWidth = isLocked ? 2.2 : 1.4;
        hctx.strokeRect(sp.x - boxS, sp.y - boxS, boxS * 2, boxS * 2);

        if (e.state === 'ALIVE') {
          const bw = 36; hctx.fillStyle = 'rgba(0,0,0,0.6)'; hctx.fillRect(sp.x - bw / 2, sp.y - boxS - 9, bw, 4);
          hctx.fillStyle = col; hctx.fillRect(sp.x - bw / 2, sp.y - boxS - 9, bw * Math.max(0, e.hp / e.maxHp), 4);
        }
        hctx.fillStyle = col; hctx.font = 'bold 11px sans-serif'; hctx.textAlign = 'center';
        hctx.fillText(e.state === 'DYING' ? `${e.spec.shortName} [撃墜]` : `${e.spec.shortName} ${Math.round(dist)}m`, sp.x, sp.y - boxS - 13);

        if (p.state === 'ALIVE' && isEnemy && e.state === 'ALIVE' && (isLocked || dist < 950)) {
          const tFlight = dist / (p.spec.guns.muzzleSpeed + p.speed * 0.4);
          const leadPos = e.mesh.position.clone().addScaledVector(e.getForward(), e.speed * tFlight);
          leadPos.y += 4.9 * tFlight * tFlight;
          const lsp = this.projectToScreen(leadPos, camera, hudCanvas);
          if (!lsp.behind) {
            hctx.strokeStyle = isLocked ? '#facc15' : 'rgba(255, 90, 90, 0.85)'; hctx.lineWidth = 1.6;
            hctx.beginPath(); hctx.arc(lsp.x, lsp.y, 12, 0, Math.PI * 2); hctx.stroke();
            hctx.setLineDash([4, 4]); hctx.beginPath(); hctx.moveTo(sp.x, sp.y); hctx.lineTo(lsp.x, lsp.y); hctx.stroke(); hctx.setLineDash([]);
          }
        }
      });
    },

    drawMinimap(p, state, mctx) {
      const s = 175, scale = s / 6400;
      mctx.fillStyle = '#0d1926'; mctx.fillRect(0, 0, s, s);
      mctx.strokeStyle = 'rgba(255,255,255,0.08)'; mctx.lineWidth = 1;
      for (let g = 43.75; g < s; g += 43.75) {
        mctx.beginPath(); mctx.moveTo(g, 0); mctx.lineTo(g, s); mctx.stroke();
        mctx.beginPath(); mctx.moveTo(0, g); mctx.lineTo(s, g); mctx.stroke();
      }
      ISLAND_SPECS.forEach(isl => {
        mctx.fillStyle = 'rgba(72, 118, 65, 0.58)';
        mctx.beginPath(); mctx.arc(s / 2 + isl.x * scale, s / 2 + isl.z * scale, isl.r * scale, 0, Math.PI * 2); mctx.fill();
      });
      if (state.gameMode === 'CONQUEST') {
        state.capZones.forEach(cz => {
          mctx.strokeStyle = cz.owner === 1 ? '#46c8ff' : cz.owner === -1 ? '#ff4b4b' : '#aaaaaa';
          mctx.beginPath(); mctx.arc(s / 2 + cz.pos.x * scale, s / 2 + cz.pos.z * scale, cz.radius * scale, 0, Math.PI * 2); mctx.stroke();
        });
      } else if (state.gameMode === 'DEFENSE') {
        state.carriers.forEach(c => {
          if (c.state === 'SUNK') return;
          mctx.fillStyle = c.team === 1 ? '#46c8ff' : '#ff4b4b';
          mctx.fillRect(s / 2 + c.mesh.position.x * scale - 3, s / 2 + c.mesh.position.z * scale - 6, 6, 12);
        });
      }
      state.planes.forEach(e => {
        if (e.state !== 'ALIVE') return;
        const mx = s / 2 + e.mesh.position.x * scale, my = s / 2 + e.mesh.position.z * scale, fwd = e.getForward();
        mctx.save(); mctx.translate(mx, my); mctx.rotate(Math.atan2(fwd.z, fwd.x));
        mctx.fillStyle = e.isPlayer ? '#4ade80' : (e === state.spectateTarget ? '#facc15' : (e.team === 1 ? '#46c8ff' : '#ff4b4b'));
        const sz = (e.spec.id === 'b29' || e.spec.id === 'g5n2') ? 1.55 : 1.0;
        mctx.beginPath(); mctx.moveTo(6 * sz, 0); mctx.lineTo(-4 * sz, -3.5 * sz); mctx.lineTo(-4 * sz, 3.5 * sz); mctx.closePath(); mctx.fill();
        mctx.restore();
      });
    }
  };

  global.SkySystems = {
    AI_DIFFICULTIES,
    CarrierEntity,
    AircraftEntity,
    CombatSystem,
    FlightController,
    HUDRenderer
  };
})(window);