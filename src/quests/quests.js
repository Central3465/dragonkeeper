import Phaser from "phaser"
import { QUESTS, getQuestById, getNextQuest} from "../config/constants"

// defaults first, so a save written before quests existed (or a partial one) still gets every field
export function createQuestState(saved) {
    const state = {
        activeId: "first-harvest",
        chain: {},
        ...saved
    }

    // v3 or later saves already use the chain shape
    if (state.chain && typeof state.chain === "object" && Object.keys(state.chain).length > 0) { return state }

    // migrate legacy single save
    if (saved && (saved.accepted || saved.completed || saved.progress > 0)) {
        const legacyId = saved.id ?? "first-harvest"
        state.chain = {
            [legacyId]: {
                accepted: !!saved.accepted,
                completed: !!saved.completed,
                progress: saved.progress ?? 0
            }
        }
        state.activeId = saved.completed ? "the-smelly-fruit" : legacyId
    }
    return state
}

function freshQuestEntry() {
    return { accepted: false, completed: false, progress: 0}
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

    getActiveQuestDef() {
        if (!this.quest.activeId) return null
        return getQuestById(this.quest.activeId)
    },

    getQuestEntry(id) {
        if (!this.quest.chain[id]) this.quest.chain[id] = freshQuestEntry()
        return this.quest.chain[id]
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

    refreshQuestDialogue() {
        const def = this.getActiveQuestDef()

        if (!def) {
            this.questDialogue.setText("Batticus: I have nothing more to ask you, friend. The kingdom thanks you.\n\nPress ESC to closes."); return
        }

        const entry = this.getQuestEntry(def.id)
        let message 

        if (entry.completed) {
            message = def.doneText
        } else if (entry.accepted) {
            message = def.activeText.replace("{progress}", entry.progress).replace("{target}", def.target)
        } else {
            message = def.intro
        }
        this.questDialogue.setText(message + "\n\nPress ESC to close.")
    },

    acceptQuest() {
        const def = this.getActiveQuestDef()
        if (!def) return

        const entry = this.getQuestEntry(def.id)
        if (entry.accepted || entry.completed) return

        entry.accepted = true

        this.refreshQuestDialogue()
        this.refreshQuestUI()
        this.autoSave()
    },

    updateQuestProgress(kind = "dragonFruit") {
        const def = this.getActiveQuestDef()
        if (!def) return

        const entry = this.getQuestEntry(def.id)
        if (!entry.accepted || entry.completed) return
        
        const wanted = def.id === "the-smelly-fruit" ? "durian" : "dragonFruit"
        if (kind !== wanted) return

        entry.progress = Math.min(def.target, entry.progress + 1)

        if (entry.progress >= def.target) {
            this.completeQuest(def, entry)
        }

        this.refreshQuestUI()
        this.autoSave()
    },

    completeQuest(def, entry) {
        if (entry.completed) return
        entry.completed = true
        entry.accepted = false
        
        this.inventory.coins += def.reward.coins
        this.inventory.seeds += def.reward.seeds
        this.refreshInventory()

        this.showMessage(`Quest complete: ${def.title}! +${def.reward.coins} coins, +${def.reward.seeds} seeds`)

        this.advanceChain(def.id)
    },

    advanceChain(justCompletedId) {
        const next = getNextQuest(justCompletedId)
        this.quest.activeId = next ? next.id : null
        this.refreshQuestUI()
    },

    refreshQuestUI() {
        const def = this.getActiveQuestDef()

        if (!def) {
            this.questText.setText("Quests: All complete ✅"); return
        }

        const entry = this.getQuestEntry(def.id)

        if (entry.accepted) {
            this.questText.setText(`Quest: ${def.title}\n` + `Progress: ${entry.progress}/${def.target} ${def.objectiveLabel}`)
        } else {
            this.questText.setText(`Quest: Visit Batticus about "${def.title}"`)
        }
    }
}
