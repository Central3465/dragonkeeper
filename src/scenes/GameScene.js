import Phaser from "phaser"
import { WORLD_WIDTH, WORLD_HEIGHT, DAY_LENGTH, SAVE_KEY } from "../config/constants"
import { saveMethods } from "../save/save"
import { worldMethods } from "../world/world"
import { dayCycleMethods } from "../world/dayCycle"
import { playerTextureMethods } from "../textures/playerTexture"
import { worldTextureMethods } from "../textures/worldTextures"
import { dragonTextureMethods } from "../textures/dragonTextures"
import { playerMethods } from "../player/player"
import { farmMethods } from "../farm/farm"
import { shopMethods } from "../shop/shop"
import { questMethods, createQuestState } from "../quests/quests"
import { dragonMethods, createDragonStats } from "../dragon/dragon"
import { ballMethods } from "../dragon/ball"
import { hudMethods } from "../ui/hud"
import { interactionMethods } from "../interaction/interactions"
import { foragingMethods } from "../foraging/foraging"

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene')
    }

    create() {
        this.saveKey = SAVE_KEY
        this.saveTimer = null
        this.loadGameData = this.readSaveData()

        // day/night state is set up before the dragon is restored, since spawnDragon reads isNight
        this.dayLength = DAY_LENGTH
        this.cycleStart = this.loadGameData?.cycleStart ?? Date.now()
        this.isNight = false

        this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

        this.createPlayerTexture()
        this.createWorldTextures()
        this.createDragonTexture()
        this.createDragonEggTexture()
        this.createBallTexture()

        this.buildWorld()
        this.buildForaging()
        this.buildPlayer()

        // the dragon is restored from the save (if there is one) before anything reads its stats
        this.dragonStats = this.loadGameData?.dragonStats ? createDragonStats(this.loadGameData.dragonStats) : null
        this.dragon = null
        this.dragonHatched = this.dragonStats?.hatched ?? false
        this.buildDragonEgg()

        this.inventory = { seeds: 5, dragonFruit: 0, coins: 0, durian: 0, ...this.loadGameData?.inventory }
        this.quest = createQuestState(this.loadGameData?.quest)

        this.buildHud()
        this.refreshInventory()

        this.buildFarm()
        this.buildMerchant()
        this.buildShopPanel(this.cameras.main)
        this.buildQuestBoard()
        this.buildQuestPanel()
        this.buildBall()

        this.bindShopKeys()
        this.bindQuestKeys()
        this.bindControls()

        this.createWalkAnimations()
        this.player.play('walk-down')

        this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
        this.cameras.main.startFollow(this.player, true, 0.08, 0.08)

        this.refreshQuestUI()

        // restore a dragon that was already hatched in a previous session
        if (this.dragonHatched) {
            this.spawnDragon(this.player.x - 32, this.player.y + 25)
        }

        this.buildSkyOverlay()

        this.time.addEvent({ delay: 1000, loop: true, callback: () => this.updateDayCycle() })

        this.saveTimer = this.time.addEvent({ delay: 10000, loop: true, callback: () => this.autoSave() })
        this.events.once('shutdown', () => this.autoSave())
    }

    update() {
        if (this.shopOpen || this.questOpen) {
            this.player.body.setVelocity(0, 0)
            return
        }

        this.updatePlayerMovement()
        this.updateNearbyObject()
        this.updateDragonFollow()
    }
}

// every feature lives in its own module under src/. Each module exports a group of methods,
// which are mixed into the scene here so they can still be called as this.methodName()
Object.assign(GameScene.prototype,
    saveMethods,
    worldMethods,
    dayCycleMethods,
    playerTextureMethods,
    worldTextureMethods,
    dragonTextureMethods,
    playerMethods,
    farmMethods,
    shopMethods,
    questMethods,
    dragonMethods,
    ballMethods,
    hudMethods,
    interactionMethods,
    foragingMethods
)
