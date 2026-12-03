// ============================================================================
// treegen3.js — Procedural Forest & Foliage Engine (from treegen3.html)
// ============================================================================
(function () {
    'use strict';

    const textureCache = {};
    const windUniforms = {
        uTime: { value: 0 },
        uWindStrength: { value: 1.0 }
    };

    class SeededRandom {
        constructor(seed) {
            this.seed = seed % 2147483647;
            if (this.seed <= 0) this.seed += 2147483646;
        }
        next() {
            this.seed = (this.seed * 16807) % 2147483647;
            return (this.seed - 1) / 2147483646;
        }
        range(min, max) { return min + this.next() * (max - min); }
        int(min, max) { return Math.floor(this.range(min, max + 1)); }
        pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
    }

    function hash2D(x, y) {
        const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
        return h - Math.floor(h);
    }

    function valueNoise2D(x, y) {
        const ix = Math.floor(x), iy = Math.floor(y);
        const fx = x - ix, fy = y - iy;
        const ux = fx * fx * (3.0 - 2.0 * fx);
        const uy = fy * fy * (3.0 - 2.0 * fy);
        const a = hash2D(ix, iy), b = hash2D(ix + 1, iy);
        const c = hash2D(ix, iy + 1), d = hash2D(ix + 1, iy + 1);
        return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    }

    function fbm2D(x, y, octaves = 4) {
        let val = 0, amp = 0.5, freq = 1.0;
        for (let i = 0; i < octaves; i++) {
            val += amp * valueNoise2D(x * freq, y * freq);
            freq *= 2.03;
            amp *= 0.5;
        }
        return val;
    }

    function mergeBufferGeometries(geometries) {
        let totalVerts = 0, totalIndices = 0;
        for (let i = 0; i < geometries.length; i++) {
            const g = geometries[i];
            totalVerts += g.attributes.position.count;
            totalIndices += g.index ? g.index.count : g.attributes.position.count;
        }
        const positions = new Float32Array(totalVerts * 3);
        const normals = new Float32Array(totalVerts * 3);
        const uvs = new Float32Array(totalVerts * 2);
        const indices = new Uint32Array(totalIndices);

        let vOffset = 0, iOffset = 0;
        for (let i = 0; i < geometries.length; i++) {
            const g = geometries[i];
            const pos = g.attributes.position.array;
            const norm = g.attributes.normal.array;
            const uv = g.attributes.uv.array;
            const count = g.attributes.position.count;

            positions.set(pos, vOffset * 3);
            normals.set(norm, vOffset * 3);
            uvs.set(uv, vOffset * 2);

            if (g.index) {
                const idx = g.index.array;
                for (let j = 0; j < idx.length; j++) indices[iOffset + j] = idx[j] + vOffset;
                iOffset += idx.length;
            } else {
                for (let j = 0; j < count; j++) indices[iOffset + j] = j + vOffset;
                iOffset += count;
            }
            vOffset += count;
        }

        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        merged.setIndex(new THREE.BufferAttribute(indices, 1));
        return merged;
    }

    function createBarkTextures(species) {
        if (textureCache['bark_' + species]) return textureCache['bark_' + species];

        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');

        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = size; bumpCanvas.height = size;
        const bctx = bumpCanvas.getContext('2d');

        if (species === 'birch') {
            ctx.fillStyle = '#e5e2d9'; ctx.fillRect(0, 0, size, size);
            bctx.fillStyle = '#c8c8c8'; bctx.fillRect(0, 0, size, size);
            for (let x = 0; x < size; x += 2) {
                const n = fbm2D(x * 0.05, 1.5, 3);
                ctx.fillStyle = `rgba(180, 172, 158, ${n * 0.25})`;
                ctx.fillRect(x, 0, 2, size);
            }
            const rng = new SeededRandom(101);
            for (let i = 0; i < 140; i++) {
                const y = rng.range(0, size), x = rng.range(0, size);
                const w = rng.range(10, 42), h = rng.range(1, 3.5);
                const dark = rng.next() > 0.35;
                ctx.fillStyle = dark ? `rgba(38,34,30,${rng.range(0.55, 0.9)})` : `rgba(145,130,110,${rng.range(0.3, 0.6)})`;
                ctx.fillRect(x, y, w, h);
                bctx.fillStyle = dark ? '#303030' : '#808080';
                bctx.fillRect(x, y, w, h);
            }
        } else {
            const palette = species === 'pine'
                ? { base: [92, 58, 42], ridge: [132, 86, 62], furrow: [44, 26, 18], moss: [62, 74, 48] }
                : species === 'maple'
                ? { base: [96, 86, 78], ridge: [128, 118, 108], furrow: [54, 46, 40], moss: [70, 86, 56] }
                : { base: [78, 64, 52], ridge: [112, 95, 78], furrow: [36, 28, 22], moss: [64, 82, 48] };

            const imgData = ctx.createImageData(size, size);
            const bumpData = bctx.createImageData(size, size);
            const d = imgData.data, bd = bumpData.data;

            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    const nx = x / size, ny = y / size;
                    const warp = fbm2D(nx * 6.0, ny * 2.5, 3) * 0.25;
                    const ridge = fbm2D((nx + warp) * 18.0, ny * 3.5, 4);
                    const fine = valueNoise2D(nx * 48.0, ny * 18.0);
                    const h = Math.max(0, Math.min(1, ridge * 0.8 + fine * 0.2));

                    const idx = (y * size + x) * 4;
                    let r, g, b;
                    if (h < 0.42) {
                        const t = h / 0.42;
                        r = palette.furrow[0] + (palette.base[0] - palette.furrow[0]) * t;
                        g = palette.furrow[1] + (palette.base[1] - palette.furrow[1]) * t;
                        b = palette.furrow[2] + (palette.base[2] - palette.furrow[2]) * t;
                    } else {
                        const t = (h - 0.42) / 0.58;
                        r = palette.base[0] + (palette.ridge[0] - palette.base[0]) * t;
                        g = palette.base[1] + (palette.ridge[1] - palette.base[1]) * t;
                        b = palette.base[2] + (palette.ridge[2] - palette.base[2]) * t;
                    }
                    const mossNoise = fbm2D(nx * 5.0 + 3.1, ny * 5.0 + 7.4, 3);
                    if (mossNoise > 0.66 && h < 0.55) {
                        const mt = (mossNoise - 0.66) * 2.0;
                        r = r * (1 - mt) + palette.moss[0] * mt;
                        g = g * (1 - mt) + palette.moss[1] * mt;
                        b = b * (1 - mt) + palette.moss[2] * mt;
                    }
                    d[idx] = r; d[idx + 1] = g; d[idx + 2] = b; d[idx + 3] = 255;
                    const bv = Math.floor(h * 255);
                    bd[idx] = bv; bd[idx + 1] = bv; bd[idx + 2] = bv; bd[idx + 3] = 255;
                }
            }
            ctx.putImageData(imgData, 0, 0);
            bctx.putImageData(bumpData, 0, 0);
        }

        const map = new THREE.CanvasTexture(canvas);
        map.wrapS = map.wrapT = THREE.RepeatWrapping;
        map.encoding = THREE.sRGBEncoding;

        const bumpMap = new THREE.CanvasTexture(bumpCanvas);
        bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

        return (textureCache['bark_' + species] = { map, bumpMap });
    }

    function createLeafSprigTexture(type) {
        if (textureCache['leaf_' + type]) return textureCache['leaf_' + type];

        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, size, size);

        const rng = new SeededRandom(type === 'pine' ? 303 : type === 'maple' ? 505 : 707);

        function drawLeaf(cx, cy, len, wid, angle, shade) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            const g = Math.floor(205 + shade * 45), r = Math.floor(195 + shade * 45), b = Math.floor(185 + shade * 40);
            const grad = ctx.createLinearGradient(0, 0, 0, -len);
            grad.addColorStop(0, `rgb(${r - 35}, ${g - 35}, ${b - 35})`);
            grad.addColorStop(0.5, `rgb(${r}, ${g}, ${b})`);
            grad.addColorStop(1, `rgb(${Math.min(255, r + 20)}, ${Math.min(255, g + 20)}, ${Math.min(255, b + 15)})`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-wid, -len * 0.25, -wid * 0.9, -len * 0.78, 0, -len);
            ctx.bezierCurveTo(wid * 0.9, -len * 0.78, wid, -len * 0.25, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        function drawMapleLeaf(cx, cy, radius, angle, shade) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(angle);
            const v = Math.floor(205 + shade * 45);
            ctx.fillStyle = `rgb(${v}, ${v - 10}, ${v - 15})`;
            const lobes = 5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            for (let i = 0; i < lobes; i++) {
                const a = -Math.PI * 0.75 + (i / (lobes - 1)) * Math.PI * 1.5 - Math.PI / 2;
                const lLen = radius * (i === 2 ? 1.0 : i === 1 || i === 3 ? 0.85 : 0.6);
                ctx.lineTo(Math.cos(a - 0.22) * lLen * 0.4, Math.sin(a - 0.22) * lLen * 0.4);
                ctx.lineTo(Math.cos(a) * lLen, Math.sin(a) * lLen);
                ctx.lineTo(Math.cos(a + 0.22) * lLen * 0.4, Math.sin(a + 0.22) * lLen * 0.4);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        if (type === 'pine') {
            ctx.strokeStyle = 'rgb(105, 80, 58)';
            ctx.lineCap = 'round';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(size * 0.5, size * 0.94);
            ctx.quadraticCurveTo(size * 0.48, size * 0.52, size * 0.5, size * 0.14);
            ctx.stroke();

            const sideTwigs = [[0.5, 0.75, 0.22, 0.52], [0.5, 0.72, 0.78, 0.48], [0.5, 0.5, 0.24, 0.28], [0.5, 0.48, 0.76, 0.26]];
            ctx.lineWidth = 2.5;
            for (const [x1, y1, x2, y2] of sideTwigs) {
                ctx.beginPath(); ctx.moveTo(size * x1, size * y1); ctx.lineTo(size * x2, size * y2); ctx.stroke();
            }
            const drawNeedleCluster = (cx, cy, count, lenMin, lenMax) => {
                for (let i = 0; i < count; i++) {
                    const a = rng.range(-Math.PI, Math.PI), len = rng.range(lenMin, lenMax);
                    const shade = Math.floor(rng.range(165, 248));
                    ctx.strokeStyle = `rgb(${shade - 10}, ${shade}, ${shade - 12})`;
                    ctx.lineWidth = rng.range(1.2, 2.2);
                    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); ctx.stroke();
                }
            };
            for (let t = 0.14; t <= 0.85; t += 0.09) drawNeedleCluster(size * 0.5 + rng.range(-4, 4), size * t, 18, 17, 34);
            for (const [x1, y1, x2, y2] of sideTwigs) {
                for (let s = 0.3; s <= 1.0; s += 0.24) {
                    drawNeedleCluster(size * (x1 + (x2 - x1) * s), size * (y1 + (y2 - y1) * s), 16, 15, 29);
                }
            }
        } else {
            ctx.strokeStyle = 'rgb(110, 92, 74)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(size * 0.5, size * 0.92); ctx.quadraticCurveTo(size * 0.52, size * 0.52, size * 0.49, size * 0.18); ctx.stroke();
            const leafCount = type === 'birch' ? 38 : type === 'maple' ? 26 : 32;
            for (let i = 0; i < leafCount; i++) {
                const anglePos = rng.range(0, Math.PI * 2), rad = Math.sqrt(rng.next()) * size * 0.35;
                const lx = size * 0.5 + Math.cos(anglePos) * rad, ly = size * 0.48 + Math.sin(anglePos) * rad * 0.95;
                const rot = Math.atan2(ly - size * 0.52, lx - size * 0.5) + Math.PI * 0.5 + rng.range(-0.6, 0.6);
                const shade = rng.range(-0.35, 0.35);
                if (type === 'maple') drawMapleLeaf(lx, ly, rng.range(24, 39), rot, shade);
                else if (type === 'birch') drawLeaf(lx, ly, rng.range(26, 41), rng.range(11, 17), rot, shade);
                else drawLeaf(lx, ly, rng.range(32, 51), rng.range(15, 24), rot, shade);
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.encoding = THREE.sRGBEncoding;
        return (textureCache['leaf_' + type] = tex);
    }

    function buildTaperedBranchGeometry(points, radii, radialSegs, uvYStart = 0, uvScale = 1.0, rootFlare = false) {
        const rings = points.length;
        const vertCount = rings * (radialSegs + 1);
        const positions = new Float32Array(vertCount * 3);
        const normals = new Float32Array(vertCount * 3);
        const uvs = new Float32Array(vertCount * 2);
        const indices = [];

        let prevNormal = new THREE.Vector3(1, 0, 0);
        const tangent = new THREE.Vector3(), normal = new THREE.Vector3(), binormal = new THREE.Vector3();
        let distAccum = uvYStart;

        for (let i = 0; i < rings; i++) {
            const p = points[i];
            if (i === 0) tangent.subVectors(points[1], points[0]).normalize();
            else if (i === rings - 1) tangent.subVectors(points[i], points[i - 1]).normalize();
            else tangent.subVectors(points[i + 1], points[i - 1]).normalize();

            if (i > 0) distAccum += points[i].distanceTo(points[i - 1]);

            if (i === 0) {
                const up = Math.abs(tangent.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
                normal.crossVectors(up, tangent).normalize();
            } else {
                normal.copy(prevNormal).addScaledVector(tangent, -prevNormal.dot(tangent));
                if (normal.lengthSq() < 1e-6) normal.set(1, 0, 0);
                normal.normalize();
            }
            prevNormal.copy(normal);
            binormal.crossVectors(tangent, normal).normalize();

            const baseRadius = radii[i], vCoord = distAccum * uvScale;
            for (let j = 0; j <= radialSegs; j++) {
                const u = j / radialSegs, theta = u * Math.PI * 2;
                const cosT = Math.cos(theta), sinT = Math.sin(theta);
                let r = baseRadius;
                if (rootFlare && i < 3) {
                    const flareFactor = (1 - i / 3);
                    r *= 1.0 + flareFactor * 0.42 * (0.5 + 0.5 * Math.sin(theta * 5.0 + 0.7));
                }
                const nx = normal.x * cosT + binormal.x * sinT;
                const ny = normal.y * cosT + binormal.y * sinT;
                const nz = normal.z * cosT + binormal.z * sinT;
                const vIdx = i * (radialSegs + 1) + j;
                positions[vIdx * 3] = p.x + nx * r;
                positions[vIdx * 3 + 1] = p.y + ny * r;
                positions[vIdx * 3 + 2] = p.z + nz * r;
                normals[vIdx * 3] = nx; normals[vIdx * 3 + 1] = ny; normals[vIdx * 3 + 2] = nz;
                uvs[vIdx * 2] = u; uvs[vIdx * 2 + 1] = vCoord;
            }
        }
        for (let i = 0; i < rings - 1; i++) {
            for (let j = 0; j < radialSegs; j++) {
                const a = i * (radialSegs + 1) + j, b = (i + 1) * (radialSegs + 1) + j;
                const c = (i + 1) * (radialSegs + 1) + (j + 1), d = i * (radialSegs + 1) + (j + 1);
                indices.push(a, b, d, b, c, d);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        return geo;
    }

    function createLeafClusterGeometry() {
        const cards = [];
        const angles = [
            { rx: 0.15, ry: 0, rz: 0.08 },
            { rx: -0.18, ry: Math.PI / 3, rz: -0.1 },
            { rx: 0.2, ry: (2 * Math.PI) / 3, rz: 0.05 }
        ];
        for (const a of angles) {
            const plane = new THREE.PlaneGeometry(1.0, 1.0, 2, 2);
            const pos = plane.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const px = pos.getX(i), py = pos.getY(i);
                pos.setZ(i, -(px * px + py * py) * 0.22);
            }
            plane.computeVertexNormals();
            plane.rotateX(a.rx); plane.rotateY(a.ry); plane.rotateZ(a.rz);
            cards.push(plane);
        }
        return mergeBufferGeometries(cards);
    }

    function generateTreeData(species, seed, foliageDensityMul = 0.85) {
        const rng = new SeededRandom(seed);
        const branchGeos = [], leafClusters = [];

        if (species === 'pine') {
            const height = rng.range(7.5, 10.5), baseRadius = rng.range(0.28, 0.38), trunkSegs = 10;
            const trunkPts = [], trunkRadii = [];
            const leanX = rng.range(-0.04, 0.04), leanZ = rng.range(-0.04, 0.04);
            for (let i = 0; i <= trunkSegs; i++) {
                const t = i / trunkSegs, y = t * height;
                trunkPts.push(new THREE.Vector3(Math.sin(t * 3.5) * 0.12 + leanX * y, y - 0.15, Math.cos(t * 2.8) * 0.12 + leanZ * y));
                trunkRadii.push(Math.max(0.03, baseRadius * Math.pow(1 - t * 0.92, 1.15)));
            }
            branchGeos.push(buildTaperedBranchGeometry(trunkPts, trunkRadii, 7, 0, 0.65, true));

            const tierCount = rng.int(8, 11);
            for (let tier = 0; tier < tierCount; tier++) {
                const t = 0.26 + (tier / (tierCount - 1)) * 0.72;
                const idxF = t * trunkSegs, idx0 = Math.min(trunkSegs - 1, Math.floor(idxF));
                const origin = new THREE.Vector3().lerpVectors(trunkPts[idx0], trunkPts[idx0 + 1], idxF - idx0);
                const branchesInTier = t > 0.85 ? 4 : rng.int(4, 6);
                const tierRadius = (1 - (t - 0.2) * 0.95) * rng.range(2.2, 3.0);
                const baseAngle = tier * 1.15 + rng.range(0, 0.5);

                for (let b = 0; b < branchesInTier; b++) {
                    const angle = baseAngle + (b / branchesInTier) * Math.PI * 2 + rng.range(-0.22, 0.22);
                    const len = Math.max(0.45, tierRadius * rng.range(0.75, 1.1));
                    const bPts = [], bRad = [], bSegs = 4;
                    const dirX = Math.cos(angle), dirZ = Math.sin(angle);
                    const startR = Math.max(0.02, baseRadius * (1 - t) * 0.34);
                    for (let s = 0; s <= bSegs; s++) {
                        const st = s / bSegs;
                        const droop = -Math.sin(st * Math.PI * 0.85) * len * (0.28 - t * 0.18) + (st * st * 0.22);
                        bPts.push(new THREE.Vector3(origin.x + dirX * len * st, origin.y + droop, origin.z + dirZ * len * st));
                        bRad.push(Math.max(0.012, startR * (1 - st * 0.82)));
                    }
                    branchGeos.push(buildTaperedBranchGeometry(bPts, bRad, 4, 0, 1.0, false));
                    const clusterCount = Math.max(2, Math.round((2 + (1 - t) * 3) * foliageDensityMul));
                    for (let c = 0; c < clusterCount; c++) {
                        const ct = 0.35 + (c / Math.max(1, clusterCount - 1)) * 0.65;
                        const bi = Math.min(bSegs - 1, Math.floor(ct * bSegs));
                        const pos = new THREE.Vector3().lerpVectors(bPts[bi], bPts[bi + 1], ct * bSegs - bi);
                        pos.x += rng.range(-0.28, 0.28); pos.y += rng.range(-0.1, 0.18); pos.z += rng.range(-0.28, 0.28);
                        leafClusters.push({
                            pos,
                            scale: rng.range(0.85, 1.35) * (0.65 + (1 - t) * 0.45),
                            rot: new THREE.Euler(rng.range(-0.4, 0.4), rng.range(0, Math.PI * 2), rng.range(-0.4, 0.4)),
                            shade: 0.45 + t * 0.55
                        });
                    }
                }
            }
        } else {
            const cfg = species === 'birch'
                ? { trunkHeight: rng.range(3.6, 4.8), trunkRadius: rng.range(0.15, 0.21), maxDepth: 3, branchFactor: 0.72, spread: 0.52, upwardBias: 0.58, gnarl: 0.14, leafScale: [0.9, 1.35], clustersPerTip: 4 }
                : species === 'maple'
                ? { trunkHeight: rng.range(2.0, 2.8), trunkRadius: rng.range(0.20, 0.28), maxDepth: 3, branchFactor: 0.76, spread: 0.85, upwardBias: 0.22, gnarl: 0.28, leafScale: [1.0, 1.5], clustersPerTip: 4 }
                : { trunkHeight: rng.range(2.6, 3.6), trunkRadius: rng.range(0.32, 0.44), maxDepth: 3, branchFactor: 0.75, spread: 0.78, upwardBias: 0.28, gnarl: 0.24, leafScale: [1.15, 1.75], clustersPerTip: 5 };

            const canopyCenterApproxY = cfg.trunkHeight * 1.9;
            function growBranch(startPos, dir, length, radius, depth, isTrunk) {
                const segs = isTrunk ? 6 : 4;
                const pts = [startPos.clone()], rads = [radius];
                const curPos = startPos.clone(), curDir = dir.clone().normalize(), stepLen = length / segs;
                for (let s = 1; s <= segs; s++) {
                    const t = s / segs;
                    curDir.x += rng.range(-cfg.gnarl, cfg.gnarl);
                    curDir.y += rng.range(-cfg.gnarl * 0.4, cfg.gnarl * 0.5) + cfg.upwardBias * 0.12;
                    curDir.z += rng.range(-cfg.gnarl, cfg.gnarl);
                    curDir.normalize();
                    curPos.addScaledVector(curDir, stepLen);
                    pts.push(curPos.clone());
                    rads.push(Math.max(0.015, radius * (1 - t * (isTrunk ? 0.36 : 0.45))));
                }
                const radialSegs = isTrunk ? 8 : depth === 1 ? 6 : 4;
                branchGeos.push(buildTaperedBranchGeometry(pts, rads, radialSegs, 0, isTrunk ? 0.6 : 1.0, isTrunk));
                const endPos = pts[pts.length - 1], endRad = rads[rads.length - 1];

                if (depth >= cfg.maxDepth - 1) {
                    const baseCount = depth === cfg.maxDepth ? cfg.clustersPerTip : Math.ceil(cfg.clustersPerTip * 0.45);
                    const count = Math.max(1, Math.round(baseCount * foliageDensityMul));
                    for (let c = 0; c < count; c++) {
                        const frac = rng.range(0.45, 1.05);
                        const p = new THREE.Vector3().lerpVectors(pts[Math.floor(segs * 0.5)], endPos, Math.min(1, frac));
                        const jitter = species === 'oak' ? 0.75 : 0.55;
                        p.x += rng.range(-jitter, jitter); p.y += rng.range(-jitter * 0.45, jitter * 0.7); p.z += rng.range(-jitter, jitter);
                        const heightNorm = Math.max(0, Math.min(1, (p.y - cfg.trunkHeight * 0.7) / (canopyCenterApproxY * 1.1)));
                        leafClusters.push({
                            pos: p,
                            scale: rng.range(cfg.leafScale[0], cfg.leafScale[1]),
                            rot: new THREE.Euler(rng.range(0, Math.PI), rng.range(0, Math.PI * 2), rng.range(0, Math.PI)),
                            shade: Math.max(0.28, Math.min(1.0, 0.35 + heightNorm * 0.55))
                        });
                    }
                }
                if (depth >= cfg.maxDepth) return;
                const childCount = isTrunk ? rng.int(4, 5) : rng.int(2, 3);
                const baseAzimuth = rng.range(0, Math.PI * 2);
                for (let c = 0; c < childCount; c++) {
                    const spawnT = isTrunk ? rng.range(0.68, 0.98) : rng.range(0.65, 1.0);
                    const spawnPos = pts[Math.min(pts.length - 1, Math.max(1, Math.round(spawnT * segs)))].clone();
                    const az = baseAzimuth + (c / childCount) * Math.PI * 2 + rng.range(-0.35, 0.35);
                    const childDir = curDir.clone().lerp(new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), Math.min(0.88, cfg.spread * rng.range(0.65, 1.2))).normalize();
                    childDir.y = Math.max(species === 'maple' ? -0.05 : 0.12, childDir.y + cfg.upwardBias * 0.35);
                    childDir.normalize();
                    growBranch(spawnPos, childDir, length * cfg.branchFactor * rng.range(0.78, 1.12), endRad * rng.range(0.62, 0.78), depth + 1, false);
                }
            }
            growBranch(new THREE.Vector3(0, -0.18, 0), new THREE.Vector3(rng.range(-0.07, 0.07), 1, rng.range(-0.07, 0.07)).normalize(), cfg.trunkHeight, cfg.trunkRadius, 0, true);
        }

        return { barkGeometry: mergeBufferGeometries(branchGeos), leafClusters };
    }

    function attachWindShader(material, amplitude) {
        material.onBeforeCompile = (shader) => {
            shader.uniforms.uTime = windUniforms.uTime;
            shader.uniforms.uWindStrength = windUniforms.uWindStrength;
            shader.vertexShader = `uniform float uTime;\nuniform float uWindStrength;\n` + shader.vertexShader;
            shader.vertexShader = shader.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                #ifdef USE_INSTANCING
                    vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
                    float phase = instPos.x * 0.45 + instPos.z * 0.35 + instPos.y * 0.25;
                    float sway = sin(uTime * 1.9 + phase) * 0.7 + sin(uTime * 3.7 + phase * 1.8) * 0.3;
                    float factor = max(0.0, (position.y + 0.45)) * ${amplitude.toFixed(3)} * uWindStrength;
                    transformed.x += sway * factor;
                    transformed.z += cos(uTime * 1.5 + phase) * factor * 0.65;
                #endif`
            );
        };
    }

    function getFoliagePalette(species) {
        if (species === 'pine') return ['#234a28', '#2d5c32', '#396e3c', '#1e3e22'];
        if (species === 'maple') return ['#8c2323', '#a83228', '#751c1c', '#b8462c'];
        if (species === 'birch') return ['#5c9c38', '#6eb043', '#4c872c', '#82bf52'];
        return ['#386b24', '#467d2c', '#538c34', '#2d571d'];
    }

    window.TreeGen3 = {
        updateWind(timeSec) {
            windUniforms.uTime.value = timeSec;
        },
        populateForest(parentGroup, placements, seedBase = 1337) {
            if (!placements || placements.length === 0) return;
            const rng = new SeededRandom(seedBase);
            const speciesPool = ['oak', 'pine', 'birch', 'maple'];
            const leafBuckets = { oak: [], pine: [], birch: [], maple: [] };
            const barkBuckets = { oak: [], pine: [], birch: [], maple: [] };
            const treeMatrix = new THREE.Matrix4();
            const quat = new THREE.Quaternion();

            for (let i = 0; i < placements.length; i++) {
                const p = placements[i];
                const species = speciesPool[i % speciesPool.length];
                const sc = (p.scale || 1.0) * 0.42; // fit TD arena scale
                const treeData = generateTreeData(species, seedBase + i * 7919, 0.85);
                quat.setFromEuler(new THREE.Euler(0, rng.range(0, Math.PI * 2), 0));
                treeMatrix.compose(new THREE.Vector3(p.x, 0, p.z), quat, new THREE.Vector3(sc, sc, sc));

                treeData.barkGeometry.applyMatrix4(treeMatrix);
                barkBuckets[species].push(treeData.barkGeometry);

                for (const cl of treeData.leafClusters) {
                    leafBuckets[species].push({
                        pos: cl.pos.clone().applyMatrix4(treeMatrix),
                        scale: cl.scale * sc,
                        rot: cl.rot,
                        shade: cl.shade
                    });
                }
            }

            for (const species of Object.keys(barkBuckets)) {
                const geos = barkBuckets[species];
                if (geos.length === 0) continue;
                const mergedBark = mergeBufferGeometries(geos);
                geos.forEach(g => g.dispose());
                const tex = createBarkTextures(species);
                const barkMat = new THREE.MeshStandardMaterial({
                    map: tex.map, bumpMap: tex.bumpMap,
                    bumpScale: species === 'birch' ? 0.04 : 0.08,
                    roughness: 0.92, metalness: 0.02
                });
                const barkMesh = new THREE.Mesh(mergedBark, barkMat);
                barkMesh.castShadow = true; barkMesh.receiveShadow = true;
                parentGroup.add(barkMesh);
            }

            const dummy = new THREE.Object3D();
            const baseClusterGeo = createLeafClusterGeometry();
            const col = new THREE.Color();

            for (const species of Object.keys(leafBuckets)) {
                const clusters = leafBuckets[species];
                if (clusters.length === 0) continue;
                const leafTex = createLeafSprigTexture(species);
                const leafMat = new THREE.MeshStandardMaterial({
                    map: leafTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.72, metalness: 0.0
                });
                attachWindShader(leafMat, 0.22);

                const instMesh = new THREE.InstancedMesh(baseClusterGeo.clone(), leafMat, clusters.length);
                instMesh.castShadow = true; instMesh.receiveShadow = true;
                instMesh.customDepthMaterial = new THREE.MeshDepthMaterial({
                    depthPacking: THREE.RGBADepthPacking, map: leafTex, alphaTest: 0.42
                });

                const palette = getFoliagePalette(species).map(c => new THREE.Color(c));
                for (let i = 0; i < clusters.length; i++) {
                    const cl = clusters[i];
                    dummy.position.copy(cl.pos); dummy.rotation.copy(cl.rot); dummy.scale.setScalar(cl.scale);
                    dummy.updateMatrix();
                    instMesh.setMatrixAt(i, dummy.matrix);
                    col.copy(palette[i % palette.length]).multiplyScalar(0.58 + cl.shade * 0.56);
                    instMesh.setColorAt(i, col);
                }
                instMesh.instanceMatrix.needsUpdate = true;
                if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
                parentGroup.add(instMesh);
            }
            baseClusterGeo.dispose();
        }
    };
})();
