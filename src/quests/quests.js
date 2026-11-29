import Phaser from "phaser"

// defaults first, so a save written before quests existed (or a partial one) still gets every field
export function createQuestState(saved) {
    return {
        id: "first-harvest",
        accepted: false,
        completed: false,
        progress: 0,
        ...saved
    }
}

export const questMethods = {
    buildQuestBoard() {
        this.questBoard = this.add.rectangle(1370, 820, 55, 65, 0x795333)
        this.questBoard.setStrokeStyle(3, 0x51351f)
        this.questBoard.setDepth(821)
        this.questBoard.setData("type", "questBoard")

        this.add.text(1370, 770, "Quests", { fontSize: "15px", color: "#ffffff", fontStyle: "bold", backgroundColor: "#222222", padding: 5}).setOrigin(0.5).setDepth(822)
    },

    buildQuestPanel() {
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
    },

    bindQuestKeys() {
        this.questCloseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)

        this.questCloseKey.on("down", () => {
            if (this.questOpen) this.closeQuest()
        })

        this.questAcceptKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
        this.questAcceptKey.on("down", () => {
            if (this.questOpen) this.acceptQuest()
        })
    },

    openQuest() {
        this.questOpen = true

        this.prompt.setVisible(false)
        this.questPanel.setVisible(true)
        this.questDialogue.setVisible(true)

        this.refreshQuestDialogue()

        this.player.body.setVelocity(0,0)
    },

    closeQuest() {
        this.questOpen = false

        this.questPanel.setVisible(false)
        this.questDialogue.setVisible(false)
    },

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
    },

    acceptQuest() {
        if (this.quest.accepted || this.quest.completed) return

        this.quest.accepted = true

        this.refreshQuestDialogue()
        this.refreshQuestUI()
        this.autoSave()
    },

    updateQuestProgress() {
        if (!this.quest.accepted || this.quest.completed) return

        this.quest.progress = Math.min(3, this.quest.progress + 1)

        if (this.quest.progress >= 3) {
            this.completeQuest()
        }

        this.refreshQuestUI()
        this.autoSave()
    },

    completeQuest() {
        if (this.quest.completed) return

        this.quest.completed = true
        this.quest.accepted = false

        this.inventory.coins += 30
        this.inventory.seeds += 2

        this.refreshInventory()

        this.showMessage("Quest completed! +30 coins and +2 seeds!")
    },

    refreshQuestUI() {
        if (this.quest.completed) {
            this.questText.setText("Quest: First Harvest ✅")
        } else if (this.quest.accepted) {
            this.questText.setText(`Quest: Harvest Dragon Fruit\n` + `Progress: ${this.quest.progress}/3`)
        } else {
            this.questText.setText("Quest: Visit Batticus at the quest board")
        }
    }
}
