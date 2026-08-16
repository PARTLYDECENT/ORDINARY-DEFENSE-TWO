(function() {
    const CAMPAIGN_MISSIONS = [
        {
            id: 1,
            name: "Landing on Acheron Prime",
            biome: "jungle",
            description: "We have arrived at the Biolum Jungle of Acheron Prime. Deploy the Command HQ and establish a defensive perimeter against localized hostiles. Harvest Biolum credits to fund our foothold.",
            victoryText: "Sector 1 secured! The landing zone is fortified. Scanners detect severe toxic acid rain storms at the Venusian Sulfur Outpost. Commencing transit to Sector 2.",
            startGold: 150,
            maxWaves: 4,
            primaryObjective: "Survive 4 Waves & Protect Command HQ",
            sideQuests: [
                { id: "sq_1_scarabs", text: "Exterminate 12 Scarab Crawlers", type: "kill_enemy", enemyType: "scarab", target: 12, rewardGold: 100 },
                { id: "sq_1_hp", text: "Maintain HQ Integrity ≥ 85%", type: "min_hp", target: 85, rewardGold: 150 }
            ],
            waves: [
                [{ type: 'scarab', count: 6 }],
                [{ type: 'scarab', count: 6 }, { type: 'ant', count: 3 }],
                [{ type: 'scarab', count: 5 }, { type: 'ant', count: 5 }, { type: 'wasp', count: 2 }],
                [{ type: 'scarab', count: 8 }, { type: 'ant', count: 6 }, { type: 'wasp', count: 4 }]
            ]
        },
        {
            id: 2,
            name: "Venusian Sulfur Outpost",
            biome: "venus",
            description: "Deploy a resource harvester in the Venusian Acid Wasteland. Collect pressurized sulfur crystals while braving toxic acid rain, severe heat, and dense airborne wasp swarms.",
            victoryText: "Venusian outpost successfully established! Sulfur harvesters are locked. Distress signals are arriving from Europa's icy trench. Commencing transit to Sector 3.",
            startGold: 180,
            maxWaves: 5,
            primaryObjective: "Survive 5 Waves in Acid Wasteland",
            sideQuests: [
                { id: "sq_2_wasps", text: "Down 8 Flying Wasps", type: "kill_enemy", enemyType: "wasp", target: 8, rewardGold: 120 },
                { id: "sq_2_towers", text: "Construct at least 4 Defensive Towers", type: "build_towers", target: 4, rewardGold: 150 }
            ],
            waves: [
                [{ type: 'scarab', count: 6 }, { type: 'ant', count: 4 }],
                [{ type: 'scarab', count: 6 }, { type: 'ant', count: 6 }, { type: 'wasp', count: 4 }],
                [{ type: 'ant', count: 6 }, { type: 'wasp', count: 5 }, { type: 'ufo', count: 2 }],
                [{ type: 'ant', count: 8 }, { type: 'wasp', count: 6 }, { type: 'ufo', count: 3 }, { type: 'golem', count: 1 }],
                [{ type: 'scarab', count: 10 }, { type: 'ant', count: 8 }, { type: 'wasp', count: 6 }, { type: 'golem', count: 2 }]
            ]
        },
        {
            id: 3,
            name: "Europa Ice-Shell Trench",
            biome: "europa",
            description: "Establish a defensive outpost on Europa's cracked ice-shell. Sub-zero thermal fields slow down vanguard units, but heavily armored UFOs are aiming for our power relays.",
            victoryText: "Europa's ice-shell outpost is fortified and secure! Seismic sensors detect volcanic magma surges in Sector Vulcan. The core titan is stirring.",
            startGold: 200,
            maxWaves: 5,
            primaryObjective: "Survive 5 Waves on Europa Ice-Shell",
            sideQuests: [
                { id: "sq_3_ufos", text: "Destroy 6 Scout UFOs", type: "kill_enemy", enemyType: "ufo", target: 6, rewardGold: 150 },
                { id: "sq_3_hp", text: "Flawless HQ Defense (100% Integrity)", type: "min_hp", target: 100, rewardGold: 200 }
            ],
            waves: [
                [{ type: 'scarab', count: 8 }, { type: 'ant', count: 4 }, { type: 'ufo', count: 2 }],
                [{ type: 'ant', count: 6 }, { type: 'wasp', count: 4 }, { type: 'ufo', count: 4 }],
                [{ type: 'ant', count: 8 }, { type: 'wasp', count: 6 }, { type: 'golem', count: 2 }, { type: 'stealth', count: 3 }],
                [{ type: 'ant', count: 10 }, { type: 'wasp', count: 6 }, { type: 'ufo', count: 5 }, { type: 'golem', count: 3 }, { type: 'ram', count: 1 }],
                [{ type: 'scarab', count: 12 }, { type: 'ant', count: 8 }, { type: 'wasp', count: 6 }, { type: 'ufo', count: 4 }, { type: 'carrier', count: 2 }, { type: 'stealth', count: 4 }]
            ]
        },
        {
            id: 4,
            name: "Vulcan Core Crucible",
            biome: "volcanic",
            description: "The core magma relay in the Volcanic Ashlands is under heavy siege. Armored Golem Titans are charging the outer defenses. Hold the volcanic ashlands at all costs!",
            victoryText: "Volcanic ashlands secured! Heavy Golem Titans obliterated. Scanners have mapped the ancient Martian Canyons. Prepare for transit to Sector 5.",
            startGold: 250,
            maxWaves: 6,
            primaryObjective: "Purge Golem Titans & Survive 6 Waves",
            sideQuests: [
                { id: "sq_4_golems", text: "Obliterate 4 Heavy Golems", type: "kill_enemy", enemyType: "golem", target: 4, rewardGold: 200 },
                { id: "sq_4_gold", text: "Accumulate 800+ Total Biolum Credits", type: "total_gold", target: 800, rewardGold: 250 }
            ],
            waves: [
                [{ type: 'scarab', count: 10 }, { type: 'ant', count: 6 }, { type: 'ufo', count: 4 }],
                [{ type: 'ant', count: 8 }, { type: 'wasp', count: 6 }, { type: 'golem', count: 3 }],
                [{ type: 'ant', count: 10 }, { type: 'ufo', count: 6 }, { type: 'golem', count: 4 }, { type: 'stealth', count: 5 }],
                [{ type: 'wasp', count: 8 }, { type: 'ufo', count: 6 }, { type: 'golem', count: 4 }, { type: 'carrier', count: 2 }],
                [{ type: 'scarab', count: 15 }, { type: 'ant', count: 12 }, { type: 'wasp', count: 8 }, { type: 'golem', count: 5 }, { type: 'ram', count: 3 }],
                [{ type: 'scarab', count: 20 }, { type: 'ant', count: 15 }, { type: 'wasp', count: 10 }, { type: 'ufo', count: 8 }, { type: 'golem', count: 6 }, { type: 'carrier', count: 3 }]
            ]
        },
        {
            id: 5,
            name: "Martian Canyon Expedition",
            biome: "mars",
            description: "Setup the Command HQ inside the steep, rocky Martian Canyons. Stealth stalkers and heavy battering rams are patrolling the canyon ridges.",
            victoryText: "Martian Canyons fortified! However, high-energy spatial distortion has torn reality open in Sector 6. Dimensional breach confirmed!",
            startGold: 300,
            maxWaves: 6,
            primaryObjective: "Survive 6 Waves in Martian Canyon",
            sideQuests: [
                { id: "sq_5_stealth", text: "Neutralize 6 Stealth Stalkers", type: "kill_enemy", enemyType: "stealth", target: 6, rewardGold: 200 },
                { id: "sq_5_ram", text: "Demolish 3 Heavy Battering Rams", type: "kill_enemy", enemyType: "ram", target: 3, rewardGold: 250 }
            ],
            waves: [
                [{ type: 'scarab', count: 8 }, { type: 'ant', count: 6 }, { type: 'stealth', count: 3 }],
                [{ type: 'ant', count: 8 }, { type: 'wasp', count: 6 }, { type: 'ufo', count: 4 }, { type: 'golem', count: 2 }],
                [{ type: 'wasp', count: 8 }, { type: 'ufo', count: 6 }, { type: 'golem', count: 4 }, { type: 'stealth', count: 5 }, { type: 'ram', count: 2 }],
                [{ type: 'ufo', count: 8 }, { type: 'golem', count: 6 }, { type: 'stealth', count: 6 }, { type: 'ram', count: 4 }, { type: 'carrier', count: 3 }],
                [{ type: 'golem', count: 8 }, { type: 'stealth', count: 8 }, { type: 'ram', count: 5 }, { type: 'carrier', count: 4 }],
                [{ type: 'scarab', count: 12 }, { type: 'ant', count: 10 }, { type: 'wasp', count: 8 }, { type: 'ufo', count: 6 }, { type: 'golem', count: 5 }, { type: 'carrier', count: 4 }]
            ]
        },
        {
            id: 6,
            name: "Sector 6: Liminal Depths",
            biome: "backrooms",
            description: "We slipped through reality into the infinite yellow-wallpaper corridors of the Backrooms. Establish a perimeter and survive the anomalous entities defying standard physics!",
            victoryText: "Incredible! You survived the Backrooms and clipped back into real space. Orbital citadel siege coordinates locked!",
            startGold: 350,
            maxWaves: 6,
            primaryObjective: "Survive 6 Liminal Waves",
            sideQuests: [
                { id: "sq_6_kills", text: "Eliminate 40 Anomalous Entities", type: "total_kills", target: 40, rewardGold: 250 },
                { id: "sq_6_frugal", text: "Spend less than 1,200 Gold", type: "max_spend", target: 1200, rewardGold: 300 }
            ],
            waves: [
                [{ type: 'scarab', count: 12 }, { type: 'ant', count: 6 }],
                [{ type: 'ant', count: 10 }, { type: 'wasp', count: 6 }],
                [{ type: 'wasp', count: 8 }, { type: 'ufo', count: 5 }, { type: 'golem', count: 3 }],
                [{ type: 'golem', count: 5 }, { type: 'stealth', count: 6 }, { type: 'ram', count: 4 }],
                [{ type: 'scarab', count: 15 }, { type: 'ant', count: 12 }, { type: 'wasp', count: 8 }, { type: 'ufo', count: 6 }, { type: 'golem', count: 5 }],
                [{ type: 'scarab', count: 20 }, { type: 'ant', count: 15 }, { type: 'wasp', count: 12 }, { type: 'ufo', count: 8 }, { type: 'golem', count: 6 }, { type: 'carrier', count: 3 }]
            ]
        },
        {
            id: 7,
            name: "Orbital Gateway Siege",
            biome: "volcanic",
            description: "The alien armada is launching an all-out siege against our Orbital Gateway Spire. Heavy Carrier Dreadnoughts and Scout fleets are invading in wave formation.",
            victoryText: "Orbital Gateway Siege successfully repelled! The alien fleet is broken. Only the Overmind Core on Acheron Prime remains!",
            startGold: 400,
            maxWaves: 7,
            primaryObjective: "Survive 7 Orbital Siege Waves",
            sideQuests: [
                { id: "sq_7_carriers", text: "Destroy 4 Carrier Dreadnoughts", type: "kill_enemy", enemyType: "carrier", target: 4, rewardGold: 300 },
                { id: "sq_7_hp", text: "Maintain HQ Integrity ≥ 90%", type: "min_hp", target: 90, rewardGold: 350 }
            ],
            waves: [
                [{ type: 'scarab', count: 10 }, { type: 'ant', count: 8 }, { type: 'ufo', count: 5 }],
                [{ type: 'ant', count: 10 }, { type: 'wasp', count: 8 }, { type: 'golem', count: 4 }],
                [{ type: 'wasp', count: 10 }, { type: 'ufo', count: 8 }, { type: 'carrier', count: 2 }],
                [{ type: 'golem', count: 6 }, { type: 'stealth', count: 6 }, { type: 'carrier', count: 3 }],
                [{ type: 'ant', count: 15 }, { type: 'wasp', count: 10 }, { type: 'ufo', count: 8 }, { type: 'golem', count: 6 }, { type: 'ram', count: 4 }],
                [{ type: 'ufo', count: 10 }, { type: 'golem', count: 8 }, { type: 'carrier', count: 4 }, { type: 'stealth', count: 6 }],
                [{ type: 'scarab', count: 20 }, { type: 'ant', count: 15 }, { type: 'wasp', count: 12 }, { type: 'golem', count: 8 }, { type: 'carrier', count: 5 }]
            ]
        },
        {
            id: 8,
            name: "Acheron Prime Hive Overmind",
            biome: "jungle",
            description: "The ultimate campaign finale! The Hive Overmind has unleashed all biome vanguard units simultaneously in the prime jungle core. Protect humanity's future!",
            victoryText: "ABSOLUTE VICTORY! The Hive Overmind is annihilated, and Acheron Prime is secured forever! You are a Legendary Space Colony Commander!",
            startGold: 500,
            maxWaves: 8,
            primaryObjective: "Defeat 8 Overmind Waves & Secure Planet",
            sideQuests: [
                { id: "sq_8_golems", text: "Vanquish 8 Heavy Golems & Rams", type: "kill_enemy", enemyType: "golem", target: 8, rewardGold: 500 },
                { id: "sq_8_towers", text: "Construct at least 8 Defensive Towers", type: "build_towers", target: 8, rewardGold: 500 }
            ],
            waves: [
                [{ type: 'scarab', count: 12 }, { type: 'ant', count: 8 }, { type: 'wasp', count: 6 }],
                [{ type: 'ant', count: 12 }, { type: 'wasp', count: 8 }, { type: 'ufo', count: 6 }],
                [{ type: 'wasp', count: 10 }, { type: 'ufo', count: 8 }, { type: 'golem', count: 4 }],
                [{ type: 'golem', count: 6 }, { type: 'stealth', count: 6 }, { type: 'ram', count: 4 }],
                [{ type: 'ufo', count: 10 }, { type: 'golem', count: 8 }, { type: 'carrier', count: 4 }],
                [{ type: 'scarab', count: 20 }, { type: 'ant', count: 15 }, { type: 'wasp', count: 12 }, { type: 'golem', count: 8 }],
                [{ type: 'ant', count: 20 }, { type: 'ufo', count: 12 }, { type: 'golem', count: 10 }, { type: 'carrier', count: 5 }],
                [{ type: 'scarab', count: 25 }, { type: 'ant', count: 20 }, { type: 'wasp', count: 15 }, { type: 'ufo', count: 12 }, { type: 'golem', count: 10 }, { type: 'carrier', count: 6 }, { type: 'ram', count: 6 }]
            ]
        },
        {
            id: 9,
            name: "Space Colonization (Open World)",
            biome: "space_colonization",
            description: "Welcome to the open-world colony! Establish your outpost at your own pace. Ambient hostile organisms drift in slowly (1-2 at a time, up to 4 at peak) across the vast rocky world.",
            victoryText: "CONGRATULATIONS COMMANDER! You have successfully established a thriving, peaceful colony on the rocky alien world!",
            startGold: 1000,
            maxWaves: 10,
            primaryObjective: "Establish Open World Colony & Survive 10 Waves",
            sideQuests: [
                { id: "sq_9_towers", text: "Construct at least 6 Defensive Towers / Colony Habs", type: "build_towers", target: 6, rewardGold: 300 },
                { id: "sq_9_kills", text: "Neutralize 15 Drifting Hostiles", type: "total_kills", target: 15, rewardGold: 300 }
            ],
            waves: [
                [{ type: 'scarab', count: 1 }],
                [{ type: 'scarab', count: 1 }, { type: 'ant', count: 1 }],
                [{ type: 'ant', count: 1 }, { type: 'wasp', count: 1 }],
                [{ type: 'scarab', count: 1 }, { type: 'wasp', count: 1 }],
                [{ type: 'ant', count: 2 }, { type: 'ufo', count: 1 }],
                [{ type: 'scarab', count: 2 }, { type: 'golem', count: 1 }],
                [{ type: 'wasp', count: 2 }, { type: 'ufo', count: 1 }],
                [{ type: 'ant', count: 2 }, { type: 'stealth', count: 1 }, { type: 'ram', count: 1 }],
                [{ type: 'scarab', count: 2 }, { type: 'ufo', count: 1 }, { type: 'golem', count: 1 }],
                [{ type: 'ant', count: 2 }, { type: 'wasp', count: 1 }, { type: 'golem', count: 1 }]
            ]
        }
    ];

    window.CampaignManager = {
        isActive: false,
        currentMissionIndex: 0,
        unlockedMissionIndex: 8,
        missions: CAMPAIGN_MISSIONS,

        // Persistent stats
        missionStars: {},
        completedSideQuests: {},

        // Active runtime stats for current mission
        sideQuestTrackers: [],
        enemyKills: {},
        totalKills: 0,
        towersBuiltCount: 0,
        totalGoldEarned: 0,
        totalGoldSpent: 0,

        init: function() {
            // Unlock all levels by default so all levels are accessible
            this.unlockedMissionIndex = this.missions.length - 1;

            const savedUnlocked = localStorage.getItem('od2_campaign_unlocked');
            if (savedUnlocked !== null) {
                this.unlockedMissionIndex = Math.max(this.missions.length - 1, parseInt(savedUnlocked, 10));
            }

            const savedStars = localStorage.getItem('od2_campaign_stars');
            if (savedStars) {
                try { this.missionStars = JSON.parse(savedStars); } catch(e) {}
            }

            const savedSideQuests = localStorage.getItem('od2_campaign_sidequests');
            if (savedSideQuests) {
                try { this.completedSideQuests = JSON.parse(savedSideQuests); } catch(e) {}
            }
        },

        getCurrentLevelMaxWaves: function() {
            return this.missions[this.currentMissionIndex].maxWaves;
        },

        startMission: function(index) {
            this.init();
            this.isActive = true;
            this.currentMissionIndex = index;
            
            const mission = this.missions[index];

            // Reset GameState variables
            gameState.wave = 1;
            gameState.health = 100;
            gameState.gold = mission.startGold;
            gameState.score = 0;
            gameState.isGameOver = false;

            // Reset runtime statistics
            this.enemyKills = {};
            this.totalKills = 0;
            this.towersBuiltCount = 0;
            this.totalGoldEarned = mission.startGold;
            this.totalGoldSpent = 0;

            // Setup active Side Quest trackers
            this.sideQuestTrackers = (mission.sideQuests || []).map(sq => {
                const sqKey = `${mission.id}_${sq.id}`;
                const alreadyDone = !!this.completedSideQuests[sqKey];
                return {
                    id: sq.id,
                    text: sq.text,
                    type: sq.type,
                    enemyType: sq.enemyType,
                    target: sq.target,
                    rewardGold: sq.rewardGold,
                    current: 0,
                    completed: alreadyDone,
                    alreadySaved: alreadyDone
                };
            });

            // Load specified biome
            if (typeof loadBiome === 'function') {
                loadBiome(mission.biome);
            }

            // Update Sector Display Badge in Header HUD
            this.updateSectorBadge();

            // Render Side Quest HUD Panel
            this.renderSideQuestHUD();

            // Clean up main menu if it exists
            const menuContainer = document.getElementById('main-menu-container');
            if (menuContainer) {
                menuContainer.classList.add('opacity-0', 'pointer-events-none');
                setTimeout(() => menuContainer.remove(), 1200);
            }
            const uiContainer = document.getElementById('ui-container');
            if (uiContainer) uiContainer.classList.remove('hidden');
            gameState.inMenu = false;
            if (typeof clearMenuBackground === 'function') clearMenuBackground();
            if (typeof startCameraTransition === 'function') startCameraTransition();

            // Sync Stats HUD readout
            if (typeof updateStatsUI === 'function') {
                updateStatsUI();
            }

            // Remove briefing popup
            const modal = document.getElementById('briefing-modal');
            if (modal) modal.remove();

            // Ensure manual biome selector dropdown is removed/hidden
            const biomeContainer = document.getElementById('biome-container');
            if (biomeContainer) {
                biomeContainer.classList.add('hidden');
            }

            showToast(`MISSION START: ${mission.name.toUpperCase()}`, "green");
        },

        updateSectorBadge: function() {
            const mission = this.missions[this.currentMissionIndex];
            let badge = document.getElementById('campaign-sector-badge');
            if (!badge) {
                const header = document.querySelector('header');
                if (header) {
                    badge = document.createElement('div');
                    badge.id = 'campaign-sector-badge';
                    badge.className = "blur-panel rounded-xl px-4 py-2 flex items-center gap-3 shadow-2xl ml-4 transition-all duration-300 border-emerald-500/40";
                    // Insert before right system panel
                    header.insertBefore(badge, header.children[2] || null);
                }
            }

            if (badge && mission) {
                const biomeIcons = {
                    jungle: 'fa-tree text-emerald-400',
                    venus: 'fa-cloud-showers-water text-lime-400',
                    europa: 'fa-snowflake text-cyan-400',
                    volcanic: 'fa-fire text-red-400',
                    mars: 'fa-mars text-orange-400',
                    backrooms: 'fa-door-open text-yellow-400',
                    space_colonization: 'fa-shuttle-space text-sky-400'
                };
                const iconClass = biomeIcons[mission.biome] || 'fa-map text-emerald-400';

                badge.innerHTML = `
                    <span class="text-xs text-emerald-500 uppercase tracking-widest font-semibold block">
                        <i class="fa-solid ${iconClass} mr-1.5"></i> SECTOR ${mission.id}: ${mission.biome.toUpperCase()}
                    </span>
                    <span class="bg-emerald-950/80 border border-emerald-500/40 rounded px-2.5 py-0.5 text-xs font-bold text-white orbitron">
                        ${mission.name}
                    </span>
                `;
            }
        },

        renderSideQuestHUD: function() {
            let panel = document.getElementById('side-quest-panel');
            if (!panel) {
                const container = document.getElementById('ui-container');
                if (!container) return;
                panel = document.createElement('div');
                panel.id = 'side-quest-panel';
                panel.className = "absolute left-4 top-36 pointer-events-auto blur-panel rounded-xl p-3 max-w-xs shadow-2xl border-emerald-500/30 flex flex-col gap-2 transition-all duration-300";
                container.appendChild(panel);
            }

            const mission = this.missions[this.currentMissionIndex];
            if (!this.isActive || !mission) {
                panel.classList.add('hidden');
                return;
            }

            panel.classList.remove('hidden');

            let itemsHTML = '';
            this.sideQuestTrackers.forEach(sq => {
                const isDone = sq.completed;
                const statusBadge = isDone 
                    ? `<span class="text-emerald-400 font-bold"><i class="fa-solid fa-circle-check mr-1"></i>COMPLETED (+${sq.rewardGold}¢)</span>`
                    : `<span class="text-yellow-400 font-mono">${sq.current}/${sq.target}</span>`;
                
                itemsHTML += `
                    <div class="flex items-center justify-between text-xs p-1.5 rounded bg-black/40 border ${isDone ? 'border-emerald-500/40 bg-emerald-950/30' : 'border-white/10'} transition-all">
                        <div class="flex items-center gap-2">
                            <i class="fa-solid ${isDone ? 'fa-check text-emerald-400' : 'fa-list-check text-slate-400'} text-xs"></i>
                            <span class="${isDone ? 'line-through text-emerald-300/80 font-medium' : 'text-white font-semibold'} text-[11px]">${sq.text}</span>
                        </div>
                        <div class="ml-2 text-[10px] orbitron font-bold">
                            ${statusBadge}
                        </div>
                    </div>
                `;
            });

            panel.innerHTML = `
                <div class="flex items-center justify-between border-b border-emerald-500/20 pb-1">
                    <span class="orbitron text-[10px] font-black text-emerald-400 tracking-widest uppercase"><i class="fa-solid fa-bullseye mr-1 text-yellow-400"></i> SIDE QUESTS</span>
                    <span class="text-[9px] text-white/60 orbitron font-bold">REWARDS ON GOAL</span>
                </div>
                <div class="flex flex-col gap-1.5 mt-0.5">
                    ${itemsHTML}
                </div>
            `;
        },

        onEnemyKilled: function(enemyType) {
            if (!this.isActive) return;

            this.totalKills += 1;
            this.enemyKills[enemyType] = (this.enemyKills[enemyType] || 0) + 1;

            let updated = false;

            this.sideQuestTrackers.forEach(sq => {
                if (sq.completed) return;

                if (sq.type === 'kill_enemy' && sq.enemyType === enemyType) {
                    sq.current = Math.min(sq.target, sq.current + 1);
                    updated = true;
                } else if (sq.type === 'total_kills') {
                    sq.current = Math.min(sq.target, this.totalKills);
                    updated = true;
                }

                if (sq.current >= sq.target && !sq.completed) {
                    sq.completed = true;
                    this.rewardSideQuest(sq);
                }
            });

            if (updated) {
                this.renderSideQuestHUD();
            }
        },

        onTowerBuilt: function(tower) {
            if (!this.isActive) return;

            this.towersBuiltCount += 1;
            let updated = false;

            this.sideQuestTrackers.forEach(sq => {
                if (sq.completed) return;

                if (sq.type === 'build_towers') {
                    sq.current = Math.min(sq.target, this.towersBuiltCount);
                    updated = true;
                    if (sq.current >= sq.target) {
                        sq.completed = true;
                        this.rewardSideQuest(sq);
                    }
                }
            });

            if (updated) {
                this.renderSideQuestHUD();
            }
        },

        onGoldEarned: function(amount) {
            if (!this.isActive) return;

            this.totalGoldEarned += amount;
            let updated = false;

            this.sideQuestTrackers.forEach(sq => {
                if (sq.completed) return;

                if (sq.type === 'total_gold') {
                    sq.current = Math.min(sq.target, this.totalGoldEarned);
                    updated = true;
                    if (sq.current >= sq.target) {
                        sq.completed = true;
                        this.rewardSideQuest(sq);
                    }
                }
            });

            if (updated) {
                this.renderSideQuestHUD();
            }
        },

        onGoldSpent: function(amount) {
            if (!this.isActive) return;
            this.totalGoldSpent += amount;
        },

        rewardSideQuest: function(sq) {
            const sqKey = `${this.missions[this.currentMissionIndex].id}_${sq.id}`;
            this.completedSideQuests[sqKey] = true;
            localStorage.setItem('od2_campaign_sidequests', JSON.stringify(this.completedSideQuests));

            // Award in-game bonus credits
            gameState.gold += sq.rewardGold;
            if (typeof updateStatsUI === 'function') updateStatsUI();

            if (typeof showToast === 'function') {
                showToast(`SIDE QUEST CLEAR: ${sq.text.toUpperCase()} (+${sq.rewardGold}¢)`, "gold");
            }
        },

        completeMission: function() {
            const mission = this.missions[this.currentMissionIndex];

            // Evaluate end-of-mission side quests (min_hp, max_spend)
            this.sideQuestTrackers.forEach(sq => {
                if (sq.completed) return;

                if (sq.type === 'min_hp') {
                    sq.current = gameState.health;
                    if (gameState.health >= sq.target) {
                        sq.completed = true;
                        this.rewardSideQuest(sq);
                    }
                } else if (sq.type === 'max_spend') {
                    sq.current = this.totalGoldSpent;
                    if (this.totalGoldSpent <= sq.target) {
                        sq.completed = true;
                        this.rewardSideQuest(sq);
                    }
                }
            });

            // Calculate stars (1 Star for Mission clear, +1 Star per completed side quest)
            let starsEarned = 1;
            this.sideQuestTrackers.forEach(sq => {
                if (sq.completed) starsEarned += 1;
            });

            // Save mission stars high score
            const currentStars = this.missionStars[mission.id] || 0;
            if (starsEarned > currentStars) {
                this.missionStars[mission.id] = starsEarned;
                localStorage.setItem('od2_campaign_stars', JSON.stringify(this.missionStars));
            }

            // Unlock next mission in linear progression
            if (this.currentMissionIndex === this.unlockedMissionIndex && this.unlockedMissionIndex < this.missions.length - 1) {
                this.unlockedMissionIndex += 1;
                localStorage.setItem('od2_campaign_unlocked', this.unlockedMissionIndex);
            }

            // Build stars HTML display
            let starsHTML = '';
            for (let i = 1; i <= 3; i++) {
                if (i <= starsEarned) {
                    starsHTML += `<i class="fa-solid fa-star text-3xl text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)] animate-bounce"></i>`;
                } else {
                    starsHTML += `<i class="fa-regular fa-star text-3xl text-zinc-600"></i>`;
                }
            }

            // Build side quest completion summary
            let sqSummaryHTML = '';
            this.sideQuestTrackers.forEach(sq => {
                sqSummaryHTML += `
                    <div class="flex justify-between items-center text-xs py-1 border-b border-emerald-500/20">
                        <span class="text-white font-medium">${sq.text}</span>
                        <span class="${sq.completed ? 'text-emerald-400 font-bold' : 'text-zinc-500'} font-mono">
                            ${sq.completed ? `✓ COMPLETED (+${sq.rewardGold}¢)` : 'FAILED'}
                        </span>
                    </div>
                `;
            });

            const overlay = document.createElement('div');
            overlay.className = "absolute inset-0 z-50 flex flex-col justify-center items-center bg-black/90 text-emerald-400 pointer-events-auto p-4";
            
            const isLastMission = this.currentMissionIndex === this.missions.length - 1;
            const actionButtonHTML = isLastMission 
                ? `<button onclick="location.reload()" class="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black orbitron text-base rounded-xl transition-all shadow-lg active:scale-95">REPLAY CAMPAIGN</button>`
                : `<button id="next-mission-btn" class="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black orbitron text-base rounded-xl transition-all shadow-lg active:scale-95">NEXT MISSION SECTOR</button>`;

            overlay.innerHTML = `
                <div class="orbitron text-4xl md:text-5xl font-black tracking-widest text-emerald-400 glow-text-green mb-1 text-center animate-pulse">MISSION ACCOMPLISHED</div>
                <div class="text-lg md:text-xl text-yellow-300 mb-4 font-semibold uppercase tracking-wider text-center">${mission.name}</div>
                
                <div class="flex gap-4 mb-6">
                    ${starsHTML}
                </div>

                <div class="blur-panel rounded-xl p-6 text-center max-w-lg w-full space-y-4">
                    <span class="text-xs uppercase tracking-widest text-emerald-500 font-bold block">Transmission Log</span>
                    <p class="text-xs md:text-sm text-white/90 leading-relaxed font-medium">${mission.victoryText}</p>
                    
                    <div class="bg-black/40 rounded-lg p-3 border border-emerald-500/20 text-left space-y-1">
                        <span class="text-[10px] text-yellow-400 font-bold orbitron uppercase block mb-1">Side Quest Performance</span>
                        ${sqSummaryHTML}
                    </div>

                    <div class="h-[1px] bg-emerald-500/20 my-3"></div>
                    ${actionButtonHTML}
                    <button id="campaign-menu-btn" class="w-full py-2.5 bg-transparent hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold orbitron text-xs rounded-xl transition-all active:scale-95 mt-2">CAMPAIGN ROADMAP</button>
                </div>
            `;
            document.body.appendChild(overlay);

            if (!isLastMission) {
                document.getElementById('next-mission-btn').addEventListener('click', () => {
                    overlay.remove();
                    window.CampaignManager.showBriefing(this.currentMissionIndex + 1);
                });
            }
            document.getElementById('campaign-menu-btn').addEventListener('click', () => {
                overlay.remove();
                window.CampaignManager.showCampaignSelector();
            });
        },

        showBriefing: function(index) {
            const mission = this.missions[index];

            let sqListHTML = '';
            (mission.sideQuests || []).forEach(sq => {
                sqListHTML += `
                    <div class="flex justify-between items-center bg-black/40 p-2 rounded border border-emerald-500/20 text-xs">
                        <span class="text-white font-medium"><i class="fa-solid fa-star text-yellow-400 text-[10px] mr-1.5"></i>${sq.text}</span>
                        <span class="text-yellow-400 font-bold orbitron">+${sq.rewardGold}¢</span>
                    </div>
                `;
            });

            const modal = document.createElement('div');
            modal.id = 'briefing-modal';
            modal.className = "absolute inset-0 z-50 flex flex-col justify-center items-center bg-black/90 pointer-events-auto p-4";
            
            modal.innerHTML = `
                <div class="orbitron text-xs font-black tracking-widest text-emerald-500 uppercase mb-1">Space Colony Odyssey</div>
                <div class="orbitron text-2xl md:text-3xl font-black tracking-wider text-white glow-text-green mb-5 uppercase text-center">Mission Briefing: Level ${mission.id}</div>
                
                <div class="blur-panel rounded-xl p-6 w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto">
                    <div class="space-y-1">
                        <span class="text-[10px] uppercase tracking-widest text-emerald-500 font-bold block">Mission Sector</span>
                        <span class="text-xl font-bold text-yellow-300 block">${mission.name}</span>
                    </div>
                    
                    <div class="space-y-1">
                        <span class="text-[10px] uppercase tracking-widest text-emerald-500 font-bold block">Environment Biome</span>
                        <span class="text-xs font-bold text-white capitalize block"><i class="fa-solid fa-map-location-dot mr-1 text-emerald-400"></i> ${mission.biome.toUpperCase()} Sector</span>
                    </div>
 
                    <div class="space-y-1">
                        <span class="text-[10px] uppercase tracking-widest text-emerald-500 font-bold block">Primary Objective</span>
                        <p class="text-xs md:text-sm text-white/90 leading-relaxed font-medium">${mission.description}</p>
                    </div>

                    <div class="space-y-1.5">
                        <span class="text-[10px] uppercase tracking-widest text-yellow-400 font-bold block">Optional Side Quests</span>
                        <div class="space-y-1">
                            ${sqListHTML}
                        </div>
                    </div>

                    <div class="flex justify-around items-center border-t border-b border-emerald-500/20 py-2.5 text-white">
                        <div class="text-center">
                            <span class="text-[10px] text-emerald-500 font-bold uppercase block">Starting Funds</span>
                            <span class="text-lg font-black text-yellow-400 orbitron">${mission.startGold}¢</span>
                        </div>
                        <div class="h-6 w-[1px] bg-emerald-500/20"></div>
                        <div class="text-center">
                            <span class="text-[10px] text-emerald-500 font-bold uppercase block">Alien Waves</span>
                            <span class="text-lg font-black text-emerald-400 orbitron">${mission.maxWaves}</span>
                        </div>
                    </div>

                    <div class="flex gap-3 pt-1">
                        <button id="briefing-cancel" class="flex-1 py-3 bg-transparent hover:bg-red-500/20 text-red-400 border border-red-500/30 font-bold orbitron text-xs rounded-xl transition-all active:scale-95">CANCEL</button>
                        <button id="briefing-start" class="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black orbitron text-xs rounded-xl transition-all shadow-lg active:scale-95">INITIALIZE OUTPOST</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            document.getElementById('briefing-cancel').addEventListener('click', () => {
                modal.remove();
            });
            document.getElementById('briefing-start').addEventListener('click', () => {
                window.CampaignManager.startMission(index);
            });
        },

        showCampaignSelector: function() {
            this.init();

            // Remove existing modal if open
            const oldModal = document.getElementById('campaign-selector-modal');
            if (oldModal) oldModal.remove();

            const modal = document.createElement('div');
            modal.id = 'campaign-selector-modal';
            modal.className = "absolute inset-0 z-50 flex flex-col justify-center items-center bg-black/95 pointer-events-auto p-4";

            let nodesHTML = '';
            this.missions.forEach((m, idx) => {
                const isUnlocked = idx <= this.unlockedMissionIndex;
                const isCompleted = idx < this.unlockedMissionIndex;
                const stars = this.missionStars[m.id] || 0;

                let starsBadgeHTML = '';
                for (let s = 1; s <= 3; s++) {
                    starsBadgeHTML += s <= stars 
                        ? `<i class="fa-solid fa-star text-xs text-yellow-400"></i>`
                        : `<i class="fa-regular fa-star text-xs text-zinc-600"></i>`;
                }

                const biomeIcons = {
                    jungle: 'fa-tree text-emerald-400',
                    venus: 'fa-cloud-showers-water text-lime-400',
                    europa: 'fa-snowflake text-cyan-400',
                    volcanic: 'fa-fire text-red-400',
                    mars: 'fa-mars text-orange-400',
                    backrooms: 'fa-door-open text-yellow-400',
                    space_colonization: 'fa-shuttle-space text-sky-400'
                };
                const icon = biomeIcons[m.biome] || 'fa-map text-emerald-400';

                let statusHTML = '';
                if (isCompleted) {
                    statusHTML = `<span class="px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-500/40 text-[10px] font-bold text-emerald-400 orbitron flex items-center gap-1"><i class="fa-solid fa-circle-check"></i> CLEARED</span>`;
                } else if (isUnlocked) {
                    statusHTML = `<button class="start-mission-btn px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black orbitron text-xs rounded-lg transition-all active:scale-95 shadow-md">LAUNCH</button>`;
                } else {
                    statusHTML = `<span class="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-700 text-[10px] font-bold text-zinc-500 orbitron flex items-center gap-1"><i class="fa-solid fa-lock"></i> LOCKED</span>`;
                }

                const cardClass = isUnlocked
                    ? "bg-slate-900/80 hover:bg-slate-800/90 border-emerald-500/40 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : "bg-zinc-950/40 border-zinc-800 opacity-50 cursor-not-allowed";

                nodesHTML += `
                    <div data-index="${idx}" class="mission-node-card relative border rounded-xl p-4 flex justify-between items-center transition-all ${cardClass}">
                        <div class="flex items-center gap-3.5">
                            <div class="w-10 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-lg">
                                <i class="fa-solid ${icon}"></i>
                            </div>
                            <div class="flex flex-col gap-0.5">
                                <div class="flex items-center gap-2">
                                    <span class="orbitron text-[10px] tracking-widest uppercase font-black text-emerald-400">LEVEL ${m.id}</span>
                                    <div class="flex gap-0.5">${starsBadgeHTML}</div>
                                </div>
                                <span class="text-sm font-bold text-white">${m.name}</span>
                                <span class="text-[10px] text-slate-400 line-clamp-1">${m.primaryObjective}</span>
                            </div>
                        </div>
                        <div class="flex items-center gap-3">
                            ${statusHTML}
                        </div>
                    </div>
                `;

                // Add linear conduit line between nodes
                if (idx < this.missions.length - 1) {
                    const lineActive = idx < this.unlockedMissionIndex;
                    nodesHTML += `
                        <div class="flex justify-center my-1">
                            <div class="w-0.5 h-4 ${lineActive ? 'bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-zinc-800'} transition-all"></div>
                        </div>
                    `;
                }
            });

            modal.innerHTML = `
                <div class="orbitron text-xs font-black tracking-widest text-emerald-500 uppercase mb-1">Space Colony Odyssey</div>
                <div class="orbitron text-3xl font-black tracking-wider text-white glow-text-green mb-4 uppercase text-center">Campaign Map Roadmap</div>
                
                <div class="blur-panel rounded-xl p-5 w-full max-w-lg space-y-4 max-h-[80vh] overflow-y-auto">
                    <div class="flex justify-between items-center border-b border-emerald-500/20 pb-3 text-xs">
                        <span class="text-white font-bold orbitron">LINEAR SECTOR PROGRESSION</span>
                        <span class="text-yellow-400 font-bold orbitron"><i class="fa-solid fa-star mr-1"></i>${this.getTotalStars()} / ${this.missions.length * 3} STARS</span>
                    </div>

                    <div class="flex flex-col">
                        ${nodesHTML}
                    </div>

                    <div class="h-[1px] bg-emerald-500/20 my-3"></div>
                    <button id="selector-close" class="w-full py-2.5 bg-transparent hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold orbitron text-xs rounded-xl transition-all active:scale-95">CLOSE ROADMAP</button>
                </div>
            `;
            document.body.appendChild(modal);

            document.getElementById('selector-close').addEventListener('click', () => {
                modal.remove();
            });

            const cards = modal.querySelectorAll('.mission-node-card');
            cards.forEach(card => {
                const idx = parseInt(card.getAttribute('data-index'), 10);
                const isUnlocked = idx <= this.unlockedMissionIndex;
                if (!isUnlocked) return;

                card.addEventListener('click', () => {
                    modal.remove();
                    window.CampaignManager.showBriefing(idx);
                });
            });
        },

        getTotalStars: function() {
            let total = 0;
            Object.values(this.missionStars).forEach(s => total += (s || 0));
            return total;
        }
    };
})();
