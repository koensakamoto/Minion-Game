// Celebration Scene: Victory!
class CelebrationScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CelebrationScene' });
    }

    preload() {
        // TODO: Load celebration assets, confetti, etc.
    }

    create() {
        const { width, height } = this.cameras.main;

        // Celebratory background
        this.add.rectangle(0, 0, width, height, 0xFFD700).setOrigin(0, 0);

        // Big celebration text
        const celebrationText = this.add.text(width / 2, height / 2 - 100, 'BANANAAAA! 🎉', {
            fontSize: '72px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#000',
            strokeThickness: 8
        }).setOrigin(0.5);

        // Make it bounce
        this.tweens.add({
            targets: celebrationText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Success message
        this.add.text(width / 2, height / 2 + 50, "She said YES!", {
            fontSize: '48px',
            fontFamily: 'Arial Black',
            color: '#FF1493',
            stroke: '#FFF',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Create confetti effect
        this.createConfetti(width, height);

        // Thank you message
        this.time.delayedCall(3000, () => {
            this.add.rectangle(0, 0, width, height, 0x000000, 0.7).setOrigin(0, 0);
            this.add.text(width / 2, height / 2, 'Thank you for playing!\n\n💛 Koen', {
                fontSize: '36px',
                fontFamily: 'Arial',
                color: '#FFFFFF',
                align: 'center'
            }).setOrigin(0.5);
        });
    }

    createConfetti(width, height) {
        // Simple particle confetti effect
        const colors = [0xFFD700, 0xFF69B4, 0x00FF00, 0x00BFFF, 0xFF6347];

        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(-height, 0);
            const color = colors[Phaser.Math.Between(0, colors.length - 1)];
            const size = Phaser.Math.Between(5, 15);

            const particle = this.add.circle(x, y, size, color);

            this.tweens.add({
                targets: particle,
                y: height + 50,
                angle: 360 * Phaser.Math.Between(1, 3),
                duration: Phaser.Math.Between(3000, 5000),
                ease: 'Linear',
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000)
            });
        }
    }
}
