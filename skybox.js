(function() {
    const vertexShader = `
        varying vec3 vWorldPosition;
        void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform vec3 skyCloudColor;
        uniform float offset;
        uniform float exponent;
        uniform float time;
        varying vec3 vWorldPosition;

        // Pseudo-random hash
        float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        // 2D Bilinear Noise
        float noise2d(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
                       mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
        }

        // Fractal Brownian Motion (FBM) for realistic dust cloud patterns
        float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            vec2 shift = vec2(100.0);
            // Rotate layers to reduce grid artifacts
            mat2 rot = mat2(0.87758, 0.47942, -0.47942, 0.87758);
            for (int i = 0; i < 4; ++i) {
                v += a * noise2d(p);
                p = rot * p * 2.0 + shift;
                a *= 0.5;
            }
            return v;
        }

        void main() {
            // Compute vertical gradient mapping
            float h = normalize(vWorldPosition + offset).y;
            vec3 skyColor = mix(bottomColor, topColor, max(pow(max(h + 0.15, 0.0), exponent), 0.0));
            
            // Animated coordinate grid drifting over time
            vec2 gridUv = fract(vWorldPosition.xz * 0.004 + vec2(time * 0.08, time * 0.03));
            
            // Generate grid lines
            float thickness = 0.035;
            float gridX = smoothstep(thickness, 0.0, gridUv.x) + smoothstep(1.0 - thickness, 1.0, gridUv.x);
            float gridY = smoothstep(thickness, 0.0, gridUv.y) + smoothstep(1.0 - thickness, 1.0, gridUv.y);
            float gridLine = max(gridX, gridY);

            // Pulsing ripple wave propagation radiating from the zenith
            float distFromZenith = length(vWorldPosition.xz) * 0.004;
            float pulseWave = sin(distFromZenith - time * 1.5) * 0.5 + 0.5;
            
            // Active glowing grid strength
            float gridStrength = gridLine * (0.15 + pulseWave * 0.45);

            // Procedural drifting Martian dust clouds
            vec2 cloudUv = vWorldPosition.xz * 0.0008 + vec2(time * 0.012, time * 0.006);
            float dustNoise = fbm(cloudUv * 3.0 + fbm(cloudUv * 1.5));
            float dustCloud = smoothstep(0.38, 0.78, dustNoise) * 0.48;

            // Blend grid color and drifting dust cloud details with sky background, fading towards horizon
            vec3 finalColor = mix(skyColor, skyCloudColor, (gridStrength + dustCloud) * max(h, 0.0));
            
            gl_FragColor = vec4(finalColor, 1.0);
        }
    `;

    window.initSkybox = function(scene) {
        const skyGeo = new THREE.SphereGeometry(2500, 32, 15);
        
        const skyUniforms = {
            topColor: { value: new THREE.Color(0x0a3b22) },     // Glowing deep jungle teal
            bottomColor: { value: new THREE.Color(0x010803) },  // Matches fogColor precisely
            skyCloudColor: { value: new THREE.Color(0x042816) }, // Bioluminescent green highlight
            offset: { value: 15 },
            exponent: { value: 1.4 },
            time: { value: 0 }
        };

        const skyMat = new THREE.ShaderMaterial({
            vertexShader: vertexShader,
            fragmentShader: fragmentShader,
            uniforms: skyUniforms,
            side: THREE.BackSide,
            depthWrite: false
        });

        const skyMesh = new THREE.Mesh(skyGeo, skyMat);
        scene.add(skyMesh);

        return {
            mesh: skyMesh,
            uniforms: skyUniforms,
            update: function(deltaSeconds) {
                skyUniforms.time.value += deltaSeconds;
            }
        };
    };

    const biomeSkyVertexShader = `
        varying vec3 vDirection;
        void main() {
            vDirection = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const biomeSkyFragmentShader = `
        uniform vec3 uDayTop;
        uniform vec3 uDayHorizon;
        uniform vec3 uNightTop;
        uniform vec3 uNightHorizon;
        uniform vec3 uCloudColor;
        uniform vec3 uSunDirection;
        uniform float uDaylight;
        uniform float uTime;
        varying vec3 vDirection;

        float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
                mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
                u.y
            );
        }

        float fbm(vec2 p) {
            float value = 0.0;
            float amplitude = 0.5;
            for (int i = 0; i < 4; i++) {
                value += noise(p) * amplitude;
                p = mat2(1.6, -1.2, 1.2, 1.6) * p;
                amplitude *= 0.5;
            }
            return value;
        }

        void main() {
            vec3 direction = normalize(vDirection);
            float height = clamp(direction.y * 0.5 + 0.5, 0.0, 1.0);
            float horizon = smoothstep(0.0, 0.85, height);
            vec3 daySky = mix(uDayHorizon, uDayTop, pow(horizon, 0.72));
            vec3 nightSky = mix(uNightHorizon, uNightTop, pow(horizon, 0.82));
            vec3 color = mix(nightSky, daySky, uDaylight);

            vec2 cloudUv = direction.xz / max(abs(direction.y) + 0.16, 0.16);
            float cloudField = fbm(cloudUv * 0.16 + vec2(uTime * 0.006, -uTime * 0.003));
            float clouds = smoothstep(0.48, 0.74, cloudField) * (1.0 - smoothstep(0.08, 0.58, abs(direction.y)));
            color = mix(color, uCloudColor, clouds * (0.12 + uDaylight * 0.32));

            float sunDot = max(dot(direction, normalize(uSunDirection)), 0.0);
            color += vec3(1.0, 0.68, 0.37) * pow(sunDot, 28.0) * uDaylight * 0.55;
            color += vec3(1.0, 0.84, 0.62) * pow(sunDot, 360.0) * uDaylight * 1.8;
            float moonDot = max(dot(direction, -normalize(uSunDirection)), 0.0);
            color += vec3(0.5, 0.68, 1.0) * pow(moonDot, 240.0) * (1.0 - uDaylight) * 0.72;

            vec3 starCell = floor(direction * 260.0);
            float star = step(0.9987, hash(starCell.xy + starCell.z * 13.17));
            float twinkle = 0.72 + 0.28 * sin(uTime * 2.4 + hash(starCell.yz) * 20.0);
            color += vec3(0.68, 0.8, 1.0) * star * twinkle * (1.0 - uDaylight) * 0.85;

            gl_FragColor = vec4(color, 1.0);
        }
    `;

    window.BiomeSkybox = class BiomeSkybox {
        constructor(scene, sun, hemiLight) {
            this.scene = scene;
            this.sun = sun;
            this.hemiLight = hemiLight;
            this.elapsed = 0;
            this.levelOffset = 0;
            this.dayLength = 240;
            this.palette = null;
            this.sunIntensity = 1;
            this.sunDayColor = new THREE.Color(0xfff0d4);
            this.sunNightColor = new THREE.Color(0x899bc9);
            this.sunDirection = new THREE.Vector3();
            this.dayFogColor = new THREE.Color();
            this.nightFogColor = new THREE.Color();
            this.weatherType = 'rain';
            this.weatherStrength = 0.3;

            this.skyRig = new THREE.Group();
            this.skyRig.renderOrder = -1000;
            const uniforms = {
                uDayTop: { value: new THREE.Color(0.35, 0.55, 0.78) },
                uDayHorizon: { value: new THREE.Color(0.25, 0.32, 0.38) },
                uNightTop: { value: new THREE.Color(0.015, 0.025, 0.07) },
                uNightHorizon: { value: new THREE.Color(0.05, 0.075, 0.12) },
                uCloudColor: { value: new THREE.Color(0.65, 0.72, 0.78) },
                uSunDirection: { value: new THREE.Vector3(0, 1, 0) },
                uDaylight: { value: 1 },
                uTime: { value: 0 }
            };
            const sky = new THREE.Mesh(
                new THREE.SphereGeometry(112, 40, 28),
                new THREE.ShaderMaterial({
                    vertexShader: biomeSkyVertexShader,
                    fragmentShader: biomeSkyFragmentShader,
                    uniforms,
                    side: THREE.BackSide,
                    depthWrite: false,
                    fog: false,
                    toneMapped: false
                })
            );
            sky.frustumCulled = false;
            this.skyRig.add(sky);
            this.uniforms = uniforms;
            this.scene.add(this.skyRig);

            this.weatherCount = 520;
            this.weatherPositions = new Float32Array(this.weatherCount * 3);
            this.weatherVelocity = new Float32Array(this.weatherCount * 3);
            for (let i = 0; i < this.weatherCount; i++) this.resetParticle(i, true);
            this.weatherGeometry = new THREE.BufferGeometry();
            this.weatherGeometry.setAttribute('position', new THREE.BufferAttribute(this.weatherPositions, 3));
            this.weatherMaterial = new THREE.PointsMaterial({
                color: 0xd8eaff,
                size: 0.1,
                transparent: true,
                opacity: 0.28,
                depthWrite: false,
                sizeAttenuation: true
            });
            this.weather = new THREE.Points(this.weatherGeometry, this.weatherMaterial);
            this.weather.frustumCulled = false;
            this.weather.renderOrder = 5;
            this.scene.add(this.weather);
        }

        resetParticle(index, anywhere = false) {
            const i = index * 3;
            this.weatherPositions[i] = Math.random() * 110 - 55;
            this.weatherPositions[i + 1] = anywhere ? Math.random() * 48 : 46 + Math.random() * 8;
            this.weatherPositions[i + 2] = Math.random() * 110 - 55;
            this.weatherVelocity[i] = Math.random() * 1.2 - 0.6;
            this.weatherVelocity[i + 1] = -0.5 - Math.random() * 1.4;
            this.weatherVelocity[i + 2] = Math.random() * 1.2 - 0.6;
        }

        setBiome(biome, levelId = 0) {
            const climates = {
                meadow: { nightTop: 0x081525, nightHorizon: 0x263645, cloud: 0xb7c9d4, fog: 0x98aeb4, weather: 'rain', strength: 0.2, wind: 1.1 },
                desert: { nightTop: 0x160f26, nightHorizon: 0x503b47, cloud: 0xe7bd91, fog: 0xc49b70, weather: 'dust', strength: 0.3, wind: 2.4 },
                tundra: { nightTop: 0x071323, nightHorizon: 0x20344e, cloud: 0xb8d8ed, fog: 0x91aec7, weather: 'snow', strength: 0.34, wind: 1.5 },
                volcano: { nightTop: 0x150b1b, nightHorizon: 0x3e1a20, cloud: 0xc7795d, fog: 0x8c5142, weather: 'ash', strength: 0.28, wind: 1.8 }
            };
            this.palette = climates[biome.groundKind === 'dirt' ? 'meadow'
                : biome.groundKind === 'sand' ? 'desert'
                    : biome.groundKind === 'snow' ? 'tundra' : 'volcano'];
            this.uniforms.uDayTop.value.setRGB(...biome.skyHigh);
            this.uniforms.uDayHorizon.value.setRGB(...biome.skyLow);
            this.uniforms.uNightTop.value.setHex(this.palette.nightTop);
            this.uniforms.uNightHorizon.value.setHex(this.palette.nightHorizon);
            this.uniforms.uCloudColor.value.setHex(this.palette.cloud);
            this.weatherType = this.palette.weather;
            this.weatherStrength = this.palette.strength * (0.75 + (Math.abs(levelId * 37) % 5) * 0.1);
            this.levelOffset = (Math.abs(levelId) % 7) * 0.11;
            this.sunIntensity = biome.sunIntensity;
            this.sunDayColor.setHex(biome.sunColor);
            this.dayFogColor.setHex(this.palette.fog);
            this.nightFogColor.setHex(this.palette.nightHorizon);
            this.weatherMaterial.color.setHex(this.palette.cloud);
            this.weatherMaterial.size = this.weatherType === 'snow' ? 0.14 : this.weatherType === 'rain' ? 0.075 : 0.12;
        }

        update(deltaSeconds, camera) {
            this.elapsed += deltaSeconds;
            const phase = ((this.elapsed / this.dayLength + 0.25 + this.levelOffset) % 1 + 1) % 1;
            const angle = phase * Math.PI * 2;
            const sunDirection = this.sunDirection.set(Math.cos(angle), Math.sin(angle), 0.22).normalize();
            const daylight = THREE.MathUtils.smoothstep(sunDirection.y, -0.12, 0.28);
            this.uniforms.uTime.value = this.elapsed;
            this.uniforms.uDaylight.value = daylight;
            this.uniforms.uSunDirection.value.copy(sunDirection);

            this.sun.position.copy(sunDirection).multiplyScalar(30);
            this.sun.intensity = 0.06 + daylight * Math.max(0, this.sunIntensity - 0.06);
            this.sun.color.copy(this.sunNightColor).lerp(this.sunDayColor, daylight);
            this.hemiLight.intensity = 0.12 + daylight * 0.34;
            this.hemiLight.color.setRGB(0.18 + daylight * 0.42, 0.24 + daylight * 0.48, 0.4 + daylight * 0.5);

            if (this.scene.fog && this.palette) {
                this.scene.fog.color.copy(this.nightFogColor).lerp(this.dayFogColor, daylight);
                const weatherPulse = 0.72 + 0.28 * Math.sin(this.elapsed * 0.035);
                const weatherOpacity = this.weatherStrength * weatherPulse;
                this.weatherMaterial.opacity = weatherOpacity;
                this.scene.fog.near = 28 - weatherOpacity * 5;
                this.scene.fog.far = 66 - weatherOpacity * 12;
            }

            if (camera) this.skyRig.position.copy(camera.position);
            const positions = this.weatherPositions;
            const velocity = this.weatherVelocity;
            const weatherPulse = 0.72 + 0.28 * Math.sin(this.elapsed * 0.035);
            const wind = this.palette ? this.palette.wind : 1;
            for (let i = 0; i < this.weatherCount; i++) {
                const offset = i * 3;
                positions[offset] += (velocity[offset] + wind * 0.3) * deltaSeconds;
                positions[offset + 1] += velocity[offset + 1] * deltaSeconds;
                positions[offset + 2] += velocity[offset + 2] * deltaSeconds;
                if (this.weatherType === 'dust' || this.weatherType === 'ash') {
                    positions[offset] += wind * deltaSeconds;
                    positions[offset + 1] += Math.sin(this.elapsed * 1.6 + i) * 0.18 * deltaSeconds;
                }
                if (this.weatherType === 'rain') positions[offset + 1] -= 8 * weatherPulse * deltaSeconds;
                if (this.weatherType === 'snow') positions[offset] += Math.sin(this.elapsed + i) * 0.22 * deltaSeconds;
                if (positions[offset + 1] < 0 || Math.abs(positions[offset]) > 60 || Math.abs(positions[offset + 2]) > 60) {
                    this.resetParticle(i);
                }
            }
            this.weatherGeometry.attributes.position.needsUpdate = true;
        }
    };
})();
