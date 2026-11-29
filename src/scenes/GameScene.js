import Phaser from "phaser"

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene')
    }

    create() {
        const WORLD_WIDTH = 3000
        const WORLD_HEIGHT = 2000

        this.saveKey = "dragonkeeper-save-v1"
        this.saveTimer = null
        this.loadGameData = this.readSaveData()

        // day/night state is set up before the dragon is restored, since spawnDragon reads isNight
        this.dayLength = 120000
        this.cycleStart = this.loadGameData?.cycleStart ?? Date.now()
        this.isNight = false

        this.physics.world.setBounds(0,0,WORLD_WIDTH, WORLD_HEIGHT)

        const random = new Phaser.Math.RandomDataGenerator(['dragonkeeper'])

        this.createPlayerTexture()
        this.createWorldTextures()
        this.createDragonTexture()
        this.createDragonEggTexture()
        this.createBallTexture()

        const ground = this.add.graphics()
        ground.fillStyle(0x385c40)
        ground.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

        for (let i=0; i<5000; i++) {
            ground.fillStyle(random.pick([0x416b48, 0x47744c, 0x31583b]), 0.8)
            ground.fillCircle(random.between(0, WORLD_WIDTH), random.between(0, WORLD_HEIGHT), random.between(2,5))
        }

        ground.fillStyle(0x92734c)
        ground.fillRoundedRect(1000, 0, 180, WORLD_HEIGHT, 40)

        // keep obstacles off the road and off the farm / egg / merchant area
        const isOnRoad = x => x > 950 && x < 1230
        const isOnFarm = (x, y) => x > 1200 && x < 1480 && y > 760 && y < 1060

        this.obstacles = this.physics.add.staticGroup()

        for (let i = 0; i < 120; i++) {
            const x = random.between(80, WORLD_WIDTH - 80)
            const y = random.between(80, WORLD_HEIGHT - 80)

            if (isOnRoad(x) || isOnFarm(x, y)) continue

            const tree = this.obstacles.create(x,y,'tree')
            tree.setDepth(y)
            tree.body.setSize(28,22)
            tree.body.setOffset(18,54)
            tree.refreshBody()
            tree.setData('name', 'Ancient Tree')
        }

        for (let i = 0; i < 90; i++) {
            const x = random.between(50, WORLD_WIDTH - 50)
            const y = random.between(50, WORLD_HEIGHT - 50)

            if (isOnRoad(x) || isOnFarm(x, y)) continue

            const rock = this.obstacles.create(x,y,'rock')
            rock.setDepth(y)
            rock.body.setSize(30,20)
            rock.refreshBody()
            rock.setData('name', 'Mysterious Rock')
        }

        const savedPosition = this.loadGameData?.player
        this.player = this.physics.add.sprite(savedPosition?.x ?? 1090, savedPosition?.y ?? 1000, 'hero', 0)
        this.player.setDepth(1000)
        this.player.setCollideWorldBounds(true)
        this.player.body.setSize(18, 25)
        this.player.body.setOffset(7, 20)

        this.physics.add.collider(this.player, this.obstacles)

        const dragonSave = this.loadGameData?.dragonStats
        this.dragonStats = dragonSave ?? null
        this.dragon = null
        this.dragonHatched = dragonSave?.hatched ?? false

        this.dragonEgg = this.add.image(1145, 1000, "dragonEgg")

        this.dragonEgg.setDepth(1001)
        this.dragonEgg.setData("type", "dragonEgg")
        this.dragonEgg.setData("name", "Ancient Dragon Egg")

        this.dragonStats.health = this.loadGameData?.dragonStats?.health ?? 100
        this.healthTickTimer = null
        this.hasWarnedLowHealth = false

        if (this.dragonHatched) {
            this.dragonEgg.setVisible(false)
        }

        this.inventory = this.loadGameData?.inventory ?? {
            seeds: 5,
            dragonFruit: 0,
            coins: 0
        } // multiline; will probably scale further in the future

        this.inventoryText = this.add.text(20, 55, '', { fontSize: '16px', color: '#ffffff', backgroundColor: '#222222', padding: 10}).setScrollFactor(0).setDepth(2000)

        // defaults first, so a save written before quests existed (or a partial one) still gets every field
        this.quest = {
            id: "first-harvest",
            accepted: false,
            completed: false,
            progress: 0,
            ...this.loadGameData?.quest
        }

        this.refreshInventory()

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

        const cum = this.cameras.main

        this.shopStall = this.add.rectangle(1250,820,70,55,0x9a6537)

        this.shopStall.setStrokeStyle(3, 0x51351f)
        this.shopStall.setDepth(820)
        this.shopStall.setData('type', 'merchant') // yay shop where you buy stuff

        this.add.text(1250,778,'Merchant',{ fontSize: '15px', color: '#ffffff', fontStyle: "bold", backgroundColor: "#222222", padding: 5}).setOrigin(0.5).setDepth(821)

        this.shopOpen = false
        this.shopStatus = "Welcome to my shop!"
        this.shopElements = []
        this.buildShopPanel(cum)

        this.questBoard = this.add.rectangle(1370, 820, 55, 65, 0x795333)
        this.questBoard.setStrokeStyle(3, 0x51351f)
        this.questBoard.setDepth(821)
        this.questBoard.setData("type", "questBoard")

        this.add.text(1370, 770, "Quests", { fontSize: "15px", color: "#ffffff", fontStyle: "bold", backgroundColor: "#222222", padding: 5}).setOrigin(0.5).setDepth(822)

        this.shopKeys = this.input.keyboard.addKeys({
            sell: Phaser.Input.Keyboard.KeyCodes.ONE,
            buy: Phaser.Input.Keyboard.KeyCodes.TWO,
            close: Phaser.Input.Keyboard.KeyCodes.ESC
        }) // yes there are keyboard shortcuts 😒

        this.shopKeys.sell.on('down', () => {
            if (this.shopOpen) this.sellDragonFruit()
        })

        this.shopKeys.buy.on('down', () => {
            if (this.shopOpen) this.buySeeds()
        })

        this.shopKeys.close.on('down', () => {
            if (this.shopOpen) this.closeShop()
        })

        const directions = [
            { name: "down", start: 0},
            { name: "left", start: 3},
            { name: "right", start: 6},
            { name: "up", start: 9}
        ]

        directions.forEach(direction => {
            this.anims.create({key: `walk-${direction.name}`, frames: this.anims.generateFrameNumbers('hero', { start: direction.start, end: direction.start + 2}), frameRate: 8, repeat: -1})
        })

        this.player.play('walk-down')

        this.cameras.main.setBounds(0,0,WORLD_WIDTH, WORLD_HEIGHT)

        this.cameras.main.startFollow(this.player, true, 0.08, 0.08)

        this.cursors = this.input.keyboard.createCursorKeys()
        this.wasd = this.input.keyboard.addKeys("W,A,S,D")
        this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
        // F5 = manual save (kept separate from this.saveKey, which is the localStorage key string)
        this.quickSaveKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F5)
        this.quickSaveKey.on("down", () => {
            this.saveGame()
        })

        this.prompt = this.add.text(480, 400, 'Press E to interact', { fontSize: "16px", color: "#ffffff", backgroundColor: '#222222', padding: { x:8, y:5}})

        this.prompt.setOrigin(0.5).setScrollFactor(0)
        this.prompt.setDepth(2000)
        this.prompt.setVisible(false)

        this.nearbyObject = null

        this.dragonStatusText = this.add.text(20,90,"", { fontSize: "15px", color: "#ffffff", backgroundColor: "#263b29", padding: 10, lineSpacing: 5}).setScrollFactor(0).setDepth(2000)
        this.dragonStatusText.setVisible(false)

        // quest tracker in the top-right corner, right-aligned so it never runs off the screen
        this.questText = this.add.text(this.cameras.main.width - 20, 20, "", { fontSize: "15px", color: "#ffffff", backgroundColor: "#263b29", padding: 10, lineSpacing: 5}).setOrigin(1, 0).setScrollFactor(0).setDepth(2000)

        this.refreshQuestUI()

        const questPanelWidth = 560
        const questPanelHeight = 340
        const questPanelLeft = 480 - questPanelWidth / 2
        const questPanelTop = 270 - questPanelHeight / 2

        this.questPanel = this.add.rectangle(480, 270, questPanelWidth, questPanelHeight, 0x18251c, 0.98).setStrokeStyle(4, 0xc9a65a)

        this.questDialogue = this.add.text(questPanelLeft + 24, questPanelTop + 24, "", {fontSize: "16px", color: "#ffffff", lineSpacing: 6, wordWrap: {width: questPanelWidth - 48}})

        this.questPanel.setScrollFactor(0).setDepth(4000)
        this.questDialogue.setScrollFactor(0).setDepth(4001)

        this.questPanel.setVisible(false)
        this.questDialogue.setVisible(false)

        this.questOpen = false

        this.questCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)

        this.questCloseKey.on("down", () => {
            if (this.questOpen) this.closeQuest()
        })

        this.questAcceptKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
        this.questAcceptKey.on("down", () => {
            if (this.questOpen) this.acceptQuest()
        })

        // the ball always exists so spawnDragon can show it, whether the dragon was just hatched or restored from a save
        this.ball = this.add.image(0, 0, "ball").setDepth(500).setVisible(false)
        this.ball.setData("type", "ball")
        this.ball.setData("name", "Ball")
        this.ballInFlight = false
        this.ballResting = false
        this.lastFetch = 0

        // restore a dragon that was already hatched in a previous session
        if (this.dragonHatched) {
            this.dragonEgg.destroy()
            this.dragonEgg = null
            this.spawnDragon(this.player.x - 32, this.player.y + 25)
        }

        this.add.text(20,20,'Dragon Keeper', { fontSize: '24px', color: "#ffffff", fontStyle: "bold"}).setScrollFactor(0).setDepth(2000)

        this.add.text(20, 490, 'WASD / Arrow Keys to move | E to interact', { fontSize: "14px", color: "#ffffff"}).setScrollFactor(0).setDepth(2000)

        this.interactKey.on('down', () => {
            if (this.shopOpen || this.questOpen) return // don't act on the world while a panel is open
            this.interactWithNearbyObject()
        })

        this.skyOverlay = this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x0b1a33, 0).setOrigin(0).setScrollFactor(0).setDepth(1500)

        this.time.addEvent({ delay: 1000, loop: true, callback: () => this.updateDayCycle()})

        this.saveTimer = this.time.addEvent({ delay: 10000, loop: true, callback: () => this.autoSave() })
        this.events.once('shutdown', () => this.autoSave())
    }

    readSaveData() {
        try {
            const saved = localStorage.getItem(this.saveKey)
            return saved ? JSON.parse(saved) : null
        } catch (error) {
            console.error("could not load:", error)
            return null
        }
    }

    buildSaveData() {
        return {
            version: 1,
            savedAt: Date.now(),
            player: { x: this.player.x, y: this.player.y },
            inventory: this.inventory,
            farmPlots: this.farmPlots.map(plot => ({
                state: plot.getData("state"),
                wateredAt: plot.getData("wateredAt") ?? null
            })),
            dragonStats: this.dragonStats ?? null,
            cycleStart: this.cycleStart,
            quest: this.quest
        }
    }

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
    }

    onNightChanged(isNight) {
        if (!this.dragonStats) return
        if (isNight) {
            this.showMessage("Night time! Your dragon sleeps")
        } else {
            this.showMessage("Morning rises! Your dragon wakes")
        }
    }

    // returns true if the save was written to localStorage
    writeSave() {
        try {
            localStorage.setItem(this.saveKey, JSON.stringify(this.buildSaveData()))
            return true
        } catch (error) {
            console.error("Could not save game:", error)
            return false
        }
    }

    // manual save (F5) - gives the player feedback
    saveGame() {
        this.showMessage(this.writeSave() ? "Game saved successfully." : "Unable to save your game, there was an error")
    }

    // silent save, used after actions, on a timer and when leaving the scene
    autoSave() {
        this.writeSave()
    }

    buildShopPanel(camera) {
        const panelWidth = 560
        const panelHeight = 360
        const left = camera.width / 2 - panelWidth / 2
        const top = camera.height / 2 - panelHeight / 2

        this.shopBackground = this.add.rectangle(camera.width / 2, camera.height / 2, panelWidth, panelHeight, 0x18251c, 0.97)
        this.shopBackground.setStrokeStyle(4, 0xc9a65a)
        this.shopBackground.setScrollFactor(0).setDepth(4000)

        this.shopTitle = this.add.text(left + 30, top+24, 'Baidi Shop', { fontSize: "26px", color: '#e8dba3', fontStyle: "bold"}).setScrollFactor(0).setDepth(4001)

        this.shopCoins = this.add.text(left + panelWidth - 30, top+28, '', { fontSize: `20px`, color: "#c9a65a"}).setOrigin(1,0).setScrollFactor(0).setDepth(4001)

        this.shopRows = [
            this.createShopRow(left+30, top+100, '[1]', "Sell Dragon Fruit", "12 coins each"),
            this.createShopRow(left+30, top+180, '[2]', "Buy Dragon Fruit seeds", "5 coins each")
        ]

        this.shopStatusText = this.add.text(left+30, top+panelHeight - 70, "", {fontSize: "17px", color: "#a8e6a3", wordWrap: { width: panelWidth - 60}}).setScrollFactor(0).setDepth(4001)

        this.shopHintText = this.add.text(left+30, top+panelHeight - 34, 'Press ESC to leave', { fontSize: "15px", color: "#8a9c8f"}).setScrollFactor(0).setDepth(4001)

        this.shopElements = [this.shopBackground, this.shopTitle, this.shopCoins, ...this.shopRows.flatMap(row => [row.key, row.name, row.price]), this.shopStatusText, this.shopHintText]

        this.setShopVisible(false)
    }

    createShopRow(x,y,keyLabel,name,price) {
        const key = this.add.text(x,y,keyLabel, { fontSize: "20px", color: "#18251c", backgroundColor: "#c9a65a", padding: {x:8, y:4}, fontStyle: "bold"}).setScrollFactor(0).setDepth(4001)

        const nameText = this.add.text(x+70,y+3,name,{fontSize: "20px", color: "#ffffff"}).setScrollFactor(0).setDepth(4001)

        const priceText = this.add.text(x+440, y+3, price, { fontSize: "18px", color: "#e8dba3"}).setOrigin(1,0).setScrollFactor(0).setDepth(4001)

        return { key, name: nameText, price: priceText}
    }

    setShopVisible(visible) {
        this.shopElements.forEach(element => element.setVisible(visible))
    }

    openShop() {
        this.shopOpen = true
        this.shopStatus = "Choose something!!"
        this.prompt.setVisible(false)
        this.player.body.setVelocity(0,0)
        this.setShopVisible(true)
        this.refreshShop()
    }

    closeShop() {
        this.shopOpen = false
        this.setShopVisible(false)
    }

    refreshShop() {
        const fruitCount = this.inventory.dragonFruit
        const canSell = fruitCount > 0
        const canBuy = this.inventory.coins >= 5

        this.shopCoins.setText(`Coins: ${this.inventory.coins}`)

        this.shopRows[0].name.setText(canSell ? `Sell Dragon Fruit x${fruitCount}` : "You have nothing to sell :(")
        this.shopRows[0].price.setColor(canSell ? "#e8dba3" : "#6b7c72")
        this.shopRows[1].price.setColor(canBuy ? "#e8dba3" : "#6b7c72")
        this.shopStatusText.setText(this.shopStatus)
    }

    createPlayerTexture() {
        const texture = this.textures.createCanvas('hero', 96, 192)

        const ctx = texture.getContext()

        for (let direction = 0; direction < 4; direction++) {
            for (let frame = 0; frame < 3; frame++) {
                const x = frame * 32
                const y = direction * 48

                const bob = frame === 1 ? 0 : 2

                ctx.fillStyle = '#263b29'
                ctx.fillRect(x+7, y+40, 18, 4)

                ctx.fillStyle = '#49352c'
                ctx.fillRect(x+9, y+31+bob, 5, 11)
                ctx.fillRect(x+18, y+31-bob,5,11)

                ctx.fillStyle = '#397a54'
                ctx.fillRect(x+7,y+19,18,15)

                ctx.fillStyle = '#edc18b'
                ctx.fillRect(x+8,y+5+bob,16,15)

                ctx.fillStyle = '#513522'
                ctx.fillRect(x+7,y+3+bob,18,6)

                if (direction !== 3) {
                    ctx.fillStyle = '#252525'

                    if (direction === 1) {
                        ctx.fillRect(x+9,y+12+bob,2,3)
                    } else if (direction === 2) {
                        ctx.fillRect(x+21, y+12+bob, 2, 3)
                    } else {
                        ctx.fillRect(x+12,y+12+bob,2,3)
                        ctx.fillRect(x+19,y+12+bob,2,3)
                    }
                }

                ctx.fillStyle = '#8a5936'
                ctx.fillRect(x+5,y+21,5,12)
            }
        }

        for (let i = 0; i < 12; i++) {
            texture.add(i,0,(i%3)*32, Math.floor(i/3) * 48, 32, 48)
        }

        texture.refresh()
    }

    createWorldTextures() {
        const treeGraphics = this.make.graphics()

        treeGraphics.fillStyle(0x63432b)
        treeGraphics.fillRect(26,43,12,35)

        treeGraphics.fillStyle(0x245c35)
        treeGraphics.fillCircle(32,35,27)

        treeGraphics.fillStyle(0x367c43)
        treeGraphics.fillCircle(22,23,17)

        treeGraphics.generateTexture('tree', 64, 80)
        treeGraphics.destroy()

        const rockGraphics = this.make.graphics()

        rockGraphics.fillStyle(0x777c78)
        rockGraphics.fillEllipse(20,15,36,25)

        rockGraphics.generateTexture('rock',40,30)
        rockGraphics.destroy()
    }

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
    }

    update() {
        if (this.shopOpen) {
            this.player.body.setVelocity(0,0)
            return
        }
        if (this.questOpen) {
            this.player.body.setVelocity(0,0)
            return
        }
        const speed = 220

        let x = 0; let y = 0

        if (this.cursors.left.isDown || this.wasd.A.isDown) x = -1
        if (this.cursors.right.isDown || this.wasd.D.isDown) x = 1
        if (this.cursors.up.isDown || this.wasd.W.isDown) y = -1
        if (this.cursors.down.isDown || this.wasd.S.isDown) y = 1

        const movement = new Phaser.Math.Vector2(x,y).normalize().scale(speed)

        this.player.body.setVelocity(movement.x, movement.y)

        // sort the player against trees, rocks and the dragon by their y position
        this.player.setDepth(this.player.y)

        if (x !== 0 || y !== 0) {
            if (Math.abs(x) > Math.abs(y)) {
                this.player.play(x > 0 ? 'walk-right' : 'walk-left', true)
            } else {
                this.player.play(y > 0 ? 'walk-down' : 'walk-up', true)
            }
        } else {
            this.player.anims.stop()
            this.player.setFrame(this.player.anims.currentAnim ? this.player.anims.currentAnim.frames[0].frame.name : 0)
        }

        const nearbyPlot = this.farmPlots.find(plot => {
            return Phaser.Math.Distance.Between(this.player.x, this.player.y, plot.x, plot.y) < 75
        })

        const nearbyVendor = Phaser.Math.Distance.Between(this.player.x, this.player.y,this.shopStall.x, this.shopStall.y) < 85 ? this.shopStall : null

        const nearbyQuestBoard = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.questBoard.x, this.questBoard.y) < 85 ? this.questBoard: null

        const nearbyEgg = this.dragonEgg?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.dragonEgg.x, this.dragonEgg.y) < 85 ? this.dragonEgg : null

        const nearbyDragon = this.dragon?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.dragon.x, this.dragon.y) < 90 ? this.dragon : null

        const nearbyBall = this.ball?.visible && !this.ballInFlight && !this.ballResting &&Phaser.Math.Distance.Between(this.player.x, this.player.y, this.ball.x, this.ball.y) < 60 ? this.ball : null

        this.nearbyObject = nearbyPlot || nearbyVendor || nearbyEgg || nearbyDragon || nearbyQuestBoard || nearbyBall

        if (this.nearbyObject) {
            const object = this.nearbyObject
            const type = object.getData("type")

            const action = type === "farmPlot" ? this.getPlotAction(object)
                : type === "dragonEgg" ? "Hatch egg"
                : type === "dragon" ? (this.canPetDragon() ? "Feed / Pet dragon" : "Feed dragon")
                : type === "merchant" ? "Visit merchant"
                : type === "questBoard" ? "Speak to Batticus" : type === "ball" ? "Throw ball" : object.getData("name")

            this.prompt.setText(`Press E: ${action}`).setVisible(true)
        } else {
            this.prompt.setVisible(false)
        }

        if (this.dragon && this.dragon.active) {
            if (this.ballResting && this.ball.visible) {
                const bx = this.ball.x
                const by = this.ball.y
                this.dragon.x = Phaser.Math.Linear(this.dragon.x, bx, 0.12)
                this.dragon.y = Phaser.Math.Linear(this.dragon.y, by, 0.12)
                if (Phaser.Math.Distance.Between(this.dragon.x, this.dragon.y, bx, by) < 12) {this.collectBall()}
            } else {
                const targetX = this.player.x - 32
                const targetY = this.player.y + 25

                this.dragon.x = Phaser.Math.Linear(this.dragon.x, targetX, 0.08)

                this.dragon.y = Phaser.Math.Linear(this.dragon.y, targetY, 0.08)
            }

            this.dragon.setDepth(this.dragon.y + 1)
        }
    }

    canPetDragon() {
        if (!this.dragonStats) return false
        if (this.dragonStats.hinger < 20) return false
        if (this.dragonStats.happiness >= 100) return false
        return Date.now() - (this.dragonStats.lastPetted ?? 0) > 30000
    }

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
    }

    refreshInventory() {
        this.inventoryText.setText(`Seeds: ${this.inventory.seeds}  ` + `Dragon Fruit: ${this.inventory.dragonFruit}  ` + `Coins: ${this.inventory.coins}`)
    }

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
    }

    getPlotAction(plot) {
        const state = plot.getData('state')

        const actions = {
            empty: "Plant Dragon Fruit", // i think the best fruit is durian but its for terra :D
            planted: "Water Crop",
            watered: "Growing...",
            grown: "Harvest Dragon Fruit"
        }

        return actions[state]
    }

    interactWithNearbyObject() {
        const object = this.nearbyObject

        if (!object) return

        if (object.getData("type") === 'merchant') {
            this.openShop()
            return
        }

        if (object.getData("type") === "questBoard") {
            this.openQuest()
            return
        }

        if (object.getData('type') === 'dragonEgg') {
            this.hatchDragon(object)
            return
        }

        if (object.getData("type") === "dragon") {
            if (this.inventory.dragonFruit > 0 && this.dragonStats.hinger < 100) {
                this.feedDragon()
            } else if (this.canPetDragon()) {
                this.petDragon()
            } else if (!this.ballResting && !this.ballInFlight) {
                this.throwBall()
            } else {
                this.feedDragon()
            }
            return
        }

        if (object.getData("type") === "ball") {
            this.throwBall()
            return
        }

        if (object.getData('type') !== 'farmPlot') {
            return
        }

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
    }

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
    }

    createDragonTexture() {
        const graphics = this.make.graphics()

        graphics.fillStyle(0x397c49)
        graphics.fillTriangle(5,17,16,8,17,25)
        graphics.fillTriangle(35,17,24,8,23,25)
        graphics.fillStyle(0x55a85b)
        graphics.fillEllipse(20, 24, 27, 23)
        graphics.fillStyle(0x70c96c)
        graphics.fillCircle(20,10,10)
        graphics.fillStyle(0xe8dba3)
        graphics.fillTriangle(12,6,14,0,17,7)
        graphics.fillTriangle(23,7,27,0,28,7)
        graphics.fillStyle(0xffffff)
        graphics.fillCircle(16,10,2)
        graphics.fillCircle(24,10,2)
        graphics.fillStyle(0x17251c)
        graphics.fillCircle(16,10,1)
        graphics.fillCircle(24,10,1)
        graphics.lineStyle(4,0x55a85b)
        graphics.beginPath()
        graphics.moveTo(30,29)
        graphics.lineTo(39, 35)
        graphics.strokePath()
        graphics.generateTexture('babyDragon', 44, 40)
        graphics.destroy()
    }

    createDragonEggTexture() {
        const graphics = this.make.graphics()

        graphics.fillStyle(0x263b29, 0.5)
        graphics.fillEllipse(20,43,30,8)

        graphics.fillStyle(0x75c9b5)
        graphics.fillEllipse(20,23,25,37)

        graphics.fillStyle(0xe8dba3)
        graphics.fillTriangle(20,5,14,18,23,16)
        graphics.fillTriangle(20,25,27,31,17,37)

        graphics.fillStyle(0xc5f5df)
        graphics.fillEllipse(14,18,5,12)

        graphics.generateTexture('dragonEgg', 40, 48)
        graphics.destroy()
    }

    hatchDragon(egg) {
        if (this.dragonHatched) return

        const x = egg.x
        const y = egg.y

        egg.destroy()
        this.dragonEgg = null

        this.dragonStats = {
            hinger: 100,
            happiness: 100,
            growth: 0,
            stage: "Baby",
            hatched: true,
            lastPetted: 0
        }

        this.spawnDragon(x + 35, y)

        this.showMessage("Your dragon has hatched! Take good care of it otherwise it will die (i hope it does)")

        this.autoSave()
    }

    // creates the dragon sprite, its status text and the hunger timer (used when hatching and when loading a save)
    spawnDragon(x, y) {
        this.dragonHatched = true

        this.dragon = this.add.image(x, y, 'babyDragon')
        this.dragon.setDepth(y + 1)
        this.dragon.setData('type', 'dragon')
        this.dragon.setScale(this.dragonStats.stage === "Young" ? 1.7 : 1.2)

        this.dragonStats.hatched = true

        if (this.dragonStats.health === undefined) this.dragonStats.health = 100 // checks if health missing

        this.dragonStatusText.setVisible(true)
        this.refreshDragonStatus()

        this.dragonNeedsTimer = this.time.addEvent({ delay: 2000, loop: true, callback: () => {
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
        }})

        // place the ball near the dragon so it doesn't appear in the corner of the world
        this.ball.setPosition(x, y + 25).setVisible(true)
    }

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
    }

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
    }

    openQuest() {
        this.questOpen = true

        this.prompt.setVisible(false)
        this.questPanel.setVisible(true)
        this.questDialogue.setVisible(true)

        this.refreshQuestDialogue()

        this.player.body.setVelocity(0,0)
    }

    closeQuest() {
        this.questOpen = false

        this.questPanel.setVisible(false)
        this.questDialogue.setVisible(false)
    }

    // the text Batticus says depends on the quest state, so it's rebuilt whenever that changes
    refreshQuestDialogue() {
        let message

        if (this.quest.completed) {
            message = "Batticus: TYSM! Incredible work! You have already completed my challenge!"
        } else if (this.quest.accepted) {
            message = `Batticus: You have harvested ${this.quest.progress}/3 dragon fruits so far. Keep going!`
        } else {
            message = "Batticus: Hiya! I need three dragon fruits for an important event I need to attend to!\n\n" +
                "In return, I will give you 30 coins and 2 more dragon fruit seeds!\n\n" +
                "Press ENTER to accept!"
        }

        this.questDialogue.setText(message + "\n\nPress ESC to close.")
    }

    acceptQuest() {
        if (this.quest.accepted || this.quest.completed) return

        this.quest.accepted = true

        this.refreshQuestDialogue()
        this.refreshQuestUI()
        this.autoSave()
    }

    updateQuestProgress() {
        if (!this.quest.accepted || this.quest.completed) return

        this.quest.progress = Math.min(3, this.quest.progress + 1)

        if (this.quest.progress >= 3) {
            this.completeQuest()
        }

        this.refreshQuestUI()
        this.autoSave()
    }

    completeQuest() {
        if (this.quest.completed) return

        this.quest.completed = true
        this.quest.accepted = false

        this.inventory.coins += 30
        this.inventory.seeds += 2

        this.refreshInventory()

        this.showMessage("Quest completed! +30 coins and +2 seeds!")
    }

    refreshQuestUI() {
        if (this.quest.completed) {
            this.questText.setText("Quest: First Harvest ✅")
        } else if (this.quest.accepted) {
            this.questText.setText(`Quest: Harvest Dragon Fruit\n` + `Progress: ${this.quest.progress}/3`)
        } else {
            this.questText.setText("Quest: Visit Batticus at the quest board")
        }
    }

    createBallTexture() {
        const g = this.make.graphics()
        g.fillStyle(0x000000, 0.25)
        g.fillEllipse(8,17,12,4)
        g.fillStyle(0xd94c91)
        g.fillCircle(8,8,7)
        g.fillStyle(0xffffff)
        g.fillCircle(6,6,2)
        g.generateTexture("ball", 16, 20)
        g.destroy()
    }

    throwBall() {
        if (!this.dragon || !this.dragonStats) return
        if (this.ballInFlight || this.ballResting) {
            this.showMessage("Wait for your dragon to bring the ball back!")
            return
        }
        if (Date.now() - this.lastFetch < 3000) {
            this.showMessage("Your dragon is still catching its breath!")
            return
        }
        if (this.dragonStats.hinger < 15) {
            this.showMessage("Your dragon is too hungry to play. Feed it first!")
            return
        }

        // throw in face of player
        let dx = 0, dy = 0
        if (this.cursors.left.isDown || this.wasd.A.isDown) dx = -1
        else if (this.cursors.right.isDown || this.wasd.D.isDown) dx = 1
        if (this.cursors.up.isDown || this.wasd.W.isDown) dy = -1
        else if (this.cursors.down.isDown || this.wasd.S.isDown) dy = 1
        if (dx === 0 && dy === 0) dy = 1 // default > throw downward

        const dir = new Phaser.Math.Vector2(dx, dy).normalize()
        const targetX = Phaser.Math.Clamp(this.player.x + dir.x * 220, 40, 2960)
        const targetY = Phaser.Math.Clamp(this.player.y + dir.y * 220, 40, 1960)

        this.ball.setPosition(this.player.x, this.player.y - 20)
        this.ballInFlight = true
        this.ballResting = false

        this.tweens.add({
            targets: this.ball,
            x: targetX, 
            y: targetY,
            duration: 500,
            ease: "Quad.easeOut",
            onComplete: () => { this.ballInFlight = false; this.ballResting = true }
        })

        this.showMessage("You threw the ball!")
    }

    collectBall() {
        this.ballResting = false
        this.lastFetch = Date.now()
        this.dragonStats.happiness = Math.min(100, this.dragonStats.happiness + 8)
        this.dragonStats.hinger = Math.max(0, this.dragonStats.hinger - 2)

        this.tweens.add({
            targets: this.dragon,
            scaleY: this.dragon.scaleY * 1.2,
            duration: 140,
            yoyo: true,
            ease: "Quad.easeOut"
        })

        this.showMessage("Your dragon has fetched the ball! +8 happiness")
        this.refreshDragonStatus()
        this.autoSave()
    }
}
