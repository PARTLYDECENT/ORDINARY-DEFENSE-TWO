/**
 * dev.js - Developer Suite & Cheat System for Ordinary Defense 2
 * Allows level unlocking and instant developer debugging controls.
 */

(function() {
    'use strict';

    console.log("%c[DEV.JS LOADED] Developer tools active. Type 'unlock' to unlock all campaign levels.", "color: #22c55e; font-weight: bold; font-size: 14px;");

    let keyBuffer = '';
    const CHEAT_UNLOCK = 'unlock';
    const CHEAT_LOCK = 'lock';
    const CHEAT_GOLD = 'gold';

    /**
     * Unlocks all campaign missions in CampaignManager and updates localStorage
     */
    function unlockAllCampaignLevels() {
        if (!window.CampaignManager || !window.CampaignManager.missions) {
            console.warn('[DEV] CampaignManager not ready yet.');
            return false;
        }

        const totalMissions = window.CampaignManager.missions.length;
        window.CampaignManager.unlockedMissionIndex = totalMissions - 1;
        localStorage.setItem('od2_campaign_unlocked', window.CampaignManager.unlockedMissionIndex);

        // If campaign map modal is currently active on screen, refresh it immediately
        const modal = document.getElementById('campaign-selector-modal');
        if (modal) {
            window.CampaignManager.showCampaignSelector();
        }

        // Show developer notification UI
        showDevToast('🔓 DEV CHEAT: ALL CAMPAIGN LEVELS UNLOCKED!');
        console.log(`%c[DEV] Successfully unlocked all ${totalMissions} campaign missions!`, "color: #06b6d4; font-weight: bold;");
        return true;
    }

    /**
     * Resets campaign mission progress to Level 1
     */
    function lockCampaignLevels() {
        if (!window.CampaignManager) return false;
        window.CampaignManager.unlockedMissionIndex = 0;
        localStorage.setItem('od2_campaign_unlocked', 0);
        const modal = document.getElementById('campaign-selector-modal');
        if (modal) {
            window.CampaignManager.showCampaignSelector();
        }
        showDevToast('🔒 DEV CHEAT: Campaign progress reset to Level 1');
        console.log("[DEV] Campaign progress reset to Level 1.");
        return true;
    }

    /**
     * Grants gold/credits to the active game state
     */
    function addDevGold(amount = 10000) {
        if (typeof gameState !== 'undefined') {
            gameState.gold = (gameState.gold || 0) + amount;
            if (typeof updateStatsUI === 'function') updateStatsUI();
            showDevToast(`💰 DEV CHEAT: +${amount} Biolum Credits added!`);
            console.log(`[DEV] Added ${amount} gold. Current gold: ${gameState.gold}`);
        }
    }

    /**
     * Displays a slick HUD toast alert for dev commands
     */
    function showDevToast(message, isWarning = false) {
        if (typeof showToast === 'function') {
            showToast(message, isWarning ? 'red' : 'gold');
        }

        // Fallback custom alert banner if toast system isn't mounted
        let container = document.getElementById('dev-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'dev-toast-container';
            container.style.cssText = 'position:fixed; top:20px; right:20px; z-index:9999; display:flex; flex-direction:column; gap:8px; pointer-events:none; font-family: "Orbitron", sans-serif;';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.style.cssText = `
            background: rgba(6, 182, 212, 0.95);
            color: #030a05;
            border: 2px solid #22d3ee;
            padding: 10px 18px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 900;
            letter-spacing: 1px;
            box-shadow: 0 0 20px rgba(6, 182, 212, 0.6);
            transform: translateX(100%);
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            text-transform: uppercase;
        `;
        toast.innerText = message;
        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(0)';
        });

        setTimeout(() => {
            toast.style.transform = 'translateX(120%)';
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    /**
     * Global keydown listener to catch secret typed phrases like "unlock"
     */
    window.addEventListener('keydown', function(e) {
        // Ignore keydown when user is typing inside an input or textarea
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
            return;
        }

        // Only capture printable single key characters
        if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
            keyBuffer += e.key.toLowerCase();

            // Keep buffer reasonable size
            if (keyBuffer.length > 20) {
                keyBuffer = keyBuffer.slice(-20);
            }

            // Check for secret unlock cheat sequence
            if (keyBuffer.endsWith(CHEAT_UNLOCK)) {
                unlockAllCampaignLevels();
                keyBuffer = '';
            } else if (keyBuffer.endsWith(CHEAT_LOCK)) {
                lockCampaignLevels();
                keyBuffer = '';
            } else if (keyBuffer.endsWith(CHEAT_GOLD)) {
                addDevGold(5000);
                keyBuffer = '';
            }
        }
    });

    /**
     * Expose DevTools global API for developer console manipulation
     */
    window.DevTools = {
        unlockCampaign: unlockAllCampaignLevels,
        unlockAll: unlockAllCampaignLevels,
        lockCampaign: lockCampaignLevels,
        addGold: addDevGold,
        showToast: showDevToast,
        help: function() {
            console.log("%c--- ORDINARY DEFENSE 2 DEV COMMANDS ---", "color: #eab308; font-weight: bold;");
            console.log("1. Type 'unlock' on keyboard anywhere in menu / campaign to unlock all campaign levels.");
            console.log("2. DevTools.unlockAll() - Unlock all levels via console");
            console.log("3. DevTools.lockCampaign() - Reset campaign level lock state");
            console.log("4. DevTools.addGold(amount) - Add Biolum Credits");
        }
    };

    window.Dev = window.DevTools;

})();
