const obstacleMeshes = [];
const lakeMeshes = [];

function createLowPolyTree() {
    return createLowPolyRock();
}

// Evolved Geode Rock with Crystalline Outcroppings
function createLowPolyRock() {
    const group = new THREE.Group();

    // 1. Base Rock Formation (darker, more rugged)
    const rockGeo = new THREE.DodecahedronGeometry(0.7 + Math.random() * 0.4, 1);
    const rockMat = new THREE.MeshStandardMaterial({
        color: 0x111827, // Darker slate/basalt color
        roughness: 0.85,
        metalness: 0.1,
        flatShading: false
    });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.castShadow = true;
    rock.position.y = 0.45;
    rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    group.add(rock);

    // 2. Crystalline Outcroppings
    const crystalColors = [0x10b981, 0x38bdf8, 0xa855f7];
    const crystalColor = crystalColors[Math.floor(Math.random() * crystalColors.length)];
    const crystalMat = new THREE.MeshStandardMaterial({
        color: crystalColor,
        emissive: crystalColor,
        emissiveIntensity: 0.7,
        roughness: 0.1,
        metalness: 0.8,
        transparent: true,
        opacity: 0.9
    });
    const crystalGeo = new THREE.OctahedronGeometry(0.1 + Math.random() * 0.08, 0);

    for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.set((Math.random() - 0.5) * 0.8, 0.4 + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.8);
        crystal.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        group.add(crystal);
    }

    // 3. Add a soft glow
    const light = new THREE.PointLight(crystalColor, 0.6, 3.0);
    light.position.y = 0.6;
    group.add(light);

    return group;
}

// Bioluminescent Jungle Plant (Smooth & Detailed)
function createBioPlant() {
    const plant = new THREE.Group();
    const stemGeo = new THREE.CylinderGeometry(0.03, 0.04, 0.65, 8);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = 0.3;
    plant.add(stem);

    // Smooth glowing bulb
    const bulbGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const colors = [0xec4899, 0xa855f7, 0x10b981];
    const randColor = colors[Math.floor(Math.random()*colors.length)];
    const bulbMat = new THREE.MeshBasicMaterial({ color: randColor });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.y = 0.62;
    plant.add(bulb);

    // Sprout leaves radiating from stem base
    const leafGeo = new THREE.BoxGeometry(0.24, 0.015, 0.08);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.9 });
    for (let i = 0; i < 4; i++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.set(Math.cos(i * Math.PI/2)*0.11, 0.05, Math.sin(i * Math.PI/2)*0.11);
        leaf.rotation.y = i * Math.PI/2;
        leaf.rotation.z = 0.25;
        plant.add(leaf);
    }

    const light = new THREE.PointLight(randColor, 0.5, 2.5);
    light.position.y = 0.62;
    plant.add(light);

    return plant;
}

/* Martian Biome Obstacle Synthesizers (Columns, Boulders & Carbon Vents) */
function createMartianFort() {
    const group = new THREE.Group();

    // 1. Armored bunker base (Sloped industrial look)
    const baseGeo = new THREE.CylinderGeometry(0.72, 0.9, 0.65, 8);
    const baseMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b, // slate grey metal
        roughness: 0.45,
        metalness: 0.8
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.325;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // 2. Extra sloped armor plates surrounding base
    const plateGeo = new THREE.BoxGeometry(0.48, 0.55, 0.06);
    const plateMat = new THREE.MeshStandardMaterial({
        color: 0x7c2d12, // rusted Martian copper
        roughness: 0.35,
        metalness: 0.7
    });
    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const plate = new THREE.Mesh(plateGeo, plateMat);
        plate.position.set(Math.cos(angle) * 0.82, 0.275, Math.sin(angle) * 0.82);
        plate.rotation.y = -angle + Math.PI/2;
        plate.rotation.x = 0.18; // slightly sloped
        plate.castShadow = true;
        group.add(plate);
    }

    // 3. Central defense dome
    const domeGeo = new THREE.SphereGeometry(0.38, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.3,
        metalness: 0.9
    });
    const domeGroup = new THREE.Group();
    domeGroup.position.y = 0.65;

    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.castShadow = true;
    domeGroup.add(dome);

    // 4. Dual defense barrels
    const barrelGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.45, 8);
    barrelGeo.rotateX(Math.PI / 2);
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.95, roughness: 0.15 });

    const barrelL = new THREE.Mesh(barrelGeo, steelMat);
    barrelL.position.set(-0.1, 0.12, 0.22);
    barrelL.castShadow = true;
    domeGroup.add(barrelL);

    const barrelR = barrelL.clone();
    barrelR.position.x = 0.1;
    domeGroup.add(barrelR);
    group.add(domeGroup);

    // 5. Dual side solar panels
    const solarMat = new THREE.MeshStandardMaterial({
        color: 0x082f49, // deep reflective blue
        roughness: 0.05,
        metalness: 0.9,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.2
    });
    const panelSupportGeo = new THREE.BoxGeometry(0.04, 0.04, 0.35);
    const panelGridGeo = new THREE.BoxGeometry(0.42, 0.02, 0.62);

    for (let side of [-1, 1]) {
        const wingGroup = new THREE.Group();
        wingGroup.position.set(side * 0.95, 0.4, 0);

        const support = new THREE.Mesh(panelSupportGeo, baseMat);
        support.position.x = -side * 0.15;
        support.rotation.z = side * 0.25;
        wingGroup.add(support);

        const grid = new THREE.Mesh(panelGridGeo, solarMat);
        grid.rotation.z = side * 0.4;
        grid.rotation.y = 0.15;
        grid.castShadow = true;
        wingGroup.add(grid);

        group.add(wingGroup);
    }

    // 6. Blinking warning beacon and point light
    const beaconGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.1, 6);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = 0.42;
    domeGroup.add(beacon);

    const beaconLight = new THREE.PointLight(0xef4444, 0.8, 4.0);
    beaconLight.position.y = 0.5;
    domeGroup.add(beaconLight);

    group.userData = {
        update: (dt) => {
            const time = Date.now() * 0.001;
            // Slow sweep back and forth
            domeGroup.rotation.y = Math.sin(time * 0.7) * 0.6;
            // Flashing red warning light
            beaconLight.intensity = (Math.floor(time * 2.5) % 2 === 0) ? 1.4 : 0.15;
        }
    };

    group.scale.set(0.9 + Math.random()*0.15, 0.9 + Math.random()*0.15, 0.9 + Math.random()*0.15);
    return group;
}

function createScrapBarricade() {
    const group = new THREE.Group();

    // 1. Two side industrial poles
    const postGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8);
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.3 });

    const postL = new THREE.Mesh(postGeo, darkSteelMat);
    postL.position.set(-0.75, 0.475, 0);
    postL.castShadow = true;
    group.add(postL);

    const postR = postL.clone();
    postR.position.x = 0.75;
    group.add(postR);

    // 2. Overlapping debris plates
    const plate1Geo = new THREE.BoxGeometry(0.85, 0.58, 0.05);
    const plate1Mat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75, metalness: 0.6 }); // rusted brown
    const plate1 = new THREE.Mesh(plate1Geo, plate1Mat);
    plate1.position.set(-0.25, 0.35, 0.04);
    plate1.rotation.set(0.12, 0.15, 0.08);
    plate1.castShadow = true;
    plate1.receiveShadow = true;
    group.add(plate1);

    const plate2Geo = new THREE.BoxGeometry(0.92, 0.62, 0.04);
    const plate2Mat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8, metalness: 0.55 }); // dark rust oxide
    const plate2 = new THREE.Mesh(plate2Geo, plate2Mat);
    plate2.position.set(0.28, 0.38, -0.04);
    plate2.rotation.set(-0.08, -0.18, -0.06);
    plate2.castShadow = true;
    plate2.receiveShadow = true;
    group.add(plate2);

    // 3. Diagonal strut brace
    const strutGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6);
    strutGeo.rotateZ(Math.PI / 3);
    const strut = new THREE.Mesh(strutGeo, darkSteelMat);
    strut.position.set(0.1, 0.45, 0.08);
    strut.castShadow = true;
    group.add(strut);

    // 4. Glowing laser security beam between posts
    const laserGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.48, 6);
    laserGeo.rotateZ(Math.PI / 2);
    const laserMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4, // Glowing Cyan Laser
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
    });
    const laser = new THREE.Mesh(laserGeo, laserMat);
    laser.position.set(0, 0.78, 0);
    group.add(laser);

    group.userData = {
        update: (dt) => {
            // Pulsing cyber barrier intensity
            const time = Date.now() * 0.001;
            laserMat.opacity = 0.5 + Math.sin(time * 15.0) * 0.3;
        }
    };

    group.scale.set(0.95 + Math.random()*0.15, 0.95 + Math.random()*0.15, 0.95 + Math.random()*0.15);
    return group;
}

function createMartianLog() {
    const group = new THREE.Group();

    // 1. Organic petrified log in three connected segments
    const petrifiedBarkMat = new THREE.MeshStandardMaterial({
        color: 0x431407, // scorched fossilized wood
        roughness: 0.98,
        flatShading: true
    });

    const seg1Geo = new THREE.CylinderGeometry(0.2, 0.25, 0.75, 6);
    seg1Geo.rotateZ(Math.PI / 2);
    const seg1 = new THREE.Mesh(seg1Geo, petrifiedBarkMat);
    seg1.position.set(-0.35, 0.22, 0.05);
    seg1.rotation.y = 0.15;
    seg1.castShadow = true;
    seg1.receiveShadow = true;
    group.add(seg1);

    const seg2Geo = new THREE.CylinderGeometry(0.16, 0.2, 0.75, 6);
    seg2Geo.rotateZ(Math.PI / 2.1);
    const seg2 = new THREE.Mesh(seg2Geo, petrifiedBarkMat);
    seg2.position.set(0.32, 0.2, -0.05);
    seg2.rotation.y = -0.22;
    seg2.castShadow = true;
    seg2.receiveShadow = true;
    group.add(seg2);

    // 2. Splintered hollow branch
    const branchGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.45, 5);
    const branch = new THREE.Mesh(branchGeo, petrifiedBarkMat);
    branch.position.set(-0.25, 0.38, -0.15);
    branch.rotation.set(0.6, 0.3, -0.5);
    branch.castShadow = true;
    group.add(branch);

    // 3. Protruding glowing crystal pods
    const crystalGeo = new THREE.DodecahedronGeometry(0.065);
    const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x10b981, // Glowing emerald lichen/crystal
        emissive: 0x059669,
        emissiveIntensity: 0.9,
        roughness: 0.1,
        metalness: 0.8
    });

    const crystals = [];
    const posOffsets = [
        { x: -0.15, y: 0.34, z: 0.12 },
        { x: 0.2, y: 0.3, z: 0.08 },
        { x: 0.45, y: 0.26, z: -0.12 }
    ];

    posOffsets.forEach(offset => {
        const crys = new THREE.Mesh(crystalGeo, crystalMat);
        crys.position.copy(offset);
        crys.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        group.add(crys);
        crystals.push(crys);
    });

    group.userData = {
        update: (dt) => {
            const time = Date.now() * 0.001;
            crystalMat.emissiveIntensity = 0.6 + Math.sin(time * 3.8) * 0.35;
        }
    };

    group.scale.set(0.9 + Math.random()*0.25, 0.9 + Math.random()*0.25, 0.9 + Math.random()*0.25);
    return group;
}

function createMartianColumn() {
    const group = new THREE.Group();

    // 1. Industrial hexagonal base plate
    const basePlateGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.18, 6);
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.88, roughness: 0.3 });
    const base = new THREE.Mesh(basePlateGeo, darkSteelMat);
    base.position.y = 0.09;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // 2. Central stone column core (Martian basalt obelisk)
    const coreGeo = new THREE.CylinderGeometry(0.24, 0.28, 1.85, 6);
    const coreMat = new THREE.MeshStandardMaterial({
        color: 0x18181b, // scorched black basalt
        roughness: 0.95,
        flatShading: true
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.y = 0.925;
    core.castShadow = true;
    core.receiveShadow = true;
    group.add(core);

    // 3. Steel reinforcing cage (four vertical support bars)
    const barGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.8, 4);
    const bars = [];
    for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI/4;
        const bar = new THREE.Mesh(barGeo, darkSteelMat);
        bar.position.set(Math.cos(angle) * 0.32, 0.9, Math.sin(angle) * 0.32);
        bar.castShadow = true;
        group.add(bar);
    }

    // 4. Rotating containment cyber-rings
    const ringGeo = new THREE.TorusGeometry(0.36, 0.032, 6, 16);
    ringGeo.rotateX(Math.PI / 2);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.92, roughness: 0.25 });

    const ring1 = new THREE.Mesh(ringGeo, brassMat);
    ring1.position.y = 0.6;
    group.add(ring1);

    const ring2 = new THREE.Mesh(ringGeo, brassMat);
    ring2.position.y = 1.35;
    group.add(ring2);

    // 5. Levitating glowing power core at the summit
    const energyCoreGeo = new THREE.DodecahedronGeometry(0.16);
    const energyCoreMat = new THREE.MeshStandardMaterial({
        color: 0xeab308, // amber warning core
        emissive: 0xd97706,
        emissiveIntensity: 1.0,
        roughness: 0.1,
        metalness: 0.9
    });
    const energyCore = new THREE.Mesh(energyCoreGeo, energyCoreMat);
    energyCore.position.y = 2.05;
    group.add(energyCore);

    const glowLight = new THREE.PointLight(0xd97706, 1.2, 5.0);
    glowLight.position.y = 2.1;
    group.add(glowLight);

    group.userData = {
        update: (dt) => {
            const time = Date.now() * 0.001;
            // Bobbing levitating core
            energyCore.position.y = 2.02 + Math.sin(time * 3.2) * 0.08;
            energyCore.rotation.y += dt * 1.6;
            energyCore.rotation.z += dt * 0.7;

            // Spin rings in opposite directions
            ring1.rotation.y += dt * 0.9;
            ring2.rotation.y -= dt * 1.2;

            // Pulsating glow intensity
            energyCoreMat.emissiveIntensity = 0.7 + Math.sin(time * 3.2) * 0.4;
            glowLight.intensity = 0.9 + Math.sin(time * 3.2) * 0.45;
        }
    };

    group.scale.set(0.9 + Math.random()*0.25, 0.9 + Math.random()*0.25, 0.9 + Math.random()*0.25);
    return group;
}

function createMartianBoulder() {
    const group = new THREE.Group();

    // 1. Cluster of three intersecting faceted rocks
    const slateMat = new THREE.MeshStandardMaterial({
        color: 0x431407, // scorched oxide rock red-brown
        roughness: 0.9,
        flatShading: true
    });

    const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6), slateMat);
    rock1.position.y = 0.42;
    rock1.rotation.set(0.2, 0.5, 0.1);
    rock1.castShadow = true;
    rock1.receiveShadow = true;
    group.add(rock1);

    const rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42), slateMat);
    rock2.position.set(0.45, 0.28, -0.2);
    rock2.rotation.set(0.8, -0.4, 0.6);
    rock2.castShadow = true;
    rock2.receiveShadow = true;
    group.add(rock2);

    const rock3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3), slateMat);
    rock3.position.set(-0.4, 0.2, 0.35);
    rock3.rotation.set(-0.5, 0.3, -0.8);
    rock3.castShadow = true;
    rock3.receiveShadow = true;
    group.add(rock3);

    // 2. Protruding sharp cybernetic crystals
    const crystalGeo = new THREE.OctahedronGeometry(0.12, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x8b5cf6, // Glowing dark violet crystals
        emissive: 0x7c3aed,
        emissiveIntensity: 1.1,
        roughness: 0.15,
        metalness: 0.8
    });

    const crystalOffsets = [
        { pos: new THREE.Vector3(-0.15, 0.62, 0.18), rot: new THREE.Euler(0.4, 0.2, -0.5) },
        { pos: new THREE.Vector3(0.18, 0.58, -0.22), rot: new THREE.Euler(-0.6, 0.5, 0.3) },
        { pos: new THREE.Vector3(0.55, 0.38, 0.12), rot: new THREE.Euler(0.2, -0.8, 0.6) }
    ];

    crystalOffsets.forEach(cAttr => {
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        crystal.position.copy(cAttr.pos);
        crystal.rotation.copy(cAttr.rot);
        crystal.castShadow = true;
        group.add(crystal);
    });

    // 3. Local ambient point light matching crystal hue
    const crystalLight = new THREE.PointLight(0x7c3aed, 0.8, 3.5);
    crystalLight.position.set(0, 0.6, 0);
    group.add(crystalLight);

    group.userData = {
        update: (dt) => {
            const time = Date.now() * 0.001;
            crystalMat.emissiveIntensity = 0.7 + Math.sin(time * 2.8) * 0.45;
            crystalLight.intensity = 0.5 + Math.sin(time * 2.8) * 0.35;
        }
    };

    group.scale.set(0.85 + Math.random()*0.35, 0.85 + Math.random()*0.35, 0.85 + Math.random()*0.35);
    return group;
}

function createCarbonIceVent() {
    const group = new THREE.Group();

    // 1. Jagged volcanic ring structure (6 overlapping rotated cones)
    const basaltMat = new THREE.MeshStandardMaterial({
        color: 0x3b1c15, // deep oxide basalt
        roughness: 0.92,
        flatShading: true
    });
    const outerSlabGeo = new THREE.BoxGeometry(0.38, 0.65, 0.38);

    for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const slab = new THREE.Mesh(outerSlabGeo, basaltMat);
        slab.position.set(Math.cos(angle) * 0.45, 0.28, Math.sin(angle) * 0.45);
        slab.rotation.set(0.24, -angle, 0.0);
        slab.castShadow = true;
        group.add(slab);
    }

    // 2. Glowing inner cryo-fluid reservoir disc
    const coreFluidGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.04, 8);
    const coreFluidMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.1,
        emissive: 0x06b6d4, // bright cyan cryo-fluid glow
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.95
    });
    const coreFluid = new THREE.Mesh(coreFluidGeo, coreFluidMat);
    coreFluid.position.y = 0.35;
    group.add(coreFluid);

    // 3. Dynamic rising steam particles
    const steamCount = 8;
    const steamSpheres = [];
    const steamGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const steamMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending
    });

    for (let i = 0; i < steamCount; i++) {
        const steam = new THREE.Mesh(steamGeo, steamMat);
        steam.position.set(
            (Math.random() - 0.5) * 0.22,
            0.35 + Math.random() * 0.8,
            (Math.random() - 0.5) * 0.22
        );
        const scale = 0.8 + Math.random() * 1.5;
        steam.scale.setScalar(scale);
        steam.userData = {
            speed: 0.45 + Math.random() * 0.55,
            startScale: scale,
            seed: Math.random() * 10.0
        };
        group.add(steam);
        steamSpheres.push(steam);
    }

    // 4. Point light for atmospheric lighting glow
    const ventLight = new THREE.PointLight(0x06b6d4, 0.9, 4.2);
    ventLight.position.y = 0.5;
    group.add(ventLight);

    group.userData = {
        update: (dt) => {
            const time = Date.now() * 0.001;

            // Animate steam particles rising
            steamSpheres.forEach(s => {
                s.position.y += dt * s.userData.speed;
                s.position.x += Math.sin(s.position.y * 3.5 + s.userData.seed) * 0.015;

                // Scale down as they rise and fade
                const heightPercent = (s.position.y - 0.35) / 1.15;
                s.scale.setScalar(s.userData.startScale * Math.max(0.0, 1.0 - heightPercent));

                // Reset particle at bottom
                if (s.position.y > 1.4) {
                    s.position.y = 0.35;
                    s.position.x = (Math.random() - 0.5) * 0.22;
                    s.position.z = (Math.random() - 0.5) * 0.22;
                    s.scale.setScalar(s.userData.startScale);
                }
            });

            // Pulsating vent light
            coreFluidMat.emissiveIntensity = 0.8 + Math.sin(time * 4.2) * 0.35;
            ventLight.intensity = 0.65 + Math.sin(time * 4.2) * 0.3;
        }
    };

    group.scale.set(1.05 + Math.random()*0.25, 1.05 + Math.random()*0.25, 1.05 + Math.random()*0.25);
    return group;
}

/* Volcanic Biome Obstacle Synthesizers (Hollow Vents & Coolants) */
function createVolcanicVent() {
    const group = new THREE.Group();

    // Volcanic vent base tapered cylinder
    const coneGeo = new THREE.CylinderGeometry(0.48, 0.72, 1.1, 16);
    const coneMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.88, metalness: 0.15 });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = 0.55;
    cone.castShadow = true;
    group.add(cone);

    // Hollow inner crater disc
    const craterGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12);
    const craterMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d }); // glowing deep lava interior
    const crater = new THREE.Mesh(craterGeo, craterMat);
    crater.position.set(0, 1.1, 0);
    group.add(crater);

    // Levitating floating ember node
    const emberGeo = new THREE.OctahedronGeometry(0.12, 1);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const ember = new THREE.Mesh(emberGeo, emberMat);
    ember.position.y = 1.3;
    group.add(ember);

    const light = new THREE.PointLight(0xef4444, 0.7, 3.0);
    light.position.y = 1.3;
    group.add(light);

    group.scale.set(1.1 + Math.random()*0.3, 1.1 + Math.random()*0.3, 1.1 + Math.random()*0.3);
    return group;
}

function createObsidianSpire() {
    const group = new THREE.Group();

    // Smooth shiny obsidian shard
    const geo = new THREE.DodecahedronGeometry(0.48, 1);
    const mat = new THREE.MeshStandardMaterial({
        color: 0x09050d,
        emissive: 0x3b0a0a,
        roughness: 0.06,
        metalness: 0.94,
        flatShading: false
    });
    const spire = new THREE.Mesh(geo, mat);
    spire.scale.set(0.6 + Math.random()*0.3, 2.1 + Math.random()*0.8, 0.6 + Math.random()*0.3);
    spire.position.y = spire.scale.y * 0.45;
    spire.rotation.y = Math.random() * Math.PI;
    spire.castShadow = true;
    group.add(spire);
    return group;
}

function createBurntStump() {
    const group = new THREE.Group();
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.0, 12);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x0c0a09, roughness: 0.95 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.5;
    trunk.castShadow = true;
    group.add(trunk);

    // Detailed branched twigs
    const branchGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8);
    const branch = new THREE.Mesh(branchGeo, trunkMat);
    branch.position.set(0.12, 0.75, 0);
    branch.rotation.z = -0.6;
    group.add(branch);

    const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 8), trunkMat);
    branch2.position.set(-0.1, 0.65, 0.08);
    branch2.rotation.z = 0.72;
    group.add(branch2);

    group.scale.set(1.0 + Math.random()*0.3, 1.0 + Math.random()*0.3, 1.0 + Math.random()*0.3);
    return group;
}

/* Glacial Biome Obstacle Synthesizers (Reflective Ice & Snow Caps) */
function createIceSpire() {
    const group = new THREE.Group();
    const coneGeo = new THREE.CylinderGeometry(0.12, 0.32, 2.0, 8);
    const coneMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x0ea5e9,
        roughness: 0.04,
        metalness: 0.96,
        transparent: true,
        opacity: 0.88,
        flatShading: false
    });
    const spire = new THREE.Mesh(coneGeo, coneMat);
    spire.position.y = 1.0;
    spire.rotation.y = Math.random() * Math.PI;
    spire.castShadow = true;
    group.add(spire);

    const light = new THREE.PointLight(0x0ea5e9, 0.5, 2.5);
    light.position.y = 1.0;
    group.add(light);

    group.scale.set(1.0 + Math.random()*0.4, 1.0 + Math.random()*0.4, 1.0 + Math.random()*0.4);
    return group;
}

function createFrostCrystal() {
    const group = new THREE.Group();
    const geo = new THREE.OctahedronGeometry(0.35, 1); // smooth subdivided octahedron
    const mat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x06b6d4,
        roughness: 0.05,
        metalness: 0.95,
        flatShading: false
    });

    for (let i = 0; i < 3; i++) {
        const crystal = new THREE.Mesh(geo, mat);
        // Staggered local position offsets (in x, y, and z)
        const offsetX = (Math.random() - 0.5) * 0.35;
        const offsetZ = (Math.random() - 0.5) * 0.35;
        crystal.position.set(offsetX, 0.35 + i * 0.1, offsetZ);
        crystal.rotation.set(Math.random() * 1.2, Math.random() * Math.PI, Math.random() * 1.2);
        crystal.scale.set(0.9 + Math.random()*0.3, 1.5 + i*0.5, 0.9 + Math.random()*0.3);
        crystal.castShadow = true;
        group.add(crystal);
    }

    const light = new THREE.PointLight(0x06b6d4, 0.6, 3.5);
    light.position.y = 0.5;
    group.add(light);

    const crystalScale = 0.85 + Math.random()*2.35;
    group.scale.set(crystalScale, crystalScale, crystalScale);
    return group;
}

function createSnowRock() {
    const group = new THREE.Group();

    // Subdivided rock
    const rockGeo = new THREE.DodecahedronGeometry(0.58, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, flatShading: false });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.y = 0.4;
    rock.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);
    rock.castShadow = true;
    group.add(rock);

    // Smooth snow cap dome
    const capGeo = new THREE.SphereGeometry(0.36, 12, 12);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(0, 0.64, 0);
    cap.scale.set(1.1, 0.55, 1.1);
    cap.castShadow = true;
    group.add(cap);

    const rockScale = 0.5 + Math.random()*1.8;
    group.scale.set(rockScale, rockScale, rockScale);
    return group;
}

/* Desert Biome Obstacle Synthesizers (Detailed Monoliths & Cyber Decals) */
function createRuinedMonolith() {
    const group = new THREE.Group();
    const boxGeo = new THREE.BoxGeometry(0.48, 1.5, 0.48);
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 });
    const block = new THREE.Mesh(boxGeo, boxMat);
    block.position.y = 0.75;
    block.rotation.set(0.08 + Math.random()*0.12, Math.random()*Math.PI, 0.08 + Math.random()*0.12);
    block.castShadow = true;
    group.add(block);

    const pulseGeo = new THREE.TorusGeometry(0.24, 0.03, 10, 40);
    const pulseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.7, roughness: 0.12, metalness: 0.55 });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    pulse.position.y = 0.4;
    pulse.rotation.x = Math.PI / 2;
    group.add(pulse);

    const coreGem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.8, roughness: 0.1, metalness: 0.6 }));
    coreGem.position.set(0, 1.05, 0);
    group.add(coreGem);

    group.userData.age = Math.random() * 8;
    group.userData.update = function(dt) {
        this.age += dt;
        pulse.rotation.z += dt * 0.9;
        coreGem.rotation.y += dt * 1.4;
        const glow = 0.65 + Math.sin(this.age * 2.0) * 0.25;
        pulse.material.emissiveIntensity = glow;
        coreGem.material.emissiveIntensity = 0.6 + Math.sin(this.age * 3.1) * 0.2;
    };

    group.scale.set(1.0 + Math.random()*0.3, 1.0 + Math.random()*0.3, 1.0 + Math.random()*0.3);
    return group;
}

function createCyberPillar() {
    const group = new THREE.Group();
    const pillarGeo = new THREE.CylinderGeometry(0.18, 0.2, 1.5, 12);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.22, metalness: 0.88 });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.y = 0.75;
    pillar.castShadow = true;
    group.add(pillar);

    // Detailed rings
    const ringGeo = new THREE.TorusGeometry(0.24, 0.035, 10, 40);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 0.8, roughness: 0.15, metalness: 0.65 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 1.05;
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    // Glowing vertical data strips
    const stripGeo = new THREE.BoxGeometry(0.02, 1.2, 0.02);
    const strips = [];
    for (let i = 0; i < 4; i++) {
        const stripMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 0.65, roughness: 0.18, metalness: 0.55 });
        const strip = new THREE.Mesh(stripGeo, stripMat);
        strip.position.set(Math.cos(i * Math.PI/2)*0.202, 0.75, Math.sin(i * Math.PI/2)*0.202);
        strip.rotation.y = i * Math.PI/2;
        group.add(strip);
        strips.push(strip);
    }

    const light = new THREE.PointLight(0xa855f7, 0.7, 3.0);
    light.position.y = 1.05;
    group.add(light);

    group.userData.age = Math.random() * 8;
    group.userData.update = function(dt) {
        this.age += dt;
        ring.rotation.y += dt * 0.75;
        strips.forEach((strip, idx) => {
            const intensity = 0.55 + Math.sin(this.age * 2.4 + idx * 1.2) * 0.18;
            strip.material.emissiveIntensity = intensity;
        });
    };

    group.scale.set(1.0 + Math.random()*0.3, 1.0 + Math.random()*0.3, 1.0 + Math.random()*0.3);
    return group;
}

function createVenusianBasaltBoulder() {
    const group = new THREE.Group();

    // Heavy rugged basalt boulder cluster
    const rockMat = new THREE.MeshStandardMaterial({
        color: 0x27272a, // dark basalt stone
        roughness: 0.9,
        metalness: 0.15,
        flatShading: true
    });

    for (let i = 0; i < 3; i++) {
        const rockGeo = new THREE.DodecahedronGeometry(0.35 + i * 0.1, 1);
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(
            (Math.random() - 0.5) * 0.35,
            0.25 + i * 0.15,
            (Math.random() - 0.5) * 0.35
        );
        rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        rock.castShadow = true;
        rock.receiveShadow = true;
        group.add(rock);
    }

    const scale = 0.8 + Math.random() * 0.7;
    group.scale.set(scale, scale, scale);
    return group;
}

function createVenusianOutpostRelay() {
    const group = new THREE.Group();

    // Heavy Metallic Outpost Radio Relay Base
    const baseGeo = new THREE.CylinderGeometry(0.35, 0.45, 0.4, 8);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.8, roughness: 0.3 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.2;
    baseMesh.castShadow = true;
    group.add(baseMesh);

    // Steel Antenna Mast
    const mastGeo = new THREE.CylinderGeometry(0.04, 0.06, 1.4, 6);
    const mastMat = new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.9, roughness: 0.2 });
    const mast = new THREE.Mesh(mastGeo, mastMat);
    mast.position.y = 0.9;
    mast.castShadow = true;
    group.add(mast);

    // Radar Dish Top
    const dishGeo = new THREE.ConeGeometry(0.3, 0.12, 10, 1, true);
    dishGeo.rotateX(Math.PI);
    const dishMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide });
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.y = 1.5;
    group.add(dish);

    // Status Signal Light Beacon
    const beaconGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const beaconMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x84cc16, emissiveIntensity: 1.0 });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = 1.62;
    group.add(beacon);

    group.userData.age = Math.random() * 10;
    group.userData.update = function(dt) {
        this.age += dt;
        dish.rotation.y += dt * 0.8;
        beaconMat.emissiveIntensity = 0.5 + Math.sin(this.age * 5.0) * 0.5;
    };

    const scale = 0.75 + Math.random() * 0.5;
    group.scale.set(scale, scale, scale);
    return group;
}

function createVenusianBioSpire() {
    const group = new THREE.Group();

    // Alien Organic Trunk Spire
    const trunkGeo = new THREE.CylinderGeometry(0.08, 0.35, 1.6, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2e190a, roughness: 0.85, metalness: 0.2 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.8;
    trunk.castShadow = true;
    group.add(trunk);

    // Glowing Spore Pods attached to spire
    const podGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const podMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x65a30d, emissiveIntensity: 0.9, roughness: 0.15 });

    const pods = [];
    for (let i = 0; i < 4; i++) {
        const pod = new THREE.Mesh(podGeo, podMat);
        pod.position.set(
            Math.cos(i * Math.PI / 2) * 0.18,
            0.5 + i * 0.3,
            Math.sin(i * Math.PI / 2) * 0.18
        );
        pod.scale.set(1.0, 1.3, 1.0);
        group.add(pod);
        pods.push(pod);
    }

    group.userData.age = Math.random() * 10;
    group.userData.update = function(dt) {
        this.age += dt;
        podMat.emissiveIntensity = 0.75 + Math.sin(this.age * 3.5) * 0.25;
    };

    const scale = 0.75 + Math.random() * 0.65;
    group.scale.set(scale, scale, scale);
    return group;
}

function createVenusianObsidianSpire() {
    const group = new THREE.Group();

    // Faceted Obsidian Monolith
    const geo = new THREE.ConeGeometry(0.35, 1.8, 5);
    const mat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.1, metalness: 0.9, flatShading: true });
    const spire = new THREE.Mesh(geo, mat);
    spire.position.y = 0.9;
    spire.castShadow = true;
    group.add(spire);

    // Glowing Rune Strip Inserts
    const stripGeo = new THREE.BoxGeometry(0.04, 1.2, 0.04);
    const stripMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 1.0 });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 0.9, 0.16);
    group.add(strip);

    group.userData.age = Math.random() * 10;
    group.userData.update = function(dt) {
        this.age += dt;
        stripMat.emissiveIntensity = 0.6 + Math.sin(this.age * 4.0) * 0.4;
    };

    const scale = 0.8 + Math.random() * 0.6;
    group.scale.set(scale, scale, scale);
    return group;
}

// ==========================================
// ADVANCED PROCEDURAL BACKROOMS ASSETS (Blender-Inspired Logics)
// ==========================================

// ==========================================
// SPACE COLONIZATION PROCEDURAL GENERATOR
// ==========================================
const SPACE_COL_MIN_DIST = 1.2;
const SPACE_COL_MAX_DIST = 8.0;
const SPACE_COL_BRANCH_LENGTH = 0.8;

class SpaceColBranch {
    constructor(parent, pos, dir) {
        this.parent = parent;
        this.pos = pos;
        this.dir = dir;
        this.count = 0;
        this.saveDir = dir.clone();
    }
    reset() {
        this.dir.copy(this.saveDir);
        this.count = 0;
    }
}

class SpaceColonization {
    constructor(attractors, rootPos, isOrthogonal = false) {
        this.attractors = attractors; // Array of THREE.Vector3
        this.branches = [];
        this.isOrthogonal = isOrthogonal;

        // Start with a root pointing upwards
        let root = new SpaceColBranch(null, rootPos.clone(), new THREE.Vector3(0, 1, 0));
        this.branches.push(root);
    }

    grow() {
        if (this.attractors.length === 0) return false;

        let grown = false;
        const minDistSq = SPACE_COL_MIN_DIST * SPACE_COL_MIN_DIST;
        const maxDistSq = SPACE_COL_MAX_DIST * SPACE_COL_MAX_DIST;

        // 1. Find the nearest branch for each attractor
        for (let i = this.attractors.length - 1; i >= 0; i--) {
            let a = this.attractors[i];
            let closestBranch = null;
            let recordSq = maxDistSq;

            for (let j = 0; j < this.branches.length; j++) {
                let b = this.branches[j];
                let dSq = a.distanceToSquared(b.pos);

                if (dSq < minDistSq) {
                    // Attractor reached, eliminate it
                    this.attractors.splice(i, 1);
                    closestBranch = null;
                    break;
                } else if (dSq < recordSq) {
                    closestBranch = b;
                    recordSq = dSq;
                }
            }

            // 2. Accumulate direction pull
            if (closestBranch != null) {
                let dir = a.clone().sub(closestBranch.pos).normalize();
                closestBranch.dir.add(dir);
                closestBranch.count++;
            }
        }

        // 3. Generate new branches
        for (let i = this.branches.length - 1; i >= 0; i--) {
            let b = this.branches[i];
            if (b.count > 0) {
                // Average the direction
                b.dir.divideScalar(b.count + 1).normalize();

                // Backrooms glitch effect: Snap to 90 degrees
                if (this.isOrthogonal) {
                    let absX = Math.abs(b.dir.x);
                    let absY = Math.abs(b.dir.y);
                    let absZ = Math.abs(b.dir.z);

                    if (absX > absY && absX > absZ) {
                        b.dir.set(Math.sign(b.dir.x), 0, 0);
                    } else if (absY > absX && absY > absZ) {
                        b.dir.set(0, Math.sign(b.dir.y), 0);
                    } else {
                        b.dir.set(0, 0, Math.sign(b.dir.z));
                    }
                }

                let nextPos = b.pos.clone().add(b.dir.clone().multiplyScalar(SPACE_COL_BRANCH_LENGTH));
                let newBranch = new SpaceColBranch(b, nextPos, b.dir.clone());
                this.branches.push(newBranch);
                b.reset();
                grown = true;
            }
        }
        return grown;
    }
}

const spaceColDummy = new THREE.Object3D();
const spaceColUp = new THREE.Vector3(0, 1, 0);
const spaceColQuat = new THREE.Quaternion();

function createGeometryFromBranches(branches, material, thickness) {
    const group = new THREE.Group();
    const validBranches = branches.filter(b => b.parent !== null);
    if (validBranches.length === 0) return group;

    // Instanced Cylinders for the connections
    const cylGeo = new THREE.CylinderGeometry(thickness, thickness, SPACE_COL_BRANCH_LENGTH, 8);
    cylGeo.translate(0, SPACE_COL_BRANCH_LENGTH / 2, 0); // Pivot at the base

    const instancedCyl = new THREE.InstancedMesh(cylGeo, material, validBranches.length);
    instancedCyl.castShadow = true;
    instancedCyl.receiveShadow = true;

    // Instanced Spheres for the joints (to make continuous smooth structures)
    const sphGeo = new THREE.SphereGeometry(thickness * 1.05, 8, 8);
    const instancedSph = new THREE.InstancedMesh(sphGeo, material, branches.length);
    instancedSph.castShadow = true;
    instancedSph.receiveShadow = true;

    for (let i = 0; i < validBranches.length; i++) {
        let b = validBranches[i];
        let p1 = b.parent.pos;
        let p2 = b.pos;

        // Configure Cylinder
        spaceColDummy.position.copy(p1);
        let dir = new THREE.Vector3().subVectors(p2, p1).normalize();

        // Avoid zero-length vector quaternion error
        if (dir.lengthSq() > 0.0001) {
            spaceColQuat.setFromUnitVectors(spaceColUp, dir);
            spaceColDummy.quaternion.copy(spaceColQuat);
        } else {
            spaceColDummy.quaternion.identity();
        }

        spaceColDummy.scale.set(1, 1, 1);
        spaceColDummy.updateMatrix();
        instancedCyl.setMatrixAt(i, spaceColDummy.matrix);
    }

    for(let i = 0; i < branches.length; i++) {
        // Configure Sphere joint
        spaceColDummy.position.copy(branches[i].pos);
        spaceColDummy.quaternion.identity();
        spaceColDummy.scale.set(1, 1, 1);
        spaceColDummy.updateMatrix();
        instancedSph.setMatrixAt(i, spaceColDummy.matrix);
    }

    instancedCyl.instanceMatrix.needsUpdate = true;
    instancedSph.instanceMatrix.needsUpdate = true;

    group.add(instancedCyl);
    group.add(instancedSph);
    return group;
}

function generateSpaceColAttractors(def, rootPos) {
    const attractors = [];
    const count = def.count;

    for (let i = 0; i < count; i++) {
        let x = 0, y = 0, z = 0;

        if (def.type === 'cylinder') {
            const r = Math.random() * def.r;
            const theta = Math.random() * Math.PI * 2;
            x = rootPos.x + r * Math.cos(theta);
            z = rootPos.z + r * Math.sin(theta);
            y = rootPos.y + Math.random() * def.h;
        }
        else if (def.type === 'box') {
            x = rootPos.x + (Math.random() - 0.5) * def.w;
            y = rootPos.y + Math.random() * def.h;
            z = rootPos.z + (Math.random() - 0.5) * def.d;
        }
        else if (def.type === 'arch') {
            const angle = Math.random() * Math.PI; // 0 to 180 degrees
            x = rootPos.x + Math.cos(angle) * def.r;
            y = rootPos.y + Math.sin(angle) * def.h;
            z = rootPos.z + (Math.random() - 0.5) * 2; // slight depth
        }
        else if (def.type === 'cone') {
            const height = Math.random() * def.h;
            const r = Math.random() * (def.r * (1 - height / def.h));
            const theta = Math.random() * Math.PI * 2;
            x = rootPos.x + r * Math.cos(theta);
            z = rootPos.z + r * Math.sin(theta);
            y = rootPos.y + height;
        }
        else if (def.type === 'sphere') {
            const r = Math.cbrt(Math.random()) * def.r; // uniform sphere dist
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            x = rootPos.x + r * Math.sin(phi) * Math.cos(theta);
            y = rootPos.y + def.h + r * Math.sin(phi) * Math.sin(theta);
            z = rootPos.z + r * Math.cos(phi);
        }

        attractors.push(new THREE.Vector3(x, y, z));
    }
    return attractors;
}

let backroomsSpaceColTemplates = null;

function generateBackroomsSpaceColTemplates() {
    if (backroomsSpaceColTemplates) return;
    console.log("[Space Colonization] Generating procedural Backrooms templates...");
    backroomsSpaceColTemplates = [];

    const mats = {
        flesh: new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9, metalness: 0.1 }),
        yellowWall: new THREE.MeshStandardMaterial({ color: 0xc8c385, roughness: 1.0, metalness: 0.0 }),
        rustyMetal: new THREE.MeshStandardMaterial({ color: 0x6e3b22, roughness: 0.8, metalness: 0.6 }),
        concrete: new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 1.0, metalness: 0.0 }),
        blackMold: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9, metalness: 0.2 }),
        whitePlastic: new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.3, metalness: 0.1 })
    };

    const definitions = [
        // 1. The Fleshy Pillar (Organic, Tall)
        { type: 'cylinder', h: 25, r: 3, count: 400, mat: mats.flesh, thick: 0.4, ortho: false, baseScale: 3.2 / 25 },
        // 2. Glitch Pipe Column (Orthogonal, Tall)
        { type: 'cylinder', h: 20, r: 2.5, count: 350, mat: mats.rustyMetal, thick: 0.35, ortho: true, baseScale: 3.2 / 20 },
        // 3. Creeping Mold Floor (Organic, Flat Box)
        { type: 'box', w: 12, h: 2, d: 12, count: 500, mat: mats.blackMold, thick: 0.2, ortho: false, baseScale: 2.0 / 12 },
        // 4. Abstract Wiring Cube (Organic, Dense Box)
        { type: 'box', w: 8, h: 8, d: 8, count: 400, mat: mats.concrete, thick: 0.15, ortho: false, baseScale: 2.0 / 8 },
        // 5. Backrooms Yellow Arch (Orthogonal, Arch bounds)
        { type: 'arch', r: 6, h: 10, count: 400, mat: mats.yellowWall, thick: 0.5, ortho: true, baseScale: 3.2 / 10 },
        // 6. The Glitching Block (Orthogonal, Box)
        { type: 'box', w: 7, h: 12, d: 7, count: 300, mat: mats.whitePlastic, thick: 0.3, ortho: true, baseScale: 3.2 / 12 },
        // 7. Structural Roots (Organic, Cone/Spreading)
        { type: 'cone', r: 8, h: 15, count: 450, mat: mats.yellowWall, thick: 0.4, ortho: false, baseScale: 3.2 / 15 },
        // 8. Ceiling Drop Pipes (Orthogonal, Tall inverted)
        { type: 'cylinder', h: -20, r: 4, count: 350, mat: mats.rustyMetal, thick: 0.4, ortho: true, baseScale: 3.2 / 20 },
        // 9. Floating Dark Anomaly (Orthogonal, Sphere)
        { type: 'sphere', r: 5, h: 10, count: 300, mat: mats.blackMold, thick: 0.3, ortho: true, baseScale: 0.2 },
        // 10. Concrete Veins (Organic, Flat Wall-like)
        { type: 'box', w: 10, h: 15, d: 1.5, count: 400, mat: mats.concrete, thick: 0.25, ortho: false, baseScale: 3.2 / 15 }
    ];

    for (let i = 0; i < definitions.length; i++) {
        const def = definitions[i];
        const baseY = def.h < 0 ? -def.h : 0;
        const rootPos = new THREE.Vector3(0, baseY, 0);

        const attractors = generateSpaceColAttractors(def, rootPos);
        const sc = new SpaceColonization(attractors, rootPos, def.ortho);

        let iterations = 0;
        while (sc.grow() && iterations < 300) {
            iterations++;
        }

        const meshGroup = createGeometryFromBranches(sc.branches, def.mat, def.thick);
        meshGroup.userData = {
            baseScale: def.baseScale,
            name: `SpaceColAnom_${i+1}_${def.type}`
        };

        meshGroup.traverse(child => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                child.userData.isClonedTemplate = true; // Protect from clearObstacles dispose
            }
        });

        backroomsSpaceColTemplates.push(meshGroup);
    }
    console.log("[Space Colonization] Generated 10 procedural templates successfully!");
}

function createSpaceColAnomalyObstacle() {
    generateBackroomsSpaceColTemplates();
    const index = Math.floor(Math.random() * backroomsSpaceColTemplates.length);
    const template = backroomsSpaceColTemplates[index];
    const instance = template.clone();

    const baseScale = template.userData.baseScale;
    instance.scale.set(baseScale, baseScale, baseScale);
    return instance;
}

// ==========================================
// BACKROOMS COLUMN FOUNDRY PROCEDURAL ASSETS
// ==========================================
function createWallpaperTexture(t) {
    let e = eZ(t), canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    let p = canvas.getContext("2d");
    p.fillStyle = "#d9c66c";
    p.fillRect(0, 0, 512, 512);
    for (let l0 = 0; l0 < 9000; l0++) {
        let z0 = e() * 512, R0 = e() * 512, p0 = e() * 3 + 0.5, s0 = (e() - 0.5) * 24;
        p.fillStyle = `rgba(${Math.floor(217 + s0)}, ${Math.floor(198 + s0)}, ${Math.floor(108 + s0)}, 0.18)`;
        p.fillRect(z0, R0, p0, p0);
    }
    p.strokeStyle = "rgba(0,0,0,0.05)";
    p.lineWidth = 1;
    for (let l0 = 0; l0 < 512; l0 += 28) {
        p.beginPath();
        p.moveTo(l0 + e() * 6, 0);
        p.lineTo(l0 + e() * 6, 512);
        p.stroke();
    }
    for (let l0 = 0; l0 < 18; l0++) {
        let z0 = e() * 512, R0 = e() * 512, p0 = e() * 22 + 4;
        p.fillStyle = `rgba(55, 42, 18, ${e() * 0.09 + 0.02})`;
        p.beginPath();
        p.arc(z0, R0, p0, 0, Math.PI * 2);
        p.fill();
    }
    p.strokeStyle = "rgba(90, 80, 40, 0.06)";
    for (let l0 = 0; l0 < 40; l0++) {
        let z0 = e() * 512, R0 = e() * 512;
        p.beginPath();
        p.moveTo(z0, R0);
        p.lineTo(z0 + e() * 20 - 10, R0 + e() * 60);
        p.stroke();
    }
    let U0 = new THREE.CanvasTexture(canvas);
    U0.wrapS = U0.wrapT = THREE.RepeatWrapping;
    if (THREE.sRGBEncoding !== undefined) {
        U0.encoding = THREE.sRGBEncoding;
    } else {
        U0.colorSpace = 'srgb';
    }
    U0.needsUpdate = true;
    return U0;
}

function createConcreteTexture(t) {
    let e = eZ(t + 99), canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    let p = canvas.getContext("2d");
    p.fillStyle = "#8a8a86";
    p.fillRect(0, 0, 512, 512);
    for (let l0 = 0; l0 < 12000; l0++) {
        let z0 = e() * 512, R0 = e() * 512, p0 = e() * 2.2, s0 = (e() - 0.5) * 40;
        p.fillStyle = `rgba(${Math.floor(130 + s0)}, ${Math.floor(130 + s0)}, ${Math.floor(128 + s0)}, 0.22)`;
        p.fillRect(z0, R0, p0, p0);
    }
    let U0 = new THREE.CanvasTexture(canvas);
    U0.wrapS = U0.wrapT = THREE.RepeatWrapping;
    U0.needsUpdate = true;
    return U0;
}

function createCarpetTexture(t) {
    let e = eZ(t + 7), canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    let p = canvas.getContext("2d");
    p.fillStyle = "#9a8a4a";
    p.fillRect(0, 0, 256, 256);
    for (let l0 = 0; l0 < 6000; l0++) {
        let z0 = e() * 256, R0 = e() * 256, p0 = e() * 1.8;
        p.fillStyle = `rgba(${Math.floor(120 + e() * 40)}, ${Math.floor(110 + e() * 30)}, ${Math.floor(60 + e() * 20)}, 0.25)`;
        p.fillRect(z0, R0, p0, p0);
    }
    let U0 = new THREE.CanvasTexture(canvas);
    U0.wrapS = U0.wrapT = THREE.RepeatWrapping;
    U0.needsUpdate = true;
    return U0;
}

function eZ(E) {
    return function() {
        let k = (E += 1831565813);
        k = Math.imul(k ^ (k >>> 15), k | 1);
        k ^= k + Math.imul(k ^ (k >>> 7), k | 61);
        return ((k ^ (k >>> 14)) >>> 0) / 4294967296;
    };
}

function EU(E, k, Q, $ = {}) {
    let J = $.stepSize ?? 0.08,
        W = $.killDist ?? 0.15,
        N = $.influenceDist ?? 0.8,
        Z = $.maxIter ?? 120,
        U = [Q.clone()],
        H = [-1],
        K = k.map((X) => X.clone()),
        Y = [];

    const killDistSq = W * W;
    const influenceDistSq = N * N;

    for (let X = 0; X < Z; X++) {
        if (K.length === 0) break;
        let G = new Map,
            w = new Set;
        for (let O = 0; O < K.length; O++) {
            let D = K[O],
                R = -1,
                F = influenceDistSq;
            for (let M = 0; M < U.length; M++) {
                let dSq = U[M].distanceToSquared(D);
                if (dSq < F) {
                    F = dSq;
                    R = M;
                }
            }
            if (R !== -1) {
                if (!G.has(R)) G.set(R, {
                    dir: new E.Vector3,
                    count: 0
                });
                let M = G.get(R),
                    P = D.clone().sub(U[R]).normalize();
                M.dir.add(P), M.count++;
            }
        }
        for (let O = 0; O < K.length; O++) {
            for (let D = 0; D < U.length; D++) {
                if (U[D].distanceToSquared(K[O]) < killDistSq) {
                    w.add(O);
                    break;
                }
            }
        }
        let q = [];
        G.forEach((O, D) => {
            if (O.count > 0) {
                O.dir.divideScalar(O.count).normalize();
                let R = U[D].clone().add(O.dir.multiplyScalar(J));
                q.push({
                    pos: R,
                    parent: D
                });
            }
        }), K = K.filter((O, D) => !w.has(D));
        for (let O of q) {
            let D = U.length;
            U.push(O.pos), H.push(O.parent), Y.push([O.parent, D]);
        }
        if (q.length === 0) break;
    }
    return {
        nodes: U,
        parents: H,
        connections: Y
    };
}

function Iq(E, k) {
    let Q = [],
        $ = k;
    while ($ !== -1) Q.push($), $ = E[$];
    return Q.reverse();
}

function createFoundryColumn(o, t) {
    let e = eZ(t),
        parentGroup = new THREE.Group(),
        p = new THREE.Group();

    parentGroup.add(p);
    p.position.y = 1.6;

    const c0 = (mesh) => {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        p.add(mesh);
    };

    let l0 = createWallpaperTexture(t);
    let z0 = new THREE.MeshStandardMaterial({ map: l0, roughness: 0.88, metalness: 0.02 });
    let R0 = new THREE.MeshStandardMaterial({ color: 0xc4c4ba, roughness: 0.85 });
    let p0 = new THREE.MeshStandardMaterial({ map: createCarpetTexture(t), color: 0xffffff, roughness: 1 });
    let s0 = new THREE.MeshStandardMaterial({ map: createConcreteTexture(t), color: 0xffffff, roughness: 0.9 });

    if (o === 0) {
        let l = new THREE.BoxGeometry(0.7, 3.2, 0.7);
        c0(new THREE.Mesh(l, z0));
        let n = new THREE.BoxGeometry(0.8, 0.08, 0.8),
            c = new THREE.Mesh(n, R0);
        c.position.y = 1.56;
        c0(c);
        let d = new THREE.Mesh(n, R0);
        d.position.y = -1.56;
        c0(d);
        let Z0 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.85), p0);
        Z0.position.y = -1.56;
        c0(Z0);
    } else if (o === 1) {
        let l = new THREE.BoxGeometry(0.7, 3.2, 0.7, 10, 16, 10),
            n = l.attributes.position;
        for (let E0 = 0; E0 < n.count; E0++) {
            let w0 = n.getY(E0),
                u0 = n.getX(E0),
                _0 = n.getZ(E0),
                f0 = Math.sin((w0 + 1.6) * 2.2) * 0.06 * Math.max(0, 1 - Math.abs(w0) / 1.6);
            if (Math.abs(u0) > 0.2 || Math.abs(_0) > 0.2) {
                n.setX(E0, u0 + (u0 > 0 ? f0 : -f0) + (e() - 0.5) * 0.015);
                n.setZ(E0, _0 + (_0 > 0 ? f0 : -f0) + (e() - 0.5) * 0.015);
            }
        }
        n.needsUpdate = true;
        l.computeVertexNormals();
        c0(new THREE.Mesh(l, z0));

        let c = new THREE.MeshStandardMaterial({
                color: 0xa89b5a,
                roughness: 0.95,
                metalness: 0.02
            }),
            d = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.6, 0.72), c);
        d.position.y = -1.3;
        c0(d);

        let Z0 = new THREE.MeshStandardMaterial({
            color: 0x3d351f,
            transparent: true,
            opacity: 0.55,
            roughness: 1
        });
        for (let E0 = 0; E0 < 6; E0++) {
            let w0 = 0.15 + e() * 0.5,
                u0 = new THREE.PlaneGeometry(0.06 + e() * 0.05, w0),
                _0 = new THREE.Mesh(u0, Z0),
                f0 = Math.floor(e() * 4),
                J1 = -1 + e() * 0.8;
            if (f0 === 0) _0.position.set(0.36, J1, (e() - 0.5) * 0.5), _0.rotation.y = 0;
            if (f0 === 1) _0.position.set(-0.36, J1, (e() - 0.5) * 0.5), _0.rotation.y = Math.PI;
            if (f0 === 2) _0.position.set((e() - 0.5) * 0.5, J1, 0.36), _0.rotation.y = Math.PI / 2;
            if (f0 === 3) _0.position.set((e() - 0.5) * 0.5, J1, -0.36), _0.rotation.y = -Math.PI / 2;
            c0(_0);
        }
    } else if (o === 2) {
        let l = new THREE.BoxGeometry(0.8, 3.2, 0.8);
        c0(new THREE.Mesh(l, s0));

        let n = new THREE.CylinderGeometry(0.03, 0.03, 0.04, 8),
            c = new THREE.MeshStandardMaterial({
                color: 0x2a2a2a,
                roughness: 0.4,
                metalness: 0.7
            });
        [[0.38, 1.5, 0.38], [-0.38, 1.5, 0.38], [0.38, 1.5, -0.38], [-0.38, 1.5, -0.38], [0.38, -1.5, 0.38], [-0.38, -1.5, 0.38], [0.38, -1.5, -0.38], [-0.38, -1.5, -0.38]].forEach(([E0, w0, u0]) => {
            let _0 = new THREE.Mesh(n, c);
            _0.position.set(E0, w0, u0);
            _0.rotation.x = Math.PI / 2;
            c0(_0);
        });

        let Z0 = new THREE.LineBasicMaterial({
            color: 0x222222,
            transparent: true,
            opacity: 0.5
        });
        for (let E0 = 0; E0 < 3; E0++) {
            let w0 = [],
                u0 = -1 + e() * 2;
            for (let J1 = 0; J1 < 6; J1++) {
                w0.push(new THREE.Vector3(0.41, u0 + J1 * 0.12 + (e() - 0.5) * 0.05, (e() - 0.5) * 0.6));
            }
            let _0 = new THREE.BufferGeometry().setFromPoints(w0),
                f0 = new THREE.Line(_0, Z0);
            p.add(f0);
        }
    } else if (o === 3) {
        let l = new THREE.BoxGeometry(0.7, 3.2, 0.7);
        c0(new THREE.Mesh(l, z0));

        let n = [];
        for (let u0 = 0; u0 < 60; u0++) {
            let _0 = 0.2 + e() * 2.6,
                f0 = Math.floor(e() * 4),
                J1 = 0,
                M1 = 0;
            if (f0 === 0) J1 = 0.36, M1 = (e() - 0.5) * 0.68;
            if (f0 === 1) J1 = -0.36, M1 = (e() - 0.5) * 0.68;
            if (f0 === 2) J1 = (e() - 0.5) * 0.68, M1 = 0.36;
            if (f0 === 3) J1 = (e() - 0.5) * 0.68, M1 = -0.36;
            n.push(new THREE.Vector3(J1, _0 - 1.6, M1));
        }
        let c = new THREE.Vector3(0, -1.5, 0),
            d = EU(THREE, n, c, {
                stepSize: 0.09,
                killDist: 0.12,
                influenceDist: 0.7,
                maxIter: 80
            }),
            Z0 = new THREE.MeshStandardMaterial({
                color: 0x2a2418,
                roughness: 0.9,
                metalness: 0.05
            });
        d.connections.forEach(([u0, _0]) => {
            let f0 = d.nodes[u0],
                J1 = d.nodes[_0];
            if (J1.clone().sub(f0).length() < 0.01) return;
            let y6 = new THREE.LineCurve3(f0, J1),
                h1 = new THREE.TubeGeometry(y6, 3, 0.012 + e() * 0.01, 5, false),
                $8 = new THREE.Mesh(h1, Z0);
            $8.castShadow = true;
            $8.receiveShadow = true;
            p.add($8);
        });

        let E0 = new THREE.SphereGeometry(0.022, 6, 6),
            w0 = new THREE.MeshStandardMaterial({
                color: 0x1a1306,
                roughness: 1
            });
        d.nodes.forEach((u0, _0) => {
            if (_0 > 0 && e() > 0.7) {
                let f0 = new THREE.Mesh(E0, w0);
                f0.position.copy(u0);
                c0(f0);
            }
        });
    } else if (o === 4) {
        let l = new THREE.BoxGeometry(0.7, 3.2, 0.7);
        c0(new THREE.Mesh(l, z0));

        let n = [];
        for (let d = 0; d < 70; d++) {
            let Z0 = 0.1 + e() * 3,
                E0 = Z0 * 2.5 + e() * 0.6,
                w0 = 0.42 + e() * 0.18;
            n.push(new THREE.Vector3(Math.cos(E0) * w0, Z0 - 1.6, Math.sin(E0) * w0));
        }
        let c = new THREE.MeshStandardMaterial({
            color: 0x444440,
            roughness: 0.3,
            metalness: 0.6
        });
        for (let d = 0; d < 3; d++) {
            let Z0 = 0.3 + d * 0.8 + e() * 0.2,
                E0 = new THREE.Vector3(0.38, Z0 - 1.6, 0),
                w0 = n.filter((h1, $8) => $8 % 3 === d),
                u0 = EU(THREE, w0, E0, {
                    stepSize: 0.11,
                    killDist: 0.14,
                    influenceDist: 0.9,
                    maxIter: 40
                }),
                _0 = [],
                f0 = 0;
            for (let h1 = u0.nodes.length - 1; h1 >= u0.nodes.length - 10 && h1 >= 0; h1--) {
                let $8 = Iq(u0.parents, h1);
                if ($8.length > f0) {
                    f0 = $8.length;
                    _0 = $8;
                }
            }
            if (_0.length < 3) continue;
            let J1 = _0.map((h1) => u0.nodes[h1]),
                M1 = new THREE.CatmullRomCurve3(J1),
                B8 = new THREE.TubeGeometry(M1, 24, 0.032, 8, false),
                H8 = new THREE.Mesh(B8, c);
            H8.castShadow = true;
            H8.receiveShadow = true;
            p.add(H8);

            let y6 = new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 0.8
            });
            for (let h1 = 2; h1 < J1.length; h1 += 5) {
                let $8 = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 10), y6);
                $8.position.copy(J1[h1]);
                $8.lookAt(J1[Math.min(h1 + 1, J1.length - 1)]);
                c0($8);
            }
        }
    } else if (o === 5) {
        let l = new THREE.BoxGeometry(0.28, 3.2, 0.28),
            n = new THREE.Mesh(l, z0);
        n.position.set(-0.34, 0, 0);
        c0(n);

        let c = new THREE.Mesh(l, z0);
        c.position.set(0.34, 0, 0);
        c0(c);

        let d = new THREE.BoxGeometry(0.7, 0.08, 0.08),
            Z0 = new THREE.MeshStandardMaterial({
                color: 0x2a2a28,
                roughness: 0.6,
                metalness: 0.4
            });
        [-0.9, 0, 0.9].forEach((E0) => {
            let w0 = new THREE.Mesh(d, Z0);
            w0.position.set(0, E0, 0);
            c0(w0);
        });
    } else if (o === 6) {
        let l = new THREE.Shape();
        l.moveTo(0, 0);
        l.lineTo(0.8, 0);
        l.lineTo(0.8, 0.3);
        l.lineTo(0.3, 0.3);
        l.lineTo(0.3, 0.8);
        l.lineTo(0, 0.8);
        l.lineTo(0, 0);

        let n = new THREE.ExtrudeGeometry(l, {
            depth: 3.2,
            bevelEnabled: false
        });
        n.rotateX(-Math.PI / 2);
        n.translate(0, 1.6, 0);
        n.translate(-0.4, 0, -0.4);

        let c = new THREE.Mesh(n, z0);
        c0(c);
    } else if (o === 7) {
        let l = new THREE.BoxGeometry(0.7, 3.2, 0.7, 8, 14, 8),
            n = l.attributes.position;
        for (let E0 = 0; E0 < n.count; E0++) {
            let w0 = n.getY(E0),
                u0 = n.getX(E0),
                _0 = n.getZ(E0);
            if (Math.max(Math.abs(u0), Math.abs(_0)) > 0.3 && e() > 0.3) {
                n.setX(E0, u0 + (e() - 0.5) * 0.12);
                n.setY(E0, w0 + (e() - 0.5) * 0.08);
                n.setZ(E0, _0 + (e() - 0.5) * 0.12);
            }
            if (e() > 0.97 && w0 > -0.5 && w0 < 1.2) {
                n.setX(E0, u0 * 0.55);
                n.setZ(E0, _0 * 0.55);
            }
        }
        n.needsUpdate = true;
        l.computeVertexNormals();
        c0(new THREE.Mesh(l, z0));

        let c = new THREE.BoxGeometry(0.5, 3, 0.5),
            d = new THREE.MeshStandardMaterial({
                color: 0x5a5a58,
                roughness: 0.95
            });
        c0(new THREE.Mesh(c, d));

        let Z0 = new THREE.MeshStandardMaterial({
            color: 0x6b3a22,
            roughness: 0.7,
            metalness: 0.3
        });
        for (let E0 = 0; E0 < 4; E0++) {
            let w0 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3, 6), Z0);
            w0.position.set((e() - 0.5) * 0.3, 0, (e() - 0.5) * 0.3);
            c0(w0);
        }
    } else if (o === 8) {
        let l = new THREE.BoxGeometry(0.7, 3.2, 0.7);
        c0(new THREE.Mesh(l, z0));

        let n = new THREE.BoxGeometry(0.4, 0.5, 0.2),
            c = new THREE.MeshStandardMaterial({
                color: 0x6b6b68,
                roughness: 0.6,
                metalness: 0.3
            }),
            d = new THREE.Mesh(n, c);
        d.position.set(0.45, 0.2, 0);
        c0(d);

        let Z0 = [];
        for (let _0 = 0; _0 < 30; _0++) {
            Z0.push(new THREE.Vector3(0.5 + (e() - 0.5) * 0.3, -1.6 + e() * 1.2, (e() - 0.5) * 0.4));
        }
        let E0 = new THREE.Vector3(0.45, -0.05, 0.06),
            w0 = new THREE.Vector3(0.45, -0.05, -0.06),
            u0 = new THREE.MeshStandardMaterial({
                color: 0x0e0e0e,
                roughness: 0.9
            });
        [E0, w0].forEach((_0) => {
            let f0 = EU(THREE, Z0, _0, {
                stepSize: 0.12,
                killDist: 0.1,
                influenceDist: 0.7,
                maxIter: 30
            });
            if (f0.nodes.length < 2) return;
            let M1 = Iq(f0.parents, f0.nodes.length - 1).map((h1) => f0.nodes[h1]),
                B8 = new THREE.CatmullRomCurve3(M1),
                H8 = new THREE.TubeGeometry(B8, 20, 0.018, 6, false),
                y6 = new THREE.Mesh(H8, u0);
            y6.castShadow = true;
            y6.receiveShadow = true;
            p.add(y6);
        });
    } else if (o === 9) {
        let l = new THREE.CylinderGeometry(0.48, 0.22, 3.2, 12),
            n = new THREE.Mesh(l, z0);
        c0(n);

        let c = [];
        for (let w0 = 0; w0 < 80; w0++) {
            let u0 = e() * Math.PI * 2,
                _0 = e() * 0.6,
                f0 = 1.2 + e() * 0.6;
            c.push(new THREE.Vector3(Math.cos(u0) * _0, f0, Math.sin(u0) * _0));
        }
        let d = new THREE.Vector3(0, 1.6, 0),
            Z0 = EU(THREE, c, d, {
                stepSize: 0.13,
                killDist: 0.12,
                influenceDist: 0.65,
                maxIter: 60
            }),
            E0 = new THREE.MeshStandardMaterial({
                color: 0x1a1306,
                roughness: 0.95
            });
        Z0.connections.forEach(([w0, u0]) => {
            let _0 = Z0.nodes[w0],
                f0 = Z0.nodes[u0],
                J1 = new THREE.LineCurve3(_0, f0),
                M1 = new THREE.TubeGeometry(J1, 2, 0.008 + e() * 0.012, 4, false),
                B8 = new THREE.Mesh(M1, E0);
            B8.castShadow = true;
            B8.receiveShadow = true;
            p.add(B8);
        });

        for (let w0 = 0; w0 < 8; w0++) {
            let u0 = [],
                _0 = new THREE.Vector3((e() - 0.5) * 0.7, 1 + e() * 0.5, (e() - 0.5) * 0.7);
            u0.push(_0.clone());
            for (let B8 = 0; B8 < 6; B8++) {
                _0 = _0.clone().add(new THREE.Vector3((e() - 0.5) * 0.1, -0.15 - e() * 0.1, (e() - 0.5) * 0.1));
                u0.push(_0.clone());
            }
            let f0 = new THREE.CatmullRomCurve3(u0),
                J1 = new THREE.TubeGeometry(f0, 10, 0.01, 4, false),
                M1 = new THREE.Mesh(J1, E0);
            M1.castShadow = true;
            M1.receiveShadow = true;
            p.add(M1);
        }
    }

    p.traverse(child => {
        if (child.isMesh || child.isLine) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.userData.isClonedTemplate = true; // Protect from clearObstacles dispose
        }
    });

    return parentGroup;
}

let backroomsFoundryTemplates = null;

function generateBackroomsFoundryTemplates() {
    if (backroomsFoundryTemplates) return;
    console.log("[Column Foundry] Generating procedural Backrooms templates...");
    backroomsFoundryTemplates = [];
    for (let i = 0; i < 10; i++) {
        const seed = 1000 + i * 137;
        const column = createFoundryColumn(i, seed);
        column.userData = {
            name: `FoundryColumn_${i+1}`
        };
        backroomsFoundryTemplates.push(column);
    }
    console.log("[Column Foundry] Generated 10 templates successfully!");
}

function createFoundryAnomalyObstacle() {
    generateBackroomsFoundryTemplates();
    const index = Math.floor(Math.random() * backroomsFoundryTemplates.length);
    const template = backroomsFoundryTemplates[index];
    const instance = template.clone();
    return instance;
}

// 1. Procedural Monolithic Yellow Column (Asset #1, #7, #10)
function createBackroomsColumn() {
    const group = new THREE.Group();

    // Mono-yellow main shaft
    const colGeo = new THREE.BoxGeometry(1.2, 3.4, 1.2);
    const colMat = new THREE.MeshStandardMaterial({
        color: 0xc9b458,
        roughness: 0.85,
        metalness: 0.05
    });
    const col = new THREE.Mesh(colGeo, colMat);
    col.position.y = 1.7;
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);

    // Baseboard Molding around bottom (Asset #7)
    const baseboardGeo = new THREE.BoxGeometry(1.26, 0.16, 1.26);
    const baseboardMat = new THREE.MeshStandardMaterial({
        color: 0x451a03,
        roughness: 0.7,
        metalness: 0.1
    });
    const baseboard = new THREE.Mesh(baseboardGeo, baseboardMat);
    baseboard.position.y = 0.08;
    baseboard.castShadow = true;
    group.add(baseboard);

    // Ceiling Molding around top (Asset #7)
    const topMoldingGeo = new THREE.BoxGeometry(1.28, 0.12, 1.28);
    const topMoldingMat = new THREE.MeshStandardMaterial({
        color: 0xe7e5e4,
        roughness: 0.9
    });
    const topMolding = new THREE.Mesh(topMoldingGeo, topMoldingMat);
    topMolding.position.y = 3.34;
    topMolding.castShadow = true;
    group.add(topMolding);

    // Vertical wallpaper seams
    const stripeGeo = new THREE.BoxGeometry(0.015, 3.2, 0.005);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xb59e45, roughness: 0.9 });
    for (let side of [-0.603, 0.603]) {
        for (let offset of [-0.35, 0.35]) {
            const stripeX = new THREE.Mesh(stripeGeo, stripeMat);
            stripeX.position.set(offset, 1.7, side);
            group.add(stripeX);

            const stripeZ = new THREE.Mesh(stripeGeo, stripeMat);
            stripeZ.rotation.y = Math.PI / 2;
            stripeZ.position.set(side, 1.7, offset);
            group.add(stripeZ);
        }
    }

    // Random chance of creeping mold / stain on column (Asset #8 & #10)
    if (Math.random() < 0.45) {
        const moldMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.95 });
        const patchGeo = new THREE.CircleGeometry(0.35 + Math.random() * 0.2, 8);
        patchGeo.rotateY(Math.PI / 2);
        const patch = new THREE.Mesh(patchGeo, moldMat);
        patch.position.set(0.605, 0.5 + Math.random() * 0.8, (Math.random() - 0.5) * 0.4);
        group.add(patch);

        const tendrilGeo = new THREE.CylinderGeometry(0.015, 0.03, 0.8, 5);
        const tendril = new THREE.Mesh(tendrilGeo, moldMat);
        tendril.position.set(0.61, 0.9, (Math.random() - 0.5) * 0.3);
        tendril.rotation.z = -0.15;
        group.add(tendril);
    }

    return group;
}

// 2. Mono-Yellow Wall Panel Partition with Baseboard & Stain (Asset #2, #7, #8)
function createBackroomsWallSegment() {
    const group = new THREE.Group();

    // Grand wall panel geometry
    const wallGeo = new THREE.BoxGeometry(1.8, 3.2, 0.25);
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0xc9b458,
        roughness: 0.85,
        metalness: 0.05
    });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.y = 1.6;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    // Darker baseboards on both sides
    const baseboardGeo = new THREE.BoxGeometry(1.82, 0.14, 0.29);
    const baseboardMat = new THREE.MeshStandardMaterial({
        color: 0x451a03,
        roughness: 0.7,
        metalness: 0.1
    });
    const baseboard = new THREE.Mesh(baseboardGeo, baseboardMat);
    baseboard.position.y = 0.07;
    baseboard.castShadow = true;
    group.add(baseboard);

    // Vertical wallpaper stripe details
    const stripeGeo = new THREE.BoxGeometry(0.015, 3.0, 0.005);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xb59e45, roughness: 0.9 });

    for (let side of [-1, 1]) {
        for (let xOffset of [-0.55, 0, 0.55]) {
            const stripe = new THREE.Mesh(stripeGeo, stripeMat);
            stripe.position.set(xOffset, 1.6, side * 0.126);
            group.add(stripe);
        }
    }

    // Damp Water/Mold Stain at base (Asset #8)
    if (Math.random() < 0.6) {
        const stainGeo = new THREE.PlaneGeometry(0.7, 0.6);
        const stainMat = new THREE.MeshStandardMaterial({
            color: 0x2e2712,
            roughness: 0.95,
            transparent: true,
            opacity: 0.75
        });
        const stain = new THREE.Mesh(stainGeo, stainMat);
        stain.position.set((Math.random() - 0.5) * 0.6, 0.38, 0.13);
        group.add(stain);
    }

    // Random rotation (0 or 90 degrees)
    const rotY = Math.random() < 0.5 ? 0 : Math.PI / 2;
    group.rotation.y = rotY;

    return group;
}

// 3. Wall Air Vent Unit with Slats & Dripping Mold (Asset #6 & #8)
function createBackroomsAirVent() {
    const group = new THREE.Group();

    // Vent metallic housing box
    const ventGeo = new THREE.BoxGeometry(1.2, 0.7, 0.22);
    const ventMat = new THREE.MeshStandardMaterial({
        color: 0x52525b,
        metalness: 0.85,
        roughness: 0.3
    });
    const vent = new THREE.Mesh(ventGeo, ventMat);
    vent.position.y = 2.4;
    vent.castShadow = true;
    group.add(vent);

    // Slats cutouts inside vent
    const slatGeo = new THREE.BoxGeometry(0.95, 0.03, 0.02);
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.95 });
    for (let i = 0; i < 5; i++) {
        const slat = new THREE.Mesh(slatGeo, slatMat);
        slat.position.set(0, 2.6 - (i * 0.1), 0.115);
        group.add(slat);
    }

    // Support post underneath
    const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 2.0, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.75, roughness: 0.4 });
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.y = 1.0;
    post.castShadow = true;
    group.add(post);

    // Dark mold dripping down below vent slats (Asset #8)
    const dripGeo = new THREE.PlaneGeometry(0.5, 0.4);
    const dripMat = new THREE.MeshStandardMaterial({
        color: 0x171717,
        roughness: 0.95,
        transparent: true,
        opacity: 0.8
    });
    const drip = new THREE.Mesh(dripGeo, dripMat);
    drip.position.set(0, 1.9, 0.115);
    group.add(drip);

    return group;
}

// 4. Exposed Ceiling Pipe Structure (Asset #5)
function createBackroomsExposedPipe() {
    const group = new THREE.Group();

    // Main horizontal pipe running overhead
    const pipeGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8);
    pipeGeo.rotateZ(Math.PI / 2);
    const pipeMat = new THREE.MeshStandardMaterial({
        color: 0x71717a,
        metalness: 0.85,
        roughness: 0.35
    });
    const pipe = new THREE.Mesh(pipeGeo, pipeMat);
    pipe.position.y = 3.3;
    pipe.castShadow = true;
    group.add(pipe);

    // Flange coupling rings on pipe ends
    const flangeGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 8);
    flangeGeo.rotateZ(Math.PI / 2);
    const flangeMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.9 });
    for (let xPos of [-0.9, 0.9]) {
        const flange = new THREE.Mesh(flangeGeo, flangeMat);
        flange.position.set(xPos, 3.3, 0);
        group.add(flange);
    }

    // Vertical ceiling hanging rods (brackets)
    const rodGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6);
    const rodMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.9 });
    for (let xPos of [-0.6, 0.6]) {
        const rod = new THREE.Mesh(rodGeo, rodMat);
        rod.position.set(xPos, 3.65, 0);
        group.add(rod);
    }

    group.rotation.y = Math.random() < 0.5 ? 0 : Math.PI / 2;
    return group;
}

// 5. Overhead Suspended Ceiling Tile Grid & Embedded Light (Asset #9 & #4)
function createBackroomsCeilingGrid() {
    const group = new THREE.Group();

    // Tile grid frame at height y=3.5
    const gridGeo = new THREE.BoxGeometry(2.0, 0.06, 2.0);
    const gridMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d4, roughness: 0.9 });
    const ceilingGrid = new THREE.Mesh(gridGeo, gridMat);
    ceilingGrid.position.y = 3.5;
    ceilingGrid.castShadow = true;
    group.add(ceilingGrid);

    // Dark grid seams
    const seamGeo = new THREE.BoxGeometry(2.02, 0.07, 0.04);
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.8 });
    const s1 = new THREE.Mesh(seamGeo, seamMat);
    s1.position.y = 3.5;
    group.add(s1);

    const s2 = new THREE.Mesh(seamGeo, seamMat);
    s2.rotation.y = Math.PI / 2;
    s2.position.y = 3.5;
    group.add(s2);

    // Integrated fluorescent light box in center (Asset #4)
    const lightBoxGeo = new THREE.BoxGeometry(0.8, 0.06, 0.35);
    const lightBoxMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const lightBox = new THREE.Mesh(lightBoxGeo, lightBoxMat);
    lightBox.position.set(0, 3.46, 0);
    group.add(lightBox);

    // Downward point light
    const light = new THREE.PointLight(0xfde68a, 0.8, 4.0);
    light.position.set(0, 3.3, 0);
    group.add(light);

    return group;
}

// 6. SCA Creeping Mold Cluster (Asset #10 & #8)
function createBackroomsCreepingMold() {
    const group = new THREE.Group();

    // Dark mold spot base patch on floor
    const baseGeo = new THREE.CylinderGeometry(0.5, 0.55, 0.02, 12);
    const moldMat = new THREE.MeshStandardMaterial({
        color: 0x1c1917,
        roughness: 0.95
    });
    const basePatch = new THREE.Mesh(baseGeo, moldMat);
    basePatch.position.y = 0.01;
    basePatch.receiveShadow = true;
    group.add(basePatch);

    // Creeping tendrils radiating outwards and upwards
    const tendrilCount = 6;
    for (let i = 0; i < tendrilCount; i++) {
        const angle = (i / tendrilCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const len = 0.4 + Math.random() * 0.35;
        const tGeo = new THREE.CylinderGeometry(0.012, 0.035, len, 5);
        tGeo.rotateX(Math.PI / 2);
        const tendril = new THREE.Mesh(tGeo, moldMat);
        tendril.position.set(Math.cos(angle) * (len * 0.5), 0.015, Math.sin(angle) * (len * 0.5));
        tendril.rotation.y = angle;
        group.add(tendril);
    }

    return group;
}

// 7. Concrete Pillar (Upgraded)
function createBackroomsPillar() {
    const group = new THREE.Group();

    const pillarGeo = new THREE.CylinderGeometry(0.24, 0.24, 3.4, 10);
    const pillarMat = new THREE.MeshStandardMaterial({
        color: 0xa8a29e,
        roughness: 0.95,
        metalness: 0.05
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.y = 1.7;
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    // Top molding trim (Asset #7)
    const moldingGeo = new THREE.BoxGeometry(0.58, 0.14, 0.58);
    const moldingMat = new THREE.MeshStandardMaterial({
        color: 0xe7e5e4,
        roughness: 0.9
    });
    const molding = new THREE.Mesh(moldingGeo, moldingMat);
    molding.position.y = 3.33;
    molding.castShadow = true;
    group.add(molding);

    // Base molding (Asset #7)
    const baseMolding = molding.clone();
    baseMolding.position.y = 0.07;
    group.add(baseMolding);

    return group;
}

// 8. Dangling Fluorescent Light Fixture (Asset #4)
function createFluorescentFixture() {
    const group = new THREE.Group();

    const fixtureGeo = new THREE.BoxGeometry(0.85, 0.1, 0.22);
    const fixtureMat = new THREE.MeshStandardMaterial({
        color: 0x57534e,
        metalness: 0.85,
        roughness: 0.35
    });
    const fixture = new THREE.Mesh(fixtureGeo, fixtureMat);
    fixture.position.y = 1.2;
    fixture.castShadow = true;
    group.add(fixture);

    const tubeGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.75, 6);
    tubeGeo.rotateZ(Math.PI / 2);

    const tubeMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

    for (let offset of [-0.06, 0.06]) {
        const tube = new THREE.Mesh(tubeGeo, tubeMat);
        tube.position.set(0, 1.14, offset);
        group.add(tube);
    }

    const wireGeo = new THREE.CylinderGeometry(0.004, 0.004, 2.0, 4);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x27272a });

    const wire = new THREE.Mesh(wireGeo, wireMat);
    wire.position.set(-0.35, 2.15, 0);
    wire.rotation.z = 0.12;
    group.add(wire);

    group.rotation.set(
        (Math.random() - 0.5) * 0.15,
        Math.random() * Math.PI,
        0.15 + Math.random() * 0.15
    );

    const light = new THREE.PointLight(0xfde68a, 0.8, 3.5);
    light.position.y = 1.1;
    group.add(light);

    return group;
}

// Fill Obstacles randomly with strict pathway routing checks
// Separate grid generation math (CPU) from 3D object synthesis (GPU upload)
function generateObstacleLayoutGrid() {
    let attempts = 0;
    const maxAttempts = 50;
    const forbiddenArea = 4; // Space to clear around the base crystal

    while (attempts < maxAttempts) {
        // Clear any layout leftovers
        for (let x = 0; x < GRID_SIZE; x++) {
            for (let z = 0; z < GRID_SIZE; z++) {
                if (grid[x][z] === CELL_TYPES.OBSTACLE || grid[x][z] === CELL_TYPES.LAKE) {
                    grid[x][z] = CELL_TYPES.EMPTY;
                }
            }
        }

        // Generate organic lake clusters (Disabled for now)
        const numLakes = 0;
        for (let i = 0; i < numLakes; i++) {
            let cx = Math.floor(Math.random() * (GRID_SIZE - 8)) + 4;
            let cz = Math.floor(Math.random() * (GRID_SIZE - 8)) + 4;

            if (Math.abs(cx - BASE_COORD.x) < 5 && Math.abs(cz - BASE_COORD.z) < 5) continue;
            let nearSpawn = false;
            for (let s of SPAWN_POINTS) {
                if (Math.abs(cx - s.x) < 4 && Math.abs(cz - s.z) < 4) {
                    nearSpawn = true;
                    break;
                }
            }
            if (nearSpawn) continue;

            const clusterSize = Math.floor(Math.random() * 4) + 3; // 3-6 cells
            let cells = [{ x: cx, z: cz }];
            grid[cx][cz] = CELL_TYPES.LAKE;

            for (let j = 0; j < clusterSize; j++) {
                let parent = cells[Math.floor(Math.random() * cells.length)];
                let dir = [{ dx: 1, dz: 0 }, { dx: -1, dz: 0 }, { dx: 0, dz: 1 }, { dx: 0, dz: -1 }][Math.floor(Math.random() * 4)];
                let nx = parent.x + dir.dx;
                let nz = parent.z + dir.dz;

                if (nx >= 2 && nx < GRID_SIZE - 2 && nz >= 2 && nz < GRID_SIZE - 2) {
                    if (grid[nx][nz] === CELL_TYPES.EMPTY) {
                        if (Math.abs(nx - BASE_COORD.x) < 4 && Math.abs(nz - BASE_COORD.z) < 4) continue;
                        let nearS = false;
                        for (let s of SPAWN_POINTS) {
                            if (Math.abs(nx - s.x) < 3 && Math.abs(nz - s.z) < 3) {
                                nearS = true;
                                break;
                            }
                        }
                        if (!nearS) {
                            grid[nx][nz] = CELL_TYPES.LAKE;
                            cells.push({ x: nx, z: nz });
                        }
                    }
                }
            }
        }

        // Randomly generate candidate spots
        for (let x = 0; x < GRID_SIZE; x++) {
            for (let z = 0; z < GRID_SIZE; z++) {
                if (grid[x][z] !== CELL_TYPES.EMPTY) continue;

                // Clear circle around central base
                if (Math.abs(x - BASE_COORD.x) < forbiddenArea && Math.abs(z - BASE_COORD.z) < forbiddenArea) continue;

                // Clear circle around spawn points
                let isSpawnZone = false;
                for (let s of SPAWN_POINTS) {
                    if (Math.abs(x - s.x) < 2 && Math.abs(z - s.z) < 2) isSpawnZone = true;
                }
                if (isSpawnZone) continue;

                // Obstacle density probability (Cut in half: 4.5% general, 2% Mars, 3% Backrooms, 4% Space Colonization)
                let density = 0.045;
                if (typeof gameState !== 'undefined') {
                    if (gameState.currentBiome === 'mars') density = 0.02;
                    else if (gameState.currentBiome === 'backrooms') density = 0.03;
                    else if (gameState.currentBiome === 'space_colonization') density = 0.04;
                }
                if (Math.random() < density) {
                    grid[x][z] = CELL_TYPES.OBSTACLE;
                }
            }
        }

        // Validate the SDF: Can all spawn portals reach the base?
        computeSDF();

        let mapIsValid = true;
        for (let s of SPAWN_POINTS) {
            if (sdfGrid[s.x][s.z] === Infinity) {
                mapIsValid = false;
                break;
            }
        }

        if (mapIsValid) {
            break; // Good layout acquired!
        }
        attempts++;
    }
}

// Draw a batch of obstacles progressively to yield frames
function renderObstacles3DProgressive(startIndex = 0, batchSize = 12) {
    let cells = [];
    for (let x = 0; x < GRID_SIZE; x++) {
        for (let z = 0; z < GRID_SIZE; z++) {
            if (grid[x][z] === CELL_TYPES.OBSTACLE || grid[x][z] === CELL_TYPES.LAKE) {
                cells.push({ x, z });
            }
        }
    }

    const total = cells.length;
    const endIndex = Math.min(total, startIndex + batchSize);

    for (let i = startIndex; i < endIndex; i++) {
        const cell = cells[i];
        const x = cell.x;
        const z = cell.z;

        if (grid[x][z] === CELL_TYPES.OBSTACLE) {
            const wPos = gridToWorld(x, z);
            let model;

            if (gameState.currentBiome === 'mars') {
                const r = Math.random();
                if (r < 0.25) {
                    model = createMartianColumn();
                } else if (r < 0.5) {
                    model = createMartianBoulder();
                } else if (r < 0.75) {
                    model = createCarbonIceVent();
                } else {
                    model = createMartianLog();
                }
            } else if (gameState.currentBiome === 'volcanic') {
                const r = Math.random();
                if (r < 0.4) {
                    model = createVolcanicVent();
                } else if (r < 0.7) {
                    model = createObsidianSpire();
                } else {
                    model = createBurntStump();
                }
            } else if (gameState.currentBiome === 'europa') {
                model = createFrostCrystal();
            } else if (gameState.currentBiome === 'venus') {
                const r = Math.random();
                if (r < 0.3) {
                    model = createVenusianBasaltBoulder();
                } else if (r < 0.55) {
                    model = createVenusianOutpostRelay();
                } else if (r < 0.8) {
                    model = createVenusianBioSpire();
                } else {
                    model = createVenusianObsidianSpire();
                }
            } else if (gameState.currentBiome === 'backrooms') {
                const r = Math.random();
                // 35% chance Space Colonization, 35% chance Column Foundry, 30% chance original assets
                if (r < 0.35) {
                    model = createSpaceColAnomalyObstacle();
                } else if (r < 0.70) {
                    model = createFoundryAnomalyObstacle();
                } else {
                    const rOrig = (r - 0.70) / 0.30;
                    if (rOrig < 0.22) {
                        model = createBackroomsWallSegment();
                    } else if (rOrig < 0.42) {
                        model = createBackroomsColumn();
                    } else if (rOrig < 0.56) {
                        model = createBackroomsPillar();
                    } else if (rOrig < 0.70) {
                        model = createBackroomsAirVent();
                    } else if (rOrig < 0.82) {
                        model = createBackroomsExposedPipe();
                    } else if (rOrig < 0.92) {
                        model = createBackroomsCeilingGrid();
                    } else {
                        model = createBackroomsCreepingMold();
                    }
                }
            } else if (gameState.currentBiome === 'space_colonization') {
                // Boulders removed; only alien spires and bio corals
                if (Math.random() < 0.5) {
                    model = createSpaceColAnomalyObstacle();
                } else {
                    model = createBioPlant();
                }
            } else { // jungle / default
                model = createBioPlant();
            }

            const terrainHeight = window.getTerrainHeight ? window.getTerrainHeight(wPos.x, wPos.z) : 0;
            model.position.set(wPos.x, terrainHeight, wPos.z);
            scene.add(model);
            obstacleMeshes.push(model);
            Translator.optimizeMesh(model);

        } else if (grid[x][z] === CELL_TYPES.LAKE) {
            const wPos = gridToWorld(x, z);
            const terrainHeight = window.getTerrainHeight ? window.getTerrainHeight(wPos.x, wPos.z) : 0;

            let water;
            if (gameState.currentBiome === 'mars' || gameState.currentBiome === 'venus') {
                // Dry basalt depression
                const waterGeo = new THREE.BoxGeometry(CELL_SIZE, 0.2, CELL_SIZE);
                const waterMat = new THREE.MeshStandardMaterial({
                    color: 0x1c1917,
                    roughness: 0.92,
                    metalness: 0.15
                });
                water = new THREE.Mesh(waterGeo, waterMat);
                water.position.set(wPos.x, terrainHeight - 0.05, wPos.z);
            } else if (gameState.currentBiome === 'backrooms') {
                // Damp dark carpet puddle
                const waterGeo = new THREE.BoxGeometry(CELL_SIZE, 0.05, CELL_SIZE);
                const waterMat = new THREE.MeshStandardMaterial({
                    color: 0x3d3516,
                    roughness: 0.1,
                    metalness: 0.2,
                    transparent: true,
                    opacity: 0.7
                });
                water = new THREE.Mesh(waterGeo, waterMat);
                water.position.set(wPos.x, 0.025, wPos.z);
            } else {
                // Create blue bioluminescent water block (solid 5 blocks deep)
                const waterGeo = new THREE.BoxGeometry(CELL_SIZE, 5.0, CELL_SIZE);
                const waterMat = new THREE.MeshStandardMaterial({
                    color: 0x0284c7, // sky-blue
                    roughness: 0.12,
                    metalness: 0.75,
                    transparent: true,
                    opacity: 0.75,
                    emissive: 0x0369a1,
                    emissiveIntensity: 0.4
                });
                water = new THREE.Mesh(waterGeo, waterMat);
                water.position.set(wPos.x, -2.4, wPos.z);
            }
            water.userData = { isLake: true, gridX: x, gridZ: z };
            scene.add(water);
            lakeMeshes.push(water);

            // Spawn border decorations (reeds/rocks) on borders with empty land
            const dirs = [
                { dx: 1, dz: 0 },
                { dx: -1, dz: 0 },
                { dx: 0, dz: 1 },
                { dx: 0, dz: -1 }
            ];
            dirs.forEach(d => {
                const nx = x + d.dx;
                const nz = z + d.dz;
                if (nx >= 0 && nx < GRID_SIZE && nz >= 0 && nz < GRID_SIZE) {
                    if (grid[nx][nz] === CELL_TYPES.EMPTY) {
                        const edgeX = wPos.x + d.dx * (CELL_SIZE * 0.44);
                        const edgeZ = wPos.z + d.dz * (CELL_SIZE * 0.44);

                        if (gameState.currentBiome === 'mars') {
                            // spawn small red stones instead of green reeds!
                            if (Math.random() < 0.3) {
                                const rockGeo = new THREE.DodecahedronGeometry(0.06 + Math.random() * 0.06);
                                const rockMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.9 });
                                const rock = new THREE.Mesh(rockGeo, rockMat);
                                rock.position.set(edgeX + (Math.random() - 0.5) * 0.12, terrainHeight + 0.02, edgeZ + (Math.random() - 0.5) * 0.12);
                                scene.add(rock);
                                lakeMeshes.push(rock);
                            }
                        } else if (gameState.currentBiome === 'backrooms') {
                            // spawn small yellowed ceiling tile debris chunks near damp puddles
                            if (Math.random() < 0.25) {
                                const debrisGeo = new THREE.BoxGeometry(0.08 + Math.random() * 0.08, 0.01, 0.08 + Math.random() * 0.08);
                                const debrisMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d4, roughness: 0.9 });
                                const debris = new THREE.Mesh(debrisGeo, debrisMat);
                                debris.position.set(edgeX + (Math.random() - 0.5) * 0.1, 0.005, edgeZ + (Math.random() - 0.5) * 0.1);
                                debris.rotation.set((Math.random() - 0.5) * 0.1, Math.random() * Math.PI, (Math.random() - 0.5) * 0.1);
                                scene.add(debris);
                                lakeMeshes.push(debris);
                            }
                        } else {
                            if (Math.random() < 0.4) {
                                const reedCount = Math.floor(Math.random() * 2) + 1;
                                for (let k = 0; k < reedCount; k++) {
                                    const rx = edgeX + (Math.random() - 0.5) * 0.18;
                                    const rz = edgeZ + (Math.random() - 0.5) * 0.18;
                                    const reedGeo = new THREE.CylinderGeometry(0.01, 0.018, 0.45 + Math.random() * 0.25, 4);
                                    const reedMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
                                    const reed = new THREE.Mesh(reedGeo, reedMat);
                                    reed.position.set(rx, 0.2, rz);
                                    reed.rotation.x = (Math.random() - 0.5) * 0.18;
                                    reed.rotation.z = (Math.random() - 0.5) * 0.18;
                                    scene.add(reed);
                                    lakeMeshes.push(reed);
                                }
                            } else if (Math.random() < 0.18) {
                                const rockGeo = new THREE.DodecahedronGeometry(0.07 + Math.random() * 0.08);
                                const rockMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.85 });
                                const rock = new THREE.Mesh(rockGeo, rockMat);
                                rock.position.set(edgeX + (Math.random() - 0.5) * 0.12, 0.02, edgeZ + (Math.random() - 0.5) * 0.12);
                                scene.add(rock);
                                lakeMeshes.push(rock);
                            }
                        }
                    }
                }
            });
        }
    }

    return endIndex >= total;
}

// Backward compatibility synchronous wrapper
function populateJungle() {
    generateObstacleLayoutGrid();
    clearLakes();
    let finished = false;
    let currentIdx = 0;
    while (!finished) {
        finished = renderObstacles3DProgressive(currentIdx, 9999);
        currentIdx += 9999;
    }
}

function clearLakes() {
    lakeMeshes.forEach(obj => {
        scene.remove(obj);
        obj.traverse(child => {
            if (child.isMesh) {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(m => m.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            }
        });
    });
    lakeMeshes.length = 0;
}

function clearObstacles() {
    clearLakes();
    if (window.clearPolyplants) {
        window.clearPolyplants();
    }
    obstacleMeshes.forEach(obj => {
        scene.remove(obj);
        obj.traverse(child => {
            if (child.isMesh || child.isLine) {
                // Skip disposing template-based shared geometries/materials
                if (child.userData && child.userData.isClonedTemplate) {
                    return;
                }
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(m => m.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            }
        });
    });
    obstacleMeshes.length = 0;
}
