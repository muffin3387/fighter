// ============================================================================
// SKY LEGENDS 3D - CORE SPECS, SHARED GEOMETRY & WORLD BUILDER (models.js)
// Scale: 1.0 unit = 1.0 meter (Real-World Proportions)
// ============================================================================
(function (global) {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. AIRCRAFT & BOMBER SPECIFICATIONS
  // --------------------------------------------------------------------------
  const AIRCRAFT_SPECS = {
    a6m5: {
      id: 'a6m5', category: 'FIGHTER',
      name: 'A6M5 零式艦上戦闘機 五二型', shortName: 'A6M5 Zero',
      nation: '大日本帝国海軍 (IJN)', role: '格闘戦 / 旋回特化',
      dimensions: { span: 11.00, length: 9.12, height: 3.51 },
      desc: '栄二一型複列星型エンジンと推力式単排気管を備え、翼端を短く丸めた五二型。圧倒的な低速旋回性能を持つが、防弾装備を欠くため被弾・火災に弱い。',
      armsText: '固定武装: 九九式二号 20mm機銃×2 / 九七式 7.7mm×2\n特性: 最小旋回半径・低失速限界・格闘戦特化',
      stats: { speed: 62, turn: 98, climb: 74, hp: 48, fire: 74 },
      maxHp: 850, maxSpeed: 158, minSpeed: 42, accel: 34,
      turnRate: 1.62, rollRate: 2.95, energyRetention: 0.992, fireChanceMod: 1.45,
      aiStyle: 'TURNFIGHT',
      guns: { dmgMg: 8, dmgCannon: 19, rof: 0.105, muzzleSpeed: 640, heatPerShot: 0.032, caliber: '20mm' },
      bombs: null, turrets: [], propBlades: 3, nationCode: 'jp',
      liveries: [
        { id: 'ijn_green', label: '後期 濃緑色',   top: '#243622', bottom: '#9ba69e', cowl: '#12161d', spinner: '#684434', metal: false, pattern: 'ijn_green' },
        { id: 'ijn_ame',   label: '初期 明灰白色', top: '#beb89f', bottom: '#aba690', cowl: '#12161d', spinner: '#8b8d92', metal: false, pattern: 'ijn_ame' },
        { id: 'ijn_tiger', label: '虎部隊 帯塗装', top: '#283b25', bottom: '#9ba69e', cowl: '#12161d', spinner: '#bd1e24', metal: false, pattern: 'ijn_tiger' }
      ]
    },
    p51d: {
      id: 'p51d', category: 'FIGHTER',
      name: 'P-51D-20NA Mustang', shortName: 'P-51D Mustang',
      nation: 'アメリカ陸軍航空軍 (USAAF)', role: '一撃離脱 / 高速型',
      dimensions: { span: 11.28, length: 9.83, height: 4.17 },
      desc: 'V-1650マリーン液冷エンジン、層流翼、境界層仕切り板付きの腹部大型ラジエーター、バブルキャノピーを備えた傑作機。高速域とエネルギー保持が抜群。',
      armsText: '固定武装: ブローニング M2 12.7mm重機関銃×6\n特性: 最高速度・高初速弾道・火災誘発率高',
      stats: { speed: 96, turn: 68, climb: 84, hp: 82, fire: 82 },
      maxHp: 1180, maxSpeed: 196, minSpeed: 56, accel: 39,
      turnRate: 1.22, rollRate: 3.10, energyRetention: 0.9968, fireChanceMod: 0.85,
      aiStyle: 'BOOM_ZOOM',
      guns: { dmgMg: 7.2, dmgCannon: 0, rof: 0.088, muzzleSpeed: 840, heatPerShot: 0.025, caliber: '12.7mm' },
      bombs: null, turrets: [], propBlades: 4, nationCode: 'us',
      liveries: [
        { id: 'us_silver', label: '銀無塗装/赤黄',   top: '#bcc6d0', bottom: '#aeb8c2', cowl: '#d62828', spinner: '#d62828', metal: true,  pattern: 'us_silver' },
        { id: 'us_od',     label: 'OD迷彩/D-Day',   top: '#434d36', bottom: '#8b9399', cowl: '#434d36', spinner: '#eab308', metal: false, pattern: 'us_dday' },
        { id: 'us_blue',   label: '銀/ブルーノーズ', top: '#bcc6d0', bottom: '#aeb8c2', cowl: '#1d4ed8', spinner: '#1d4ed8', metal: true,  pattern: 'us_blue' }
      ]
    },
    bf109g6: {
      id: 'bf109g6', category: 'FIGHTER',
      name: 'Bf 109 G-6 "Gustav"', shortName: 'Bf 109 G-6',
      nation: 'ドイツ空軍 (Luftwaffe)', role: '垂直機動 / エネルギー戦',
      dimensions: { span: 9.92, length: 8.95, height: 2.60 },
      desc: 'DB605倒立V12エンジンに13mm機銃バルジ「ボイレ」と主翼タイヤバルジ、エルラハウベ風防を備えた主力型。優れた上昇力と急降下加速を誇る。',
      armsText: '固定武装: 20mm MG151モーターカノン×1 / 13mm×2\n特性: 最高クラスの上昇加速・薄殻榴弾の高破壊力',
      stats: { speed: 86, turn: 73, climb: 94, hp: 78, fire: 88 },
      maxHp: 1120, maxSpeed: 181, minSpeed: 52, accel: 44,
      turnRate: 1.30, rollRate: 2.85, energyRetention: 0.9955, fireChanceMod: 0.9,
      aiStyle: 'ENERGY',
      guns: { dmgMg: 10, dmgCannon: 24, rof: 0.095, muzzleSpeed: 760, heatPerShot: 0.030, caliber: '20mm' },
      bombs: null, turrets: [], propBlades: 3, nationCode: 'de',
      liveries: [
        { id: 'de_gray',   label: 'RLM74/75 防空', top: '#5a6368', top2: '#48524c', bottom: '#8aa3b5', cowl: '#eab308', spinner: '#1e2229', metal: false, pattern: 'de_mottle' },
        { id: 'de_desert', label: '砂漠迷彩 RLM79', top: '#b88f5a', top2: '#556144', bottom: '#96b4c8', cowl: '#f1f5f9', spinner: '#b91c1c', metal: false, pattern: 'de_desert' },
        { id: 'de_winter', label: '東部 冬季迷彩',  top: '#d8dee4', top2: '#8a959e', bottom: '#8aa3b5', cowl: '#eab308', spinner: '#1e2229', metal: false, pattern: 'de_winter' }
      ]
    },
    spitfire9: {
      id: 'spitfire9', category: 'FIGHTER',
      name: 'Supermarine Spitfire Mk.IXc', shortName: 'Spitfire Mk.IX',
      nation: 'イギリス空軍 (RAF)', role: '万能バランス型',
      dimensions: { span: 11.23, length: 9.12, height: 3.86 },
      desc: '完全楕円翼とマーリン61エンジンが融合した英国の象徴。6対フィッシュテール排気管、非対称翼下ラジエーター、20mmイスパノ砲を忠実に再現。',
      armsText: '固定武装: 20mm イスパノMk.II×2 / 7.7mm×4\n特性: 高水準の旋回と速度の両立・高い総合対応力',
      stats: { speed: 84, turn: 89, climb: 86, hp: 72, fire: 84 },
      maxHp: 1020, maxSpeed: 180, minSpeed: 46, accel: 38,
      turnRate: 1.48, rollRate: 3.00, energyRetention: 0.9938, fireChanceMod: 1.0,
      aiStyle: 'BALANCED',
      guns: { dmgMg: 8, dmgCannon: 20, rof: 0.096, muzzleSpeed: 740, heatPerShot: 0.030, caliber: '20mm' },
      bombs: null, turrets: [], propBlades: 4, nationCode: 'uk',
      liveries: [
        { id: 'uk_day',    label: 'RAF 欧州迷彩',    top: '#3f5138', top2: '#566068', bottom: '#8b9aa4', cowl: '#3f5138', spinner: '#98b4a6', metal: false, pattern: 'uk_camo' },
        { id: 'uk_desert', label: '地中海 砂漠迷彩', top: '#b8945e', top2: '#6e5034', bottom: '#7ca3ba', cowl: '#b8945e', spinner: '#c81e2b', metal: false, pattern: 'uk_desert' },
        { id: 'uk_dday',   label: 'D-Day ストライプ', top: '#3f5138', top2: '#566068', bottom: '#8b9aa4', cowl: '#3f5138', spinner: '#f1f5f9', metal: false, pattern: 'uk_dday' }
      ]
    },
    ju87b2: {
      id: 'ju87b2', category: 'BOMBER',
      name: 'Junkers Ju 87 B-2 "Stuka"', shortName: 'Ju 87 Stuka',
      nation: 'ドイツ空軍 (Luftwaffe)', role: '急降下爆撃機',
      dimensions: { span: 13.80, length: 11.10, height: 4.01 },
      desc: '逆ガル翼とスパッツ固定主脚、脚前縁上部のラッパ型「ジェリコのラッパ」サイレン、ダイブブレーキ、スイング式SC500投下架＋翼下SC50×4を備えた急降下爆撃機。',
      armsText: '爆装: SC500 500kg爆弾×2（スイング投下架）[B投下 / O架作動]\n武装: 主翼7.92mm MG17×2 / 後部MG15旋回機銃（後方射界限定）',
      stats: { speed: 50, turn: 64, climb: 52, hp: 78, fire: 76 },
      maxHp: 1750, maxSpeed: 134, minSpeed: 42, accel: 26,
      turnRate: 1.08, rollRate: 1.95, energyRetention: 0.990, fireChanceMod: 0.95,
      aiStyle: 'DIVE_BOMBER',
      guns: { dmgMg: 7.5, dmgCannon: 0, rof: 0.092, muzzleSpeed: 740, heatPerShot: 0.024, caliber: '7.92mm' },
      bombs: { count: 2, dmg: 9500, blastRadius: 62, reload: 14 },
      turrets: [{ pos: [0, 0.78, 0.95], dir: [0, 0.25, 1], dmg: 6, rof: 0.28, range: 480, arc: 'REAR', coneDeg: 52 }],
      propBlades: 3, nationCode: 'de',
      liveries: [
        { id: 'stuka_eu',     label: 'RLM70/71 欧州迷彩', top: '#31402c', top2: '#202a1d', bottom: '#829aa8', cowl: '#eab308', spinner: '#22262b', metal: false, pattern: 'stuka_splinter' },
        { id: 'stuka_desert', label: '北アフリカ 砂漠蛇', top: '#b88e58', top2: '#556144', bottom: '#89a8ba', cowl: '#f1f5f9', spinner: '#b91c1c', metal: false, pattern: 'stuka_desert' },
        { id: 'stuka_winter', label: '東部戦線 冬季',     top: '#d8dee4', top2: '#6e7982', bottom: '#829aa8', cowl: '#eab308', spinner: '#22262b', metal: false, pattern: 'stuka_winter' }
      ]
    },
    g5n2: {
      id: 'g5n2', category: 'BOMBER',
      name: '中島 G5N2 深山 (Shinzan)', shortName: 'G5N2 Shinzan',
      nation: '大日本帝国海軍 (IJN)', role: '4発大型戦略爆撃機',
      dimensions: { span: 42.14, length: 31.02, height: 8.40 },
      desc: '濃緑色と明灰白色の波型迷彩、黄色の主翼前縁識別帯、4基の火星ナセル、明確な段付き操縦室と多枠ガラス機首、楕円ツインテール、青竹色内装の大型中央爆弾倉を忠実に再現。',
      armsText: '爆装: 800kg大型爆弾×8（青竹色大型単一爆弾倉）[B投下 / O扉開閉]\n防御銃座: 背部・尾部 20mm機関砲×2 / 側方・下部7.7mm×3（各射界限定）',
      stats: { speed: 54, turn: 38, climb: 42, hp: 92, fire: 90 },
      maxHp: 3900, maxSpeed: 132, minSpeed: 46, accel: 20,
      turnRate: 0.64, rollRate: 1.15, energyRetention: 0.993, fireChanceMod: 1.25,
      aiStyle: 'BOMBER',
      guns: { dmgMg: 8, dmgCannon: 0, rof: 0.12, muzzleSpeed: 640, heatPerShot: 0.024, caliber: '7.7mm' },
      bombs: { count: 8, dmg: 5200, blastRadius: 65, reload: 18 },
      turrets: [
        { pos: [0, 1.95, -3.2],   dir: [0, 0.55, 0.45],  dmg: 14, rof: 0.34, range: 580, arc: 'UPPER', coneDeg: 78 },
        { pos: [0, 0.35, 15.3],   dir: [0, 0.05, 1],     dmg: 14, rof: 0.32, range: 600, arc: 'REAR',  coneDeg: 50 },
        { pos: [-1.32, 0.25, 4.6],dir: [-1, 0, 0.18],    dmg: 7,  rof: 0.30, range: 480, arc: 'LEFT',  coneDeg: 54 },
        { pos: [1.32, 0.25, 4.6], dir: [1, 0, 0.18],     dmg: 7,  rof: 0.30, range: 480, arc: 'RIGHT', coneDeg: 54 },
        { pos: [0, -1.25, 4.2],   dir: [0, -0.65, 0.65], dmg: 7,  rof: 0.30, range: 480, arc: 'LOWER', coneDeg: 68 }
      ],
      propBlades: 4, nationCode: 'jp',
      liveries: [
        { id: 'g5n_green',  label: '波型 濃緑/明灰白', top: '#263823', bottom: '#9ca8a1', cowl: '#12161d', spinner: '#684434', metal: false, pattern: 'g5n_wave' },
        { id: 'g5n_ame',    label: '試作 明灰白色',    top: '#beb89f', bottom: '#aba690', cowl: '#12161d', spinner: '#8b8d92', metal: false, pattern: 'g5n_ame' },
        { id: 'g5n_mottle', label: '本土防空斑迷彩',   top: '#2f4129', top2: '#6b6346', bottom: '#9ca8a1', cowl: '#12161d', spinner: '#684434', metal: false, pattern: 'g5n_mottle' }
      ]
    },
    b29: {
      id: 'b29', category: 'BOMBER',
      name: 'Boeing B-29 Superfortress', shortName: 'B-29 Superfortress',
      nation: 'アメリカ陸軍航空軍 (USAAF)', role: '4発超重戦略爆撃機',
      dimensions: { span: 43.05, length: 30.17, height: 9.02 },
      desc: '43.05m主翼、完全円筒与圧胴体と多枠オジーブガラス機首、GEターボ過給機、ジンクロメート内装の前後2分割独立爆弾倉と5基の無人遠隔銃塔を忠実再現。',
      armsText: '爆装: 1,000lb爆弾×12（前後2分割独立爆弾倉）[B投下 / O扉開閉]\n防御銃座: 無人遠隔12.7mm銃塔×4基＋尾部銃座（各射界限定）',
      stats: { speed: 62, turn: 32, climb: 46, hp: 100, fire: 100 },
      maxHp: 4600, maxSpeed: 144, minSpeed: 50, accel: 20,
      turnRate: 0.56, rollRate: 1.05, energyRetention: 0.995, fireChanceMod: 0.68,
      aiStyle: 'BOMBER',
      guns: { dmgMg: 8, dmgCannon: 0, rof: 0.12, muzzleSpeed: 820, heatPerShot: 0.022, caliber: '12.7mm' },
      bombs: { count: 12, dmg: 4200, blastRadius: 65, reload: 20 },
      turrets: [
        { pos: [0, 1.56, -5.8],   dir: [0, 0.72, -0.25], dmg: 11, rof: 0.26, range: 600, arc: 'UPPER', coneDeg: 82 },
        { pos: [0, 1.50, 4.2],    dir: [0, 0.72, 0.35],  dmg: 9,  rof: 0.28, range: 560, arc: 'UPPER', coneDeg: 78 },
        { pos: [0, -1.48, -5.2],  dir: [0, -0.75, -0.25],dmg: 8,  rof: 0.30, range: 540, arc: 'LOWER', coneDeg: 74 },
        { pos: [0, -1.42, 4.8],   dir: [0, -0.75, 0.35], dmg: 8,  rof: 0.30, range: 540, arc: 'LOWER', coneDeg: 72 },
        { pos: [0, 0.42, 14.9],   dir: [0, 0.05, 1],     dmg: 13, rof: 0.28, range: 620, arc: 'REAR',  coneDeg: 48 }
      ],
      propBlades: 4, nationCode: 'us',
      liveries: [
        { id: 'b29_silver', label: '無塗装銀/マリアナ黒帯', top: '#c8d1da', bottom: '#181c22', cowl: '#c2cbd4', spinner: '#cbd5e1', metal: true,  pattern: 'b29_black' },
        { id: 'b29_red',    label: '無塗装銀/赤尾翼',       top: '#c8d1da', bottom: '#b4bec8', cowl: '#b91c1c', spinner: '#b91c1c', metal: true,  pattern: 'b29_redtail' },
        { id: 'b29_yellow', label: '無塗装銀/黄帯第20AF',   top: '#c8d1da', bottom: '#b4bec8', cowl: '#eab308', spinner: '#eab308', metal: true,  pattern: 'b29_yellow' }
      ]
    }
  };

  // --------------------------------------------------------------------------
  // 2. SHARED TEXTURE FACTORY
  // --------------------------------------------------------------------------
  const TextureFactory = {
    cache: {},

    getFramedGlassTexture(frameStyle = 'plain', frameColor = '#505a64') {
      const key = `fglass_${frameStyle}_${frameColor}`;
      if (this.cache[key]) return this.cache[key];

      const c = document.createElement('canvas'); c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 512, 512);
      g.addColorStop(0.0, '#a4def7'); g.addColorStop(0.32, '#5eb7e8');
      g.addColorStop(0.62, '#2d76ab'); g.addColorStop(0.85, '#72c8f0'); g.addColorStop(1.0, '#225888');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(512, 180); ctx.lineTo(512, 245); ctx.lineTo(0, 125); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = frameColor; ctx.fillStyle = frameColor;
      if (frameStyle === 'b29_nose') {
        ctx.lineWidth = 18; ctx.strokeRect(0, 0, 512, 512);
        ctx.lineWidth = 10;
        [150, 310, 440].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); });
        for (let y = 32; y < 512; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
        ctx.fillStyle = '#38414a'; ctx.beginPath(); ctx.arc(46, 256, 36, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7bd0f5'; ctx.beginPath(); ctx.arc(46, 256, 26, 0, Math.PI * 2); ctx.fill();
      } else if (frameStyle === 'b29_cockpit') {
        ctx.lineWidth = 22; ctx.strokeRect(0, 0, 512, 512);
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(256, 512); ctx.stroke();
        for (let y = 85; y < 512; y += 85) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
      } else if (frameStyle === 'g5n_nose') {
        ctx.lineWidth = 18; ctx.strokeRect(0, 0, 512, 512);
        ctx.lineWidth = 11;
        [140, 290, 420].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); });
        for (let y = 40; y < 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
      } else if (frameStyle === 'g5n_cockpit') {
        ctx.lineWidth = 24; ctx.strokeRect(0, 0, 512, 512);
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(240, 0); ctx.lineTo(240, 512); ctx.stroke();
        [72, 164, 256, 348, 440].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); });
      } else if (frameStyle === 'greenhouse') {
        ctx.lineWidth = 16; ctx.strokeRect(0, 0, 512, 512);
        ctx.lineWidth = 11;
        for (let y = 80; y <= 440; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
        [110, 256, 402].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); });
      } else if (frameStyle === 'erla') {
        ctx.lineWidth = 18; ctx.strokeRect(0, 0, 512, 512);
        ctx.lineWidth = 14;
        [130, 320, 430].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(140, 0); ctx.lineTo(140, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(372, 0); ctx.lineTo(372, 512); ctx.stroke();
      } else if (frameStyle === 'bubble') {
        ctx.lineWidth = 12; ctx.strokeRect(0, 0, 512, 512);
        ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(512, 72); ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
      this.cache[key] = tex;
      return tex;
    },

    // パーツ単位の単色＋パネルライン専用テクスチャ（胴体下面色等が他部品に混ざるのを完全防止）
    getPanelColorTexture(hexColor, isMetal = false, stripeColor = null) {
      const key = `part_${hexColor}_${isMetal}_${stripeColor || 'none'}`;
      if (this.cache[key]) return this.cache[key];
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = hexColor; ctx.fillRect(0, 0, 256, 256);
      if (isMetal) {
        for (let y = 0; y < 256; y += 32) {
          for (let x = 0; x < 256; x += 32) {
            const shade = 186 + ((x * 7 + y * 13) % 24);
            ctx.fillStyle = `rgb(${shade},${shade + 5},${shade + 11})`;
            ctx.fillRect(x, y, 32, 32);
          }
        }
      }
      if (stripeColor) {
        ctx.fillStyle = stripeColor;
        ctx.fillRect(0, 180, 256, 40);
      }
      ctx.strokeStyle = 'rgba(12,18,24,0.22)'; ctx.lineWidth = 1;
      for (let i = 32; i < 256; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
      this.cache[key] = tex;
      return tex;
    },

    // 垂直尾翼専用テクスチャ（u:0=根元..1=翼端 -> x=0..256 / v:0=前縁..1=後縁 -> y=256..0）
    getVerticalTailTexture(spec, livery) {
      const key = `vtail_${spec.id}_${livery.id}`;
      if (this.cache[key]) return this.cache[key];
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = livery.top; ctx.fillRect(0, 0, 256, 256);

      if (livery.metal) {
        for (let y = 0; y < 256; y += 32) {
          for (let x = 0; x < 256; x += 32) {
            const shade = 186 + ((x * 9 + y * 13) % 24);
            ctx.fillStyle = `rgb(${shade},${shade + 5},${shade + 11})`; ctx.fillRect(x, y, 32, 32);
          }
        }
      }

      if (spec.id === 'spitfire9') {
        // RAF 垂直尾翼 フィンフラッシュ（赤/白/青 縦帯）
        ctx.fillStyle = livery.top2; ctx.fillRect(0, 0, 140, 150);
        ctx.fillStyle = '#c81e2b'; ctx.fillRect(50, 170, 140, 32);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(50, 138, 140, 32);
        ctx.fillStyle = '#1d356b'; ctx.fillRect(50, 106, 140, 32);
      } else if (spec.id === 'bf109g6') {
        if (livery.top2) { ctx.fillStyle = livery.top2; ctx.fillRect(0, 100, 180, 156); }
      } else if (spec.id === 'ju87b2') {
        if (livery.top2) {
          ctx.fillStyle = livery.top2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(170, 0); ctx.lineTo(95, 256); ctx.lineTo(0, 256); ctx.closePath(); ctx.fill();
        }
      } else if (spec.id === 'b29') {
        if (livery.id === 'b29_red') { ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, 256, 256); }
        else if (livery.id === 'b29_yellow') {
          ctx.fillStyle = '#eab308'; ctx.fillRect(110, 0, 72, 256);
        } else if (livery.id === 'b29_silver') {
          ctx.fillStyle = '#181c22'; ctx.fillRect(110, 20, 68, 210);
        }
      } else if (spec.id === 'g5n2') {
        // 深山：垂直尾翼は上下面とも純粋な濃緑色/迷彩色（下面明灰白は絶対に混ぜない）
        if (livery.id === 'g5n_mottle') {
          ctx.fillStyle = livery.top2;
          for (let i = 0; i < 40; i++) {
            ctx.beginPath(); ctx.arc((i * 53) % 256, (i * 89) % 256, 8 + (i % 8), 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      ctx.strokeStyle = 'rgba(12,18,24,0.22)'; ctx.lineWidth = 1;
      for (let i = 32; i < 256; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
      this.cache[key] = tex;
      return tex;
    },

    getWingBottomTexture(livery) {
      const key = `wbot_${livery.id}`;
      if (this.cache[key]) return this.cache[key];
      const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = livery.bottom; ctx.fillRect(0, 0, 256, 256);
      if (livery.pattern === 'us_dday' || livery.pattern === 'uk_dday') {
        for (let s = 0; s < 5; s++) {
          ctx.fillStyle = s % 2 === 0 ? '#f8fafc' : '#111827';
          ctx.fillRect(52 + s * 12, 0, 12, 256);
        }
      }
      ctx.strokeStyle = 'rgba(12,18,24,0.20)'; ctx.lineWidth = 1;
      for (let i = 32; i < 256; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(canvas); tex.anisotropy = 4;
      this.cache[key] = tex;
      return tex;
    },

    drawInsignia(ctx, nation, cx, cy, r) {
      ctx.save(); ctx.translate(cx, cy);
      if (nation === 'jp') {
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#bd1e24'; ctx.beginPath(); ctx.arc(0, 0, r * 0.87, 0, Math.PI * 2); ctx.fill();
      } else if (nation === 'us') {
        ctx.fillStyle = '#1b365d'; ctx.fillRect(-r * 1.45, -r * 0.36, r * 2.9, r * 0.72);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-r * 1.38, -r * 0.24, r * 2.76, r * 0.48);
        ctx.fillStyle = '#1b365d'; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2, a2 = a1 + Math.PI / 5;
          ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a1) * r * 0.64, Math.sin(a1) * r * 0.64);
          ctx.lineTo(Math.cos(a2) * r * 0.25, Math.sin(a2) * r * 0.25);
        }
        ctx.closePath(); ctx.fill();
      } else if (nation === 'de') {
        const s = r * 0.86;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-s, -s * 0.28, s * 2, s * 0.56); ctx.fillRect(-s * 0.28, -s, s * 0.56, s * 2);
        ctx.fillStyle = '#111111'; ctx.fillRect(-s * 0.88, -s * 0.16, s * 1.76, s * 0.32); ctx.fillRect(-s * 0.16, -s * 0.88, s * 0.32, s * 1.76);
      } else if (nation === 'uk') {
        ctx.fillStyle = '#1d356b'; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c81e2b'; ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    },

    getInsigniaTex(nation) {
      const key = 'insignia_' + nation;
      if (this.cache[key]) return this.cache[key];
      const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
      this.drawInsignia(canvas.getContext('2d'), nation, 128, 128, nation === 'us' ? 76 : 98);
      const tex = new THREE.CanvasTexture(canvas); tex.anisotropy = 4; this.cache[key] = tex; return tex;
    },

    getTailCodeTex(text, color = '#facc15') {
      const key = `tcode_${text}_${color}`;
      if (this.cache[key]) return this.cache[key];
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = color;
      ctx.font = 'bold 74px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 64);
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; this.cache[key] = tex; return tex;
    },

    getSpinnerSpiral() {
      if (this.cache.spiral) return this.cache.spiral;
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#1b1f26'; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44, 0); ctx.lineTo(128, 128); ctx.lineTo(84, 128); ctx.closePath(); ctx.fill();
      const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; this.cache.spiral = tex; return tex;
    },

    getCarrierDeckTexture(style = 'us') {
      const key = 'cdeck2_' + style;
      if (this.cache[key]) return this.cache[key];
      const c = document.createElement('canvas'); c.width = 512; c.height = 2048;
      const ctx = c.getContext('2d');
      ctx.fillStyle = style === 'jp' ? '#8b7355' : '#2d3540';
      ctx.fillRect(0, 0, 512, 2048);

      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
      for (let y = 0; y < 2048; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
      for (let x = 32; x < 512; x += 32) {
        ctx.strokeStyle = 'rgba(0,0,0,0.06)';
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 2048); ctx.stroke();
      }

      const skid = ctx.createLinearGradient(0, 1400, 0, 1950);
      skid.addColorStop(0, 'rgba(15,15,18,0)'); skid.addColorStop(0.5, 'rgba(15,15,18,0.28)'); skid.addColorStop(1, 'rgba(15,15,18,0)');
      ctx.fillStyle = skid; ctx.fillRect(140, 1400, 232, 550);

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(22, 36, 8, 1976); ctx.fillRect(482, 36, 8, 1976);
      for (let y = 80; y < 1960; y += 84) ctx.fillRect(250, y, 12, 42);

      ctx.strokeStyle = style === 'jp' ? '#1f2328' : '#eab308'; ctx.lineWidth = 5;
      ctx.strokeRect(166, 440, 180, 150);
      ctx.strokeRect(166, 1020, 180, 150);
      ctx.strokeRect(166, 1480, 180, 140);

      if (style === 'jp') {
        ctx.fillStyle = '#bd1e24';
        ctx.beginPath(); ctx.arc(256, 235, 84, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(68, 1740, 22, 270); ctx.fillRect(422, 1740, 22, 270);
        ctx.fillStyle = '#bd1e24'; ctx.fillRect(96, 1740, 14, 270); ctx.fillRect(402, 1740, 14, 270);
      } else {
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 94px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('9', 256, 175);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(144, 40, 10, 360); ctx.fillRect(358, 40, 10, 360);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(138, 40, 22, 12); ctx.fillRect(352, 40, 22, 12);
      }

      ctx.fillStyle = '#cbd5e1';
      for (let w = 0; w < 8; w++) ctx.fillRect(44, 1660 + w * 40, 424, 4);

      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; this.cache[key] = tex; return tex;
    }
  };

  // --------------------------------------------------------------------------
  // 3. SHARED PROCEDURAL AIRCRAFT GEOMETRY HELPERS
  // --------------------------------------------------------------------------
  const AircraftGeo = {
    catmull(p0, p1, p2, p3, t) {
      const t2 = t * t, t3 = t2 * t;
      return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    },

    interpolateSections(keySections, totalSteps) {
      const n = keySections.length, out = [];
      for (let s = 0; s <= totalSteps; s++) {
        const f = (s / totalSteps) * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i;
        const s0 = keySections[Math.max(0, i - 1)], s1 = keySections[i], s2 = keySections[i + 1], s3 = keySections[Math.min(n - 1, i + 2)];
        out.push({
          z: this.catmull(s0.z, s1.z, s2.z, s3.z, t),
          rx: Math.max(0.005, this.catmull(s0.rx, s1.rx, s2.rx, s3.rx, t)),
          ryTop: Math.max(0.005, this.catmull(s0.ryTop, s1.ryTop, s2.ryTop, s3.ryTop, t)),
          ryBot: Math.max(0.005, this.catmull(s0.ryBot, s1.ryBot, s2.ryBot, s3.ryBot, t)),
          yOff: this.catmull(s0.yOff || 0, s1.yOff || 0, s2.yOff || 0, s3.yOff || 0, t),
          xOff: this.catmull(s0.xOff || 0, s1.xOff || 0, s2.xOff || 0, s3.xOff || 0, t),
          p: Math.max(1.8, this.catmull(s0.p || 2, s1.p || 2, s2.p || 2, s3.p || 2, t))
        });
      }
      return out;
    },

    evalSectionPoint(sec, theta) {
      const exp = sec.p || 2.0, ct = Math.cos(theta), st = Math.sin(theta);
      const x = (sec.xOff || 0) + Math.sign(ct) * Math.pow(Math.abs(ct), 2 / exp) * sec.rx;
      const ry = st >= 0 ? sec.ryTop : sec.ryBot;
      const y = (sec.yOff || 0) + Math.sign(st) * Math.pow(Math.abs(st), 2 / exp) * ry;
      return { x, y, z: sec.z };
    },

    sampleSectionAtZ(keySections, targetZ) {
      const n = keySections.length;
      for (let i = 0; i < n - 1; i++) {
        const z1 = keySections[i].z, z2 = keySections[i + 1].z;
        if ((targetZ >= z1 && targetZ <= z2) || i === n - 2) {
          const t = THREE.MathUtils.clamp((targetZ - z1) / (z2 - z1 || 1), 0, 1);
          const s0 = keySections[Math.max(0, i - 1)], s1 = keySections[i], s2 = keySections[i + 1], s3 = keySections[Math.min(n - 1, i + 2)];
          return {
            z: targetZ,
            rx: Math.max(0.01, this.catmull(s0.rx, s1.rx, s2.rx, s3.rx, t)),
            ryTop: Math.max(0.01, this.catmull(s0.ryTop, s1.ryTop, s2.ryTop, s3.ryTop, t)),
            ryBot: Math.max(0.01, this.catmull(s0.ryBot, s1.ryBot, s2.ryBot, s3.ryBot, t)),
            yOff: this.catmull(s0.yOff || 0, s1.yOff || 0, s2.yOff || 0, s3.yOff || 0, t),
            xOff: this.catmull(s0.xOff || 0, s1.xOff || 0, s2.xOff || 0, s3.xOff || 0, t),
            p: Math.max(1.8, this.catmull(s0.p || 2, s1.p || 2, s2.p || 2, s3.p || 2, t))
          };
        }
      }
      return keySections[0];
    },

    createSmoothLoft(keySections, mat, lengthSteps = 32, radialSegs = 28, closedCaps = true) {
      const sections = this.interpolateSections(keySections, lengthSteps);
      const positions = [], uvs = [], indices = [];
      sections.forEach((s, si) => {
        const u = si / (sections.length - 1);
        for (let r = 0; r <= radialSegs; r++) {
          const pt = this.evalSectionPoint(s, (r / radialSegs) * Math.PI * 2);
          positions.push(pt.x, pt.y, pt.z); uvs.push(u, r / radialSegs);
        }
      });
      const stride = radialSegs + 1;
      for (let i = 0; i < sections.length - 1; i++) {
        for (let r = 0; r < radialSegs; r++) {
          const a = i * stride + r, b = (i + 1) * stride + r, c = (i + 1) * stride + r + 1, d = i * stride + r + 1;
          indices.push(a, d, c, a, c, b);
        }
      }
      if (closedCaps) {
        const fCenterIdx = positions.length / 3;
        positions.push(sections[0].xOff || 0, sections[0].yOff || 0, sections[0].z); uvs.push(0, 0.5);
        for (let r = 0; r < radialSegs; r++) indices.push(fCenterIdx, r + 1, r);
        const last = sections.length - 1, rStart = last * stride, rCenterIdx = positions.length / 3;
        positions.push(sections[last].xOff || 0, sections[last].yOff || 0, sections[last].z); uvs.push(1, 0.5);
        for (let r = 0; r < radialSegs; r++) indices.push(rCenterIdx, rStart + r, rStart + r + 1);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices); geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true;
      return { mesh, sections };
    },

    // 胴体ロフト ＋ 爆弾倉扉 ＋ 開口縁カーブ頂点配列を返す（爆弾倉内壁が胴体から一切はみ出さない）
    createZonedFuselageLoft(keySections, materials, zones, lengthSteps = 80, radialSegs = 48, bombBayDefs = []) {
      const sections = this.interpolateSections(keySections, lengthSteps);
      const stride = radialSegs + 1;
      const basePos = [], baseUvs = [], baseAllIdx = [];
      sections.forEach((s, si) => {
        const u = si / (sections.length - 1);
        for (let r = 0; r <= radialSegs; r++) {
          const pt = this.evalSectionPoint(s, (r / radialSegs) * Math.PI * 2);
          basePos.push(pt.x, pt.y, pt.z); baseUvs.push(u, r / radialSegs);
        }
      });
      for (let i = 0; i < sections.length - 1; i++) {
        for (let r = 0; r < radialSegs; r++) {
          const a = i * stride + r, b = (i + 1) * stride + r, c = (i + 1) * stride + r + 1, d = i * stride + r + 1;
          baseAllIdx.push(a, d, c, a, c, b);
        }
      }
      const tmpGeo = new THREE.BufferGeometry();
      tmpGeo.setAttribute('position', new THREE.Float32BufferAttribute(basePos, 3));
      tmpGeo.setIndex(baseAllIdx); tmpGeo.computeVertexNormals();
      const smoothNorms = tmpGeo.attributes.normal.array;

      const finalPos = [], finalNorm = [], finalUv = [];
      const groupIndices = materials.map(() => []);

      const bayCollections = {};
      bombBayDefs.forEach(bd => {
        bayCollections[bd.id] = { def: bd, leftQuads: [], rightQuads: [], iMin: Infinity, iMax: -Infinity };
      });

      const pushQuad = (matIdx, i, r, zone) => {
        const corners = [[i, r], [i + 1, r], [i + 1, r + 1], [i, r + 1]];
        const vStart = finalPos.length / 3;
        for (const [ci, cr] of corners) {
          const idx = ci * stride + cr;
          finalPos.push(basePos[idx * 3], basePos[idx * 3 + 1], basePos[idx * 3 + 2]);
          finalNorm.push(smoothNorms[idx * 3], smoothNorms[idx * 3 + 1], smoothNorms[idx * 3 + 2]);
          if (zone) {
            const zVal = sections[ci].z;
            const thVal = (cr / radialSegs) * Math.PI * 2;
            const zu = THREE.MathUtils.clamp((zVal - zone.zMin) / (zone.zMax - zone.zMin || 1), 0, 1);
            const zv = THREE.MathUtils.clamp((thVal - zone.tMin) / (zone.tMax - zone.tMin || 1), 0, 1);
            finalUv.push(zu, zv);
          } else {
            finalUv.push(baseUvs[idx * 2], baseUvs[idx * 2 + 1]);
          }
        }
        groupIndices[matIdx].push(vStart, vStart + 3, vStart + 2, vStart, vStart + 2, vStart + 1);
      };

      const rMid = Math.floor(radialSegs * 0.75);

      for (let i = 0; i < sections.length - 1; i++) {
        const zMid = (sections[i].z + sections[i + 1].z) * 0.5;
        for (let r = 0; r < radialSegs; r++) {
          let matchedBay = null;
          for (const bd of bombBayDefs) {
            if (zMid >= bd.zMin && zMid <= bd.zMax && r >= bd.rMin && r < bd.rMax) {
              matchedBay = bd; break;
            }
          }
          if (matchedBay) {
            const bc = bayCollections[matchedBay.id];
            bc.iMin = Math.min(bc.iMin, i);
            bc.iMax = Math.max(bc.iMax, i + 1);
            if (r < rMid) bc.leftQuads.push([i, r]);
            else bc.rightQuads.push([i, r]);
            continue;
          }

          const thMid = ((r + 0.5) / radialSegs) * Math.PI * 2;
          let matchedZone = null;
          for (const zn of zones) {
            if (zMid >= zn.zMin && zMid <= zn.zMax && thMid >= zn.tMin && thMid <= zn.tMax) { matchedZone = zn; break; }
          }
          pushQuad(matchedZone ? matchedZone.matIdx : 0, i, r, matchedZone);
        }
      }

      const fMat = zones.find(zn => sections[0].z >= zn.zMin && sections[0].z <= zn.zMax)?.matIdx || 0;
      const fCenterV = finalPos.length / 3;
      finalPos.push(sections[0].xOff || 0, sections[0].yOff || 0, sections[0].z);
      finalNorm.push(0, 0, -1); finalUv.push(0.08, 0.5);
      for (let r = 0; r <= radialSegs; r++) {
        const idx = r;
        finalPos.push(basePos[idx * 3], basePos[idx * 3 + 1], basePos[idx * 3 + 2]);
        finalNorm.push(0, 0, -1); finalUv.push(0.08, r / radialSegs);
      }
      for (let r = 0; r < radialSegs; r++) groupIndices[fMat].push(fCenterV, fCenterV + 1 + r + 1, fCenterV + 1 + r);

      const last = sections.length - 1, rStart = last * stride;
      const rCenterV = finalPos.length / 3;
      finalPos.push(sections[last].xOff || 0, sections[last].yOff || 0, sections[last].z);
      finalNorm.push(0, 0, 1); finalUv.push(1, 0.5);
      for (let r = 0; r <= radialSegs; r++) {
        const idx = rStart + r;
        finalPos.push(basePos[idx * 3], basePos[idx * 3 + 1], basePos[idx * 3 + 2]);
        finalNorm.push(0, 0, 1); finalUv.push(1, r / radialSegs);
      }
      for (let r = 0; r < radialSegs; r++) groupIndices[0].push(rCenterV, rCenterV + 1 + r, rCenterV + 1 + r + 1);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(finalPos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(finalNorm, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(finalUv, 2));

      const flatIdx = []; let offset = 0;
      groupIndices.forEach((arr, mIdx) => {
        if (arr.length > 0) { geo.addGroup(offset, arr.length, mIdx); flatIdx.push(...arr); offset += arr.length; }
      });
      geo.setIndex(flatIdx);
      const mesh = new THREE.Mesh(geo, materials); mesh.castShadow = true; mesh.receiveShadow = true;

      const bayResults = {};
      const outerDoorMat = materials[0].clone();
      outerDoorMat.side = THREE.FrontSide;

      Object.keys(bayCollections).forEach(bayId => {
        const bc = bayCollections[bayId];
        if (!isFinite(bc.iMin)) return;
        const zStart = sections[bc.iMin].z;
        const zEnd = sections[bc.iMax].z;
        const zMidBay = (zStart + zEnd) * 0.5;
        const iMidSec = Math.floor((bc.iMin + bc.iMax) * 0.5);
        const midSec = sections[iMidSec];

        const ptL = this.evalSectionPoint(midSec, (bc.def.rMin / radialSegs) * Math.PI * 2);
        const ptR = this.evalSectionPoint(midSec, (bc.def.rMax / radialSegs) * Math.PI * 2);

        // 胴体開口縁の実際のZ断面ごとの曲線座標を記録（内壁ロフト用）
        const leftEdgePts = [], rightEdgePts = [];
        for (let ci = bc.iMin; ci <= bc.iMax; ci++) {
          leftEdgePts.push(this.evalSectionPoint(sections[ci], (bc.def.rMin / radialSegs) * Math.PI * 2));
          rightEdgePts.push(this.evalSectionPoint(sections[ci], (bc.def.rMax / radialSegs) * Math.PI * 2));
        }

        const buildDoorPivot = (quadList, side, hingePt) => {
          const pivot = new THREE.Group();
          pivot.position.set(hingePt.x, hingePt.y, zMidBay);
          const dPos = [], dNorm = [], dUv = [], dIdx = [];
          quadList.forEach(([qi, qr]) => {
            const corners = [[qi, qr], [qi + 1, qr], [qi + 1, qr + 1], [qi, qr + 1]];
            const v0 = dPos.length / 3;
            for (const [ci, cr] of corners) {
              const idx = ci * stride + cr;
              dPos.push(
                basePos[idx * 3] - pivot.position.x,
                basePos[idx * 3 + 1] - pivot.position.y,
                basePos[idx * 3 + 2] - pivot.position.z
              );
              dNorm.push(smoothNorms[idx * 3], smoothNorms[idx * 3 + 1], smoothNorms[idx * 3 + 2]);
              dUv.push(baseUvs[idx * 2], baseUvs[idx * 2 + 1]);
            }
            dIdx.push(v0, v0 + 3, v0 + 2, v0, v0 + 2, v0 + 1);
          });
          const dGeo = new THREE.BufferGeometry();
          dGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
          dGeo.setAttribute('normal', new THREE.Float32BufferAttribute(dNorm, 3));
          dGeo.setAttribute('uv', new THREE.Float32BufferAttribute(dUv, 2));
          dGeo.setIndex(dIdx);
          const outMesh = new THREE.Mesh(dGeo, outerDoorMat); outMesh.castShadow = true; outMesh.receiveShadow = true;
          const inMesh = new THREE.Mesh(dGeo, bc.def.innerMat);
          pivot.add(outMesh, inMesh);
          return { mesh: pivot, side };
        };

        bayResults[bayId] = {
          zStart, zEnd, zMidBay,
          edgeL: ptL, edgeR: ptR,
          leftEdgePts, rightEdgePts,
          doors: [
            buildDoorPivot(bc.leftQuads, -1, ptL),
            buildDoorPivot(bc.rightQuads, 1, ptR)
          ]
        };
      });

      return { mesh, sections, bayResults };
    },

    // 胴体開口縁の曲線に完全に沿った爆弾倉内壁＋天井＋前後隔壁を生成（はみ出しゼロ）
    createCurvedBayShell(bayInfo, ceilY, wallMat) {
      const grp = new THREE.Group();
      const lPts = bayInfo.leftEdgePts, rPts = bayInfo.rightEdgePts;
      const n = lPts.length;
      const pos = [], idx = [];

      // 左右の壁（胴体開口縁の2cm内側からceilYまで垂直に立ち上げ）
      const pushStrip = (pts, signX) => {
        const base = pos.length / 3;
        for (let i = 0; i < n; i++) {
          const p = pts[i];
          const ix = p.x - signX * 0.025;
          pos.push(ix, p.y + 0.02, p.z);
          pos.push(ix, ceilY, p.z);
        }
        for (let i = 0; i < n - 1; i++) {
          const a = base + i * 2, b = base + (i + 1) * 2, c = b + 1, d = a + 1;
          idx.push(a, b, c, a, c, d);
        }
      };
      pushStrip(lPts, -1);
      pushStrip(rPts, 1);

      // 天井（左右壁の上端同士を結ぶ）
      const rBase = pos.length / 3;
      for (let i = 0; i < n; i++) {
        pos.push(lPts[i].x + 0.025, ceilY, lPts[i].z);
        pos.push(rPts[i].x - 0.025, ceilY, rPts[i].z);
      }
      for (let i = 0; i < n - 1; i++) {
        const a = rBase + i * 2, b = rBase + (i + 1) * 2, c = b + 1, d = a + 1;
        idx.push(a, b, c, a, c, d);
      }

      // 前後隔壁（各端の曲線下端からceilYまで）
      [0, n - 1].forEach(ei => {
        const b = pos.length / 3;
        const pl = lPts[ei], pr = rPts[ei];
        const ym = Math.max(pl.y, pr.y) + 0.02;
        pos.push(pl.x + 0.025, ym, pl.z, pr.x - 0.025, ym, pr.z, pr.x - 0.025, ceilY, pr.z, pl.x + 0.025, ceilY, pl.z);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      grp.add(new THREE.Mesh(geo, wallMat));
      return grp;
    },

    createGunAssembly(caliber, darkMat, silverMat, hasDrum = false) {
      const grp = new THREE.Group();
      const is20 = caliber === '20mm', is12 = caliber === '12.7mm';
      const recLen = is20 ? 0.42 : is12 ? 0.36 : 0.28, recH = is20 ? 0.11 : is12 ? 0.09 : 0.065;
      grp.add(new THREE.Mesh(new THREE.BoxGeometry(recH * 0.85, recH, recLen), darkMat));
      const shroudLen = is20 ? 0.38 : is12 ? 0.34 : 0.26, shroudR = is20 ? 0.042 : is12 ? 0.032 : 0.022;
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(shroudR, shroudR, shroudLen, 10), darkMat);
      shroud.rotation.x = Math.PI / 2; shroud.position.z = -(recLen * 0.5 + shroudLen * 0.5); grp.add(shroud);
      const barLen = is20 ? 0.65 : is12 ? 0.56 : 0.42, barR = is20 ? 0.022 : is12 ? 0.017 : 0.012;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(barR, barR * 1.15, barLen, 8), darkMat);
      barrel.rotation.x = Math.PI / 2; barrel.position.z = -(recLen * 0.5 + shroudLen + barLen * 0.45); grp.add(barrel);
      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(barR * 1.5, barR * 1.2, 0.08, 8), is20 ? darkMat : silverMat);
      muzzle.rotation.x = Math.PI / 2; muzzle.position.z = -(recLen * 0.5 + shroudLen + barLen * 0.90); grp.add(muzzle);
      if (hasDrum) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.055, 10), darkMat);
        drum.rotation.z = Math.PI / 2; drum.position.set(0, recH * 0.8, 0.02); grp.add(drum);
      } else if (is12) {
        const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.14), darkMat);
        ammoBox.position.set(0.06, -0.02, 0.02); grp.add(ammoBox);
      }
      return grp;
    },

    createCurvedFuselageDecal(keySections, zCenter, halfZ, halfAngle, side, tex) {
      const zSteps = 8, aSteps = 8, positions = [], uvs = [], indices = [];
      const baseTheta = side > 0 ? 0 : Math.PI;
      for (let i = 0; i <= zSteps; i++) {
        const u = i / zSteps, z = zCenter + (u - 0.5) * 2 * halfZ, sec = this.sampleSectionAtZ(keySections, z);
        for (let j = 0; j <= aSteps; j++) {
          const v = j / aSteps, theta = baseTheta + (v - 0.5) * 2 * halfAngle;
          const pt = this.evalSectionPoint(sec, theta);
          const nx = pt.x - (sec.xOff || 0), ny = pt.y - (sec.yOff || 0), len = Math.hypot(nx, ny) || 1;
          positions.push(pt.x + (nx / len) * 0.020, pt.y + (ny / len) * 0.020, pt.z);
          uvs.push(side > 0 ? (1 - u) : u, side > 0 ? v : (1 - v));
        }
      }
      const stride = aSteps + 1;
      for (let i = 0; i < zSteps; i++) {
        for (let j = 0; j < aSteps; j++) {
          const a = i * stride + j, b = (i + 1) * stride + j, c = (i + 1) * stride + j + 1, d = i * stride + j + 1;
          indices.push(a, d, c, a, c, b);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices); geo.computeVertexNormals();
      return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: tex, transparent: true, alphaTest: 0.1, roughness: 0.5, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2
      }));
    },

    evalWingPlanform(opts, u) {
      const { halfSpan, rootChord, tipChord, sweepBack, dihedralDeg, thicknessRoot, thicknessTip, shapeType, flushTip } = opts;
      const rootX = opts.rootX || 0;
      const xBase = rootX + u * (halfSpan - rootX);
      let yBase;
      if (shapeType === 'gull') {
        const uElbow = 0.28, yElbow = -uElbow * halfSpan * Math.sin(THREE.MathUtils.degToRad(13.5));
        yBase = u <= uElbow ? -xBase * Math.sin(THREE.MathUtils.degToRad(13.5)) : yElbow + (u - uElbow) * halfSpan * Math.sin(THREE.MathUtils.degToRad(7.5));
      } else {
        yBase = Math.sin(THREE.MathUtils.degToRad(dihedralDeg)) * (xBase - rootX);
      }

      const fillet = u < 0.14 ? Math.pow(1 - u / 0.14, 2) * (rootChord * 0.18) : 0;
      let chord, leZ;
      if (shapeType === 'ellipse') {
        const factor = Math.sqrt(Math.max(0.005, 1 - u * u * 0.985));
        chord = rootChord * factor + fillet * 0.55; leZ = -chord * 0.34 + u * sweepBack * 0.38 - fillet * 0.25;
      } else if (shapeType === 'rounded') {
        const tipRound = u > 0.84 ? Math.sqrt(Math.max(0.005, 1 - Math.pow((u - 0.84) / 0.16, 2))) : 1.0;
        chord = THREE.MathUtils.lerp(rootChord, tipChord, u) * (0.28 + 0.72 * tipRound) + fillet * 0.75;
        leZ = -rootChord * 0.35 + u * sweepBack - fillet * 0.32;
      } else if (shapeType === 'laminar') {
        const strake = u < 0.18 ? Math.pow(1 - u / 0.18, 1.5) * 0.92 : 0;
        const tipSmooth = u > 0.93 ? Math.sqrt(Math.max(0.01, 1 - Math.pow((u - 0.93) / 0.07, 2))) : 1.0;
        chord = (THREE.MathUtils.lerp(rootChord, tipChord, u) + strake) * (0.55 + 0.45 * tipSmooth);
        leZ = -rootChord * 0.35 - strake * 0.75 + u * sweepBack;
      } else if (shapeType === 'dc4e') {
        const tipRound = u > 0.88 ? Math.sqrt(Math.max(0.01, 1 - Math.pow((u - 0.88) / 0.12, 2))) : 1.0;
        chord = (THREE.MathUtils.lerp(rootChord, tipChord, u) + fillet * 0.85) * (0.42 + 0.58 * tipRound);
        leZ = -rootChord * 0.36 + u * sweepBack - fillet * 0.35;
      } else if (shapeType === 'b29') {
        const tipRound = u > 0.94 ? Math.sqrt(Math.max(0.01, 1 - Math.pow((u - 0.94) / 0.06, 2))) : 1.0;
        chord = (THREE.MathUtils.lerp(rootChord, tipChord, u) + fillet * 0.45) * (0.55 + 0.45 * tipRound);
        leZ = -rootChord * 0.32 + u * sweepBack - fillet * 0.20;
      } else if (flushTip) {
        chord = THREE.MathUtils.lerp(rootChord, tipChord, u) + fillet * 0.40;
        leZ = -rootChord * 0.35 + u * sweepBack - fillet * 0.16;
      } else {
        const tipSmooth = u > 0.92 ? Math.sqrt(Math.max(0.01, 1 - Math.pow((u - 0.92) / 0.08, 2))) : 1.0;
        chord = (THREE.MathUtils.lerp(rootChord, tipChord, u) + fillet * 0.62) * (0.52 + 0.48 * tipSmooth);
        leZ = -rootChord * 0.35 + u * sweepBack - fillet * 0.24;
      }
      const tipThickFade = (!flushTip && u > 0.92) ? Math.sqrt(Math.max(0.02, 1 - Math.pow((u - 0.92) / 0.08, 2))) : 1.0;
      const thick = THREE.MathUtils.lerp(thicknessRoot, thicknessTip, u) * tipThickFade;
      return { xBase, yBase, chord, leZ, teZ: leZ + chord, thick };
    },

    evalWingSurfaceY(p, v, isUpper) {
      const yt = 5 * p.thick * p.chord * (0.2969 * Math.sqrt(v) - 0.1260 * v - 0.3516 * v * v + 0.2843 * v * v * v - 0.1015 * Math.pow(v, 4));
      const camber = 0.028 * p.chord * (4 * v * (1 - v));
      return p.yBase + (isUpper ? (yt + camber) : (-yt * 0.62 + camber));
    },

    createCustomWing(opts) {
      const spanSegs = 28, chordSegs = 16, ptsPerProfile = chordSegs * 2, positions = [], uvs = [], side = opts.side;
      const topIndices = [], botIndices = [];
      for (let i = 0; i <= spanSegs; i++) {
        const u = i / spanSegs, p = this.evalWingPlanform(opts, u), x = side * p.xBase;
        for (let j = 0; j < ptsPerProfile; j++) {
          const isUpper = j <= chordSegs, v = isUpper ? (1 - j / chordSegs) : ((j - chordSegs) / chordSegs);
          positions.push(x, this.evalWingSurfaceY(p, v, isUpper), p.leZ + v * p.chord); uvs.push(u, v);
        }
      }
      for (let i = 0; i < spanSegs; i++) {
        for (let j = 0; j < ptsPerProfile; j++) {
          const nextJ = (j + 1) % ptsPerProfile;
          const a = i * ptsPerProfile + j, b = (i + 1) * ptsPerProfile + j, c = (i + 1) * ptsPerProfile + nextJ, d = i * ptsPerProfile + nextJ;
          const targetArr = (opts.matBot && j >= chordSegs) ? botIndices : topIndices;
          if (side > 0) targetArr.push(a, b, c, a, c, d); else targetArr.push(a, c, b, a, d, c);
        }
      }
      const tipCenterIdx = positions.length / 3, tipStart = spanSegs * ptsPerProfile;
      let cx = 0, cy = 0, cz = 0;
      for (let j = 0; j < ptsPerProfile; j++) { cx += positions[(tipStart+j)*3]; cy += positions[(tipStart+j)*3+1]; cz += positions[(tipStart+j)*3+2]; }
      positions.push(cx / ptsPerProfile + side * (opts.flushTip ? 0.0 : 0.04), cy / ptsPerProfile, cz / ptsPerProfile); uvs.push(1, 0.5);
      for (let j = 0; j < ptsPerProfile; j++) {
        const nextJ = (j + 1) % ptsPerProfile;
        if (side > 0) topIndices.push(tipStart + j, tipCenterIdx, tipStart + nextJ); else topIndices.push(tipStart + j, tipStart + nextJ, tipCenterIdx);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      if (opts.matBot) {
        geo.addGroup(0, topIndices.length, 0);
        geo.addGroup(topIndices.length, botIndices.length, 1);
        geo.setIndex([...topIndices, ...botIndices]);
      } else {
        geo.setIndex(topIndices);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, opts.matBot ? [opts.mat, opts.matBot] : opts.mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      return mesh;
    },

    createCurvedWingDecal(wingOpts, wingAnchorX, wingAnchorY, wingAnchorZ, uCenter, vCenter, worldHalfSize, side, tex) {
      const steps = 8, positions = [], uvs = [], indices = [];
      const effSpan = wingOpts.halfSpan - (wingOpts.rootX || 0);
      const pMid = this.evalWingPlanform(wingOpts, uCenter), uSpan = worldHalfSize / effSpan, vSpan = worldHalfSize / pMid.chord;
      for (let i = 0; i <= steps; i++) {
        const fu = i / steps, u = THREE.MathUtils.clamp(uCenter + (fu - 0.5) * 2 * uSpan, 0.05, 0.94), p = this.evalWingPlanform(wingOpts, u), x = wingAnchorX + side * p.xBase;
        for (let j = 0; j <= steps; j++) {
          const fv = j / steps, v = THREE.MathUtils.clamp(vCenter + (fv - 0.5) * 2 * vSpan, 0.04, 0.92);
          positions.push(x, wingAnchorY + this.evalWingSurfaceY(p, v, true) + 0.020, wingAnchorZ + p.leZ + v * p.chord);
          uvs.push(side > 0 ? fu : (1 - fu), 1 - fv);
        }
      }
      const stride = steps + 1;
      for (let i = 0; i < steps; i++) {
        for (let j = 0; j < steps; j++) {
          const a = i * stride + j, b = (i + 1) * stride + j, c = (i + 1) * stride + j + 1, d = i * stride + j + 1;
          if (side > 0) indices.push(a, d, c, a, c, b); else indices.push(a, b, c, a, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices); geo.computeVertexNormals();
      return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: tex, transparent: true, alphaTest: 0.1, roughness: 0.5, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2
      }));
    },

    createMatchedControlSurface(wingOpts, wingAnchorY, wingAnchorZ, uStart, uEnd, hingeV, side, mat, matBot = null) {
      const spanSegs = 6, chordSegs = 6, ptsPerProfile = chordSegs * 2, positions = [], uvs = [];
      const topIdx = [], botIdx = [];
      const pStart = this.evalWingPlanform(wingOpts, uStart), pEnd = this.evalWingPlanform(wingOpts, uEnd);
      const h1 = new THREE.Vector3(side * pStart.xBase, wingAnchorY + pStart.yBase, wingAnchorZ + pStart.leZ + hingeV * pStart.chord);
      const h2 = new THREE.Vector3(side * pEnd.xBase, wingAnchorY + pEnd.yBase, wingAnchorZ + pEnd.leZ + hingeV * pEnd.chord);
      const mid = h1.clone().add(h2).multiplyScalar(0.5), hingeAxis = h2.clone().sub(h1).normalize().multiplyScalar(side);
      const pivot = new THREE.Group(); pivot.position.copy(mid);
      pivot.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), hingeAxis);
      const invPivotQ = pivot.quaternion.clone().invert();
      for (let i = 0; i <= spanSegs; i++) {
        const u = THREE.MathUtils.lerp(uStart, uEnd, i / spanSegs), p = this.evalWingPlanform(wingOpts, u);
        for (let j = 0; j < ptsPerProfile; j++) {
          const isUpper = j <= chordSegs, frac = isUpper ? (1 - j / chordSegs) : ((j - chordSegs) / chordSegs), v = THREE.MathUtils.lerp(hingeV, 1.0, frac);
          const localPt = new THREE.Vector3(side * p.xBase, wingAnchorY + this.evalWingSurfaceY(p, v, isUpper) * 1.03, wingAnchorZ + p.leZ + v * p.chord).sub(mid).applyQuaternion(invPivotQ);
          positions.push(localPt.x, localPt.y, localPt.z);
          uvs.push(i / spanSegs, v);
        }
      }
      for (let i = 0; i < spanSegs; i++) {
        for (let j = 0; j < ptsPerProfile; j++) {
          const nextJ = (j + 1) % ptsPerProfile;
          const a = i * ptsPerProfile + j, b = (i + 1) * ptsPerProfile + j, c = (i + 1) * ptsPerProfile + nextJ, d = i * ptsPerProfile + nextJ;
          const arr = (matBot && j >= chordSegs) ? botIdx : topIdx;
          if (side > 0) arr.push(a, b, c, a, c, d); else arr.push(a, c, b, a, d, c);
        }
      }
      [0, spanSegs].forEach(endIdx => {
        const start = endIdx * ptsPerProfile, cIdx = positions.length / 3;
        let cx = 0, cy = 0, cz = 0;
        for (let j = 0; j < ptsPerProfile; j++) { cx += positions[(start+j)*3]; cy += positions[(start+j)*3+1]; cz += positions[(start+j)*3+2]; }
        positions.push(cx / ptsPerProfile, cy / ptsPerProfile, cz / ptsPerProfile); uvs.push(endIdx / spanSegs, 0.5);
        const outwardFlip = (endIdx === 0) === (side > 0);
        for (let j = 0; j < ptsPerProfile; j++) {
          const nextJ = (j + 1) % ptsPerProfile;
          if (outwardFlip) topIdx.push(start + j, start + nextJ, cIdx);
          else topIdx.push(start + j, cIdx, start + nextJ);
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      if (matBot) {
        geo.addGroup(0, topIdx.length, 0);
        geo.addGroup(topIdx.length, botIdx.length, 1);
        geo.setIndex([...topIdx, ...botIdx]);
      } else {
        geo.setIndex(topIdx);
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, matBot ? [mat, matBot] : mat); mesh.castShadow = true; pivot.add(mesh);
      return pivot;
    },

    evalVTail(specId, u) {
      const isSpit = specId === 'spitfire9', isB29 = specId === 'b29', isG5N = specId === 'g5n2', isStuka = specId === 'ju87b2';
      const baseH = isG5N ? -0.95 : -0.25;
      const topH  = isB29 ? 5.45 : isG5N ? 3.25 : isStuka ? 1.85 : 1.40;
      const y = THREE.MathUtils.lerp(baseH, topH, u);
      let chord, leZ;
      if (isSpit) {
        const factor = Math.sqrt(Math.max(0.04, 1 - Math.pow(Math.max(0, u - 0.15) / 0.85, 2)));
        chord = 1.15 * factor; leZ = -0.58 + u * 0.42;
      } else if (isB29) {
        const fillet = u < 0.36 ? Math.pow(1 - u / 0.36, 1.55) * 4.8 : 0;
        const tipRound = u > 0.85 ? Math.sqrt(Math.max(0.03, 1 - Math.pow((u - 0.85) / 0.15, 2))) : 1.0;
        chord = (THREE.MathUtils.lerp(3.55, 1.65, u) + fillet) * (0.45 + 0.55 * tipRound);
        leZ = -1.60 - fillet * 0.94 + u * 1.45;
      } else if (isG5N) {
        const symFactor = Math.sqrt(Math.max(0.08, 1 - Math.pow((u - 0.45) / 0.58, 2)));
        chord = 3.10 * symFactor; leZ = -chord * 0.48;
      } else if (isStuka) {
        chord = THREE.MathUtils.lerp(1.38, 0.92, u); leZ = -0.65 + u * 0.25;
      } else {
        const tipRound = u > 0.85 ? Math.sqrt(Math.max(0.03, 1 - Math.pow((u - 0.85) / 0.15, 2))) : 1.0;
        chord = THREE.MathUtils.lerp(1.18, 0.56, u) * (0.45 + 0.55 * tipRound); leZ = -0.55 + u * 0.52;
      }
      const thick = THREE.MathUtils.lerp(0.11, 0.05, u) * (u > 0.9 ? 0.5 : 1);
      return { y, chord, leZ, thick };
    },

    createVerticalTail(specId, finMat, rudderMat = null) {
      const grp = new THREE.Group(), heightSteps = 18, chordSegs = 12, ptsPerRing = chordSegs * 2, positions = [], uvs = [], indices = [];
      for (let i = 0; i <= heightSteps; i++) {
        const u = i / heightSteps, vt = this.evalVTail(specId, u);
        for (let j = 0; j < ptsPerRing; j++) {
          const isRight = j <= chordSegs, v = isRight ? (1 - j / chordSegs) : ((j - chordSegs) / chordSegs);
          const xt = 5 * vt.thick * vt.chord * (0.2969 * Math.sqrt(v) - 0.1260 * v - 0.3516 * v * v + 0.2843 * v * v * v - 0.1015 * Math.pow(v, 4));
          positions.push(isRight ? xt : -xt, vt.y, vt.leZ + v * vt.chord); uvs.push(u, v);
        }
      }
      for (let i = 0; i < heightSteps; i++) {
        for (let j = 0; j < ptsPerRing; j++) {
          const nextJ = (j + 1) % ptsPerRing;
          const a = i * ptsPerRing + j, b = (i + 1) * ptsPerRing + j, c = (i + 1) * ptsPerRing + nextJ, d = i * ptsPerRing + nextJ;
          indices.push(a, d, c, a, c, b);
        }
      }
      const botCenter = positions.length / 3, botVT = this.evalVTail(specId, 0);
      positions.push(0, botVT.y - 0.03, botVT.leZ + botVT.chord * 0.5); uvs.push(0, 0.5);
      for (let j = 0; j < ptsPerRing; j++) { const nextJ = (j + 1) % ptsPerRing; indices.push(j, botCenter, nextJ); }

      const topStart = heightSteps * ptsPerRing, topCenter = positions.length / 3, topVT = this.evalVTail(specId, 1.0);
      positions.push(0, topVT.y + 0.04, topVT.leZ + topVT.chord * 0.5); uvs.push(1, 0.5);
      for (let j = 0; j < ptsPerRing; j++) { const nextJ = (j + 1) % ptsPerRing; indices.push(topStart + j, topStart + nextJ, topCenter); }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices); geo.computeVertexNormals();
      const fin = new THREE.Mesh(geo, finMat); fin.castShadow = true; grp.add(fin);

      const rSteps = 10, rChordSegs = 6, rPts = rChordSegs * 2, rPos = [], rUvs = [], rIdx = [];
      const uMin = 0.10, uMax = 0.90, hingeV = 0.68, vtBot = this.evalVTail(specId, uMin), vtTop = this.evalVTail(specId, uMax);
      const hBot = new THREE.Vector3(0, vtBot.y, vtBot.leZ + hingeV * vtBot.chord), hTop = new THREE.Vector3(0, vtTop.y, vtTop.leZ + hingeV * vtTop.chord);
      const hMid = hBot.clone().add(hTop).multiplyScalar(0.5);
      const rudderPivot = new THREE.Group(); rudderPivot.position.copy(hMid);
      rudderPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hTop.clone().sub(hBot).normalize());
      const invRQ = rudderPivot.quaternion.clone().invert();

      for (let i = 0; i <= rSteps; i++) {
        const u = THREE.MathUtils.lerp(uMin, uMax, i / rSteps), vt = this.evalVTail(specId, u);
        for (let j = 0; j < rPts; j++) {
          const isRight = j <= rChordSegs, frac = isRight ? (1 - j / rChordSegs) : ((j - rChordSegs) / rChordSegs), v = THREE.MathUtils.lerp(hingeV, 1.0, frac);
          const xt = 5 * vt.thick * vt.chord * 1.04 * (0.2969 * Math.sqrt(v) - 0.1260 * v - 0.3516 * v * v + 0.2843 * v * v * v - 0.1015 * Math.pow(v, 4));
          const pt = new THREE.Vector3(isRight ? xt : -xt, vt.y, vt.leZ + v * vt.chord).sub(hMid).applyQuaternion(invRQ);
          rPos.push(pt.x, pt.y, pt.z); rUvs.push(u, v);
        }
      }
      for (let i = 0; i < rSteps; i++) {
        for (let j = 0; j < rPts; j++) {
          const nextJ = (j + 1) % rPts;
          const a = i * rPts + j, b = (i + 1) * rPts + j, c = (i + 1) * rPts + nextJ, d = i * rPts + nextJ;
          rIdx.push(a, d, c, a, c, b);
        }
      }
      [0, rSteps].forEach(endIdx => {
        const start = endIdx * rPts, cIdx = rPos.length / 3;
        let cx = 0, cy = 0, cz = 0;
        for (let j = 0; j < rPts; j++) { cx += rPos[(start+j)*3]; cy += rPos[(start+j)*3+1]; cz += rPos[(start+j)*3+2]; }
        rPos.push(cx / rPts, cy / rPts, cz / rPts); rUvs.push(endIdx / rSteps, 0.8);
        for (let j = 0; j < rPts; j++) { const nextJ = (j + 1) % rPts; if (endIdx === rSteps) rIdx.push(start + j, start + nextJ, cIdx); else rIdx.push(start + j, cIdx, start + nextJ); }
      });
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUvs, 2));
      rGeo.setIndex(rIdx); rGeo.computeVertexNormals();
      rudderPivot.add(new THREE.Mesh(rGeo, rudderMat || finMat)); grp.add(rudderPivot);
      return { finGroup: grp, rudderPivot };
    },

    createPropBlade(bladeMat, tipMat, bladeScale = 1.0) {
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0.12 * bladeScale);
      bladeShape.quadraticCurveTo(0.095 * bladeScale, 0.48 * bladeScale, 0.082 * bladeScale, 0.96 * bladeScale);
      bladeShape.quadraticCurveTo(0.065 * bladeScale, 1.38 * bladeScale, 0.0, 1.44 * bladeScale);
      bladeShape.quadraticCurveTo(-0.065 * bladeScale, 1.38 * bladeScale, -0.075 * bladeScale, 0.96 * bladeScale);
      bladeShape.quadraticCurveTo(-0.085 * bladeScale, 0.48 * bladeScale, 0, 0.12 * bladeScale);
      const geo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.024 * bladeScale, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, curveSegments: 10 });
      geo.translate(0, 0, -0.012 * bladeScale);
      const blade = new THREE.Mesh(geo, bladeMat); blade.rotation.y = 0.42;
      const tipGeo = new THREE.SphereGeometry(0.062 * bladeScale, 8, 8); tipGeo.scale(1.0, 1.4, 0.35);
      const tip = new THREE.Mesh(tipGeo, tipMat); tip.position.set(0, 1.36 * bladeScale, 0); tip.rotation.y = 0.42;
      const wrap = new THREE.Group(); wrap.add(blade, tip);
      return wrap;
    },

    createPropellerAssembly({ spinR, spinnerLen, bladeCount, bladeScale, spinMat, hubMat, darkMat, isRadial = false, hasCannonHole = false }) {
      const propGroup = new THREE.Group();
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x171b22, metalness: 0.55, roughness: 0.32 });
      const tipMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });

      if (isRadial) {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(spinR, spinR * 1.05, 0.24 * bladeScale, 18), hubMat);
        barrel.rotation.x = Math.PI / 2; propGroup.add(barrel);

        const spinPts = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          spinPts.push(new THREE.Vector2(Math.max(0.002, spinR * Math.pow(1 - t, 0.58)), t * spinnerLen));
        }
        const spinGeo = new THREE.LatheGeometry(spinPts, 24); spinGeo.rotateX(-Math.PI / 2);
        const cap = new THREE.Mesh(spinGeo, spinMat); cap.position.z = -0.10 * bladeScale;
        propGroup.add(cap);

        for (let b = 0; b < bladeCount; b++) {
          const bw = new THREE.Group(); bw.rotation.z = (b / bladeCount) * Math.PI * 2;
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * bladeScale, 0.068 * bladeScale, 0.16 * bladeScale, 10), hubMat);
          cuff.position.y = spinR * 0.85;
          bw.add(cuff, this.createPropBlade(bladeMat, tipMat, bladeScale));
          propGroup.add(bw);
        }
      } else {
        const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(spinR * 0.99, spinR * 0.99, 0.025, 24), darkMat);
        backPlate.rotation.x = Math.PI / 2; backPlate.position.z = 0.01;
        propGroup.add(backPlate);

        const spinPts = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          spinPts.push(new THREE.Vector2(Math.max(0.002, spinR * Math.pow(1 - t, 0.60)), t * spinnerLen));
        }
        const spinGeo = new THREE.LatheGeometry(spinPts, 24); spinGeo.rotateX(-Math.PI / 2);
        propGroup.add(new THREE.Mesh(spinGeo, spinMat));

        if (hasCannonHole) {
          const cannonHole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.10, 10), darkMat);
          cannonHole.rotation.x = Math.PI / 2; cannonHole.position.z = -(spinnerLen - 0.02);
          propGroup.add(cannonHole);
        }

        for (let b = 0; b < bladeCount; b++) {
          const bw = new THREE.Group(); bw.rotation.z = (b / bladeCount) * Math.PI * 2;
          bw.position.z = -spinnerLen * 0.28;
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * bladeScale, 0.062 * bladeScale, spinR * 0.72, 10), darkMat);
          cuff.position.y = spinR * 0.62;
          bw.add(cuff, this.createPropBlade(bladeMat, tipMat, bladeScale));
          propGroup.add(bw);
        }
      }

      const disc = new THREE.Mesh(
        new THREE.RingGeometry(0.24 * bladeScale, 1.46 * bladeScale, 32),
        new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })
      );
      disc.position.z = isRadial ? 0 : -spinnerLen * 0.28;
      disc.renderOrder = 10;
      propGroup.add(disc);
      return propGroup;
    },

    createLoftedCanopy(zFront, zRear, halfW, height, glassMat) {
      const len = zRear - zFront;
      return this.createSmoothLoft([
        { z: zFront,              rx: halfW * 0.32, ryTop: height * 0.28, ryBot: 0.14, yOff: 0.0 },
        { z: zFront + len * 0.22, rx: halfW * 0.88, ryTop: height * 0.92, ryBot: 0.16, yOff: 0.0 },
        { z: zFront + len * 0.50, rx: halfW,        ryTop: height,        ryBot: 0.18, yOff: 0.0 },
        { z: zFront + len * 0.82, rx: halfW * 0.72, ryTop: height * 0.76, ryBot: 0.16, yOff: 0.0 },
        { z: zRear,               rx: halfW * 0.10, ryTop: height * 0.14, ryBot: 0.12, yOff: 0.0 }
      ], glassMat, 18, 20, true).mesh;
    },

    addNavLights(root, wingParams, yOff, zOff) {
      const tip = this.evalWingPlanform(wingParams, 0.97);
      const lCol = [new THREE.MeshBasicMaterial({ color: 0xff2222 }), new THREE.MeshBasicMaterial({ color: 0x22ff66 })];
      [-1, 1].forEach((s, idx) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), lCol[idx]);
        bulb.position.set(s * tip.xBase, yOff + tip.yBase, zOff + tip.leZ + tip.chord * 0.25);
        root.add(bulb);
      });
    },

    addGearBayMolds(root, wingParams, yOff, zOff, uWheel, mat) {
      [-1, 1].forEach(s => {
        const wp = this.evalWingPlanform(wingParams, uWheel);
        const well = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 14), mat);
        well.position.set(s * wp.xBase, yOff + wp.yBase - 0.08, zOff + wp.leZ + wp.chord * 0.38);
        root.add(well);
      });
    },

    makeBaseMaterials(spec, liv) {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c2128, metalness: 0.65, roughness: 0.42 });
      const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x3f2d22, metalness: 0.72, roughness: 0.45 });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.8, roughness: 0.3 });
      const cowlMat = new THREE.MeshStandardMaterial({ color: liv.cowl, metalness: liv.metal ? 0.75 : 0.42, roughness: liv.metal ? 0.28 : 0.44 });
      const spinMat = spec.id === 'bf109g6'
        ? new THREE.MeshStandardMaterial({ map: TextureFactory.getSpinnerSpiral(), roughness: 0.32, metalness: 0.35 })
        : new THREE.MeshStandardMaterial({ color: liv.spinner, roughness: 0.28, metalness: 0.62 });
      const bombMat = new THREE.MeshStandardMaterial({ color: 0x2c3529, metalness: 0.4, roughness: 0.55 });

      const partTopMat = new THREE.MeshStandardMaterial({
        map: TextureFactory.getPanelColorTexture(liv.top, liv.metal),
        metalness: liv.metal ? 0.78 : 0.25, roughness: liv.metal ? 0.26 : 0.56
      });
      const partBotMat = new THREE.MeshStandardMaterial({
        map: TextureFactory.getPanelColorTexture(liv.bottom, liv.metal),
        metalness: liv.metal ? 0.76 : 0.20, roughness: liv.metal ? 0.28 : 0.58
      });
      const vTailMat = new THREE.MeshStandardMaterial({
        map: TextureFactory.getVerticalTailTexture(spec, liv),
        metalness: liv.metal ? 0.78 : 0.25, roughness: liv.metal ? 0.26 : 0.56
      });
      const wingBotMat = new THREE.MeshStandardMaterial({
        map: TextureFactory.getWingBottomTexture(liv),
        metalness: liv.metal ? 0.76 : 0.20, roughness: liv.metal ? 0.28 : 0.58
      });
      const makeGlassMat = (style) => new THREE.MeshStandardMaterial({
        map: TextureFactory.getFramedGlassTexture(style, liv.metal ? '#64748b' : liv.top),
        color: 0xd0efff, emissive: 0x10385c, emissiveIntensity: 0.38, metalness: 0.15, roughness: 0.14
      });

      return { darkMat, exhaustMat, silverMat, cowlMat, spinMat, bombMat, partTopMat, partBotMat, vTailMat, wingBotMat, makeGlassMat };
    }
  };

  // 分割された戦闘機・爆撃機ビルダーへのディスパッチャ
  const AircraftBuilder = {
    build(spec, livery) {
      const liv = livery || spec.liveries[0];
      if (spec.category === 'BOMBER' && global.SkyBomberModels) {
        return global.SkyBomberModels.build(spec, liv);
      }
      if (global.SkyFighterModels) {
        return global.SkyFighterModels.build(spec, liv);
      }
      throw new Error('Aircraft builder modules not loaded.');
    }
  };

  // --------------------------------------------------------------------------
  // 4. TREELESS ISLANDS & HYPER-DETAILED REAL-SCALE CARRIERS (266m / 260m)
  // --------------------------------------------------------------------------
  const ISLAND_SPECS = [
    { id: 'center_isl',  x: 0,     z: 0,     r: 440, h: 165, peaks: [{ dx: 90, dz: -60, r: 210, h: 215 }, { dx: -110, dz: 95, r: 185, h: 175 }] },
    { id: 'canyon_nw',   x: -1350, z: -550,  r: 380, h: 140, peaks: [{ dx: -110, dz: -80, r: 160, h: 285 }, { dx: 120, dz: 90, r: 150, h: 260 }] },
    { id: 'ridge_se',    x: 1350,  z: 520,   r: 390, h: 160, peaks: [{ dx: 40, dz: -30, r: 190, h: 265 }] },
    { id: 'twin_sw',     x: -850,  z: 1250,  r: 330, h: 110, peaks: [{ dx: -100, dz: 0, r: 140, h: 240 }, { dx: 110, dz: 20, r: 135, h: 220 }] },
    { id: 'volcano_ne',  x: 920,   z: -1320, r: 340, h: 130, peaks: [{ dx: 0, dz: 0, r: 175, h: 295 }] }
  ];

  function getTerrainHeight(x, z) {
    let maxH = 0;
    for (const isl of ISLAND_SPECS) {
      const dx = x - isl.x, dz = z - isl.z, dist = Math.hypot(dx, dz);
      if (dist < isl.r * 1.12 && 11 > maxH) maxH = 11;
      const rGreen = isl.r * 0.85;
      if (dist < rGreen) {
        const hGreen = isl.h * (1 - dist / rGreen);
        if (hGreen > maxH) maxH = hGreen;
      }
      if (isl.peaks) {
        for (const pk of isl.peaks) {
          const pDist = Math.hypot(x - (isl.x + pk.dx), z - (isl.z + pk.dz));
          if (pDist < pk.r) {
            const hPeak = pk.h * (1 - pDist / pk.r);
            if (hPeak > maxH) maxH = hPeak;
          }
        }
      }
    }
    return maxH;
  }

  const WorldBuilder = {
    animatedNodes: [],

    buildBattleCarrier(style, posX, posZ, rotY) {
      const isJP = style === 'jp';
      const carrier = new THREE.Group(); carrier.position.set(posX, 0, posZ); carrier.rotation.y = rotY;
      const hullMat = new THREE.MeshStandardMaterial({ color: isJP ? 0x4b535c : 0x45505e, roughness: 0.72, metalness: 0.22 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.8 });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 });
      const winMat  = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c3554, metalness: 0.2, roughness: 0.2 });
      const deckMat = new THREE.MeshStandardMaterial({ map: TextureFactory.getCarrierDeckTexture(style), roughness: 0.82 });

      const halfL = isJP ? 130 : 133;
      const hullSections = [
        { z: -halfL,       rx: 0.5,  ryTop: 9.5,  ryBot: 2.0, yOff: 4.5, p: 2.0 },
        { z: -halfL * 0.82,rx: 8.8,  ryTop: 11.2, ryBot: 2.0, yOff: 5.5, p: 2.2 },
        { z: -halfL * 0.50,rx: 14.8, ryTop: 12.0, ryBot: 2.0, yOff: 6.2, p: 2.6 },
        { z: 0,            rx: 16.2, ryTop: 12.0, ryBot: 2.0, yOff: 6.2, p: 2.8 },
        { z: halfL * 0.58, rx: 14.5, ryTop: 12.0, ryBot: 2.0, yOff: 6.2, p: 2.6 },
        { z: halfL * 0.88, rx: 8.0,  ryTop: 10.6, ryBot: 2.0, yOff: 5.5, p: 2.2 },
        { z: halfL,        rx: 2.2,  ryTop: 8.5,  ryBot: 2.0, yOff: 4.5, p: 2.0 }
      ];
      carrier.add(AircraftGeo.createSmoothLoft(hullSections, hullMat, 28, 24, true).mesh);

      const hangarBox = new THREE.Mesh(new THREE.BoxGeometry(isJP ? 27 : 31, 6.5, isJP ? 185 : 195), hullMat);
      hangarBox.position.set(0, 15.2, 4);
      carrier.add(hangarBox);
      [-65, -20, 25, 70].forEach(sz => {
        [-1, 1].forEach(side => {
          const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.8, 16), darkMat);
          shutter.position.set(side * (isJP ? 13.6 : 15.6), 15.0, sz);
          carrier.add(shutter);
        });
      });

      const deckW = isJP ? 31 : 36, deckLen = isJP ? 260 : 266;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 2.2, deckLen), deckMat);
      deck.position.set(0, 19.2, 0); deck.receiveShadow = true; deck.castShadow = true; carrier.add(deck);

      const catwalk = new THREE.Mesh(new THREE.BoxGeometry(deckW + 2.4, 0.8, deckLen - 8), darkMat);
      catwalk.position.set(0, 17.8, 0); carrier.add(catwalk);

      [-122, -110, -98, 98, 110, 122].forEach(tz => {
        [-deckW * 0.34, 0, deckW * 0.34].forEach(tx => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 11, 6), darkMat);
          strut.position.set(tx, 13.5, tz);
          strut.rotation.z = tx > 0 ? -0.22 : (tx < 0 ? 0.22 : 0);
          carrier.add(strut);
        });
      });

      const aaLocalPoints = [];
      const heavyAaLocalPoints = [];

      [-105, -72, -38, 12, 52, 92].forEach((az) => {
        [-1, 1].forEach(side => {
          const sx = side * (deckW * 0.54);
          const sponson = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.2, 2.8, 10), hullMat);
          sponson.position.set(sx, 16.8, az);
          const shield = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 1.4, 8), darkMat);
          shield.position.set(sx, 18.6, az);
          [-0.6, -0.2, 0.2, 0.6].forEach(bz => {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.6, 6), darkMat);
            bar.rotation.z = side * -0.78;
            bar.position.set(sx + side * 1.1, 19.8, az + bz);
            carrier.add(bar);
          });
          carrier.add(sponson, shield);
          aaLocalPoints.push(new THREE.Vector3(sx, 21.0, az));
        });
      });

      [-55, 65].forEach(bz => {
        const boat = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), silverMat);
        boat.scale.set(0.65, 0.55, 2.2); boat.position.set(-(deckW * 0.52), 14.5, bz);
        carrier.add(boat);
      });

      if (isJP) {
        const island = new THREE.Mesh(new THREE.BoxGeometry(6.8, 14, 24), hullMat); island.position.set(deckW * 0.42, 26.5, -26);
        const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.0, 14), hullMat); bridgeTop.position.set(deckW * 0.42, 35.0, -28);
        const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.3, 11), winMat); bridgeWin.position.set(deckW * 0.42, 35.4, -28);
        const director = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), hullMat); director.position.set(deckW * 0.42, 38.2, -28);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 19, 6), darkMat); mast.position.set(deckW * 0.42, 43, -18);
        const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 9.5, 6), darkMat); yard.rotation.z = Math.PI / 2; yard.position.set(deckW * 0.42, 46, -18);
        const radar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.6), silverMat); radar.position.set(deckW * 0.42, 51, -18);
        carrier.add(island, bridgeTop, bridgeWin, director, mast, yard, radar);
        this.animatedNodes.push({ obj: radar, type: 'spin', speed: 1.5 });

        [6, 16].forEach(fz => {
          const fCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(deckW * 0.44, 16.5, fz), new THREE.Vector3(deckW * 0.66, 16.0, fz), new THREE.Vector3(deckW * 0.74, 12.5, fz)]);
          carrier.add(new THREE.Mesh(new THREE.TubeGeometry(fCurve, 10, 2.3, 12, false), darkMat));
        });

        [-60, -18, 36, 76].forEach(hz => {
          [-1, 1].forEach(side => {
            const hx = side * (deckW * 0.53);
            const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 2.2, 10), hullMat); tur.position.set(hx, 18.2, hz);
            [-0.45, 0.45].forEach(oz => {
              const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 4.8, 6), darkMat);
              bar.rotation.z = side * -0.95; bar.position.set(hx + side * 1.6, 19.8, hz + oz); carrier.add(bar);
            });
            carrier.add(tur);
            heavyAaLocalPoints.push(new THREE.Vector3(hx, 21.0, hz));
          });
        });

        [-1, 1].forEach(s => {
          const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
          lamp.position.set(s * (deckW * 0.48), 20.5, halfL - 10); carrier.add(lamp);
        });
      } else {
        const island = new THREE.Mesh(new THREE.BoxGeometry(8.8, 17, 46), hullMat); island.position.set(deckW * 0.39, 28, -10);
        const bridge1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.2, 22), hullMat); bridge1.position.set(deckW * 0.39, 34, -20);
        const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.4, 18), winMat); bridgeWin.position.set(deckW * 0.39, 34.4, -20);
        const bridge2 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.6, 14), hullMat); bridge2.position.set(deckW * 0.39, 38.2, -19);
        const funnel = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.8, 12, 14), darkMat); funnel.scale.set(0.85, 1, 1.5); funnel.position.set(deckW * 0.39, 40, -2);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.15, 20, 6), darkMat); mast.position.set(deckW * 0.39, 46, -22);
        const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 10.5, 6), darkMat); yard.rotation.z = Math.PI / 2; yard.position.set(deckW * 0.39, 48, -22);
        const radar = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.6, 0.8), silverMat); radar.position.set(deckW * 0.39, 53, -22);
        carrier.add(island, bridge1, bridgeWin, bridge2, funnel, mast, yard, radar);
        this.animatedNodes.push({ obj: radar, type: 'spin', speed: 1.4 });

        [-42, -32, 20, 30].forEach(tz => {
          const tur = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 5.4), hullMat); tur.position.set(deckW * 0.35, 21.8, tz);
          [-0.9, 0.9].forEach(bx => {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 5.8, 6), darkMat);
            bar.rotation.x = Math.PI / 2 - 0.35; bar.position.set(deckW * 0.35 + bx, 23.4, tz + (tz < 0 ? -3.2 : 3.2)); carrier.add(bar);
          });
          carrier.add(tur);
          heavyAaLocalPoints.push(new THREE.Vector3(deckW * 0.35, 24.5, tz));
        });
        [-50, 50].forEach(tz => {
          heavyAaLocalPoints.push(new THREE.Vector3(-deckW * 0.52, 21.0, tz));
        });

        const craneMast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 8, 8), silverMat); craneMast.position.set(deckW * 0.44, 24, 52);
        const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 12), silverMat); craneBoom.position.set(deckW * 0.44, 28, 57); craneBoom.rotation.x = -0.35;
        carrier.add(craneMast, craneBoom);
      }

      const pCol = new THREE.MeshStandardMaterial({ color: isJP ? 0x263823 : 0x1e3a5f, roughness: 0.55 });
      const pGlass = new THREE.MeshStandardMaterial({ color: 0x5eb7e8, roughness: 0.2 });
      [
        [-8.5, 58, 0.28], [8.5, 62, -0.25], [-8.5, 76, 0.22], [8.5, 80, -0.22], [0, 96, 0.0]
      ].forEach(([px, pz, ry]) => {
        const grp = new THREE.Group(); grp.position.set(px, 20.8, pz); grp.rotation.y = ry;
        const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.22, 9.1, 10), pCol); fuse.rotation.x = Math.PI / 2;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.24, 2.2), pCol); wing.position.z = -1.0;
        const htail = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.9), pCol); htail.position.z = 3.8;
        const vfin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 1.1), pCol); vfin.position.set(0, 0.65, 3.8);
        const can = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), pGlass); can.scale.set(0.85, 0.8, 1.8); can.position.set(0, 0.48, -0.3);
        const prop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.18, 0.08), darkMat); prop.position.z = -4.6;
        grp.add(fuse, wing, htail, vfin, can, prop); carrier.add(grp);
      });

      const bowSpray = new THREE.Mesh(new THREE.PlaneGeometry(42, 65), new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }));
      bowSpray.rotation.x = -Math.PI / 2; bowSpray.position.set(0, 0.8, -halfL + 15);
      const wake = new THREE.Mesh(new THREE.PlaneGeometry(38, 290), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }));
      wake.rotation.x = -Math.PI / 2; wake.position.set(0, 0.7, halfL + 135);
      carrier.add(bowSpray, wake);

      return {
        mesh: carrier,
        aaLocalPoints,
        heavyAaLocalPoints,
        dimensions: { length: deckLen, width: deckW, height: 24 }
      };
    },

    build(battleGroup) {
      this.animatedNodes = [];
      const seaGeo = new THREE.PlaneGeometry(24000, 24000, 48, 48); seaGeo.rotateX(-Math.PI / 2);
      const seaCanvas = document.createElement('canvas'); seaCanvas.width = 256; seaCanvas.height = 256;
      const oc = seaCanvas.getContext('2d'); oc.fillStyle = '#0c385a'; oc.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 850; i++) { oc.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(4,20,38,0.14)'; oc.fillRect((i * 47) % 256, (i * 91) % 256, 20, 3); }
      const seaTex = new THREE.CanvasTexture(seaCanvas); seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(70, 70);
      const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ map: seaTex, roughness: 0.22, metalness: 0.38 }));
      sea.receiveShadow = true; battleGroup.add(sea);

      const grassMat = new THREE.MeshStandardMaterial({ color: 0x3b5e34, roughness: 0.92 });
      const rockMat  = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });
      const sandMat  = new THREE.MeshStandardMaterial({ color: 0xd1c196, roughness: 0.88 });
      const reefMat  = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.26, depthWrite: false });
      const foamMat  = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, depthWrite: false });

      ISLAND_SPECS.forEach(isl => {
        const grp = new THREE.Group(); grp.position.set(isl.x, 0, isl.z);
        const reef = new THREE.Mesh(new THREE.RingGeometry(isl.r * 0.95, isl.r * 1.48, 36), reefMat); reef.rotation.x = -Math.PI / 2; reef.position.y = 0.8;
        const foam = new THREE.Mesh(new THREE.RingGeometry(isl.r * 1.07, isl.r * 1.14, 36), foamMat); foam.rotation.x = -Math.PI / 2; foam.position.y = 1.1;
        const beach = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 0.94, isl.r * 1.12, 14, 28), sandMat); beach.position.y = 4; beach.receiveShadow = true;
        const green = new THREE.Mesh(new THREE.ConeGeometry(isl.r * 0.85, isl.h, 24), grassMat); green.position.y = isl.h * 0.5; green.castShadow = true; green.receiveShadow = true;
        grp.add(reef, foam, beach, green);

        if (isl.peaks) {
          isl.peaks.forEach((pk, idx) => {
            const peak = new THREE.Mesh(new THREE.ConeGeometry(pk.r, pk.h, 16), idx === 0 ? rockMat : grassMat);
            peak.position.set(pk.dx, pk.h * 0.5, pk.dz); peak.castShadow = true; peak.receiveShadow = true; grp.add(peak);
          });
        }
        battleGroup.add(grp);
      });

      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, roughness: 1.0, depthWrite: false });
      const highCloudMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.25, depthWrite: false });
      for (let i = 0; i < 52; i++) {
        const cluster = new THREE.Group();
        const angle = (i / 52) * Math.PI * 2 + (i % 5) * 0.3, dist = 550 + ((i * 397) % 3500);
        cluster.position.set(Math.cos(angle) * dist, 560 + ((i * 173) % 720), Math.sin(angle) * dist);
        for (let p = 0; p < 5; p++) {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(62 + (p * 16), 1), cloudMat);
          puff.position.set((p - 2) * 50, (p % 2) * 18, ((p * 31) % 40) - 20); puff.scale.set(1.45, 0.62, 1.15);
          cluster.add(puff);
        }
        battleGroup.add(cluster);
      }
      for (let i = 0; i < 18; i++) {
        const wisp = new THREE.Mesh(new THREE.PlaneGeometry(650, 160), highCloudMat);
        wisp.rotation.x = Math.PI / 2; wisp.rotation.z = i * 0.7;
        wisp.position.set(Math.cos(i) * 2600, 1750 + (i % 3) * 120, Math.sin(i) * 2600);
        battleGroup.add(wisp);
      }
    },

    update(dt) {
      for (const n of this.animatedNodes) { if (n.type === 'spin') n.obj.rotation.y += n.speed * dt; }
    }
  };

  global.SkyModels = {
    AIRCRAFT_SPECS,
    TextureFactory,
    AircraftGeo,
    AircraftBuilder,
    WorldBuilder,
    ISLAND_SPECS,
    getTerrainHeight
  };
})(window);