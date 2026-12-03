// ============================================================================
// menu.js — Extracted Starting Menu, Cinematic Entrance & Gen 2 Launcher
// ============================================================================
(function () {
    'use strict';

    let menuEasterEggBuffer = "";

    window.isMainMenuActive = function () {
        const menuContainer = document.getElementById('main-menu-container');
        return menuContainer && !menuContainer.classList.contains('opacity-0') && !menuContainer.classList.contains('hidden');
    };

    window.triggerMainMenuEasterEgg = function () {
        const brickGrid = document.getElementById('menu-brick-grid');
        if (brickGrid) {
            window._bricksExploded = true;
            brickGrid.style.pointerEvents = 'none';
        }
        window.location.href = 'assets/superguides/easteregg1.html';
    };

    window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if (key.length === 1 && /[a-z]/.test(key)) {
            if (window.isMainMenuActive() && !window._bricksExploded) {
                menuEasterEggBuffer = (menuEasterEggBuffer + key).slice(-6);
                if (menuEasterEggBuffer === "ohayou") {
                    window.triggerMainMenuEasterEgg();
                }
            }
        }
    });

    // Launch Gen 2 (Bastion Forge) with selected biome & mode
    window.launchGen2 = function (biomeName, modeId) {
        const menuContainer = document.getElementById('main-menu-container');
        if (menuContainer) {
            menuContainer.classList.add('opacity-0', 'pointer-events-none');
        }
        if (typeof window.clearMenuBackground === 'function') {
            window.clearMenuBackground();
        }
        const params = new URLSearchParams();
        if (biomeName) params.set('biome', biomeName);
        if (modeId) params.set('mode', modeId);
        if (window.gameState && window.gameState.soundEnabled === false) {
            params.set('sound', '0');
        }
        setTimeout(() => {
            window.location.href = 'gen2.html?' + params.toString();
        }, 350);
    };

    // Map Selection Trigger from Menu
    window.selectMenuMap = function (biomeName) {
        window.launchGen2(biomeName || 'jungle', 'campaign');
    };

    window.toggleMenuSound = function (event) {
        if (event) event.stopPropagation();
        if (window.gameState) {
            window.gameState.soundEnabled = !window.gameState.soundEnabled;
        }
        const enabled = window.gameState ? window.gameState.soundEnabled : true;
        const btn = document.getElementById('menu-opt-sound-toggle');
        const soundBtn = document.getElementById('sound-toggle');
        if (enabled) {
            if (btn) {
                btn.innerText = 'ENABLED';
                btn.className = "px-2.5 py-1 bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 hover:border-emerald-400 rounded-md font-bold orbitron text-[9px] uppercase transition-all duration-200";
            }
            if (soundBtn) {
                soundBtn.innerHTML = `<i class="fa-solid fa-volume-high text-lg"></i>`;
                soundBtn.classList.remove('text-red-400');
                soundBtn.classList.add('text-emerald-400');
            }
            if (typeof audio !== 'undefined' && typeof audio.playBuild === 'function') {
                audio.playBuild();
            }
        } else {
            if (btn) {
                btn.innerText = 'DISABLED';
                btn.className = "px-2.5 py-1 bg-red-950/80 border border-red-500/30 text-red-400 hover:border-red-400 rounded-md font-bold orbitron text-[9px] uppercase transition-all duration-200";
            }
            if (soundBtn) {
                soundBtn.innerHTML = `<i class="fa-solid fa-volume-xmark text-lg"></i>`;
                soundBtn.classList.remove('text-emerald-400');
                soundBtn.classList.add('text-red-400');
            }
        }
    };

    window.toggleMenuMusic = function (event) {
        if (event) event.stopPropagation();
        if (typeof window.toggleMusicMute === 'function') {
            window.toggleMusicMute();
        }
        const btn = document.getElementById('menu-opt-music-toggle');
        const isMuted = typeof window.isMusicMuted === 'function' ? window.isMusicMuted() : false;
        if (btn) {
            if (isMuted) {
                btn.innerText = 'DISABLED';
                btn.className = "px-2.5 py-1 bg-red-950/80 border border-red-500/30 text-red-400 hover:border-red-400 rounded-md font-bold orbitron text-[9px] uppercase transition-all duration-200";
            } else {
                btn.innerText = 'ENABLED';
                btn.className = "px-2.5 py-1 bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 hover:border-emerald-400 rounded-md font-bold orbitron text-[9px] uppercase transition-all duration-200";
            }
        }
        if (window.gameState && window.gameState.soundEnabled && typeof audio !== 'undefined' && typeof audio.playBuild === 'function') {
            audio.playBuild();
        }
    };

    window.setMenuDifficulty = function (diff, event) {
        if (event) event.stopPropagation();
        if (window.gameState) window.gameState.difficulty = diff;

        ['easy', 'normal', 'hard'].forEach(d => {
            const btn = document.getElementById(`difficulty-${d}`);
            if (btn) {
                if (d === diff) {
                    btn.className = "px-1.5 py-1 border border-cyan-500 bg-cyan-950/50 text-cyan-400 text-[9px] orbitron font-bold rounded-md transition-all duration-200";
                } else {
                    btn.className = "px-1.5 py-1 border border-slate-700 bg-slate-900/60 hover:bg-cyan-950/30 hover:border-cyan-500/50 text-[9px] orbitron font-bold rounded-md text-slate-400 transition-all duration-200";
                }
            }
        });
    };

    /* ==========================================
       CINEMATIC ENTRANCE ENGINE
       ========================================== */
    window.startBrickPhysicsLoop = function () {
        const gravity = 1800;
        let lastT = performance.now();
        let allDead = false;
        let revealStarted = false;

        function tick(now) {
            if (allDead) return;
            const dt = Math.min((now - lastT) / 1000, 0.05);
            lastT = now;

            let aliveCount = 0;

            (window._brickPhysics || []).forEach(b => {
                if (!b.alive) return;
                b._timer += dt;
                if (b._timer < b._delay) { aliveCount++; return; }

                b.vy += gravity * dt;
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.rotation += b.vr * dt;
                b.scale = Math.max(0, b.scale - dt * 0.8);
                b.opacity = Math.max(0, b.opacity - dt * 1.2);

                b.el.style.transform = `translate(${b.x - b.origX}px, ${b.y - b.origY}px) rotate(${b.rotation}rad) scale(${b.scale})`;
                b.el.style.opacity = b.opacity;

                if (b.opacity <= 0 || b.y > 1200) {
                    b.alive = false;
                    b.el.style.display = 'none';
                } else {
                    aliveCount++;
                }
            });

            (window._brickDebris || []).forEach(d => {
                if (d.life <= 0) return;
                d.vy += 600 * dt;
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.life -= dt;
                d.opacity = Math.max(0, d.life / 0.8);
                d.el.style.transform = `translate(${d.x - parseFloat(d.el.style.left)}px, ${d.y - parseFloat(d.el.style.top)}px)`;
                d.el.style.opacity = d.opacity;
                if (d.life <= 0) d.el.style.display = 'none';
            });

            const totalBricks = (window._brickPhysics && window._brickPhysics.length) || 1;
            const clearRatio = 1 - (aliveCount / totalBricks);
            const brickGrid = document.getElementById('menu-brick-grid');
            if (brickGrid) {
                brickGrid.style.backgroundColor = `rgba(0,0,0,${1 - clearRatio})`;
            }

            if (clearRatio > 0.6 && !revealStarted) {
                revealStarted = true;
                window.startLaserReveal();
            }

            if (aliveCount > 0 || (window._brickDebris && window._brickDebris.some(d => d.life > 0))) {
                requestAnimationFrame(tick);
            } else if (brickGrid) {
                brickGrid.style.display = 'none';
            }
        }

        requestAnimationFrame(tick);
    };

    window.startLaserReveal = function () {
        const panel = document.getElementById('map-selection-panel');
        const frame = document.getElementById('menu-card-frame');
        if (!panel || !frame) return;

        panel.style.opacity = '1';

        const beam = document.createElement('div');
        beam.className = 'laser-beam';
        beam.style.top = '0px';
        frame.appendChild(beam);

        const duration = 1200;
        const startTime = performance.now();

        function sweepBeam(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const yPos = progress * 500;

            beam.style.top = yPos + 'px';

            const clipBottom = Math.max(0, 100 - progress * 100);
            panel.style.clipPath = `inset(0 0 ${clipBottom}% 0)`;

            if (progress < 1) {
                requestAnimationFrame(sweepBeam);
            } else {
                beam.style.transition = 'opacity 0.4s';
                beam.style.opacity = '0';
                setTimeout(() => beam.remove(), 400);
                panel.style.clipPath = 'none';
                panel.style.pointerEvents = 'auto';

                window.startCardRise();
                window.typeSubtitle();
                if (typeof window.onMenuIntroComplete === 'function') {
                    setTimeout(() => window.onMenuIntroComplete(), 1600);
                }
            }
        }

        requestAnimationFrame(sweepBeam);
    };

    window.startCardRise = function () {
        const cards = document.querySelectorAll('.holo-card, .menu-btn-animate');
        cards.forEach((card, i) => {
            setTimeout(() => {
                card.style.transition = 'opacity 0.5s ease-out, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, i * 120);
        });

        cards.forEach(card => {
            if (card.classList.contains('no-tilt')) return;
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(600px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.05)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(600px) rotateY(0) rotateX(0) scale(1)';
            });
        });
    };

    window.typeSubtitle = function () {
        const el = document.getElementById('menu-subtitle');
        if (!el) return;
        const text = 'AWAITING COMMANDER DIRECTIVES — ESTABLISH DEFENSE HQ OPERATIONS';
        let i = 0;
        function typeChar() {
            if (i < text.length) {
                el.textContent = text.substring(0, i + 1);
                i++;
                setTimeout(typeChar, 25);
            }
        }
        typeChar();
    };

    window.initStartingMenu = function () {
        if (typeof window.initMenuBackground === 'function') {
            window.initMenuBackground();
        }
        // Allow click or auto-shatter fallback after 2.5s if user doesn't move mouse
        const brickGrid = document.getElementById('menu-brick-grid');
        if (brickGrid) {
            const triggerIfReady = () => {
                if (!window._bricksExploded) {
                    brickGrid.dispatchEvent(new MouseEvent('mousemove', { clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 }));
                }
            };
            brickGrid.addEventListener('click', triggerIfReady);
            setTimeout(triggerIfReady, 2200);
        }
    };
})();
