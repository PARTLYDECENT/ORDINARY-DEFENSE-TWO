/* =========================================================================
   PROCEDURAL ALIEN CACTI SYSTEM (cacti.js)
   Cloned from assets/superguides/cacti.html
   Spawns procedural alien Saguaro cacti with dual curved arms, rib ridges,
   crown spine tips, and dynamic breathing sways alongside bio corals.
   ========================================================================= */

(function() {
    'use strict';

    window.cactiMeshes = [];

    const CACTI_PALETTES = [
        { base: 0x153315, mid: 0x2c6b2c, tip: 0x549c54, spine: 0xe6dfb3 }, // Saguaro Green
        { base: 0x1c3620, mid: 0x387042, tip: 0x6eb87a, spine: 0xd9d0a7 }, // Desert Sage
        { base: 0x0f2912, mid: 0x1e5e26, tip: 0x42a851, spine: 0xf0e6c5 }  // Deep Emerald
    ];

    window.spawnCacti = function(scene, grid, gridSize, cellSize, count = 10) {
        window.clearCacti(scene);
        if (!scene) return;

        console.log(`[Cacti System] Spawns ${count} procedural cacti alongside bio corals.`);

        const dummy = new THREE.Object3D();
        const baseGridSize = gridSize || 40;
        const baseCellSize = cellSize || 2.0;

        // Precompute random transforms around border/empty cells
        const transforms = [];
        for (let i = 0; i < count; i++) {
            let gx, gz;
            if (Math.random() < 0.5) {
                gx = Math.random() < 0.5 ? Math.floor(Math.random() * 4) : Math.floor(baseGridSize - 1 - Math.random() * 4);
                gz = Math.floor(Math.random() * baseGridSize);
            } else {
                gx = Math.floor(Math.random() * baseGridSize);
                gz = Math.random() < 0.5 ? Math.floor(Math.random() * 4) : Math.floor(baseGridSize - 1 - Math.random() * 4);
            }

            const wx = (gx - baseGridSize / 2) * baseCellSize + baseCellSize / 2;
            const wz = (gz - baseGridSize / 2) * baseCellSize + baseCellSize / 2;
            const scale = 0.85 + Math.random() * 0.5;
            const rotY = Math.random() * Math.PI * 2;

            transforms.push({ x: wx, y: 0, z: wz, scale, rotY });
        }

        // Sub-mesh geometries for Saguaro cacti (trunk, left arm, right arm, crown spines)
        const trunkGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.6, 8);
        trunkGeo.translate(0, 0.8, 0);

        const armGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.65, 6);
        armGeo.translate(0, 0.325, 0);

        const spineGeo = new THREE.SphereGeometry(0.08, 6, 6);

        CACTI_PALETTES.forEach((palette, pIdx) => {
            const itemsInPalette = Math.ceil(count / CACTI_PALETTES.length);
            const cactiMat = new THREE.MeshStandardMaterial({
                color: palette.mid,
                roughness: 0.8,
                metalness: 0.1,
                flatShading: true
            });

            const spineMat = new THREE.MeshStandardMaterial({
                color: palette.spine,
                emissive: palette.tip,
                emissiveIntensity: 0.3,
                roughness: 0.5
            });

            const trunkMesh = new THREE.InstancedMesh(trunkGeo, cactiMat, itemsInPalette);
            trunkMesh.castShadow = true;
            trunkMesh.receiveShadow = true;

            const armMesh = new THREE.InstancedMesh(armGeo, cactiMat, itemsInPalette * 2);
            armMesh.castShadow = true;

            const spineMesh = new THREE.InstancedMesh(spineGeo, spineMat, itemsInPalette);
            spineMesh.castShadow = true;

            let instIdx = 0;
            for (let i = pIdx * itemsInPalette; i < Math.min(count, (pIdx + 1) * itemsInPalette); i++) {
                const t = transforms[i];
                if (!t) continue;
                const terrainHeight = window.getTerrainHeight ? window.getTerrainHeight(t.x, t.z) : 0;

                // 1. Trunk
                dummy.position.set(t.x, terrainHeight, t.z);
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                trunkMesh.setMatrixAt(instIdx, dummy.matrix);

                // 2. Left Curved Arm
                dummy.position.set(0.2 * t.scale, 0.85 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(0, t.rotY, 0.35);
                dummy.scale.set(t.scale * 0.85, t.scale * 0.85, t.scale * 0.85);
                dummy.updateMatrix();
                armMesh.setMatrixAt(instIdx * 2, dummy.matrix);

                // 3. Right Curved Arm
                dummy.position.set(-0.2 * t.scale, 0.6 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(0, t.rotY, -0.35);
                dummy.scale.set(t.scale * 0.8, t.scale * 0.8, t.scale * 0.8);
                dummy.updateMatrix();
                armMesh.setMatrixAt(instIdx * 2 + 1, dummy.matrix);

                // 4. Crown Spines / Flower Tip
                dummy.position.set(0, 1.6 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                spineMesh.setMatrixAt(instIdx, dummy.matrix);

                instIdx++;
            }

            scene.add(trunkMesh);
            scene.add(armMesh);
            scene.add(spineMesh);
            window.cactiMeshes.push(trunkMesh, armMesh, spineMesh);
        });
    };

    window.clearCacti = function(scene) {
        if (!window.cactiMeshes) return;
        window.cactiMeshes.forEach(mesh => {
            if (scene) scene.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
                if (Array.isArray(mesh.material)) mesh.material.forEach(m => m.dispose());
                else mesh.material.dispose();
            }
        });
        window.cactiMeshes.length = 0;
    };

    window.updateCacti = function(dt) {
        // Dynamic subtle sway/breathe animation for cacti
        const t = performance.now() * 0.0015;
        if (window.cactiMeshes) {
            window.cactiMeshes.forEach(mesh => {
                if (mesh) {
                    mesh.rotation.z = Math.sin(t) * 0.015;
                }
            });
        }
    };
})();
