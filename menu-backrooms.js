let menuGroup = new THREE.Group();
let menuWater = null;
let menuSailboat = null;
let menuFireParticles = [];
let menuArrows = [];
let menuUFOs = [];
let menuArrowTimer = 0;

// Ants scooting across ground
let menuAntSwarm = null;
let menuAntPositions = null;
let menuAntVelocities = null;
const antCount = 120;

// Ponds with rising bubbles
let menuPonds = [];

// Harvester Bunker, Harvester Robot, and Flowers
let harvesterBunker = null;
let harvesterRobot = null;
let menuFlowers = [];
let harvesterState = 0; // 0: crawl to flowers, 1: harvest, 2: return, 3: unload
let harvesterTimer = 0;

function createMenuUFO() {
    const group = new THREE.Group();

    // Saucer disk base
    const discGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.16, 8);
    const discMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.9, roughness: 0.2 });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.castShadow = true;
    group.add(disc);

    // Glowing green dome
    const domeGeo = new THREE.SphereGeometry(0.3, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 0.08;
    group.add(dome);

    // Light beacons underneath
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const beaconGeo = new THREE.SphereGeometry(0.06, 4, 4);
        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.set(Math.cos(angle) * 0.6, -0.08, Math.sin(angle) * 0.6);
        group.add(beacon);
    }

    return group;
}

function initMenuBackground() {
    // Start WebGL Backrooms shader background inside the card
    if (typeof window.initBackroomsShader === 'function') {
        window.initBackroomsShader();
    }
    // Populate bricks as absolute-positioned divs with physics data
    const brickGrid = document.getElementById('menu-brick-grid');
    window._brickPhysics = [];
    window._brickDebris = [];
    window._bricksExploded = false;
    if (brickGrid) {
        brickGrid.innerHTML = '';
        const cols = 14;
        const rows = 7;
        const bw = 820 / cols;
        const bh = 500 / rows;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const brick = document.createElement('div');
                brick.className = 'grid-brick';
                brick.style.left = (c * bw) + 'px';
                brick.style.top = (r * bh) + 'px';
                brick.style.width = bw + 'px';
                brick.style.height = bh + 'px';
                brickGrid.appendChild(brick);
                window._brickPhysics.push({
                    el: brick,
                    x: c * bw, y: r * bh,
                    origX: c * bw, origY: r * bh,
                    vx: 0, vy: 0, vr: 0, rotation: 0,
                    alive: true, scale: 1, opacity: 1,
                    cx: c * bw + bw / 2, cy: r * bh + bh / 2
                });
            }
        }

        // Shockwave listener — explode bricks from cursor position
        brickGrid.style.pointerEvents = 'auto';
        brickGrid.addEventListener('mousemove', function onBrickHover(e) {
            if (window._bricksExploded) return;
            window._bricksExploded = true;
            brickGrid.style.pointerEvents = 'none';

            const rect = brickGrid.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;

            window._brickPhysics.forEach(b => {
                const dx = b.cx - mx;
                const dy = b.cy - my;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const force = Math.max(0, 1 - dist / 600);
                const angle = Math.atan2(dy, dx);
                b.vx = Math.cos(angle) * force * (800 + Math.random() * 600);
                b.vy = Math.sin(angle) * force * (600 + Math.random() * 400) - 200;
                b.vr = (Math.random() - 0.5) * 15;
                // Stagger by distance
                b._delay = dist * 0.002;
                b._timer = 0;
            });

            // Spawn debris sparks per brick
            window._brickPhysics.forEach(b => {
                for (let s = 0; s < 4; s++) {
                    const spark = document.createElement('div');
                    spark.className = 'brick-debris';
                    const sz = 2 + Math.random() * 4;
                    spark.style.width = sz + 'px';
                    spark.style.height = sz + 'px';
                    spark.style.left = b.cx + 'px';
                    spark.style.top = b.cy + 'px';
                    brickGrid.appendChild(spark);
                    window._brickDebris.push({
                        el: spark,
                        x: b.cx, y: b.cy,
                        vx: (Math.random() - 0.5) * 500,
                        vy: (Math.random() - 0.5) * 500 - 100,
                        life: 0.6 + Math.random() * 0.4,
                        opacity: 1
                    });
                }
            });

            // Start physics animation loop
            startBrickPhysicsLoop();
        });
    }

    // Dark ocean plane
    const waterGeo = new THREE.PlaneGeometry(150, 150);
    const waterMat = new THREE.MeshStandardMaterial({
        color: 0x050f24,
        roughness: 0.25,
        metalness: 0.8
    });
    menuWater = new THREE.Mesh(waterGeo, waterMat);
    menuWater.rotation.x = -Math.PI / 2;
    menuWater.position.y = -0.5;
    menuGroup.add(menuWater);

    // Procedural White Sailboat
    menuSailboat = new THREE.Group();
    menuSailboat.position.set(0, 0.4, -15);

    // White Hull
    const hullGeo = new THREE.ConeGeometry(1.2, 4.0, 4);
    hullGeo.rotateX(Math.PI / 2);
    hullGeo.scale(1.0, 0.6, 2.2);
    const whiteMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.1,
        metalness: 0.1,
        flatShading: true
    });
    const hull = new THREE.Mesh(hullGeo, whiteMat);
    hull.castShadow = true;
    menuSailboat.add(hull);

    // Mast
    const mastGeo = new THREE.CylinderGeometry(0.06, 0.06, 4.5, 6);
    const mast = new THREE.Mesh(mastGeo, whiteMat);
    mast.position.set(0, 2.25, -0.2);
    mast.castShadow = true;
    menuSailboat.add(mast);

    // Sails
    const sailShape1 = new THREE.BufferGeometry();
    const sVertices1 = new Float32Array([
        0, 0.5, -0.2,
        0, 4.2, -0.2,
        1.4, 0.8, -0.2
    ]);
    sailShape1.setAttribute('position', new THREE.BufferAttribute(sVertices1, 3));
    sailShape1.computeVertexNormals();
    const sailMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        roughness: 0.4
    });
    const sail1 = new THREE.Mesh(sailShape1, sailMat);
    menuSailboat.add(sail1);

    const sailShape2 = new THREE.BufferGeometry();
    const sVertices2 = new Float32Array([
        0, 0.8, 0.1,
        0, 3.8, 0.1,
        -1.1, 0.9, 0.1
    ]);
    sailShape2.setAttribute('position', new THREE.BufferAttribute(sVertices2, 3));
    sailShape2.computeVertexNormals();
    const sail2 = new THREE.Mesh(sailShape2, sailMat);
    menuSailboat.add(sail2);

    menuGroup.add(menuSailboat);

    // Spawn Hovering Alien UFOs
    const ufoCoords = [
        { x: -7, y: 3.5, z: -18, timeOffset: 0 },
        { x: 7, y: 4.8, z: -21, timeOffset: Math.PI / 2 },
        { x: -2, y: 6.0, z: -25, timeOffset: Math.PI }
    ];
    menuUFOs = [];
    ufoCoords.forEach(c => {
        const ufo = createMenuUFO();
        ufo.position.set(c.x, c.y, c.z);
        ufo.userData = { startY: c.y, timeOffset: c.timeOffset };
        menuGroup.add(ufo);
        menuUFOs.push(ufo);
    });

    // Ant Particle Swarm scooting across ground
    const antGeo = new THREE.BufferGeometry();
    menuAntPositions = new Float32Array(antCount * 3);
    menuAntVelocities = new Float32Array(antCount);

    for (let i = 0; i < antCount; i++) {
        menuAntPositions[i * 3] = (Math.random() - 0.5) * 80;
        menuAntPositions[i * 3 + 1] = -0.4;
        menuAntPositions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 15;
        menuAntVelocities[i] = 4.0 + Math.random() * 6.0;
    }

    antGeo.setAttribute('position', new THREE.BufferAttribute(menuAntPositions, 3));

    const antMat = new THREE.PointsMaterial({
        color: 0xec4899,
        size: 0.15,
        transparent: true,
        opacity: 0.85
    });
    menuAntSwarm = new THREE.Points(antGeo, antMat);
    menuGroup.add(menuAntSwarm);

    // Spawning ponds all around with bubbles
    menuPonds = [];
    const pondLocations = [
        { x: -14, z: -10, r: 2.8 },
        { x: 12, z: -9, r: 2.2 },
        { x: -8, z: -22, r: 2.5 },
        { x: 9, z: -24, r: 3.0 },
        { x: 0, z: -30, r: 3.5 }
    ];
    pondLocations.forEach(loc => {
        const pondGeo = new THREE.CylinderGeometry(loc.r, loc.r, 0.05, 16);
        const pondMat = new THREE.MeshStandardMaterial({
            color: 0x06b6d4,
            emissive: 0x0891b2,
            emissiveIntensity: 1.5,
            transparent: true,
            opacity: 0.65
        });
        const pond = new THREE.Mesh(pondGeo, pondMat);
        pond.position.set(loc.x, -0.45, loc.z);
        menuGroup.add(pond);

        menuPonds.push({
            mesh: pond,
            x: loc.x,
            z: loc.z,
            r: loc.r,
            bubbles: [],
            bubbleTimer: 0
        });
    });

    // Harvester Bunker building at (-9, -0.4, -18)
    const bunkerGroup = new THREE.Group();
    bunkerGroup.position.set(-9, -0.4, -18);

    const wallGeo = new THREE.BoxGeometry(2.0, 1.4, 2.0);
    const bunkerMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.8, roughness: 0.3 });
    const walls = new THREE.Mesh(wallGeo, bunkerMat);
    walls.position.y = 0.7;
    bunkerGroup.add(walls);

    // glowing gate door
    const gateGeo = new THREE.PlaneGeometry(0.8, 1.0);
    const gateMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
    const gate = new THREE.Mesh(gateGeo, gateMat);
    gate.position.set(1.01, 0.5, 0);
    gate.rotation.y = Math.PI / 2;
    bunkerGroup.add(gate);

    menuGroup.add(bunkerGroup);
    harvesterBunker = bunkerGroup;

    // Spawn Flower Patch at (6, -0.4, -18)
    menuFlowers = [];
    const flowerCoords = [
        { x: 6.0, z: -17.5 },
        { x: 6.5, z: -18.5 },
        { x: 5.5, z: -19.0 }
    ];
    flowerCoords.forEach(c => {
        const flower = new THREE.Group();
        flower.position.set(c.x, -0.4, c.z);

        const stalkGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.5, 4);
        const greenMat = new THREE.MeshStandardMaterial({ color: 0x10b981 });
        const stalk = new THREE.Mesh(stalkGeo, greenMat);
        stalk.position.y = 0.25;
        flower.add(stalk);

        const tipGeo = new THREE.ConeGeometry(0.18, 0.3, 4);
        const tipMat = new THREE.MeshStandardMaterial({
            color: 0xec4899,
            emissive: 0xdb2777,
            emissiveIntensity: 1.5
        });
        const tip = new THREE.Mesh(tipGeo, tipMat);
        tip.position.y = 0.45;
        flower.add(tip);

        menuGroup.add(flower);
        menuFlowers.push(flower);
    });

    // Harvester Crawler Robot
    harvesterRobot = new THREE.Group();
    harvesterRobot.position.set(-9, -0.4, -18);

    // body
    const bodyGeo = new THREE.BoxGeometry(0.7, 0.4, 0.5);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.5 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.35;
    harvesterRobot.add(body);

    // arm
    const armGeo = new THREE.BoxGeometry(0.3, 0.08, 0.08);
    const arm = new THREE.Mesh(armGeo, bodyMat);
    arm.position.set(0.3, 0.35, 0);
    harvesterRobot.add(arm);

    // legs
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.2, 4);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x111827 });
    for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(
            (i < 2 ? 0.22 : -0.22),
            0.1,
            (i % 2 === 0 ? 0.2 : -0.2)
        );
        harvesterRobot.add(leg);
    }

    menuGroup.add(harvesterRobot);
    harvesterState = 0;
    harvesterTimer = 0;

    // Menu Light (dimly lit blue moon light)
    const menuLight = new THREE.DirectionalLight(0x1e3a8a, 0.45);
    menuLight.position.set(-10, 25, 15);
    menuGroup.add(menuLight);

    const fireGlow = new THREE.PointLight(0xf97316, 2.2, 18);
    fireGlow.position.set(0, 1.2, -15);
    menuGroup.add(fireGlow);

    // Dimly lit night sky colors
    if (typeof skyboxController !== 'undefined' && skyboxController && skyboxController.uniforms) {
        skyboxController.uniforms.topColor.value.setHex(0x020617);
        skyboxController.uniforms.bottomColor.value.setHex(0x0f172a);
        skyboxController.uniforms.skyCloudColor.value.setHex(0x1e293b);
    }

    if (typeof scene !== 'undefined' && scene) scene.add(menuGroup);

    // Hide main board initially
    if (typeof ground !== 'undefined' && ground) ground.visible = false;
    if (typeof baseGroup !== 'undefined' && baseGroup) baseGroup.visible = false;
    if (window.floraInstancedMeshes) {
        window.floraInstancedMeshes.forEach(mesh => mesh.visible = false);
    }
}

function updateMenuBackground(dt) {
    const time = Date.now() * 0.001;

    if (menuSailboat) {
        menuSailboat.rotation.z = Math.sin(time * 1.5) * 0.035;
        menuSailboat.rotation.x = Math.cos(time * 1.1) * 0.02;
    }

    // Bob and spin hovering UFOs
    menuUFOs.forEach(ufo => {
        ufo.position.y = ufo.userData.startY + Math.sin(time * 2.0 + ufo.userData.timeOffset) * 0.25;
        ufo.rotation.y += dt * 1.8;
    });

    // Ant particle swarm scooting across water
    if (menuAntSwarm) {
        const posAttr = menuAntSwarm.geometry.attributes.position;
        for (let i = 0; i < antCount; i++) {
            menuAntPositions[i * 3] += menuAntVelocities[i] * dt;
            if (menuAntPositions[i * 3] > 40) {
                menuAntPositions[i * 3] = -40;
                menuAntPositions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 15;
            }
            posAttr.setX(i, menuAntPositions[i * 3]);
            posAttr.setZ(i, menuAntPositions[i * 3 + 2]);
        }
        posAttr.needsUpdate = true;
    }

    // Update Ponds (bubbles)
    menuPonds.forEach(p => {
        p.bubbleTimer -= dt;
        if (p.bubbleTimer <= 0) {
            p.bubbleTimer = 0.2 + Math.random() * 0.4;
            const bubbleGeo = new THREE.SphereGeometry(0.06 + Math.random() * 0.06, 4, 4);
            const bubbleMat = new THREE.MeshBasicMaterial({
                color: 0x22d3ee,
                transparent: true,
                opacity: 0.7
            });
            const bubbleMesh = new THREE.Mesh(bubbleGeo, bubbleMat);

            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * p.r * 0.8;
            bubbleMesh.position.set(
                p.x + Math.cos(angle) * dist,
                -0.4,
                p.z + Math.sin(angle) * dist
            );
            menuGroup.add(bubbleMesh);
            p.bubbles.push({
                mesh: bubbleMesh,
                speedY: 0.5 + Math.random() * 0.8,
                life: 1.2
            });
        }

        for (let i = p.bubbles.length - 1; i >= 0; i--) {
            const b = p.bubbles[i];
            b.mesh.position.y += b.speedY * dt;
            b.life -= dt;
            b.mesh.position.x += Math.sin(b.mesh.position.y * 10) * 0.01;
            if (b.life <= 0) {
                menuGroup.remove(b.mesh);
                b.mesh.geometry.dispose();
                b.mesh.material.dispose();
                p.bubbles.splice(i, 1);
            }
        }
    });

    // Animate Harvester Crawler
    if (harvesterRobot) {
        const isMoving = (harvesterState === 0 || harvesterState === 2);
        if (isMoving) {
            harvesterRobot.children.forEach((child, idx) => {
                if (idx >= 2 && idx < 6) {
                    child.rotation.z = Math.sin(time * 15.0 + idx) * 0.3;
                }
            });
        } else {
            harvesterRobot.children.forEach((child, idx) => {
                if (idx >= 2 && idx < 6) child.rotation.z = 0;
            });
        }

        if (harvesterState === 0) {
            const targetX = 5.0;
            const diffX = targetX - harvesterRobot.position.x;
            if (Math.abs(diffX) > 0.1) {
                harvesterRobot.position.x += Math.sign(diffX) * 2.0 * dt;
                harvesterRobot.rotation.y = 0;
            } else {
                harvesterState = 1;
                harvesterTimer = 2.0;
            }
        } else if (harvesterState === 1) {
            harvesterTimer -= dt;
            const armMesh = harvesterRobot.children[1];
            if (armMesh) {
                armMesh.rotation.z = Math.sin(time * 20.0) * 0.4;
            }
            menuFlowers.forEach(f => {
                if (f.scale.x > 0.1) {
                    f.scale.subScalar(dt * 0.45);
                }
            });
            if (harvesterTimer <= 0) {
                harvesterState = 2;
            }
        } else if (harvesterState === 2) {
            const targetX = -9.0;
            const diffX = targetX - harvesterRobot.position.x;
            if (Math.abs(diffX) > 0.1) {
                harvesterRobot.position.x += Math.sign(diffX) * 2.0 * dt;
                harvesterRobot.rotation.y = Math.PI;
            } else {
                harvesterState = 3;
                harvesterTimer = 2.0;
            }
        } else if (harvesterState === 3) {
            harvesterTimer -= dt;
            if (harvesterTimer <= 0) {
                menuFlowers.forEach(f => f.scale.set(1, 1, 1));
                harvesterState = 0;
            }
        }
    }

    // Spawn fire particles
    if (menuSailboat && Math.random() < 0.35) {
        const geo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
        const mat = new THREE.MeshBasicMaterial({
            color: Math.random() < 0.6 ? 0xef4444 : 0xf97316,
            transparent: true,
            opacity: 0.8
        });
        const p = new THREE.Mesh(geo, mat);
        const rx = (Math.random() - 0.5) * 0.6;
        const rz = (Math.random() - 0.5) * 2.8 - 15;
        p.position.set(rx, 0.5, rz);

        const speedY = 1.2 + Math.random() * 1.5;
        const speedX = (Math.random() - 0.5) * 0.6;

        menuGroup.add(p);
        menuFireParticles.push({
            mesh: p,
            velX: speedX,
            velY: speedY,
            life: 1.0
        });
    }

    // Update fire particles
    for (let i = menuFireParticles.length - 1; i >= 0; i--) {
        const p = menuFireParticles[i];
        p.mesh.position.y += p.velY * dt;
        p.mesh.position.x += p.velX * dt;
        p.mesh.scale.multiplyScalar(0.95);
        p.life -= dt;
        if (p.life <= 0) {
            menuGroup.remove(p.mesh);
            p.mesh.geometry.dispose();
            p.mesh.material.dispose();
            menuFireParticles.splice(i, 1);
        }
    }

    // Spawn flying glowing fire arrows
    menuArrowTimer -= dt;
    if (menuArrowTimer <= 0) {
        menuArrowTimer = 0.4 + Math.random() * 0.8;

        const arrowGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.8, 4);
        arrowGeo.rotateX(Math.PI / 2);
        const arrowMat = new THREE.MeshBasicMaterial({ color: 0xff4500 }); // glowing red-orange arrow
        const arrow = new THREE.Mesh(arrowGeo, arrowMat);

        // Add a small glowing yellow tip
        const tipGeo = new THREE.ConeGeometry(0.06, 0.15, 4);
        tipGeo.rotateX(Math.PI / 2);
        const tipMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        const tip = new THREE.Mesh(tipGeo, tipMat);
        tip.position.z = 0.45;
        arrow.add(tip);

        const startX = -20;
        const startY = 5 + Math.random() * 6;
        const startZ = -22 - Math.random() * 10;
        arrow.position.set(startX, startY, startZ);

        arrow.rotation.y = Math.PI / 2.3;
        arrow.rotation.x = -0.15;

        menuGroup.add(arrow);
        menuArrows.push({
            mesh: arrow,
            velX: 25.0 + Math.random() * 10.0,
            velY: -2.0,
            velZ: 1.0,
            life: 2.0
        });
    }

    // Update flying arrows with fire trails
    for (let i = menuArrows.length - 1; i >= 0; i--) {
        const arrow = menuArrows[i];
        const oldPos = arrow.mesh.position.clone();

        arrow.mesh.position.x += arrow.velX * dt;
        arrow.mesh.position.y += arrow.velY * dt;
        arrow.mesh.position.z += arrow.velZ * dt;

        // Spawn fire trail particle
        if (Math.random() < 0.8) {
            const trailGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
            const trailMat = new THREE.MeshBasicMaterial({
                color: Math.random() < 0.5 ? 0xff8c00 : 0xff3300,
                transparent: true,
                opacity: 0.9
            });
            const tr = new THREE.Mesh(trailGeo, trailMat);
            tr.position.copy(oldPos);
            menuGroup.add(tr);

            menuFireParticles.push({
                mesh: tr,
                velX: (Math.random() - 0.5) * 0.4,
                velY: (Math.random() - 0.5) * 0.4,
                life: 0.5
            });
        }

        arrow.life -= dt;
        if (arrow.life <= 0) {
            menuGroup.remove(arrow.mesh);
            arrow.mesh.traverse(c => {
                if (c.geometry) c.geometry.dispose();
                if (c.material) c.material.dispose();
            });
            menuArrows.splice(i, 1);
        }
    }
}

window._backroomsShaderAnimId = null;
window._backroomsSim = null;

window.initBackroomsShader = function() {
    const canvas = document.getElementById('menu-shader-canvas');
    if (!canvas) return;

    const glitchCanvas = document.getElementById('menu-glitch-canvas');
    const glitchCtx = glitchCanvas ? glitchCanvas.getContext('2d') : null;

    // State flags
    let playAudio = true;
    let autoCamera = true;
    let flashlightOn = true;
    let isScaredState = false;

    /* ==========================================
       BACKROOMS REAL-TIME SOUND SYNTHESIZER
       ========================================== */
    class BackroomsSoundSynth {
        constructor() {
            this.ctx = null;
            this.masterVolume = null;
            this.humOsc = null;
            this.buzzOsc = null;
            this.whiteNoise = null;
            this.isActive = false;
        }

        init() {
            if (this.isActive) return;
            try {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
                this.masterVolume = this.ctx.createGain();
                this.masterVolume.gain.setValueAtTime(0.12, this.ctx.currentTime);
                this.masterVolume.connect(this.ctx.destination);

                this.humOsc = this.ctx.createOscillator();
                this.humOsc.type = 'sine';
                this.humOsc.frequency.setValueAtTime(60, this.ctx.currentTime);
                const humVolume = this.ctx.createGain();
                humVolume.gain.setValueAtTime(0.4, this.ctx.currentTime);
                this.humOsc.connect(humVolume).connect(this.masterVolume);

                this.buzzOsc = this.ctx.createOscillator();
                this.buzzOsc.type = 'sawtooth';
                this.buzzOsc.frequency.setValueAtTime(120.3, this.ctx.currentTime);

                const buzzFilter = this.ctx.createBiquadFilter();
                buzzFilter.type = 'lowpass';
                buzzFilter.frequency.setValueAtTime(150, this.ctx.currentTime);

                const buzzVolume = this.ctx.createGain();
                buzzVolume.gain.setValueAtTime(0.08, this.ctx.currentTime);
                this.buzzOsc.connect(buzzFilter).connect(buzzVolume).connect(this.masterVolume);

                const bufferSize = this.ctx.sampleRate * 2;
                const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                const output = noiseBuffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    output[i] = Math.random() * 2 - 1;
                }
                this.whiteNoise = this.ctx.createBufferSource();
                this.whiteNoise.buffer = noiseBuffer;
                this.whiteNoise.loop = true;

                const noiseFilter = this.ctx.createBiquadFilter();
                noiseFilter.type = 'bandpass';
                noiseFilter.frequency.setValueAtTime(8200, this.ctx.currentTime);
                noiseFilter.Q.setValueAtTime(12, this.ctx.currentTime);

                const noiseVolume = this.ctx.createGain();
                noiseVolume.gain.setValueAtTime(0.015, this.ctx.currentTime);

                this.whiteNoise.connect(noiseFilter).connect(noiseVolume).connect(this.masterVolume);

                this.humOsc.start();
                this.buzzOsc.start();
                this.whiteNoise.start();

                this.isActive = true;
                this.updateMuteState();
            } catch (e) {
                console.error("Web Audio Synth failed to launch:", e);
            }
        }

        updateMuteState() {
            if (!this.masterVolume) return;
            this.masterVolume.gain.setValueAtTime(playAudio ? 0.12 : 0, this.ctx.currentTime);
        }

        playFootstep() {
            if (!this.isActive || !playAudio) return;
            try {
                const squishOsc = this.ctx.createOscillator();
                const squishGain = this.ctx.createGain();
                squishOsc.type = 'sine';
                squishOsc.frequency.setValueAtTime(90, this.ctx.currentTime);
                squishOsc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.15);

                const squishFilter = this.ctx.createBiquadFilter();
                squishFilter.type = 'lowpass';
                squishFilter.frequency.setValueAtTime(120, this.ctx.currentTime);

                squishGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
                squishGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

                squishOsc.connect(squishFilter).connect(squishGain).connect(this.masterVolume);
                squishOsc.start();
                squishOsc.stop(this.ctx.currentTime + 0.16);
            } catch (err) {}
        }

        playScareEffect() {
            if (!this.isActive || !playAudio) return;
            try {
                const screechOsc = this.ctx.createOscillator();
                const screechGain = this.ctx.createGain();
                screechOsc.type = 'sawtooth';
                screechOsc.frequency.setValueAtTime(100, this.ctx.currentTime);
                screechOsc.frequency.linearRampToValueAtTime(1400, this.ctx.currentTime + 1.2);

                const screechFilter = this.ctx.createBiquadFilter();
                screechFilter.type = 'bandpass';
                screechFilter.frequency.setValueAtTime(600, this.ctx.currentTime);
                screechFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);

                screechGain.gain.setValueAtTime(1.5, this.ctx.currentTime);
                screechGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1.3);

                screechOsc.connect(screechFilter).connect(screechGain).connect(this.ctx.destination);
                screechOsc.start();
                screechOsc.stop(this.ctx.currentTime + 1.4);
            } catch (err) {}
        }

        stop() {
            if (!this.isActive) return;
            try {
                if (this.humOsc) { this.humOsc.stop(); this.humOsc.disconnect(); }
                if (this.buzzOsc) { this.buzzOsc.stop(); this.buzzOsc.disconnect(); }
                if (this.whiteNoise) { this.whiteNoise.stop(); this.whiteNoise.disconnect(); }
                if (this.ctx) { this.ctx.close(); }
            } catch (e) {}
            this.isActive = false;
            this.ctx = null;
        }
    }

    const SoundSynth = new BackroomsSoundSynth();

    // Store in global ref for clean disposal
    window._backroomsSim = {
        renderer: null,
        scene: null,
        camera: null,
        soundSynth: SoundSynth,
        materials: [],
        geometries: [],
        textures: [],
        listeners: []
    };

    // Setup buttons and panel elements
    const btnAudio = document.getElementById('menu-btn-audio');
    const btnCamera = document.getElementById('menu-btn-camera');
    const btnFlashlight = document.getElementById('menu-btn-flashlight');
    const btnScare = document.getElementById('menu-btn-scare');
    const btnReboot = document.getElementById('menu-btn-reboot');

    const countDisplay = document.getElementById('menu-recording-counter');
    const timeDisplay = document.getElementById('menu-timestamp-time');
    const dateDisplay = document.getElementById('menu-timestamp-date');

    if (dateDisplay) {
        dateDisplay.innerText = "MAR. 12 1991";
    }

    let simStartTime = Date.now();

    const trackListener = (el, type, fn) => {
        if (el) {
            el.addEventListener(type, fn);
            window._backroomsSim.listeners.push({ el, type, fn });
        }
    };

    if (btnAudio) {
        trackListener(btnAudio, 'click', (e) => {
            e.stopPropagation();
            playAudio = !playAudio;
            btnAudio.innerHTML = playAudio ? `<span>🔊</span> MUTE HUM` : `<span>🔇</span> UNMUTE HUM`;
            btnAudio.classList.toggle('bg-red-800/30', !playAudio);
            btnAudio.classList.toggle('border-red-500/40', !playAudio);
            SoundSynth.updateMuteState();
        });
    }

    if (btnCamera) {
        trackListener(btnCamera, 'click', (e) => {
            e.stopPropagation();
            autoCamera = !autoCamera;
            btnCamera.innerHTML = autoCamera ? `<span>🎥</span> AUTO WALK` : `<span>👤</span> INTERACTIVE`;
            btnCamera.classList.toggle('bg-yellow-600/30', autoCamera);
        });
    }

    if (btnFlashlight) {
        trackListener(btnFlashlight, 'click', (e) => {
            e.stopPropagation();
            flashlightOn = !flashlightOn;
            btnFlashlight.innerHTML = flashlightOn ? `<span>🔦</span> FLASHLIGHT ON` : `<span>🔦</span> FLASHLIGHT OFF`;
            btnFlashlight.classList.toggle('bg-red-800/30', !flashlightOn);
            btnFlashlight.classList.toggle('border-red-500/40', !flashlightOn);
            if (cameraFlashlight) cameraFlashlight.visible = flashlightOn;
        });
    }

    // Document interactions to activate audio context
    const handleDocClick = () => {
        if (playAudio) SoundSynth.init();
    };
    trackListener(document, 'click', handleDocClick);
    trackListener(document, 'keydown', handleDocClick);

    // Three.js Setup
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 820;
    const height = rect.height || 500;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: "high-performance" });
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    window._backroomsSim.renderer = renderer;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#1a170f', 0.095);
    window._backroomsSim.scene = scene;

    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 100);
    camera.position.set(4, 1.7, 4);
    window._backroomsSim.camera = camera;

    const trackGeo = g => { window._backroomsSim.geometries.push(g); return g; };
    const trackMat = m => { window._backroomsSim.materials.push(m); return m; };
    const trackTex = t => { window._backroomsSim.textures.push(t); return t; };

    // Procedural Wallpapers
    function generateWallpaperTexture() {
        const wCanvas = document.createElement('canvas');
        wCanvas.width = 512;
        wCanvas.height = 512;
        const ctx = wCanvas.getContext('2d');
        ctx.fillStyle = '#dbcca0';
        ctx.fillRect(0, 0, 512, 512);

        ctx.strokeStyle = '#c5b487';
        ctx.lineWidth = 4;
        for (let i = 0; i < 512; i += 16) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, 512);
            ctx.stroke();
        }

        ctx.strokeStyle = '#dfd2af';
        ctx.lineWidth = 1;
        for (let x = 0; x < 512; x += 32) {
            for (let y = 0; y < 512; y += 32) {
                ctx.beginPath();
                ctx.moveTo(x + 16, y);
                ctx.lineTo(x + 32, y + 16);
                ctx.lineTo(x + 16, y + 32);
                ctx.lineTo(x, y + 16);
                ctx.closePath();
                ctx.stroke();
            }
        }

        ctx.fillStyle = 'rgba(84, 73, 50, 0.25)';
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const radius = Math.random() * 45 + 10;
            const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
            gradient.addColorStop(0, 'rgba(64, 53, 30, 0.35)');
            gradient.addColorStop(0.5, 'rgba(84, 73, 50, 0.15)');
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        const imgData = ctx.getImageData(0, 0, 512, 512);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
            const noise = (Math.random() - 0.5) * 12;
            data[i] = Math.max(0, Math.min(255, data[i] + noise));
            data[i+1] = Math.max(0, Math.min(255, data[i+1] + noise));
            data[i+2] = Math.max(0, Math.min(255, data[i+2] + noise));
        }
        ctx.putImageData(imgData, 0, 0);

        const tex = new THREE.CanvasTexture(wCanvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 1);
        return trackTex(tex);
    }

    function generateCarpetTexture() {
        const cCanvas = document.createElement('canvas');
        cCanvas.width = 256;
        cCanvas.height = 256;
        const ctx = cCanvas.getContext('2d');
        ctx.fillStyle = '#655437';
        ctx.fillRect(0, 0, 256, 256);

        for (let i = 0; i < 20; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const radius = Math.random() * 35 + 5;
            const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
            gradient.addColorStop(0, 'rgba(38, 29, 14, 0.7)');
            gradient.addColorStop(0.5, 'rgba(54, 43, 25, 0.3)');
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = 0; i < 8000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const shade = (Math.random() - 0.5) * 45;
            ctx.fillStyle = `rgba(${90 + shade}, ${78 + shade}, ${55 + shade}, 0.7)`;
            ctx.fillRect(x, y, 1.5, 1.5);
        }

        const tex = new THREE.CanvasTexture(cCanvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        return trackTex(tex);
    }

    function generateCeilingTexture() {
        const ceilCanvas = document.createElement('canvas');
        ceilCanvas.width = 256;
        ceilCanvas.height = 256;
        const ctx = ceilCanvas.getContext('2d');
        ctx.fillStyle = '#dbd9cb';
        ctx.fillRect(0, 0, 256, 256);

        ctx.fillStyle = 'rgba(70, 68, 60, 0.45)';
        for (let i = 0; i < 250; i++) {
            const w = Math.random() * 3 + 1;
            const h = Math.random() * 3 + 1;
            ctx.fillRect(Math.random() * 256, Math.random() * 256, w, h);
        }

        for (let i = 0; i < 4; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const rad = Math.random() * 40 + 10;
            const grad = ctx.createRadialGradient(x, y, 1, x, y, rad);
            grad.addColorStop(0, 'rgba(100, 95, 75, 0.35)');
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.strokeStyle = '#aeaca1';
        ctx.lineWidth = 4;
        ctx.strokeRect(0, 0, 256, 256);

        const tex = new THREE.CanvasTexture(ceilCanvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 1);
        return trackTex(tex);
    }

    const GRID_CELL_SIZE = 4.0;
    const GRID_COUNT = 16;
    const mazeGrid = [];

    function initMazeGrid() {
        for (let x = 0; x < GRID_COUNT; x++) {
            mazeGrid[x] = [];
            for (let z = 0; z < GRID_COUNT; z++) {
                if (x === 0 || x === GRID_COUNT - 1 || z === 0 || z === GRID_COUNT - 1) {
                    mazeGrid[x][z] = 1;
                } else {
                    mazeGrid[x][z] = 0;
                }
            }
        }

        for (let x = 2; x < GRID_COUNT - 2; x += 4) {
            for (let z = 2; z < GRID_COUNT - 2; z += 4) {
                const rnd = Math.sin(x * 12.3 + z * 54.2) * 0.5 + 0.5;
                if (rnd < 0.25) {
                    mazeGrid[x][z] = 1;
                    mazeGrid[x+1][z] = 1;
                } else if (rnd < 0.50) {
                    mazeGrid[x][z] = 1;
                    mazeGrid[x][z+1] = 1;
                } else if (rnd < 0.75) {
                    mazeGrid[x+1][z+1] = 1;
                }
            }
        }
    }

    initMazeGrid();

    const wallTexture = generateWallpaperTexture();
    const wallMaterial = trackMat(new THREE.MeshStandardMaterial({
        map: wallTexture,
        roughness: 0.85,
        metalness: 0.01,
        bumpMap: wallTexture,
        bumpScale: 0.01
    }));

    const carpetTexture = generateCarpetTexture();
    const carpetMaterial = trackMat(new THREE.MeshStandardMaterial({
        map: carpetTexture,
        roughness: 0.98,
        metalness: 0.0,
        bumpMap: carpetTexture,
        bumpScale: 0.005
    }));

    const ceilingTexture = generateCeilingTexture();
    const ceilingMaterial = trackMat(new THREE.MeshStandardMaterial({
        map: ceilingTexture,
        roughness: 0.7,
        metalness: 0.02
    }));

    const lightEmissionMaterial = trackMat(new THREE.MeshBasicMaterial({ color: '#fffaec' }));
    const lightFixtureChassisMaterial = trackMat(new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.5 }));

    const mazeExtent = GRID_COUNT * GRID_CELL_SIZE;
    const floorGeo = trackGeo(new THREE.PlaneGeometry(mazeExtent, mazeExtent));
    floorGeo.rotateX(-Math.PI / 2);
    const floorMesh = new THREE.Mesh(floorGeo, carpetMaterial);
    floorMesh.position.set(mazeExtent/2 - GRID_CELL_SIZE/2, 0, mazeExtent/2 - GRID_CELL_SIZE/2);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    carpetTexture.repeat.set(GRID_COUNT * 4, GRID_COUNT * 4);

    const ceilingGeo = trackGeo(new THREE.PlaneGeometry(mazeExtent, mazeExtent));
    ceilingGeo.rotateX(Math.PI / 2);
    const ceilingMesh = new THREE.Mesh(ceilingGeo, ceilingMaterial);
    ceilingMesh.position.set(mazeExtent/2 - GRID_CELL_SIZE/2, 3.2, mazeExtent/2 - GRID_CELL_SIZE/2);
    ceilingMesh.receiveShadow = true;
    scene.add(ceilingMesh);

    ceilingTexture.repeat.set(GRID_COUNT * 2, GRID_COUNT * 2);

    const wallBoxGeo = trackGeo(new THREE.BoxGeometry(GRID_CELL_SIZE, 3.2, GRID_CELL_SIZE));
    const wallGroup = new THREE.Group();
    scene.add(wallGroup);

    const lightFixtures = [];

    for (let x = 0; x < GRID_COUNT; x++) {
        for (let z = 0; z < GRID_COUNT; z++) {
            if (mazeGrid[x][z] === 1) {
                const wallBox = new THREE.Mesh(wallBoxGeo, wallMaterial);
                wallBox.position.set(x * GRID_CELL_SIZE, 1.6, z * GRID_CELL_SIZE);
                wallBox.castShadow = true;
                wallBox.receiveShadow = true;
                wallGroup.add(wallBox);
            } else {
                if (x % 3 === 0 && z % 3 === 0) {
                    const fixtureGroup = new THREE.Group();
                    fixtureGroup.position.set(x * GRID_CELL_SIZE, 3.14, z * GRID_CELL_SIZE);

                    const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 0.02, 0.8)), lightFixtureChassisMaterial);
                    fixtureGroup.add(chassis);

                    const tubeGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 1.4));
                    tubeGeo.rotateZ(Math.PI / 2);

                    const tube1 = new THREE.Mesh(tubeGeo, lightEmissionMaterial);
                    tube1.position.set(0, -0.02, -0.15);
                    fixtureGroup.add(tube1);

                    const tube2 = new THREE.Mesh(tubeGeo, lightEmissionMaterial);
                    tube2.position.set(0, -0.02, 0.15);
                    fixtureGroup.add(tube2);

                    scene.add(fixtureGroup);
                    lightFixtures.push(fixtureGroup);
                }
            }
        }
    }

    const LIGHT_POOL_SIZE = 4;
    const activeLightsPool = [];

    for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
        const light = new THREE.PointLight('#fffadd', 1.1, 10);
        light.castShadow = true;
        light.shadow.mapSize.width = 256;
        light.shadow.mapSize.height = 256;
        light.shadow.bias = -0.005;
        light.shadow.camera.near = 0.5;
        light.shadow.camera.far = 12;
        scene.add(light);
        activeLightsPool.push(light);
    }

    const globalAmbient = new THREE.AmbientLight('#2b291d', 0.28);
    scene.add(globalAmbient);

    const cameraFlashlight = new THREE.SpotLight('#fffaeb', 1.8, 18, Math.PI / 5, 0.5, 1.0);
    cameraFlashlight.castShadow = true;
    cameraFlashlight.shadow.mapSize.width = 256;
    cameraFlashlight.shadow.mapSize.height = 256;
    cameraFlashlight.shadow.bias = -0.002;
    cameraFlashlight.visible = flashlightOn;
    scene.add(cameraFlashlight);
    scene.add(cameraFlashlight.target);

    const dustCount = 40;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i += 3) {
        dustPositions[i] = (Math.random() - 0.5) * 16;
        dustPositions[i+1] = Math.random() * 3.0;
        dustPositions[i+2] = (Math.random() - 0.5) * 16;
    }
    const dustGeo = trackGeo(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = trackMat(new THREE.PointsMaterial({
        color: '#ffebbd',
        size: 0.035,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending
    }));
    const dustParticles = new THREE.Points(dustGeo, dustMat);
    scene.add(dustParticles);

    function updateDustParticles() {
        const posAttr = dustParticles.geometry.attributes.position;
        for (let i = 0; i < dustCount; i++) {
            const iy = i * 3 + 1;
            posAttr.array[iy] -= 0.005;
            if (posAttr.array[iy] < 0) posAttr.array[iy] = 3.0;
        }
        posAttr.needsUpdate = true;
    }

    class BacteriaMonster {
        constructor() {
            this.mesh = new THREE.Group();
            this.visible = false;
            this.gridX = 0;
            this.gridZ = 0;
            this.twitchTimer = 0;

            const stalkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#090909', roughness: 0.9, metalness: 0.1 }));
            const spineGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 5));
            const spine = new THREE.Mesh(spineGeo, stalkMat);
            spine.position.y = 1.1;
            spine.rotation.z = 0.15;
            this.mesh.add(spine);

            this.limbs = [];
            const legCount = 5;
            for (let i = 0; i < legCount; i++) {
                const limbGroup = new THREE.Group();
                limbGroup.position.set(0, 0.4 + i * 0.4, 0);

                const segment1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 1.1)), stalkMat);
                segment1.position.y = 0.5;
                segment1.rotation.z = (Math.random() - 0.5) * 1.5;
                segment1.rotation.x = (Math.random() - 0.5) * 1.5;
                limbGroup.add(segment1);

                const segment2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.9)), stalkMat);
                segment2.position.set(0, 1.0, 0);
                segment2.rotation.z = (Math.random() - 0.5) * 2.0;
                segment1.add(segment2);

                this.mesh.add(limbGroup);
                this.limbs.push({ mesh: limbGroup, baseRotX: limbGroup.rotation.x, baseRotZ: limbGroup.rotation.z });
            }

            const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 4, 4)), stalkMat);
            head.position.set(0.1, 2.1, 0);
            this.mesh.add(head);

            scene.add(this.mesh);
            this.mesh.visible = false;
        }

        spawn() {
            const playerX = Math.round(camera.position.x / GRID_CELL_SIZE);
            const playerZ = Math.round(camera.position.z / GRID_CELL_SIZE);

            let spawned = false;
            let attempts = 0;
            while (!spawned && attempts < 50) {
                const testX = Math.floor(Math.random() * (GRID_COUNT - 4)) + 2;
                const testZ = Math.floor(Math.random() * (GRID_COUNT - 4)) + 2;

                const dist = Math.sqrt((testX - playerX)**2 + (testZ - playerZ)**2);
                if (dist > 3 && dist < 8 && mazeGrid[testX][testZ] === 0) {
                    this.gridX = testX;
                    this.gridZ = testZ;
                    this.mesh.position.set(testX * GRID_CELL_SIZE, 0, testZ * GRID_CELL_SIZE);
                    this.mesh.visible = true;
                    this.visible = true;
                    spawned = true;
                    lightsFlickerTrigger = 15;
                }
                attempts++;
            }
        }

        update(delta) {
            if (!this.visible) return;

            this.twitchTimer += delta * 20;

            this.limbs.forEach((l, idx) => {
                l.mesh.rotation.x = l.baseRotX + Math.sin(this.twitchTimer + idx) * 0.18;
                l.mesh.rotation.z = l.baseRotZ + Math.cos(this.twitchTimer * 1.5 + idx) * 0.15;
            });

            const distToPlayer = camera.position.distanceTo(this.mesh.position);
            this.mesh.lookAt(new THREE.Vector3(camera.position.x, 0, camera.position.z));

            if (distToPlayer < 8.0) {
                if (!isScaredState) {
                    lightsFlickerTrigger = 25;
                    if (Math.random() < 0.08) lightsFlickerTrigger = 60;
                }
            }

            if (distToPlayer < 2.0) {
                triggerJumpScare();
            }
        }

        despawn() {
            this.visible = false;
            this.mesh.visible = false;
        }
    }

    const Enemy = new BacteriaMonster();

    if (btnScare) {
        trackListener(btnScare, 'click', (e) => {
            e.stopPropagation();
            Enemy.spawn();
        });
    }

    const playerPos = camera.position;
    let yaw = 0;
    let pitch = 0;

    let moveTimer = 0;
    let footstepCooldown = 0;
    let lightsFlickerTrigger = 0;

    let aiTargetCellX = 4;
    let aiTargetCellZ = 4;
    let aiHeadingAngle = 0;
    let aiState = "WALKING";
    let aiLastCellX = -1;
    let aiLastCellZ = -1;

    const keys = {};

    trackListener(window, 'keydown', (e) => {
        if ((typeof gameState === 'undefined' || gameState.inMenu) && !autoCamera) {
            keys[e.key.toLowerCase()] = true;
        }
    });
    trackListener(window, 'keyup', (e) => {
        if ((typeof gameState === 'undefined' || gameState.inMenu) && !autoCamera) {
            keys[e.key.toLowerCase()] = false;
        }
    });

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    trackListener(canvas, 'mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    trackListener(window, 'mousemove', (e) => {
        if (!isDragging || autoCamera || (typeof gameState !== 'undefined' && !gameState.inMenu)) return;
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;

        yaw -= deltaX * 0.0035;
        pitch -= deltaY * 0.0035;
        pitch = Math.max(-Math.PI / 3.2, Math.min(Math.PI / 3.2, pitch));

        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    trackListener(window, 'mouseup', () => { isDragging = false; });

    function checkCollisions(pos, radius = 0.55) {
        const px = pos.x;
        const pz = pos.z;

        const cx = Math.round(px / GRID_CELL_SIZE);
        const cz = Math.round(pz / GRID_CELL_SIZE);

        for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
                const cellX = cx + dx;
                const cellZ = cz + dz;

                if (cellX < 0 || cellX >= GRID_COUNT || cellZ < 0 || cellZ >= GRID_COUNT || mazeGrid[cellX][cellZ] === 1) {
                    const minX = cellX * GRID_CELL_SIZE - GRID_CELL_SIZE / 2;
                    const maxX = cellX * GRID_CELL_SIZE + GRID_CELL_SIZE / 2;
                    const minZ = cellZ * GRID_CELL_SIZE - GRID_CELL_SIZE / 2;
                    const maxZ = cellZ * GRID_CELL_SIZE + GRID_CELL_SIZE / 2;

                    const closestX = Math.max(minX, Math.min(px, maxX));
                    const closestZ = Math.max(minZ, Math.min(pz, maxZ));

                    const diffX = px - closestX;
                    const diffZ = pz - closestZ;
                    const dist = Math.sqrt(diffX*diffX + diffZ*diffZ);

                    if (dist < radius) {
                        if (dist === 0) continue;
                        const push = radius - dist;
                        pos.x += (diffX / dist) * push;
                        pos.z += (diffZ / dist) * push;
                    }
                }
            }
        }
    }

    function getAvailableDirections(cx, cz) {
        const options = [];
        if (mazeGrid[cx + 1]?.[cz] === 0) options.push({ x: cx + 1, z: cz, angle: -Math.PI / 2 });
        if (mazeGrid[cx - 1]?.[cz] === 0) options.push({ x: cx - 1, z: cz, angle: Math.PI / 2 });
        if (mazeGrid[cx]?.[cz + 1] === 0) options.push({ x: cx, z: cz + 1, angle: 0 });
        if (mazeGrid[cx]?.[cz - 1] === 0) options.push({ x: cx, z: cz - 1, angle: Math.PI });
        return options;
    }

    function runAutoWanderAI(delta) {
        const cx = Math.round(playerPos.x / GRID_CELL_SIZE);
        const cz = Math.round(playerPos.z / GRID_CELL_SIZE);

        if (aiState === "WALKING") {
            const targetXWorld = aiTargetCellX * GRID_CELL_SIZE;
            const targetZWorld = aiTargetCellZ * GRID_CELL_SIZE;

            const distanceToTarget = Math.sqrt((playerPos.x - targetXWorld)**2 + (playerPos.z - targetZWorld)**2);

            if (distanceToTarget < 0.2) {
                aiState = "DECIDING";
            } else {
                const speed = 1.35;
                playerPos.x += Math.sin(aiHeadingAngle) * speed * delta;
                playerPos.z += Math.cos(aiHeadingAngle) * speed * delta;
                yaw += (aiHeadingAngle - yaw) * 3.0 * delta;
            }
        } else if (aiState === "DECIDING") {
            const dirs = getAvailableDirections(cx, cz);
            const filteredDirs = dirs.filter(d => d.x !== aiLastCellX || d.z !== aiLastCellZ);
            const chosen = filteredDirs.length > 0
                ? filteredDirs[Math.floor(Math.random() * filteredDirs.length)]
                : dirs[Math.floor(Math.random() * dirs.length)];

            if (chosen) {
                aiLastCellX = cx;
                aiLastCellZ = cz;
                aiTargetCellX = chosen.x;
                aiTargetCellZ = chosen.z;
                aiHeadingAngle = chosen.angle;
                aiState = "WALKING";
            } else {
                aiTargetCellX = 4;
                aiTargetCellZ = 4;
                aiState = "WALKING";
            }
        }

        const time = Date.now() * 0.0012;
        const lookBreathingSwayX = Math.sin(time * 0.7) * 0.12 + Math.cos(time * 1.5) * 0.05;
        const lookBreathingSwayY = Math.cos(time * 0.5) * 0.15;

        pitch = -0.06 + lookBreathingSwayX;
        yaw += lookBreathingSwayY * delta;
    }

    function triggerJumpScare() {
        if (isScaredState) return;
        isScaredState = true;

        SoundSynth.playScareEffect();
        const glitchText = document.getElementById('menu-glitch-text');
        if (glitchText) glitchText.style.display = "block";

        let glitchTicks = 0;
        const scareTimer = setInterval(() => {
            lightsFlickerTrigger = 100;
            glitchTicks++;
            if (glitchTicks > 30) {
                clearInterval(scareTimer);
                if (glitchText) glitchText.style.display = "none";
                Enemy.despawn();
                const sigLost = document.getElementById('menu-signal-lost');
                if (sigLost) sigLost.style.display = "flex";
            }
        }, 50);
    }

    if (btnReboot) {
        trackListener(btnReboot, 'click', (e) => {
            e.stopPropagation();
            const sigLost = document.getElementById('menu-signal-lost');
            if (sigLost) sigLost.style.display = "none";
            isScaredState = false;

            playerPos.set(4, 1.7, 4);
            yaw = 0;
            pitch = 0;
            aiTargetCellX = 4;
            aiTargetCellZ = 4;
            aiState = "WALKING";
        });
    }

    let lastTime = performance.now();

    function drawGlitchScreen(ctx, w, h) {
        if (!ctx) return;
        if (Math.random() < 0.08) {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            for (let i = 0; i < 5; i++) {
                const y = Math.random() * h;
                const lineH = Math.random() * 4 + 1;
                ctx.fillRect(0, y, w, lineH);
            }
            if (Math.random() < 0.3) {
                ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
                ctx.fillRect(Math.random() * w * 0.1, Math.random() * h, w * 0.8, Math.random() * 10);
                ctx.fillStyle = 'rgba(0, 0, 255, 0.2)';
                ctx.fillRect(Math.random() * w * 0.1, Math.random() * h, w * 0.8, Math.random() * 10);
            }
        } else {
            ctx.clearRect(0, 0, w, h);
        }
    }

    const recordingTimeStart = Date.now();

    function render(time) {
        if (canvas.clientWidth === 0 || canvas.clientHeight === 0) {
            window._backroomsShaderAnimId = requestAnimationFrame(render);
            return;
        }
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        }

        if (glitchCanvas && (glitchCanvas.width !== w || glitchCanvas.height !== h)) {
            glitchCanvas.width = w;
            glitchCanvas.height = h;
        }

        const delta = Math.min((performance.now() - lastTime) / 1000, 0.1);
        lastTime = performance.now();

        let isMoving = false;
        if (!isScaredState && (typeof gameState === 'undefined' || gameState.inMenu)) {
            if (autoCamera) {
                runAutoWanderAI(delta);
                isMoving = true;
            } else {
                const speed = 1.45;
                const moveVector = new THREE.Vector3();

                if (keys['w']) { moveVector.z -= 1; isMoving = true; }
                if (keys['s']) { moveVector.z += 1; isMoving = true; }
                if (keys['a']) { moveVector.x -= 1; isMoving = true; }
                if (keys['d']) { moveVector.x += 1; isMoving = true; }

                moveVector.normalize();
                moveVector.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
                playerPos.add(moveVector.multiplyScalar(speed * delta));
            }

            checkCollisions(playerPos);
        }

        if (isMoving && !isScaredState) {
            moveTimer += delta * 7.5;
            const bobY = Math.abs(Math.sin(moveTimer)) * 0.085;
            camera.position.y = 1.65 + bobY;
            camera.rotation.z = Math.sin(moveTimer * 0.5) * 0.02;

            footstepCooldown -= delta;
            if (Math.sin(moveTimer) > 0.9 && footstepCooldown <= 0) {
                SoundSynth.playFootstep();
                footstepCooldown = 0.35;
            }
        } else {
            moveTimer += delta * 1.5;
            camera.position.y = 1.7 + Math.sin(moveTimer) * 0.025;
            camera.rotation.z = Math.sin(moveTimer * 0.5) * 0.005;
        }

        camera.rotation.set(0, 0, 0);
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;

        cameraFlashlight.position.copy(camera.position);
        const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        cameraFlashlight.target.position.copy(camera.position).add(dir);

        if (flashlightOn && Math.random() < 0.004) {
            cameraFlashlight.intensity = Math.random() * 0.5 + 0.3;
            setTimeout(() => { cameraFlashlight.intensity = 1.8; }, Math.random() * 150);
        }

        const sortedFixtures = lightFixtures.map(fixture => {
            return {
                fixture: fixture,
                dist: playerPos.distanceTo(fixture.position)
            };
        }).sort((a, b) => a.dist - b.dist);

        for (let i = 0; i < LIGHT_POOL_SIZE; i++) {
            const targetLight = activeLightsPool[i];
            if (sortedFixtures[i] && sortedFixtures[i].dist < 18) {
                targetLight.position.copy(sortedFixtures[i].fixture.position).add(new THREE.Vector3(0, -0.1, 0));

                if (lightsFlickerTrigger > 0) {
                    targetLight.intensity = Math.random() < (lightsFlickerTrigger / 100) ? 0.0 : 1.1;
                } else {
                    if (Math.random() < 0.001) {
                        targetLight.intensity = 0.05;
                        setTimeout(() => { targetLight.intensity = 1.1; }, Math.random() * 200 + 50);
                    } else {
                        targetLight.intensity = 1.1;
                    }
                }
            } else {
                targetLight.intensity = 0;
            }
        }

        if (lightsFlickerTrigger > 0) {
            lightsFlickerTrigger--;
        }

        updateDustParticles();
        Enemy.update(delta);

        renderer.render(scene, camera);

        if (glitchCtx) {
            drawGlitchScreen(glitchCtx, w, h);
        }

        if (countDisplay && timeDisplay) {
            const elapsed = Math.floor((Date.now() - recordingTimeStart) / 1000);
            const hrs = Math.floor(elapsed / 3600);
            const mins = Math.floor((elapsed % 3600) / 60);
            const secs = elapsed % 60;
            countDisplay.innerText = `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

            const now = new Date();
            timeDisplay.innerText = `AM ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        }

        window._backroomsShaderAnimId = requestAnimationFrame(render);
    }

    window._backroomsShaderAnimId = requestAnimationFrame(render);
};

function clearMenuBackground() {
    if (window._backroomsShaderAnimId) {
        cancelAnimationFrame(window._backroomsShaderAnimId);
        window._backroomsShaderAnimId = null;
    }

    const sim = window._backroomsSim;
    if (sim) {
        if (sim.soundSynth) {
            sim.soundSynth.stop();
        }
        if (sim.listeners) {
            sim.listeners.forEach(({ el, type, fn }) => {
                try {
                    el.removeEventListener(type, fn);
                } catch (e) {}
            });
        }
        if (sim.renderer) {
            sim.renderer.dispose();
        }
        if (sim.materials) {
            sim.materials.forEach(m => m.dispose());
        }
        if (sim.geometries) {
            sim.geometries.forEach(g => g.dispose());
        }
        if (sim.textures) {
            sim.textures.forEach(t => t.dispose());
        }
        window._backroomsSim = null;
    }

    const controlsPanel = document.getElementById('backrooms-menu-controls');
    if (controlsPanel) controlsPanel.style.display = 'none';

    if (typeof scene !== 'undefined' && scene) scene.remove(menuGroup);
    menuGroup.traverse(child => {
        if (child.isMesh || child.isPoints) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                else child.material.dispose();
            }
        }
    });
    menuFireParticles = [];
    menuArrows = [];
    menuUFOs = [];
    menuAntSwarm = null;

    menuPonds.forEach(p => {
        p.bubbles.forEach(b => {
            b.mesh.geometry.dispose();
            b.mesh.material.dispose();
        });
    });
    menuPonds = [];

    if (harvesterBunker) harvesterBunker = null;
    if (harvesterRobot) harvesterRobot = null;
    menuFlowers = [];

    // Show main board
    if (typeof ground !== 'undefined' && ground) ground.visible = true;
    if (typeof baseGroup !== 'undefined' && baseGroup) baseGroup.visible = true;
    if (window.floraInstancedMeshes) {
        window.floraInstancedMeshes.forEach(mesh => mesh.visible = true);
    }
}
