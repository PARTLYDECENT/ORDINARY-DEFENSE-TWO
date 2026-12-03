function generateMarsTexture() {
    return marsGroundTexture;
}

let venusGroundTexture = null;
function generateVenusTexture() {
    if (venusGroundTexture) return venusGroundTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // 1. Deep Volcanic Basalt Base Layer
    const grad = ctx.createRadialGradient(512, 512, 100, 512, 512, 720);
    grad.addColorStop(0, '#1c1917'); // obsidian black
    grad.addColorStop(0.4, '#262322'); // dark basalt gray
    grad.addColorStop(0.8, '#141210');
    grad.addColorStop(1, '#0c0a09');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // 2. High-Frequency Rocky Basalt Noise
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let i = 0; i < 18000; i++) {
        const rx = Math.random() * 1024;
        const ry = Math.random() * 1024;
        const rw = Math.random() * 2.5 + 1;
        ctx.fillRect(rx, ry, rw, rw);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    for (let i = 0; i < 22000; i++) {
        const rx = Math.random() * 1024;
        const ry = Math.random() * 1024;
        const rw = Math.random() * 3 + 1;
        ctx.fillRect(rx, ry, rw, rw);
    }

    // 3. Glowing Sulfuric & Acidic Vein Networks
    // Layer A: Soft Outer Neon Glow
    ctx.strokeStyle = '#4d7c0f'; // deep acid green
    ctx.shadowColor = '#84cc16'; // glowing lime
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 45; i++) {
        ctx.beginPath();
        let x = Math.random() * 1024;
        let y = Math.random() * 1024;
        ctx.moveTo(x, y);
        const segments = 5 + Math.floor(Math.random() * 7);
        for (let j = 0; j < segments; j++) {
            x += (Math.random() - 0.5) * 110;
            y += (Math.random() - 0.5) * 110;
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    // Layer B: Intense Core Lime-Green Lines
    ctx.strokeStyle = '#a3e635'; // vibrant neon lime
    ctx.shadowColor = '#facc15'; // sulfur yellow highlight
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 55; i++) {
        ctx.beginPath();
        let x = Math.random() * 1024;
        let y = Math.random() * 1024;
        ctx.moveTo(x, y);
        const segments = 4 + Math.floor(Math.random() * 6);
        for (let j = 0; j < segments; j++) {
            x += (Math.random() - 0.5) * 90;
            y += (Math.random() - 0.5) * 90;
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    // Layer C: Molten Gold & Amber Magma Channels
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#f59e0b'; // amber gold
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 15; i++) {
        ctx.beginPath();
        let x = Math.random() * 1024;
        let y = Math.random() * 1024;
        ctx.moveTo(x, y);
        const segments = 3 + Math.floor(Math.random() * 5);
        for (let j = 0; j < segments; j++) {
            x += (Math.random() - 0.5) * 160;
            y += (Math.random() - 0.5) * 160;
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(24, 24);
    venusGroundTexture = texture;
    return venusGroundTexture;
}

let backroomsGroundTexture = null;
function generateBackroomsTexture() {
    if (backroomsGroundTexture) return backroomsGroundTexture;

    const loader = new THREE.TextureLoader();
    const texture = loader.load('assets/images/tile1.jpeg');
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(32, 32);
    backroomsGroundTexture = texture;
    return backroomsGroundTexture;
}

function calculateVenusHeight(x, z) {
    const distToBase = Math.sqrt(x*x + z*z);

    // Rolling basalt wasteland dunes and rugged terrain
    let h = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 2.8;
    h += Math.sin(x * 0.015) * Math.sin(z * 0.015) * 4.2;

    // Stepped Basaltic Plateaus - North East Sector
    const p1Dist = Math.hypot(x - 50, z + 50);
    if (p1Dist < 35) {
        const heightContrib = 8.0 * (1.0 - p1Dist / 35);
        const terraced = Math.floor(heightContrib * 2.0) / 2.0;
        h = Math.max(h, terraced);
    }

    // Stepped Basaltic Plateaus - South West Sector
    const p2Dist = Math.hypot(x + 55, z - 45);
    if (p2Dist < 30) {
        const heightContrib = 7.0 * (1.0 - p2Dist / 30);
        const terraced = Math.floor(heightContrib * 2.0) / 2.0;
        h = Math.max(h, terraced);
    }

    // Command HQ Base Flat Smoothing
    if (distToBase < 18) {
        const factor = distToBase / 18;
        const smoothFactor = factor * factor * (3 - 2 * factor);
        h = h * smoothFactor;
    }

    return h;
}

let europaGroundTexture = null;
function generateEuropaTexture() {
    return europaGroundTexture;
}

function calculateEuropaHeight(x, z) {
    const distToBase = Math.sqrt(x*x + z*z);
    // Stepped glacial hills
    let h = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 3.5;
    h += Math.sin(x * 0.015) * Math.sin(z * 0.015) * 5.0;

    // 1. Ice Impact Crater 1
    const cx1 = -25, cz1 = 20;
    const distToCrater1 = Math.sqrt((x - cx1)**2 + (z - cz1)**2);
    if (distToCrater1 < 18) {
        if (distToCrater1 < 10) {
            const t = distToCrater1 / 10;
            h += -3.0 + t * t * 1.5;
        } else if (distToCrater1 < 14) {
            const t = (distToCrater1 - 10) / 4;
            h += -1.5 + Math.sin(t * Math.PI) * 2.5;
        } else {
            const t = (distToCrater1 - 14) / 4;
            h += (1.0 - t) * 1.0;
        }
    }

    // 2. Ice Impact Crater 2
    const cx2 = 20, cz2 = -25;
    const distToCrater2 = Math.sqrt((x - cx2)**2 + (z - cz2)**2);
    if (distToCrater2 < 12) {
        if (distToCrater2 < 6) {
            const t = distToCrater2 / 6;
            h += -2.0 + t * t * 1.0;
        } else if (distToCrater2 < 9) {
            const t = (distToCrater2 - 6) / 3;
            h += -1.0 + Math.sin(t * Math.PI) * 1.8;
        } else {
            const t = (distToCrater2 - 9) / 3;
            h += (1.0 - t) * 0.8;
        }
    }

    // 3. Ice Ripples / Fissures
    let ripples = Math.sin(x * 0.35 + Math.sin(z * 0.15) * 2.0) * 0.25;
    ripples += Math.cos(z * 0.4 - Math.cos(x * 0.2)) * 0.15;
    h += ripples;

    // 4. Glacial Crevasse / Canyon
    const canyonCenterZ = Math.sin(x * 0.03) * 40 - 20;
    const distToCanyon = Math.abs(z - canyonCenterZ);
    if (distToCanyon < 25 && distToBase > 18) {
        let canyonDepth = 0;
        if (distToCanyon < 15) {
            canyonDepth = -14.0;
        } else {
            const t = (distToCanyon - 15) / 10;
            canyonDepth = -14.0 * (1.0 - Math.sin(t * Math.PI / 2));
        }

        if (distToBase < 28) {
            const blend = (distToBase - 18) / 10;
            canyonDepth *= blend;
        }
        h += canyonDepth;
    }

    // 5. Ice Trenches
    if (Math.abs(z) < 22 && distToBase > 12) {
        const distToTrench1 = Math.abs(x - 14);
        const distToTrench2 = Math.abs(x + 14);
        const trenchDist = Math.min(distToTrench1, distToTrench2);
        if (trenchDist < 2.5) {
            const t = trenchDist / 2.5;
            const trenchDepth = -2.8 * (1.0 - t * t);
            h += trenchDepth;
        }
    }

    // 6. Base Flat Smoothing
    if (distToBase < 16) {
        const factor = distToBase / 16;
        const smoothFactor = factor * factor * (3 - 2 * factor);
        h = h * smoothFactor;
    }

    // 7. Stepped Ice Shelves / Pyramids
    const px1 = 45, pz1 = -45;
    const dx1 = Math.abs(x - px1);
    const dz1 = Math.abs(z - pz1);
    const pyrDist1 = Math.max(dx1, dz1);
    if (pyrDist1 < 16) {
        const pyrHeight = 12.0 * (1.0 - pyrDist1 / 16);
        const step = Math.floor(pyrHeight * 4) / 4;
        h = Math.max(h, step);
    }

    const px2 = -50, pz2 = 45;
    const dx2 = Math.abs(x - px2);
    const dz2 = Math.abs(z - pz2);
    const pyrDist2 = Math.max(dx2, dz2);
    if (pyrDist2 < 14) {
        const pyrHeight = 9.0 * (1.0 - pyrDist2 / 14);
        const step = Math.floor(pyrHeight * 3) / 3;
        h = Math.max(h, step);
    }

    return h;
}

function calculateMarsHeight(x, z) {
    const distToBase = Math.sqrt(x*x + z*z);
    let h = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 3.5;
    h += Math.sin(x * 0.015) * Math.sin(z * 0.015) * 5.0;

    // 1. Crater 1
    const cx1 = -25, cz1 = 20;
    const distToCrater1 = Math.sqrt((x - cx1)**2 + (z - cz1)**2);
    if (distToCrater1 < 18) {
        if (distToCrater1 < 10) {
            const t = distToCrater1 / 10;
            h += -3.0 + t * t * 1.5;
        } else if (distToCrater1 < 14) {
            const t = (distToCrater1 - 10) / 4;
            h += -1.5 + Math.sin(t * Math.PI) * 2.5;
        } else {
            const t = (distToCrater1 - 14) / 4;
            h += (1.0 - t) * 1.0;
        }
    }

    // 2. Crater 2
    const cx2 = 20, cz2 = -25;
    const distToCrater2 = Math.sqrt((x - cx2)**2 + (z - cz2)**2);
    if (distToCrater2 < 12) {
        if (distToCrater2 < 6) {
            const t = distToCrater2 / 6;
            h += -2.0 + t * t * 1.0;
        } else if (distToCrater2 < 9) {
            const t = (distToCrater2 - 6) / 3;
            h += -1.0 + Math.sin(t * Math.PI) * 1.8;
        } else {
            const t = (distToCrater2 - 9) / 3;
            h += (1.0 - t) * 0.8;
        }
    }

    // 3. Sand Ripples
    let ripples = Math.sin(x * 0.35 + Math.sin(z * 0.15) * 2.0) * 0.25;
    ripples += Math.cos(z * 0.4 - Math.cos(x * 0.2)) * 0.15;
    h += ripples;

    // 4. Curving Canyon (a few units off base)
    const canyonCenterZ = Math.sin(x * 0.03) * 40 - 20;
    const distToCanyon = Math.abs(z - canyonCenterZ);
    if (distToCanyon < 25 && distToBase > 18) {
        let canyonDepth = 0;
        if (distToCanyon < 15) {
            canyonDepth = -14.0;
        } else {
            const t = (distToCanyon - 15) / 10;
            canyonDepth = -14.0 * (1.0 - Math.sin(t * Math.PI / 2));
        }

        if (distToBase < 28) {
            const blend = (distToBase - 18) / 10;
            canyonDepth *= blend;
        }
        h += canyonDepth;
    }

    // 5. Tactical Trenches
    if (Math.abs(z) < 22 && distToBase > 12) {
        const distToTrench1 = Math.abs(x - 14);
        const distToTrench2 = Math.abs(x + 14);
        const trenchDist = Math.min(distToTrench1, distToTrench2);
        if (trenchDist < 2.5) {
            const t = trenchDist / 2.5;
            const trenchDepth = -2.8 * (1.0 - t * t);
            h += trenchDepth;
        }
    }

    // 6. Base Flat Smoothing
    if (distToBase < 16) {
        const factor = distToBase / 16;
        const smoothFactor = factor * factor * (3 - 2 * factor);
        h = h * smoothFactor;
    }

    // 7. Realistic Stepped Pyramids (Superimpose on top)
    // Pyramid 1 at (45, -45)
    const px1 = 45, pz1 = -45;
    const dx1 = Math.abs(x - px1);
    const dz1 = Math.abs(z - pz1);
    const pyrDist1 = Math.max(dx1, dz1);
    if (pyrDist1 < 16) {
        const pyrHeight = 12.0 * (1.0 - pyrDist1 / 16);
        const step = Math.floor(pyrHeight * 4) / 4;
        h = Math.max(h, step);
    }

    // Pyramid 2 at (-50, 45)
    const px2 = -50, pz2 = 45;
    const dx2 = Math.abs(x - px2);
    const dz2 = Math.abs(z - pz2);
    const pyrDist2 = Math.max(dx2, dz2);
    if (pyrDist2 < 14) {
        const pyrHeight = 9.0 * (1.0 - pyrDist2 / 14);
        const step = Math.floor(pyrHeight * 3) / 3;
        h = Math.max(h, step);
    }

    return h;
}

const SPACE_CRATERS = [
    { x: -35, z: 25, r: 16, depth: 2.8 },
    { x: 30, z: -20, r: 14, depth: 2.4 },
    { x: -15, z: -40, r: 18, depth: 3.0 },
    { x: 45, z: 35, r: 12, depth: 2.2 },
    { x: -50, z: -10, r: 20, depth: 3.5 },
    { x: 10, z: 45, r: 15, depth: 2.6 },
    { x: -25, z: -55, r: 13, depth: 2.3 },
    { x: 55, z: -45, r: 17, depth: 2.9 },
    { x: 0, z: -25, r: 10, depth: 1.8 },
    { x: 25, z: 20, r: 11, depth: 2.0 },
    { x: -40, z: 40, r: 15, depth: 2.7 },
    { x: 40, z: -50, r: 13, depth: 2.4 },
    { x: -60, z: 30, r: 19, depth: 3.2 },
    { x: 60, z: 15, r: 14, depth: 2.5 }
];

function calculateSpaceCraterHeight(x, z) {
    const distToBase = Math.sqrt(x * x + z * z);
    if (distToBase < 12) return 0;

    let h = Math.sin(x * 0.03) * Math.cos(z * 0.03) * 0.8;
    for (let c of SPACE_CRATERS) {
        const dx = x - c.x;
        const dz = z - c.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < c.r) {
            const norm = dist / c.r;
            if (norm < 0.75) {
                const t = norm / 0.75;
                h -= c.depth * (1.0 - t * t);
            } else {
                const t = (norm - 0.75) / 0.25;
                h += Math.sin(t * Math.PI) * (c.depth * 0.35);
            }
        }
    }
    return h;
}

let spaceGroundTexture = null;
function generateSpaceColonyGroundTexture() {
    if (spaceGroundTexture) return spaceGroundTexture;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // 1. Lunar Slate Base Layer
    ctx.fillStyle = '#1c2228';
    ctx.fillRect(0, 0, 1024, 1024);

    // 2. Regolith Dust & Micro-Rock Speckles
    ctx.fillStyle = 'rgba(200, 210, 220, 0.08)';
    for (let i = 0; i < 25000; i++) {
        const rx = Math.random() * 1024;
        const ry = Math.random() * 1024;
        const rw = Math.random() * 2 + 1;
        ctx.fillRect(rx, ry, rw, rw);
    }
    ctx.fillStyle = 'rgba(10, 12, 16, 0.6)';
    for (let i = 0; i < 30000; i++) {
        const rx = Math.random() * 1024;
        const ry = Math.random() * 1024;
        const rw = Math.random() * 2.5 + 1;
        ctx.fillRect(rx, ry, rw, rw);
    }

    // 3. Impact Crater Rings
    const textureCraters = [
        { x: 250, y: 300, r: 80 },
        { x: 750, y: 200, r: 65 },
        { x: 400, y: 800, r: 90 },
        { x: 850, y: 750, r: 70 },
        { x: 150, y: 700, r: 55 },
        { x: 600, y: 450, r: 110 }
    ];

    textureCraters.forEach(crater => {
        const rimGrad = ctx.createRadialGradient(crater.x, crater.y, crater.r * 0.7, crater.x, crater.y, crater.r * 1.3);
        rimGrad.addColorStop(0, 'rgba(30, 36, 42, 0.8)');
        rimGrad.addColorStop(0.7, 'rgba(180, 195, 210, 0.4)');
        rimGrad.addColorStop(1, 'rgba(28, 34, 40, 0)');
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(crater.x, crater.y, crater.r * 1.3, 0, Math.PI * 2);
        ctx.fill();

        const bowlGrad = ctx.createRadialGradient(crater.x, crater.y, 0, crater.x, crater.y, crater.r);
        bowlGrad.addColorStop(0, '#0c0f12');
        bowlGrad.addColorStop(0.8, '#161b20');
        bowlGrad.addColorStop(1, '#3a4450');
        ctx.fillStyle = bowlGrad;
        ctx.beginPath();
        ctx.arc(crater.x, crater.y, crater.r, 0, Math.PI * 2);
        ctx.fill();
    });

    // 4. Ore Vein Fractures
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.0;
    for (let v = 0; v < 12; v++) {
        ctx.beginPath();
        let vx = Math.random() * 1024;
        let vy = Math.random() * 1024;
        ctx.moveTo(vx, vy);
        for (let s = 0; s < 6; s++) {
            vx += (Math.random() - 0.5) * 80;
            vy += (Math.random() - 0.5) * 80;
            ctx.lineTo(vx, vy);
        }
        ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    spaceGroundTexture = tex;
    return spaceGroundTexture;
}

window.getTerrainHeight = function(wx, wz) {
    if (typeof gameState !== 'undefined') {
        if (gameState.currentBiome === 'mars') {
            return calculateMarsHeight(wx, wz);
        } else if (gameState.currentBiome === 'europa') {
            return calculateEuropaHeight(wx, wz);
        } else if (gameState.currentBiome === 'venus') {
            return calculateVenusHeight(wx, wz);
        } else if (gameState.currentBiome === 'space_colonization') {
            return calculateSpaceCraterHeight(wx, wz);
        }
    }
    return 0;
};

const BIOMES = {
    jungle: {
        name: "Biolum Jungle",
        groundColor: 0x051b0a,
        fogColor: 0x010803,
        skyTop: 0x0a3b22,
        skyBottom: 0x010803,
        skyCloud: 0x042816,
        ambientColor: 0x0a2410,
        dirColor: 0xaefcb1,
        dirIntensity: 0.8,
        baseCrystalColor: 0xec4899,
        baseCrystalEmissive: 0xd946ef,
        baseShardColor: 0x10b981,
        baseShardEmissive: 0x059669,
        gridMainColor: 0x10b981,
        gridSubColor: 0x11311b,
        themeClass: "border-emerald-500/30 text-emerald-400 focus:border-emerald-400"
    },
    volcanic: {
        name: "Volcanic Ashlands",
        groundColor: 0x140a08,
        fogColor: 0x080201,
        skyTop: 0x3b0a0a,
        skyBottom: 0x080201,
        skyCloud: 0xef4444,
        ambientColor: 0x1a0a08,
        dirColor: 0xff7a59,
        dirIntensity: 0.9,
        baseCrystalColor: 0xf97316,
        baseCrystalEmissive: 0xea580c,
        baseShardColor: 0x3b0a0a,
        baseShardEmissive: 0xef4444,
        gridMainColor: 0xef4444,
        gridSubColor: 0x3b0a05,
        themeClass: "border-red-500/30 text-red-400 focus:border-red-400"
    },
    europa: {
        name: "Europa Ice-Shell",
        groundColor: 0x0b243a,
        fogColor: 0x04111f,
        skyTop: 0x051d33,
        skyBottom: 0x04111f,
        skyCloud: 0x38bdf8,
        ambientColor: 0x0d2a45,
        dirColor: 0xa5f3fc,
        dirIntensity: 0.85,
        baseCrystalColor: 0x22d3ee,
        baseCrystalEmissive: 0x0891b2,
        baseShardColor: 0xffffff,
        baseShardEmissive: 0x22d3ee,
        gridMainColor: 0x22d3ee,
        gridSubColor: 0x083344,
        themeClass: "border-cyan-500/30 text-cyan-400 focus:border-cyan-400"
    },
    venus: {
        name: "Venusian Wasteland",
        groundColor: 0x2e190a,
        fogColor: 0x1a1c0d,
        skyTop: 0x42380f,
        skyBottom: 0x1a1c0d,
        skyCloud: 0x65a30d,
        ambientColor: 0x1e240f,
        dirColor: 0xfef08a,
        dirIntensity: 0.8,
        baseCrystalColor: 0x84cc16,
        baseCrystalEmissive: 0x4d7c0f,
        baseShardColor: 0xa3e635,
        baseShardEmissive: 0x65a30d,
        gridMainColor: 0xa3e635,
        gridSubColor: 0x1a2e05,
        themeClass: "border-lime-500/30 text-lime-400 focus:border-lime-400"
    },
    mars: {
        name: "Martian Canyons",
        groundColor: 0x9e3d1b,
        fogColor: 0x2a130e,
        skyTop: 0x1f0e0a,
        skyBottom: 0x853b27,
        skyCloud: 0x4f2317,
        ambientColor: 0x3d1b14,
        dirColor: 0xffcca3,
        dirIntensity: 0.95,
        baseCrystalColor: 0xef4444,
        baseCrystalEmissive: 0x991b1b,
        baseShardColor: 0xf97316,
        baseShardEmissive: 0x7c2d12,
        gridMainColor: 0xf97316,
        gridSubColor: 0x431407,
        themeClass: "border-orange-500/30 text-orange-400 focus:border-orange-400"
    },
    backrooms: {
        name: "The Backrooms",
        groundColor: 0x8b7d3c,      // dirty worn carpet yellow-brown
        fogColor: 0x1a1806,          // deep amber darkness
        skyTop: 0x2d2a0e,            // sickly yellow ceiling haze
        skyBottom: 0x1a1806,         // matches fog
        skyCloud: 0x6b5f1e,          // flickering fluorescent yellow
        ambientColor: 0x3d3510,      // dim amber ambient
        dirColor: 0xfde68a,          // harsh fluorescent white-yellow
        dirIntensity: 0.5,           // dim, unsettling
        baseCrystalColor: 0xfbbf24,  // amber crystal
        baseCrystalEmissive: 0xd97706,
        baseShardColor: 0x92400e,    // dark amber shard
        baseShardEmissive: 0xfbbf24,
        gridMainColor: 0xfbbf24,     // amber grid
        gridSubColor: 0x3d2e05,
        themeClass: "border-yellow-500/30 text-yellow-400 focus:border-yellow-400"
    },
    space_colonization: {
        name: "Space Colonization (Open World)",
        groundColor: 0x11131a,
        fogColor: 0x05070d,
        skyTop: 0x0f172a,
        skyBottom: 0x020617,
        skyCloud: 0x38bdf8,
        ambientColor: 0x1e293b,
        dirColor: 0xe2e8f0,
        dirIntensity: 1.0,
        baseCrystalColor: 0x38bdf8,
        baseCrystalEmissive: 0x0284c7,
        baseShardColor: 0x0ea5e9,
        baseShardEmissive: 0x0369a1,
        gridMainColor: 0x38bdf8,
        gridSubColor: 0x0f172a,
        themeClass: "border-sky-500/30 text-sky-400 focus:border-sky-400"
    }
};

class SceneLoadingSequencer {
    constructor() {
        this.queue = [];
        this.active = false;
        this.onComplete = null;
        this.totalSteps = 0;
        this.currentStepIndex = 0;
    }

    enqueue(name, taskFn) {
        this.queue.push({ name, taskFn });
        this.totalSteps++;
    }

    start(onComplete) {
        this.onComplete = onComplete;
        this.active = true;
        this.currentStepIndex = 0;
        this.showOverlay();
        this.tick();
    }

    tick() {
        if (!this.active) return;

        if (this.queue.length === 0) {
            this.active = false;
            this.hideOverlay();
            if (this.onComplete) this.onComplete();
            return;
        }

        const step = this.queue[0];
        this.updateProgressText(step.name);

        const done = step.taskFn();
        if (done) {
            this.queue.shift();
            this.currentStepIndex++;
        }

        requestAnimationFrame(() => this.tick());
    }

    showOverlay() {
        let el = document.getElementById('diagnostics-loader');
        if (!el) {
            el = document.createElement('div');
            el.id = 'diagnostics-loader';
            el.className = 'fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center text-emerald-400 gap-4 transition-all duration-300';
            el.innerHTML = `
                <div class="orbitron font-black tracking-widest text-lg animate-pulse flex items-center gap-3">
                    <i class="fa-solid fa-microchip text-emerald-500 animate-spin"></i> DIAGNOSTICS SEQUENCER ACTIVE
                </div>
                <div id="loader-progress-bar" class="w-80 h-1.5 bg-emerald-950/80 border border-emerald-500/20 rounded-full overflow-hidden">
                    <div id="loader-progress-fill" class="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-150" style="width: 0%"></div>
                </div>
                <div id="loader-status" class="text-[10px] uppercase tracking-widest font-mono text-emerald-400/80 mt-1">INITIALIZING COGNITIVE INTERFACE...</div>
            `;
            document.body.appendChild(el);
        }
        el.classList.remove('hidden', 'opacity-0');
    }

    hideOverlay() {
        const el = document.getElementById('diagnostics-loader');
        if (el) {
            el.classList.add('opacity-0');
            setTimeout(() => el.classList.add('hidden'), 300);
        }
    }

    updateProgressText(name) {
        const statusEl = document.getElementById('loader-status');
        const fillEl = document.getElementById('loader-progress-fill');
        if (statusEl) statusEl.innerText = name;
        if (fillEl && this.totalSteps > 0) {
            const pct = (this.currentStepIndex / this.totalSteps) * 100;
            fillEl.style.width = `${pct}%`;
        }
    }
}
window.loadingSequencer = new SceneLoadingSequencer();

function loadBiome(biomeName, isRestoringSnapshot = false, onCompleteCallback = null) {
    if (!BIOMES[biomeName]) return;
    console.log(`[Biome Engine] Loading Biome: ${biomeName}`);

    gameState.currentBiome = biomeName;
    const config = BIOMES[biomeName];

    // 1. Reset/Clear any active wave entities
    for (let enemy of enemies) {
        scene.remove(enemy.mesh);
    }
    enemies.length = 0;

    for (let proj of projectiles) {
        scene.remove(proj.mesh);
    }
    projectiles.length = 0;

    if (typeof particles !== 'undefined' && typeof particles.clear === 'function') {
        particles.clear();
    }

    // Clear ambient UFO fleet and bombs on biome transitions
    if (ufoBodyInstancedMesh) {
        scene.remove(ufoBodyInstancedMesh);
        ufoBodyInstancedMesh.dispose();
        ufoBodyInstancedMesh = null;
    }
    if (ufoDomeInstancedMesh) {
        scene.remove(ufoDomeInstancedMesh);
        ufoDomeInstancedMesh.dispose();
        ufoDomeInstancedMesh = null;
    }
    if (ufoThrustInstancedMesh) {
        scene.remove(ufoThrustInstancedMesh);
        ufoThrustInstancedMesh.dispose();
        ufoThrustInstancedMesh = null;
    }
    if (typeof ambientUfoBombs !== 'undefined') {
        ambientUfoBombs.forEach(bomb => {
            scene.remove(bomb.mesh);
            bomb.mesh.geometry.dispose();
            bomb.mesh.material.dispose();
        });
        ambientUfoBombs.length = 0;
    }
    ufoIntroActive = true;
    ufoIntroTimer = -5.0;

    gameState.isWaveActive = false;
    const waveBtn = document.getElementById('wave-btn');
    if (waveBtn) {
        waveBtn.disabled = false;
        waveBtn.classList.remove('opacity-50', 'pointer-events-none');
    }
    const waveDesc = document.getElementById('wave-desc');
    if (waveDesc) waveDesc.innerText = `Ready to Engage`;
    const enemyCount = document.getElementById('enemy-count');
    if (enemyCount) enemyCount.innerText = `${getNextWaveEnemyCount()} Swarm Hostiles`;

    // 2. Update colors & intensities
    if (ground && ground.material) {
        ground.material.color.setHex(config.groundColor);

        if (biomeName === 'mars' || biomeName === 'europa' || biomeName === 'venus' || biomeName === 'space_colonization') {
            // Recreate/update displaced ground geometry
            if (ground.geometry !== groundGeo) {
                const oldGeo = ground.geometry;
                oldGeo.dispose();
            }
            const dispGeo = new THREE.PlaneGeometry(360, 360, 95, 95);
            const posAttr = dispGeo.attributes.position;
            for (let i = 0; i < posAttr.count; i++) {
                const vx = posAttr.getX(i);
                const vy = posAttr.getY(i);
                const height = biomeName === 'mars'
                    ? calculateMarsHeight(vx, -vy)
                    : (biomeName === 'europa' ? calculateEuropaHeight(vx, -vy) : (biomeName === 'venus' ? calculateVenusHeight(vx, -vy) : calculateSpaceCraterHeight(vx, -vy)));
                posAttr.setZ(i, height);
            }
            dispGeo.computeVertexNormals();
            ground.geometry = dispGeo;

            if (biomeName === 'space_colonization' && typeof generateSpaceColonyGroundTexture === 'function') {
                ground.material.map = generateSpaceColonyGroundTexture();
                ground.material.bumpMap = ground.material.map;
                ground.material.bumpScale = 0.55;
                ground.material.needsUpdate = true;
            } else if (biomeName === 'mars' && typeof generateMarsTexture === 'function') {
                ground.material.map = generateMarsTexture();
                ground.material.bumpMap = ground.material.map;
                ground.material.bumpScale = 0.35;
                ground.material.needsUpdate = true;
            } else if (biomeName === 'europa' && typeof generateEuropaTexture === 'function') {
                ground.material.map = generateEuropaTexture();
                ground.material.bumpMap = ground.material.map;
                ground.material.bumpScale = 0.35;
                ground.material.needsUpdate = true;
            } else if (biomeName === 'venus' && typeof generateVenusTexture === 'function') {
                ground.material.map = generateVenusTexture();
                ground.material.bumpMap = ground.material.map;
                ground.material.bumpScale = 0.55;
                ground.material.needsUpdate = true;
            }
        } else {
            // Restore original flat ground geometry
            if (ground.geometry !== groundGeo) {
                const oldGeo = ground.geometry;
                ground.geometry = groundGeo;
                oldGeo.dispose();
            }

            if (biomeName === 'backrooms' && typeof generateBackroomsTexture === 'function') {
                ground.material.map = generateBackroomsTexture();
                ground.material.bumpMap = ground.material.map;
                ground.material.bumpScale = 0.05;
                ground.material.needsUpdate = true;
            } else {
                // Restore original sand texture repeat settings
                ground.material.map = groundTexture;
                ground.material.bumpMap = groundTexture;
                ground.material.bumpScale = 0.035;
                ground.material.needsUpdate = true;
            }
        }
    }

    scene.background.setHex(config.fogColor);
    if (scene.fog) {
        scene.fog.color.setHex(config.fogColor);
        if (biomeName === 'space_colonization') {
            scene.fog.density = 0.005;
        } else if (biomeName === 'backrooms') {
            scene.fog.density = 0.095;
        } else {
            scene.fog.density = 0.02;
        }
    }

    if (dirLight) {
        dirLight.color.setHex(config.dirColor);
        dirLight.intensity = config.dirIntensity;
    }
    if (ambientLight) {
        ambientLight.color.setHex(config.ambientColor);
    }
    if (baseLight) {
        baseLight.color.setHex(config.baseCrystalColor);
    }

    // Martian Advanced Lighting and Atmosphere Setup
    if (biomeName === 'mars') {
        if (fillLight) {
            fillLight.color.setHex(0xf97316); // Golden orange rim light
            fillLight.intensity = 0.75;
        }
        if (dirLight) {
            dirLight.shadow.bias = -0.0002;
            dirLight.shadow.mapSize.width = 2048;
            dirLight.shadow.mapSize.height = 2048;
            if (dirLight.shadow.map) {
                dirLight.shadow.map.dispose();
                dirLight.shadow.map = null;
            }
        }

        // Add dust storm particles
        if (!marsDustParticles) {
            const pCount = 150;
            const pGeo = new THREE.BufferGeometry();
            const pPositions = new Float32Array(pCount * 3);
            const pVelocities = [];
            for (let i = 0; i < pCount; i++) {
                pPositions[i * 3] = (Math.random() - 0.5) * 160;
                pPositions[i * 3 + 1] = Math.random() * 25 + 0.5;
                pPositions[i * 3 + 2] = (Math.random() - 0.5) * 160;
                pVelocities.push({
                    x: -2.5 - Math.random() * 2.0, // Drifting West/Left
                    y: (Math.random() - 0.5) * 0.4 - 0.05,
                    z: (Math.random() - 0.5) * 1.5
                });
            }
            pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
            const pMat = new THREE.PointsMaterial({
                color: 0xeab308, // dusty gold/amber
                size: 0.16,
                transparent: true,
                opacity: 0.45,
                blending: THREE.NormalBlending
            });
            marsDustParticles = new THREE.Points(pGeo, pMat);
            marsDustParticles.userData = { velocities: pVelocities };
        }
        scene.add(marsDustParticles);
        } else if (biomeName === 'venus') {
            if (fillLight) {
                fillLight.color.setHex(0x65a30d); // Lime green fill light
                fillLight.intensity = 0.5;
            }
            if (!venusAcidRainParticles) {
                const pCount = 350; // Optimized rain particle stream
                const pGeo = new THREE.BufferGeometry();
                const pPositions = new Float32Array(pCount * 3);
                const pVelocities = [];
                for (let i = 0; i < pCount; i++) {
                    pPositions[i * 3] = (Math.random() - 0.5) * 220;
                    pPositions[i * 3 + 1] = Math.random() * 22 + 0.2;
                    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 220;
                    pVelocities.push({
                        x: -2.5 - Math.random() * 2.5,
                        y: -12.0 - Math.random() * 6.0,
                        z: (Math.random() - 0.5) * 2.0
                    });
                }
                pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
                const pMat = new THREE.PointsMaterial({
                    color: 0xa3e635,
                    size: 0.18,
                    transparent: true,
                    opacity: 0.7,
                    blending: THREE.AdditiveBlending
                });
                venusAcidRainParticles = new THREE.Points(pGeo, pMat);
                venusAcidRainParticles.userData = { velocities: pVelocities };
            }
            scene.add(venusAcidRainParticles);

            if (!venusGasEmbersParticles) {
                const eCount = 150; // Optimized gas embers
                const eGeo = new THREE.BufferGeometry();
                const ePositions = new Float32Array(eCount * 3);
                const eVelocities = [];
                for (let i = 0; i < eCount; i++) {
                    ePositions[i * 3] = (Math.random() - 0.5) * 200;
                    ePositions[i * 3 + 1] = Math.random() * 12 + 0.2;
                    ePositions[i * 3 + 2] = (Math.random() - 0.5) * 200;
                    eVelocities.push({
                        x: (Math.random() - 0.5) * 0.4,
                        y: 0.6 + Math.random() * 0.8,
                        z: (Math.random() - 0.5) * 0.4
                    });
                }
                eGeo.setAttribute('position', new THREE.BufferAttribute(ePositions, 3));
                const eMat = new THREE.PointsMaterial({
                    color: 0xfacc15, // Sulfur gold ember
                    size: 0.14,
                    transparent: true,
                    opacity: 0.85,
                    blending: THREE.AdditiveBlending
                });
                venusGasEmbersParticles = new THREE.Points(eGeo, eMat);
                venusGasEmbersParticles.userData = { velocities: eVelocities };
            }
            scene.add(venusGasEmbersParticles);

            if (ground && ground.material) {
                ground.material.bumpScale = 0.65;
                ground.material.roughness = 0.92;
            }
        } else if (biomeName === 'backrooms') {
            if (fillLight) {
                fillLight.color.setHex(0xfef3c7); // Harsh pale fluorescent light
                fillLight.intensity = 0.35;
            }
            if (!backroomsFluorescentParticles) {
                const pCount = 150;
                const pGeo = new THREE.BufferGeometry();
                const pPositions = new Float32Array(pCount * 3);
                const pFreqs = new Float32Array(pCount);
                for (let i = 0; i < pCount; i++) {
                    pPositions[i * 3] = (Math.random() - 0.5) * 200;
                    pPositions[i * 3 + 1] = 3.5 + (Math.random() - 0.5) * 0.4;
                    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 200;
                    pFreqs[i] = 2.0 + Math.random() * 8.0;
                }
                pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
                const pMat = new THREE.PointsMaterial({
                    color: 0xfde68a,
                    size: 0.14,
                    transparent: true,
                    opacity: 0.85,
                    blending: THREE.AdditiveBlending
                });
                backroomsFluorescentParticles = new THREE.Points(pGeo, pMat);
                backroomsFluorescentParticles.userData = { freqs: pFreqs };
            }
            scene.add(backroomsFluorescentParticles);
        } else if (biomeName === 'space_colonization') {
            if (!rockyWorldGroundTexture) {
                rockyWorldGroundTexture = createRockyWorldTexture();
            }
            if (ground && ground.material) {
                ground.material.map = rockyWorldGroundTexture;
                ground.material.bumpMap = rockyWorldGroundTexture;
                ground.material.bumpScale = 0.08;
                ground.material.roughness = 0.75;
                ground.material.metalness = 0.35;
                ground.material.needsUpdate = true;
            }
            if (fillLight) {
                fillLight.color.setHex(0x38bdf8);
                fillLight.intensity = 0.45;
            }
        } else {
            if (fillLight) fillLight.intensity = 0.0;
            if (dirLight) {
                dirLight.shadow.bias = -0.001;
                dirLight.shadow.mapSize.width = 2048;
                dirLight.shadow.mapSize.height = 2048;
            }
            if (marsDustParticles) {
                scene.remove(marsDustParticles);
            }
            if (venusAcidRainParticles) {
                scene.remove(venusAcidRainParticles);
            }
            if (venusGasEmbersParticles) {
                scene.remove(venusGasEmbersParticles);
            }
            if (backroomsFluorescentParticles) {
                scene.remove(backroomsFluorescentParticles);
            }
        }

    // Skybox Colors
    if (skyboxController && skyboxController.uniforms) {
        skyboxController.uniforms.topColor.value.setHex(config.skyTop);
        skyboxController.uniforms.bottomColor.value.setHex(config.skyBottom);
        skyboxController.uniforms.skyCloudColor.value.setHex(config.skyCloud);
    }

    // Base Crystal
    updateBaseCrystalColors(
        config.baseCrystalColor,
        config.baseCrystalEmissive,
        config.baseShardColor,
        config.baseShardEmissive
    );

    // Grid Overlay
    updateGridHelper(config.gridMainColor, config.gridSubColor);

    // 3. Update UI Dropdown Select Styling immediately
    const selectEl = document.getElementById('biome-select');
    const containerEl = document.getElementById('biome-container');
    if (selectEl && containerEl) {
        selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300";
        containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300";

        if (biomeName === 'volcanic') {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-red-500/30 text-red-400 focus:border-red-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-red-500/20";
        } else if (biomeName === 'europa') {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-cyan-500/30 text-cyan-400 focus:border-cyan-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-cyan-500/20";
        } else if (biomeName === 'venus') {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-lime-500/30 text-lime-400 focus:border-lime-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-lime-500/20";
        } else if (biomeName === 'mars') {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-orange-500/30 text-orange-400 focus:border-orange-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-orange-500/20";
        } else if (biomeName === 'backrooms') {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-yellow-500/30 text-yellow-400 focus:border-yellow-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-yellow-500/20";
        } else if (biomeName === 'space_colonization') {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-sky-500/30 text-sky-400 focus:border-sky-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-sky-500/20";
        } else {
            selectEl.className = "bg-black/90 font-bold border rounded px-2 py-1 text-xs focus:outline-none cursor-pointer duration-300 border-emerald-500/30 text-emerald-400 focus:border-emerald-400";
            containerEl.className = "blur-panel rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-2xl mr-auto ml-4 transition-all duration-300 border-emerald-500/20";
        }
    }

    // 4. Staggered Scene Loading Sequence
    const sequencer = window.loadingSequencer;
    sequencer.queue = [];
    sequencer.totalSteps = 0;

    sequencer.enqueue("1/5 PURGING OLD VEGETATION AND LAKES", () => {
        clearObstacles();
        if (window.clearIronOreDeposits) window.clearIronOreDeposits(scene);
        if (window.clearInvasiveInfestation) window.clearInvasiveInfestation();
        return true;
    });

    sequencer.enqueue("2/5 CALCULATING COGNITIVE ENVIRONMENT GRID", () => {
        if (!isRestoringSnapshot) {
            generateObstacleLayoutGrid();
        }
        return true;
    });

    let currentDrawIdx = 0;
    sequencer.enqueue("3/5 MATERIALIZING 3D ENVIRONMENT BLOCKADES", () => {
        const finished = renderObstacles3DProgressive(currentDrawIdx, 9999);
        if (!finished) {
            currentDrawIdx += 9999;
            return false;
        }
        return true;
    });

    sequencer.enqueue("4/5 SPAWNING BIOME FAUNA LIFEFORMS", () => {
        if (window.spawnBiomeFauna) window.spawnBiomeFauna(scene, biomeName, GRID_SIZE, CELL_SIZE);
        return true;
    });

    sequencer.enqueue("5/5 ENERGIZING BIOME VEGETATION AND VEINS", () => {
        if (window.spawnBiomeFlora) window.spawnBiomeFlora(scene, biomeName, GRID_SIZE, CELL_SIZE);
        if (window.spawnCacti) window.spawnCacti(scene, grid, GRID_SIZE, CELL_SIZE, 8);
        if (window.spawnHydrocarbonGoo) window.spawnHydrocarbonGoo(scene, grid, GRID_SIZE, CELL_SIZE);
        if (window.initArgonBubbles) window.initArgonBubbles(scene, grid, GRID_SIZE, CELL_SIZE);
        if (biomeName === 'space_colonization') {
            if (window.spawnIronOreDeposits) window.spawnIronOreDeposits(scene, grid, GRID_SIZE, CELL_SIZE);
            if (window.spawnInvasiveInfestation) window.spawnInvasiveInfestation(scene, grid, CELL_TYPES, 6);
        }
        return true;
    });

    sequencer.start(() => {
        console.log(`[Biome Engine] Biome loaded smooth sequencing: ${biomeName}`);
        showToast(`${config.name.toUpperCase()} INITIALIZED`, biomeName === 'volcanic' ? 'red' : biomeName === 'venus' ? 'lime' : biomeName === 'mars' ? 'orange' : biomeName === 'backrooms' ? 'yellow' : biomeName === 'space_colonization' ? 'cyan' : 'green');
        if (onCompleteCallback) {
            onCompleteCallback();
        }
    });
}

/* Base Portal / Crystal Construction */
