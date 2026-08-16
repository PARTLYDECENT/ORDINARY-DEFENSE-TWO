(function() {
    window.faunaObjects = [];

    window.spawnBiomeFauna = function(scene, biomeName, grid_size, cell_size) {
        window.clearFauna(scene);
        console.log(`[Fauna System] All fauna culled for performance optimization.`);
    };

    window.clearFauna = function(scene) {
        if (window.faunaObjects) {
            window.faunaObjects.forEach(obj => {
                if (scene) scene.remove(obj);
                if (obj.traverse) {
                    obj.traverse(child => {
                        if (child.geometry) child.geometry.dispose();
                        if (child.material) {
                            if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                            else child.material.dispose();
                        }
                    });
                }
            });
            window.faunaObjects.length = 0;
        }
    };

    window.updateFauna = function(dt) {};
})();
