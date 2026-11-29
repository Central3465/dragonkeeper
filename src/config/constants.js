export const WORLD_WIDTH = 3000
export const WORLD_HEIGHT = 2000

// one full day/night cycle, in milliseconds
export const DAY_LENGTH = 120000

export const SAVE_KEY = "dragonkeeper-save-v1"

export const BASE_FARM_PLOTS = 6
export const PLOT_PRICE = 40
export const MAX_FARM_PLOTS = 24
export const PLOT_REFUND = 40

// quests
export const QUESTS = [
    {
        id: "first-harvest",
        giver: "Batticus",
        title: "First Harvest",
        objectiveLabel: "dragon fruit",
        target: 3,
        reward: { coins: 30, seeds: 2},
        intro: "Batticus: Hiya! I need three dragon fruits for an important event I need to attend to!\n\n" +
            "In return, I will give you 30 coins and 2 more dragon fruit seeds!\n\nPress ENTER to accept!",
        activeText: "Batticus: You have harvest {progress}/{target} dragon fruits so far. Keep going!",
        doneText: "Batticus: TYSM! Incredible work! You have already completed my challenge!"
    },
    {
        id: "the-smelly-fruit",
        giver: "Batticus",
        title: "The Smelly Fruit",
        objectiveLabel: "durian",
        target: 2,
        reward: { coins: 50, seeds: 3},
        intro: "Batticus: Back again! This time I need something... special. Two durians.\n\n" + 
            "Don't ask what for. I will give you 50 coins and 3 dragon fruit seeds!\n\nPress ENTER to accept!",
        activeText: "Batticus: You have gathered {progress}/{target} durians so far. The smell gets easier, I promise.",
        doneText: "Batticus: You actually did it! I owe you one. Or two. Or maybe three."
    }
]

export const getQuestById = id => QUESTS.find(q => q.id === id) ?? QUESTS[0]
export const getNextQuest = id => {
    const i = QUESTS.findIndex(q => q.id === id)
    return i >= 0 && i + 1 < QUESTS.length ? QUESTS[1+1] : null
}