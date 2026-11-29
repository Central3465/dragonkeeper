// localStorage persistence: reading, building and writing the save file
export const saveMethods = {
    readSaveData() {
        try {
            const saved = localStorage.getItem(this.saveKey)
            return saved ? JSON.parse(saved) : null
        } catch (error) {
            console.error("could not load:", error)
            return null
        }
    },

    buildSaveData() {
        return {
            version: 3,
            savedAt: Date.now(),
            player: { x: this.player.x, y: this.player.y },
            inventory: this.inventory,
            farmPlots: this.farmPlots.map(plot => ({
                x: plot.x,
                y: plot.y,
                state: plot.getData("state"),
                wateredAt: plot.getData("wateredAt") ?? null
            })),
            dragonStats: this.dragonStats ?? null,
            cycleStart: this.cycleStart,
            quest: this.quest
        }
    },

    // returns true if the save was written to localStorage
    writeSave() {
        try {
            localStorage.setItem(this.saveKey, JSON.stringify(this.buildSaveData()))
            return true
        } catch (error) {
            console.error("Could not save game:", error)
            return false
        }
    },

    // manual save (F5) - gives the player feedback
    saveGame() {
        this.showMessage(this.writeSave() ? "Game saved successfully." : "Unable to save your game, there was an error")
    },

    // silent save, used after actions, on a timer and when leaving the scene
    autoSave() {
        this.writeSave()
    }
}
