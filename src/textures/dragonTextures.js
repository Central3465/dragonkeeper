export const dragonTextureMethods = {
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
    },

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
    },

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
}
