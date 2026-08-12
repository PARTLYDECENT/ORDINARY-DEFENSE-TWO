(function() {
    window.floraInstancedMeshes = [];
    window.floraObjects = []; // Keep for backward compatibility

    window.spawnBiomeFlora = function(scene, biomeName, grid_size, cell_size) {
        window.clearFlora(scene);
        console.log(`[Flora System] Spawning instanced scenery for biome: ${biomeName}`);

        const count = biomeName === 'mars' ? 12 : (biomeName === 'backrooms' ? 25 : 35);
        const dummy = new THREE.Object3D();

        // Precompute random transforms
        const transforms = [];
        for (let i = 0; i < count; i++) {
            let gx, gz;
            if (Math.random() < 0.5) {
                gx = Math.random() < 0.5 ? Math.floor(Math.random() * 3) : Math.floor(grid_size - 1 - Math.random() * 3);
                gz = Math.floor(Math.random() * grid_size);
            } else {
                gx = Math.floor(Math.random() * grid_size);
                gz = Math.random() < 0.5 ? Math.floor(Math.random() * 3) : Math.floor(grid_size - 1 - Math.random() * 3);
            }

            const wx = (gx - grid_size / 2) * cell_size + cell_size / 2;
            const wz = (gz - grid_size / 2) * cell_size + cell_size / 2;
            const scale = 0.85 + Math.random() * 0.45;
            const rotY = Math.random() * Math.PI * 2;

            transforms.push({ x: wx, y: 0, z: wz, scale, rotY });
        }

        if (biomeName === 'volcanic') {
            // 3 sub-meshes: pipe, brackets (2 per pipe), valve
            const pipeGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6);
            pipeGeo.rotateZ(Math.PI / 2);
            const pipeMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, metalness: 0.8, roughness: 0.4 });
            const pipeMesh = new THREE.InstancedMesh(pipeGeo, pipeMat, count);
            pipeMesh.castShadow = true;
            pipeMesh.receiveShadow = true;

            const bracketGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.15, 4);
            const bracketMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.95 });
            const bracketMesh = new THREE.InstancedMesh(bracketGeo, bracketMat, count * 2);
            bracketMesh.castShadow = true;

            const valveGeo = new THREE.TorusGeometry(0.04, 0.01, 4, 8);
            valveGeo.rotateX(Math.PI / 2);
            const valveMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
            const valveMesh = new THREE.InstancedMesh(valveGeo, valveMat, count);

            for (let i = 0; i < count; i++) {
                const t = transforms[i];

                // 1. Pipe
                dummy.position.set(t.x, 0.12, t.z);
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                pipeMesh.setMatrixAt(i, dummy.matrix);

                // 2. Bracket Left
                dummy.position.set(-0.16 * t.scale, 0.075 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                bracketMesh.setMatrixAt(i * 2, dummy.matrix);

                // 3. Bracket Right
                dummy.position.set(0.16 * t.scale, 0.075 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                bracketMesh.setMatrixAt(i * 2 + 1, dummy.matrix);

                // 4. Valve
                dummy.position.set(0, 0.19 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                valveMesh.setMatrixAt(i, dummy.matrix);
            }

            scene.add(pipeMesh);
            scene.add(bracketMesh);
            scene.add(valveMesh);
            window.floraInstancedMeshes.push(pipeMesh, bracketMesh, valveMesh);

        } else if (biomeName === 'europa') {
            // 2 sub-meshes: concrete block, snow top
            const blockGeo = new THREE.BoxGeometry(0.35, 0.22, 0.18);
            const blockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
            const blockMesh = new THREE.InstancedMesh(blockGeo, blockMat, count);
            blockMesh.castShadow = true;
            blockMesh.receiveShadow = true;

            const snowGeo = new THREE.BoxGeometry(0.365, 0.04, 0.19);
            const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
            const snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, count);

            for (let i = 0; i < count; i++) {
                const t = transforms[i];

                // 1. Block
                dummy.position.set(t.x, 0.11 * t.scale, t.z);
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                blockMesh.setMatrixAt(i, dummy.matrix);

                // 2. Snow
                dummy.position.set(0, 0.22 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                snowMesh.setMatrixAt(i, dummy.matrix);
            }

            scene.add(blockMesh);
            scene.add(snowMesh);
            window.floraInstancedMeshes.push(blockMesh, snowMesh);

        } else if (biomeName === 'mars') {
            // 4 sub-meshes for a highly detailed basalt cluster
            const colGeo = new THREE.CylinderGeometry(0.08, 0.12, 1.0, 6);
            colGeo.translate(0, 0.5, 0); // Shift origin to base of column
            const basaltMat = new THREE.MeshStandardMaterial({ 
                color: 0x3d201b, // dusty Martian basalt color
                roughness: 0.9, 
                metalness: 0.15,
                flatShading: true 
            });

            const col1Mesh = new THREE.InstancedMesh(colGeo, basaltMat, count);
            col1Mesh.castShadow = true;
            col1Mesh.receiveShadow = true;

            const col2Mesh = new THREE.InstancedMesh(colGeo, basaltMat, count);
            col2Mesh.castShadow = true;
            col2Mesh.receiveShadow = true;

            const col3Mesh = new THREE.InstancedMesh(colGeo, basaltMat, count);
            col3Mesh.castShadow = true;
            col3Mesh.receiveShadow = true;

            const crystalGeo = new THREE.OctahedronGeometry(0.075, 0);
            const crystalMat = new THREE.MeshStandardMaterial({ 
                color: 0xffcca3, // matches light tint
                emissive: 0xf97316, // glowing orange
                emissiveIntensity: 1.0,
                roughness: 0.1,
                metalness: 0.8
            });
            const crystalMesh = new THREE.InstancedMesh(crystalGeo, crystalMat, count);
            crystalMesh.castShadow = true;

            for (let i = 0; i < count; i++) {
                const t = transforms[i];
                const terrainHeight = window.getTerrainHeight ? window.getTerrainHeight(t.x, t.z) : 0;

                // Column 1: Central vertical column
                dummy.position.set(t.x, terrainHeight, t.z);
                dummy.rotation.set(0.06 * Math.sin(t.x), t.rotY, 0.06 * Math.cos(t.z));
                dummy.scale.set(t.scale, t.scale * 1.5, t.scale);
                dummy.updateMatrix();
                col1Mesh.setMatrixAt(i, dummy.matrix);

                // Column 2: Leaning side column
                dummy.position.set(0, 0, 0);
                dummy.rotation.set(0.24, 0.0, 0.14);
                dummy.scale.set(0.72, 0.85, 0.72);
                dummy.updateMatrix();
                
                const m2 = new THREE.Matrix4().copy(dummy.matrix);
                dummy.position.set(t.x, terrainHeight, t.z);
                dummy.rotation.set(0.06 * Math.sin(t.x), t.rotY, 0.06 * Math.cos(t.z));
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                dummy.matrix.multiply(m2);
                col2Mesh.setMatrixAt(i, dummy.matrix);

                // Column 3: Secondary offset column
                dummy.position.set(0, 0, 0);
                dummy.rotation.set(-0.16, 0.0, -0.22);
                dummy.scale.set(0.68, 0.68, 0.68);
                dummy.updateMatrix();
                
                const m3 = new THREE.Matrix4().copy(dummy.matrix);
                dummy.position.set(t.x, terrainHeight, t.z);
                dummy.rotation.set(0.06 * Math.sin(t.x), t.rotY, 0.06 * Math.cos(t.z));
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                dummy.matrix.multiply(m3);
                col3Mesh.setMatrixAt(i, dummy.matrix);

                // Crystal: Glowing core floating in the center fork
                dummy.position.set(0, 0.72 * t.scale, 0);
                dummy.position.applyEuler(new THREE.Euler(0.06 * Math.sin(t.x), t.rotY, 0.06 * Math.cos(t.z)));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(t.rotY, t.rotY * 0.5, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                crystalMesh.setMatrixAt(i, dummy.matrix);
            }

            scene.add(col1Mesh);
            scene.add(col2Mesh);
            scene.add(col3Mesh);
            scene.add(crystalMesh);
            window.floraInstancedMeshes.push(col1Mesh, col2Mesh, col3Mesh, crystalMesh);

        } else if (biomeName === 'venus') {
            // 4 sub-meshes: Outpost Supply Crates, Steel Fuel Barrels, Radio Antenna Masts, Basalt Boulders
            
            // 1. Supply Crate
            const crateGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
            crateGeo.translate(0, 0.13, 0);
            const crateMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.6, metalness: 0.5 });
            const crateMesh = new THREE.InstancedMesh(crateGeo, crateMat, count);
            crateMesh.castShadow = true;
            crateMesh.receiveShadow = true;

            // 2. Steel Fuel Barrel
            const barrelGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.35, 8);
            barrelGeo.translate(0, 0.175, 0);
            const barrelMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.3, metalness: 0.7 });
            const barrelMesh = new THREE.InstancedMesh(barrelGeo, barrelMat, count);
            barrelMesh.castShadow = true;
            barrelMesh.receiveShadow = true;

            // 3. Radio Antenna Mast
            const mastGeo = new THREE.CylinderGeometry(0.02, 0.03, 0.8, 6);
            mastGeo.translate(0, 0.4, 0);
            const mastMat = new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.9, roughness: 0.2 });
            const mastMesh = new THREE.InstancedMesh(mastGeo, mastMat, count);
            mastMesh.castShadow = true;

            // 4. Basalt Rock Boulder
            const rockGeo = new THREE.DodecahedronGeometry(0.2, 1);
            rockGeo.translate(0, 0.15, 0);
            const rockMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.92, metalness: 0.1, flatShading: true });
            const rockMesh = new THREE.InstancedMesh(rockGeo, rockMat, count);
            rockMesh.castShadow = true;
            rockMesh.receiveShadow = true;

            for (let i = 0; i < count; i++) {
                const t = transforms[i];
                const terrainHeight = window.getTerrainHeight ? window.getTerrainHeight(t.x, t.z) : 0;

                // 1. Crate
                dummy.position.set(t.x, terrainHeight, t.z);
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                crateMesh.setMatrixAt(i, dummy.matrix);

                // 2. Barrel (Offset)
                dummy.position.set(0.2 * t.scale, 0, 0.15 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(0, t.rotY * 1.2, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                barrelMesh.setMatrixAt(i, dummy.matrix);

                // 3. Antenna Mast (Offset)
                dummy.position.set(-0.18 * t.scale, 0, -0.15 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                mastMesh.setMatrixAt(i, dummy.matrix);

                // 4. Basalt Boulder (Offset)
                dummy.position.set(0.25 * t.scale, 0, -0.2 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, terrainHeight, t.z));
                dummy.rotation.set(Math.random() * Math.PI, t.rotY, 0);
                dummy.scale.set(t.scale * 1.2, t.scale * 1.2, t.scale * 1.2);
                dummy.updateMatrix();
                rockMesh.setMatrixAt(i, dummy.matrix);
            }

            scene.add(crateMesh);
            scene.add(barrelMesh);
            scene.add(mastMesh);
            scene.add(rockMesh);
            window.floraInstancedMeshes.push(crateMesh, barrelMesh, mastMesh, rockMesh);

        } else if (biomeName === 'backrooms') {
            // 5 sub-meshes: ceiling tile, exposed pipe, chair seat, chair stem, chair backrest
            
            // 1. Fallen ceiling tile - Flat box (0.3 x 0.02 x 0.3), off-white (0xd4d4d4)
            const tileGeo = new THREE.BoxGeometry(0.3, 0.02, 0.3);
            const tileMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d4, roughness: 0.85 });
            const tileMesh = new THREE.InstancedMesh(tileGeo, tileMat, count);
            tileMesh.castShadow = true;
            tileMesh.receiveShadow = true;

            // 2. Exposed pipe - Cylinder (radius 0.03, height 0.6, 6 segments), rusty brown (0x78350f)
            const pipeGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6);
            const pipeMat = new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.7, roughness: 0.5 });
            const pipeMesh = new THREE.InstancedMesh(pipeGeo, pipeMat, count);
            pipeMesh.castShadow = true;
            pipeMesh.receiveShadow = true;

            // 3. Old office chair (simplified) - 3 parts
            // Seat: Small box seat (0.12 x 0.04 x 0.12) dark gray (0x27272a)
            const seatGeo = new THREE.BoxGeometry(0.12, 0.04, 0.12);
            const seatMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 });
            const chairSeatMesh = new THREE.InstancedMesh(seatGeo, seatMat, count);
            chairSeatMesh.castShadow = true;
            chairSeatMesh.receiveShadow = true;

            // Stem: Thin cylinder stem (radius 0.015, height 0.12)
            const stemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6);
            const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.8, roughness: 0.2 });
            const chairStemMesh = new THREE.InstancedMesh(stemGeo, stemMat, count);
            chairStemMesh.castShadow = true;

            // Backrest: Backrest box (0.12 x 0.1 x 0.02)
            const backGeo = new THREE.BoxGeometry(0.12, 0.1, 0.02);
            const chairBackrestMesh = new THREE.InstancedMesh(backGeo, seatMat, count);
            chairBackrestMesh.castShadow = true;
            chairBackrestMesh.receiveShadow = true;

            for (let i = 0; i < count; i++) {
                const t = transforms[i];

                // 1. Fallen ceiling tile (placed on ground at slight random tilt angles)
                const tileTiltX = (Math.random() - 0.5) * 0.15;
                const tileTiltZ = (Math.random() - 0.5) * 0.15;
                dummy.position.set(-0.15 * t.scale, 0.01 * t.scale, 0.15 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(tileTiltX, t.rotY, tileTiltZ);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                tileMesh.setMatrixAt(i, dummy.matrix);

                // 2. Exposed pipe (slightly tilted at random angles)
                const pipeTiltX = (Math.random() - 0.5) * 0.25;
                const pipeTiltZ = (Math.random() - 0.5) * 0.25;
                dummy.position.set(0.18 * t.scale, 0.3 * t.scale, -0.12 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(pipeTiltX, t.rotY, pipeTiltZ);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                pipeMesh.setMatrixAt(i, dummy.matrix);

                // 3. Old office chair
                // Stem
                dummy.position.set(-0.05 * t.scale, 0.06 * t.scale, -0.15 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                chairStemMesh.setMatrixAt(i, dummy.matrix);

                // Seat
                dummy.position.set(-0.05 * t.scale, 0.14 * t.scale, -0.15 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                chairSeatMesh.setMatrixAt(i, dummy.matrix);

                // Backrest
                dummy.position.set(-0.05 * t.scale, 0.21 * t.scale, -0.2 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                chairBackrestMesh.setMatrixAt(i, dummy.matrix);
            }

            scene.add(tileMesh);
            scene.add(pipeMesh);
            scene.add(chairSeatMesh);
            scene.add(chairStemMesh);
            scene.add(chairBackrestMesh);
            window.floraInstancedMeshes.push(tileMesh, pipeMesh, chairSeatMesh, chairStemMesh, chairBackrestMesh);

        } else { // jungle
            // 4 sub-meshes: camo crate, metal band, oil barrel, yellow stripe
            const crateGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
            const crateMat = new THREE.MeshStandardMaterial({ color: 0x2d3a22, roughness: 0.75, metalness: 0.25 });
            const crateMesh = new THREE.InstancedMesh(crateGeo, crateMat, count);
            crateMesh.castShadow = true;
            crateMesh.receiveShadow = true;

            const bandGeo = new THREE.BoxGeometry(0.255, 0.03, 0.255);
            const bandMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.9, roughness: 0.25 });
            const bandMesh = new THREE.InstancedMesh(bandGeo, bandMat, count);

            const barrelGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.32, 8);
            const barrelMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.8, roughness: 0.3 });
            const barrelMesh = new THREE.InstancedMesh(barrelGeo, barrelMat, count);
            barrelMesh.castShadow = true;
            barrelMesh.receiveShadow = true;

            const stripeGeo = new THREE.CylinderGeometry(0.092, 0.092, 0.04, 8);
            const stripeMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
            const stripeMesh = new THREE.InstancedMesh(stripeGeo, stripeMat, count);

            for (let i = 0; i < count; i++) {
                const t = transforms[i];

                // 1. Crate
                dummy.position.set(-0.06 * t.scale, 0.12 * t.scale, 0.06 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                crateMesh.setMatrixAt(i, dummy.matrix);

                // 2. Band
                dummy.position.set(-0.06 * t.scale, 0.12 * t.scale, 0.06 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                bandMesh.setMatrixAt(i, dummy.matrix);

                // 3. Barrel
                dummy.position.set(0.1 * t.scale, 0.16 * t.scale, -0.06 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                barrelMesh.setMatrixAt(i, dummy.matrix);

                // 4. Stripe
                dummy.position.set(0.1 * t.scale, 0.16 * t.scale, -0.06 * t.scale);
                dummy.position.applyEuler(new THREE.Euler(0, t.rotY, 0));
                dummy.position.add(new THREE.Vector3(t.x, 0, t.z));
                dummy.rotation.set(0, t.rotY, 0);
                dummy.scale.set(t.scale, t.scale, t.scale);
                dummy.updateMatrix();
                stripeMesh.setMatrixAt(i, dummy.matrix);
            }

            scene.add(crateMesh);
            scene.add(bandMesh);
            scene.add(barrelMesh);
            scene.add(stripeMesh);
            window.floraInstancedMeshes.push(crateMesh, bandMesh, barrelMesh, stripeMesh);
        }
    };

    window.clearFlora = function(scene) {
        window.floraInstancedMeshes.forEach(obj => {
            scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(m => m.dispose());
                } else {
                    obj.material.dispose();
                }
            }
        });
        window.floraInstancedMeshes.length = 0;
    };

    window.updateFlora = function(dt) {
        // Instanced meshes are highly optimized and statically drawn on the GPU, requiring zero CPU update overhead.
    };
})();
