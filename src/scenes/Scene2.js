// Scene 2: The Polluted Forest (Drag-and-drop waste sorting)
class Scene2 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene2' });
    }

    preload() {
        // TODO: Load forest background, trash items, bins, etc.
    }

    create() {
        const { width, height } = this.cameras.main;

        // Placeholder background
        this.add.rectangle(0, 0, width, height, 0x228B22).setOrigin(0, 0);

        // Title
        this.add.text(width / 2, 60, 'SCENE 2: POLLUTED FOREST', {
            fontSize: '36px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Temporary message
        this.add.text(width / 2, height / 2, 'Scene 2: Forest Cleanup\n(Coming Soon)\n\nClick to continue to Scene 3', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#FFFFFF',
            align: 'center'
        }).setOrigin(0.5);

        // Temporary click to continue
        this.input.once('pointerdown', () => {
            this.scene.start('Scene3');
        });
    }
}
