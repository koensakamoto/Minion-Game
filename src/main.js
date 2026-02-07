// Main Phaser Game Configuration
const config = {
    type: Phaser.AUTO,
    width: 1920,
    height: 1080,
    parent: 'game',
    backgroundColor: '#87CEEB',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [
        TitleScene,
        Scene1,
        Scene2,
        Scene3,
        Scene4,
        Scene5,
        ProposalScene,
        CelebrationScene
    ]
};

// Create the game instance
const game = new Phaser.Game(config);

// Global game data (shared across scenes)
game.registry.set('playerName', 'Koen');
game.registry.set('girlfriendName', 'Karlee');
