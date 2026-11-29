export const dayCycleMethods = {
    buildSkyOverlay() {
        this.skyOverlay = this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x0b1a33, 0).setOrigin(0).setScrollFactor(0).setDepth(1500)
    },

    updateDayCycle() {
        const elapsed = (Date.now() - this.cycleStart) % this.dayLength
        const phase = elapsed / this.dayLength

        const night = phase >= 0.5
        const nightStrength = night ? Math.sin((phase - 0.5) * Math.PI * 2) * 0.45 : 0

        this.skyOverlay.fillAlpha = Math.max(0, nightStrength)

        if (night !== this.isNight) {
            this.isNight = night
            this.onNightChanged(night)
        }
    },

    onNightChanged(isNight) {
        if (!this.dragonStats) return
        if (isNight) {
            this.showMessage("Night time! Your dragon sleeps")
        } else {
            this.showMessage("Morning rises! Your dragon wakes")
        }
    }
}
