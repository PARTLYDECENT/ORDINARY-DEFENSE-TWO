/* =========================================================================
   EXACT HELO HARVESTER MODULE (helo.js)
   Exact 1-to-1 clone of procedural 3D Helicopter from helo.html:
   - Desert Tan body with procedural PBR bump map & panel lines
   - KOMOREBI side text decal overlays
   - Cockpit dark tinted glass, tail boom, vertical fin & horizontal stabilizer
   - Metal main rotor hub with yellow-tip blades & fast-spinning tail rotor
   - Underbelly green laser extraction beam for mining Hydrocarbon Goo
   - Half-speed forward motion (3.25) & smooth tilt banking dynamics
   ========================================================================= */

(function() {
    'use strict';

    window.HeloHarvester = class HeloHarvester {
        constructor(scene, pad) {
            this.scene = scene;
            this.pad = pad; // Parent Helo Pad station tower
            this.state = 'docked'; // docked, takeoff, flying_to_goo, mining, returning, landing
            this.speed = 3.25; // Speed halved as requested for smooth realistic flight
            this.flightHeight = 4.5;
            this.hasCargo = false;
            this.targetGoo = null;
            this.miningTimer = 0;
            this.time = 0;
            this.rotorSpeed = 0.4;

            this.position = new THREE.Vector3().copy(pad.position);
            this.position.y = 0.45;

            this.mesh = this.buildMesh();
            this.mesh.position.copy(this.position);
            this.scene.add(this.mesh);
        }

        buildMesh() {
            const helicopter = new THREE.Group();
            helicopter.userData = { isHeloHarvester: true, heloInstance: this };

            const colors = {
                body: 0xc3b091,   // Desert Tan
                glass: 0x111111,  // Dark Tinted Glass
                metal: 0x666666,  // Grey structural metal
                blades: 0x050505, // Pitch black solid blades
                accents: 0xffffff // White stripes
            };

            // Procedural PBR Texture Generation for the Body
            function generatePBRBodyMaterial() {
                const size = 512;
                const canvasAlbedo = document.createElement('canvas');
                canvasAlbedo.width = size; canvasAlbedo.height = size;
                const ctxA = canvasAlbedo.getContext('2d');
                ctxA.fillStyle = '#c3b091'; // Desert Tan
                ctxA.fillRect(0, 0, size, size);
                
                for(let i=0; i<12000; i++) {
                    ctxA.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
                    ctxA.fillRect(Math.random()*size, Math.random()*size, 2, 2);
                }
                
                const canvasBump = document.createElement('canvas');
                canvasBump.width = size; canvasBump.height = size;
                const ctxB = canvasBump.getContext('2d');
                ctxB.fillStyle = '#888888';
                ctxB.fillRect(0, 0, size, size);
                
                ctxB.fillStyle = '#000000';
                for(let i=0; i<size; i+=128) {
                    ctxB.fillRect(i, 0, 4, size);
                    ctxB.fillRect(0, i, size, 4);
                    for(let j=16; j<size; j+=16) {
                        ctxB.beginPath(); ctxB.arc(i - 6, j, 2.5, 0, Math.PI*2); ctxB.fill();
                        ctxB.beginPath(); ctxB.arc(i + 10, j, 2.5, 0, Math.PI*2); ctxB.fill();
                    }
                }

                const texAlbedo = new THREE.CanvasTexture(canvasAlbedo);
                texAlbedo.wrapS = THREE.RepeatWrapping; texAlbedo.wrapT = THREE.RepeatWrapping;
                texAlbedo.repeat.set(2, 2); 
                
                const texBump = new THREE.CanvasTexture(canvasBump);
                texBump.wrapS = THREE.RepeatWrapping; texBump.wrapT = THREE.RepeatWrapping;
                texBump.repeat.set(2, 2);

                return new THREE.MeshStandardMaterial({
                    map: texAlbedo,
                    roughnessMap: texBump,
                    bumpMap: texBump,
                    bumpScale: 0.02,
                    metalness: 0.3,
                    roughness: 0.8
                });
            }

            function generateTextDecal() {
                const canvas = document.createElement('canvas');
                canvas.width = 512; canvas.height = 128;
                const ctx = canvas.getContext('2d');
                ctx.clearRect(0, 0, 512, 128);
                ctx.font = '900 64px Inter, sans-serif';
                ctx.fillStyle = '#1e1e1e';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = 'rgba(255,255,255,0.3)';
                ctx.shadowBlur = 2;
                ctx.shadowOffsetX = 1;
                ctx.shadowOffsetY = 1;
                ctx.fillText('K O M O R E B I', 256, 64);
                
                return new THREE.MeshStandardMaterial({
                    map: new THREE.CanvasTexture(canvas),
                    transparent: true,
                    roughness: 0.4,
                    metalness: 0.1
                });
            }

            const mats = {
                body: generatePBRBodyMaterial(),
                glass: new THREE.MeshStandardMaterial({ color: colors.glass, roughness: 0.1, metalness: 0.8, transparent: true, opacity: 0.8 }),
                metal: new THREE.MeshStandardMaterial({ color: colors.metal, roughness: 0.6, metalness: 0.7 }),
                blade: new THREE.MeshStandardMaterial({ color: colors.blades, roughness: 1.0, metalness: 0.0 }),
                laser: new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.8 })
            };

            // 1. Main Fuselage
            const bodyGeo = new THREE.BoxGeometry(1.2, 1.4, 3.2);
            const bodyMesh = new THREE.Mesh(bodyGeo, mats.body);
            bodyMesh.position.y = 1.0;
            
            // Nose (Cockpit area)
            const noseGeo = new THREE.CylinderGeometry(0.6, 0.6, 1.2, 16);
            noseGeo.rotateZ(Math.PI / 2);
            const noseMesh = new THREE.Mesh(noseGeo, mats.body);
            noseMesh.position.set(0, 1.0, 1.6);
            
            // Cockpit Glass
            const glassGeo = new THREE.BoxGeometry(1.0, 0.8, 1.4);
            const glassMesh = new THREE.Mesh(glassGeo, mats.glass);
            glassMesh.position.set(0, 1.3, 1.2);
            
            // Tail Boom
            const boomGeo = new THREE.BoxGeometry(0.3, 0.4, 3.5);
            const boomMesh = new THREE.Mesh(boomGeo, mats.body);
            boomMesh.position.set(0, 1.2, -2.5);

            // Tail Fin (Vertical)
            const finGeo = new THREE.BoxGeometry(0.1, 1.5, 0.8);
            const finMesh = new THREE.Mesh(finGeo, mats.body);
            finMesh.position.set(0, 1.6, -4.0);
            
            // Tail Wing (Horizontal stabilizer)
            const hWingGeo = new THREE.BoxGeometry(1.5, 0.05, 0.4);
            const hWingMesh = new THREE.Mesh(hWingGeo, mats.body);
            hWingMesh.position.set(0, 1.2, -3.5);

            // KOMOREBI Text Decals
            const decalGeo = new THREE.PlaneGeometry(2.6, 0.65);
            const decalMat = generateTextDecal();
            
            const decalRight = new THREE.Mesh(decalGeo, decalMat);
            decalRight.position.set(0.605, 1.0, 0);
            decalRight.rotation.y = Math.PI / 2;
            
            const decalLeft = new THREE.Mesh(decalGeo, decalMat);
            decalLeft.position.set(-0.605, 1.0, 0);
            decalLeft.rotation.y = -Math.PI / 2;

            // Skids
            const skidGeo = new THREE.CylinderGeometry(0.06, 0.06, 4, 8);
            skidGeo.rotateX(Math.PI / 2);
            
            const skidLeft = new THREE.Mesh(skidGeo, mats.metal);
            skidLeft.position.set(-0.8, 0.06, 0);
            const skidRight = new THREE.Mesh(skidGeo, mats.metal);
            skidRight.position.set(0.8, 0.06, 0);
            
            // Skid Struts
            const strutGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8);
            const strutPositions = [
                [-0.8, 0.4, 1.0], [-0.8, 0.4, -1.0],
                [0.8, 0.4, 1.0], [0.8, 0.4, -1.0]
            ];
            
            strutPositions.forEach(pos => {
                const strut = new THREE.Mesh(strutGeo, mats.metal);
                strut.rotation.z = pos[0] < 0 ? -0.2 : 0.2;
                strut.position.set(pos[0] * 0.9, pos[1], pos[2]);
                helicopter.add(strut);
            });

            // Main Rotor System
            this.mainRotorGroup = new THREE.Group();
            this.mainRotorGroup.position.set(0, 1.8, 0);
            
            const mastGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.5, 16);
            const mastMesh = new THREE.Mesh(mastGeo, mats.metal);
            mastMesh.position.y = 0.25;
            this.mainRotorGroup.add(mastMesh);

            const hubGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
            const hubMesh = new THREE.Mesh(hubGeo, mats.metal);
            hubMesh.position.y = 0.5;
            this.mainRotorGroup.add(hubMesh);

            // 4 Blades with yellow tip decals
            const bladeGeo = new THREE.BoxGeometry(0.25, 0.04, 2.0);
            for(let i=0; i<4; i++) {
                const blade = new THREE.Mesh(bladeGeo, mats.blade);
                blade.position.y = 0.5;
                blade.geometry.translate(0, 0, 1.0); 
                blade.rotation.y = (Math.PI / 2) * i;
                
                const tipGeo = new THREE.BoxGeometry(0.27, 0.05, 0.2);
                const tipMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, roughness: 1.0 });
                const tip = new THREE.Mesh(tipGeo, tipMat);
                tip.position.set(0, 0, 1.9);
                blade.add(tip);

                this.mainRotorGroup.add(blade);
            }

            // Tail Rotor System
            this.tailRotorGroup = new THREE.Group();
            this.tailRotorGroup.position.set(0.1, 2.0, -4.1);
            
            const tailMastGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8);
            tailMastGeo.rotateZ(Math.PI / 2);
            const tailMastMesh = new THREE.Mesh(tailMastGeo, mats.metal);
            tailMastMesh.position.x = 0.15;
            this.tailRotorGroup.add(tailMastMesh);

            const tailBladeGeo = new THREE.BoxGeometry(0.06, 0.5, 0.15);
            for(let i=0; i<2; i++) {
                const blade = new THREE.Mesh(tailBladeGeo, mats.blade);
                blade.position.x = 0.3;
                blade.rotation.x = (Math.PI / 2) * i;
                this.tailRotorGroup.add(blade);
            }

            // Underbelly Extraction Beam for Hydrocarbon Mining
            this.beamGroup = new THREE.Group();
            this.beamGroup.position.set(0, 0.2, 0.5);

            const emitterGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.15, 8);
            const emitter = new THREE.Mesh(emitterGeo, mats.laser);
            this.beamGroup.add(emitter);

            const beamCylinderGeo = new THREE.CylinderGeometry(0.15, 0.5, 5.0, 12);
            beamCylinderGeo.translate(0, -2.5, 0);
            const beamMat = new THREE.MeshStandardMaterial({
                color: 0x22c55e,
                emissive: 0x34d399,
                emissiveIntensity: 1.5,
                transparent: true,
                opacity: 0.0
            });
            this.extractionBeamMesh = new THREE.Mesh(beamCylinderGeo, beamMat);
            this.beamGroup.add(this.extractionBeamMesh);

            // Assemble model
            helicopter.add(bodyMesh, noseMesh, glassMesh, boomMesh, finMesh, hWingMesh);
            helicopter.add(decalRight, decalLeft);
            helicopter.add(skidLeft, skidRight);
            helicopter.add(this.mainRotorGroup, this.tailRotorGroup);
            helicopter.add(this.beamGroup);

            helicopter.rotation.y = Math.PI; // Face forward along map orientation
            helicopter.scale.set(0.45, 0.45, 0.45); // Scale appropriately for 3D game grid

            return helicopter;
        }

        setTargetGoo(goo) {
            if (!goo || goo.isHarvested) return;
            this.targetGoo = goo;
            this.state = 'takeoff';
        }

        update(dt) {
            this.time += dt;

            // Spin Rotors (identical to helo.html physics)
            const isFlying = (this.state !== 'docked');
            const speedMultiplier = isFlying ? 25.0 : 5.0;

            if (this.mainRotorGroup) this.mainRotorGroup.rotation.y += speedMultiplier * dt;
            if (this.tailRotorGroup) this.tailRotorGroup.rotation.x += speedMultiplier * 4 * dt;

            // State Machine
            switch (this.state) {
                case 'docked':
                    this.mesh.position.copy(this.pad.position);
                    this.mesh.position.y = 0.35;
                    this.mesh.rotation.set(0, Math.PI, 0);
                    if (this.extractionBeamMesh) this.extractionBeamMesh.material.opacity = 0.0;

                    if (window.activeHydrocarbonGoo && !window.activeHydrocarbonGoo.isHarvested) {
                        this.targetGoo = window.activeHydrocarbonGoo;
                        this.state = 'takeoff';
                    }
                    break;

                case 'takeoff':
                    this.mesh.position.y = Math.min(this.flightHeight, this.mesh.position.y + dt * 4.0);
                    if (this.mesh.position.y >= this.flightHeight) {
                        this.state = 'flying_to_goo';
                    }
                    break;

                case 'flying_to_goo':
                    if (!this.targetGoo || this.targetGoo.isHarvested) {
                        this.targetGoo = null;
                        this.state = 'returning';
                        break;
                    }

                    const targetPos = this.targetGoo.mesh.position.clone();
                    targetPos.y = this.flightHeight;
                    const dir = new THREE.Vector3().subVectors(targetPos, this.mesh.position);
                    const dist = dir.length();

                    if (dist < 1.0) {
                        this.state = 'mining';
                        this.miningTimer = 2.0;
                    } else {
                        dir.normalize();
                        this.mesh.lookAt(targetPos);
                        this.mesh.rotation.x += 0.2; // Tilt nose forward while flying
                        this.mesh.position.addScaledVector(dir, this.speed * dt);
                    }
                    break;

                case 'mining':
                    this.miningTimer -= dt;

                    // Hover position gentle wobble
                    this.mesh.position.x += Math.sin(this.time * 8.0) * 0.02;
                    this.mesh.position.z += Math.cos(this.time * 8.0) * 0.02;
                    this.mesh.rotation.x = THREE.MathUtils.lerp(this.mesh.rotation.x, 0, dt * 4.0);

                    if (this.extractionBeamMesh) {
                        this.extractionBeamMesh.material.opacity = 0.65 + Math.sin(this.time * 20.0) * 0.25;
                    }

                    if (Math.random() < 0.35 && window.particles && this.targetGoo) {
                        window.particles.spawnExplosion(this.targetGoo.mesh.position, 0x22c55e, 3);
                    }

                    if (this.miningTimer <= 0) {
                        if (this.extractionBeamMesh) this.extractionBeamMesh.material.opacity = 0.0;
                        if (this.targetGoo && !this.targetGoo.isHarvested) {
                            this.targetGoo.harvest();
                            this.hasCargo = true;
                        }
                        this.targetGoo = null;
                        this.state = 'returning';
                    }
                    break;

                case 'returning':
                    if (this.extractionBeamMesh) this.extractionBeamMesh.material.opacity = 0.0;

                    const padPos = this.pad.position.clone();
                    padPos.y = this.flightHeight;
                    const retDir = new THREE.Vector3().subVectors(padPos, this.mesh.position);
                    const retDist = retDir.length();

                    if (retDist < 0.6) {
                        this.state = 'landing';
                    } else {
                        retDir.normalize();
                        this.mesh.lookAt(padPos);
                        this.mesh.rotation.x += 0.18;
                        this.mesh.position.addScaledVector(retDir, this.speed * dt);
                    }
                    break;

                case 'landing':
                    this.mesh.rotation.set(0, Math.PI, 0);
                    this.mesh.position.y = Math.max(0.35, this.mesh.position.y - dt * 3.5);
                    if (this.mesh.position.y <= 0.35) {
                        if (this.hasCargo) {
                            if (window.showToast) {
                                window.showToast("HELO RETURNED: HYDROCARBON GOO PROCESSED! (+150 Bio-Fuel)", "green");
                            }
                            this.hasCargo = false;
                        }
                        this.state = 'docked';
                    }
                    break;
            }

            this.position.copy(this.mesh.position);
        }

        destroy() {
            if (this.scene && this.mesh) this.scene.remove(this.mesh);
        }
    };

    window.HeloTower = class HeloTower {
        constructor(x, z) {
            this.gridX = x;
            this.gridZ = z;
            this.type = 'helo_harvester';
            this.level = 1;
            this.cooldown = 0;
            this.disabledTimer = 0;

            const worldPos = window.gridToWorld ? window.gridToWorld(x, z) : { x: (x - 20) * 2, z: (z - 20) * 2 };
            this.position = new THREE.Vector3(worldPos.x, 0, worldPos.z);

            this.mesh = this.buildMesh();
            this.mesh.position.copy(this.position);
            if (window.scene) window.scene.add(this.mesh);

            this.heloVehicle = new window.HeloHarvester(window.scene, this);
        }

        buildMesh() {
            const group = new THREE.Group();

            const baseGeo = new THREE.CylinderGeometry(1.2, 1.4, 0.15, 16);
            const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
            const baseMesh = new THREE.Mesh(baseGeo, baseMat);
            baseMesh.position.y = 0.08;
            group.add(baseMesh);

            const circleGeo = new THREE.RingGeometry(0.7, 0.82, 32);
            circleGeo.rotateX(-Math.PI / 2);
            const circleMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide });
            const circleMesh = new THREE.Mesh(circleGeo, circleMat);
            circleMesh.position.y = 0.16;
            group.add(circleMesh);

            for (let i = 0; i < 4; i++) {
                const angle = (Math.PI / 2) * i;
                const bx = Math.cos(angle) * 1.05;
                const bz = Math.sin(angle) * 1.05;
                const bGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6);
                const bMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.8 });
                const bMesh = new THREE.Mesh(bGeo, bMat);
                bMesh.position.set(bx, 0.14, bz);
                group.add(bMesh);
            }

            return group;
        }

        update(dt) {
            if (this.heloVehicle) {
                this.heloVehicle.update(dt);
            }
        }
    };
})();
