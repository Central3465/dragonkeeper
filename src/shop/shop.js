import Phaser from "phaser"
import { PLOT_PRICE, MAX_FARM_PLOTS } from "../config/constants"

export const shopMethods = {
    // the merchant stall in the world (the panel itself is built by buildShopPanel)
    buildMerchant() {
        this.shopStall = this.add.rectangle(1250,820,70,55,0x9a6537)

        this.shopStall.setStrokeStyle(3, 0x51351f)
        this.shopStall.setDepth(820)
        this.shopStall.setData('type', 'merchant') // yay shop where you buy stuff

        this.add.text(1250,778,'Merchant',{ fontSize: '15px', color: '#ffffff', fontStyle: "bold", backgroundColor: "#222222", padding: 5}).setOrigin(0.5).setDepth(821)
    },

    bindShopKeys() {
        this.shopKeys = this.input.keyboard.addKeys({
            sell: Phaser.Input.Keyboard.KeyCodes.ONE,
            buy: Phaser.Input.Keyboard.KeyCodes.TWO,
            close: Phaser.Input.Keyboard.KeyCodes.ESC,
            plot: Phaser.Input.Keyboard.KeyCodes.THREE
        }) // yes there are keyboard shortcuts 😒

        this.shopKeys.sell.on('down', () => {
            if (this.shopOpen) this.sellDragonFruit()
        })

        this.shopKeys.buy.on('down', () => {
            if (this.shopOpen) this.buySeeds()
        })

        this.shopKeys.plot.on("down", () => { if (this.shopOpen) this.buyPlot() })

        this.shopKeys.close.on('down', () => {
            if (this.shopOpen) this.closeShop()
        })
    },

    buildShopPanel(camera) {
        this.shopOpen = false
        this.shopStatus = "Welcome to my shop!"

        const panelWidth = 560
        const panelHeight = 420
        const left = camera.width / 2 - panelWidth / 2
        const top = camera.height / 2 - panelHeight / 2

        this.shopBackground = this.add.rectangle(camera.width / 2, camera.height / 2, panelWidth, panelHeight, 0x18251c, 0.97)
        this.shopBackground.setStrokeStyle(4, 0xc9a65a)
        this.shopBackground.setScrollFactor(0).setDepth(4000)

        this.shopTitle = this.add.text(left + 30, top+24, 'Baidi Shop', { fontSize: "26px", color: '#e8dba3', fontStyle: "bold"}).setScrollFactor(0).setDepth(4001)

        this.shopCoins = this.add.text(left + panelWidth - 30, top+28, '', { fontSize: `20px`, color: "#c9a65a"}).setOrigin(1,0).setScrollFactor(0).setDepth(4001)

        this.shopRows = [
            this.createShopRow(left+30, top+100, '[1]', "Sell Dragon Fruit", "12 coins each"),
            this.createShopRow(left+30, top+170, '[2]', "Buy Dragon Fruit seeds", "5 coins each"),
            this.createShopRow(left+30, top+240, "[3]", "Buy a farm plot", `${PLOT_PRICE} coins`)
        ]

        this.shopStatusText = this.add.text(left+30, top+panelHeight - 70, "", {fontSize: "17px", color: "#a8e6a3", wordWrap: { width: panelWidth - 60}}).setScrollFactor(0).setDepth(4001)

        this.shopHintText = this.add.text(left+30, top+panelHeight - 34, 'Press ESC to leave', { fontSize: "15px", color: "#8a9c8f"}).setScrollFactor(0).setDepth(4001)

        this.shopElements = [this.shopBackground, this.shopTitle, this.shopCoins, ...this.shopRows.flatMap(row => [row.key, row.name, row.price]), this.shopStatusText, this.shopHintText]

        this.setShopVisible(false)
    },

    createShopRow(x,y,keyLabel,name,price) {
        const key = this.add.text(x,y,keyLabel, { fontSize: "20px", color: "#18251c", backgroundColor: "#c9a65a", padding: {x:8, y:4}, fontStyle: "bold"}).setScrollFactor(0).setDepth(4001)

        const nameText = this.add.text(x+70,y+3,name,{fontSize: "20px", color: "#ffffff"}).setScrollFactor(0).setDepth(4001)

        const priceText = this.add.text(x+440, y+3, price, { fontSize: "18px", color: "#e8dba3"}).setOrigin(1,0).setScrollFactor(0).setDepth(4001)

        return { key, name: nameText, price: priceText}
    },

    setShopVisible(visible) {
        this.shopElements.forEach(element => element.setVisible(visible))
    },

    openShop() {
        this.shopOpen = true
        this.shopStatus = "Choose something!!"
        this.prompt.setVisible(false)
        this.player.body.setVelocity(0,0)
        this.setShopVisible(true)
        this.refreshShop()
    },

    closeShop() {
        this.shopOpen = false
        this.setShopVisible(false)
    },

    refreshShop() {
        const fruitCount = this.inventory.dragonFruit
        const canSell = fruitCount > 0
        const canBuy = this.inventory.coins >= 5
        const canBuyPlot = this.inventory.coins >= PLOT_PRICE && this.farmPlots.length < MAX_FARM_PLOTS

        this.shopCoins.setText(`Coins: ${this.inventory.coins}`)

        this.shopRows[0].name.setText(canSell ? `Sell Dragon Fruit x${fruitCount}` : "You have nothing to sell :(")
        this.shopRows[0].price.setColor(canSell ? "#e8dba3" : "#6b7c72")
        this.shopRows[1].price.setColor(canBuy ? "#e8dba3" : "#6b7c72")

        if (this.farmPlots.length >= MAX_FARM_PLOTS) {
            this.shopRows[2].name.setText("Farm at maximum size")
            this.shopRows[2].price.setColor("#6b7c72")
        } else {
            this.shopRows[2].name.setText(`Buy a farm plot (${this.farmPlots.length}/${MAX_FARM_PLOTS})`)
            this.shopRows[2].price.setColor(canBuyPlot ? "#e8dba3" : "#6b7c72")
        }

        this.shopStatusText.setText(this.shopStatus)
    },

    sellDragonFruit() {
        const amount = this.inventory.dragonFruit

        if (amount <= 0) {
            this.shopStatus = 'You have no fruit to sell!'
            this.refreshShop()
            return
        }

        const earnings = amount * 12

        this.inventory.dragonFruit = 0
        this.inventory.coins += earnings

        this.shopStatus = `Sold ${amount} fruit for ${earnings} coins!`

        this.refreshInventory()
        this.refreshShop()
        this.autoSave()
    },

    buySeeds() {
        if (this.inventory.coins < 5) {
            this.shopStatus = "Not enough coins!!"
            this.refreshShop()
            return
        }

        this.inventory.coins -= 5
        this.inventory.seeds++

        this.shopStatus = 'Purchased 1 seed!'

        this.refreshInventory()
        this.refreshShop()
        this.autoSave()
    },

    // starts plot placement
    buyPlot() {
        if (this.farmPlots.length >= MAX_FARM_PLOTS) {
            this.shopStatus = "Your farm can't get any bigger!"
            this.refreshShop(); return
        }

        if (this.inventory.coins < PLOT_PRICE) {
            this.shopStatus = "Not enough coins for a plot!!"
            this.refreshShop(); return
        }

        this.inventory.coins -= PLOT_PRICE
        this.shopStatus = "Plot bought! Place it near your farm."
        this.refreshInventory()
        this.refreshShop()
        this.closeShop()

        this.beginPlotPlacement()
    }
}
