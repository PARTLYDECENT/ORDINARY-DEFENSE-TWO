/* =========================================================================
   IRON MINER VEHICLE & PATHFINDING MANAGER (ironminer.js)
   Autonomous mobile Colony Extractor MK-IV with BFS pathfinding,
   selective drill rotation (only rotates while moving or mining),
   and high performance optimized geometry.
   ========================================================================= */

(function() {
    // Shared PBR Material Cache to prevent texture duplicate thrashing
    let pbrCache = null;

    function getIronMinerMaterials() {
        if (pbrCache) return pbrCache;

        function createPBRMat(opts) {
            const { baseHex, type, rustLevel = 0.5, scratchLevel = 0.5, repeat = 1 } = opts;
            const size = 128; // Optimized canvas size for crisp performance
            const createCtx = () => {
                const canvas = document.createElement('canvas');
                canvas.width = size; canvas.height = size;
                return canvas.getContext('2d');
            };

            const ctxAlbedo = createCtx();
            const ctxRough = createCtx();
            const ctxMetal = createCtx();
            const ctxBump = createCtx();

            ctxAlbedo.fillStyle = baseHex;
            ctxAlbedo.fillRect(0, 0, size, size);

            if (type === 'painted') {
                ctxRough.fillStyle = '#999999'; ctxMetal.fillStyle = '#111111'; ctxBump.fillStyle = '#888888';
            } else if (type === 'metal') {
                ctxRough.fillStyle = '#666666'; ctxMetal.fillStyle = '#eeeeee'; ctxBump.fillStyle = '#888888';
            } else if (type === 'track') {
                ctxRough.fillStyle = '#cccccc'; ctxMetal.fillStyle = '#000000'; ctxBump.fillStyle = '#888888';
            }

            [ctxRough, ctxMetal, ctxBump].forEach(ctx => ctx.fillRect(0, 0, size, size));

            if (type === 'track') {
                ctxBump.fillStyle = '#ffffff';
                for (let y = 0; y < size; y += 16) {
                    ctxBump.fillRect(0, y + 4, size, 8);
                }
            }

            const numScratches = 60 * scratchLevel;
            for (let i = 0; i < numScratches; i++) {
                let x = Math.random() * size;
                let y = Math.random() * size;
                let len = Math.random() * 12 + 4;
                let ang = Math.random() * Math.PI * 2;

                [ctxAlbedo, ctxRough, ctxMetal, ctxBump].forEach(ctx => {
                    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
                    ctx.lineWidth = 1.0;
                });

                ctxAlbedo.strokeStyle = type === 'painted' ? '#cccccc' : '#ffffff'; ctxAlbedo.stroke();
                ctxRough.strokeStyle = '#222222'; ctxRough.stroke();
                ctxMetal.strokeStyle = '#ffffff'; ctxMetal.stroke();
                ctxBump.strokeStyle = '#333333'; ctxBump.stroke();
            }

            const maps = {
                map: new THREE.CanvasTexture(ctxAlbedo.canvas),
                roughnessMap: new THREE.CanvasTexture(ctxRough.canvas),
                metalnessMap: new THREE.CanvasTexture(ctxMetal.canvas),
                bumpMap: new THREE.CanvasTexture(ctxBump.canvas),
            };

            Object.values(maps).forEach(t => {
                t.wrapS = t.wrapT = THREE.RepeatWrapping;
                t.repeat.set(repeat, repeat);
            });

            return new THREE.MeshPhysicalMaterial({
                map: maps.map,
                roughnessMap: maps.roughnessMap,
                metalnessMap: maps.metalnessMap,
                bumpMap: maps.bumpMap,
                bumpScale: 0.03,
                clearcoat: type === 'painted' ? 0.3 : 0.0,
                clearcoatRoughness: 0.7
            });
        }

        pbrCache = {
            armor: createPBRMat({ baseHex: '#4a5359', type: 'painted', rustLevel: 0.6, scratchLevel: 1.0, repeat: 2 }),
            chassisDark: createPBRMat({ baseHex: '#1a1c1e', type: 'metal', rustLevel: 0.4, scratchLevel: 0.6, repeat: 2 }),
            accentOrange: createPBRMat({ baseHex: '#b53b00', type: 'painted', rustLevel: 0.5, scratchLevel: 1.2, repeat: 1 }),
            tracks: createPBRMat({ baseHex: '#151515', type: 'track', rustLevel: 0.2, scratchLevel: 0.1, repeat: 4 }),
            steel: createPBRMat({ baseHex: '#8899a6', type: 'metal', rustLevel: 0.2, scratchLevel: 1.5, repeat: 1 }),
            glowOrange: new THREE.MeshBasicMaterial({ color: 0xff6600 }),
            glowCyan: new THREE.MeshBasicMaterial({ color: 0x00ffff }),
            glass: new THREE.MeshPhysicalMaterial({
                color: 0x111111, metalness: 0.9, roughness: 0.0, transparent: true, opacity: 0.7
            })
        };

        return pbrCache;
    }

    window.IronExtractorVehicle = class IronExtractorVehicle {
        constructor(scene, padTower) {
            this.scene = scene;
            this.padTower = padTower;
            this.state = 'idle'; // idle, moving_to_ore, mining, returning
            this.speed = 3.5;
            this.targetDeposit = null;
            this.miningTimer = 0;
            this.time = 0;
            this.isMoving = false;
            this.isMining = false;
            this.path = [];
            this.pathIndex = 0;

            this.position = new THREE.Vector3().copy(padTower.position);
            this.position.y = 0.15;

            this.animatedParts = { wheels: [], drills: [], treads: [] };
            this.mesh = this.buildMesh();
            this.mesh.position.copy(this.position);
            
            // Ensure dynamic matrix auto-updating for movement and rotation
            this.mesh.matrixAutoUpdate = true;
            this.mesh.traverse(child => {
                child.matrixAutoUpdate = true;
            });
            this.scene.add(this.mesh);
        }

        buildMesh() {
            const mats = getIronMinerMaterials();
            const rigGroup = new THREE.Group();

            const buildTracks = (xOffset, parts) => {
                const trackGroup = new THREE.Group();
                trackGroup.position.x = xOffset;

                const housing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 12), mats.armor);
                housing.position.y = 1.8;
                housing.castShadow = true;
                trackGroup.add(housing);

                const core = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 10), mats.chassisDark);
                core.position.y = 1.2;
                core.castShadow = true;
                trackGroup.add(core);

                const wheelRadius = 0.65;
                const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 1.6, 12);
                wheelGeo.rotateZ(Math.PI / 2);

                for (let i = -4; i <= 4; i += 2.5) {
                    const wheel = new THREE.Mesh(wheelGeo, mats.steel);
                    wheel.position.set(0, wheelRadius + 0.1, i);
                    wheel.castShadow = true;
                    trackGroup.add(wheel);
                    parts.wheels.push(wheel);
                }

                const sprocketGeo = new THREE.CylinderGeometry(0.9, 0.9, 1.5, 12);
                sprocketGeo.rotateZ(Math.PI / 2);
                [-5, 5].forEach(z => {
                    const sprocket = new THREE.Mesh(sprocketGeo, mats.accentOrange);
                    sprocket.position.set(0, 1.3, z);
                    sprocket.castShadow = true;
                    trackGroup.add(sprocket);
                    parts.wheels.push(sprocket);
                });

                // Optimized 24 treads
                const treadGeo = new THREE.BoxGeometry(1.8, 0.1, 0.4);
                const numTreads = 24;
                for (let i = 0; i < numTreads; i++) {
                    const tread = new THREE.Mesh(treadGeo, mats.tracks);
                    const t = i / numTreads;
                    trackGroup.add(tread);
                    parts.treads.push({ mesh: tread, t: t });
                }
                return trackGroup;
            };

            const buildChassis = () => {
                const chassis = new THREE.Group();
                const hull = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 10), mats.armor);
                hull.position.y = 3.0;
                hull.castShadow = true;
                chassis.add(hull);

                const belly = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 8), mats.chassisDark);
                belly.position.y = 1.8;
                chassis.add(belly);

                // Refinery module
                const refinery = new THREE.Group();
                refinery.position.set(0, 4.8, -2.5);

                const tankGeo = new THREE.CylinderGeometry(1.8, 1.8, 3.5, 12);
                tankGeo.rotateZ(Math.PI / 2);
                const tank = new THREE.Mesh(tankGeo, mats.steel);
                refinery.add(tank);

                const coreGeo = new THREE.CylinderGeometry(1.6, 1.6, 3.6, 12);
                coreGeo.rotateZ(Math.PI / 2);
                const core = new THREE.Mesh(coreGeo, mats.glowOrange);
                refinery.add(core);

                const siloGeo = new THREE.CylinderGeometry(1.0, 1.0, 3.0, 12);
                [-1.3, 1.3].forEach(x => {
                    const silo = new THREE.Mesh(siloGeo, mats.armor);
                    silo.position.set(x, 1.6, -1.2);
                    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mats.accentOrange);
                    cap.position.y = 1.5;
                    silo.add(cap);
                    refinery.add(silo);
                });

                chassis.add(refinery);

                const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 2.6), mats.accentOrange);
                cabin.position.set(0, 4.8, 3.8);
                cabin.castShadow = true;

                const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), mats.glass);
                glass.position.set(0, 0.1, 1.31);
                cabin.add(glass);

                const sensor = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.8), mats.chassisDark);
                sensor.position.set(0.8, 1.0, 0);
                cabin.add(sensor);
                const light = new THREE.Mesh(new THREE.SphereGeometry(0.12), mats.glowCyan);
                light.position.y = 0.4;
                sensor.add(light);

                chassis.add(cabin);
                return chassis;
            };

            const buildMiningHead = (parts) => {
                const headGroup = new THREE.Group();
                headGroup.position.set(0, 2.2, 6.8);

                const armGeo = new THREE.BoxGeometry(0.7, 0.9, 5);
                [-2.8, 2.8].forEach(x => {
                    const arm = new THREE.Mesh(armGeo, mats.armor);
                    arm.position.set(x, 0, -1.8);
                    headGroup.add(arm);
                });

                const drumGeo = new THREE.CylinderGeometry(1.7, 1.7, 6, 24);
                drumGeo.rotateZ(Math.PI / 2);
                const drum = new THREE.Mesh(drumGeo, mats.steel);
                drum.position.set(0, 0, 0.8);
                drum.castShadow = true;

                // 4 rows x 8 teeth for optimized geometry
                const toothGeo = new THREE.ConeGeometry(0.25, 0.7, 4);
                for (let r = 0; r < 4; r++) {
                    const xPos = -2.4 + (r * 1.6);
                    for (let t = 0; t < 8; t++) {
                        const angle = (t / 8) * Math.PI * 2 + (r * 0.3);
                        const tooth = new THREE.Mesh(toothGeo, mats.chassisDark);
                        tooth.position.set(xPos, Math.sin(angle) * 1.7, Math.cos(angle) * 1.7);
                        tooth.rotation.x = angle + Math.PI / 2;
                        drum.add(tooth);
                    }
                }

                headGroup.add(drum);
                parts.drills.push(drum);

                const shroudGeo = new THREE.CylinderGeometry(2.0, 2.0, 6.2, 12, 1, true, Math.PI, Math.PI);
                shroudGeo.rotateZ(Math.PI / 2);
                const shroud = new THREE.Mesh(shroudGeo, mats.accentOrange);
                shroud.position.set(0, 0, 0.8);
                shroud.rotation.x = -Math.PI / 4;
                headGroup.add(shroud);

                return headGroup;
            };

            rigGroup.add(buildTracks(3.0, this.animatedParts));
            rigGroup.add(buildTracks(-3.0, this.animatedParts));
            rigGroup.add(buildChassis());
            rigGroup.add(buildMiningHead(this.animatedParts));

            rigGroup.scale.set(0.14, 0.14, 0.14);
            rigGroup.position.set(0, 0.04, 0);

            this.miningLight = new THREE.PointLight(0xd35400, 2.0, 4.5);
            this.miningLight.position.set(0, 1.0, -0.5);

            const containerGroup = new THREE.Group();
            containerGroup.add(rigGroup);
            containerGroup.add(this.miningLight);
            return containerGroup;
        }

        // Simple BFS Grid Pathfinding to locate deposit
        wToG(wx, wz) {
            if (window.Translator && typeof window.Translator.worldToGrid === 'function') {
                return window.Translator.worldToGrid(wx, wz);
            }
            const size = window.GRID_SIZE || 40;
            const cellSize = window.CELL_SIZE || 2.0;
            const halfGrid = (size * cellSize) / 2;
            return {
                x: Math.floor((wx + halfGrid) / cellSize),
                z: Math.floor((wz + halfGrid) / cellSize)
            };
        }

        gToW(gx, gz) {
            if (window.Translator && typeof window.Translator.gridToWorld === 'function') {
                const res = window.Translator.gridToWorld(gx, gz);
                return new THREE.Vector3(res.x, 0.15, res.z);
            }
            const size = window.GRID_SIZE || 40;
            const cellSize = window.CELL_SIZE || 2.0;
            const halfGrid = (size * cellSize) / 2;
            return new THREE.Vector3(
                (gx - size / 2) * cellSize + cellSize / 2,
                0.15,
                (gz - size / 2) * cellSize + cellSize / 2
            );
        }

        findPathToTarget(targetPos) {
            const startG = this.wToG(this.position.x, this.position.z);
            const goalG = this.wToG(targetPos.x, targetPos.z);
            const size = window.GRID_SIZE || 40;

            const queue = [{ x: startG.x, z: startG.z, path: [] }];
            const visited = new Set();
            visited.add(`${startG.x},${startG.z}`);

            const dirs = [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }];

            while (queue.length > 0) {
                const curr = queue.shift();
                if (Math.abs(curr.x - goalG.x) <= 1 && Math.abs(curr.z - goalG.z) <= 1) {
                    const worldPath = curr.path.map(p => this.gToW(p.x, p.z));
                    worldPath.push(targetPos.clone());
                    return worldPath;
                }

                for (let d of dirs) {
                    const nx = curr.x + d.x;
                    const nz = curr.z + d.z;
                    const key = `${nx},${nz}`;

                    if (nx >= 0 && nx < size && nz >= 0 && nz < size && !visited.has(key)) {
                        visited.add(key);
                        queue.push({ x: nx, z: nz, path: [...curr.path, { x: nx, z: nz }] });
                    }
                }
                if (visited.size > 300) break;
            }

            return [targetPos.clone()];
        }

        setTargetDeposit(deposit) {
            if (!deposit) return;
            this.targetDeposit = deposit;
            const targetPos = deposit.position ? deposit.position.clone() : (deposit.mesh ? deposit.mesh.position.clone() : null);
            if (!targetPos) return;

            this.targetPosition = targetPos.clone();
            this.targetPosition.y = 0.15;

            this.path = this.findPathToTarget(targetPos);
            // Filter out waypoints that are already too close to starting location
            this.path = this.path.filter(p => p.distanceTo(this.mesh.position) > 0.8);
            if (this.path.length === 0) this.path = [this.targetPosition];

            this.pathIndex = 0;
            this.state = 'moving_to_ore';
            this.isMoving = true;
            this.isMining = false;
        }

        update(dt) {
            this.time += dt;

            switch (this.state) {
                case 'idle':
                    this.isMoving = false;
                    this.isMining = false;
                    break;

                case 'moving_to_ore':
                    if (!this.targetDeposit || (this.targetDeposit.isMined || this.targetDeposit.isHarvested)) {
                        this.targetDeposit = null;
                        this.state = 'returning';
                        break;
                    }

                    const destPos = (this.path && this.path[this.pathIndex]) ? this.path[this.pathIndex].clone() : this.targetPosition;
                    if (!destPos) {
                        this.state = 'returning';
                        break;
                    }

                    const currentPos = this.mesh.position.clone();
                    destPos.y = currentPos.y;

                    const moveDir = new THREE.Vector3().subVectors(destPos, currentPos);
                    const distToWay = moveDir.length();

                    // Check distance to final target ore deposit
                    const finalDest = this.targetPosition || destPos;
                    const distToFinal = currentPos.distanceTo(finalDest);

                    if (distToFinal < 1.2 || (this.pathIndex >= this.path.length - 1 && distToWay < 0.8)) {
                        this.state = 'mining';
                        this.miningTimer = 2.5; // 2.5 second eating/mining sequence
                        this.isMoving = false;
                        this.isMining = true;
                    } else if (distToWay < 0.8 && this.pathIndex < this.path.length - 1) {
                        this.pathIndex++;
                    } else {
                        this.isMoving = true;
                        this.isMining = false;
                        moveDir.normalize();
                        const lookTarget = new THREE.Vector3(destPos.x, currentPos.y, destPos.z);
                        this.mesh.lookAt(lookTarget);
                        this.mesh.position.addScaledVector(moveDir, this.speed * dt);
                    }
                    break;

                case 'mining':
                    this.isMoving = false;
                    this.isMining = true;
                    this.miningTimer -= dt;

                    this.mesh.position.x += Math.sin(this.time * 50) * 0.005;
                    this.mesh.position.z += Math.cos(this.time * 50) * 0.005;

                    if (Math.random() < 0.4 && window.particles && this.targetDeposit) {
                        const pos = this.targetDeposit.position || (this.targetDeposit.mesh ? this.targetDeposit.mesh.position : this.mesh.position);
                        window.particles.spawnExplosion(pos, 0xf97316, 5);
                    }

                    if (this.miningTimer <= 0) {
                        if (this.targetDeposit) {
                            if (typeof this.targetDeposit.harvest === 'function') {
                                this.targetDeposit.harvest();
                            } else if (typeof this.targetDeposit.destroy === 'function') {
                                this.targetDeposit.destroy();
                            }
                            if (window.gameState) {
                                window.gameState.ironOre = (window.gameState.ironOre || 0) + 2;
                                window.gameState.gold += 60;
                                if (window.updateSurvivalHUD) window.updateSurvivalHUD();
                            }
                            if (window.showToast) {
                                window.showToast("EXTRACTOR MINED TARGET (+2 IRON ORE, +60¢)", "amber");
                            }
                        }
                        this.targetDeposit = null;
                        this.state = 'returning';
                    }
                    break;

                case 'returning':
                    this.isMoving = true;
                    this.isMining = false;

                    const padPos = this.padTower.position.clone();
                    padPos.y = 0.15;
                    const returnDir = new THREE.Vector3().subVectors(padPos, this.mesh.position);
                    const returnDist = returnDir.length();

                    if (returnDist < 0.8) {
                        this.state = 'idle';
                        this.isMoving = false;
                        this.isMining = false;
                    } else {
                        returnDir.normalize();
                        const lookPad = new THREE.Vector3(padPos.x, this.mesh.position.y, padPos.z);
                        this.mesh.lookAt(lookPad);
                        this.mesh.position.addScaledVector(returnDir, this.speed * dt);
                    }
                    break;
            }

            if (window.getTerrainHeight) {
                this.mesh.position.y = window.getTerrainHeight(this.mesh.position.x, this.mesh.position.z) + 0.15;
            }
            this.position.copy(this.mesh.position);

            this.animateParts(dt);
        }

        animateParts(dt) {
            if (!this.isMoving && !this.isMining) return;

            if (this.animatedParts) {
                if (this.animatedParts.drills) {
                    const drillSpeed = this.isMining ? 22.0 : 6.0;
                    this.animatedParts.drills.forEach(d => {
                        d.rotation.x -= drillSpeed * dt;
                    });
                }

                if (this.isMoving && this.animatedParts.wheels) {
                    this.animatedParts.wheels.forEach(w => {
                        w.rotation.x += 5.0 * dt;
                    });
                }

                if (this.isMoving && this.animatedParts.treads) {
                    const speed = 0.35;
                    const zExtent = 5;
                    const radius = 1.1;

                    this.animatedParts.treads.forEach(treadData => {
                        treadData.t = (treadData.t + speed * dt) % 1.0;
                        let t = treadData.t;
                        const mesh = treadData.mesh;
                        let py, pz, rx;

                        if (t < 0.45) {
                            let norm = t / 0.45;
                            pz = -zExtent + (norm * zExtent * 2);
                            py = radius;
                            rx = 0;
                        } else if (t < 0.5) {
                            let norm = (t - 0.45) / 0.05;
                            let angle = norm * Math.PI;
                            pz = zExtent + Math.sin(angle) * radius;
                            py = Math.cos(angle) * radius;
                            rx = angle;
                        } else if (t < 0.95) {
                            let norm = (t - 0.5) / 0.45;
                            pz = zExtent - (norm * zExtent * 2);
                            py = -radius + 0.4;
                            rx = Math.PI;
                        } else {
                            let norm = (t - 0.95) / 0.05;
                            let angle = Math.PI + norm * Math.PI;
                            pz = -zExtent - Math.sin(angle) * radius;
                            py = Math.cos(angle) * radius;
                            rx = angle;
                        }

                        mesh.position.set(0, py, pz);
                        mesh.rotation.x = rx;
                    });
                }
            }
        }

        destroy() {
            this.scene.remove(this.mesh);
            this.mesh.traverse(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                    else child.material.dispose();
                }
            });
        }
    };
})();
