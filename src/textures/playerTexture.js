export const playerTextureMethods = {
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
}
