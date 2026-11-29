export const worldTextureMethods = {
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
}
