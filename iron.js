/* =========================================================================
   IRON ORE DEPOSIT MANAGER - Space Colonization Environment
   Ported directly from superguide `assets/superguides/ironore.html`
   ========================================================================= */

(function() {
    const activeIronDeposits = [];
    let simplex = null;

    function getSimplex() {
        if (!simplex) {
            if (typeof SimplexNoise !== 'undefined') {
                simplex = new SimplexNoise();
            } else {
                simplex = {
                    noise3D: function(x, y, z) {
                        return (Math.sin(x * 1.3 + y * 0.7) + Math.cos(y * 1.1 + z * 1.4) + Math.sin(z * 0.9 + x * 1.5)) / 3.0;
                    }
                };
            }
        }
        return simplex;
    }

    class IronOreDeposit {
        constructor(scene, gridX, gridZ, cellSize) {
            this.scene = scene;
            this.gridX = gridX;
            this.gridZ = gridZ;
            this.cellSize = cellSize;
            this.worldX = (gridX + 0.5) * cellSize;
            this.worldZ = (gridZ + 0.5) * cellSize;
            this.health = 3;
            this.isMined = false;

            this.mesh = this.createMesh();
            this.mesh.position.set(this.worldX, 0.4, this.worldZ);
            this.mesh.userData = { isIronOre: true, depositInstance: this };

            this.scene.add(this.mesh);
            if (window.Translator) window.Translator.optimizeMesh(this.mesh);
        }

        createMesh() {
            const group = new THREE.Group();
            const noise = getSimplex();

            const params = {
                roughness: 0.6,
                concentration: 0.7,
                scale: 0.9,
                seed: Math.random() * 1000
            };

            // 1. Procedural Rock Geometry from ironore.html
            const baseGeometry = new THREE.IcosahedronGeometry(0.85 * params.scale, 32);
            const positionAttribute = baseGeometry.attributes.position;
            const vertex = new THREE.Vector3();
            const oreDensityAttribute = new Float32Array(positionAttribute.count);

            for (let i = 0; i < positionAttribute.count; i++) {
                vertex.fromBufferAttribute(positionAttribute, i);

                let n1 = noise.noise3D(vertex.x * 0.1 + params.seed, vertex.y * 0.1 + params.seed, vertex.z * 0.1);
                let n2 = noise.noise3D(vertex.x * 0.4 + params.seed, vertex.y * 0.4 + params.seed, vertex.z * 0.4) * 0.5;
                let n3 = noise.noise3D(vertex.x * 1.5 + params.seed, vertex.y * 1.5 + params.seed, vertex.z * 1.5) * 0.25 * params.roughness;
                let n4 = Math.abs(noise.noise3D(vertex.x * 3.0 + params.seed, vertex.y * 3.0 + params.seed, vertex.z * 3.0)) * 0.1 * params.roughness;

                const totalNoise = n1 + n2 + n3 - n4;
                vertex.normalize();

                const radius = (0.85 * params.scale) + (totalNoise * 0.4 * params.scale * params.roughness);
                vertex.multiplyScalar(radius);
                vertex.y *= 0.65; // Terrain mound profile

                positionAttribute.setXYZ(i, vertex.x, Math.max(0.05, vertex.y), vertex.z);

                let oreNoise = noise.noise3D(vertex.x * 0.2 + (params.seed * 2), vertex.y * 0.2, vertex.z * 0.2);
                let oreDetail = noise.noise3D(vertex.x * 0.8 + (params.seed * 2), vertex.y * 0.8, vertex.z * 0.8) * 0.5;
                let finalOreDensity = (oreNoise + oreDetail + 1) / 2;
                oreDensityAttribute[i] = finalOreDensity;
            }

            baseGeometry.computeVertexNormals();
            baseGeometry.setAttribute('oreDensity', new THREE.BufferAttribute(oreDensityAttribute, 1));

            // 2. Exact Custom Iron Ore Shader Material from ironore.html
            const material = new THREE.MeshStandardMaterial({
                roughness: 0.8,
                metalness: 0.3,
                color: 0xffffff
            });

            material.onBeforeCompile = (shader) => {
                shader.uniforms.uConcentration = { value: params.concentration };
                shader.uniforms.uTime = { value: 0 };

                shader.vertexShader = `
                    attribute float oreDensity;
                    varying float vOreDensity;
                    varying vec3 vWorldPos;
                    ${shader.vertexShader}
                `;

                shader.vertexShader = shader.vertexShader.replace(
                    '#include <begin_vertex>',
                    `
                    #include <begin_vertex>
                    vOreDensity = oreDensity;
                    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
                    `
                );

                shader.fragmentShader = `
                    uniform float uConcentration;
                    uniform float uTime;
                    varying float vOreDensity;
                    varying vec3 vWorldPos;

                    float hash(vec3 p) {
                        p = fract(p * 0.3183099 + .1);
                        p *= 17.0;
                        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
                    }

                    ${shader.fragmentShader}
                `;

                shader.fragmentShader = shader.fragmentShader.replace(
                    '#include <color_fragment>',
                    `
                    #include <color_fragment>

                    vec3 rockColor1 = vec3(0.15, 0.15, 0.16);
                    vec3 rockColor2 = vec3(0.25, 0.22, 0.20);

                    vec3 oreColor1 = vec3(0.45, 0.15, 0.05);
                    vec3 oreColor2 = vec3(0.1, 0.1, 0.12);
                    vec3 oreColor3 = vec3(0.6, 0.3, 0.1);

                    float microNoise = hash(vWorldPos * 10.0);
                    float macroNoise = hash(floor(vWorldPos * 2.0));

                    float threshold = 1.0 - uConcentration;
                    float edgeNoise = hash(vWorldPos * 5.0) * 0.1 - 0.05;
                    float blendedDensity = vOreDensity + edgeNoise;

                    float isOre = smoothstep(threshold - 0.1, threshold + 0.1, blendedDensity);

                    vec3 finalRockColor = mix(rockColor1, rockColor2, macroNoise);
                    finalRockColor += microNoise * 0.05;

                    float depthInVein = smoothstep(threshold, 1.0, blendedDensity);
                    vec3 finalOreColor = mix(oreColor1, oreColor2, depthInVein);

                    if (hash(vWorldPos * 20.0) > 0.95 && isOre > 0.5) {
                        finalOreColor = mix(finalOreColor, oreColor3, 0.8);
                    }

                    diffuseColor.rgb = mix(finalRockColor, finalOreColor, isOre);
                    `
                );

                shader.fragmentShader = shader.fragmentShader.replace(
                    '#include <roughnessmap_fragment>',
                    `
                    #include <roughnessmap_fragment>
                    float finalRoughness = mix(0.9, 0.6 + microNoise*0.3, isOre);
                    roughnessFactor = finalRoughness;
                    `
                );

                shader.fragmentShader = shader.fragmentShader.replace(
                    '#include <metalnessmap_fragment>',
                    `
                    #include <metalnessmap_fragment>
                    float finalMetalness = mix(0.05, 0.8 * depthInVein, isOre);
                    metalnessFactor = finalMetalness;
                    `
                );

                material.userData.shader = shader;
            };

            const depositMesh = new THREE.Mesh(baseGeometry, material);
            depositMesh.castShadow = true;
            depositMesh.receiveShadow = true;
            group.add(depositMesh);

            return group;
        }

        harvest() {
            if (this.isMined) return;
            this.health -= 1;

            if (window.particles && typeof window.particles.spawnExplosion === 'function') {
                window.particles.spawnExplosion(this.mesh.position, 0xf97316, 12);
            }

            if (window.audio && typeof window.audio.playBuild === 'function') {
                window.audio.playBuild();
            }

            if (this.health <= 0) {
                this.isMined = true;
                this.destroy();

                if (window.gameState) {
                    window.gameState.gold += 60;
                    window.gameState.ironOre = (window.gameState.ironOre || 0) + 2;
                    if (typeof window.updateSurvivalHUD === 'function') window.updateSurvivalHUD();
                }
                if (typeof window.showToast === 'function') {
                    window.showToast("IRON ORE MINED (+60¢, +2 Ore)", "gold");
                }
            } else {
                if (typeof window.showToast === 'function') {
                    window.showToast(`Mining Iron Ore (${this.health}/3 remaining)...`, "yellow");
                }
            }
        }

        destroy() {
            if (this.mesh) {
                this.scene.remove(this.mesh);
                this.mesh.traverse(child => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) {
                        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                        else child.material.dispose();
                    }
                });
            }
            const idx = activeIronDeposits.indexOf(this);
            if (idx !== -1) activeIronDeposits.splice(idx, 1);
        }
    }

    window.spawnIronOreDeposits = function(scene, grid, gridSize, cellSize) {
        window.clearIronOreDeposits(scene);
        if (!scene || !grid) return;

        const count = 14 + Math.floor(Math.random() * 7);
        let spawned = 0;

        for (let attempt = 0; attempt < 200 && spawned < count; attempt++) {
            const rx = Math.floor(Math.random() * (gridSize - 6)) + 3;
            const rz = Math.floor(Math.random() * (gridSize - 6)) + 3;

            if (Math.abs(rx - 20) <= 2 && Math.abs(rz - 20) <= 2) continue;

            if (grid[rx] && grid[rx][rz] === 0) {
                const deposit = new IronOreDeposit(scene, rx, rz, cellSize);
                activeIronDeposits.push(deposit);
                grid[rx][rz] = 1;
                spawned++;
            }
        }
        console.log(`[Iron Ore Engine] Spawned ${spawned} procedural Iron Ore Deposits directly ported from ironore.html.`);
    };

    window.clearIronOreDeposits = function(scene) {
        while (activeIronDeposits.length > 0) {
            const deposit = activeIronDeposits.pop();
            if (deposit) deposit.destroy();
        }
    };

    window.updateIronOreDeposits = function(dt) {
        const time = Date.now() * 0.001;
        activeIronDeposits.forEach(deposit => {
            if (deposit.mesh) {
                deposit.mesh.traverse(child => {
                    if (child.material && child.material.userData && child.material.userData.shader) {
                        child.material.userData.shader.uniforms.uTime.value = time;
                    }
                });
            }
        });
    };
})();
