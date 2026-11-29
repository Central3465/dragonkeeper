import Phaser from "phaser"

// prompt text for each dragon action (see getDragonAction in dragon/dragon.js)
const DRAGON_ACTION_LABELS = {
    feed: "Feed dragon",
    pet: "Pet dragon",
    throw: "Throw ball",
    heal: "Heal dragon"
}

export const interactionMethods = {
    bindControls() {
        this.cursors = this.input.keyboard.createCursorKeys()
        this.wasd = this.input.keyboard.addKeys("W,A,S,D")
        this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)

        // F5 = manual save (kept separate from this.saveKey, which is the localStorage key string)
        this.quickSaveKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F5)
        this.quickSaveKey.on("down", () => {
            this.saveGame()
        })

        this.interactKey.on('down', () => {
            if (this.shopOpen || this.questOpen) return // don't act on the world while a panel is open
            this.interactWithNearbyObject()
        })
    },

    // finds the interactable object closest to the player and updates the "Press E" prompt
    updateNearbyObject() {
        const distanceToPlayer = object => Phaser.Math.Distance.Between(this.player.x, this.player.y, object.x, object.y)

        const nearbyPlot = this.farmPlots.find(plot => distanceToPlayer(plot) < 75)

        const nearbyVendor = distanceToPlayer(this.shopStall) < 85 ? this.shopStall : null

        const nearbyQuestBoard = distanceToPlayer(this.questBoard) < 85 ? this.questBoard : null

        const nearbyEgg = this.dragonEgg?.active && distanceToPlayer(this.dragonEgg) < 85 ? this.dragonEgg : null

        const nearbyDragon = this.dragon?.active && distanceToPlayer(this.dragon) < 90 ? this.dragon : null

        const nearbyBall = this.ball?.visible && !this.ballInFlight && !this.ballResting && distanceToPlayer(this.ball) < 60 ? this.ball : null

        const nearbyHerb = this.durianPlants.find(herb => herb.active && distanceToPlayer(herb) < 65)

        this.nearbyObject = nearbyPlot || nearbyVendor || nearbyEgg || nearbyDragon || nearbyQuestBoard || nearbyBall || nearbyHerb

        if (this.nearbyObject) {
            this.prompt.setText(`Press E: ${this.getActionLabel(this.nearbyObject)}`).setVisible(true)
        } else {
            this.prompt.setVisible(false)
        }
    },

    getActionLabel(object) {
        const type = object.getData("type")

        if (type === "farmPlot") return this.getPlotAction(object)
        if (type === "dragonEgg") return "Hatch egg"
        if (type === "dragon") return DRAGON_ACTION_LABELS[this.getDragonAction()]
        if (type === "merchant") return "Visit merchant"
        if (type === "questBoard") return "Speak to Batticus"
        if (type === "ball") return "Throw ball"
        if (type === "durian") return "Collect durian"
        return object.getData("name")
    },

    interactWithNearbyObject() {
        const object = this.nearbyObject

        if (!object) return

        const type = object.getData("type")

        if (type === "merchant") {
            this.openShop()
        } else if (type === "questBoard") {
            this.openQuest()
        } else if (type === "dragonEgg") {
            this.hatchDragon(object)
        } else if (type === "dragon") {
            const action = this.getDragonAction()
            if (action === "heal") this.healDragon()
            else if (action === "feed") this.feedDragon()
            else if (action === "pet") this.petDragon()
            else this.throwBall()
        } else if (type === "ball") {
            this.throwBall()
        } else if (type === "farmPlot") {
            this.interactWithPlot(object)
        } else if (type === "durian") {
            this.collectDurian(object)
        }
    }
}
