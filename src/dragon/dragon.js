import Phaser from "phaser"

// the stats every dragon starts with. saved stats are layered on top, so older saves get any field they are missing
export function createDragonStats(saved = {}) {
    return {
        hinger: 100,
        happiness: 100,
        health: 100,
        growth: 0,
        stage: "Baby",
        hatched: true,
        lastPetted: 0,
        ...saved
    }
}

export const dragonMethods = {
    buildDragonEgg() {
        if (this.dragonHatched) {
            this.dragonEgg = null
            return
        }

        this.dragonEgg = this.add.image(1145, 1000, "dragonEgg")
        this.dragonEgg.setDepth(1001)
        this.dragonEgg.setData("type", "dragonEgg")
        this.dragonEgg.setData("name", "Ancient Dragon Egg")
    },

    hatchDragon(egg) {
        if (this.dragonHatched) return

        const x = egg.x
        const y = egg.y

        egg.destroy()
        this.dragonEgg = null

        this.dragonStats = createDragonStats()

        this.spawnDragon(x + 35, y)

        this.showMessage("Your dragon has hatched! Take good care of it otherwise it will die (i hope it does)")

        this.autoSave()
    },

    // creates the dragon sprite, its status text and the hunger timer (used when hatching and when loading a save)
    spawnDragon(x, y) {
        this.dragonHatched = true

        this.dragon = this.add.image(x, y, 'babyDragon')
        this.dragon.setDepth(y + 1)
        this.dragon.setData('type', 'dragon')
        this.dragon.setScale(this.dragonStats.stage === "Young" ? 1.7 : 1.2)

        this.dragonStats.hatched = true

        this.hasWarnedLowHealth = false

        this.dragonStatusText.setVisible(true)
        this.refreshDragonStatus()

        this.dragonNeedsTimer = this.time.addEvent({ delay: 2000, loop: true, callback: () => this.tickDragonNeeds() })

        // place the ball near the dragon so it doesn't appear in the corner of the world
        this.ball.setPosition(x, y + 25).setVisible(true)
    },

    // runs every 2 seconds: hunger, happiness and health change over time
    tickDragonNeeds() {
        const hungry = this.dragonStats.hinger <= 25
        const unhappy = this.dragonStats.happiness <= 25

        if (this.isNight) {
            this.dragonStats.hinger = Math.max(0, this.dragonStats.hinger - 2)
            this.dragonStats.happiness = Math.min(100, this.dragonStats.happiness + 3)
        } else {
            this.dragonStats.hinger = Math.max(0, this.dragonStats.hinger - 5)
            this.dragonStats.happiness = Math.max(0, this.dragonStats.happiness - (hungry ? 5 : 2))
        }

        if (hungry || unhappy) {
            this.dragonStats.health = Math.max(0, this.dragonStats.health - 3)
        } else if (this.dragonStats.hinger > 60 && this.dragonStats.happiness > 60) {
            this.dragonStats.health = Math.min(100, this.dragonStats.health + 1)
        }

        if (this.dragonStats.health <= 30 && !this.hasWarnedLowHealth) {
            this.hasWarnedLowHealth = true
            this.showMessage("Your dragon looks weak! Feed it and cheer it up!!")
        }
        if (this.dragonStats.health > 30) this.hasWarnedLowHealth = false

        this.refreshDragonStatus()
    },

    feedDragon() {
        if (!this.dragon || !this.dragonStats) return

        if (this.inventory.dragonFruit <= 0) {
            this.showMessage("You need more dragon fruit to feed your dragon, it can't eat nothing!")
            return
        }

        if (this.dragonStats.hinger >= 100) { // yes i am aware it says hinger
            this.showMessage("You want your dragon to become fat? NO, disgusting behaviour!")
            return
        }

        this.inventory.dragonFruit--

        this.dragonStats.hinger = Math.min(100, this.dragonStats.hinger + 35)

        this.dragonStats.happiness = Math.min(100, this.dragonStats.happiness + 15)

        this.dragonStats.health = Math.min(100, this.dragonStats.health + 5)

        this.dragonStats.growth = Math.min(3, this.dragonStats.growth + 1)

        this.refreshInventory()
        this.refreshDragonStatus()

        this.showMessage("Your dragon enjoyed the dragon fruit, don't overfeed it!")

        if (this.dragonStats.growth >= 3 && this.dragonStats.stage === "Baby") {
            this.dragonStats.stage = 'Young'

            this.dragon.setScale(1.7)

            this.showMessage("Wow! Your dragon has grown into a big boy!")

            this.refreshDragonStatus()
        }

        this.autoSave()
    },

    petDragon() {
        if (!this.dragon || !this.dragonStats) return

        if (!this.canPetDragon()) {
            this.showMessage("Your dragon isn't in the mood to be petted right now, why not feed it some fruit?")
            return
        }

        this.dragonStats.happiness = Math.min(100, this.dragonStats.happiness + 10)

        this.dragonStats.health = Math.min(100, this.dragonStats.health + 3)

        this.dragonStats.lastPetted = Date.now()

        this.tweens.add({
            targets: this.dragon,
            scaleY: this.dragon.scaleY * 1.15,
            duration: 120,
            yoyo: true,
            ease: `Quad.easeOut`
        })

        this.showMessage("You pet your dragon!")
        this.refreshDragonStatus()
        this.autoSave()
    },

    canPetDragon() {
        if (!this.dragonStats) return false
        if (this.dragonStats.hinger < 20) return false
        if (this.dragonStats.happiness >= 100) return false
        return Date.now() - (this.dragonStats.lastPetted ?? 0) > 30000
    },

    // what pressing E on the dragon will do right now. the prompt and the interaction both use this, so they always agree
    getDragonAction() {
        if (this.inventory.durian > 0 && this.dragonStats.health < 100) return "heal"
        if (this.inventory.dragonFruit > 0 && this.dragonStats.hinger < 100) return "feed"
        if (this.canPetDragon()) return "pet"
        if (!this.ballResting && !this.ballInFlight) return "throw"
        return "feed"
    },

    refreshDragonStatus() {
        if (!this.dragonStats) return
        const stats = this.dragonStats

        const mood = stats.happiness >= 80 ? "Joyful" : stats.happiness >= 50 ? "Content" : stats.happiness >= 25 ? "Grumpy" : "Unhappy"

        const condition = stats.health >= 75 ? "Healthy" : stats.health >= 40 ? "Weak" : "Critical"

        const phaseLabel = this.isNight ? "Night" : "Day"

        this.dragonStatusText.setText(`${stats.stage} dragon\n` + `Hunger: ${stats.hinger}/100\n` + `Happiness: ${stats.happiness}/100\n`
            + `Health: ${stats.health}/100 (${condition})\n` + `Mood: ${mood}\n` + `Growth: ${stats.growth}/3\n` + `Status: ${phaseLabel}`
        )

        this.dragonStatusText.setBackgroundColor(stats.health <= 30 ? "#5c1f1f" : "#263b29")
    },

    // moves the dragon towards the player, or towards the ball when it has been thrown and is waiting to be fetched
    updateDragonFollow() {
        if (!this.dragon || !this.dragon.active) return

        if (this.ballResting && this.ball.visible) {
            const bx = this.ball.x
            const by = this.ball.y
            this.dragon.x = Phaser.Math.Linear(this.dragon.x, bx, 0.12)
            this.dragon.y = Phaser.Math.Linear(this.dragon.y, by, 0.12)
            if (Phaser.Math.Distance.Between(this.dragon.x, this.dragon.y, bx, by) < 12) { this.collectBall() }
        } else {
            const targetX = this.player.x - 32
            const targetY = this.player.y + 25

            this.dragon.x = Phaser.Math.Linear(this.dragon.x, targetX, 0.08)

            this.dragon.y = Phaser.Math.Linear(this.dragon.y, targetY, 0.08)
        }

        this.dragon.setDepth(this.dragon.y + 1)
    }
}
