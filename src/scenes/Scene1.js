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
        // Modern dialogue container with layered design
        this.dialogueContainer = this.add.container(0, height - 210);

        // Outer glow shadow
        const outerGlow = this.add.rectangle(width / 2, 75, width - 60, 185, 0xFFE135, 0.15);

        // Deep shadow layer
        const boxShadowDeep = this.add.rectangle(width / 2 + 6, 78, width - 70, 178, 0x000000, 0.4);

        // Mid shadow layer
        const boxShadowMid = this.add.rectangle(width / 2 + 3, 76, width - 75, 175, 0x000000, 0.25);

        // Main dialogue box with gradient effect
        const dialogueBoxBase = this.add.rectangle(width / 2, 70, width - 80, 170, 0x0a0a0a, 0.98);
        this.dialogueBox = this.add.rectangle(width / 2, 70, width - 80, 170, 0x1a1a1a, 0.95);

        // Inner highlight for depth
        const innerHighlight = this.add.rectangle(width / 2, 5, width - 95, 35, 0x2a2a2a, 0.5);

        // Gold border with gradient effect
        const borderOuter = this.add.graphics();
        borderOuter.lineStyle(3, 0xB8860B, 0.9);
        borderOuter.strokeRect((width - (width - 80)) / 2, 70 - 85, width - 80, 170);

        const borderInner = this.add.graphics();
        borderInner.lineStyle(3, 0xFFD700, 0.9);
        borderInner.strokeRect((width - (width - 80)) / 2 + 1.5, 70 - 85 + 1.5, width - 83, 167);

        const borderAccent = this.add.graphics();
        borderAccent.lineStyle(1.5, 0xFFE873, 0.6);
        borderAccent.strokeRect((width - (width - 80)) / 2 + 4, 70 - 85 + 4, width - 88, 162);

        // Modern speaker badge with 3D effect
        this.speakerBgShadow = this.add.graphics();
        this.speakerBgShadow.fillStyle(0x000000, 0.4);
        this.speakerBgShadow.fillRoundedRect(65, 13, 210, 46, 12);

        this.speakerBg = this.add.graphics();
        this.speakerBg.fillStyle(0xFFD700, 1);
        this.speakerBg.fillRoundedRect(62, 10, 210, 46, 12);

        this.speakerBgHighlight = this.add.graphics();
        this.speakerBgHighlight.fillStyle(0xFFE873, 0.5);
        this.speakerBgHighlight.fillRoundedRect(65, 13, 205, 20, 10);

        this.speakerBgBorder = this.add.graphics();
        this.speakerBgBorder.lineStyle(2.5, 0x8B6914, 1);
        this.speakerBgBorder.strokeRoundedRect(62, 10, 210, 46, 12);

        this.speakerText = this.add.text(167, 33, '', {
            fontSize: '20px',
            fontFamily: 'Arial Black',
            color: '#2a1a0a',
            stroke: '#FFE873',
            strokeThickness: 1
        }).setOrigin(0.5);

        // Dialogue text with enhanced styling
        this.dialogueText = this.add.text(width / 2, 85, '', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#F0F0F0',
            align: 'center',
            wordWrap: { width: width - 130 },
            lineSpacing: 10,
            stroke: '#000000',
            strokeThickness: 1
        }).setOrigin(0.5);

        // Modern continue indicator with icon
        this.continueIndicator = this.add.text(width - 130, 145, '▼ Click to continue', {
            fontSize: '15px',
            fontFamily: 'Arial',
            fontStyle: 'italic',
            color: '#FFE135',
            stroke: '#000000',
            strokeThickness: 2,
            alpha: 0
        }).setOrigin(0);

        // Continue indicator glow
        this.continueGlow = this.add.circle(width - 140, 152, 8, 0xFFE135, 0);
        this.continueGlow.setDepth(-1);

        // Add all to container
        this.dialogueContainer.add([
            outerGlow, boxShadowDeep, boxShadowMid, dialogueBoxBase, this.dialogueBox,
            innerHighlight, borderOuter, borderInner, borderAccent,
            this.speakerBgShadow, this.speakerBg, this.speakerBgHighlight, this.speakerBgBorder,
            this.speakerText, this.dialogueText, this.continueGlow, this.continueIndicator
        ]);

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

        // Realistic 3D Eiffel Tower Puzzle (partially assembled)
        // Positioned so base sits on table surface (table top at height/2 + 45)
        const puzzleContainer = this.add.container(width * 0.45 - 40, height / 2 + 27);
        puzzleContainer.setScale(1.8); // Tertiary element - reduced prominence
        puzzleContainer.setDepth(18); // Midground layer - on top of table

        // Create metallic bronze Eiffel Tower with smooth appearance
        const towerGraphics = this.add.graphics();

        // Enhanced shadow on table with gradient effect (drawn first, before tower)
        towerGraphics.fillStyle(0x000000, 0.35);
        towerGraphics.fillEllipse(0, 38, 65, 18);
        towerGraphics.fillStyle(0x000000, 0.15);
        towerGraphics.fillEllipse(0, 38, 45, 12);

        // Color palette - metallic bronze like real Eiffel Tower
        const metalBase = 0x8C7853;
        const metalLight = 0xB8A67D;
        const metalDark = 0x6B5D42;
        const metalHighlight = 0xD4C5A0;

        // === BOTTOM LEVEL (Widest) ===
        // Base platform with enhanced gradient
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.fillRect(-30, 18, 60, 5);

        // Platform shadow with gradient effect
        towerGraphics.fillStyle(metalDark, 0.8);
        towerGraphics.fillRect(-30, 18, 30, 5);
        towerGraphics.fillStyle(metalDark, 0.5);
        towerGraphics.fillRect(-20, 18, 10, 5);

        // Platform highlight with soft gradient
        towerGraphics.fillStyle(metalHighlight, 0.5);
        towerGraphics.fillRect(0, 18, 30, 1.5);
        towerGraphics.fillStyle(metalHighlight, 0.3);
        towerGraphics.fillRect(10, 19.5, 20, 1.5);
        towerGraphics.fillStyle(metalLight, 0.3);
        towerGraphics.fillRect(20, 21, 10, 1);

        // === BOTTOM PLATFORM RAILING ===
        // Observation deck railing on bottom platform
        towerGraphics.lineStyle(0.9, metalDark, 0.85);

        // Railing posts
        const railingY = 15.5;
        for (let x = -28; x <= 28; x += 5) {
            towerGraphics.beginPath();
            towerGraphics.moveTo(x, 18);
            towerGraphics.lineTo(x, railingY);
            towerGraphics.strokePath();
        }

        // Top rail
        towerGraphics.lineStyle(1.2, metalBase, 0.95);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-28, railingY);
        towerGraphics.lineTo(28, railingY);
        towerGraphics.strokePath();

        // Bottom rail
        towerGraphics.lineStyle(0.8, metalBase, 0.85);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-28, 17);
        towerGraphics.lineTo(28, 17);
        towerGraphics.strokePath();

        // Railing shadow
        towerGraphics.lineStyle(0.8, metalDark, 0.5);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-28, 17.2);
        towerGraphics.lineTo(0, 17.2);
        towerGraphics.strokePath();

        // Four main legs (tapering design)
        // Left front leg
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-26, 18);
        towerGraphics.lineTo(-22, 18);
        towerGraphics.lineTo(-18, -5);
        towerGraphics.lineTo(-20, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        // Leg shadow
        towerGraphics.fillStyle(metalDark, 0.8);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-26, 18);
        towerGraphics.lineTo(-24, 18);
        towerGraphics.lineTo(-19.5, -5);
        towerGraphics.lineTo(-20, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Right front leg
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.beginPath();
        towerGraphics.moveTo(22, 18);
        towerGraphics.lineTo(26, 18);
        towerGraphics.lineTo(20, -5);
        towerGraphics.lineTo(18, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        // Leg highlight with enhanced gradient
        towerGraphics.fillStyle(metalLight, 0.7);
        towerGraphics.beginPath();
        towerGraphics.moveTo(24, 18);
        towerGraphics.lineTo(26, 18);
        towerGraphics.lineTo(20, -5);
        towerGraphics.lineTo(19, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Extra highlight edge for metallic sheen
        towerGraphics.fillStyle(metalHighlight, 0.6);
        towerGraphics.beginPath();
        towerGraphics.moveTo(25.5, 18);
        towerGraphics.lineTo(26, 18);
        towerGraphics.lineTo(20, -5);
        towerGraphics.lineTo(19.5, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Back legs (smaller for depth)
        towerGraphics.fillStyle(metalDark, 0.6);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-18, 18);
        towerGraphics.lineTo(-15, 18);
        towerGraphics.lineTo(-13, -5);
        towerGraphics.lineTo(-15, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        towerGraphics.beginPath();
        towerGraphics.moveTo(15, 18);
        towerGraphics.lineTo(18, 18);
        towerGraphics.lineTo(15, -5);
        towerGraphics.lineTo(13, -5);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // === ENHANCED LATTICE FRAMEWORK - BOTTOM LEVEL ===
        // Dense X-pattern cross-bracing for iconic iron framework look

        // Left front leg lattice (multiple X segments)
        towerGraphics.lineStyle(1, metalDark, 0.85);
        for (let segment = 0; segment < 3; segment++) {
            const yTop = 18 - (segment * 7.5);
            const yBottom = 18 - ((segment + 1) * 7.5);
            const xLeftOuter = -26 + (segment * 2.5);
            const xLeftInner = -22 + (segment * 0.5);
            const xRightOuter = -20 - (segment * 2.5);
            const xRightInner = -18 - (segment * 0.5);

            // Diagonal cross-braces (X pattern)
            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftOuter, yTop);
            towerGraphics.lineTo(xRightInner, yBottom);
            towerGraphics.strokePath();

            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftInner, yTop);
            towerGraphics.lineTo(xRightOuter, yBottom);
            towerGraphics.strokePath();
        }

        // Right front leg lattice (multiple X segments)
        for (let segment = 0; segment < 3; segment++) {
            const yTop = 18 - (segment * 7.5);
            const yBottom = 18 - ((segment + 1) * 7.5);
            const xLeftOuter = 18 + (segment * 2.5);
            const xLeftInner = 20 + (segment * 0.5);
            const xRightOuter = 26 - (segment * 2.5);
            const xRightInner = 22 - (segment * 0.5);

            // Diagonal cross-braces (X pattern)
            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftOuter, yTop);
            towerGraphics.lineTo(xRightInner, yBottom);
            towerGraphics.strokePath();

            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftInner, yTop);
            towerGraphics.lineTo(xRightOuter, yBottom);
            towerGraphics.strokePath();
        }

        // Back legs lattice (simpler, for depth)
        towerGraphics.lineStyle(0.8, metalDark, 0.6);
        for (let segment = 0; segment < 2; segment++) {
            const yTop = 18 - (segment * 11);
            const yBottom = 18 - ((segment + 1) * 11);

            // Left back leg
            towerGraphics.beginPath();
            towerGraphics.moveTo(-18 + segment, yTop);
            towerGraphics.lineTo(-14 - segment, yBottom);
            towerGraphics.strokePath();

            // Right back leg
            towerGraphics.beginPath();
            towerGraphics.moveTo(15 + segment, yTop);
            towerGraphics.lineTo(13 - segment, yBottom);
            towerGraphics.strokePath();
        }

        // Horizontal connecting beams on bottom level
        towerGraphics.lineStyle(1.2, metalBase, 0.85);
        for (let i = 0; i < 3; i++) {
            const y = 12 - (i * 7);
            const progress = (18 - y) / 23;
            const leftX = -24 + (6 * progress);
            const rightX = 24 - (6 * progress);

            towerGraphics.beginPath();
            towerGraphics.moveTo(leftX, y);
            towerGraphics.lineTo(rightX, y);
            towerGraphics.strokePath();

            // Add shadow to beam
            towerGraphics.lineStyle(0.8, metalDark, 0.6);
            towerGraphics.beginPath();
            towerGraphics.moveTo(leftX, y + 0.5);
            towerGraphics.lineTo(0, y + 0.5);
            towerGraphics.strokePath();
            towerGraphics.lineStyle(1.2, metalBase, 0.85);
        }

        // === HORIZONTAL STRUCTURAL GIRDERS ===
        // Major structural girders wrapping around the tower at key heights

        // Bottom level major girder (just below first platform)
        towerGraphics.lineStyle(2, metalBase, 0.95);
        towerGraphics.strokeRect(-28, 13, 56, 3);

        // Girder shadow for depth
        towerGraphics.fillStyle(metalDark, 0.6);
        towerGraphics.fillRect(-28, 14.5, 28, 1.5);

        // Girder highlight
        towerGraphics.fillStyle(metalLight, 0.4);
        towerGraphics.fillRect(0, 13, 28, 1);

        // Vertical posts at girder intersections
        towerGraphics.lineStyle(1.2, metalBase, 0.9);
        for (let x = -24; x <= 24; x += 8) {
            towerGraphics.beginPath();
            towerGraphics.moveTo(x, 13);
            towerGraphics.lineTo(x, 16);
            towerGraphics.strokePath();

            // Post caps
            towerGraphics.fillStyle(metalDark, 0.8);
            towerGraphics.fillCircle(x, 13, 1.2);
            towerGraphics.fillStyle(metalHighlight, 0.5);
            towerGraphics.fillCircle(x - 0.3, 12.7, 0.6);
        }

        // Middle level girder
        towerGraphics.lineStyle(1.5, metalBase, 0.9);
        towerGraphics.strokeRect(-17, -10, 34, 2);

        towerGraphics.fillStyle(metalDark, 0.5);
        towerGraphics.fillRect(-17, -9.5, 17, 1);

        towerGraphics.fillStyle(metalLight, 0.35);
        towerGraphics.fillRect(0, -10, 17, 0.8);

        // Middle level vertical posts
        towerGraphics.lineStyle(1, metalBase, 0.85);
        for (let x = -14; x <= 14; x += 7) {
            towerGraphics.beginPath();
            towerGraphics.moveTo(x, -10);
            towerGraphics.lineTo(x, -7);
            towerGraphics.strokePath();

            towerGraphics.fillStyle(metalDark, 0.7);
            towerGraphics.fillCircle(x, -10, 1);
        }

        // === ICONIC BASE ARCHES ===
        // Front arch (most visible - between front legs)
        // Draw arch fill for thickness and 3D effect using smooth curves

        // Helper function to draw quadratic bezier curve with line segments
        const drawQuadraticCurve = (graphics, x0, y0, cpx, cpy, x1, y1, segments = 10) => {
            for (let i = 0; i <= segments; i++) {
                const t = i / segments;
                const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cpx + t * t * x1;
                const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cpy + t * t * y1;
                if (i === 0) {
                    graphics.moveTo(x, y);
                } else {
                    graphics.lineTo(x, y);
                }
            }
        };

        // Front arch fill
        towerGraphics.fillStyle(metalBase, 0.95);
        towerGraphics.beginPath();
        drawQuadraticCurve(towerGraphics, -24, 18, 0, 5, 24, 18);
        towerGraphics.lineTo(24, 20);
        // Draw bottom curve backwards
        for (let i = 10; i >= 0; i--) {
            const t = i / 10;
            const x = (1 - t) * (1 - t) * (-24) + 2 * (1 - t) * t * 0 + t * t * 24;
            const y = (1 - t) * (1 - t) * 20 + 2 * (1 - t) * t * 7 + t * t * 20;
            towerGraphics.lineTo(x, y);
        }
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Arch underside shadow
        towerGraphics.fillStyle(metalDark, 0.7);
        towerGraphics.beginPath();
        drawQuadraticCurve(towerGraphics, -24, 19, 0, 6, 24, 19);
        towerGraphics.lineTo(12, 19.5);
        for (let i = 5; i >= 0; i--) {
            const t = i / 5;
            const x = (1 - t) * (1 - t) * (-12) + 2 * (1 - t) * t * 0 + t * t * 12;
            const y = (1 - t) * (1 - t) * 19.5 + 2 * (1 - t) * t * 6.5 + t * t * 19.5;
            towerGraphics.lineTo(x, y);
        }
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Arch highlight on top edge
        towerGraphics.lineStyle(1.5, metalHighlight, 0.6);
        towerGraphics.beginPath();
        drawQuadraticCurve(towerGraphics, -24, 18, 0, 5, 24, 18);
        towerGraphics.strokePath();

        // Arch outline for definition
        towerGraphics.lineStyle(1, metalDark, 0.8);
        towerGraphics.beginPath();
        drawQuadraticCurve(towerGraphics, -24, 20, 0, 7, 24, 20);
        towerGraphics.strokePath();

        // Back arch (between back legs, darker for depth)
        towerGraphics.fillStyle(metalDark, 0.5);
        towerGraphics.beginPath();
        drawQuadraticCurve(towerGraphics, -16, 18, 0, 10, 16, 18);
        towerGraphics.lineTo(16, 19);
        for (let i = 8; i >= 0; i--) {
            const t = i / 8;
            const x = (1 - t) * (1 - t) * (-16) + 2 * (1 - t) * t * 0 + t * t * 16;
            const y = (1 - t) * (1 - t) * 19 + 2 * (1 - t) * t * 11 + t * t * 19;
            towerGraphics.lineTo(x, y);
        }
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // === MIDDLE LEVEL ===
        // Middle platform with enhanced gradient
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.fillRect(-18, -7, 36, 4);

        // Platform shadow with gradient
        towerGraphics.fillStyle(metalDark, 0.7);
        towerGraphics.fillRect(-18, -7, 18, 4);
        towerGraphics.fillStyle(metalDark, 0.4);
        towerGraphics.fillRect(-12, -7, 6, 4);

        // Platform highlight with soft gradient
        towerGraphics.fillStyle(metalHighlight, 0.4);
        towerGraphics.fillRect(0, -7, 18, 1.2);
        towerGraphics.fillStyle(metalLight, 0.3);
        towerGraphics.fillRect(6, -6.5, 12, 1);

        // === MIDDLE PLATFORM RAILING ===
        // Observation deck railing on middle platform
        towerGraphics.lineStyle(0.8, metalDark, 0.8);

        // Railing posts (smaller scale)
        const midRailingY = -9.5;
        for (let x = -16; x <= 16; x += 4) {
            towerGraphics.beginPath();
            towerGraphics.moveTo(x, -7);
            towerGraphics.lineTo(x, midRailingY);
            towerGraphics.strokePath();
        }

        // Top rail
        towerGraphics.lineStyle(1, metalBase, 0.9);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-16, midRailingY);
        towerGraphics.lineTo(16, midRailingY);
        towerGraphics.strokePath();

        // Bottom rail
        towerGraphics.lineStyle(0.7, metalBase, 0.8);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-16, -8);
        towerGraphics.lineTo(16, -8);
        towerGraphics.strokePath();

        // Middle level legs (tapered)
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-16, -7);
        towerGraphics.lineTo(-14, -7);
        towerGraphics.lineTo(-10, -25);
        towerGraphics.lineTo(-12, -25);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        // Shadow
        towerGraphics.fillStyle(metalDark, 0.7);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-16, -7);
        towerGraphics.lineTo(-15, -7);
        towerGraphics.lineTo(-11.5, -25);
        towerGraphics.lineTo(-12, -25);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.beginPath();
        towerGraphics.moveTo(14, -7);
        towerGraphics.lineTo(16, -7);
        towerGraphics.lineTo(12, -25);
        towerGraphics.lineTo(10, -25);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        // Highlight
        towerGraphics.fillStyle(metalLight, 0.5);
        towerGraphics.beginPath();
        towerGraphics.moveTo(15, -7);
        towerGraphics.lineTo(16, -7);
        towerGraphics.lineTo(12, -25);
        towerGraphics.lineTo(11.5, -25);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // === MIDDLE LEVEL LATTICE ===
        // Dense X-pattern cross-bracing on middle level legs
        towerGraphics.lineStyle(0.9, metalDark, 0.8);

        // Left leg lattice
        for (let segment = 0; segment < 2; segment++) {
            const yTop = -7 - (segment * 9);
            const yBottom = -7 - ((segment + 1) * 9);
            const xLeftOuter = -16 + (segment * 2);
            const xLeftInner = -14 + (segment * 0.5);
            const xRightOuter = -12 - (segment * 2);
            const xRightInner = -10 - (segment * 0.5);

            // X pattern
            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftOuter, yTop);
            towerGraphics.lineTo(xRightInner, yBottom);
            towerGraphics.strokePath();

            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftInner, yTop);
            towerGraphics.lineTo(xRightOuter, yBottom);
            towerGraphics.strokePath();
        }

        // Right leg lattice
        for (let segment = 0; segment < 2; segment++) {
            const yTop = -7 - (segment * 9);
            const yBottom = -7 - ((segment + 1) * 9);
            const xLeftOuter = 10 + (segment * 2);
            const xLeftInner = 12 + (segment * 0.5);
            const xRightOuter = 16 - (segment * 2);
            const xRightInner = 14 - (segment * 0.5);

            // X pattern
            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftOuter, yTop);
            towerGraphics.lineTo(xRightInner, yBottom);
            towerGraphics.strokePath();

            towerGraphics.beginPath();
            towerGraphics.moveTo(xLeftInner, yTop);
            towerGraphics.lineTo(xRightOuter, yBottom);
            towerGraphics.strokePath();
        }

        // Horizontal connecting beams on middle level
        towerGraphics.lineStyle(1, metalBase, 0.8);
        for (let i = 0; i < 2; i++) {
            const y = -11 - (i * 8);
            const progress = (7 - Math.abs(y)) / 18;
            const leftX = -15 + (5 * progress);
            const rightX = 15 - (5 * progress);

            towerGraphics.beginPath();
            towerGraphics.moveTo(leftX, y);
            towerGraphics.lineTo(rightX, y);
            towerGraphics.strokePath();
        }

        // === TOP LEVEL ===
        // Top platform with enhanced gradient
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.fillRect(-11, -27, 22, 3);

        // Platform shadow with gradient
        towerGraphics.fillStyle(metalDark, 0.7);
        towerGraphics.fillRect(-11, -27, 11, 3);
        towerGraphics.fillStyle(metalDark, 0.4);
        towerGraphics.fillRect(-7, -27, 4, 3);

        // Platform highlight
        towerGraphics.fillStyle(metalHighlight, 0.4);
        towerGraphics.fillRect(0, -27, 11, 1);
        towerGraphics.fillStyle(metalLight, 0.3);
        towerGraphics.fillRect(3, -26.5, 8, 0.8);

        // === TOP PLATFORM DETAILS ===
        // Small antenna/viewing scope on top platform
        towerGraphics.fillStyle(metalDark, 0.95);
        towerGraphics.fillCircle(6, -28.5, 1.5);
        towerGraphics.fillRect(5.5, -30, 1, 1.5);

        // Antenna highlight
        towerGraphics.fillStyle(metalHighlight, 0.6);
        towerGraphics.fillCircle(5.7, -28.8, 0.6);

        // Tiny railing posts on top platform
        towerGraphics.lineStyle(0.6, metalDark, 0.75);
        for (let x = -9; x <= 9; x += 6) {
            towerGraphics.beginPath();
            towerGraphics.moveTo(x, -27);
            towerGraphics.lineTo(x, -28);
            towerGraphics.strokePath();
        }

        // Top spire (tapered point)
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-5, -27);
        towerGraphics.lineTo(5, -27);
        towerGraphics.lineTo(3, -42);
        towerGraphics.lineTo(-3, -42);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        // Spire shadow
        towerGraphics.fillStyle(metalDark, 0.7);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-5, -27);
        towerGraphics.lineTo(-2, -27);
        towerGraphics.lineTo(-1.5, -42);
        towerGraphics.lineTo(-3, -42);
        towerGraphics.closePath();
        towerGraphics.fillPath();
        // Spire highlight
        towerGraphics.fillStyle(metalLight, 0.5);
        towerGraphics.beginPath();
        towerGraphics.moveTo(2, -27);
        towerGraphics.lineTo(5, -27);
        towerGraphics.lineTo(3, -42);
        towerGraphics.lineTo(1.5, -42);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // === TOP LEVEL LATTICE ===
        // Spire structural lines (vertical supports)
        towerGraphics.lineStyle(0.8, metalDark, 0.75);

        // Vertical support lines on spire
        for (let x = -3; x <= 3; x += 3) {
            towerGraphics.beginPath();
            towerGraphics.moveTo(x, -27);
            const taperX = x * 0.6;  // Taper towards top
            towerGraphics.lineTo(taperX, -42);
            towerGraphics.strokePath();
        }

        // Diagonal cross-bracing on spire
        towerGraphics.lineStyle(0.7, metalDark, 0.7);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-4, -27);
        towerGraphics.lineTo(2, -35);
        towerGraphics.strokePath();

        towerGraphics.beginPath();
        towerGraphics.moveTo(4, -27);
        towerGraphics.lineTo(-2, -35);
        towerGraphics.strokePath();

        towerGraphics.beginPath();
        towerGraphics.moveTo(-2, -35);
        towerGraphics.lineTo(1.5, -42);
        towerGraphics.strokePath();

        towerGraphics.beginPath();
        towerGraphics.moveTo(2, -35);
        towerGraphics.lineTo(-1.5, -42);
        towerGraphics.strokePath();

        // === AMBIENT SHADOWS & DEPTH ===
        // Internal shadows cast by lattice on legs (adds depth)
        towerGraphics.fillStyle(0x000000, 0.12);

        // Shadow on left front leg interior
        towerGraphics.beginPath();
        towerGraphics.moveTo(-23, 16);
        towerGraphics.lineTo(-21, 16);
        towerGraphics.lineTo(-19, 0);
        towerGraphics.lineTo(-20, 0);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Shadow on right front leg interior
        towerGraphics.beginPath();
        towerGraphics.moveTo(21, 16);
        towerGraphics.lineTo(23, 16);
        towerGraphics.lineTo(19, 0);
        towerGraphics.lineTo(18.5, 0);
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // Shadow under arches
        towerGraphics.fillStyle(0x000000, 0.15);
        towerGraphics.beginPath();
        drawQuadraticCurve(towerGraphics, -24, 20, 0, 8, 24, 20);
        towerGraphics.lineTo(18, 21);
        // Draw bottom curve backwards
        for (let i = 9; i >= 0; i--) {
            const t = i / 9;
            const x = (1 - t) * (1 - t) * (-18) + 2 * (1 - t) * t * 0 + t * t * 18;
            const y = (1 - t) * (1 - t) * 21 + 2 * (1 - t) * t * 9 + t * t * 21;
            towerGraphics.lineTo(x, y);
        }
        towerGraphics.closePath();
        towerGraphics.fillPath();

        // === ENHANCED PUZZLE SEAMS ===
        // More prominent seam lines to show puzzle assembly

        // Platform seams
        towerGraphics.lineStyle(1, 0x4A3F2F, 0.6);

        // Bottom platform seams
        towerGraphics.strokeRect(-30, 18, 60, 5);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-30, 20.5);
        towerGraphics.lineTo(30, 20.5);
        towerGraphics.strokePath();

        // Middle platform seams
        towerGraphics.strokeRect(-18, -7, 36, 4);
        towerGraphics.beginPath();
        towerGraphics.moveTo(-18, -5);
        towerGraphics.lineTo(18, -5);
        towerGraphics.strokePath();

        // Top platform seams
        towerGraphics.strokeRect(-11, -27, 22, 3);

        // Panel divisions on legs with rivets
        towerGraphics.lineStyle(0.9, 0x4A3F2F, 0.5);
        const legSeams = [
            // Left front leg
            { x1: -25, y1: 18, x2: -19, y2: -5 },
            { x1: -23, y1: 18, x2: -19, y2: -5 },
            // Right front leg
            { x1: 23, y1: 18, x2: 19, y2: -5 },
            { x1: 25, y1: 18, x2: 19, y2: -5 }
        ];

        legSeams.forEach(seam => {
            towerGraphics.beginPath();
            towerGraphics.moveTo(seam.x1, seam.y1);
            towerGraphics.lineTo(seam.x2, seam.y2);
            towerGraphics.strokePath();
        });

        // Rivet/tab details at key connection points
        towerGraphics.fillStyle(metalDark, 0.85);
        const rivetPositions = [
            // Base corners
            [-28, 18], [-20, 18], [20, 18], [28, 18],
            [-28, 22], [28, 22],
            // Mid platform
            [-17, -7], [17, -7], [-17, -4], [17, -4],
            // Top platform
            [-10, -27], [10, -27], [-10, -25], [10, -25]
        ];

        rivetPositions.forEach(([x, y]) => {
            towerGraphics.fillCircle(x, y, 0.9);
            // Rivet highlight
            towerGraphics.fillStyle(metalHighlight, 0.7);
            towerGraphics.fillCircle(x - 0.3, y - 0.3, 0.4);
            towerGraphics.fillStyle(metalDark, 0.85);
        });

        // === "OBVIOUSLY INCOMPLETE" EFFECT ===
        // Missing piece on right front leg (gap in lattice and panel)

        // Draw missing piece outline to show where it should go
        towerGraphics.lineStyle(1.2, 0x4A3F2F, 0.6);
        towerGraphics.strokeRect(20, 3, 5, 6);

        // Add label or small indicator
        towerGraphics.fillStyle(metalBase, 0.3);
        towerGraphics.fillRect(20, 3, 5, 6);

        // === LOOSE PUZZLE PIECES ON TABLE ===
        // Draw loose pieces directly on towerGraphics to avoid container issues

        // Piece 1: Small lattice panel (to the right of tower)
        towerGraphics.fillStyle(metalBase, 1);
        towerGraphics.fillRect(50, 30, 7, 6);
        towerGraphics.lineStyle(1, metalDark, 0.9);
        towerGraphics.strokeRect(50, 30, 7, 6);

        // Add lattice detail to loose piece
        towerGraphics.lineStyle(0.6, metalDark, 0.8);
        towerGraphics.beginPath();
        towerGraphics.moveTo(50, 30);
        towerGraphics.lineTo(57, 36);
        towerGraphics.strokePath();
        towerGraphics.beginPath();
        towerGraphics.moveTo(50, 36);
        towerGraphics.lineTo(57, 30);
        towerGraphics.strokePath();

        // Rivet details on loose piece
        towerGraphics.fillStyle(metalDark, 0.8);
        towerGraphics.fillCircle(51, 31, 0.7);
        towerGraphics.fillCircle(56, 35, 0.7);

        // Piece 2: Tiny connector piece (to the left of tower)
        towerGraphics.fillStyle(metalLight, 1);
        towerGraphics.fillRect(-45, 35, 4, 4);
        towerGraphics.lineStyle(0.8, metalDark, 0.9);
        towerGraphics.strokeRect(-45, 35, 4, 4);
        towerGraphics.fillStyle(metalDark, 0.8);
        towerGraphics.fillCircle(-43, 37, 0.6);

        puzzleContainer.add(towerGraphics);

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

        // Realistic framed photo of Bogo (repositioned with shelf)
        const bogoContainer = this.add.container(280, 155);

        // Photo shadow on wall
        const bogoFrameShadow = this.add.rectangle(3, 3, 110, 90, 0x000000, 0.35);

        // Ornate gold frame layers
        const frameOuter = this.add.rectangle(0, 0, 110, 90, 0xB8860B);
        const frameMid = this.add.rectangle(0, 0, 105, 86, 0xFFD700);
        const frameInner = this.add.rectangle(0, 0, 100, 80, 0xDAA520);

        // Frame highlights for metallic effect
        const frameHighlight1 = this.add.rectangle(-28, -26, 44, 28, 0xFFE873, 0.6);
        const frameHighlight2 = this.add.rectangle(26, 23, 36, 26, 0xB8860B, 0.4);

        // Photo background
        const photoMat = this.add.rectangle(0, 0, 93, 75, 0xFAFAFA);
        const photo = this.add.rectangle(0, 0, 84, 67, 0x8B8B8B);

        // Photo gradient for depth
        const photoGradient = this.add.graphics();
        photoGradient.fillStyle(0x6B6B6B, 0.3);
        photoGradient.fillRect(-42, -33.5, 84, 67);

        // Bogo image
        const bogoImage = this.add.image(0, -5, 'bogo');
        bogoImage.setDisplaySize(82, 65);

        // Name plate at bottom
        const namePlate = this.add.rectangle(0, 22, 50, 14, 0xC9B89A);
        const nameText = this.add.text(0, 22, 'Bogo', {
            fontSize: '11px',
            fontFamily: 'Georgia',
            fontStyle: 'italic',
            color: '#3a2810',
            stroke: '#ffffff',
            strokeThickness: 1
        }).setOrigin(0.5);

        bogoContainer.add([bogoFrameShadow, frameOuter, frameMid, frameInner, frameHighlight1,
                          frameHighlight2, photoMat, photo, photoGradient, bogoImage, namePlate, nameText]);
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

        // Left strap - parallelogram: narrow at bib, fans out to shoulder
        strapGraphics.beginPath();
        strapGraphics.moveTo(-18, 20);   // inner bottom (bib)
        strapGraphics.lineTo(-26, 20);   // outer bottom (bib)
        strapGraphics.lineTo(-37, -2);   // outer top (shoulder)
        strapGraphics.lineTo(-29, -2);   // inner top (shoulder)
        strapGraphics.closePath();
        strapGraphics.fillPath();

        // Right strap (mirror)
        strapGraphics.beginPath();
        strapGraphics.moveTo(18, 20);    // inner bottom (bib)
        strapGraphics.lineTo(26, 20);    // outer bottom (bib)
        strapGraphics.lineTo(37, -2);    // outer top (shoulder)
        strapGraphics.lineTo(29, -2);    // inner top (shoulder)
        strapGraphics.closePath();
        strapGraphics.fillPath();

        // Strap buttons at bib connection
        const buttonLeft = this.add.circle(-22, 21, 4, 0x1a1a1a);
        const buttonLeftHighlight = this.add.circle(-21, 20, 2, 0x4a4a4a);
        const buttonRight = this.add.circle(22, 21, 4, 0x1a1a1a);
        const buttonRightHighlight = this.add.circle(23, 20, 2, 0x4a4a4a);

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
        plantContainer.setDepth(11); // Behind minion

        // Plant shadow
        const plantShadow = this.add.ellipse(0, 60, 80, 25, 0x000000, 0.3);

        // Terracotta pot
        const potRim = this.add.ellipse(0, 20, 70, 25, 0xC65D3B);
        const potBody = this.add.graphics();
        potBody.fillStyle(0xA8472A, 1);
        potBody.beginPath();
        potBody.moveTo(-30, 20);
        potBody.lineTo(-25, 60);
        potBody.lineTo(25, 60);
        potBody.lineTo(30, 20);
        potBody.closePath();
        potBody.fillPath();

        // Pot highlight
        potBody.fillStyle(0xD87655, 0.5);
        potBody.fillRect(-25, 25, 15, 30);

        // Soil
        const soil = this.add.ellipse(0, 20, 55, 20, 0x3a2410);

        // Plant leaves (multiple)
        const leafGraphics = this.add.graphics();
        leafGraphics.fillStyle(0x228B22, 1);

        // Draw several leaves
        const leaves = [
            { x: -25, y: -20, rotation: -0.3 },
            { x: 0, y: -35, rotation: 0 },
            { x: 25, y: -25, rotation: 0.3 },
            { x: -15, y: -5, rotation: -0.5 },
            { x: 20, y: -10, rotation: 0.5 }
        ];

        leaves.forEach(leaf => {
            leafGraphics.save();
            leafGraphics.translateCanvas(leaf.x, leaf.y);
            leafGraphics.rotateCanvas(leaf.rotation);
            leafGraphics.fillEllipse(0, 0, 30, 15);
            leafGraphics.restore();
        });

        // Leaf highlights
        leafGraphics.fillStyle(0x32CD32, 0.6);
        leaves.forEach(leaf => {
            leafGraphics.fillCircle(leaf.x + 5, leaf.y - 3, 6);
        });

        plantContainer.add([plantShadow, potBody, potRim, soil, leafGraphics]);

        // Gentle sway animation
        this.tweens.add({
            targets: leafGraphics,
            angle: 3,
            duration: 2000,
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
            this.speakerBg.clear();
            this.speakerBg.fillStyle(badgeColor, 1);
            this.speakerBg.fillRoundedRect(62, 10, 210, 46, 12);

            // Update highlight layer - lighter version of badge color
            this.speakerBgHighlight.clear();
            this.speakerBgHighlight.fillStyle(0xFFFFFF, 0.3);
            this.speakerBgHighlight.fillRoundedRect(65, 13, 205, 20, 10);

            // Hide continue indicator and glow while typing
            this.continueIndicator.setAlpha(0);
            this.continueGlow.setAlpha(0);

            // Typewriter effect
            this.typewriterText(dialogue.text, () => {
                // Show continue indicator with pulse
                this.tweens.add({
                    targets: this.continueIndicator,
                    alpha: 1,
                    duration: 300
                });

                // Pulsing glow effect
                this.tweens.add({
                    targets: this.continueGlow,
                    scale: 1.5,
                    alpha: { from: 0.6, to: 0 },
                    duration: 1200,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });

                this.tweens.add({
                    targets: this.continueIndicator,
                    y: '+=5',
                    duration: 600,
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
