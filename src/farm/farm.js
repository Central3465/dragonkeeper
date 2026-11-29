import { BASE_FARM_PLOTS, MAX_FARM_PLOTS, PLOT_REFUND } from "../config/constants"
import Phaser from "phaser"

const startingPlotPosition = (i) => ({
    x: 1320 + (i % 3) * 65,
    y: 1000 + Math.floor(i / 3) * 65
})

export const farmMethods = {
    buildFarm() {
        this.farmPlots = []
        this.pendingPlot = null

        const savedPlots = this.loadGameData?.farmPlots ?? []

        // restore every saved plot
        if (savedPlots.length > 0) {
            savedPlots.forEach((savedPlot, i) => {
                const fallback = startingPlotPosition(i)
                const x = savedPlot.x ?? fallback.x
                const y = savedPlot.y ?? fallback.y
                this.addFarmPlot(x, y, savedPlot.state ?? "empty", savedPlot.wateredAt ?? null)
            })
        } else {
            for (let i = 0; i < BASE_FARM_PLOTS; i++) {
                const { x, y} = startingPlotPosition(i)
                this.addFarmPlot(x, y, "empty", null)
            }
        }

        this.farmPlots.forEach(plot => {
            this.renderPlot(plot)
        })
    },

    addFarmPlot(x, y, state, wateredAt) {
        const plot = this.add.rectangle(x,y,48,38,0x795333)
        plot.setStrokeStyle(2, 0x51351f)
        plot.setDepth(y)
        plot.setData("type", "farmPlot")
        plot.setData("state", state)
        plot.setData("wateredAt", wateredAt ?? null)

        if (state === "watered") {
            const elapsed = Date.now() - (wateredAt ?? 0)
            if (elapsed >= 20000) {
                plot.setData("state", "grown")
            } else {
                this.time.delayedCall(20000 - elapsed, () => {
                    if (plot.active && plot.getData("state") === "watered") {
                        plot.setData("state", "grown")
                        this.renderPlot(plot)
                        this.autoSave()
                    }
                })
            }
        }

        this.farmPlots.push(plot)
        return plot
    },

    renderPlot(plot) {
        const oldVisuals = plot.getData('visuals') || []

        oldVisuals.forEach(object => object.destroy())

        const visuals = []
        const state = plot.getData('state')

        if (state !== 'empty') {
            const plant = this.add.graphics()

            plant.setDepth(plot.y + 1)

            plant.fillStyle(0x347a43)
            plant.fillRect(plot.x - 3, plot.y - 8, 6, 19)

            if (state === 'planted') {
                plant.fillStyle(0x75a94c)
                plant.fillCircle(plot.x, plot.y - 10, 7)
            }

            if (state === "watered") {
                plant.fillStyle(0x75a94c)
                plant.fillCircle(plot.x, plot.y-13, 10)
            }

            if (state === "grown") {
                plant.fillStyle(0x258044)
                plant.fillCircle(plot.x, plot.y-12, 14)

                plant.fillStyle(0xd94c91)
                plant.fillCircle(plot.x + 5, plot.y - 14, 7)

                plant.fillStyle(0xffffff)
                plant.fillCircle(plot.x + 5, plot.y - 14, 2)
            }

            visuals.push(plant)
        }

        plot.setData('visuals', visuals)
    },

    getPlotAction(plot) {
        const state = plot.getData('state')

        const actions = {
            empty: "Plant Dragon Fruit", // i think the best fruit is durian but its for terra :D (durian is now added as a colletible!)
            planted: "Water Crop",
            watered: "Growing...",
            grown: "Harvest Dragon Fruit"
        }

        return actions[state]
    },

    interactWithPlot(object) {
        const state = object.getData('state')

        if (state === 'empty') {
            if (this.inventory.seeds <= 0) {
                this.showMessage('You have no seeds left!')
                return
            }

            this.inventory.seeds--
            object.setData('state', 'planted')

            this.showMessage('Dragon fruit seed planted!')
        } else if (state === 'planted') {
            const wateredAt = Date.now()

            object.setData('state', 'watered')
            object.setData('wateredAt', wateredAt)

            this.showMessage('Your crop has been watered!')

            this.time.delayedCall(20000, () => {
                // only ripen if this is still the same watering (not a later one after a harvest)
                if (object.active && object.getData('state') === 'watered' && object.getData('wateredAt') === wateredAt) {
                    object.setData('state', 'grown')
                    this.renderPlot(object)
                    this.showMessage('Your dragon fruit is ready to harvest!')
                    this.autoSave()
                }
            })
        } else if (state === "watered") {
            this.showMessage('Your crop is still growing, come back later!')
        } else if (state === 'grown') {
            this.inventory.dragonFruit++
            this.inventory.seeds++

            object.setData('state', "empty")
            object.setData('wateredAt', null)

            this.showMessage(`Dragon fruit harvested! +1 fruit, +1 seed`)

            // after the harvest message, so a quest completion message isn't overwritten by it
            this.updateQuestProgress("dragonFruit")
        }

        this.renderPlot(object)
        this.refreshInventory()
        this.autoSave()
    },

    // purchased plots placement logic
    beginPlotPlacement() {
        if (this.farmPlots.length >= MAX_FARM_PLOTS) {
            this.showMessage("Your farm is already as big as the world allows!") // maybe i increase it??
            return
        }
        if (this.pendingPlot) return // already placing one

        const ghost = this.add.rectangle(this.player.x, this.player.y, 48, 38, 0x9a6537, 0.5)
        ghost.setStrokeStyle(2, 0xffffff)
        ghost.setDepth(6000)

        this.pendingPlot = ghost
        this.showMessage("Click a spot near the farm to place your new plot (ESC to cancel)")

        // keep references to the handlers so they can be removed later
        // (.on() returns the input plugin itself, not a listener handle)
        this.plotPlacementPointer = (pointer) => {
            const world = pointer.positionToCamera(this.cameras.main)
            ghost.setPosition(world.x, world.y)
        }

        this.plotPlacementClick = (pointer) => {
            const world = pointer.positionToCamera(this.cameras.main)
            this.tryPlacePendingPlot(world.x, world.y)
        }

        this.plotPlacementESC = () => this.cancelPendingPlot()

        this.input.on("pointermove", this.plotPlacementPointer)
        this.input.on("pointerdown", this.plotPlacementClick)
        this.input.keyboard.on("keydown-ESC", this.plotPlacementESC)
    },

    // plot go anywhere flat just no obstacles
    isPlotPlacementValid(x, y) {
        if (x < 60 || x > 2940 || y < 60 || y > 1940) return false

        if (x > 1180 && x < 1480 && y > 740 && y < 1080) return false

        const minSpacing = 55
        if (this.farmPlots.some(plot => Phaser.Math.Distance.Between(x, y, plot.x, plot.y) < minSpacing)) return false

        if (this.obstacles.getChildren().some(o => Phaser.Math.Distance.Between(x, y, o.x, o.y) < 45)) return false

        return true
    },

    tryPlacePendingPlot(x, y) {
        if (!this.pendingPlot) return

        if (!this.isPlotPlacementValid(x, y)) {
            this.showMessage("You can't place a plot here!"); return
        }

        const plot = this.addFarmPlot(x, y, "empty", null)
        this.renderPlot(plot)

        this.clearPendingPlotInputs()
        this.pendingPlot.destroy()
        this.pendingPlot = null

        this.showMessage("New farm plot placed!")
        this.refreshInventory()
        this.autoSave()
    },

    cancelPendingPlot() {
        if (!this.pendingPlot) return

        this.inventory.coins += PLOT_REFUND
        this.refreshInventory()
        this.refreshShop()

        this.clearPendingPlotInputs()
        this.pendingPlot.destroy()
        this.pendingPlot = null
        
        this.showMessage("Plot placement cancelled, coins refunded!")
    },

    clearPendingPlotInputs() {
        if (this.plotPlacementPointer) this.input.off("pointermove", this.plotPlacementPointer)
        if (this.plotPlacementClick) this.input.off("pointerdown", this.plotPlacementClick)
        if (this.plotPlacementESC) this.input.keyboard.off("keydown-ESC", this.plotPlacementESC)
        this.plotPlacementPointer = null
        this.plotPlacementClick = null
        this.plotPlacementESC = null
    }
}
