// Scene 3: The Ocean Cleanup (Matching organisms)
class Scene3 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene3' });
    }

    preload() {
        // TODO: Load ocean background, organisms, etc.
    }

    create() {
        const { width, height } = this.cameras.main;

        // Placeholder background
        this.add.rectangle(0, 0, width, height, 0x006994).setOrigin(0, 0);

        // Title
        this.add.text(width / 2, 60, 'SCENE 3: OCEAN CLEANUP', {
            fontSize: '36px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Temporary message
        this.add.text(width / 2, height / 2, 'Scene 3: Ocean Ecosystem\n(Coming Soon)\n\nClick to continue to Scene 4', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#FFFFFF',
            align: 'center'
        }).setOrigin(0.5);

        // Temporary click to continue
        this.input.once('pointerdown', () => {
            this.scene.start('Scene4');
        });
    }
}
