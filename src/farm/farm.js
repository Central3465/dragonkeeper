export const farmMethods = {
    buildFarm() {
        this.farmPlots = []

        for (let i = 0; i < 6; i++) {
            const x = 1320 + (i % 3) * 65
            const y = 1000 + Math.floor(i / 3) * 65

            const plot = this.add.rectangle(x,y,48,38,0x795333)

            plot.setStrokeStyle(2, 0x51351f)
            plot.setDepth(y)

            plot.setData('type', 'farmPlot')
            const savedPlot = this.loadGameData?.farmPlots?.[i]
            plot.setData('state', savedPlot?.state ?? 'empty')
            plot.setData('wateredAt', savedPlot?.wateredAt ?? null)

            if (savedPlot?.state === "watered") {
                const elapsed = Date.now() - (savedPlot.wateredAt ?? 0)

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
        }

        this.farmPlots.forEach(plot => {
            this.renderPlot(plot)
        })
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
            empty: "Plant Dragon Fruit", // i think the best fruit is durian but its for terra :D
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
            this.updateQuestProgress()
        }

        this.renderPlot(object)
        this.refreshInventory()
        this.autoSave()
    }
}
