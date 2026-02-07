// Proposal Scene: The Big Question
class ProposalScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ProposalScene' });
    }

    preload() {
        // TODO: Load proposal assets
    }

    create() {
        const { width, height } = this.cameras.main;

        // Placeholder background
        this.add.rectangle(0, 0, width, height, 0xFFD700).setOrigin(0, 0);

        // Title
        this.add.text(width / 2, 100, 'MINION HAS A QUESTION!', {
            fontSize: '42px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5);

        // Minion speech
        this.add.text(width / 2, 200, 'Boss Koen has question for you!', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#000000',
            align: 'center'
        }).setOrigin(0.5);

        // The big question
        const question = this.add.text(width / 2, height / 2 - 50, 'Will you be my girlfriend?', {
            fontSize: '48px',
            fontFamily: 'Arial Black',
            color: '#FF1493',
            stroke: '#FFF',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);

        // YES button (big and obvious)
        const yesButton = this.add.rectangle(width / 2, height / 2 + 80, 200, 70, 0x00FF00);
        yesButton.setStrokeStyle(4, 0x000000);
        yesButton.setInteractive({ useHandCursor: true });

        const yesText = this.add.text(width / 2, height / 2 + 80, 'YES!', {
            fontSize: '36px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF'
        }).setOrigin(0.5);

        // NO button (small and will be slippery)
        const noButton = this.add.rectangle(width / 2, height / 2 + 170, 100, 40, 0x888888);
        noButton.setStrokeStyle(2, 0x000000);
        noButton.setInteractive({ useHandCursor: true });

        const noText = this.add.text(width / 2, height / 2 + 170, 'No', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#FFFFFF'
        }).setOrigin(0.5);

        // YES button effects
        yesButton.on('pointerover', () => {
            yesButton.setScale(1.1);
            yesText.setScale(1.1);
        });

        yesButton.on('pointerout', () => {
            yesButton.setScale(1);
            yesText.setScale(1);
        });

        yesButton.on('pointerdown', () => {
            this.scene.start('CelebrationScene');
        });

        // NO button - runs away when hovered
        noButton.on('pointerover', () => {
            // Make the no button jump to a random position
            const newX = Phaser.Math.Between(150, width - 150);
            const newY = Phaser.Math.Between(height / 2 + 50, height - 100);

            this.tweens.add({
                targets: [noButton, noText],
                x: newX,
                y: newY,
                duration: 300,
                ease: 'Power2'
            });
        });

        // Even clicking NO leads to asking again
        noButton.on('pointerdown', () => {
            // Minion sad reaction, then try again
            this.add.text(width / 2, height - 80, 'Minion sad... but will try again!', {
                fontSize: '20px',
                fontFamily: 'Arial',
                color: '#000000'
            }).setOrigin(0.5);

            this.time.delayedCall(2000, () => {
                this.scene.restart();
            });
        });
    }
}
