// Scene 1: The Call to Action
class Scene1 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene1' });
        this.isTyping = false;
        this.typewriterEvent = null;
        this.currentAudio = null;
    }

    preload() {
        // Load Bogo image
        this.load.image('bogo', 'assets/images/props/bogo_photo.jpg');

        // Load voice audio files
        this.load.audio('phone_ring', 'assets/audio/sfx/phone_ring.mp3');
        this.load.audio('minion_oh_no', 'assets/audio/sfx/minion_oh_no.mp3');
        this.load.audio('minion_bello', 'assets/audio/sfx/minion_bello.mp3');
        this.load.audio('minion_ohhh', 'assets/audio/sfx/minion_ohhh.mp3');
        this.load.audio('gru_mission', 'assets/audio/sfx/gru_mission.mp3');
        this.load.audio('gru_environment', 'assets/audio/sfx/gru_environment.mp3');
        this.load.audio('gru_scientists', 'assets/audio/sfx/gru_scientists.mp3');
        this.load.audio('gru_forest', 'assets/audio/sfx/gru_forest.mp3');

        // TODO: Load other assets once we have them
        // this.load.image('scene1_bg', 'assets/images/backgrounds/scene1_livingroom.png');
        // this.load.image('minion', 'assets/images/minion/minion_sitting.png');
        // this.load.image('eiffel_partial', 'assets/images/props/eiffel_partial.png');
    }

    create() {
        const { width, height } = this.cameras.main;

        // Smooth fade in from title screen
        this.cameras.main.fadeIn(500, 0, 0, 0);

        // Enhanced background with gradient
        this.createEnhancedBackground(width, height);

        // Living Room Setup with better visuals
        this.createLivingRoomElements(width, height);

        // Dialogue System Setup
        this.currentDialogueIndex = 0;
        this.dialogueSequence = [
            { speaker: 'Minion', text: 'Oh no! Planet in trouble!', color: '#FFD700', type: 'minion', audio: 'minion_oh_no' },
            { speaker: 'Phone', text: '*RING RING*', color: '#FFFFFF', type: 'system', audio: 'phone_ring' },
            { speaker: 'Gru', text: "Minion! I need your help with a very important mission!", color: '#00BFFF', type: 'gru', audio: 'gru_mission' },
            { speaker: 'Minion', text: 'Bello! Me ready!', color: '#FFD700', type: 'minion', audio: 'minion_bello' },
            { speaker: 'Gru', text: "The environment needs saving... and someone very special is already working on this.", color: '#00BFFF', type: 'gru', audio: 'gru_environment' },
            { speaker: 'Gru', text: "You must learn from the best scientists!", color: '#00BFFF', type: 'gru', audio: 'gru_scientists' },
            { speaker: 'Minion', text: 'Ohhh! Where me start?', color: '#FFD700', type: 'minion', audio: 'minion_ohhh' },
            { speaker: 'Gru', text: 'Follow the clues, Minion. Start with the forest!', color: '#00BFFF', type: 'gru', audio: 'gru_forest' }
        ];

        // Create enhanced dialogue UI
        this.createDialogueUI(width, height);

        // Start dialogue sequence with delay
        this.time.delayedCall(500, () => {
            this.playNextDialogue();
        });

        // Make scene clickable to advance dialogue
        this.input.on('pointerdown', () => {
            if (this.isTyping) {
                // Skip typewriter effect
                this.completeTypewriter();
            } else {
                this.playNextDialogue();
            }
        });
    }

    createEnhancedBackground(width, height) {
        // Realistic wall with texture
        const bgGraphics = this.add.graphics();

        // Base wall color - warm beige
        bgGraphics.fillGradientStyle(0xE8D5B7, 0xE8D5B7, 0xC9B89A, 0xC9B89A, 1);
        bgGraphics.fillRect(0, 0, width, height);

        // Add subtle wall texture with noise pattern
        for (let i = 0; i < 200; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height);
            const size = Phaser.Math.Between(1, 3);
            bgGraphics.fillStyle(0xD4C4A8, Phaser.Math.FloatBetween(0.1, 0.3));
            bgGraphics.fillCircle(x, y, size);
        }

        // Floor section - hardwood effect
        const floorY = height * 0.65;
        const floorGraphics = this.add.graphics();
        floorGraphics.fillGradientStyle(0x8B6F47, 0x8B6F47, 0x6B5437, 0x6B5437, 1);
        floorGraphics.fillRect(0, floorY, width, height - floorY);

        // Wood grain lines
        for (let i = 0; i < 15; i++) {
            const y = floorY + (i * 30);
            floorGraphics.lineStyle(2, 0x5D4427, 0.3);
            floorGraphics.beginPath();
            floorGraphics.moveTo(0, y);
            floorGraphics.lineTo(width, y);
            floorGraphics.strokePath();

            // Vertical wood planks
            const x = i * 60;
            floorGraphics.lineStyle(1, 0x5D4427, 0.2);
            floorGraphics.beginPath();
            floorGraphics.moveTo(x, floorY);
            floorGraphics.lineTo(x, height);
            floorGraphics.strokePath();
        }

        // Decorative rug - anchors center floor space
        const rugContainer = this.add.container(width / 2, height * 0.694);
        rugContainer.setDepth(1); // Just above floor

        const rugBase = this.add.graphics();
        // Main rug body - warm rust/orange color
        rugBase.fillStyle(0xA85232, 1);
        rugBase.fillRect(-400, -100, 800, 200);

        // Rug pattern - geometric stripes
        rugBase.fillStyle(0x8B3A1F, 0.8);
        rugBase.fillRect(-400, -90, 800, 30);
        rugBase.fillRect(-400, -30, 800, 30);
        rugBase.fillRect(-400, 30, 800, 30);

        // Rug border
        rugBase.lineStyle(5, 0x6B2A0F, 1);
        rugBase.strokeRect(-400, -100, 800, 200);

        // Fringe on edges
        rugBase.lineStyle(2, 0x8B3A1F, 0.7);
        for (let i = -400; i < 400; i += 20) {
            rugBase.beginPath();
            rugBase.moveTo(i, -100);
            rugBase.lineTo(i, -115);
            rugBase.strokePath();

            rugBase.beginPath();
            rugBase.moveTo(i, 100);
            rugBase.lineTo(i, 115);
            rugBase.strokePath();
        }

        rugContainer.add(rugBase);

        // Realistic vignette with gradient
        const vignetteGraphics = this.add.graphics();

        // Top vignette
        vignetteGraphics.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.4, 0.4, 0, 0);
        vignetteGraphics.fillRect(0, 0, width, 80);

        // Bottom vignette
        vignetteGraphics.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, 0.3, 0.3);
        vignetteGraphics.fillRect(0, height - 80, width, 80);

        // Side vignettes
        vignetteGraphics.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.25, 0, 0.25, 0);
        vignetteGraphics.fillRect(0, 0, 100, height);
        vignetteGraphics.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0.25, 0, 0.25);
        vignetteGraphics.fillRect(width - 100, 0, 100, height);

        // Ceiling light glow effect
        const lightGlow = this.add.graphics();
        lightGlow.fillStyle(0xFFFAE6, 0.15);
        lightGlow.fillCircle(width / 2, -50, 300);

        // Atmospheric depth - distant wall slightly hazier
        const atmosphericHaze = this.add.graphics();
        atmosphericHaze.fillGradientStyle(0xE8D5B7, 0xE8D5B7, 0xE8D5B7, 0xE8D5B7, 0.15, 0.15, 0, 0);
        atmosphericHaze.fillRect(0, 0, width, height * 0.4); // Top 40% of screen
        atmosphericHaze.setDepth(6);
    }

    createDialogueUI(width, height) {
        // Container raised 20px to give room for the badge tab above
        this.dialogueContainer = this.add.container(0, height - 230);

        // Box anchor coords (used throughout)
        const bx = 35, by = -5, bw = width - 70, bh = 180;
        const boxCX = width / 2, boxCY = by + bh / 2; // center

        // Ambient outer glow
        const outerGlow = this.add.rectangle(boxCX, boxCY, bw + 30, bh + 28, 0xFFE135, 0.07);

        // Drop shadows for depth
        const boxShadowDeep = this.add.rectangle(boxCX + 7, boxCY + 5, bw + 10, bh + 8, 0x000000, 0.55);
        const boxShadowMid  = this.add.rectangle(boxCX + 3, boxCY + 2, bw + 5,  bh + 4, 0x000000, 0.3);

        // Gradient background (dark blue-tinted layers)
        const dialogueBoxBase = this.add.rectangle(boxCX, boxCY,          bw,     bh,      0x05050d, 1);
        this.dialogueBox      = this.add.rectangle(boxCX, boxCY,          bw - 2, bh - 2,  0x0e0e1c, 0.98);
        this.dialogueBox.setInteractive({ useHandCursor: true });
        const gradientMid     = this.add.rectangle(boxCX, boxCY - 12,     bw - 6, bh * 0.5, 0x161626, 0.65);
        const gradientBottom  = this.add.rectangle(boxCX, by + bh - 22,   bw - 6, 44,       0x050510, 0.75);

        // Subtle inner top-edge shine
        const innerHighlight = this.add.rectangle(boxCX, by + 10, bw - 16, 16, 0x22224a, 0.5);

        // Triple gold border
        const borderOuter = this.add.graphics();
        borderOuter.lineStyle(3, 0xB8860B, 0.9);
        borderOuter.strokeRect(bx, by, bw, bh);

        const borderInner = this.add.graphics();
        borderInner.lineStyle(2.5, 0xFFD700, 1);
        borderInner.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);

        const borderAccent = this.add.graphics();
        borderAccent.lineStyle(1, 0xFFE873, 0.5);
        borderAccent.strokeRect(bx + 5, by + 5, bw - 10, bh - 10);

        // Left accent bar — color updates per speaker in playNextDialogue
        this.leftAccentBar = this.add.rectangle(bx + 7, boxCY, 4, bh - 16, 0xFFD700, 1);

        // Corner accent squares
        const cs = 7;
        const cornerTL = this.add.rectangle(bx + cs / 2,      by + cs / 2,      cs, cs, 0xFFD700, 1);
        const cornerTR = this.add.rectangle(bx + bw - cs / 2, by + cs / 2,      cs, cs, 0xFFD700, 1);
        const cornerBL = this.add.rectangle(bx + cs / 2,      by + bh - cs / 2, cs, cs, 0xFFD700, 1);
        const cornerBR = this.add.rectangle(bx + bw - cs / 2, by + bh - cs / 2, cs, cs, 0xFFD700, 1);

        // Speaker badge as a tab that straddles the top border
        const badgeX = bx + 12, badgeW = 230, badgeH = 48;
        const badgeY = by - 36; // sits 36px above box top, bottom merges with box

        this.speakerBgShadow = this.add.graphics();
        this.speakerBgShadow.fillStyle(0x000000, 0.45);
        this.speakerBgShadow.fillRoundedRect(badgeX + 3, badgeY + 4, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        this.speakerBg = this.add.graphics();
        this.speakerBg.fillStyle(0xFFD700, 1);
        this.speakerBg.fillRoundedRect(badgeX, badgeY, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        this.speakerBgHighlight = this.add.graphics();
        this.speakerBgHighlight.fillStyle(0xFFFFFF, 0.32);
        this.speakerBgHighlight.fillRoundedRect(badgeX + 4, badgeY + 4, badgeW - 8, 16, 7);

        this.speakerBgBorder = this.add.graphics();
        this.speakerBgBorder.lineStyle(2, 0x8B6914, 1);
        this.speakerBgBorder.strokeRoundedRect(badgeX, badgeY, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        this.speakerText = this.add.text(badgeX + badgeW / 2, badgeY + badgeH / 2, '', {
            fontSize: '21px',
            fontFamily: 'Arial Black',
            color: '#1a0a02',
            stroke: '#FFE873',
            strokeThickness: 1.5
        }).setOrigin(0.5);

        // Dialogue text
        this.dialogueText = this.add.text(boxCX, boxCY + 10, '', {
            fontSize: '25px',
            fontFamily: 'Arial',
            color: '#F2F2F2',
            align: 'center',
            wordWrap: { width: width - 140 },
            lineSpacing: 11,
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        // Continue indicator — centered at bottom of box with pill background
        const ciY = by + bh - 32;

        this.continueIndicatorBg = this.add.graphics();
        this.continueIndicatorBg.fillStyle(0x000000, 0.5);
        this.continueIndicatorBg.fillRoundedRect(boxCX - 125, ciY - 15, 250, 32, 6);
        this.continueIndicatorBg.setAlpha(0);

        this.continueIndicator = this.add.text(boxCX, ciY, '▼  click to continue', {
            fontSize: '20px',
            fontFamily: 'Arial',
            fontStyle: 'italic',
            color: '#FFE135',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setAlpha(0);

        this.continueGlow = this.add.circle(boxCX, ciY, 8, 0xFFE135, 0);
        this.continueGlow.setDepth(-1);

        // Add all to container
        this.dialogueContainer.add([
            outerGlow, boxShadowDeep, boxShadowMid,
            dialogueBoxBase, this.dialogueBox, gradientMid, gradientBottom,
            innerHighlight,
            borderOuter, borderInner, borderAccent,
            this.leftAccentBar,
            cornerTL, cornerTR, cornerBL, cornerBR,
            this.speakerBgShadow, this.speakerBg, this.speakerBgHighlight, this.speakerBgBorder,
            this.speakerText,
            this.dialogueText,
            this.continueIndicatorBg, this.continueGlow, this.continueIndicator
        ]);

        this.dialogueContainer.setDepth(30); // Above all room elements
        this.dialogueContainer.setAlpha(0);

        // Smooth fade in
        this.tweens.add({
            targets: this.dialogueContainer,
            alpha: 1,
            duration: 600,
            ease: 'Power2'
        });
    }

    createLivingRoomElements(width, height) {
        // Room elements container
        const room = this.add.container(0, 0);

        // Realistic TV with depth and reflection (positioned slightly left of center)
        const tvContainer = this.add.container(width * 0.45, height * 0.315);

        // TV Stand with 3D effect
        const standShadow = this.add.rectangle(0, 118, 340, 35, 0x000000, 0.3);
        const standBase = this.add.rectangle(0, 115, 120, 25, 0x1a1a1a);
        const standNeck = this.add.rectangle(0, 105, 40, 15, 0x2a2a2a);

        // TV back shadow (extends left-down from upper-right light source)
        const tvBackShadow = this.add.rectangle(-3, 3, 325, 220, 0x000000, 0.4);

        // TV frame layers for 3D depth
        const tvFrameBack = this.add.rectangle(0, 0, 325, 220, 0x0a0a0a);
        const tvFrameSide = this.add.rectangle(2, 2, 325, 220, 0x1a1a1a);
        const tvFrame = this.add.rectangle(0, 0, 320, 215, 0x2a2a2a);
        tvFrame.setStrokeStyle(2, 0x000000, 0.8);

        // TV bezel (inner frame)
        const tvBezel = this.add.rectangle(0, 0, 310, 205, 0x1a1a1a);

        // TV screen with realistic glow
        const screenGlow = this.add.rectangle(0, 0, 315, 210, 0x003366, 0.4);
        const tvScreen = this.add.rectangle(0, 0, 300, 195, 0x001a33);

        // Screen reflection overlay
        const reflection = this.add.graphics();
        reflection.fillStyle(0xffffff, 0.08);
        reflection.fillRoundedRect(-130, -85, 100, 160, 5);

        // Screen content with better styling
        const newsBar = this.add.rectangle(0, -72, 285, 37, 0x990000);
        const newsText = this.add.text(0, -70, 'BREAKING NEWS', {
            fontSize: '18px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        const newsContent = this.add.text(0, 10, 'POLLUTION CRISIS!\nCLIMATE EMERGENCY!\nPlanet Needs Heroes!', {
            fontSize: '16px',
            fontFamily: 'Arial',
            fontStyle: 'bold',
            color: '#FFE135',
            align: 'center',
            lineSpacing: 6,
            stroke: '#001a33',
            strokeThickness: 3
        }).setOrigin(0.5);

        // Power indicator LED
        const powerLED = this.add.circle(130, 90, 3, 0x00FF00, 0.9);
        this.tweens.add({
            targets: powerLED,
            alpha: 0.4,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Add all TV components to container
        tvContainer.add([standShadow, standBase, standNeck, tvBackShadow, tvFrameBack,
                        tvFrameSide, tvFrame, tvBezel, screenGlow, tvScreen, reflection,
                        newsBar, newsText, newsContent, powerLED]);
        tvContainer.setDepth(12); // Midground layer

        // News text blinking
        this.tweens.add({
            targets: newsText,
            alpha: 0.6,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        // Screen flicker effect
        this.tweens.add({
            targets: tvScreen,
            alpha: 0.95,
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Realistic coffee table with wood grain (aligned with TV for vertical stability)
        const tableContainer = this.add.container(width * 0.45, height / 2 + 80);

        // Floor shadow (extends left from upper-right light source)
        const tableShadow = this.add.ellipse(-10, 50, 300, 45, 0x000000, 0.35);

        // Table legs (front two visible)
        const legLeft = this.add.graphics();
        legLeft.fillStyle(0x5D3F1A, 1);
        legLeft.fillRect(-100, -15, 18, 70);
        legLeft.fillStyle(0x4A3010, 0.5);
        legLeft.fillRect(-100, -15, 6, 70);

        const legRight = this.add.graphics();
        legRight.fillStyle(0x5D3F1A, 1);
        legRight.fillRect(82, -15, 18, 70);
        legRight.fillStyle(0x4A3010, 0.5);
        legRight.fillRect(82, -15, 6, 70);

        // Table base/sides with 3D perspective
        const tableSide = this.add.graphics();
        tableSide.fillStyle(0x5D3F1A, 1);
        tableSide.fillRect(-135, -20, 270, 25);
        tableSide.fillStyle(0x4A3010, 0.6);
        tableSide.fillRect(-135, -20, 270, 10);

        // Table top with wood texture
        const tableTop = this.add.graphics();
        // Base wood color
        tableTop.fillStyle(0x8B5A3C, 1);
        tableTop.fillRect(-135, -35, 270, 18);

        // Wood grain pattern
        tableTop.lineStyle(1, 0x6B4423, 0.4);
        for (let i = 0; i < 20; i++) {
            const y = -35 + Math.random() * 18;
            tableTop.beginPath();
            tableTop.moveTo(-135, y);
            tableTop.lineTo(135, y);
            tableTop.strokePath();
        }

        // Vertical grain lines
        tableTop.lineStyle(1.5, 0x5D3F1A, 0.3);
        for (let i = 0; i < 5; i++) {
            const x = -120 + i * 60;
            tableTop.beginPath();
            tableTop.moveTo(x, -35);
            tableTop.lineTo(x, -17);
            tableTop.strokePath();
        }

        // Top edge highlight
        tableTop.fillStyle(0xA67C52, 0.8);
        tableTop.fillRect(-135, -35, 270, 4);

        // Front edge shadow
        tableTop.fillStyle(0x4A3010, 0.5);
        tableTop.fillRect(-135, -19, 270, 2);

        tableContainer.add([tableShadow, legLeft, legRight, tableSide, tableTop]);
        tableContainer.setDepth(15); // Midground layer

        // Realistic wooden shelf (repositioned for better balance)
        const shelfContainer = this.add.container(280, 180);

        // Shelf shadow on wall (extends slightly left-down)
        const shelfShadow = this.add.rectangle(-2, 12, 145, 20, 0x000000, 0.2);

        // Shelf depth (side visible)
        const shelfSide = this.add.rectangle(0, 0, 140, 20, 0x6B4423);

        // Shelf top surface
        const shelfTop = this.add.rectangle(0, -8, 140, 10, 0x8B5A3C);

        // Wood grain lines
        const shelfGrain = this.add.graphics();
        shelfGrain.lineStyle(1, 0x6B4423, 0.3);
        for (let i = 0; i < 8; i++) {
            const y = -8 + Math.random() * 10;
            shelfGrain.beginPath();
            shelfGrain.moveTo(-70, y);
            shelfGrain.lineTo(70, y);
            shelfGrain.strokePath();
        }

        // Front edge highlight
        const shelfEdge = this.add.rectangle(0, -13, 140, 3, 0xA67C52);

        // Shelf border
        const shelfBorder = this.add.graphics();
        shelfBorder.lineStyle(1.5, 0x5D3F1A, 0.8);
        shelfBorder.strokeRect(-70, -13, 140, 18);

        shelfContainer.add([shelfShadow, shelfSide, shelfTop, shelfGrain, shelfEdge, shelfBorder]);
        shelfContainer.setDepth(8); // Background layer

        // Window on right wall - creates depth and fills space
        const windowContainer = this.add.container(1450, 250);
        windowContainer.setDepth(7); // Behind furniture

        // Window frame (dark wood)
        const windowFrame = this.add.rectangle(0, 0, 200, 280, 0x4A3010);

        // Window panes (4 panes in grid)
        const windowGlass1 = this.add.rectangle(-45, -65, 80, 110, 0x87CEEB, 0.6);
        const windowGlass2 = this.add.rectangle(45, -65, 80, 110, 0x87CEEB, 0.6);
        const windowGlass3 = this.add.rectangle(-45, 65, 80, 110, 0x87CEEB, 0.6);
        const windowGlass4 = this.add.rectangle(45, 65, 80, 110, 0x87CEEB, 0.6);

        // Window crossbars
        const crossbarH = this.add.rectangle(0, 0, 200, 8, 0x3a2410);
        const crossbarV = this.add.rectangle(0, 0, 8, 280, 0x3a2410);

        // Subtle curtain on left side
        const curtain = this.add.graphics();
        curtain.fillStyle(0xC9B89A, 0.7);
        curtain.fillRect(-120, -140, 40, 280);

        // Sunlight glow through window
        const sunlight = this.add.ellipse(45, -65, 100, 130, 0xFFFAE6, 0.3);

        windowContainer.add([windowFrame, windowGlass1, windowGlass2, windowGlass3,
                            windowGlass4, crossbarH, crossbarV, curtain, sunlight]);

        // Gentle light flicker animation
        this.tweens.add({
            targets: sunlight,
            alpha: 0.4,
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Framed photo of Bogo (wooden frame style matching Scene 5)
        const bogoContainer = this.add.container(280, 155);

        // Drop shadow
        const bogoFrameShadow = this.add.rectangle(4, 4, 156, 126, 0x000000, 0.15);

        // Wooden frame
        const frameOuter = this.add.rectangle(0, 0, 156, 126, 0x8B5A2B);
        frameOuter.setStrokeStyle(3, 0x6B3A10, 1);

        // Bogo image
        const bogoImage = this.add.image(0, 0, 'bogo');
        bogoImage.setDisplaySize(140, 110);

        bogoContainer.add([bogoFrameShadow, frameOuter, bogoImage]);
        bogoContainer.setDepth(9); // Background layer

        // Realistic Minion character with detailed shading (positioned at right-third intersection)
        const minionContainer = this.add.container(width * 0.667, height * 0.537);
        minionContainer.setScale(1.0); // Increased size - secondary focus character

        // Shadow on floor
        const minionShadow = this.add.ellipse(-5, 100, 90, 14, 0x000000, 0.3);

        // Legs - denim blue (overalls covering legs), visible below body
        const minionLegLeft = this.add.rectangle(-16, 69, 15, 17, 0x7AADDB, 1);
        const minionLegRight = this.add.rectangle(16, 69, 15, 17, 0x7AADDB, 1);

        // Black boots
        const bootLeft = this.add.ellipse(-18, 83, 26, 19, 0x111111, 1);
        const bootRight = this.add.ellipse(18, 83, 26, 19, 0x111111, 1);

        // Minion body - pill/capsule shape (taller than wide)
        const bodyBack = this.add.ellipse(0, -3, 90, 118, 0xD4B81E, 1);
        const bodyMain = this.add.ellipse(0, -3, 86, 114, 0xFFE135, 1);
        const bodyShadow = this.add.ellipse(-20, -1, 28, 108, 0xD4A01E, 0.6);
        const bodyHighlight = this.add.ellipse(18, -8, 24, 88, 0xFFF9C4, 0.45);
        const bodyShine = this.add.ellipse(22, -22, 14, 44, 0xFFFFDD, 0.55);

        // Hair - tight cluster of spikes on top of head (canonical Minion style)
        const hairGraphics = this.add.graphics();
        hairGraphics.fillStyle(0x111111, 1);

        // Small base connecting all spikes to the scalp
        hairGraphics.fillRect(-9, -63, 18, 5);

        // Left spike (shortest, tilts slightly left)
        hairGraphics.beginPath();
        hairGraphics.moveTo(-9, -61);
        hairGraphics.lineTo(-10, -73);
        hairGraphics.lineTo(-4, -61);
        hairGraphics.closePath();
        hairGraphics.fillPath();

        // Center spike (tallest, straight up)
        hairGraphics.beginPath();
        hairGraphics.moveTo(-4, -61);
        hairGraphics.lineTo(-1, -79);
        hairGraphics.lineTo(4, -61);
        hairGraphics.closePath();
        hairGraphics.fillPath();

        // Right spike (same height as left, tilts slightly right)
        hairGraphics.beginPath();
        hairGraphics.moveTo(4, -61);
        hairGraphics.lineTo(10, -73);
        hairGraphics.lineTo(9, -61);
        hairGraphics.closePath();
        hairGraphics.fillPath();

        // Overalls - curved polygon following the body's elliptical contour
        // Body half-width at y=20 is ~39px, tapering to ~0 at y=54 (body bottom)
        const overallsGraphics = this.add.graphics();

        // Outer/dark border layer
        // Sides taper with body to ~y=48, then drop straight down as leg tubes.
        // This prevents the "pinch" that occurs when following the body all the way to its narrow bottom.
        overallsGraphics.fillStyle(0x4A7AA0, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-41, 20);
        overallsGraphics.lineTo(41, 20);
        overallsGraphics.lineTo(39, 27);   // right side tapers with body curve
        overallsGraphics.lineTo(35, 34);
        overallsGraphics.lineTo(29, 42);
        overallsGraphics.lineTo(22, 48);   // stop taper here — matches body width
        overallsGraphics.lineTo(22, 76);   // straight down right leg tube
        overallsGraphics.lineTo(7, 76);    // crotch bottom right
        overallsGraphics.lineTo(7, 57);    // crotch inner right
        overallsGraphics.lineTo(-7, 57);   // crotch inner left
        overallsGraphics.lineTo(-7, 76);   // crotch bottom left
        overallsGraphics.lineTo(-22, 76);  // left leg bottom
        overallsGraphics.lineTo(-22, 48);  // straight up left leg tube
        overallsGraphics.lineTo(-29, 42);  // resume body taper
        overallsGraphics.lineTo(-35, 34);
        overallsGraphics.lineTo(-39, 27);
        overallsGraphics.closePath();
        overallsGraphics.fillPath();

        // Main lighter blue fill (inset ~2px)
        overallsGraphics.fillStyle(0x7AADDB, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-39, 21);
        overallsGraphics.lineTo(39, 21);
        overallsGraphics.lineTo(37, 28);
        overallsGraphics.lineTo(33, 35);
        overallsGraphics.lineTo(27, 43);
        overallsGraphics.lineTo(20, 49);   // taper stops
        overallsGraphics.lineTo(20, 75);   // straight down right leg
        overallsGraphics.lineTo(8, 75);
        overallsGraphics.lineTo(8, 58);
        overallsGraphics.lineTo(-8, 58);
        overallsGraphics.lineTo(-8, 75);
        overallsGraphics.lineTo(-20, 75);
        overallsGraphics.lineTo(-20, 49);  // straight up left leg
        overallsGraphics.lineTo(-27, 43);  // resume taper
        overallsGraphics.lineTo(-33, 35);
        overallsGraphics.lineTo(-37, 28);
        overallsGraphics.closePath();
        overallsGraphics.fillPath();

        // Left side shadow for roundness
        overallsGraphics.fillStyle(0x5B8DB8, 0.45);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-39, 21);
        overallsGraphics.lineTo(-5, 21);
        overallsGraphics.lineTo(-5, 57);
        overallsGraphics.lineTo(-8, 58);
        overallsGraphics.lineTo(-8, 75);
        overallsGraphics.lineTo(-20, 75);
        overallsGraphics.lineTo(-20, 49);
        overallsGraphics.lineTo(-27, 43);
        overallsGraphics.lineTo(-33, 35);
        overallsGraphics.lineTo(-37, 28);
        overallsGraphics.closePath();
        overallsGraphics.fillPath();

        // Right highlight
        overallsGraphics.fillStyle(0x9DC4E8, 0.30);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(8, 21);
        overallsGraphics.lineTo(38, 21);
        overallsGraphics.lineTo(37, 28);
        overallsGraphics.lineTo(33, 35);
        overallsGraphics.lineTo(25, 44);
        overallsGraphics.lineTo(15, 49);
        overallsGraphics.lineTo(8, 44);
        overallsGraphics.closePath();
        overallsGraphics.fillPath();

        // Top edge dark separator between face and overalls
        overallsGraphics.lineStyle(3, 0x2a2a2a, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-41, 20);
        overallsGraphics.lineTo(41, 20);
        overallsGraphics.strokePath();

        // Straps - angled outward to wrap over the rounded shoulders
        // Bottom attaches to bib, top splays out toward body edge
        const strapGraphics = this.add.graphics();
        strapGraphics.fillStyle(0x5B8DB8, 1);

        // Left strap - fans out to cover the full shoulder width
        strapGraphics.beginPath();
        strapGraphics.moveTo(-18, 20);   // inner bottom (bib)
        strapGraphics.lineTo(-27, 20);   // outer bottom (bib)
        strapGraphics.lineTo(-44, -5);   // outer top (shoulder edge)
        strapGraphics.lineTo(-33, -5);   // inner top (shoulder)
        strapGraphics.closePath();
        strapGraphics.fillPath();

        // Right strap (mirror)
        strapGraphics.beginPath();
        strapGraphics.moveTo(18, 20);    // inner bottom (bib)
        strapGraphics.lineTo(27, 20);    // outer bottom (bib)
        strapGraphics.lineTo(44, -5);    // outer top (shoulder edge)
        strapGraphics.lineTo(33, -5);    // inner top (shoulder)
        strapGraphics.closePath();
        strapGraphics.fillPath();

        // Strap buttons at bib connection
        const buttonLeft = this.add.circle(-23, 21, 4, 0x1a1a1a);
        const buttonLeftHighlight = this.add.circle(-22, 20, 2, 0x4a4a4a);
        const buttonRight = this.add.circle(23, 21, 4, 0x1a1a1a);
        const buttonRightHighlight = this.add.circle(24, 20, 2, 0x4a4a4a);

        // Pocket
        const pocket = this.add.rectangle(0, 48, 28, 14, 0x5B8DB8, 1);
        const pocketTop = this.add.rectangle(0, 41, 28, 3, 0x4a7aa0, 1);

        // Goggles - single eye (Stuart-style), centered on upper face
        const goggleStrap = this.add.rectangle(0, -24, 76, 7, 0x1a1a1a, 1);
        const goggleFrameOuter = this.add.circle(0, -24, 22, 0x2a2a2a, 1);
        const goggleFrame = this.add.circle(0, -24, 20, 0x888888, 1);
        const goggleLens = this.add.circle(0, -24, 17, 0xE8F4F8, 1);
        const lensReflection = this.add.circle(-5, -28, 7, 0xFFFFFF, 0.7);
        const lensReflection2 = this.add.circle(6, -20, 4, 0xFFFFFF, 0.4);

        // Pupil and iris
        const iris = this.add.circle(2, -23, 10, 0x4A2810, 1);
        const pupil = this.add.circle(3, -22, 6, 0x000000, 1);
        const pupilHighlight = this.add.circle(5, -24, 2, 0xFFFFFF, 0.9);

        // Mouth - smile centered in the chin gap (goggle bottom y=-4, overalls top y=20)
        // Center at y=8 puts the arc midpoint in the face gap with room above and below
        const mouthGraphics = this.add.graphics();
        mouthGraphics.lineStyle(3.5, 0x1a1a1a, 1);
        mouthGraphics.beginPath();
        mouthGraphics.arc(0, 4, 9, 0.2, Math.PI - 0.2, false);
        mouthGraphics.strokePath();

        // Arms - rendered BEHIND the body in z-order so the body naturally
        // covers the inner edges, creating an organic shoulder connection with no joint visible.
        const armGraphics = this.add.graphics();

        // Left arm
        armGraphics.fillStyle(0xD4B81E, 1);          // dark border
        armGraphics.fillEllipse(-44, 15, 24, 40);
        armGraphics.fillStyle(0xFFE135, 1);           // main yellow
        armGraphics.fillEllipse(-43, 14, 22, 38);
        armGraphics.fillStyle(0xD4A01E, 0.55);        // outer shadow
        armGraphics.fillEllipse(-50, 16, 10, 36);
        armGraphics.fillStyle(0xFFF9C4, 0.4);         // inner highlight
        armGraphics.fillEllipse(-38, 11, 8, 24);

        // Right arm
        armGraphics.fillStyle(0xD4B81E, 1);
        armGraphics.fillEllipse(44, 15, 24, 40);
        armGraphics.fillStyle(0xFFE135, 1);
        armGraphics.fillEllipse(43, 14, 22, 38);
        armGraphics.fillStyle(0xFFF9C4, 0.45);        // outer highlight (right side lit)
        armGraphics.fillEllipse(50, 11, 10, 30);
        armGraphics.fillStyle(0xD4A01E, 0.4);         // inner shadow
        armGraphics.fillEllipse(38, 16, 8, 34);

        // Black gloves — at arm bottom (arm center y=14, height 38 → bottom ~y=33)
        const gloveLeft = this.add.ellipse(-44, 34, 22, 18, 0x111111, 1);
        const gloveLeftShine = this.add.ellipse(-42, 31, 8, 6, 0x444444, 0.7);
        const gloveRight = this.add.ellipse(44, 34, 22, 18, 0x111111, 1);
        const gloveRightShine = this.add.ellipse(46, 31, 8, 6, 0x444444, 0.7);

        // Add all parts to container
        minionContainer.add([
            minionShadow,
            minionLegLeft, minionLegRight,
            bootLeft, bootRight,
            armGraphics,
            bodyBack, bodyMain, bodyShadow, bodyHighlight, bodyShine,
            hairGraphics,
            overallsGraphics,
            strapGraphics, buttonLeft, buttonLeftHighlight, buttonRight, buttonRightHighlight,
            pocket, pocketTop,
            goggleStrap, goggleFrameOuter, goggleFrame, goggleLens,
            lensReflection, lensReflection2, iris, pupil, pupilHighlight,
            mouthGraphics,
            gloveLeft, gloveLeftShine, gloveRight, gloveRightShine
        ]);
        minionContainer.setDepth(25); // Foreground layer - most prominent character

        // Breathing animation
        this.tweens.add({
            targets: minionContainer,
            scaleY: 1.03,
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Subtle eye blinking
        this.time.addEvent({
            delay: 3000,
            callback: () => {
                this.tweens.add({
                    targets: [goggleLens, lensReflection, lensReflection2, iris, pupil, pupilHighlight],
                    scaleY: 0.1,
                    duration: 100,
                    yoyo: true,
                    ease: 'Power2'
                });
            },
            loop: true
        });

        // Potted plant - right corner ground element
        const plantContainer = this.add.container(1650, 650);
        plantContainer.setDepth(11);

        // Shadow on floor
        const plantShadow = this.add.ellipse(0, 62, 90, 22, 0x000000, 0.28);

        // Pot body (trapezoid)
        const potBody = this.add.graphics();
        // Drop shadow behind pot
        potBody.fillStyle(0x000000, 0.18);
        potBody.beginPath();
        potBody.moveTo(-32, 22); potBody.lineTo(-27, 64);
        potBody.lineTo(29, 64);  potBody.lineTo(34, 22);
        potBody.closePath(); potBody.fillPath();
        // Main terracotta pot
        potBody.fillStyle(0xAD4F2F, 1);
        potBody.beginPath();
        potBody.moveTo(-30, 20); potBody.lineTo(-25, 62);
        potBody.lineTo(25, 62);  potBody.lineTo(30, 20);
        potBody.closePath(); potBody.fillPath();
        // Left highlight strip
        potBody.fillStyle(0xD8724A, 0.55);
        potBody.beginPath();
        potBody.moveTo(-28, 22); potBody.lineTo(-14, 22);
        potBody.lineTo(-12, 60); potBody.lineTo(-24, 60);
        potBody.closePath(); potBody.fillPath();
        // Right shadow strip
        potBody.fillStyle(0x7A2F12, 0.35);
        potBody.beginPath();
        potBody.moveTo(14, 22); potBody.lineTo(28, 22);
        potBody.lineTo(24, 60); potBody.lineTo(11, 60);
        potBody.closePath(); potBody.fillPath();

        // Rim
        const potRim = this.add.graphics();
        potRim.fillStyle(0xC65D3B, 1);
        potRim.fillRoundedRect(-33, 12, 66, 14, 5);
        potRim.fillStyle(0xE07848, 0.5);
        potRim.fillRoundedRect(-31, 13, 40, 6, 3);
        potRim.lineStyle(1.5, 0x8A3A1C, 0.8);
        potRim.strokeRoundedRect(-33, 12, 66, 14, 5);

        // Soil
        const soil = this.add.ellipse(0, 18, 58, 14, 0x3B2008);
        const soilHL = this.add.ellipse(-8, 16, 24, 7, 0x5A3010, 0.5);

        // Stems — three main canes rising from soil
        const stemG = this.add.graphics();
        stemG.lineStyle(4, 0x2E5A0E, 1);
        // Left stem — arcs left
        stemG.beginPath(); stemG.moveTo(-8, 14); stemG.lineTo(-28, -55); stemG.strokePath();
        // Center stem — goes mostly straight up
        stemG.beginPath(); stemG.moveTo(0, 12);  stemG.lineTo(4, -80);  stemG.strokePath();
        // Right stem — arcs right
        stemG.beginPath(); stemG.moveTo(8, 14);  stemG.lineTo(32, -60); stemG.strokePath();
        // Two smaller side stems
        stemG.lineStyle(3, 0x2E5A0E, 0.85);
        stemG.beginPath(); stemG.moveTo(-4, -20); stemG.lineTo(-38, -40); stemG.strokePath();
        stemG.beginPath(); stemG.moveTo(4, -30);  stemG.lineTo(36, -42); stemG.strokePath();

        // Leaves — elongated ellipses positioned at stem tips and nodes
        const leafG = this.add.graphics();
        // Helper: draw one leaf as a rotated ellipse approximated by a quad
        const drawLeaf = (cx, cy, len, wid, angle, dark, light) => {
            const cos = Math.cos(angle), sin = Math.sin(angle);
            const pts = [
                { x: cx + cos * len,  y: cy + sin * len  },
                { x: cx - sin * wid,  y: cy + cos * wid  },
                { x: cx - cos * len,  y: cy - sin * len  },
                { x: cx + sin * wid,  y: cy - cos * wid  },
            ];
            leafG.fillStyle(dark, 1);
            leafG.fillPoints(pts, true);
            // Midrib
            leafG.lineStyle(1.5, light, 0.5);
            leafG.beginPath();
            leafG.moveTo(cx - cos * len, cy - sin * len);
            leafG.lineTo(cx + cos * len, cy + sin * len);
            leafG.strokePath();
            // Highlight along one edge
            leafG.fillStyle(0x6DC94A, 0.35);
            const hpts = [
                { x: cx + cos * len, y: cy + sin * len },
                { x: cx - sin * (wid * 0.4), y: cy + cos * (wid * 0.4) },
                { x: cx - cos * len, y: cy - sin * len },
            ];
            leafG.fillPoints(hpts, true);
        };

        // Left stem leaves
        drawLeaf(-28, -55, 22, 9, -0.55, 0x2E7D32, 0x1B5E20);
        drawLeaf(-38, -40, 18, 8, -0.30, 0x388E3C, 0x1B5E20);
        // Center stem leaves
        drawLeaf(4,  -80, 24, 10,  0.10, 0x2E7D32, 0x1B5E20);
        drawLeaf(-10, -52, 20, 9, -0.80, 0x33801A, 0x1B5E20);
        drawLeaf(14, -52, 20, 9,  0.80, 0x2E7D32, 0x1B5E20);
        // Right stem leaves
        drawLeaf(32, -60, 22, 9,  0.55, 0x388E3C, 0x1B5E20);
        drawLeaf(36, -42, 18, 8,  0.28, 0x2E7D32, 0x1B5E20);

        plantContainer.add([plantShadow, potBody, potRim, soilHL, soil, stemG, leafG]);

        // Gentle sway on the leaves
        this.tweens.add({
            targets: leafG,
            angle: 4,
            duration: 2200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    playNextDialogue() {
        if (this.currentDialogueIndex < this.dialogueSequence.length) {
            const dialogue = this.dialogueSequence[this.currentDialogueIndex];

            // Stop any currently playing audio
            if (this.currentAudio) {
                this.currentAudio.stop();
            }

            // Play audio for this dialogue line (if audio file exists)
            if (dialogue.audio && this.cache.audio.exists(dialogue.audio)) {
                this.currentAudio = this.sound.add(dialogue.audio);
                this.currentAudio.play();
            }

            // Update speaker
            this.speakerText.setText(dialogue.speaker);

            // Redraw speaker badge with new color
            const badgeColor = Phaser.Display.Color.HexStringToColor(dialogue.color).color;
            const badgeX = 35 + 12, badgeW = 230, badgeH = 48, badgeY = -5 - 36;
            this.speakerBg.clear();
            this.speakerBg.fillStyle(badgeColor, 1);
            this.speakerBg.fillRoundedRect(badgeX, badgeY, badgeW, badgeH,
                { tl: 12, tr: 12, bl: 0, br: 0 });

            // Update highlight layer
            this.speakerBgHighlight.clear();
            this.speakerBgHighlight.fillStyle(0xFFFFFF, 0.32);
            this.speakerBgHighlight.fillRoundedRect(badgeX + 4, badgeY + 4, badgeW - 8, 16, 7);

            // Update left accent bar to match speaker color
            this.leftAccentBar.setFillStyle(badgeColor, 1);

            // Hide continue indicator, pill bg, and glow while typing
            this.continueIndicator.setAlpha(0);
            this.continueIndicatorBg.setAlpha(0);
            this.continueGlow.setAlpha(0);

            // Typewriter effect
            this.typewriterText(dialogue.text, () => {
                // Show continue indicator and pill background
                this.tweens.add({
                    targets: [this.continueIndicator, this.continueIndicatorBg],
                    alpha: 1,
                    duration: 300
                });

                // Pulsing glow effect
                this.tweens.add({
                    targets: this.continueGlow,
                    scale: 1.5,
                    alpha: { from: 0.5, to: 0 },
                    duration: 1200,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });

                // Gentle bounce on indicator text
                this.tweens.add({
                    targets: this.continueIndicator,
                    y: '+=4',
                    duration: 550,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });
            });

            this.currentDialogueIndex++;
        } else {
            // All dialogue complete - show START MISSION button
            this.showMissionButton();
        }
    }

    typewriterText(text, onComplete) {
        this.isTyping = true;
        this.dialogueText.setText('');

        let currentChar = 0;
        const typeSpeed = 40; // milliseconds per character

        this.typewriterEvent = this.time.addEvent({
            delay: typeSpeed,
            callback: () => {
                if (currentChar < text.length) {
                    this.dialogueText.setText(text.substring(0, currentChar + 1));
                    currentChar++;
                } else {
                    this.isTyping = false;
                    this.typewriterEvent.remove();
                    if (onComplete) onComplete();
                }
            },
            loop: true
        });
    }

    completeTypewriter() {
        if (this.typewriterEvent) {
            this.typewriterEvent.remove();
        }
        // Show full text immediately
        const dialogue = this.dialogueSequence[this.currentDialogueIndex - 1];
        if (dialogue) {
            this.dialogueText.setText(dialogue.text);
        }
        this.isTyping = false;

        // Show continue indicator
        this.continueIndicator.setAlpha(1);
    }

    showMissionButton() {
        // Fade out dialogue container
        this.tweens.add({
            targets: this.dialogueContainer,
            alpha: 0,
            y: this.cameras.main.height,
            duration: 600,
            ease: 'Power2'
        });

        const { width, height } = this.cameras.main;

        // Dramatic mission ready text
        const readyText = this.add.text(width / 2, 900, 'MISSION READY!', {
            fontSize: '56px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5).setAlpha(0).setScale(0.5);

        this.tweens.add({
            targets: readyText,
            alpha: 1,
            scale: 1,
            duration: 600,
            delay: 400,
            ease: 'Back.easeOut'
        });

        // Create big START MISSION button with effects
        this.time.delayedCall(800, () => {
            const buttonContainer = this.add.container(width / 2, 1010);

            // Button shadow
            const buttonShadow = this.add.rectangle(5, 5, 380, 85, 0x000000, 0.4);

            // Main button
            const button = this.add.rectangle(0, 0, 380, 85, 0xFFD700);
            button.setStrokeStyle(6, 0x000000);
            button.setInteractive({ useHandCursor: true });

            const buttonText = this.add.text(0, 0, 'START MISSION!', {
                fontSize: '36px',
                fontFamily: 'Arial Black',
                color: '#000000'
            }).setOrigin(0.5);

            buttonContainer.add([buttonShadow, button, buttonText]);
            buttonContainer.setAlpha(0);

            // Fade in button
            this.tweens.add({
                targets: buttonContainer,
                alpha: 1,
                scale: 1,
                duration: 500,
                ease: 'Back.easeOut'
            });

            // Button hover effect
            button.on('pointerover', () => {
                button.setFillStyle(0xFFFF00);
            });

            button.on('pointerout', () => {
                button.setFillStyle(0xFFD700);
            });

            // Button click - smooth transition to Scene 2
            button.on('pointerdown', () => {
                // Zoom out button
                this.tweens.add({
                    targets: buttonContainer,
                    scale: 0,
                    alpha: 0,
                    duration: 300
                });

                // Smooth fade out (no flash)
                this.cameras.main.fadeOut(500, 0, 0, 0);

                this.time.delayedCall(500, () => {
                    this.scene.start('Scene2');
                });
            });
        });
    }
}
