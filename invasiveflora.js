/* =========================================================================
   PROCEDURAL INVASIVE FLORA SYSTEM (invasiveflora.js)
   Exact 1-to-1 port of assets/superguides/invasiveflora.html
   Spawns ONLY ONE single alien flora specimen in one location.
   Displays ONLY ONE initial warning toast and no further warning strings.
   ========================================================================= */

(function() {
    'use strict';

    let singleFloraInstance = null;
    let hasWarned = false;

    // Shared Geometries & Materials Cache
    let branchGeometry = null;
    let leafGeometry = null;
    let branchMaterials = [];
    let leafMaterial = null;

    function initMaterials() {
        if (branchMaterials.length > 0) return;

        // Cylinder base pivot geometry
        branchGeometry = new THREE.CylinderGeometry(0.7, 1.0, 1.0, 6, 1);
        branchGeometry.translate(0, 0.5, 0);

        // Leaf / Spore sack geometry
        leafGeometry = new THREE.SphereGeometry(1.2, 5, 5);
        leafGeometry.translate(0, 0.5, 0);

        // 11-step color gradient: Dark Root Purple (0x1a0033) -> Toxic Green (0x39ff14)
        for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            const color = new THREE.Color(0x1a0033).lerp(new THREE.Color(0x39ff14), Math.pow(t, 1.5));
            branchMaterials.push(new THREE.MeshStandardMaterial({
                color: color,
                roughness: 0.8,
                metalness: 0.1,
                emissive: color,
                emissiveIntensity: t * 0.45,
                flatShading: true
            }));
        }

        // Wireframe Magenta Spore Pod Tip
        leafMaterial = new THREE.MeshStandardMaterial({
            color: 0xff00ff,
            emissive: 0xaa00aa,
            emissiveIntensity: 0.85,
            roughness: 0.4,
            wireframe: true
        });
    }

    class Branch {
        constructor(parent, type, level, maxLevel, initialRadius, containerGroup) {
            this.type = type; // 'creeper' (flat ground spread) or 'stalk' (vertical climb)
            this.level = level;
            this.maxLevel = maxLevel;
            this.grown = false;
            this.growthSpeed = 1.2 + Math.random() * 1.5;
            this.containerGroup = containerGroup;

            this.targetLength = (type === 'creeper') ? (1.2 + Math.random() * 2.0) : (0.9 + Math.random() * 1.6);
            this.targetLength *= Math.pow(0.85, level);

            this.group = new THREE.Group();
            this.currentLength = 0.01;

            let matIdx = Math.floor((level / maxLevel) * 10);
            matIdx = Math.min(Math.max(matIdx, 0), 10);

            this.mesh = new THREE.Mesh(branchGeometry, branchMaterials[matIdx]);
            this.thickness = initialRadius * 0.8;
            this.mesh.scale.set(this.thickness, this.currentLength, this.thickness);
            this.group.add(this.mesh);

            if (parent) {
                parent.group.add(this.group);
                this.group.position.set(0, parent.targetLength, 0);
            } else {
                containerGroup.add(this.group);
            }

            if (!parent) {
                this.group.rotation.x = Math.PI / 2;
                this.group.rotation.z = Math.random() * Math.PI * 2;
            } else {
                if (this.type === 'creeper') {
                    this.group.rotation.y = (Math.random() - 0.5) * 1.2;
                    this.group.rotation.x = (Math.random() - 0.5) * 0.2;
                    this.group.rotation.z = (Math.random() - 0.5) * 0.2;
                } else if (this.type === 'stalk') {
                    if (parent.type === 'creeper') {
                        this.group.rotation.x = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
                    } else {
                        this.group.rotation.z = (Math.random() - 0.5) * 0.8;
                        this.group.rotation.x = (Math.random() - 0.5) * 0.8;
                    }
                }
            }
        }

        grow(dt, activeList) {
            if (this.grown) return false;

            this.currentLength += this.growthSpeed * dt;
            const t = Math.min(1.0, this.currentLength / this.targetLength);
            const currentThick = this.thickness * (0.2 + 0.8 * Math.sin(t * Math.PI / 2));
            this.mesh.scale.set(currentThick, this.currentLength, currentThick);

            if (this.currentLength >= this.targetLength) {
                this.currentLength = this.targetLength;
                this.mesh.scale.set(this.thickness, this.currentLength, this.thickness);
                this.grown = true;
                this.branchOut(activeList);
                return true;
            }
            return false;
        }

        branchOut(activeList) {
            if (activeList.totalBranches >= 300) return;

            if (this.level >= this.maxLevel) {
                const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
                leaf.position.set(0, this.targetLength, 0);
                leaf.scale.set(this.thickness * 2.2, this.thickness * 2.2, this.thickness * 2.2);
                this.group.add(leaf);
                return;
            }

            const nextLevel = this.level + 1;
            if (this.type === 'creeper') {
                const numChildren = Math.random() > 0.3 ? 2 : 1;
                for (let i = 0; i < numChildren; i++) {
                    const child = new Branch(this, 'creeper', nextLevel, this.maxLevel, this.thickness, this.containerGroup);
                    activeList.push(child);
                    activeList.totalBranches++;
                }
                if (Math.random() < 0.25) {
                    const stalk = new Branch(this, 'stalk', nextLevel, this.maxLevel - 1, this.thickness * 0.8, this.containerGroup);
                    activeList.push(stalk);
                    activeList.totalBranches++;
                }
            } else {
                const numChildren = Math.random() > 0.4 ? 2 : 1;
                for (let i = 0; i < numChildren; i++) {
                    const child = new Branch(this, 'stalk', nextLevel, this.maxLevel, this.thickness, this.containerGroup);
                    activeList.push(child);
                    activeList.totalBranches++;
                }
            }
        }
    }

    class SingleInvasiveFloraSpecimen {
        constructor(scene, gridX, gridZ) {
            initMaterials();
            this.scene = scene;
            this.gridX = gridX;
            this.gridZ = gridZ;
            this.isHarvested = false;

            const wPos = typeof window.gridToWorld === 'function'
                ? window.gridToWorld(gridX, gridZ)
                : { x: (gridX - 20) * 2, z: (gridZ - 20) * 2 };

            const terrainY = window.getTerrainHeight ? window.getTerrainHeight(wPos.x, wPos.z) : 0;
            this.position = new THREE.Vector3(wPos.x, terrainY + 0.05, wPos.z);

            this.group = new THREE.Group();
            this.group.position.copy(this.position);
            this.group.scale.set(0.18, 0.18, 0.18);
            this.group.userData = { isPolyplant: true, polyplantInstance: this, isInvasivePlant: true };
            this.scene.add(this.group);

            // Toxic green glowing light core
            this.light = new THREE.PointLight(0x39ff14, 2.5, 8.0);
            this.light.position.set(this.position.x, terrainY + 0.6, this.position.z);
            this.scene.add(this.light);

            this.activeBranches = [];
            this.activeBranches.totalBranches = 0;

            // Spawn root creepers (Exactly 5 radiating roots like invasiveflora.html)
            const numRoots = 5;
            for (let i = 0; i < numRoots; i++) {
                const root = new Branch(null, 'creeper', 0, 6, 0.8, this.group);
                root.group.rotation.z = (Math.PI * 2 / numRoots) * i;
                this.activeBranches.push(root);
                this.activeBranches.totalBranches++;
            }

            // Expose globally for Extractor targeting
            window.invasivePlants = [this];
        }

        update(dt) {
            if (this.isHarvested) return;

            // Grow active branch nodes
            for (let i = this.activeBranches.length - 1; i >= 0; i--) {
                const b = this.activeBranches[i];
                const finished = b.grow(dt, this.activeBranches);
                if (finished) {
                    this.activeBranches.splice(i, 1);
                }
            }

            // Pulsing toxic light intensity animation
            if (this.light) {
                this.light.intensity = 2.0 + 0.8 * Math.sin(Date.now() * 0.004);
            }
        }

        harvest() {
            if (this.isHarvested) return;
            this.isHarvested = true;

            this.scene.remove(this.group);
            if (this.light) this.scene.remove(this.light);

            this.group.traverse(child => {
                if (child.isMesh) {
                    child.geometry = null;
                    child.material = null;
                }
            });
            this.light = null;

            if (window.invasivePlants) {
                const idx = window.invasivePlants.indexOf(this);
                if (idx !== -1) window.invasivePlants.splice(idx, 1);
            }
        }

        destroy() {
            this.harvest();
        }
    }

    window.spawnInvasiveInfestation = function(scene, grid, gridSize, cellTypes) {
        window.clearInvasiveInfestation();

        // Single deterministic spawn location on map (grid cell 14, 26)
        const gx = 14;
        const gz = 26;

        singleFloraInstance = new SingleInvasiveFloraSpecimen(scene, gx, gz);

        // Display ONLY ONE initial warning toast when spawned - NO MORE WARNS EVER!
        if (!hasWarned) {
            hasWarned = true;
            if (window.showToast) {
                window.showToast("WARNING: ANCIENT XENO-BOTANY FLORA DETECTED!", "purple");
            }
        }
    };

    window.updateInvasiveInfestation = function(dt) {
        if (singleFloraInstance && !singleFloraInstance.isHarvested) {
            singleFloraInstance.update(dt);
        }
    };

    window.clearInvasiveInfestation = function() {
        if (singleFloraInstance) {
            singleFloraInstance.harvest();
            singleFloraInstance = null;
        }
        if (window.invasivePlants) {
            window.invasivePlants.length = 0;
        }
    };
})();
