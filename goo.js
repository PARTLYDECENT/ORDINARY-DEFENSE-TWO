/* =========================================================================
   HYDROCARBON GOO DEPOSIT SYSTEM (goo.js)
   Spawns a procedural 3D Hydrocarbon Goo deposit pool with bubbling goo
   droplets and bio-luminescent green lighting.
   Can be harvested for bio-fuel/credits and automatically respawns after 15s.
   ========================================================================= */

(function() {
    'use strict';

    window.activeHydrocarbonGoo = null;

    class HydrocarbonGooDeposit {
        constructor(scene, grid, gridSize = 40, cellSize = 2.0, forceCoords = null) {
            this.scene = scene;
            this.grid = grid;
            this.gridSize = gridSize;
            this.cellSize = cellSize;
            this.isHarvested = false;
            this.mesh = null;
            this.light = null;
            this.bubbles = [];

            this.init(forceCoords);
        }

        init(forceCoords) {
            let gx, gz;
            if (forceCoords && forceCoords.x !== undefined && forceCoords.z !== undefined) {
                gx = forceCoords.x;
                gz = forceCoords.z;
            } else {
                // Find a random open cell on the map
                let found = false;
                let attempts = 0;
                while (!found && attempts < 100) {
                    gx = Math.floor(Math.random() * (this.gridSize - 8)) + 4;
                    gz = Math.floor(Math.random() * (this.gridSize - 8)) + 4;
                    if (this.grid[gx] && this.grid[gx][gz] === 0) { // CELL_TYPES.EMPTY
                        found = true;
                    }
                    attempts++;
                }
                if (!found) { gx = 18; gz = 18; }
            }

            this.gridX = gx;
            this.gridZ = gz;

            const wx = (gx - this.gridSize / 2) * this.cellSize + this.cellSize / 2;
            const wz = (gz - this.gridSize / 2) * this.cellSize + this.cellSize / 2;
            const terrainHeight = window.getTerrainHeight ? window.getTerrainHeight(wx, wz) : 0;

            // 1. Group container
            this.mesh = new THREE.Group();
            this.mesh.position.set(wx, terrainHeight + 0.05, wz);
            this.mesh.userData = { isHydrocarbonGoo: true, gooInstance: this, gridX: gx, gridZ: gz };

            // 2. Viscous Hydrocarbon Tar Pool Base
            const poolGeo = new THREE.CylinderGeometry(1.2, 1.4, 0.1, 16);
            const poolMat = new THREE.MeshStandardMaterial({
                color: 0x052e16,
                roughness: 0.1,
                metalness: 0.9,
                emissive: 0x064e3b,
                emissiveIntensity: 0.4
            });
            const poolMesh = new THREE.Mesh(poolGeo, poolMat);
            poolMesh.userData = { isHydrocarbonGoo: true, gooInstance: this };
            this.mesh.add(poolMesh);

            // 3. Glowing Core Slime Disc
            const coreGeo = new THREE.CylinderGeometry(0.85, 0.9, 0.12, 12);
            const coreMat = new THREE.MeshStandardMaterial({
                color: 0x22c55e,
                emissive: 0x10b981,
                emissiveIntensity: 0.8,
                roughness: 0.2
            });
            const coreMesh = new THREE.Mesh(coreGeo, coreMat);
            coreMesh.position.y = 0.02;
            coreMesh.userData = { isHydrocarbonGoo: true, gooInstance: this };
            this.mesh.add(coreMesh);

            // 4. Bubbling Goo Droplets
            const bubbleMat = new THREE.MeshStandardMaterial({
                color: 0x4ade80,
                emissive: 0x22c55e,
                emissiveIntensity: 0.9,
                roughness: 0.1
            });
            const bubbleOffsets = [
                { x: -0.35, z: 0.2, r: 0.22, speed: 2.4, phase: 0 },
                { x: 0.3, z: -0.25, r: 0.18, speed: 3.1, phase: 1.2 },
                { x: 0.05, z: 0.35, r: 0.25, speed: 2.8, phase: 2.4 }
            ];

            bubbleOffsets.forEach(b => {
                const bGeo = new THREE.SphereGeometry(b.r, 10, 10);
                const bMesh = new THREE.Mesh(bGeo, bubbleMat);
                bMesh.position.set(b.x, 0.15, b.z);
                bMesh.userData = { isHydrocarbonGoo: true, gooInstance: this, baseHeight: 0.15, speed: b.speed, phase: b.phase };
                this.mesh.add(bMesh);
                this.bubbles.push(bMesh);
            });

            // 5. Bio-Fuel Green Light
            this.light = new THREE.PointLight(0x10b981, 2.5, 12.0);
            this.light.position.set(0, 0.8, 0);
            this.mesh.add(this.light);

            this.scene.add(this.mesh);

            if (window.interactiveTargets && Array.isArray(window.interactiveTargets)) {
                window.interactiveTargets.push(this.mesh);
                poolMesh.userData.interactiveTarget = true;
                coreMesh.userData.interactiveTarget = true;
            }

            // Spawn notification toast
            if (window.showToast) {
                window.showToast(`HYDROCARBON GOO DEPOSIT DETECTED AT (${gx}, ${gz})!`, "green");
            }
            if (window.particles && typeof window.particles.spawnExplosion === 'function') {
                window.particles.spawnExplosion(new THREE.Vector3(wx, terrainHeight + 0.5, wz), 0x22c55e, 20);
            }
        }

        update(dt) {
            if (this.isHarvested || !this.mesh) return;

            const time = performance.now() * 0.001;
            // Animate bubbling goo droplets
            this.bubbles.forEach(b => {
                const h = b.userData.baseHeight + Math.sin(time * b.userData.speed + b.userData.phase) * 0.08;
                b.position.y = Math.max(0.08, h);
            });

            // Pulsing light intensity
            if (this.light) {
                this.light.intensity = 2.0 + Math.sin(time * 3.0) * 0.8;
            }
        }

        harvest() {
            if (this.isHarvested) return;
            this.isHarvested = true;

            const pos = this.mesh.position.clone();

            // Reward player
            if (window.gameState) {
                window.gameState.gold = (window.gameState.gold || 0) + 150;
                window.gameState.sciencePoints = (window.gameState.sciencePoints || 0) + 75;
                if (window.updateSurvivalHUD) window.updateSurvivalHUD();
                if (window.updateStatsUI) window.updateStatsUI();
            }

            if (window.showToast) {
                window.showToast("HARVESTED HYDROCARBON GOO! (+150 Bio-Fuel, +75 SP)", "lime");
            }
            if (window.audio && typeof window.audio.playBuild === 'function') {
                window.audio.playBuild();
            }
            if (window.particles && typeof window.particles.spawnExplosion === 'function') {
                window.particles.spawnExplosion(pos, 0x22c55e, 35);
            }

            // Remove mesh and light from scene
            if (this.scene && this.mesh) {
                this.scene.remove(this.mesh);
            }
            if (window.interactiveTargets) {
                const idx = window.interactiveTargets.indexOf(this.mesh);
                if (idx !== -1) window.interactiveTargets.splice(idx, 1);
            }

            window.activeHydrocarbonGoo = null;

            // Automatic 15-second Respawn Timer
            console.log("[Hydrocarbon Goo] Deposit harvested! Respawning in 15 seconds...");
            setTimeout(() => {
                if (window.scene && window.grid) {
                    window.spawnHydrocarbonGoo(window.scene, window.grid, window.GRID_SIZE || 40, window.CELL_SIZE || 2.0);
                    if (window.showToast) {
                        window.showToast("NEW HYDROCARBON GOO DEPOSIT REGENERATED!", "green");
                    }
                }
            }, 15000);
        }
    }

    window.spawnHydrocarbonGoo = function(scene, grid, gridSize, cellSize, forceCoords = null) {
        if (window.activeHydrocarbonGoo) {
            window.clearHydrocarbonGoo();
        }
        window.activeHydrocarbonGoo = new HydrocarbonGooDeposit(scene, grid, gridSize, cellSize, forceCoords);
        return window.activeHydrocarbonGoo;
    };

    window.clearHydrocarbonGoo = function() {
        if (window.activeHydrocarbonGoo) {
            const goo = window.activeHydrocarbonGoo;
            if (goo.scene && goo.mesh) goo.scene.remove(goo.mesh);
            window.activeHydrocarbonGoo = null;
        }
    };

    window.updateHydrocarbonGoo = function(dt) {
        if (window.activeHydrocarbonGoo) {
            window.activeHydrocarbonGoo.update(dt);
        }
    };
})();
