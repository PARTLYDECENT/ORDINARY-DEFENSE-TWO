window.inSpaceFlightMode = false;
window.spaceFlightGroup = null;
window.spacePlayerShip = null;
window.spaceShards = [];
window.spacePirates = [];
window.playerLasers = [];
window.pirateProjectiles = [];
window.keysPressed = {};

window.harvestedShardsCount = 0;
window.harvestedBountyGold = 0;
window.playerShield = 100;
let lastLaserFireTime = 0;
let spaceFlightPrevCamPos = new THREE.Vector3();

// ================================================================
// DEEP SPACE ENVIRONMENT — Procedural Nebulae / Stars / Asteroids
// ================================================================

function generateSpaceTexture(size = 2048) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Deep black base
    ctx.fillStyle = '#010108';
    ctx.fillRect(0, 0, size, size);

    // Multi-layer nebula clouds
    const nebulaConfigs = [
        { hue: 280, sat: 85, light: 30, alpha: 0.22, count: 6 },  // Violet
        { hue: 210, sat: 75, light: 25, alpha: 0.18, count: 5 },  // Deep blue
        { hue: 330, sat: 80, light: 28, alpha: 0.14, count: 4 },  // Magenta
        { hue: 190, sat: 70, light: 20, alpha: 0.12, count: 3 },  // Teal
        { hue: 25,  sat: 90, light: 35, alpha: 0.08, count: 3 },  // Warm orange wisps
    ];
    nebulaConfigs.forEach(cfg => {
        for (let i = 0; i < cfg.count; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = 180 + Math.random() * 400;
            const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
            grad.addColorStop(0, `hsla(${cfg.hue + Math.random()*20 - 10}, ${cfg.sat}%, ${cfg.light}%, ${cfg.alpha})`);
            grad.addColorStop(0.4, `hsla(${cfg.hue}, ${cfg.sat - 10}%, ${cfg.light - 8}%, ${cfg.alpha * 0.5})`);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Bright core stars (big glowing ones)
    for (let i = 0; i < 30; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const starR = 2 + Math.random() * 6;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, starR * 8);
        const hue = [0, 30, 60, 200, 240, 300][Math.floor(Math.random() * 6)];
        glow.addColorStop(0, `hsla(${hue}, 80%, 95%, 1.0)`);
        glow.addColorStop(0.15, `hsla(${hue}, 70%, 80%, 0.6)`);
        glow.addColorStop(0.5, `hsla(${hue}, 60%, 50%, 0.1)`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, starR * 8, 0, Math.PI * 2);
        ctx.fill();
        // Hot white core
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(x, y, starR * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Dense starfield (faint)
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 1200; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const s = Math.random() * 2.0;
        ctx.globalAlpha = 0.15 + Math.random() * 0.65;
        ctx.fillRect(x, y, s, s);
    }

    // Colored tiny stars
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const s = 0.8 + Math.random() * 1.5;
        const hue = [200, 220, 300, 30, 60][Math.floor(Math.random()*5)];
        ctx.globalAlpha = 0.3 + Math.random() * 0.5;
        ctx.fillStyle = `hsl(${hue}, 80%, 75%)`;
        ctx.fillRect(x, y, s, s);
    }

    ctx.globalAlpha = 1.0;
    return new THREE.CanvasTexture(canvas);
}

// ── SDF Volumetric Nebula Shader ────────────────────────────
const nebulaVertexShader = `
    varying vec2 vUv;
    varying vec3 vWorldPos;
    void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const nebulaFragmentShader = `
    uniform float uTime;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uColor3;
    uniform float uDensity;
    uniform float uSpeed;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    // Simplex-like hash
    vec3 hash33(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.xxy + p.yxx) * p.zyx);
    }

    float noise3D(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n = mix(
            mix(mix(dot(hash33(i), f), dot(hash33(i + vec3(1,0,0)), f - vec3(1,0,0)), f.x),
                mix(dot(hash33(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(hash33(i + vec3(1,1,0)), f - vec3(1,1,0)), f.x), f.y),
            mix(mix(dot(hash33(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(hash33(i + vec3(1,0,1)), f - vec3(1,0,1)), f.x),
                mix(dot(hash33(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(hash33(i + vec3(1,1,1)), f - vec3(1,1,1)), f.x), f.y),
            f.z);
        return n * 0.5 + 0.5;
    }

    float fbm(vec3 p) {
        float val = 0.0;
        float amp = 0.5;
        float freq = 1.0;
        for (int i = 0; i < 5; i++) {
            val += amp * noise3D(p * freq);
            freq *= 2.1;
            amp *= 0.48;
        }
        return val;
    }

    void main() {
        vec3 p = vWorldPos * 0.012 + vec3(uTime * uSpeed * 0.3, uTime * uSpeed * 0.15, uTime * uSpeed * 0.22);
        float n = fbm(p);
        float n2 = fbm(p * 1.5 + vec3(3.7, 1.2, 5.4));

        float density = smoothstep(0.35, 0.8, n * n2) * uDensity;

        vec3 col = mix(uColor1, uColor2, n);
        col = mix(col, uColor3, n2 * 0.5);
        col *= 1.0 + 0.3 * sin(uTime * 0.5 + n * 6.28);

        // Edge glow
        float edge = smoothstep(0.0, 0.15, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
        density *= edge;

        gl_FragColor = vec4(col, density * 0.6);
    }
`;

// ── Space Dust Particle Shader ──────────────────────────────
const dustVertexShader = `
    attribute float aSize;
    attribute float aAlpha;
    uniform float uTime;
    varying float vAlpha;
    void main() {
        vAlpha = aAlpha;
        vec3 pos = position;
        pos.y += sin(uTime * 0.5 + position.x * 0.1) * 0.3;
        pos.x += cos(uTime * 0.3 + position.z * 0.08) * 0.2;
        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * (120.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
    }
`;
const dustFragmentShader = `
    varying float vAlpha;
    void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.0, d) * vAlpha;
        gl_FragColor = vec4(0.7, 0.8, 1.0, alpha * 0.35);
    }
`;

function initSpaceExploration() {
    if (window.spaceFlightGroup) return;

    window.spaceFlightGroup = new THREE.Group();
    scene.add(window.spaceFlightGroup);

    // ── Skybox Cube with nebula textures ────────────────────
    const skyTex = generateSpaceTexture(2048);
    skyTex.wrapS = skyTex.wrapT = THREE.RepeatWrapping;
    const skyMats = [];
    for (let i = 0; i < 6; i++) {
        const faceTex = generateSpaceTexture(1024);
        skyMats.push(new THREE.MeshBasicMaterial({ map: faceTex, side: THREE.BackSide }));
    }
    const skyGeo = new THREE.BoxGeometry(2400, 2400, 2400);
    const skybox = new THREE.Mesh(skyGeo, skyMats);
    skybox.name = 'spaceSkybox';
    window.spaceFlightGroup.add(skybox);

    // ── Bottom nebula plane (enhanced) ──────────────────────
    const spacePlaneGeo = new THREE.PlaneGeometry(2000, 2000);
    const spacePlaneMat = new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7
    });
    const spacePlane = new THREE.Mesh(spacePlaneGeo, spacePlaneMat);
    spacePlane.rotation.x = -Math.PI / 2;
    spacePlane.position.y = -30;
    window.spaceFlightGroup.add(spacePlane);

    // ── 3D Instanced Starfield (3000 stars) ─────────────────
    const starCount = 3000;
    const starGeo = new THREE.SphereGeometry(1, 4, 4);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const starField = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const starDummy = new THREE.Object3D();
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        starDummy.position.set(
            (Math.random() - 0.5) * 2200,
            (Math.random() - 0.5) * 800,
            (Math.random() - 0.5) * 2200
        );
        const scale = 0.08 + Math.random() * 0.35;
        starDummy.scale.set(scale, scale, scale);
        starDummy.updateMatrix();
        starField.setMatrixAt(i, starDummy.matrix);

        // Random star colors: white, blue, orange, violet
        const colorRoll = Math.random();
        let r, g, b;
        if (colorRoll < 0.6) { r = 1.0; g = 1.0; b = 1.0; }
        else if (colorRoll < 0.75) { r = 0.6; g = 0.8; b = 1.0; }
        else if (colorRoll < 0.88) { r = 1.0; g = 0.7; b = 0.4; }
        else { r = 0.8; g = 0.5; b = 1.0; }
        starColors[i * 3] = r;
        starColors[i * 3 + 1] = g;
        starColors[i * 3 + 2] = b;
    }
    starField.instanceMatrix.needsUpdate = true;
    starGeo.setAttribute('color', new THREE.InstancedBufferAttribute(starColors, 3));
    starMat.vertexColors = false; // keep simple white for perf
    window.spaceFlightGroup.add(starField);
    window.spaceStarField = starField;

    // ── Volumetric SDF Nebula Clouds (3 layers) ─────────────
    window.nebulaUniforms = [];
    const nebulaSetups = [
        { pos: [120, 15, 180], scale: [220, 110, 220], c1: [0.3, 0.05, 0.6], c2: [0.1, 0.2, 0.8], c3: [0.9, 0.2, 0.5], density: 1.2, speed: 0.02 },
        { pos: [-200, -5, -100], scale: [280, 130, 260], c1: [0.02, 0.3, 0.5], c2: [0.0, 0.6, 0.6], c3: [0.15, 0.1, 0.4], density: 0.9, speed: 0.015 },
        { pos: [50, 30, -250], scale: [200, 90, 200], c1: [0.7, 0.15, 0.1], c2: [0.9, 0.4, 0.1], c3: [0.4, 0.05, 0.3], density: 0.7, speed: 0.025 },
    ];
    nebulaSetups.forEach(cfg => {
        const unis = {
            uTime: { value: 0 },
            uColor1: { value: new THREE.Vector3(...cfg.c1) },
            uColor2: { value: new THREE.Vector3(...cfg.c2) },
            uColor3: { value: new THREE.Vector3(...cfg.c3) },
            uDensity: { value: cfg.density },
            uSpeed: { value: cfg.speed }
        };
        window.nebulaUniforms.push(unis);

        const nebMat = new THREE.ShaderMaterial({
            vertexShader: nebulaVertexShader,
            fragmentShader: nebulaFragmentShader,
            uniforms: unis,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        const nebGeo = new THREE.PlaneGeometry(cfg.scale[0], cfg.scale[1], 1, 1);
        const neb = new THREE.Mesh(nebGeo, nebMat);
        neb.position.set(...cfg.pos);
        neb.rotation.x = -Math.PI / 2 + (Math.random() - 0.5) * 0.4;
        neb.rotation.z = Math.random() * Math.PI;
        window.spaceFlightGroup.add(neb);

        // Vertical layer for depth
        const neb2 = new THREE.Mesh(nebGeo.clone(), nebMat.clone());
        neb2.material.uniforms = { ...unis, uDensity: { value: cfg.density * 0.5 } };
        neb2.position.set(cfg.pos[0] + 30, cfg.pos[1] + 40, cfg.pos[2] - 20);
        neb2.rotation.y = Math.random() * Math.PI;
        window.spaceFlightGroup.add(neb2);
    });

    // ── Asteroid Belt (Instanced) ───────────────────────────
    const asteroidCount = 80;
    const asteroidGeo = new THREE.DodecahedronGeometry(1, 0);
    const asteroidMat = new THREE.MeshStandardMaterial({
        color: 0x3a3633,
        roughness: 0.85,
        metalness: 0.15,
        flatShading: true
    });
    const asteroidField = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    const astDummy = new THREE.Object3D();
    window.asteroidData = [];

    for (let i = 0; i < asteroidCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * 350;
        const height = (Math.random() - 0.5) * 30;
        astDummy.position.set(Math.cos(angle) * dist, height, Math.sin(angle) * dist);
        const sc = 0.6 + Math.random() * 3.5;
        astDummy.scale.set(sc, sc * (0.5 + Math.random() * 0.8), sc);
        astDummy.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        astDummy.updateMatrix();
        asteroidField.setMatrixAt(i, astDummy.matrix);

        window.asteroidData.push({
            rotSpeed: new THREE.Vector3(
                (Math.random() - 0.5) * 0.3,
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.3
            ),
            basePos: astDummy.position.clone(),
            scale: astDummy.scale.clone(),
            rot: new THREE.Euler(astDummy.rotation.x, astDummy.rotation.y, astDummy.rotation.z)
        });
    }
    asteroidField.instanceMatrix.needsUpdate = true;
    asteroidField.castShadow = true;
    window.spaceFlightGroup.add(asteroidField);
    window.spaceAsteroidField = asteroidField;

    // ── Space Dust Particles ────────────────────────────────
    const dustCount = 2000;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSizes = new Float32Array(dustCount);
    const dustAlphas = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
        dustPositions[i * 3]     = (Math.random() - 0.5) * 600;
        dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 100;
        dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 600;
        dustSizes[i] = 1.0 + Math.random() * 3.0;
        dustAlphas[i] = 0.15 + Math.random() * 0.6;
    }
    const dustGeo2 = new THREE.BufferGeometry();
    dustGeo2.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo2.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
    dustGeo2.setAttribute('aAlpha', new THREE.BufferAttribute(dustAlphas, 1));

    window.spaceDustUniforms = { uTime: { value: 0 } };
    const dustMat2 = new THREE.ShaderMaterial({
        vertexShader: dustVertexShader,
        fragmentShader: dustFragmentShader,
        uniforms: window.spaceDustUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const dustParticles = new THREE.Points(dustGeo2, dustMat2);
    window.spaceFlightGroup.add(dustParticles);
    window.spaceDustParticles = dustParticles;

    // ── Distant Planet with Atmosphere ──────────────────────
    const planetGeo = new THREE.SphereGeometry(45, 32, 32);
    const planetMat = new THREE.MeshStandardMaterial({
        color: 0x1a3a5c,
        roughness: 0.7,
        metalness: 0.3,
        emissive: 0x0a1628,
        emissiveIntensity: 0.3
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    planet.position.set(350, 80, -300);
    window.spaceFlightGroup.add(planet);

    // Atmosphere glow ring
    const atmosGeo = new THREE.SphereGeometry(48, 32, 32);
    const atmosMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.12,
        side: THREE.BackSide
    });
    const atmos = new THREE.Mesh(atmosGeo, atmosMat);
    atmos.position.copy(planet.position);
    window.spaceFlightGroup.add(atmos);

    // Planet light
    const planetLight = new THREE.PointLight(0x38bdf8, 1.5, 200);
    planetLight.position.copy(planet.position);
    window.spaceFlightGroup.add(planetLight);

    // ── Second distant gas giant ────────────────────────────
    const giant2Geo = new THREE.SphereGeometry(70, 24, 24);
    const giant2Mat = new THREE.MeshStandardMaterial({
        color: 0x8b5a2b,
        roughness: 0.6,
        emissive: 0x3d2312,
        emissiveIntensity: 0.2
    });
    const giant2 = new THREE.Mesh(giant2Geo, giant2Mat);
    giant2.position.set(-400, -40, 350);
    window.spaceFlightGroup.add(giant2);

    // Rings
    const ringGeo2 = new THREE.RingGeometry(85, 110, 48);
    const ringMat2 = new THREE.MeshBasicMaterial({
        color: 0xc49a6c,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide
    });
    const rings2 = new THREE.Mesh(ringGeo2, ringMat2);
    rings2.position.copy(giant2.position);
    rings2.rotation.x = Math.PI / 2.3;
    window.spaceFlightGroup.add(rings2);

    // ── Bright distant sun / star ───────────────────────────
    const sunGeo = new THREE.SphereGeometry(12, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff4cc });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.set(800, 200, 500);
    window.spaceFlightGroup.add(sun);

    // Sun lens flare glow
    const sunGlowGeo = new THREE.SphereGeometry(28, 16, 16);
    const sunGlowMat = new THREE.MeshBasicMaterial({
        color: 0xfff8e1,
        transparent: true,
        opacity: 0.15
    });
    const sunGlow = new THREE.Mesh(sunGlowGeo, sunGlowMat);
    sunGlow.position.copy(sun.position);
    window.spaceFlightGroup.add(sunGlow);

    const sunLight = new THREE.PointLight(0xfff4cc, 2.5, 1200);
    sunLight.position.copy(sun.position);
    window.spaceFlightGroup.add(sunLight);

    // ── Engine Trail particle system ────────────────────────
    window.engineTrailParticles = [];

    // ── Lighting ────────────────────────────────────────────
    const starLight = new THREE.DirectionalLight(0x7dd3fc, 1.0);
    starLight.position.set(50, 100, 50);
    window.spaceFlightGroup.add(starLight);

    const starLight2 = new THREE.DirectionalLight(0xd946ef, 0.6);
    starLight2.position.set(-50, 100, -50);
    window.spaceFlightGroup.add(starLight2);

    const ambientSpace = new THREE.AmbientLight(0x1e1b4b, 0.4);
    window.spaceFlightGroup.add(ambientSpace);

    // ── Key bindings ────────────────────────────────────────
    window.addEventListener('keydown', (e) => {
        if (!window.inSpaceFlightMode) return;
        window.keysPressed[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => {
        if (!window.inSpaceFlightMode) return;
        window.keysPressed[e.key.toLowerCase()] = false;
    });
}

window.enterSpaceFlightMode = function() {
    if (window.inSpaceFlightMode) return;

    audio.playBuild();
    gameState.isPaused = true;

    window.tdVisibilityMap = new Map();
    scene.children.forEach(child => {
        if (child === window.spaceFlightGroup) return;
        window.tdVisibilityMap.set(child, child.visible);
        if (child.isLight && (child.type === 'AmbientLight' || child.type === 'DirectionalLight')) {
            // Stay visible
        } else {
            child.visible = false;
        }
    });

    document.getElementById('ui-container').classList.add('hidden');
    document.getElementById('space-flight-hud').classList.remove('hidden');

    spaceFlightPrevCamPos.copy(camera.position);
    controls.enabled = false;

    initSpaceExploration();
    window.spaceFlightGroup.visible = true;

    window.harvestedShardsCount = 0;
    window.harvestedBountyGold = 0;
    window.playerShield = 100;
    updateSpaceHUD();

    if (window.spacePlayerShip) {
        window.spaceFlightGroup.remove(window.spacePlayerShip.mesh);
    }

    let shipMesh;
    if (window.odyseeModelTemplate) {
        shipMesh = window.odyseeModelTemplate.clone();
    } else {
        shipMesh = createProceduralSpaceShip({ type: 'player' });
    }

    const thrusterLight = new THREE.PointLight(0x06b6d4, 2.0, 5.0);
    thrusterLight.position.set(0, 0, -1.5);
    shipMesh.add(thrusterLight);

    shipMesh.position.set(0, 0, 0);
    window.spaceFlightGroup.add(shipMesh);

    window.spacePlayerShip = {
        mesh: shipMesh,
        yaw: 0,
        speed: 0,
        maxSpeed: 45,
        thrustPower: 55,
        turnSpeed: 2.8,
        drag: 0.98
    };

    window.spaceShards.forEach(s => window.spaceFlightGroup.remove(s.mesh));
    window.spaceShards = [];

    window.spacePirates.forEach(p => window.spaceFlightGroup.remove(p.mesh));
    window.spacePirates = [];

    window.playerLasers.forEach(l => window.spaceFlightGroup.remove(l.mesh));
    window.playerLasers = [];

    window.pirateProjectiles.forEach(p => window.spaceFlightGroup.remove(p.mesh));
    window.pirateProjectiles = [];

    const shardGeo = new THREE.OctahedronGeometry(0.7);
    const shardMat = new THREE.MeshStandardMaterial({
        color: 0xd946ef,
        emissive: 0xa855f7,
        emissiveIntensity: 1.5,
        roughness: 0.1,
        metalness: 0.9
    });

    for (let i = 0; i < 22; i++) {
        const sMesh = new THREE.Mesh(shardGeo, shardMat);
        const sx = (Math.random() - 0.5) * 500;
        const sz = (Math.random() - 0.5) * 500;
        sMesh.position.set(sx, 0, sz);
        window.spaceFlightGroup.add(sMesh);

        const sLight = new THREE.PointLight(0xd946ef, 0.8, 3);
        sMesh.add(sLight);

        window.spaceShards.push({
            mesh: sMesh,
            position: sMesh.position
        });
    }

    for (let i = 0; i < 6; i++) {
        spawnSpacePirate();
    }

    camera.position.set(0, 5, -15);
    camera.lookAt(0, 0, 0);

    window.inSpaceFlightMode = true;
    window.keysPressed = {};
    showFlightToast("ORBIT SECTOR REACHED: ENGINE SYSTEMS ONLINE", "cyan");
};

function createProceduralSpaceShip(options = {}) {
    const type = options.type || 'pirate';
    const scale = options.scale || (type === 'player' ? 1.3 : 0.85 + Math.random() * 0.65);
    const palette = type === 'player'
        ? { body: 0x8dd3ff, accent: 0x06b6d4, glow: 0x38bdf8 }
        : { body: Math.min(0xffffff, 0xe11d48 + Math.floor(Math.random() * 0x002200)), accent: 0xf97316, glow: 0xff6f61 };

    const ship = new THREE.Group();
    ship.castShadow = true;

    const bodyShape = Math.random() < 0.5 ? 'box' : 'cylinder';
    let body;
    if (bodyShape === 'box') {
        const bodyGeo = new THREE.BoxGeometry(1.9 * scale, 0.34 * scale, 0.72 * scale);
        body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({
            color: palette.body,
            metalness: 0.9,
            roughness: 0.18,
            emissive: 0x000000
        }));
    } else {
        const bodyGeo = new THREE.CylinderGeometry(0.28 * scale, 0.24 * scale, 1.8 * scale, 10, 1, true);
        bodyGeo.rotateX(Math.PI / 2);
        body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({
            color: palette.body,
            metalness: 0.9,
            roughness: 0.18,
            emissive: 0x000000
        }));
    }
    body.castShadow = true;
    ship.add(body);

    const noseGeo = new THREE.ConeGeometry(0.28 * scale, 0.7 * scale, 10);
    noseGeo.rotateX(Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, new THREE.MeshStandardMaterial({
        color: palette.accent,
        metalness: 0.95,
        roughness: 0.1,
        emissive: palette.glow * 0.25
    }));
    nose.position.set(0, 0, 0.98 * scale);
    nose.castShadow = true;
    ship.add(nose);

    const wingMat = new THREE.MeshStandardMaterial({ color: palette.accent, metalness: 0.85, roughness: 0.18 });
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.55 * scale, 0.06 * scale, 0.28 * scale), wingMat);
    wing.position.set(0, -0.08 * scale, 0.0);
    ship.add(wing);

    const rearWing = wing.clone();
    rearWing.scale.set(0.75, 1.0, 0.85);
    rearWing.position.set(0, 0.02 * scale, -0.68 * scale);
    ship.add(rearWing);

    if (Math.random() > 0.35) {
        const finGeo = new THREE.BoxGeometry(0.14 * scale, 0.45 * scale, 0.07 * scale);
        const fin = new THREE.Mesh(finGeo, wingMat);
        fin.position.set(0, 0.22 * scale, -0.2 * scale);
        ship.add(fin);
    }

    const engineBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.2 * scale, 0.5 * scale, 8), new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.75,
        roughness: 0.24
    }));
    engineBody.rotateX(Math.PI / 2);
    engineBody.position.set(0, 0, -1.0 * scale);
    ship.add(engineBody);

    const engineGlow = new THREE.PointLight(palette.glow, type === 'player' ? 2.4 : 1.4, 6 * scale);
    engineGlow.position.set(0, 0, -1.25 * scale);
    ship.add(engineGlow);

    return ship;
}

function spawnSpacePirate() {
    if (!window.spaceFlightGroup) return;
    const pirateGroup = createProceduralSpaceShip({ type: 'pirate' });

    const angle = Math.random() * Math.PI * 2;
    const dist = 75 + Math.random() * 150;
    const px = Math.sin(angle) * dist;
    const pz = Math.cos(angle) * dist;
    pirateGroup.position.set(px, 0, pz);
    pirateGroup.rotation.y = Math.random() * Math.PI * 2;

    window.spaceFlightGroup.add(pirateGroup);
    window.spacePirates.push({
        mesh: pirateGroup,
        position: pirateGroup.position,
        health: 100,
        shootCooldown: 1.5 + Math.random() * 2.0
    });
}

window.exitSpaceFlightMode = function() {
    if (!window.inSpaceFlightMode) return;

    window.inSpaceFlightMode = false;
    audio.playBuild();

    const recoveredGold = window.harvestedBountyGold + (window.harvestedShardsCount * 25);
    gameState.gold += recoveredGold;

    document.getElementById('space-flight-hud').classList.add('hidden');
    document.getElementById('ui-container').classList.remove('hidden');

    if (window.spaceFlightGroup) {
        window.spaceFlightGroup.visible = false;
    }

    // Clean up engine trail particles
    if (window.engineTrailParticles) {
        window.engineTrailParticles.forEach(tp => {
            window.spaceFlightGroup.remove(tp.mesh);
            tp.mesh.geometry.dispose();
            tp.mesh.material.dispose();
        });
        window.engineTrailParticles = [];
    }

    window.tdVisibilityMap.forEach((v, child) => {
        child.visible = v;
    });

    camera.position.copy(spaceFlightPrevCamPos);
    controls.enabled = true;
    controls.target.set(GRID_SIZE * CELL_SIZE / 2, 0, GRID_SIZE * CELL_SIZE / 2);
    controls.update();

    gameState.isPaused = false;
    updateStatsUI();

    showToast(`WARPED HOME! +${recoveredGold}¢ Credits Transferred`, "green");
};

function showFlightToast(msg, color) {
    const container = document.getElementById('flight-toast-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `blur-panel px-4 py-2 rounded-lg font-bold border ${color === 'red' ? 'border-red-500/50 text-red-300' : 'border-cyan-500/50 text-cyan-300'} text-xs uppercase shadow-2xl transition-all duration-300 mb-2`;
    el.innerText = msg;
    container.appendChild(el);

    setTimeout(() => {
        el.classList.add('opacity-0', 'scale-90');
        setTimeout(() => el.remove(), 400);
    }, 2500);
}

function updateSpaceHUD() {
    const shieldEl = document.getElementById('flight-shield-val');
    const goldEl = document.getElementById('flight-gold-val');
    const shardsEl = document.getElementById('flight-shards-val');

    if (shieldEl) shieldEl.innerText = `${Math.round(window.playerShield)}%`;
    if (goldEl) goldEl.innerText = `${window.harvestedBountyGold}¢`;
    if (shardsEl) shardsEl.innerText = window.harvestedShardsCount;
}

function updateSpaceFlight(dt) {
    if (!window.spacePlayerShip) return;

    const ship = window.spacePlayerShip;

    if (window.keysPressed['a']) {
        ship.yaw += ship.turnSpeed * dt;
    }
    if (window.keysPressed['d']) {
        ship.yaw -= ship.turnSpeed * dt;
    }

    const rollTarget = window.keysPressed['a'] ? 0.35 : (window.keysPressed['d'] ? -0.35 : 0);
    ship.mesh.rotation.z = THREE.MathUtils.lerp(ship.mesh.rotation.z, rollTarget, 10 * dt);
    ship.mesh.rotation.y = ship.yaw;

    if (window.keysPressed['w']) {
        ship.speed = Math.min(ship.maxSpeed, ship.speed + ship.thrustPower * dt);
    } else if (window.keysPressed['s']) {
        ship.speed = Math.max(-10, ship.speed - ship.thrustPower * dt);
    } else {
        ship.speed *= ship.drag;
    }

    const moveX = Math.sin(ship.yaw) * ship.speed * dt;
    const moveZ = Math.cos(ship.yaw) * ship.speed * dt;
    ship.mesh.position.x += moveX;
    ship.mesh.position.z += moveZ;

    if (Math.abs(ship.mesh.position.x) > 600) ship.mesh.position.x *= -0.98;
    if (Math.abs(ship.mesh.position.z) > 600) ship.mesh.position.z *= -0.98;

    const now = Date.now();
    if (window.keysPressed[' '] && now - lastLaserFireTime > 260) {
        lastLaserFireTime = now;
        audio.playLaserShoot();

        const offsetLeft = new THREE.Vector3(-0.5, 0, 0.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), ship.yaw);
        const offsetRight = new THREE.Vector3(0.5, 0, 0.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), ship.yaw);

        [offsetLeft, offsetRight].forEach(offset => {
            const laserPos = ship.mesh.position.clone().add(offset);
            const laserGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.9, 4);
            laserGeo.rotateX(Math.PI / 2);
            const laserMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
            const laserMesh = new THREE.Mesh(laserGeo, laserMat);

            laserMesh.position.copy(laserPos);
            laserMesh.rotation.y = ship.yaw;
            window.spaceFlightGroup.add(laserMesh);

            window.playerLasers.push({
                mesh: laserMesh,
                position: laserMesh.position,
                direction: new THREE.Vector3(Math.sin(ship.yaw), 0, Math.cos(ship.yaw)).normalize(),
                speed: 130.0,
                life: 2.0
            });
        });
    }

    for (let i = window.playerLasers.length - 1; i >= 0; i--) {
        const laser = window.playerLasers[i];
        laser.position.addScaledVector(laser.direction, laser.speed * dt);
        laser.life -= dt;

        let hit = false;
        for (let k = window.spacePirates.length - 1; k >= 0; k--) {
            const pirate = window.spacePirates[k];
            const dist = laser.position.distanceTo(pirate.position);
            if (dist < 3.8) {
                hit = true;
                pirate.health -= 34;
                particles.spawnHitBurst(pirate.position, 0xef4444);

                if (pirate.health <= 0) {
                    window.harvestedBountyGold += 50;
                    audio.playExplode();
                    particles.spawnExplosion(pirate.position, 0xf97316, 25);
                    window.spaceFlightGroup.remove(pirate.mesh);
                    window.spacePirates.splice(k, 1);

                    showFlightToast("BOUNTY SECURED: PIRATE FIGHTER DOWN +50¢", "cyan");
                    updateSpaceHUD();

                    setTimeout(spawnSpacePirate, 4000);
                }
                break;
            }
        }

        if (hit || laser.life <= 0) {
            window.spaceFlightGroup.remove(laser.mesh);
            window.playerLasers.splice(i, 1);
        }
    }

    const playerPos = ship.mesh.position;
    window.spacePirates.forEach(pirate => {
        const distToPlayer = pirate.position.distanceTo(playerPos);

        const angle = Math.atan2(playerPos.x - pirate.position.x, playerPos.z - pirate.position.z);
        pirate.mesh.rotation.y = THREE.MathUtils.lerp(pirate.mesh.rotation.y, angle, 4.0 * dt);

        if (distToPlayer > 18) {
            pirate.position.x += Math.sin(pirate.mesh.rotation.y) * 12.0 * dt;
            pirate.position.z += Math.cos(pirate.mesh.rotation.y) * 12.0 * dt;
        }

        pirate.shootCooldown -= dt;
        if (distToPlayer < 75 && pirate.shootCooldown <= 0) {
            pirate.shootCooldown = 2.0 + Math.random() * 1.5;

            const ballGeo = new THREE.SphereGeometry(0.18, 6, 6);
            const ballMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
            const ball = new THREE.Mesh(ballGeo, ballMat);
            ball.position.copy(pirate.position);
            window.spaceFlightGroup.add(ball);

            const dir = new THREE.Vector3().subVectors(playerPos, pirate.position).normalize();
            window.pirateProjectiles.push({
                mesh: ball,
                position: ball.position,
                direction: dir,
                speed: 55.0,
                life: 3.5
            });
        }
    });

    for (let i = window.pirateProjectiles.length - 1; i >= 0; i--) {
        const proj = window.pirateProjectiles[i];
        proj.position.addScaledVector(proj.direction, proj.speed * dt);
        proj.life -= dt;

        const dist = proj.position.distanceTo(playerPos);
        if (dist < 2.5) {
            window.playerShield = Math.max(0, window.playerShield - 15);
            audio.playBaseDamage();
            particles.spawnHitBurst(playerPos, 0xef4444);
            updateSpaceHUD();

            window.spaceFlightGroup.remove(proj.mesh);
            window.pirateProjectiles.splice(i, 1);

            if (window.playerShield <= 0) {
                showFlightToast("SHIELD FAILURE! SHUTTING DOWN WARP...", "red");
                window.playerShield = 100;
                ship.mesh.position.set(0, 0, 0);
                ship.speed = 0;
                updateSpaceHUD();
            }
            continue;
        }

        if (proj.life <= 0) {
            window.spaceFlightGroup.remove(proj.mesh);
            window.pirateProjectiles.splice(i, 1);
        }
    }

    window.spaceShards.forEach(shard => {
        if (shard.collected) return;

        const dist = playerPos.distanceTo(shard.position);
        if (dist < 5.5) {
            shard.collected = true;
            window.spaceFlightGroup.remove(shard.mesh);

            window.harvestedShardsCount++;
            audio.playBuild();

            showFlightToast("BIOLUM SHARD HARVESTED! +25¢ Value Added", "cyan");
            updateSpaceHUD();

            setTimeout(() => {
                shard.collected = false;
                const rx = (Math.random() - 0.5) * 500;
                const rz = (Math.random() - 0.5) * 500;
                shard.mesh.position.set(rx, 0, rz);
                window.spaceFlightGroup.add(shard.mesh);
            }, 5000);
        }
    });

    window.spaceShards.forEach(s => {
        s.mesh.rotation.y += dt * 1.5;
        s.mesh.rotation.x += dt * 0.5;
    });

    // ── Animate Space Environment ───────────────────────────
    const time = performance.now() * 0.001;

    // Update nebula shader time
    if (window.nebulaUniforms) {
        window.nebulaUniforms.forEach(u => { u.uTime.value = time; });
    }

    // Update dust particle shader time
    if (window.spaceDustUniforms) {
        window.spaceDustUniforms.uTime.value = time;
    }

    // Center dust around player for infinite feel
    if (window.spaceDustParticles) {
        window.spaceDustParticles.position.x = ship.mesh.position.x;
        window.spaceDustParticles.position.z = ship.mesh.position.z;
    }

    // Rotate asteroids slowly
    if (window.spaceAsteroidField && window.asteroidData) {
        const astDummy = new THREE.Object3D();
        for (let i = 0; i < window.asteroidData.length; i++) {
            const ad = window.asteroidData[i];
            astDummy.position.copy(ad.basePos);
            astDummy.scale.copy(ad.scale);
            ad.rot.x += ad.rotSpeed.x * dt;
            ad.rot.y += ad.rotSpeed.y * dt;
            ad.rot.z += ad.rotSpeed.z * dt;
            astDummy.rotation.set(ad.rot.x, ad.rot.y, ad.rot.z);
            astDummy.updateMatrix();
            window.spaceAsteroidField.setMatrixAt(i, astDummy.matrix);
        }
        window.spaceAsteroidField.instanceMatrix.needsUpdate = true;
    }

    // Skybox follows player for infinite space feel
    const skybox = window.spaceFlightGroup.children.find(c => c.name === 'spaceSkybox');
    if (skybox) {
        skybox.position.x = ship.mesh.position.x;
        skybox.position.z = ship.mesh.position.z;
    }

    // Engine trail particles (spawn glowing dots behind ship)
    if (ship.speed > 2) {
        const trailPos = ship.mesh.position.clone();
        const backOffset = new THREE.Vector3(0, 0, -1.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), ship.yaw);
        trailPos.add(backOffset);

        const trailGeo = new THREE.SphereGeometry(0.12, 4, 4);
        const trailMat = new THREE.MeshBasicMaterial({
            color: 0x06b6d4,
            transparent: true,
            opacity: 0.8
        });
        const trail = new THREE.Mesh(trailGeo, trailMat);
        trail.position.copy(trailPos);
        trail.position.x += (Math.random() - 0.5) * 0.3;
        trail.position.y += (Math.random() - 0.5) * 0.2;
        window.spaceFlightGroup.add(trail);
        window.engineTrailParticles.push({ mesh: trail, life: 0.8 });
    }

    // Decay engine trail
    for (let i = window.engineTrailParticles.length - 1; i >= 0; i--) {
        const tp = window.engineTrailParticles[i];
        tp.life -= dt;
        tp.mesh.material.opacity = Math.max(0, tp.life);
        tp.mesh.scale.multiplyScalar(0.96);
        if (tp.life <= 0) {
            window.spaceFlightGroup.remove(tp.mesh);
            tp.mesh.geometry.dispose();
            tp.mesh.material.dispose();
            window.engineTrailParticles.splice(i, 1);
        }
    }

    // ── Camera Follow ───────────────────────────────────────
    const targetCamX = ship.mesh.position.x - Math.sin(ship.yaw) * 12.5;
    const targetCamZ = ship.mesh.position.z - Math.cos(ship.yaw) * 12.5;
    const targetCamY = ship.mesh.position.y + 4.2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 6.0 * dt);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 6.0 * dt);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 6.0 * dt);
    camera.lookAt(ship.mesh.position.x, ship.mesh.position.y + 0.6, ship.mesh.position.z);
}

// Bind clicks to buttons
setTimeout(() => {
    const launchSpaceBtn = document.getElementById('launch-space-btn');
    if (launchSpaceBtn) {
        launchSpaceBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.enterSpaceFlightMode();
        });
    }
    const exitFlightBtn = document.getElementById('exit-flight-btn');
    if (exitFlightBtn) {
        exitFlightBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.exitSpaceFlightMode();
        });
    }
}, 1000);

// Easter Egg for Sav
