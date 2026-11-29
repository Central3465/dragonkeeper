import Phaser from "phaser"

export const foragingMethods = {
    buildForaging() {
        const graphics = this.make.graphics()

        graphics.fillStyle(0x245c35)
        graphics.fillEllipse(12, 20, 12, 22)
        graphics.fillStyle(0x75c96b)
        graphics.fillEllipse(8, 12, 9, 17)
        graphics.fillEllipse(17, 12, 9, 17)
        graphics.fillStyle(0xc5f5a3)
        graphics.fillCircle(12, 8, 3)

        graphics.generateTexture("durian", 24, 28) // yes the smelly fruit
        graphics.destroy()

        this.durianPlants = []

        const random = new Phaser.Math.RandomDataGenerator(["durian"])

        for (let i = 0; i < 35; i++) {
            let x, y
            let attempts = 0

            do {
                x = random.between(80, 2920)
                y = random.between(80, 1920)
            } while (
                attempts < 100 && (
                    (x > 950 && x < 1230) || (x > 1200 && x < 1480 && y > 760 && y < 1060) ||
                    this.obstacles.getChildren().some(obstacle => Phaser.Math.Distance.Between(x, y, obstacle.x, obstacle.y) < 55)
                )
            )

            const herb = this.add.image(x, y, "durian")
            herb.setDepth(y)
            herb.setData("type", "durian")
            herb.setData("name", "durian")
            this.durianPlants.push(herb)
        }
    },

    collectDurian(herb) {
        if (!herb?.active) return

        herb.destroy()
        this.inventory.durian++

        this.showMessage("Durian collected! +1")
        this.refreshInventory()
        this.updateQuestProgres("durian")
        this.autoSave()
    },

    healDragon() {
        if (!this.dragon || !this.dragonStats) return

        if (this.inventory.durian <= 0) {
            this.showMessage("You need durian to heal your dragon!")
            return
        }

        if (this.dragonStats.health >= 100) {
            this.showMessage("Your dragon is already at full health, it's not an octopus!")
            return
        }

        this.inventory.durian--
        this.dragonStats.health = Math.min(100, this.dragonStats.health + 20)

        this.showMessage("Your dragon feels better! +20 health")
        this.refreshDragonStatus()
        this.refreshInventory()
        this.autoSave()
    }
}