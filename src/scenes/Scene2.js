// Scene 2: The Polluted Forest (Drag-and-drop waste sorting)
class Scene2 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene2' });

        // State management
        this.sortedItems = [];
        this.totalItems = 8;
        this.trashItems = [];
        this.bins = {};
        this.currentlyDragging = null;
        this.isDragging = false;
        this.trees = [];
        this.pollutionOverlay = null;
        this.isTyping = false;
        this.typewriterEvent = null;
    }

    preload() {
        // Audio files (with existence checks)
        const audioFiles = [
            'success_sort', 'error_sort', 'item_pickup',
            'completion_fanfare', 'minion_woohoo', 'minion_good_riddance'
        ];

        audioFiles.forEach(key => {
            const path = `assets/audio/sfx/${key}.mp3`;
            // Note: Phaser will handle missing files gracefully
            // We'll check cache.audio.exists before playing
        });

        // Note: All visual elements will be drawn with Graphics API
        // Image loading can be added later if assets become available
    }

    create() {
        const { width, height } = this.cameras.main;

        // Fade in from black (matching Scene1 transition)
        this.cameras.main.fadeIn(500, 0, 0, 0);

        // Build the scene
        this.createPollutedForest();
        this.createSortingBins();
        this.createTrashItems();
        this.createProgressUI();
        this.setupDragAndDrop();
    }

    createPollutedForest() {
        const { width, height } = this.cameras.main;

        // 1. Background gradient (gloomy gray/olive)
        const background = this.add.graphics();
        background.fillGradientStyle(0x556B2F, 0x556B2F, 0x3C3C3C, 0x3C3C3C, 1);
        background.fillRect(0, 0, width, height);
        background.setDepth(0);

        // 2. Ground layer (brown/gray dirt)
        const ground = this.add.graphics();
        ground.fillStyle(0x4A4238, 1);
        ground.fillRect(0, height * 0.6, width, height * 0.4);
        ground.setDepth(6);

        // 3. Polluted stream in background
        const stream = this.add.graphics();
        stream.fillStyle(0x4A5D2E, 0.8);
        stream.fillEllipse(width * 0.3, height * 0.65, 400, 80);
        stream.fillEllipse(width * 0.6, height * 0.67, 350, 70);
        stream.setDepth(3);

        // 4. Distant trees (silhouettes)
        for (let i = 0; i < 5; i++) {
            const treeX = 200 + (i * 350);
            const tree = this.add.graphics();
            tree.fillStyle(0x2F4F2F, 0.6);

            // Trunk
            tree.fillRect(treeX - 15, height * 0.4, 30, 150);

            // Canopy (sad, drooping)
            tree.fillEllipse(treeX, height * 0.35, 120, 80);
            tree.fillEllipse(treeX - 40, height * 0.38, 80, 60);
            tree.fillEllipse(treeX + 40, height * 0.38, 80, 60);

            tree.setDepth(1);
            this.trees.push(tree);
        }

        // 5. Middle trees (more detailed, sad looking)
        for (let i = 0; i < 3; i++) {
            const treeX = 400 + (i * 500);
            const tree = this.add.graphics();
            tree.fillStyle(0x556B2F, 1);

            // Trunk with shadow
            tree.fillStyle(0x3C3C2C, 1);
            tree.fillRect(treeX - 18, height * 0.45, 36, 200);
            tree.fillStyle(0x4A4A3A, 1);
            tree.fillRect(treeX - 15, height * 0.45, 30, 200);

            // Drooping branches
            tree.fillStyle(0x4A5D2E, 0.9);
            tree.fillEllipse(treeX, height * 0.4, 140, 90);
            tree.fillEllipse(treeX - 50, height * 0.43, 90, 70);
            tree.fillEllipse(treeX + 50, height * 0.43, 90, 70);

            tree.setDepth(4);
            this.trees.push(tree);
        }

        // 6. Pollution overlay (gray haze)
        this.pollutionOverlay = this.add.graphics();
        this.pollutionOverlay.fillStyle(0x808080, 0.4);
        this.pollutionOverlay.fillRect(0, 0, width, height);
        this.pollutionOverlay.setDepth(5);

        // 7. Vignette (dark edges)
        const vignette = this.add.graphics();
        vignette.fillStyle(0x000000, 0.4);
        // Top
        vignette.fillRect(0, 0, width, 100);
        // Bottom
        vignette.fillRect(0, height - 100, width, 100);
        // Left
        vignette.fillRect(0, 0, 100, height);
        // Right
        vignette.fillRect(width - 100, 0, 100, height);
        vignette.setDepth(5);
    }

    createSortingBins() {
        const { width, height } = this.cameras.main;

        // Create three bins at bottom of screen
        const binY = height - 180;

        // Recyclable bin (blue)
        this.bins.recyclable = this.createBin(480, binY, 0x4169E1, 'RECYCLABLE', 'recyclable');

        // Compostable bin (green)
        this.bins.compostable = this.createBin(960, binY, 0x228B22, 'COMPOSTABLE', 'compostable');

        // Hazardous bin (orange-red)
        this.bins.hazardous = this.createBin(1440, binY, 0xFF4500, 'HAZARDOUS', 'hazardous');
    }

    createBin(x, y, color, label, binType) {
        const container = this.add.container(x, y);

        // 1. Multi-layer shadow for depth
        const shadow1 = this.add.rectangle(5, 5, 180, 220, 0x000000, 0.2);
        const shadow2 = this.add.rectangle(3, 3, 180, 220, 0x000000, 0.3);

        // 2. Bin body with improved shading
        const binBody = this.add.graphics();

        // Main body color
        binBody.fillStyle(color, 1);
        binBody.fillRect(-90, -110, 180, 220);

        // Left shadow (darker)
        const darkerColor = Phaser.Display.Color.IntegerToRGB(color);
        const darkerShade = Phaser.Display.Color.GetColor(
            Math.max(0, darkerColor.r - 50),
            Math.max(0, darkerColor.g - 50),
            Math.max(0, darkerColor.b - 50)
        );
        binBody.fillStyle(darkerShade, 0.6);
        binBody.fillRect(-90, -110, 40, 220);

        // Right highlight
        const lighterShade = Phaser.Display.Color.GetColor(
            Math.min(255, darkerColor.r + 30),
            Math.min(255, darkerColor.g + 30),
            Math.min(255, darkerColor.b + 30)
        );
        binBody.fillStyle(lighterShade, 0.4);
        binBody.fillRect(50, -110, 40, 220);

        // 3. Lid (darker) with better depth
        const lidColor = Phaser.Display.Color.GetColor(
            Math.max(0, darkerColor.r - 30),
            Math.max(0, darkerColor.g - 30),
            Math.max(0, darkerColor.b - 30)
        );
        binBody.fillStyle(lidColor, 1);
        binBody.fillRect(-100, -120, 200, 18);

        // Lid highlight (more prominent)
        binBody.fillStyle(0xFFFFFF, 0.4);
        binBody.fillRect(-95, -118, 190, 6);

        // Lid rim/edge
        binBody.fillStyle(0x000000, 0.3);
        binBody.fillRect(-100, -102, 200, 2);

        // 4. Icon on bin based on type
        const icon = this.add.graphics();
        icon.lineStyle(3, 0xFFFFFF, 0.9);

        switch (binType) {
            case 'recyclable':
                // Recycling symbol (simplified)
                icon.beginPath();
                icon.arc(0, -30, 15, 0, Math.PI * 2);
                icon.strokePath();
                icon.beginPath();
                icon.moveTo(-10, -45);
                icon.lineTo(0, -50);
                icon.lineTo(10, -45);
                icon.strokePath();
                break;
            case 'compostable':
                // Leaf symbol
                icon.fillStyle(0xFFFFFF, 0.9);
                icon.fillEllipse(0, -35, 12, 20);
                icon.lineStyle(2, 0xFFFFFF, 0.9);
                icon.beginPath();
                icon.moveTo(0, -45);
                icon.lineTo(0, -25);
                icon.strokePath();
                break;
            case 'hazardous':
                // Warning triangle
                icon.lineStyle(3, 0xFFFFFF, 0.9);
                icon.beginPath();
                icon.moveTo(0, -50);
                icon.lineTo(-15, -20);
                icon.lineTo(15, -20);
                icon.closePath();
                icon.strokePath();
                icon.fillStyle(0xFFFFFF, 0.9);
                icon.fillCircle(0, -27, 2);
                icon.fillRect(-1, -40, 2, 10);
                break;
        }

        // 5. Label text (improved positioning)
        const text = this.add.text(0, 15, label, {
            fontSize: '18px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        container.add([shadow1, shadow2, binBody, icon, text]);
        container.setDepth(14);
        container.setData('binType', binType);
        container.setSize(180, 220);

        // Store original X for shake animation reset
        container.setData('originalX', x);

        return container;
    }

    createTrashItems() {
        // Item configuration with items scattered naturally around the forest
        // Bins are at: Recyclable (480, 900), Compostable (960, 900), Hazardous (1440, 900)
        // Items positioned to avoid being too close to bins and create natural distribution
        const trashItemsConfig = [
            { id: 'arkansas', type: 'hazardous', x: 240, y: 360, color: 0x006400, shape: 'sign', label: 'ARKANSAS' },
            { id: 'bottle1', type: 'recyclable', x: 350, y: 450, color: 0x4169E1, shape: 'cylinder', label: 'Plastic\nBottle' },
            { id: 'paper', type: 'recyclable', x: 680, y: 520, color: 0xF5F5DC, shape: 'rectangle', label: 'Paper' },
            { id: 'banana', type: 'compostable', x: 900, y: 420, color: 0xFFFF00, shape: 'curve', label: 'Banana\nPeel' },
            { id: 'foodscrap', type: 'compostable', x: 1120, y: 560, color: 0x8B4513, shape: 'blob', label: 'Food\nScraps' },
            { id: 'batteries', type: 'hazardous', x: 1350, y: 440, color: 0x2F4F4F, shape: 'rectangle', label: 'Batteries' },
            { id: 'paintcan', type: 'hazardous', x: 1600, y: 580, color: 0xC0C0C0, shape: 'cylinder', label: 'Paint\nCan' },
            { id: 'bottle2', type: 'recyclable', x: 520, y: 660, color: 0x87CEEB, shape: 'cylinder', label: 'Plastic\nBottle' }
        ];

        trashItemsConfig.forEach((config, index) => {
            const item = this.createTrashItem(config);

            // Store metadata
            item.setData('originalX', config.x);
            item.setData('originalY', config.y);
            item.setData('type', config.type);
            item.setData('id', config.id);

            // Make interactive and draggable
            item.setInteractive({ draggable: true, useHandCursor: true });
            item.setDepth(16);

            this.trashItems.push(item);
        });
    }

    createTrashItem(config) {
        const container = this.add.container(config.x, config.y);
        const graphics = this.add.graphics();

        switch (config.shape) {
            case 'cylinder': // Bottles, paint can
                if (config.id.includes('bottle')) {
                    // PLASTIC BOTTLE - Clean, modern design
                    // Shadow
                    graphics.fillStyle(0x000000, 0.25);
                    graphics.fillEllipse(0, 35, 35, 10);

                    // Cap
                    graphics.fillStyle(0x0066CC, 1);
                    graphics.fillRoundedRect(-6, -35, 12, 8, 2);
                    graphics.fillStyle(0x0088FF, 0.5);
                    graphics.fillRect(-5, -34, 4, 6);

                    // Neck
                    graphics.fillStyle(config.color, 1);
                    graphics.fillRect(-7, -27, 14, 10);

                    // Main body - rounded bottle shape
                    graphics.fillStyle(config.color, 0.9);
                    graphics.fillRoundedRect(-12, -17, 24, 45, 8);

                    // Left darker side
                    graphics.fillStyle(0x2080C0, 0.4);
                    graphics.fillRoundedRect(-12, -17, 8, 45, 8);

                    // Bright highlight stripe
                    graphics.fillStyle(0xFFFFFF, 0.7);
                    graphics.fillRoundedRect(2, -15, 4, 40, 2);

                    // Label area
                    graphics.fillStyle(0xFFFFFF, 0.8);
                    graphics.fillRoundedRect(-10, 0, 20, 12, 2);
                    graphics.fillStyle(config.color, 0.6);
                    graphics.fillRect(-8, 2, 16, 8);

                    // Bottom ridge
                    graphics.lineStyle(2, 0x1050A0, 0.5);
                    graphics.strokeRoundedRect(-10, 20, 20, 6, 3);
                } else {
                    // PAINT CAN - Industrial design
                    // Shadow
                    graphics.fillStyle(0x000000, 0.25);
                    graphics.fillEllipse(0, 35, 38, 12);

                    // Body
                    graphics.fillStyle(config.color, 1);
                    graphics.fillRoundedRect(-16, -15, 32, 42, 4);

                    // Metal bands
                    graphics.fillStyle(0x999999, 1);
                    graphics.fillRect(-16, -12, 32, 3);
                    graphics.fillRect(-16, 20, 32, 3);

                    // Left shadow
                    graphics.fillStyle(0x808080, 0.5);
                    graphics.fillRect(-16, -15, 10, 42);

                    // Right highlight
                    graphics.fillStyle(0xEEEEEE, 0.4);
                    graphics.fillRect(6, -15, 10, 42);

                    // Lid
                    graphics.fillStyle(0x888888, 1);
                    graphics.fillEllipse(0, -15, 32, 10);
                    graphics.fillStyle(0xAAAAAA, 1);
                    graphics.fillEllipse(0, -17, 28, 8);

                    // Handle
                    graphics.lineStyle(3, 0x888888, 1);
                    graphics.beginPath();
                    graphics.arc(0, -15, 18, -Math.PI, 0, false);
                    graphics.strokePath();

                    // Label
                    graphics.fillStyle(0xFFFFFF, 0.9);
                    graphics.fillRoundedRect(-12, -5, 24, 16, 2);
                }
                break;

            case 'rectangle': // Batteries, paper
                if (config.id === 'batteries') {
                    // BATTERIES - AA battery pack design
                    // Shadow
                    graphics.fillStyle(0x000000, 0.25);
                    graphics.fillEllipse(0, 30, 50, 12);

                    // Container background
                    graphics.fillStyle(0x1a1a1a, 1);
                    graphics.fillRoundedRect(-24, -22, 48, 48, 6);

                    // Batteries (2 AA batteries side by side)
                    for (let i = 0; i < 2; i++) {
                        const x = -12 + (i * 24);

                        // Battery body
                        graphics.fillStyle(config.color, 1);
                        graphics.fillRoundedRect(x - 8, -15, 16, 35, 3);

                        // Green/teal accent stripe
                        graphics.fillStyle(0x00FFAA, 1);
                        graphics.fillRect(x - 8, -5, 16, 8);

                        // Positive terminal
                        graphics.fillStyle(0x888888, 1);
                        graphics.fillCircle(x, -17, 5);
                        graphics.fillRect(x - 1.5, -20, 3, 3);

                        // Highlight
                        graphics.fillStyle(0xFFFFFF, 0.4);
                        graphics.fillRect(x + 2, -12, 3, 25);

                        // Plus symbol on stripe
                        graphics.fillStyle(0xFFFFFF, 1);
                        graphics.fillRect(x - 4, -2, 8, 1.5);
                        graphics.fillRect(x - 1.25, -5.5, 2.5, 8);
                    }

                    // Warning label
                    graphics.fillStyle(0xFFCC00, 1);
                    graphics.fillRect(-20, 22, 40, 2);
                } else {
                    // PAPER - Stack of white paper
                    // Shadow
                    graphics.fillStyle(0x000000, 0.25);
                    graphics.fillRect(-2, 28, 44, 10);

                    // Paper stack - multiple sheets
                    for (let i = 0; i < 3; i++) {
                        const offset = i * 2;
                        graphics.fillStyle(0xFFFFFF, 1 - (i * 0.1));
                        graphics.fillRect(-22 + offset, -20 + offset, 44, 46);

                        // Lines on paper
                        graphics.lineStyle(1, 0x3399FF, 0.6);
                        for (let line = 0; line < 5; line++) {
                            graphics.beginPath();
                            graphics.moveTo(-18 + offset, -12 + offset + (line * 8));
                            graphics.lineTo(18 + offset, -12 + offset + (line * 8));
                            graphics.strokePath();
                        }

                        // Paper edge shadow
                        graphics.fillStyle(0x000000, 0.1);
                        graphics.fillRect(-22 + offset, 24 + offset, 44, 2);
                    }

                    // Top paper fold corner
                    graphics.fillStyle(0xE8E8E8, 1);
                    graphics.beginPath();
                    graphics.moveTo(18, -20);
                    graphics.lineTo(18, -12);
                    graphics.lineTo(10, -20);
                    graphics.closePath();
                    graphics.fillPath();
                }
                break;

            case 'blob': // Food scraps
                // FOOD SCRAPS - Apple core and orange peel
                // Shadow
                graphics.fillStyle(0x000000, 0.25);
                graphics.fillEllipse(0, 32, 50, 15);

                // Orange peel
                graphics.fillStyle(0xFF8800, 1);
                graphics.fillCircle(10, 5, 14);
                graphics.fillCircle(15, -5, 10);

                // Orange peel texture
                graphics.fillStyle(0xFF6600, 0.6);
                graphics.fillCircle(8, 3, 5);
                graphics.fillCircle(16, -3, 4);

                // Orange peel highlight
                graphics.fillStyle(0xFFAA44, 0.7);
                graphics.fillCircle(14, -7, 5);

                // Apple core (brown)
                graphics.fillStyle(0xAA6633, 1);
                graphics.fillCircle(-8, 0, 12);
                graphics.fillCircle(-12, -6, 9);
                graphics.fillCircle(-4, -8, 8);

                // Apple core darker sections
                graphics.fillStyle(0x885522, 0.7);
                graphics.fillCircle(-10, 2, 6);
                graphics.fillCircle(-6, -6, 5);

                // Seeds visible in apple
                graphics.fillStyle(0x4A2511, 1);
                graphics.fillCircle(-9, -2, 2);
                graphics.fillCircle(-6, 1, 2);

                // Stem
                graphics.fillStyle(0x6B4423, 1);
                graphics.fillRect(-5, -14, 2, 6);

                // Leaf on stem
                graphics.fillStyle(0x228B22, 1);
                graphics.fillEllipse(-8, -13, 8, 5);

                // Lettuce leaf
                graphics.fillStyle(0x90EE90, 1);
                graphics.fillEllipse(-15, 8, 12, 18);
                graphics.fillEllipse(-8, 12, 10, 14);

                // Leaf veins
                graphics.lineStyle(1, 0x6B8E23, 0.6);
                graphics.beginPath();
                graphics.moveTo(-15, 2);
                graphics.lineTo(-15, 14);
                graphics.strokePath();
                break;

            case 'curve': // Banana Peel
                // SIMPLE CARTOON BANANA PEEL - Using basic shapes

                // Soft shadow
                graphics.fillStyle(0x000000, 0.18);
                graphics.fillEllipse(0, 8, 85, 18);

                // LEFT PEEL - Stretched horizontally to the left
                graphics.fillStyle(config.color, 1);
                graphics.fillEllipse(-26, 0, 52, 20);
                graphics.fillCircle(-44, 0, 12);

                // Left cream inner
                graphics.fillStyle(0xFFFDF0, 1);
                graphics.fillEllipse(-24, 0, 44, 13);

                // Left outline
                graphics.lineStyle(4, 0x4A3C28, 1);
                graphics.strokeEllipse(-26, 0, 52, 20);

                // RIGHT PEEL - Stretched horizontally to the right
                graphics.fillStyle(config.color, 1);
                graphics.fillEllipse(26, 0, 52, 20);
                graphics.fillCircle(44, 0, 12);

                // Right cream inner
                graphics.fillStyle(0xFFFDF0, 1);
                graphics.fillEllipse(24, 0, 44, 13);

                // Right outline
                graphics.lineStyle(4, 0x4A3C28, 1);
                graphics.strokeEllipse(26, 0, 52, 20);

                // TOP PEEL - Stretched vertically upward
                graphics.fillStyle(0xFFEB3B, 1);
                graphics.fillEllipse(0, -24, 18, 48);
                graphics.fillCircle(0, -42, 11);

                // Top cream inner
                graphics.fillStyle(0xFFFDF0, 1);
                graphics.fillEllipse(0, -22, 12, 40);

                // Top outline
                graphics.lineStyle(4, 0x4A3C28, 1);
                graphics.strokeEllipse(0, -24, 18, 48);

                // BOTTOM PEEL - Stretched vertically downward
                graphics.fillStyle(config.color, 1);
                graphics.fillEllipse(0, 24, 18, 48);
                graphics.fillCircle(0, 42, 11);

                // Bottom cream inner
                graphics.fillStyle(0xFFFDF0, 1);
                graphics.fillEllipse(0, 22, 12, 40);

                // Bottom outline
                graphics.lineStyle(4, 0x4A3C28, 1);
                graphics.strokeEllipse(0, 24, 18, 48);

                // Center connection point
                graphics.fillStyle(0xD9A521, 1);
                graphics.fillCircle(0, 0, 14);

                graphics.fillStyle(0xF5D76E, 1);
                graphics.fillCircle(0, 0, 10);

                graphics.lineStyle(4, 0x4A3C28, 1);
                graphics.strokeCircle(0, 0, 11);

                // Stem at top
                graphics.fillStyle(0x4D5E2F, 1);
                graphics.fillEllipse(0, -54, 9, 12);

                graphics.fillStyle(0x6B8548, 0.7);
                graphics.fillCircle(-1, -56, 4);

                graphics.lineStyle(3, 0x3A4624, 1);
                graphics.strokeEllipse(0, -54, 9, 12);

                // Brown spots for character
                graphics.fillStyle(0x8B4513, 0.65);
                graphics.fillCircle(-38, 0, 3.5);
                graphics.fillCircle(40, -1, 3);
                graphics.fillCircle(-1, -36, 2.5);
                graphics.fillCircle(0, 36, 3.5);
                graphics.fillCircle(32, 1, 2.5);
                graphics.fillCircle(-32, -1, 2.5);
                break;

            case 'sign': // Arkansas state sign
                // ARKANSAS SIGN - Green road sign style
                // Shadow
                graphics.fillStyle(0x000000, 0.25);
                graphics.fillRoundedRect(-38, 22, 76, 32, 4);

                // Sign background (dark green)
                graphics.fillStyle(config.color, 1);
                graphics.fillRoundedRect(-40, 20, 76, 32, 4);

                // White border on sign
                graphics.lineStyle(3, 0xFFFFFF, 1);
                graphics.strokeRoundedRect(-40, 20, 76, 32, 4);

                // Inner border
                graphics.lineStyle(2, 0xFFFFFF, 0.8);
                graphics.strokeRoundedRect(-37, 23, 70, 26, 3);

                // Sign post
                graphics.lineStyle(0);
                graphics.fillStyle(0x8B7355, 1);
                graphics.fillRect(-3, 52, 6, 30);

                // Post shadow
                graphics.fillStyle(0x6B5335, 0.6);
                graphics.fillRect(-3, 52, 2, 30);

                // Post highlight
                graphics.fillStyle(0xAB9375, 0.5);
                graphics.fillRect(1, 52, 2, 30);
                break;
        }

        container.add(graphics);

        // Add label text based on item type
        let labelY, fontSize, textColor, strokeColor, bgColor;

        if (config.shape === 'sign') {
            labelY = 36;
            fontSize = '14px';
            textColor = '#FFFFFF';
            strokeColor = '#000000';
            bgColor = 'transparent';
        } else {
            labelY = 50;
            fontSize = '12px';
            textColor = '#FFFFFF';
            strokeColor = '#000000';
            bgColor = '#00000099';
        }

        const text = this.add.text(0, labelY, config.label, {
            fontSize: fontSize,
            fontFamily: 'Arial Black',
            color: textColor,
            align: 'center',
            stroke: strokeColor,
            strokeThickness: 4,
            backgroundColor: bgColor,
            padding: { x: 6, y: 2 }
        }).setOrigin(0.5);

        container.add(text);

        // Set container size for bounds checking
        container.setSize(80, 80);

        return container;
    }

    setupDragAndDrop() {
        // Store hover glows for bins
        this.binHoverGlows = {};
        // Store hover tweens for items
        this.itemHoverTweens = {};
        // Store arrow indicators for bins
        this.binArrowIndicators = {};

        // Hover effects on items
        this.trashItems.forEach(item => {
            item.on('pointerover', () => {
                if (!this.isDragging) {
                    const itemId = item.getData('id');

                    // Kill any existing hover tween
                    if (this.itemHoverTweens[itemId]) {
                        this.itemHoverTweens[itemId].remove();
                    }

                    // Add pulsing hover effect with glow
                    this.itemHoverTweens[itemId] = this.tweens.add({
                        targets: item,
                        scale: 1.12,
                        duration: 400,
                        yoyo: true,
                        repeat: -1,
                        ease: 'Sine.easeInOut'
                    });

                    // Add temporary glow around item
                    const glow = this.add.circle(item.x, item.y, 60, 0xFFFFFF, 0);
                    glow.setDepth(15);
                    item.setData('hoverGlow', glow);

                    this.tweens.add({
                        targets: glow,
                        alpha: 0.25,
                        scale: 1.1,
                        duration: 300,
                        ease: 'Power2'
                    });
                }
            });

            item.on('pointerout', () => {
                if (!this.isDragging) {
                    const itemId = item.getData('id');

                    // Kill hover tween
                    if (this.itemHoverTweens[itemId]) {
                        this.itemHoverTweens[itemId].remove();
                        delete this.itemHoverTweens[itemId];
                    }

                    // Remove glow
                    const glow = item.getData('hoverGlow');
                    if (glow) {
                        this.tweens.add({
                            targets: glow,
                            alpha: 0,
                            duration: 200,
                            onComplete: () => glow.destroy()
                        });
                        item.setData('hoverGlow', null);
                    }

                    // Return to normal scale
                    this.tweens.add({
                        targets: item,
                        scale: 1.0,
                        duration: 300,
                        ease: 'Back.easeOut'
                    });
                }
            });
        });

        // Drag start
        this.input.on('dragstart', (pointer, gameObject) => {
            this.currentlyDragging = gameObject;
            this.isDragging = true;

            // Clear any hover effects
            const itemId = gameObject.getData('id');
            if (this.itemHoverTweens[itemId]) {
                this.itemHoverTweens[itemId].remove();
                delete this.itemHoverTweens[itemId];
            }

            // Remove hover glow if present
            const hoverGlow = gameObject.getData('hoverGlow');
            if (hoverGlow) {
                hoverGlow.destroy();
                gameObject.setData('hoverGlow', null);
            }

            // Visual feedback
            gameObject.setDepth(25);
            gameObject.setScale(1.15);

            // Add shadow underneath item
            const shadow = this.add.ellipse(
                gameObject.x,
                gameObject.y + 50,
                70, 25,
                0x000000, 0
            );
            shadow.setDepth(23);
            this.currentDragShadow = shadow;

            this.tweens.add({
                targets: shadow,
                alpha: 0.4,
                duration: 200,
                ease: 'Power2'
            });

            // Add glow effect to item
            const glow = this.add.circle(gameObject.x, gameObject.y, 50, 0xFFFFFF, 0);
            glow.setDepth(24);
            this.currentDragGlow = glow;

            this.tweens.add({
                targets: glow,
                alpha: 0.35,
                scale: 1.3,
                duration: 300,
                ease: 'Power2'
            });

            // Add pickup particle effect
            this.createPickupEffect(gameObject.x, gameObject.y);

            // Play pickup sound
            this.playSound('item_pickup');
        });

        // Dragging
        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            gameObject.x = dragX;
            gameObject.y = dragY;

            // Move glow with item
            if (this.currentDragGlow) {
                this.currentDragGlow.x = dragX;
                this.currentDragGlow.y = dragY;
            }

            // Move shadow with item
            if (this.currentDragShadow) {
                this.currentDragShadow.x = dragX;
                this.currentDragShadow.y = dragY + 50;
            }

            // Highlight bins when hovering over them
            this.updateBinHighlights(gameObject);
        });

        // Drag end
        this.input.on('dragend', (pointer, gameObject) => {
            this.isDragging = false;
            gameObject.setScale(1.0);

            // Remove drag glow
            if (this.currentDragGlow) {
                this.tweens.add({
                    targets: this.currentDragGlow,
                    alpha: 0,
                    duration: 200,
                    onComplete: () => {
                        this.currentDragGlow.destroy();
                        this.currentDragGlow = null;
                    }
                });
            }

            // Remove drag shadow
            if (this.currentDragShadow) {
                this.tweens.add({
                    targets: this.currentDragShadow,
                    alpha: 0,
                    duration: 200,
                    onComplete: () => {
                        this.currentDragShadow.destroy();
                        this.currentDragShadow = null;
                    }
                });
            }

            // Clear bin highlights
            this.clearBinHighlights();

            const droppedBin = this.checkItemInBin(gameObject);

            if (droppedBin) {
                const isCorrect = this.validateSort(gameObject, droppedBin);
                if (isCorrect) {
                    this.handleCorrectSort(gameObject, droppedBin);
                } else {
                    this.handleIncorrectSort(gameObject, droppedBin);
                }
            } else {
                // Return to original position
                this.returnItemToOrigin(gameObject);
            }

            gameObject.setDepth(16);
            this.currentlyDragging = null;
        });
    }

    updateBinHighlights(item) {
        const itemBounds = item.getBounds();
        const expandedHitArea = 30;

        for (let binKey in this.bins) {
            const bin = this.bins[binKey];
            const binBounds = bin.getBounds();

            const hitArea = new Phaser.Geom.Rectangle(
                binBounds.x - expandedHitArea,
                binBounds.y - expandedHitArea,
                binBounds.width + (expandedHitArea * 2),
                binBounds.height + (expandedHitArea * 2)
            );

            const isHovering = Phaser.Geom.Rectangle.Contains(hitArea, itemBounds.centerX, itemBounds.centerY);

            // Add or update glow
            if (isHovering) {
                if (!this.binHoverGlows[binKey]) {
                    const binType = bin.getData('binType');
                    const itemType = item.getData('type');
                    const isCorrectBin = itemType === binType;

                    const glowColor = isCorrectBin ? 0x00FF00 : 0xFFAA00;

                    // Create multi-layered glow effect
                    const outerGlow = this.add.rectangle(bin.x, bin.y, 220, 260, glowColor, 0);
                    outerGlow.setDepth(13);

                    const innerGlow = this.add.rectangle(bin.x, bin.y, 200, 240, glowColor, 0);
                    innerGlow.setDepth(13);

                    // Animate outer glow with pulse
                    this.tweens.add({
                        targets: outerGlow,
                        alpha: 0.2,
                        duration: 200,
                        ease: 'Power2'
                    });

                    const outerPulse = this.tweens.add({
                        targets: outerGlow,
                        alpha: 0.35,
                        duration: 600,
                        yoyo: true,
                        repeat: -1,
                        ease: 'Sine.easeInOut'
                    });

                    // Animate inner glow
                    this.tweens.add({
                        targets: innerGlow,
                        alpha: 0.4,
                        duration: 200,
                        ease: 'Power2'
                    });

                    // Store both glows and the tween
                    this.binHoverGlows[binKey] = {
                        outer: outerGlow,
                        inner: innerGlow,
                        pulse: outerPulse
                    };

                    // Add upward arrow indicators for correct bin
                    if (isCorrectBin) {
                        this.createBinArrowIndicators(bin.x, bin.y, binKey);
                    }
                }
            } else {
                // Remove glow if not hovering
                if (this.binHoverGlows[binKey]) {
                    const glowData = this.binHoverGlows[binKey];

                    // Remove pulse tween
                    if (glowData.pulse) {
                        glowData.pulse.remove();
                    }

                    // Fade out glows
                    this.tweens.add({
                        targets: [glowData.outer, glowData.inner],
                        alpha: 0,
                        duration: 200,
                        onComplete: () => {
                            glowData.outer.destroy();
                            glowData.inner.destroy();
                        }
                    });

                    // Remove arrow indicators
                    if (this.binArrowIndicators && this.binArrowIndicators[binKey]) {
                        this.binArrowIndicators[binKey].forEach(arrow => {
                            this.tweens.add({
                                targets: arrow,
                                alpha: 0,
                                duration: 150,
                                onComplete: () => arrow.destroy()
                            });
                        });
                        delete this.binArrowIndicators[binKey];
                    }

                    delete this.binHoverGlows[binKey];
                }
            }
        }
    }

    clearBinHighlights() {
        for (let binKey in this.binHoverGlows) {
            const glowData = this.binHoverGlows[binKey];

            // Remove pulse tween
            if (glowData.pulse) {
                glowData.pulse.remove();
            }

            // Fade out glows
            this.tweens.add({
                targets: [glowData.outer, glowData.inner],
                alpha: 0,
                duration: 200,
                onComplete: () => {
                    glowData.outer.destroy();
                    glowData.inner.destroy();
                }
            });

            // Remove arrow indicators
            if (this.binArrowIndicators && this.binArrowIndicators[binKey]) {
                this.binArrowIndicators[binKey].forEach(arrow => {
                    this.tweens.add({
                        targets: arrow,
                        alpha: 0,
                        duration: 150,
                        onComplete: () => arrow.destroy()
                    });
                });
                delete this.binArrowIndicators[binKey];
            }
        }
        this.binHoverGlows = {};
    }

    checkItemInBin(item) {
        const itemBounds = item.getBounds();
        const expandedHitArea = 30; // Generous hit detection

        for (let binKey in this.bins) {
            const bin = this.bins[binKey];
            const binBounds = bin.getBounds();

            // Check if item center is within expanded bin bounds
            const hitArea = new Phaser.Geom.Rectangle(
                binBounds.x - expandedHitArea,
                binBounds.y - expandedHitArea,
                binBounds.width + (expandedHitArea * 2),
                binBounds.height + (expandedHitArea * 2)
            );

            if (Phaser.Geom.Rectangle.Contains(hitArea, itemBounds.centerX, itemBounds.centerY)) {
                return bin;
            }
        }

        return null;
    }

    validateSort(item, bin) {
        const itemType = item.getData('type');
        const binType = bin.getData('binType');

        return itemType === binType;
    }

    returnItemToOrigin(item) {
        this.tweens.add({
            targets: item,
            x: item.getData('originalX'),
            y: item.getData('originalY'),
            duration: 300,
            ease: 'Back.easeOut'
        });
    }

    handleCorrectSort(item, bin) {
        // 1. Disable interaction
        item.disableInteractive();

        // 2. Track progress
        this.sortedItems.push(item.getData('id'));

        // 3. Bin glow green animation
        const binGlow = this.add.rectangle(
            bin.x, bin.y,
            200, 240,
            0x00FF00, 0
        );
        binGlow.setDepth(13);

        this.tweens.add({
            targets: binGlow,
            alpha: 0.6,
            duration: 200,
            yoyo: true,
            onComplete: () => binGlow.destroy()
        });

        // 4. Item flies into bin and disappears
        this.tweens.add({
            targets: item,
            x: bin.x,
            y: bin.y,
            scale: 0.3,
            alpha: 0,
            duration: 400,
            ease: 'Power2',
            onComplete: () => {
                item.destroy();
                this.updateProgress();
            }
        });

        // 6. Sparkle effect
        this.createSparkleEffect(item.x, item.y);

        // 7. Play success sound
        this.playSound('success_sort');
    }

    handleIncorrectSort(item, bin) {
        // 1. Bin shakes red
        const binShake = this.add.rectangle(
            bin.x, bin.y,
            200, 240,
            0xFF0000, 0
        );
        binShake.setDepth(13);

        this.tweens.add({
            targets: binShake,
            alpha: 0.5,
            duration: 150,
            yoyo: true,
            repeat: 1,
            onComplete: () => binShake.destroy()
        });

        // 2. Shake bin container
        const originalX = bin.getData('originalX');
        this.tweens.add({
            targets: bin,
            x: originalX + 10,
            duration: 50,
            yoyo: true,
            repeat: 3,
            ease: 'Power2',
            onComplete: () => {
                bin.x = originalX; // Reset position
            }
        });

        // 3. Return item to original position
        this.tweens.add({
            targets: item,
            x: item.getData('originalX'),
            y: item.getData('originalY'),
            alpha: 1,
            duration: 300,
            ease: 'Back.easeOut'
        });

        // 4. Play error sound
        this.playSound('error_sort');
    }

    showArkansasReaction() {
        const reaction = this.add.text(960, 300, 'Good riddance!', {
            fontSize: '32px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000',
            strokeThickness: 4,
            backgroundColor: '#000000AA',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setAlpha(0).setDepth(27);

        this.tweens.add({
            targets: reaction,
            alpha: 1,
            y: 280,
            duration: 300,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.time.delayedCall(1500, () => {
                    this.tweens.add({
                        targets: reaction,
                        alpha: 0,
                        y: 260,
                        duration: 300,
                        onComplete: () => reaction.destroy()
                    });
                });
            }
        });
    }

    createProgressUI() {
        const { width } = this.cameras.main;
        const container = this.add.container(width / 2, 50);

        // Compact background with rounded appearance
        const bg = this.add.graphics();
        bg.fillStyle(0x1a1a1a, 0.85);
        bg.fillRoundedRect(-160, -25, 320, 50, 10);

        // Subtle glow effect
        bg.lineStyle(2, 0xFFD700, 0.6);
        bg.strokeRoundedRect(-160, -25, 320, 50, 10);

        // Progress bar background (compact)
        this.progressBarBg = this.add.graphics();
        this.progressBarBg.fillStyle(0x333333, 1);
        this.progressBarBg.fillRoundedRect(-140, -10, 180, 20, 5);

        // Progress bar fill (starts at 0 width) with gradient effect
        this.progressBarFill = this.add.graphics();
        this.progressBarFill.setDepth(1);

        // Counter text (more compact)
        this.progressText = this.add.text(75, 0, '0/8', {
            fontSize: '18px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000',
            strokeThickness: 3
        }).setOrigin(0.5);

        container.add([bg, this.progressBarBg, this.progressBarFill, this.progressText]);
        container.setDepth(20);
    }

    updateProgress() {
        const progress = this.sortedItems.length / this.totalItems;

        // Redraw progress bar with gradient
        this.progressBarFill.clear();
        const fillWidth = 180 * progress;
        if (fillWidth > 0) {
            // Create gradient effect from green to lime
            this.progressBarFill.fillStyle(0x22AA22, 1);
            this.progressBarFill.fillRoundedRect(-140, -10, fillWidth, 20, 5);

            // Add highlight on top
            this.progressBarFill.fillStyle(0x44FF44, 0.4);
            this.progressBarFill.fillRoundedRect(-140, -10, fillWidth, 8, 5);
        }

        // Update text with cleaner format
        this.progressText.setText(`${this.sortedItems.length}/${this.totalItems}`);

        // Check completion
        if (this.sortedItems.length === this.totalItems) {
            this.time.delayedCall(500, () => {
                this.playCompletionSequence();
            });
        }
    }

    playCompletionSequence() {
        // Disable all interactions
        this.trashItems.forEach(item => {
            if (item.active) {
                item.disableInteractive();
            }
        });

        // Stage 1: Clear pollution (0ms)
        this.clearPollution();

        // Stage 2: Brighten forest (300ms)
        this.time.delayedCall(300, () => {
            this.brightenForest();
        });

        // Stage 3: Show animals (800ms)
        this.time.delayedCall(800, () => {
            this.showAnimals();
        });

        // Stage 4: Sun breaks through (1200ms)
        this.time.delayedCall(1200, () => {
            this.showSunlight();
        });

        // Stage 5: Minion dialogue (2500ms)
        this.time.delayedCall(2500, () => {
            this.showMinionDialogue();
        });

        // Play fanfare sound
        this.playSound('completion_fanfare');
    }

    clearPollution() {
        this.tweens.add({
            targets: this.pollutionOverlay,
            alpha: 0,
            duration: 500,
            ease: 'Power2'
        });
    }

    brightenForest() {
        const { width, height } = this.cameras.main;

        // Create vibrant background (initially hidden)
        const vibrantBg = this.add.graphics();
        vibrantBg.fillGradientStyle(0x87CEEB, 0x87CEEB, 0x228B22, 0x228B22, 1);
        vibrantBg.fillRect(0, 0, width, height);
        vibrantBg.setDepth(0);
        vibrantBg.setAlpha(0);

        // Fade in vibrant background
        this.tweens.add({
            targets: vibrantBg,
            alpha: 1,
            duration: 1000,
            ease: 'Power2'
        });

        // Trees grow happier (scale up)
        this.trees.forEach(tree => {
            this.tweens.add({
                targets: tree,
                scaleY: 1.2,
                duration: 1000,
                ease: 'Back.easeOut'
            });
        });
    }

    showAnimals() {
        const { width, height } = this.cameras.main;

        // Birds fly in from left
        this.createBirds();

        // Deer emerges from behind tree
        const deer = this.add.graphics();
        deer.fillStyle(0x8B4513, 1);
        deer.fillEllipse(200, 400, 60, 80); // Body
        deer.fillEllipse(200, 360, 40, 50); // Head
        // Legs
        deer.fillRect(180, 430, 8, 40);
        deer.fillRect(210, 430, 8, 40);
        // Antlers
        deer.fillStyle(0x654321, 1);
        deer.fillRect(195, 340, 3, 15);
        deer.fillRect(202, 340, 3, 15);
        deer.setDepth(10);
        deer.setAlpha(0);
        deer.setPosition(150, 0);

        this.tweens.add({
            targets: deer,
            alpha: 1,
            x: 200,
            duration: 1000,
            ease: 'Power2'
        });

        // Rabbits hop out
        this.createRabbits();
    }

    createBirds() {
        const { width } = this.cameras.main;

        for (let i = 0; i < 3; i++) {
            const bird = this.add.graphics();
            bird.fillStyle(0x000000, 1);

            // Simple bird shape (V shape)
            bird.beginPath();
            bird.moveTo(0, 0);
            bird.lineTo(-10, -5);
            bird.moveTo(0, 0);
            bird.lineTo(10, -5);
            bird.strokePath();
            bird.lineStyle(2, 0x000000, 1);
            bird.strokePath();

            bird.setPosition(-100, 200 + (i * 40));
            bird.setDepth(10);

            // Fly across screen
            this.tweens.add({
                targets: bird,
                x: width + 100,
                y: 180 + (i * 40),
                duration: 3000 + (i * 500),
                ease: 'Linear'
            });

            // Flapping animation
            this.tweens.add({
                targets: bird,
                scaleY: 0.8,
                duration: 200,
                yoyo: true,
                repeat: -1
            });
        }
    }

    createRabbits() {
        const { width } = this.cameras.main;

        for (let i = 0; i < 2; i++) {
            const rabbit = this.add.graphics();
            rabbit.fillStyle(0x808080, 1);

            // Body
            rabbit.fillCircle(0, 0, 15);
            // Head
            rabbit.fillCircle(0, -15, 10);
            // Ears
            rabbit.fillEllipse(-5, -25, 4, 12);
            rabbit.fillEllipse(5, -25, 4, 12);

            rabbit.setPosition(width - 200 - (i * 100), 620);
            rabbit.setDepth(10);
            rabbit.setAlpha(0);

            this.tweens.add({
                targets: rabbit,
                alpha: 1,
                duration: 500,
                delay: i * 300
            });

            // Hopping animation
            this.tweens.add({
                targets: rabbit,
                y: 615,
                duration: 400,
                yoyo: true,
                repeat: -1,
                delay: i * 300
            });
        }
    }

    showSunlight() {
        const { width } = this.cameras.main;

        // Sun glow in top center
        const sun = this.add.circle(width / 2, -100, 150, 0xFFFF00, 0.6);
        sun.setDepth(3);
        sun.setScale(0);

        this.tweens.add({
            targets: sun,
            scale: 1,
            alpha: 0.4,
            duration: 2000,
            ease: 'Power2'
        });

        // Sun rays (8 rays radiating outward)
        for (let i = 0; i < 8; i++) {
            const ray = this.add.graphics();
            ray.fillStyle(0xFFFF00, 0.3);
            ray.fillTriangle(
                width / 2, -100,
                900 + (i * 100), 300,
                920 + (i * 100), 300
            );
            ray.setDepth(3);
            ray.setAlpha(0);

            this.tweens.add({
                targets: ray,
                alpha: 0.3,
                duration: 1000,
                delay: i * 100,
                ease: 'Power2'
            });
        }
    }

    showMinionDialogue() {
        const { width, height } = this.cameras.main;

        // Create Minion character (reuse Scene1's drawing code)
        this.createMinionCharacter();

        // Dialogue container (same style as Scene1)
        const dialogueContainer = this.add.container(width / 2, height - 160);

        // Multi-layer shadow (Scene1 pattern)
        const shadow1 = this.add.rectangle(0, 0, 1400, 150, 0x000000, 0.3);
        const shadow2 = this.add.rectangle(0, -2, 1400, 150, 0x000000, 0.2);

        // Main box
        const mainBox = this.add.rectangle(0, -4, 1400, 150, 0x1a1a1a, 0.95);

        // Inner highlight
        const innerHighlight = this.add.rectangle(0, -6, 1380, 130, 0x2a2a2a, 0.5);

        // Gold triple border (Scene1 pattern)
        const border = this.add.graphics();
        border.lineStyle(3, 0xFFD700, 1);
        border.strokeRect(-700, -79, 1400, 150);
        border.strokeRect(-695, -74, 1390, 140);
        border.strokeRect(-690, -69, 1380, 130);

        // Dialogue text
        const text = this.add.text(0, -10, '', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#FFFFFF',
            align: 'center',
            wordWrap: { width: 1300 }
        }).setOrigin(0.5);

        // Continue indicator
        const continueIndicator = this.add.text(0, 50, '▼ Click to continue', {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#FFD700'
        }).setOrigin(0.5).setAlpha(0);

        dialogueContainer.add([shadow1, shadow2, mainBox, innerHighlight, border, text, continueIndicator]);
        dialogueContainer.setDepth(27);
        dialogueContainer.setAlpha(0);

        // Fade in dialogue
        this.tweens.add({
            targets: dialogueContainer,
            alpha: 1,
            duration: 500
        });

        // Typewriter effect for text
        const fullText = "Woohoo! Forest saved! But... how me know what goes where? Someone must be teaching Minion...";
        this.typewriterText(text, fullText, continueIndicator);
    }

    createMinionCharacter() {
        const { width, height } = this.cameras.main;

        // Minion character positioned at bottom right
        const minionContainer = this.add.container(width - 200, height - 200);
        minionContainer.setScale(0.8);

        // Shadow on floor
        const minionShadow = this.add.ellipse(-8, 58, 75, 28, 0x000000, 0.35);

        // Minion body with realistic shading
        const bodyBack = this.add.ellipse(0, 0, 84, 104, 0xD4B81E, 1);
        const bodyMain = this.add.ellipse(0, 0, 80, 100, 0xFFE135, 1);

        // Left shadow side
        const bodyShadow = this.add.ellipse(-20, 0, 35, 95, 0xD4A01E, 0.7);

        // Right highlight side
        const bodyHighlight = this.add.ellipse(20, 0, 25, 90, 0xFFFF88, 0.4);

        // Shine spot (top-right)
        const bodyShine = this.add.ellipse(15, -25, 15, 20, 0xFFFFFF, 0.6);

        // Arms
        const armLeft = this.add.ellipse(-50, 20, 20, 45, 0xFFE135, 1);
        const armLeftShadow = this.add.ellipse(-52, 22, 18, 42, 0xD4A01E, 0.5);

        const armRight = this.add.ellipse(50, 20, 20, 45, 0xFFE135, 1);
        const armRightHighlight = this.add.ellipse(52, 18, 15, 35, 0xFFFF88, 0.3);

        // Hands (3-fingered)
        const handLeft = this.add.ellipse(-50, 45, 22, 18, 0xFFE135, 1);
        const handLeftShadow = this.add.ellipse(-52, 47, 20, 16, 0xD4A01E, 0.5);

        const handRight = this.add.ellipse(50, 45, 22, 18, 0xFFE135, 1);
        const handRightHighlight = this.add.ellipse(52, 43, 18, 14, 0xFFFF88, 0.3);

        // Overalls (denim blue)
        const overallsBottom = this.add.rectangle(0, 35, 72, 42, 0x1E3A8A, 1);
        const overallsMain = this.add.rectangle(0, 35, 68, 38, 0x2563EB, 1);
        const overallsShadow = this.add.rectangle(-18, 35, 25, 38, 0x1E40AF, 0.6);
        const overallsHighlight = this.add.rectangle(18, 35, 20, 38, 0x60A5FA, 0.4);

        // Straps
        const strapLeft = this.add.rectangle(-15, 0, 12, 50, 0x1E3A8A, 1);
        const strapRight = this.add.rectangle(15, 0, 12, 50, 0x1E3A8A, 1);

        // Buttons
        const buttonLeft = this.add.circle(-15, -10, 5, 0x374151, 1);
        const buttonLeftHighlight = this.add.circle(-14, -11, 2, 0x9CA3AF, 1);

        const buttonRight = this.add.circle(15, -10, 5, 0x374151, 1);
        const buttonRightHighlight = this.add.circle(16, -11, 2, 0x9CA3AF, 1);

        // Pocket
        const pocket = this.add.rectangle(0, 40, 35, 20, 0x1E3A8A, 1);
        const pocketTop = this.add.rectangle(0, 32, 35, 3, 0x1E40AF, 1);

        // Goggle strap
        const goggleStrap = this.add.ellipse(0, -15, 88, 25, 0x374151, 1);

        // Goggle frame (single large goggle)
        const goggleFrameOuter = this.add.circle(0, -15, 32, 0x374151, 1);
        const goggleFrame = this.add.circle(0, -15, 30, 0x52525B, 1);

        // Lens
        const goggleLens = this.add.circle(0, -15, 26, 0xE0F2FE, 0.9);

        // Lens reflections
        const lensReflection = this.add.ellipse(-8, -22, 12, 8, 0xFFFFFF, 0.8);
        const lensReflection2 = this.add.circle(10, -10, 5, 0xFFFFFF, 0.6);

        // Iris and pupil
        const iris = this.add.circle(0, -15, 12, 0x78350F, 1);
        const pupil = this.add.circle(2, -15, 6, 0x000000, 1);
        const pupilHighlight = this.add.circle(3, -17, 2, 0xFFFFFF, 1);

        // Mouth (simple smile)
        const mouthGraphics = this.add.graphics();
        mouthGraphics.lineStyle(3, 0x000000, 1);
        mouthGraphics.beginPath();
        mouthGraphics.arc(0, 5, 15, 0.3, Math.PI - 0.3, false);
        mouthGraphics.strokePath();

        // Teeth
        mouthGraphics.fillStyle(0xFFFFFF, 1);
        mouthGraphics.fillRect(-8, 5, 5, 6);
        mouthGraphics.fillRect(-2, 5, 5, 6);
        mouthGraphics.fillRect(4, 5, 5, 6);

        // Add all parts to container
        minionContainer.add([
            minionShadow, bodyBack, bodyMain, bodyShadow, bodyHighlight, bodyShine,
            armLeft, armLeftShadow, handLeft, handLeftShadow,
            armRight, armRightHighlight, handRight, handRightHighlight,
            overallsBottom, overallsMain, overallsShadow, overallsHighlight,
            strapLeft, strapRight, buttonLeft, buttonLeftHighlight, buttonRight, buttonRightHighlight,
            pocket, pocketTop, goggleStrap, goggleFrameOuter, goggleFrame, goggleLens,
            lensReflection, lensReflection2, iris, pupil, pupilHighlight, mouthGraphics
        ]);
        minionContainer.setDepth(26);

        // Breathing animation
        this.tweens.add({
            targets: minionContainer,
            scaleY: 0.82,
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    typewriterText(textObject, fullText, continueIndicator) {
        this.isTyping = true;
        let currentIndex = 0;

        this.typewriterEvent = this.time.addEvent({
            delay: 40, // 40ms per character
            callback: () => {
                textObject.setText(fullText.substring(0, currentIndex + 1));
                currentIndex++;

                if (currentIndex >= fullText.length) {
                    this.typewriterEvent.remove();
                    this.isTyping = false;
                    this.showContinueIndicator(continueIndicator);
                }
            },
            loop: true
        });

        // Allow click to skip typewriter
        const skipHandler = () => {
            if (this.isTyping) {
                this.typewriterEvent.remove();
                textObject.setText(fullText);
                this.isTyping = false;
                this.showContinueIndicator(continueIndicator);
            } else {
                this.showTransitionText();
            }
            this.input.off('pointerdown', skipHandler);
        };

        this.input.on('pointerdown', skipHandler);
    }

    showContinueIndicator(indicator) {
        this.tweens.add({
            targets: indicator,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });

        // Pulsing glow effect
        this.tweens.add({
            targets: indicator,
            alpha: 0.4,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Click to continue (already handled in typewriterText)
    }

    showTransitionText() {
        const { width, height } = this.cameras.main;

        // Create transition text
        const transitionText = this.add.text(width / 2, height / 2, 'Next stop: The Ocean!', {
            fontSize: '48px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5).setAlpha(0).setDepth(30);

        // Fade in text
        this.tweens.add({
            targets: transitionText,
            alpha: 1,
            scale: 1.2,
            duration: 500,
            ease: 'Back.easeOut'
        });

        // Hold for 1.5 seconds, then transition
        this.time.delayedCall(1500, () => {
            this.transitionToScene3();
        });
    }

    transitionToScene3() {
        // Fade out camera
        this.cameras.main.fadeOut(500, 0, 0, 0);

        // Start Scene 3 after fade completes
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('Scene3');
        });
    }

    playSound(key) {
        if (this.cache.audio.exists(key)) {
            this.sound.play(key);
        }
    }

    createSparkleEffect(x, y) {
        const sparkles = [];
        for (let i = 0; i < 8; i++) {
            const sparkle = this.add.circle(x, y, 5, 0xFFFF00, 1);
            sparkle.setDepth(28);
            sparkles.push(sparkle);

            const angle = (Math.PI * 2 / 8) * i;
            const distance = 50;

            this.tweens.add({
                targets: sparkle,
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                alpha: 0,
                duration: 500,
                ease: 'Power2',
                onComplete: () => sparkle.destroy()
            });
        }
    }

    createBinArrowIndicators(binX, binY, binKey) {
        // Create upward-pointing arrows above the bin to indicate correct drop zone
        this.binArrowIndicators[binKey] = [];

        for (let i = 0; i < 3; i++) {
            const arrow = this.add.graphics();
            arrow.fillStyle(0x00FF00, 0);
            arrow.fillTriangle(
                -8, 0,
                8, 0,
                0, -12
            );
            arrow.setPosition(binX, binY - 140 - (i * 15));
            arrow.setDepth(15);

            this.binArrowIndicators[binKey].push(arrow);

            // Fade in and animate upward
            this.tweens.add({
                targets: arrow,
                alpha: 0.8 - (i * 0.2),
                y: binY - 150 - (i * 15),
                duration: 300,
                ease: 'Power2'
            });

            // Continuous bounce animation
            this.tweens.add({
                targets: arrow,
                y: binY - 155 - (i * 15),
                duration: 600,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 100
            });
        }
    }

    createPickupEffect(x, y) {
        // Create small particle burst on pickup
        const particles = [];
        const colors = [0xFFFFFF, 0xFFD700, 0x87CEEB];

        for (let i = 0; i < 12; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            const particle = this.add.circle(x, y, 3 + Math.random() * 3, color, 1);
            particle.setDepth(26);
            particles.push(particle);

            const angle = (Math.PI * 2 / 12) * i + (Math.random() - 0.5) * 0.5;
            const distance = 30 + Math.random() * 20;
            const duration = 300 + Math.random() * 200;

            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance - 20,
                alpha: 0,
                scale: 0,
                duration: duration,
                ease: 'Power2',
                onComplete: () => particle.destroy()
            });
        }
    }
}
