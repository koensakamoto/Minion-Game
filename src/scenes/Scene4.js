// Scene 4: The Microbiology Lab (Microscope investigation)
class Scene4 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene4' });
    }

    preload() {
        // TODO: Load lab background, microscope, microorganisms, etc.
    }

    create() {
        const { width, height } = this.cameras.main;

        // Placeholder background
        this.add.rectangle(0, 0, width, height, 0xE8E8E8).setOrigin(0, 0);

        // Title
        this.add.text(width / 2, 60, 'SCENE 4: MICROBIOLOGY LAB', {
            fontSize: '36px',
            fontFamily: 'Arial Black',
            color: '#333333',
            stroke: '#FFF',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Temporary message
        this.add.text(width / 2, height / 2, 'Scene 4: Microbiology Lab\n(Coming Soon)\n\nClick to continue to Scene 5', {
            fontSize: '28px',
            fontFamily: 'Arial',
            color: '#333333',
            align: 'center'
        }).setOrigin(0.5);

        // Temporary click to continue
        this.input.once('pointerdown', () => {
            this.scene.start('Scene5');
        });
    }
}
