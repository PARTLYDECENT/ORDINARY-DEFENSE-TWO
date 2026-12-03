const enemies = [];
const ENEMY_SPECS = {
    hp: 60,
    speed: 2.8,
    goldReward: 12,
    damage: 1
};

class BaseEnemy {
    constructor(spawnPoint, { height, hpMultiplier = 1, speedMultiplier = 1, evolves = true, hpBarOffset = 0.35 }) {
        this.gridX = spawnPoint.x;
        this.gridZ = spawnPoint.z;
        this.targetGridX = spawnPoint.x;
        this.targetGridZ = spawnPoint.z;

        const worldPos = gridToWorld(spawnPoint.x, spawnPoint.z);
        this.position = new THREE.Vector3(worldPos.x, height, worldPos.z);

        this.levelScalar = 1.0 + (gameState.wave - 1) * 0.25;
        this.maxHp = Math.round(ENEMY_SPECS.hp * this.levelScalar * hpMultiplier);
        this.speed = (ENEMY_SPECS.speed + (gameState.wave * 0.05)) * speedMultiplier;
        this.evolutionTier = evolves ? (gameState.wave >= 9 ? 3 : gameState.wave >= 5 ? 2 : 1) : 1;
        if (this.evolutionTier === 2) {
            this.maxHp = Math.round(this.maxHp * 1.25);
            this.speed *= 1.15;
        } else if (this.evolutionTier === 3) {
            this.maxHp = Math.round(this.maxHp * 1.55);
            this.speed *= 1.3;
        }
        this.hp = this.maxHp;
        this.isDead = false;
        this.flashTimer = 0;
        this.slowTimer = 0;
        this.slowFactor = 1.0;
        this.hpBarOffset = hpBarOffset;
        this.legCycle = Math.random() * 100;
    }

    initializeMesh() {
        this.mesh = this.buildMesh();
        this.mesh.position.copy(this.position);
        scene.add(this.mesh);
    }

    applySlow(factor, duration) {
        this.slowFactor = Math.min(this.slowFactor, factor);
        this.slowTimer = Math.max(this.slowTimer, duration);
    }

    takeDamage(dmg) {
        if (this.isDead) return;
        this.hp -= dmg;
        this.flashTimer = 0.12;

        const percent = Math.max(0, this.hp / this.maxHp);
        this.hpFill.scale.x = percent;
        this.hpFill.position.x = -(1 - percent) * this.hpBarOffset;

        if (this.hp <= 0) {
            this.isDead = true;
            this.die();
        }
    }

    cleanup() {
        scene.remove(this.mesh);
        disposeEnemyMaterials(this.mesh);
    }

    findSDFStep(cx, cz) {
        return getNextSDFStep(cx, cz);
    }
}

class ScarabEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 0.25 });
        this.initializeMesh();
    }
    buildMesh() {
        const group = new THREE.Group();

        // Scarab outer hard shell (Low Poly Capsule style)
        const shellGeo = ENEMY_GEOMS.scarab.shell;
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            roughness: 0.1,
            metalness: 0.9,
            flatShading: true
        });
        const shell = new THREE.Mesh(shellGeo, this.bodyMat);
        shell.scale.set(1.3, 0.8, 1);
        shell.castShadow = true;
        group.add(shell);

        // Bioluminescent pattern under shell (glowing segment)
        const neonGeo = ENEMY_GEOMS.scarab.neon;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const neonStrip = new THREE.Mesh(neonGeo, this.neonMat);
        neonStrip.position.y = 0.1;
        group.add(neonStrip);

        // 6 segmented spider/insect legs
        this.legs = [];
        const legGeo = ENEMY_GEOMS.scarab.leg;
        const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });

        for (let i = 0; i < 6; i++) {
            const leg = new THREE.Mesh(legGeo, legMat);
            const isLeft = i % 2 === 0;
            const side = isLeft ? -1 : 1;
            const row = Math.floor(i / 2); // 0 (front), 1 (mid), 2 (back)

            leg.position.set(0.35 * side, -0.25, (row - 1) * 0.25);
            leg.rotation.z = 0.5 * side;
            group.add(leg);
            this.legs.push({ mesh: leg, side: side, row: row });
        }

        // Add simple HP bar floating above
        const barBackGeo = ENEMY_GEOMS.scarab.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 1.0;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.scarab.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 1.0, 0.01);
        group.add(this.hpFill);

        addEnemyEvolutionSpikes(group, this.evolutionTier);
        if (this.evolutionTier === 2) {
            group.scale.multiplyScalar(1.2);
        } else if (this.evolutionTier === 3) {
            group.scale.multiplyScalar(1.4);
        }
        return group;
    }

    die() {
        gameState.score += Math.round(15 * this.levelScalar);
        gameState.gold += ENEMY_SPECS.goldReward;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('scarab');
            window.CampaignManager.onGoldEarned(ENEMY_SPECS.goldReward);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0x38bdf8, 25);
        audio.playExplosion();
        this.cleanup();
    }

    update(dt) {
        if (this.isDead) return;

        if (this.evolutionTier === 3 && Math.random() < 0.18) {
            particles.spawnExplosion(this.position, 0xd946ef, 1);
        }

        // Handle Hit Flash Color Timer
        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444); // Flash bright red
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0x38bdf8);
            }
        }

        // Slow Timer decay
        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4); // Cyan indicator
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x38bdf8); // Standard cyan
            }
        }

        // Make the floating health bar always orient towards the camera view
        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Step leg wiggling animation while walking
        this.legCycle += dt * currentSpeed * 8;
        this.legs.forEach(leg => {
            const phase = leg.row * 1.5 + (leg.side > 0 ? Math.PI : 0);
            leg.mesh.rotation.x = Math.sin(this.legCycle + phase) * 0.4;
            leg.mesh.rotation.z = (0.5 + Math.cos(this.legCycle + phase) * 0.25) * leg.side;
        });

        // Flow Field Nav Logic (SDF Gradient movement)
        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, 0.25, currentWorldPos.z);

        const distToStep = this.position.distanceTo(targetPos);
        if (distToStep < 0.1) {
            // Snap position
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            // Arrived at Base Crystal!
            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= ENEMY_SPECS.damage;
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE BREACHED! -${ENEMY_SPECS.damage} HP`, "red");

                // Flash base color purple to red temporarily
                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);

                this.cleanup();
                checkGameOver();
                return;
            }

            // Query SDF for next step coordinates
            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            // Navigate towards current target coordinate center
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            // Smooth head turning
            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

class AntEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 0.2, hpMultiplier: 0.6, speedMultiplier: 1.5, hpBarOffset: 0.275 });
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();

        // Segmented Ant body: Abdomen, Thorax, Head
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x5a189a, // Deep violet
            roughness: 0.2,
            metalness: 0.8,
            flatShading: true
        });

        // 1. Abdomen
        const abGeo = ENEMY_GEOMS.ant.abdomen;
        const abdomen = new THREE.Mesh(abGeo, this.bodyMat);
        abdomen.position.set(0, 0, -0.35);
        abdomen.scale.set(1, 0.8, 1.4);
        abdomen.castShadow = true;
        group.add(abdomen);

        // 2. Thorax
        const thGeo = ENEMY_GEOMS.ant.thorax;
        const thorax = new THREE.Mesh(thGeo, this.bodyMat);
        thorax.position.set(0, 0.05, 0);
        thorax.scale.set(0.9, 0.9, 1.1);
        thorax.castShadow = true;
        group.add(thorax);

        // 3. Head
        const hdGeo = ENEMY_GEOMS.ant.head;
        const head = new THREE.Mesh(hdGeo, this.bodyMat);
        head.position.set(0, 0.08, 0.3);
        head.castShadow = true;
        group.add(head);

        // Bioluminescent strip (thorax top)
        const neonGeo = ENEMY_GEOMS.ant.neon;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0xf97316 }); // Orange neon
        const neonStrip = new THREE.Mesh(neonGeo, this.neonMat);
        neonStrip.position.set(0, 0.2, 0);
        group.add(neonStrip);

        // Ant legs (6 legs)
        this.legs = [];
        const legGeo = ENEMY_GEOMS.ant.leg;
        const legMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 });

        for (let i = 0; i < 6; i++) {
            const leg = new THREE.Mesh(legGeo, legMat);
            const isLeft = i % 2 === 0;
            const side = isLeft ? -1 : 1;
            const row = Math.floor(i / 2);

            leg.position.set(0.25 * side, -0.15, (row - 1) * 0.18);
            leg.rotation.z = 0.6 * side;
            group.add(leg);
            this.legs.push({ mesh: leg, side: side, row: row });
        }

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.ant.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 0.7;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.ant.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0xe11d48 }); // Red HP fill
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 0.7, 0.01);
        group.add(this.hpFill);

        addEnemyEvolutionSpikes(group, this.evolutionTier);
        if (this.evolutionTier === 2) {
            group.scale.multiplyScalar(1.2);
        } else if (this.evolutionTier === 3) {
            group.scale.multiplyScalar(1.4);
        }
        return group;
    }



    die() {
        gameState.score += Math.round(10 * this.levelScalar);
        gameState.gold += 8;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('ant');
            window.CampaignManager.onGoldEarned(8);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0xf97316, 15);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.evolutionTier === 3 && Math.random() < 0.18) {
            particles.spawnExplosion(this.position, 0xd946ef, 1);
        }

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0xf97316);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0xf97316);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        this.legCycle += dt * currentSpeed * 12;
        this.legs.forEach(leg => {
            const phase = leg.row * 1.5 + (leg.side > 0 ? Math.PI : 0);
            leg.mesh.rotation.x = Math.sin(this.legCycle + phase) * 0.45;
            leg.mesh.rotation.z = (0.6 + Math.cos(this.legCycle + phase) * 0.2) * leg.side;
        });

        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, 0.2, currentWorldPos.z);

        const distToStep = this.position.distanceTo(targetPos);
        if (distToStep < 0.15) {
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= 1;
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE BREACHED! -1 HP`, "red");
                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);
                this.cleanup();
                checkGameOver();
                return;
            }

            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

class GolemEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 0.35, hpMultiplier: 2.5, speedMultiplier: 0.65, hpBarOffset: 0.4 });
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();

        // Heavy stone carapace
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x4b5563, // Stone grey
            roughness: 0.95,
            metalness: 0.05,
            flatShading: true
        });

        const bodyGeo = ENEMY_GEOMS.golem.body;
        const body = new THREE.Mesh(bodyGeo, this.bodyMat);
        body.scale.set(1.1, 0.9, 1.2);
        body.castShadow = true;
        group.add(body);

        // Magma glows
        const neonGeo = ENEMY_GEOMS.golem.neon;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0xea580c }); // Magma orange
        const magma = new THREE.Mesh(neonGeo, this.neonMat);
        magma.position.set(0, 0.45, 0);
        group.add(magma);

        // 4 thick stubby legs
        this.legs = [];
        const legGeo = ENEMY_GEOMS.golem.leg;
        const legMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 });

        const legOffsets = [
            { x: -0.4, z: -0.3, sx: -1, sz: -1 },
            { x: 0.4, z: -0.3, sx: 1, sz: -1 },
            { x: -0.4, z: 0.3, sx: -1, sz: 1 },
            { x: 0.4, z: 0.3, sx: 1, sz: 1 }
        ];

        legOffsets.forEach((offset, i) => {
            const leg = new THREE.Mesh(legGeo, legMat);
            leg.position.set(offset.x, -0.3, offset.z);
            leg.rotation.z = 0.3 * offset.sx;
            group.add(leg);
            this.legs.push({ mesh: leg, side: offset.sx, row: i < 2 ? 0 : 1 });
        });

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.golem.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 1.3;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.golem.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0xea580c });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 1.3, 0.01);
        group.add(this.hpFill);

        addEnemyEvolutionSpikes(group, this.evolutionTier);
        if (this.evolutionTier === 2) {
            group.scale.multiplyScalar(1.2);
        } else if (this.evolutionTier === 3) {
            group.scale.multiplyScalar(1.4);
        }
        return group;
    }



    die() {
        gameState.score += Math.round(30 * this.levelScalar);
        gameState.gold += ENEMY_SPECS.goldReward * 2;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('golem');
            window.CampaignManager.onGoldEarned(ENEMY_SPECS.goldReward * 2);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0xea580c, 30);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.evolutionTier === 3 && Math.random() < 0.18) {
            particles.spawnExplosion(this.position, 0xd946ef, 1);
        }

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0xea580c);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0xea580c);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Heavy stamp animation
        this.legCycle += dt * currentSpeed * 6;
        this.legs.forEach(leg => {
            const phase = leg.row * 2.0 + (leg.side > 0 ? Math.PI : 0);
            leg.mesh.rotation.x = Math.sin(this.legCycle + phase) * 0.35;
            leg.mesh.rotation.z = (0.3 + Math.cos(this.legCycle + phase) * 0.15) * leg.side;
        });

        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, 0.35, currentWorldPos.z);

        const distToStep = this.position.distanceTo(targetPos);
        if (distToStep < 0.1) {
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= 2;
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE BREACHED! -2 HP`, "red");
                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);
                this.cleanup();
                checkGameOver();
                return;
            }

            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

class WaspEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 1.0, hpMultiplier: 0.5, speedMultiplier: 1.7, hpBarOffset: 0.25 });
        this.wingCycle = Math.random() * 100;
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();

        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0xca8a04, // Yellow wasp
            roughness: 0.15,
            metalness: 0.8,
            flatShading: true
        });

        // Abdomen
        const abGeo = ENEMY_GEOMS.wasp.abdomen;
        const abdomen = new THREE.Mesh(abGeo, this.bodyMat);
        abdomen.rotation.x = -Math.PI / 3;
        abdomen.position.set(0, 0, -0.3);
        abdomen.castShadow = true;
        group.add(abdomen);

        // Thorax
        const thGeo = ENEMY_GEOMS.wasp.thorax;
        const thorax = new THREE.Mesh(thGeo, this.bodyMat);
        thorax.position.set(0, 0.05, 0.1);
        thorax.castShadow = true;
        group.add(thorax);

        // Head
        const hdGeo = ENEMY_GEOMS.wasp.head;
        const head = new THREE.Mesh(hdGeo, this.bodyMat);
        head.position.set(0, 0.08, 0.25);
        group.add(head);

        // Glowing yellow stripe
        const neonGeo = ENEMY_GEOMS.wasp.neon;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const neon = new THREE.Mesh(neonGeo, this.neonMat);
        neon.position.set(0, 0.2, 0.1);
        group.add(neon);

        // Wing Left
        const wingGeo = ENEMY_GEOMS.wasp.wing;
        const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });

        this.wingL = new THREE.Mesh(wingGeo, wingMat);
        this.wingL.position.set(-0.35, 0.15, 0);
        this.wingL.rotation.y = 0.2;
        group.add(this.wingL);

        // Wing Right
        this.wingR = new THREE.Mesh(wingGeo, wingMat);
        this.wingR.position.set(0.35, 0.15, 0);
        this.wingR.rotation.y = -0.2;
        group.add(this.wingR);

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.wasp.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 0.8;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.wasp.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 0.8, 0.01);
        group.add(this.hpFill);

        addEnemyEvolutionSpikes(group, this.evolutionTier);
        if (this.evolutionTier === 2) {
            group.scale.multiplyScalar(1.2);
        } else if (this.evolutionTier === 3) {
            group.scale.multiplyScalar(1.4);
        }
        return group;
    }



    die() {
        gameState.score += Math.round(10 * this.levelScalar);
        gameState.gold += ENEMY_SPECS.goldReward;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('wasp');
            window.CampaignManager.onGoldEarned(ENEMY_SPECS.goldReward);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0xfacc15, 20);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.evolutionTier === 3 && Math.random() < 0.18) {
            particles.spawnExplosion(this.position, 0xd946ef, 1);
        }

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0xfacc15);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0xfacc15);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Wing flap
        this.wingCycle += dt * 38;
        this.wingL.rotation.z = Math.sin(this.wingCycle) * 0.5;
        this.wingR.rotation.z = -Math.sin(this.wingCycle) * 0.5;

        // Bobbing flight
        this.position.y = 1.0 + Math.sin(this.wingCycle * 0.15) * 0.12;

        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, this.position.y, currentWorldPos.z);

        const distToStep = this.position.distanceTo(targetPos);
        if (distToStep < 0.15) {
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= 1;
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE BREACHED! -1 HP`, "red");
                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);
                this.cleanup();
                checkGameOver();
                return;
            }

            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

class CarrierEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 0.3, hpMultiplier: 1.8, speedMultiplier: 0.8 });
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();
        group.scale.set(1.25, 1.25, 1.25);

        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x701a75, // Bloated purple
            roughness: 0.35,
            metalness: 0.7,
            flatShading: true
        });

        // Abdomen
        const abGeo = ENEMY_GEOMS.carrier.abdomen;
        const abdomen = new THREE.Mesh(abGeo, this.bodyMat);
        abdomen.scale.set(1.1, 1.0, 1.5);
        abdomen.position.set(0, 0, -0.3);
        abdomen.castShadow = true;
        group.add(abdomen);

        // Thorax
        const thGeo = ENEMY_GEOMS.carrier.thorax;
        const thorax = new THREE.Mesh(thGeo, this.bodyMat);
        thorax.position.set(0, 0.05, 0.15);
        thorax.castShadow = true;
        group.add(thorax);

        // Head
        const hdGeo = ENEMY_GEOMS.carrier.head;
        const head = new THREE.Mesh(hdGeo, this.bodyMat);
        head.position.set(0, 0.08, 0.4);
        group.add(head);

        // Spore pods
        const podGeo = ENEMY_GEOMS.carrier.pod;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

        const pod1 = new THREE.Mesh(podGeo, this.neonMat);
        pod1.position.set(-0.15, 0.28, -0.2);
        group.add(pod1);

        const pod2 = new THREE.Mesh(podGeo, this.neonMat);
        pod2.position.set(0.15, 0.28, -0.2);
        group.add(pod2);

        const pod3 = new THREE.Mesh(podGeo, this.neonMat);
        pod3.position.set(0, 0.32, -0.45);
        group.add(pod3);

        // Legs
        this.legs = [];
        const legGeo = ENEMY_GEOMS.carrier.leg;
        const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

        for (let i = 0; i < 6; i++) {
            const leg = new THREE.Mesh(legGeo, legMat);
            const isLeft = i % 2 === 0;
            const side = isLeft ? -1 : 1;
            const row = Math.floor(i / 2);

            leg.position.set(0.35 * side, -0.2, (row - 1) * 0.2);
            leg.rotation.z = 0.55 * side;
            group.add(leg);
            this.legs.push({ mesh: leg, side: side, row: row });
        }

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.carrier.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 1.0;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.carrier.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 1.0, 0.01);
        group.add(this.hpFill);

        addEnemyEvolutionSpikes(group, this.evolutionTier);
        if (this.evolutionTier === 2) {
            group.scale.multiplyScalar(1.2);
        } else if (this.evolutionTier === 3) {
            group.scale.multiplyScalar(1.4);
        }
        return group;
    }



    die() {
        gameState.score += Math.round(40 * this.levelScalar);
        gameState.gold += ENEMY_SPECS.goldReward * 1.5;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('carrier');
            window.CampaignManager.onGoldEarned(ENEMY_SPECS.goldReward * 1.5);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0x86198f, 35);
        audio.playExplosion();

        if (enemies.length < 150) {
            const spawn = { x: this.gridX, z: this.gridZ };
            enemies.push(new ScarabEnemy(spawn));
            enemies.push(new ScarabEnemy(spawn));
        }

        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.evolutionTier === 3 && Math.random() < 0.18) {
            particles.spawnExplosion(this.position, 0xd946ef, 1);
        }

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0x22c55e);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x22c55e);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Legs walking
        this.legCycle += dt * currentSpeed * 9;
        this.legs.forEach(leg => {
            const phase = leg.row * 1.5 + (leg.side > 0 ? Math.PI : 0);
            leg.mesh.rotation.x = Math.sin(this.legCycle + phase) * 0.4;
            leg.mesh.rotation.z = (0.55 + Math.cos(this.legCycle + phase) * 0.2) * leg.side;
        });

        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, 0.3, currentWorldPos.z);

        const distToStep = this.position.distanceTo(targetPos);
        if (distToStep < 0.1) {
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= 1;
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE BREACHED! -1 HP`, "red");
                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);
                this.cleanup();
                checkGameOver();
                return;
            }

            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

class UfoEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 1.8, hpMultiplier: 1.3, speedMultiplier: 0.75, hpBarOffset: 0.4 });
        const baseWorld = gridToWorld(BASE_COORD.x, BASE_COORD.z);
        this.targetPos = new THREE.Vector3(baseWorld.x, 1.8, baseWorld.z);
        this.attackCooldown = Math.random() * 2.0 + 1.0;
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();

        // 1. Saucer body (Flattened Cylinder)
        const bodyGeo = ENEMY_GEOMS.ufo.body;
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x334155,
            roughness: 0.1,
            metalness: 0.95
        });
        const saucer = new THREE.Mesh(bodyGeo, this.bodyMat);
        saucer.scale.set(1.4, 1.0, 1.4);
        saucer.castShadow = true;
        group.add(saucer);

        // 2. Glass Dome
        const domeGeo = ENEMY_GEOMS.ufo.dome;
        const domeMat = new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            transparent: true,
            opacity: 0.6,
            roughness: 0.05
        });
        const dome = new THREE.Mesh(domeGeo, domeMat);
        dome.position.y = 0.06;
        dome.scale.set(1.1, 1.1, 1.1);
        group.add(dome);

        // 3. Central Thruster
        const thrustGeo = ENEMY_GEOMS.ufo.thrust;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
        const thruster = new THREE.Mesh(thrustGeo, this.neonMat);
        thruster.position.y = -0.08;
        group.add(thruster);

        // 4. Downward glowing tractor beam visual (Translucent Cone)
        const coneGeo = ENEMY_GEOMS.ufo.cone;
        const coneMat = new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.12,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
        const beam = new THREE.Mesh(coneGeo, coneMat);
        beam.position.y = -0.9;
        group.add(beam);

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.ufo.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 0.6;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.ufo.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 0.6, 0.01);
        group.add(this.hpFill);

        addEnemyEvolutionSpikes(group, this.evolutionTier);
        if (this.evolutionTier === 2) {
            group.scale.multiplyScalar(1.2);
        } else if (this.evolutionTier === 3) {
            group.scale.multiplyScalar(1.4);
        }
        return group;
    }



    die() {
        gameState.score += Math.round(20 * this.levelScalar);
        gameState.gold += 18;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('ufo');
            window.CampaignManager.onGoldEarned(18);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0xa855f7, 30);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.evolutionTier === 3 && Math.random() < 0.18) {
            particles.spawnExplosion(this.position, 0xd946ef, 1);
        }

        // Disabling EMP beam weapon attacks towers
        this.attackCooldown -= dt;
        if (this.attackCooldown <= 0) {
            this.attackCooldown = 4.0; // 4 second attack rate
            let targetTower = null;
            let closestDist = 12.0; // 12 unit weapon range

            for (let tower of towers) {
                if (tower.disabledTimer && tower.disabledTimer > 0) continue;
                const dist = this.position.distanceTo(tower.position);
                if (dist < closestDist) {
                    closestDist = dist;
                    targetTower = tower;
                }
            }

            if (targetTower) {
                targetTower.disabledTimer = 3.0; // Disable for 3 seconds

                // Spawn Cylinder Beam mesh representing the tractor energy
                const beamGeo = new THREE.CylinderGeometry(0.08, 0.08, closestDist, 6);
                const beamMat = new THREE.MeshBasicMaterial({
                    color: 0xa855f7,
                    transparent: true,
                    opacity: 0.8,
                    blending: THREE.AdditiveBlending
                });
                const beamMesh = new THREE.Mesh(beamGeo, beamMat);

                const midPoint = new THREE.Vector3().addVectors(this.position, targetTower.position).multiplyScalar(0.5);
                beamMesh.position.copy(midPoint);

                beamMesh.lookAt(targetTower.position);
                beamMesh.rotation.x += Math.PI / 2;
                scene.add(beamMesh);

                audio.playLaserShoot();

                setTimeout(() => {
                    scene.remove(beamMesh);
                    beamGeo.dispose();
                    beamMat.dispose();
                }, 180);
            }
        }

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0xa855f7);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0xa855f7);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Saucer spin animation
        this.mesh.rotation.y += dt * 2.0;

        // Move directly toward target center in straight line (ignores SDF grid mapping)
        const distToTarget = this.position.distanceTo(this.targetPos);
        if (distToTarget < 0.25) {
            this.isDead = true;
            gameState.health -= 2; // Deals double damage
            updateStatsUI();
            audio.playBaseDamage();
            showToast(`NEXUS BREACHED by UFO! -2 HP`, "red");
            baseCrystal.material.color.setHex(0xef4444);
            setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);
            this.cleanup();
            checkGameOver();
            return;
        }

        const dir = new THREE.Vector3().subVectors(this.targetPos, this.position).normalize();
        this.position.addScaledVector(dir, currentSpeed * dt);
        this.mesh.position.copy(this.position);
    }
}

/* ==========================================
   TACTICAL CAMOUFLAGE INFILTRATOR (Stealth)
   ========================================== */
class StealthEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 0.22, hpMultiplier: 0.75, speedMultiplier: 1.25, evolves: false, hpBarOffset: 0.275 });
        this.isStealth = true;
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();

        // Stealth cloaked shell (highly translucent)
        const shellGeo = ENEMY_GEOMS.stealth.shell;
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x6b21a8,
            transparent: true,
            opacity: 0.18,
            roughness: 0.05,
            metalness: 0.95
        });
        const shell = new THREE.Mesh(shellGeo, this.bodyMat);
        shell.scale.set(1.1, 0.7, 1.4);
        shell.castShadow = true;
        group.add(shell);

        // Small purple glowing visor lens
        const visorGeo = ENEMY_GEOMS.stealth.visor;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.8 });
        const visor = new THREE.Mesh(visorGeo, this.neonMat);
        visor.position.set(0, 0.05, 0.25);
        group.add(visor);

        // 6 thin insect legs
        this.legs = [];
        const legGeo = ENEMY_GEOMS.stealth.leg;
        const legMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.5, transparent: true, opacity: 0.25 });
        for (let i = 0; i < 6; i++) {
            const leg = new THREE.Mesh(legGeo, legMat);
            const isLeft = i % 2 === 0;
            const side = isLeft ? -1 : 1;
            const row = Math.floor(i / 2);
            leg.position.set(0.3 * side, -0.18, (row - 1) * 0.2);
            leg.rotation.z = 0.65 * side;
            group.add(leg);
            this.legs.push({ mesh: leg, side: side, row: row });
        }

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.stealth.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 0.8;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.stealth.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 0.8, 0.01);
        group.add(this.hpFill);

        return group;
    }



    die() {
        gameState.score += Math.round(18 * this.levelScalar);
        gameState.gold += 15;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('stealth');
            window.CampaignManager.onGoldEarned(15);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0xc084fc, 18);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0xc084fc);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0xc084fc);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Leg movement
        this.legCycle += dt * currentSpeed * 9;
        this.legs.forEach(leg => {
            const phase = leg.row * 1.5 + (leg.side > 0 ? Math.PI : 0);
            leg.mesh.rotation.x = Math.sin(this.legCycle + phase) * 0.4;
            leg.mesh.rotation.z = (0.65 + Math.cos(this.legCycle + phase) * 0.25) * leg.side;
        });

        // Follow flow field path
        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, 0.22, currentWorldPos.z);
        const distToStep = this.position.distanceTo(targetPos);

        if (distToStep < 0.1) {
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= 1;
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE CLOAK BREACHED! -1 HP`, "red");

                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);

                this.cleanup();
                checkGameOver();
                return;
            }

            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

/* ==========================================
   ARMORED LEVIATHAN WALKER (Ram Shield)
   ========================================== */
class RamEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 0.4, hpMultiplier: 3.8, speedMultiplier: 0.6, evolves: false, hpBarOffset: 0.45 });
        this.isShielded = true;
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();
        group.scale.set(1.4, 1.4, 1.4);

        // Heavy walker chassis box
        const chassisGeo = ENEMY_GEOMS.ram.chassis;
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x3f3f46,
            roughness: 0.25,
            metalness: 0.9,
        });
        const chassis = new THREE.Mesh(chassisGeo, this.bodyMat);
        chassis.castShadow = true;
        group.add(chassis);

        // Bioluminescent charging power cell
        const powerGeo = ENEMY_GEOMS.ram.power;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0xeab308 }); // glowing amber
        const cell = new THREE.Mesh(powerGeo, this.neonMat);
        cell.position.y = 0.26;
        group.add(cell);

        // Dual Heavy Front Shields
        const shieldMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.95, roughness: 0.15 });
        const shieldGeo = ENEMY_GEOMS.ram.shield;
        const shieldL = new THREE.Mesh(shieldGeo, shieldMat);
        shieldL.position.set(-0.35, 0.05, 0.22);
        shieldL.rotation.y = 0.2;
        group.add(shieldL);

        const shieldR = new THREE.Mesh(shieldGeo, shieldMat);
        shieldR.position.set(0.35, 0.05, 0.22);
        shieldR.rotation.y = -0.2;
        group.add(shieldR);

        // 4 heavy thick hydraulic legs
        this.legs = [];
        const legGeo = ENEMY_GEOMS.ram.leg;
        const legMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 });
        for (let i = 0; i < 4; i++) {
            const leg = new THREE.Mesh(legGeo, legMat);
            const isLeft = i % 2 === 0;
            const side = isLeft ? -1 : 1;
            const isFront = i < 2;
            leg.position.set(0.28 * side, -0.32, (isFront ? 1 : -1) * 0.2);
            leg.rotation.z = 0.4 * side;
            group.add(leg);
            this.legs.push({ mesh: leg, side: side, isFront: isFront });
        }

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.ram.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 0.9;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.ram.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 0.9, 0.01);
        group.add(this.hpFill);

        return group;
    }


    takeDamage(dmg, isExplosionOrLaser = false) {
        const actualDmg = isExplosionOrLaser ? dmg : dmg * 0.6;
        super.takeDamage(actualDmg);
    }


    die() {
        gameState.score += Math.round(30 * this.levelScalar);
        gameState.gold += 30; // heavy reward
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('ram');
            window.CampaignManager.onGoldEarned(30);
        }
        particles.spawnExplosion(this.position, 0xeab308, 35);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0xeab308);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0xeab308);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Hydraulics walker animation
        this.legCycle += dt * currentSpeed * 7;
        this.legs.forEach(leg => {
            const phase = (leg.isFront ? 0 : Math.PI) + (leg.side > 0 ? Math.PI / 2 : 0);
            leg.mesh.rotation.x = Math.sin(this.legCycle + phase) * 0.35;
            leg.mesh.rotation.z = (0.4 + Math.cos(this.legCycle + phase) * 0.15) * leg.side;
        });

        // SDF Movement
        const currentWorldPos = gridToWorld(this.targetGridX, this.targetGridZ);
        const targetPos = new THREE.Vector3(currentWorldPos.x, 0.4, currentWorldPos.z);
        const distToStep = this.position.distanceTo(targetPos);

        if (distToStep < 0.1) {
            this.gridX = this.targetGridX;
            this.gridZ = this.targetGridZ;

            if (this.gridX === BASE_COORD.x && this.gridZ === BASE_COORD.z) {
                this.isDead = true;
                gameState.health -= 3; // massive damage
                updateStatsUI();
                audio.playBaseDamage();
                showToast(`BASE RAMMED BY LEVIATHAN! -3 HP`, "red");

                baseCrystal.material.color.setHex(0xef4444);
                setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);

                this.cleanup();
                checkGameOver();
                return;
            }

            const nextStep = this.findSDFStep(this.gridX, this.gridZ);
            this.targetGridX = nextStep.x;
            this.targetGridZ = nextStep.z;
        } else {
            const dir = new THREE.Vector3().subVectors(targetPos, this.position).normalize();
            this.position.addScaledVector(dir, currentSpeed * dt);
            this.mesh.position.copy(this.position);

            const lookTarget = this.position.clone().add(dir);
            this.mesh.lookAt(lookTarget);
        }
    }

}

/* ==========================================
   RECON SCOUT DRONE (Zig-zag Air Scout)
   ========================================== */
class ScoutEnemy extends BaseEnemy {
    constructor(spawnPoint) {
        super(spawnPoint, { height: 1.4, hpMultiplier: 0.5, speedMultiplier: 1.65, evolves: false, hpBarOffset: 0.3 });
        const baseWorld = gridToWorld(BASE_COORD.x, BASE_COORD.z);
        this.targetPos = new THREE.Vector3(baseWorld.x, 1.4, baseWorld.z);
        this.wigglePhase = Math.random() * Math.PI * 2;
        this.initializeMesh();
    }

    buildMesh() {
        const group = new THREE.Group();

        // Delta wing jet design
        const jetGeo = ENEMY_GEOMS.scout.jet;
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: 0x064e3b,
            metalness: 0.82,
            roughness: 0.22
        });
        const jet = new THREE.Mesh(jetGeo, this.bodyMat);
        jet.castShadow = true;
        group.add(jet);

        // Mini green glow visor/lens
        const visorGeo = ENEMY_GEOMS.scout.visor;
        this.neonMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const visor = new THREE.Mesh(visorGeo, this.neonMat);
        visor.position.set(0, 0.04, 0.42);
        group.add(visor);

        // Back green exhaust thrusters
        const thrusterGeo = ENEMY_GEOMS.scout.thruster;
        const thrustMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const thrustL = new THREE.Mesh(thrusterGeo, thrustMat);
        thrustL.position.set(-0.15, -0.02, -0.42);
        group.add(thrustL);

        const thrustR = thrustL.clone();
        thrustR.position.x = 0.15;
        group.add(thrustR);

        // HP Bar
        const barBackGeo = ENEMY_GEOMS.scout.barBack;
        const barBackMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        this.hpBack = new THREE.Mesh(barBackGeo, barBackMat);
        this.hpBack.position.y = 0.5;
        group.add(this.hpBack);

        const barFillGeo = ENEMY_GEOMS.scout.barFill;
        this.hpFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        this.hpFill = new THREE.Mesh(barFillGeo, this.hpFillMat);
        this.hpFill.position.set(0, 0.5, 0.01);
        group.add(this.hpFill);

        return group;
    }



    die() {
        gameState.score += Math.round(15 * this.levelScalar);
        gameState.gold += 10;
        if (window.CampaignManager && window.CampaignManager.isActive) {
            window.CampaignManager.onEnemyKilled('scout');
            window.CampaignManager.onGoldEarned(10);
        }
        updateStatsUI();
        particles.spawnExplosion(this.position, 0x22c55e, 18);
        audio.playExplosion();
        this.cleanup();
    }


    update(dt) {
        if (this.isDead) return;

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.neonMat.color.setHex(0xef4444);
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(this.slowTimer > 0 ? 0x06b6d4 : 0x22c55e);
            }
        }

        let currentSpeed = this.speed;
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            currentSpeed *= this.slowFactor;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x06b6d4);
            }
        } else {
            this.slowFactor = 1.0;
            if (this.flashTimer <= 0) {
                this.neonMat.color.setHex(0x22c55e);
            }
        }

        this.hpBack.lookAt(camera.position);
        this.hpFill.lookAt(camera.position);

        // Move directly towards base with zig-zag weaving maneuver
        const distToTarget = this.position.distanceTo(this.targetPos);
        if (distToTarget < 0.25) {
            this.isDead = true;
            gameState.health -= 1;
            updateStatsUI();
            audio.playBaseDamage();
            showToast(`NEXUS INFILTRATED BY SCOUT JET! -1 HP`, "red");

            baseCrystal.material.color.setHex(0xef4444);
            setTimeout(() => baseCrystal.material.color.setHex(0xec4899), 300);

            this.cleanup();
            checkGameOver();
            return;
        }

        const dir = new THREE.Vector3().subVectors(this.targetPos, this.position).normalize();
        const sideDir = new THREE.Vector3(-dir.z, 0, dir.x).normalize();

        // Move forward
        this.position.addScaledVector(dir, currentSpeed * dt);
        // Wiggle sideward drift
        const waveOffset = Math.sin(Date.now() * 0.007 + this.wigglePhase) * 0.09;
        this.position.addScaledVector(sideDir, waveOffset);

        this.mesh.position.copy(this.position);
        this.mesh.lookAt(this.targetPos);
    }
}

/* ==========================================
   PARTICLE SYSTEMS ENGINE
   ========================================== */
