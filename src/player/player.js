import Phaser from "phaser"

const SPEED = 220

export const playerMethods = {
    buildPlayer() {
        const savedPosition = this.loadGameData?.player
        this.player = this.physics.add.sprite(savedPosition?.x ?? 1090, savedPosition?.y ?? 1000, 'hero', 0)
        this.player.setDepth(1000)
        this.player.setCollideWorldBounds(true)
        this.player.body.setSize(18, 25)
        this.player.body.setOffset(7, 20)

        this.physics.add.collider(this.player, this.obstacles)
    },

    createWalkAnimations() {
        const directions = [
            { name: "down", start: 0},
            { name: "left", start: 3},
            { name: "right", start: 6},
            { name: "up", start: 9}
        ]

        directions.forEach(direction => {
            this.anims.create({key: `walk-${direction.name}`, frames: this.anims.generateFrameNumbers('hero', { start: direction.start, end: direction.start + 2}), frameRate: 8, repeat: -1})
        })
    },

    updatePlayerMovement() {
        let x = 0; let y = 0

        if (this.cursors.left.isDown || this.wasd.A.isDown) x = -1
        if (this.cursors.right.isDown || this.wasd.D.isDown) x = 1
        if (this.cursors.up.isDown || this.wasd.W.isDown) y = -1
        if (this.cursors.down.isDown || this.wasd.S.isDown) y = 1

        const movement = new Phaser.Math.Vector2(x,y).normalize().scale(SPEED)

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
    }
}
