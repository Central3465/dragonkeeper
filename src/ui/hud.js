export const hudMethods = {
    buildHud() {
        this.add.text(20,20,'Dragon Keeper', { fontSize: '24px', color: "#ffffff", fontStyle: "bold"}).setScrollFactor(0).setDepth(2000)

        this.add.text(20, 490, 'WASD / Arrow Keys to move | E to interact', { fontSize: "14px", color: "#ffffff"}).setScrollFactor(0).setDepth(2000)

        this.inventoryText = this.add.text(20, 55, '', { fontSize: '16px', color: '#ffffff', backgroundColor: '#222222', padding: 10}).setScrollFactor(0).setDepth(2000)

        this.dragonStatusText = this.add.text(20,90,"", { fontSize: "15px", color: "#ffffff", backgroundColor: "#263b29", padding: 10, lineSpacing: 5}).setScrollFactor(0).setDepth(2000)
        this.dragonStatusText.setVisible(false)

        // quest tracker in the top-right corner, right-aligned so it never runs off the screen
        this.questText = this.add.text(this.cameras.main.width - 20, 20, "", { fontSize: "15px", color: "#ffffff", backgroundColor: "#263b29", padding: 10, lineSpacing: 5}).setOrigin(1, 0).setScrollFactor(0).setDepth(2000)

        this.prompt = this.add.text(480, 400, 'Press E to interact', { fontSize: "16px", color: "#ffffff", backgroundColor: '#222222', padding: { x:8, y:5}})
        this.prompt.setOrigin(0.5).setScrollFactor(0)
        this.prompt.setDepth(2000)
        this.prompt.setVisible(false)

        this.nearbyObject = null
    },

    showMessage(message) {
        if (this.message) this.message.destroy()
        if (this.messageTimer) this.messageTimer.remove()

        this.message = this.add.text(480, 450, message, { fontSize: '18px', color: "#ffffff", backgroundColor: '#222222', padding: 12})

        this.message.setOrigin(0.5).setScrollFactor(0).setDepth(3000)

        this.messageTimer = this.time.delayedCall(2500, () => {
            if (this.message) {
                this.message.destroy()
                this.message = null
            }
            this.messageTimer = null
        })
    },

    refreshInventory() {
        this.inventoryText.setText(`Seeds: ${this.inventory.seeds}  ` + `Dragon Fruit: ${this.inventory.dragonFruit}  ` + `Coins: ${this.inventory.coins} ` + `Durian: ${this.inventory.durian}`)
    }
}
