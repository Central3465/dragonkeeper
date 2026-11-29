import Phaser from "phaser"
import { WORLD_WIDTH, WORLD_HEIGHT } from "../config/constants"

// keep obstacles off the road and off the farm / egg / merchant area
const isOnRoad = x => x > 950 && x < 1230
const isOnFarm = (x, y) => x > 1200 && x < 1480 && y > 760 && y < 1060

export const worldMethods = {
    // ground, then trees and rocks. the seeded generator keeps the map the same every time
    buildWorld() {
        const random = new Phaser.Math.RandomDataGenerator(['dragonkeeper'])

        const ground = this.add.graphics()
        ground.fillStyle(0x385c40)
        ground.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

        for (let i = 0; i < 5000; i++) {
            ground.fillStyle(random.pick([0x416b48, 0x47744c, 0x31583b]), 0.8)
            ground.fillCircle(random.between(0, WORLD_WIDTH), random.between(0, WORLD_HEIGHT), random.between(2, 5))
        }

        ground.fillStyle(0x92734c)
        ground.fillRoundedRect(1000, 0, 180, WORLD_HEIGHT, 40)

        this.obstacles = this.physics.add.staticGroup()

        for (let i = 0; i < 120; i++) {
            const x = random.between(80, WORLD_WIDTH - 80)
            const y = random.between(80, WORLD_HEIGHT - 80)

            if (isOnRoad(x) || isOnFarm(x, y)) continue

            const tree = this.obstacles.create(x, y, 'tree')
            tree.setDepth(y)
            tree.body.setSize(28, 22)
            tree.body.setOffset(18, 54)
            tree.refreshBody()
            tree.setData('name', 'Ancient Tree')
        }

        for (let i = 0; i < 90; i++) {
            const x = random.between(50, WORLD_WIDTH - 50)
            const y = random.between(50, WORLD_HEIGHT - 50)

            if (isOnRoad(x) || isOnFarm(x, y)) continue

            const rock = this.obstacles.create(x, y, 'rock')
            rock.setDepth(y)
            rock.body.setSize(30, 20)
            rock.refreshBody()
            rock.setData('name', 'Mysterious Rock')
        }
    }
}
