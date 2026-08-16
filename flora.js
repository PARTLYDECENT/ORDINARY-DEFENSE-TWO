(function() {
    window.floraInstancedMeshes = [];
    window.floraObjects = []; // Keep for backward compatibility

    window.spawnBiomeFlora = function(scene, biomeName, grid_size, cell_size) {
        window.clearFlora(scene);
        console.log(`[Flora System] Culled all trees and vegetation for biome: ${biomeName}`);
    };

    window.clearFlora = function(scene) {
        if (window.floraInstancedMeshes) {
            window.floraInstancedMeshes.forEach(obj => {
                if (scene) scene.remove(obj);
                if (obj.geometry) obj.geometry.dispose();
                if (obj.material) {
                    if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                    else obj.material.dispose();
                }
            });
            window.floraInstancedMeshes.length = 0;
        }
    };

    window.updateFlora = function(dt) {};
})();
