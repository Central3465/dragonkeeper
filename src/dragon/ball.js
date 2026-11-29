import Phaser from "phaser"

export const ballMethods = {
    buildBall() {
        // the ball always exists so spawnDragon can show it, whether the dragon was just hatched or restored from a save
        this.ball = this.add.image(0, 0, "ball").setDepth(500).setVisible(false)
        this.ball.setData("type", "ball")
        this.ball.setData("name", "Ball")
        this.ballInFlight = false
        this.ballResting = false
        this.lastFetch = 0
    },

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
    },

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
