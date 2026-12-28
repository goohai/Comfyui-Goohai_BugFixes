import { app } from "/scripts/app.js";

const PATCH_FLAG = "_goohaiLegacyLinkLabelsInstalled";

app.registerExtension({
    name: "Comfy.GoohaiLegacyLinkLabelHotfix",
    setup() {
        const canvas = app.canvas;
        const pinia = document.getElementById("vue-app")?.__vue_app__?.config.globalProperties.$pinia;
        const names = pinia?._s.get("outputName");
        if (!canvas || !names || typeof canvas.drawConnections !== "function" || canvas[PATCH_FLAG]) return;

        const hasNode = names.hasNode;
        const drawConnections = canvas.drawConnections;
        let drawingLinks = false;

        // Standalone output names are separate from hidden-link labels. Skip
        // only their render query; keep both stores intact for save and undo.
        names.hasNode = function (...args) {
            return drawingLinks ? false : hasNode.apply(this, args);
        };
        canvas.drawConnections = function (...args) {
            const previous = drawingLinks;
            drawingLinks = true;
            try {
                return drawConnections.apply(this, args);
            } finally {
                drawingLinks = previous;
            }
        };
        canvas[PATCH_FLAG] = true;
        canvas.setDirty(true, true);
    },
});
