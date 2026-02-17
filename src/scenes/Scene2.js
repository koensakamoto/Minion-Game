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
        const groundY = height * 0.58;

        // 1. Sky gradient (hazy, polluted teal-grey)
        const background = this.add.graphics();
        background.fillGradientStyle(0x4A7A6B, 0x4A7A6B, 0x2E5244, 0x2E5244, 1);
        background.fillRect(0, 0, width, groundY);
        background.setDepth(0);

        // 2. Distant fog bank (atmospheric depth)
        const fogBg = this.add.graphics();
        fogBg.fillStyle(0x6A9B8A, 0.35);
        fogBg.fillRect(0, height * 0.25, width, groundY - height * 0.25);
        fogBg.setDepth(0);

        // 3. Ground layer — textured dirt
        const ground = this.add.graphics();
        ground.fillStyle(0x3D3028, 1);
        ground.fillRect(0, groundY, width, height - groundY);
        // Lighter top strip for ground edge
        ground.fillStyle(0x4E3C2C, 1);
        ground.fillRect(0, groundY, width, 18);
        // Sparse dirt patches
        for (let i = 0; i < 14; i++) {
            const px = 80 + i * 130 + (i % 3) * 20;
            const py = groundY + 8 + (i % 4) * 6;
            ground.fillStyle(0x5A4535, 0.4);
            ground.fillEllipse(px, py, 60 + (i % 3) * 20, 10);
        }
        ground.setDepth(6);

        // 4. Grass tufts along ground edge
        const grass = this.add.graphics();
        for (let i = 0; i < 22; i++) {
            const gx = 40 + i * 90 + (i % 5) * 10;
            const gy = groundY;
            grass.fillStyle(0x3A5C2A, 0.85);
            // Three blades per tuft
            for (let b = -1; b <= 1; b++) {
                grass.fillTriangle(
                    gx + b * 7, gy,
                    gx + b * 7 + 4, gy,
                    gx + b * 7 + 2, gy - 14 - Math.abs(b) * 4
                );
            }
        }
        grass.setDepth(7);

        // 5. Background tree silhouettes (distant, misty)
        const bgTreeData = [
            { x: 120, scale: 0.65, hue: 0x2A4A28 },
            { x: 310, scale: 0.7,  hue: 0x2A4A28 },
            { x: 520, scale: 0.6,  hue: 0x263D23 },
            { x: 720, scale: 0.72, hue: 0x2A4A28 },
            { x: 950, scale: 0.58, hue: 0x263D23 },
            { x: 1170, scale: 0.68, hue: 0x2A4A28 },
            { x: 1370, scale: 0.63, hue: 0x263D23 },
            { x: 1560, scale: 0.7,  hue: 0x2A4A28 },
            { x: 1750, scale: 0.62, hue: 0x263D23 },
        ];

        bgTreeData.forEach(td => {
            const tree = this.add.graphics();
            const tx = td.x;
            const trunkH = 130 * td.scale;
            const trunkW = 22 * td.scale;
            const trunkTopY = groundY - trunkH;

            // Trunk
            tree.fillStyle(0x2A2018, 0.75);
            tree.fillRect(tx - trunkW * 0.5, trunkTopY, trunkW, trunkH);
            // Trunk highlight
            tree.fillStyle(0x3A2E22, 0.5);
            tree.fillRect(tx - trunkW * 0.15, trunkTopY, trunkW * 0.3, trunkH);

            // Canopy — three overlapping blobs
            const cY = trunkTopY - 10 * td.scale;
            const cR = 80 * td.scale;
            tree.fillStyle(td.hue, 0.7);
            tree.fillEllipse(tx, cY, cR * 2, cR * 1.4);
            tree.fillEllipse(tx - cR * 0.55, cY + cR * 0.18, cR * 1.3, cR * 1.1);
            tree.fillEllipse(tx + cR * 0.55, cY + cR * 0.18, cR * 1.3, cR * 1.1);

            // Canopy dark underside shadow
            tree.fillStyle(0x1A2E18, 0.35);
            tree.fillEllipse(tx, cY + cR * 0.5, cR * 1.8, cR * 0.6);

            tree.setDepth(1);
            this.trees.push(tree);
        });

        // 6. Mid-ground trees (more detailed, primary scene trees)
        const midTreeData = [
            { x: 210,  trunkH: 175, trunkW: 30, cR: 105, dark: 0x3A5528, mid: 0x4A6B35, lite: 0x5A7D42 },
            { x: 730,  trunkH: 190, trunkW: 28, cR: 95,  dark: 0x354E22, mid: 0x46632E, lite: 0x587A3A },
            { x: 1100, trunkH: 180, trunkW: 32, cR: 110, dark: 0x3A5528, mid: 0x4A6B35, lite: 0x5A7D42 },
            { x: 1520, trunkH: 170, trunkW: 26, cR: 90,  dark: 0x354E22, mid: 0x46632E, lite: 0x587A3A },
            { x: 1820, trunkH: 195, trunkW: 30, cR: 100, dark: 0x3A5528, mid: 0x4A6B35, lite: 0x5A7D42 },
        ];

        midTreeData.forEach(td => {
            const tree = this.add.graphics();
            const tx = td.x;
            const trunkTopY = groundY - td.trunkH;
            const tw2 = td.trunkW * 0.5;

            // Trunk shadow (slightly offset)
            tree.fillStyle(0x1A1208, 0.6);
            tree.fillRect(tx - tw2 + 4, trunkTopY, td.trunkW, td.trunkH);

            // Trunk base (darker)
            tree.fillStyle(0x2A1E10, 1);
            tree.fillRect(tx - tw2, trunkTopY, td.trunkW, td.trunkH);

            // Bark texture — lighter vertical strip
            tree.fillStyle(0x3E2C18, 1);
            tree.fillRect(tx - tw2 + 2, trunkTopY, td.trunkW - 6, td.trunkH);

            // Bark highlight strip
            tree.fillStyle(0x52381E, 0.7);
            tree.fillRect(tx - tw2 + 7, trunkTopY + 10, 5, td.trunkH - 20);

            // Bark crack details
            tree.fillStyle(0x1E1408, 0.5);
            for (let k = 0; k < 4; k++) {
                tree.fillRect(tx - tw2 + 4, trunkTopY + 20 + k * 38, td.trunkW - 8, 3);
            }

            // Canopy — layered for volume
            const cY = trunkTopY + 10;
            // Bottom / shadow layer
            tree.fillStyle(td.dark, 1);
            tree.fillEllipse(tx - td.cR * 0.3, cY + td.cR * 0.35, td.cR * 1.5, td.cR * 1.0);
            tree.fillEllipse(tx + td.cR * 0.3, cY + td.cR * 0.35, td.cR * 1.5, td.cR * 1.0);

            // Mid layer
            tree.fillStyle(td.mid, 1);
            tree.fillEllipse(tx, cY, td.cR * 2.1, td.cR * 1.55);
            tree.fillEllipse(tx - td.cR * 0.5, cY + td.cR * 0.2, td.cR * 1.4, td.cR * 1.1);
            tree.fillEllipse(tx + td.cR * 0.5, cY + td.cR * 0.2, td.cR * 1.4, td.cR * 1.1);

            // Top highlight cluster
            tree.fillStyle(td.lite, 1);
            tree.fillEllipse(tx - td.cR * 0.25, cY - td.cR * 0.1, td.cR * 1.3, td.cR * 1.0);
            tree.fillEllipse(tx + td.cR * 0.15, cY - td.cR * 0.05, td.cR * 1.0, td.cR * 0.8);

            // Specular dot on top-left
            tree.fillStyle(0x7A9B58, 0.35);
            tree.fillEllipse(tx - td.cR * 0.25, cY - td.cR * 0.3, td.cR * 0.6, td.cR * 0.45);

            // Dark underside
            tree.fillStyle(0x1E3010, 0.5);
            tree.fillEllipse(tx, cY + td.cR * 0.7, td.cR * 1.9, td.cR * 0.5);

            tree.setDepth(4);
            this.trees.push(tree);
        });

        // 7. Foreground bushes (varied sizes along ground)
        const bushG = this.add.graphics();
        const bushData = [
            { x: 55,   r: 32 }, { x: 160,  r: 26 }, { x: 450,  r: 38 },
            { x: 600,  r: 28 }, { x: 830,  r: 34 }, { x: 1010, r: 30 },
            { x: 1260, r: 36 }, { x: 1440, r: 28 }, { x: 1640, r: 34 },
            { x: 1850, r: 30 }, { x: 1950, r: 26 },
        ];
        bushData.forEach(b => {
            bushG.fillStyle(0x344E22, 1);
            bushG.fillEllipse(b.x, groundY - b.r * 0.4, b.r * 2.4, b.r * 1.6);
            bushG.fillEllipse(b.x - b.r * 0.7, groundY - b.r * 0.2, b.r * 1.8, b.r * 1.3);
            bushG.fillEllipse(b.x + b.r * 0.7, groundY - b.r * 0.2, b.r * 1.8, b.r * 1.3);
            // Top highlight
            bushG.fillStyle(0x4A6B2E, 0.6);
            bushG.fillEllipse(b.x - b.r * 0.1, groundY - b.r * 0.6, b.r * 1.6, b.r * 0.8);
        });
        bushG.setDepth(5);

        // 8. Small rocks on the ground
        const rockG = this.add.graphics();
        const rockData = [
            { x: 380, w: 28, h: 14 }, { x: 670,  w: 20, h: 10 },
            { x: 980, w: 32, h: 16 }, { x: 1320, w: 24, h: 12 },
            { x: 1700, w: 28, h: 14 },
        ];
        rockData.forEach(r => {
            rockG.fillStyle(0x4A4440, 1);
            rockG.fillEllipse(r.x, groundY + 10, r.w, r.h);
            rockG.fillStyle(0x6A6460, 0.5);
            rockG.fillEllipse(r.x - 4, groundY + 8, r.w * 0.55, r.h * 0.5);
        });
        rockG.setDepth(7);

        // 9. Pollution overlay (gray/green haze)
        this.pollutionOverlay = this.add.graphics();
        this.pollutionOverlay.fillStyle(0x607060, 0.45);
        this.pollutionOverlay.fillRect(0, 0, width, height);
        this.pollutionOverlay.setDepth(5);

        // 10. Vignette (dark edges)
        const vignette = this.add.graphics();
        vignette.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.55, 0.0, 0.0, 0.55);
        vignette.fillRect(0, 0, width, height * 0.15);
        vignette.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.0, 0.0, 0.5, 0.5);
        vignette.fillRect(0, height * 0.85, width, height * 0.15);
        vignette.fillStyle(0x000000, 0.35);
        vignette.fillRect(0, 0, 80, height);
        vignette.fillRect(width - 80, 0, 80, height);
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

        switch (binType) {
            case 'recyclable': {
                // Classic 3-arrow recycling symbol
                const cx = 0, cy = -42, r = 26;
                icon.lineStyle(6, 0xFFFFFF, 0.95);
                icon.fillStyle(0xFFFFFF, 0.95);
                for (let i = 0; i < 3; i++) {
                    const base = (i / 3) * Math.PI * 2 - Math.PI / 2;
                    const startA = base + 0.28;
                    const endA = base + (Math.PI * 2 / 3) - 0.18;
                    icon.beginPath();
                    icon.arc(cx, cy, r, startA, endA);
                    icon.strokePath();
                    // Arrowhead at end of each arc
                    const ex = cx + r * Math.cos(endA);
                    const ey = cy + r * Math.sin(endA);
                    const tangent = endA + Math.PI / 2;
                    const aLen = 11, aW = 7;
                    icon.fillTriangle(
                        ex + aLen * Math.cos(tangent), ey + aLen * Math.sin(tangent),
                        ex + aW * Math.cos(tangent - 2.3), ey + aW * Math.sin(tangent - 2.3),
                        ex + aW * Math.cos(tangent + 2.3), ey + aW * Math.sin(tangent + 2.3)
                    );
                }
                break;
            }
            case 'compostable': {
                // Leaf with veins - bigger and clearly identifiable
                const cx = 0, cy = -44, lW = 22, lH = 40, N = 30;
                icon.fillStyle(0xFFFFFF, 0.95);
                const leafPts = [];
                for (let i = 0; i <= N; i++) {
                    const t = (i / N) * Math.PI;
                    const xr = lW * Math.pow(Math.sin(t), 0.75);
                    leafPts.push({ x: cx + xr, y: cy - lH / 2 + lH * i / N });
                }
                for (let i = N - 1; i >= 1; i--) {
                    const t = (i / N) * Math.PI;
                    const xr = lW * Math.pow(Math.sin(t), 0.75);
                    leafPts.push({ x: cx - xr, y: cy - lH / 2 + lH * i / N });
                }
                icon.fillPoints(leafPts, true);
                // Center vein + 3 pairs of diagonal veins
                icon.lineStyle(1.5, 0x005500, 0.65);
                icon.beginPath();
                icon.moveTo(cx, cy - lH / 2);
                icon.lineTo(cx, cy + lH / 2);
                icon.strokePath();
                [-12, 0, 12].forEach(vy => {
                    icon.beginPath();
                    icon.moveTo(cx, cy + vy);
                    icon.lineTo(cx + lW * 0.72, cy + vy - 9);
                    icon.strokePath();
                    icon.beginPath();
                    icon.moveTo(cx, cy + vy);
                    icon.lineTo(cx - lW * 0.72, cy + vy - 9);
                    icon.strokePath();
                });
                // Stem
                icon.lineStyle(5, 0xFFFFFF, 0.95);
                icon.beginPath();
                icon.moveTo(cx, cy + lH / 2);
                icon.lineTo(cx - 4, cy + lH / 2 + 12);
                icon.strokePath();
                break;
            }
            case 'hazardous': {
                // Filled warning triangle with thick exclamation mark
                const cx = 0, cy = -42;
                icon.fillStyle(0xFFFFFF, 0.22);
                icon.lineStyle(6, 0xFFFFFF, 0.95);
                icon.beginPath();
                icon.moveTo(cx, cy - 30);
                icon.lineTo(cx - 33, cy + 20);
                icon.lineTo(cx + 33, cy + 20);
                icon.closePath();
                icon.fillPath();
                icon.strokePath();
                // Exclamation mark - thick bar + dot
                icon.fillStyle(0xFFFFFF, 0.95);
                icon.fillRect(cx - 3, cy - 10, 6, 15);
                icon.fillCircle(cx, cy + 10, 3.5);
                break;
            }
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
            // Containers require an explicit hit area — without one the hit zone is 0x0
            item.setInteractive({
                hitArea: new Phaser.Geom.Rectangle(-80, -90, 160, 180),
                hitAreaCallback: Phaser.Geom.Rectangle.Contains,
                useHandCursor: true
            });
            this.input.setDraggable(item);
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
                    // BATTERIES - Two AA batteries side by side
                    // Shadow
                    graphics.fillStyle(0x000000, 0.3);
                    graphics.fillEllipse(0, 34, 56, 10);

                    for (let i = 0; i < 2; i++) {
                        const x = i === 0 ? -14 : 14;

                        // Battery body - black base
                        graphics.fillStyle(0x111111, 1);
                        graphics.fillRoundedRect(x - 9, -24, 18, 54, 4);

                        // Yellow label band (main color)
                        graphics.fillStyle(0xFFCC00, 1);
                        graphics.fillRect(x - 9, -10, 18, 30);

                        // Black bottom band
                        graphics.fillStyle(0x111111, 1);
                        graphics.fillRect(x - 9, 20, 18, 10);

                        // Negative terminal flat bottom cap
                        graphics.fillStyle(0x888888, 1);
                        graphics.fillRoundedRect(x - 9, 28, 18, 4, 2);

                        // Positive terminal nub (top)
                        graphics.fillStyle(0xAAAAAA, 1);
                        graphics.fillRoundedRect(x - 4, -28, 8, 6, 2);

                        // Top cap (metal)
                        graphics.fillStyle(0x999999, 1);
                        graphics.fillRoundedRect(x - 9, -26, 18, 4, 2);

                        // Plus sign on yellow band
                        graphics.fillStyle(0x111111, 1);
                        graphics.fillRect(x - 5, 0, 10, 2.5);
                        graphics.fillRect(x - 1.5, -4, 3, 10);

                        // Highlight streak
                        graphics.fillStyle(0xFFFFFF, 0.25);
                        graphics.fillRect(x + 3, -10, 3, 30);
                    }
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
                graphics.fillRoundedRect(-52, 22, 104, 32, 4);

                // Sign background (dark green)
                graphics.fillStyle(config.color, 1);
                graphics.fillRoundedRect(-54, 20, 108, 32, 4);

                // White border on sign
                graphics.lineStyle(3, 0xFFFFFF, 1);
                graphics.strokeRoundedRect(-54, 20, 108, 32, 4);

                // Inner border
                graphics.lineStyle(2, 0xFFFFFF, 0.8);
                graphics.strokeRoundedRect(-51, 23, 102, 26, 3);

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

        if (config.shape === 'sign') {
            const text = this.add.text(0, 36, config.label, {
                fontSize: '14px',
                fontFamily: 'Arial Black',
                color: '#FFFFFF',
                align: 'center',
                stroke: '#000000',
                strokeThickness: 4,
                backgroundColor: 'transparent',
                padding: { x: 6, y: 2 }
            }).setOrigin(0.5);
            container.add(text);
        }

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
        const itemX = item.x;
        const itemY = item.y;
        const expandedHitArea = 60;

        for (let binKey in this.bins) {
            const bin = this.bins[binKey];

            // Use known bin dimensions (180×220, centered at bin.x/bin.y) instead of getBounds()
            const hitArea = new Phaser.Geom.Rectangle(
                bin.x - 90 - expandedHitArea,
                bin.y - 120 - expandedHitArea,
                180 + (expandedHitArea * 2),
                220 + (expandedHitArea * 2)
            );

            const isHovering = Phaser.Geom.Rectangle.Contains(hitArea, itemX, itemY);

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
        const itemX = item.x;
        const itemY = item.y;
        const expandedHitArea = 60;

        for (let binKey in this.bins) {
            const bin = this.bins[binKey];

            // Use known bin dimensions (180×220, centered at bin.x/bin.y) instead of getBounds()
            const hitArea = new Phaser.Geom.Rectangle(
                bin.x - 90 - expandedHitArea,
                bin.y - 120 - expandedHitArea,
                180 + (expandedHitArea * 2),
                220 + (expandedHitArea * 2)
            );

            if (Phaser.Geom.Rectangle.Contains(hitArea, itemX, itemY)) {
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

        // Background panel
        const bg = this.add.graphics();
        bg.fillStyle(0x1a1a1a, 0.85);
        bg.fillRoundedRect(-225, -29, 450, 58, 12);

        // Gold border
        bg.lineStyle(2, 0xFFD700, 0.6);
        bg.strokeRoundedRect(-225, -29, 450, 58, 12);

        // Progress bar track
        this.progressBarBg = this.add.graphics();
        this.progressBarBg.fillStyle(0x333333, 0.8);
        this.progressBarBg.fillRoundedRect(-145, -11, 290, 20, 9);

        // Progress bar fill
        this.progressBarFill = this.add.graphics();
        this.progressBarFill.setDepth(1);

        // Counter text (centered above bar)
        this.progressText = this.add.text(0, -19, 'Sorted: 0 / 8', {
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

        // Redraw progress bar
        this.progressBarFill.clear();
        const fillWidth = 290 * progress;
        if (fillWidth > 0) {
            this.progressBarFill.fillStyle(0x44DD88, 1);
            this.progressBarFill.fillRoundedRect(-145, -11, fillWidth, 20, 9);

            // Highlight on top
            this.progressBarFill.fillStyle(0x88FFBB, 0.4);
            this.progressBarFill.fillRoundedRect(-145, -11, fillWidth, 8, 9);
        }

        // Update text
        this.progressText.setText(`Sorted: ${this.sortedItems.length} / ${this.totalItems}`);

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
        const groundY = height * 0.58;

        // Sky brightens to clear blue-green
        const vibrantSky = this.add.graphics();
        vibrantSky.fillGradientStyle(0x5EC8E8, 0x5EC8E8, 0x3AAE74, 0x3AAE74, 1);
        vibrantSky.fillRect(0, 0, width, groundY);
        vibrantSky.setDepth(0);
        vibrantSky.setAlpha(0);

        // Bright ground
        const vibrantGround = this.add.graphics();
        vibrantGround.fillStyle(0x3A6E2A, 1);
        vibrantGround.fillRect(0, groundY, width, height - groundY);
        // Ground edge strip
        vibrantGround.fillStyle(0x4E8A30, 1);
        vibrantGround.fillRect(0, groundY, width, 18);
        vibrantGround.setDepth(6);
        vibrantGround.setAlpha(0);

        // Bright bushes overlay
        const vibrantBushes = this.add.graphics();
        const bushData = [
            { x: 55,   r: 32 }, { x: 160,  r: 26 }, { x: 450,  r: 38 },
            { x: 600,  r: 28 }, { x: 830,  r: 34 }, { x: 1010, r: 30 },
            { x: 1260, r: 36 }, { x: 1440, r: 28 }, { x: 1640, r: 34 },
            { x: 1850, r: 30 }, { x: 1950, r: 26 },
        ];
        bushData.forEach(b => {
            vibrantBushes.fillStyle(0x4E8A2A, 1);
            vibrantBushes.fillEllipse(b.x, groundY - b.r * 0.4, b.r * 2.4, b.r * 1.6);
            vibrantBushes.fillEllipse(b.x - b.r * 0.7, groundY - b.r * 0.2, b.r * 1.8, b.r * 1.3);
            vibrantBushes.fillEllipse(b.x + b.r * 0.7, groundY - b.r * 0.2, b.r * 1.8, b.r * 1.3);
            vibrantBushes.fillStyle(0x72B840, 0.65);
            vibrantBushes.fillEllipse(b.x - b.r * 0.1, groundY - b.r * 0.6, b.r * 1.6, b.r * 0.8);
        });
        // Bright grass tufts
        for (let i = 0; i < 22; i++) {
            const gx = 40 + i * 90 + (i % 5) * 10;
            const gy = groundY;
            vibrantBushes.fillStyle(0x5EA030, 1);
            for (let b = -1; b <= 1; b++) {
                vibrantBushes.fillTriangle(
                    gx + b * 7, gy,
                    gx + b * 7 + 4, gy,
                    gx + b * 7 + 2, gy - 14 - Math.abs(b) * 4
                );
            }
        }
        vibrantBushes.setDepth(5);
        vibrantBushes.setAlpha(0);

        // Fade everything in together
        this.tweens.add({
            targets: [vibrantSky, vibrantGround, vibrantBushes],
            alpha: 1,
            duration: 1000,
            ease: 'Power2'
        });

        // Trees brighten via the overlay fading in (no scale change — keeps canopy positions stable)
    }

    showAnimals() {
        const { width, height } = this.cameras.main;

        // Birds fly in from left
        this.createBirds();

        // Deer emerges from behind tree (left side)
        this.createDeer(width, height);

        // Rabbits hop out
        this.createRabbits(width, height);

        // Butterfly flutters across
        this.createButterfly(width, height);

        // Owls perch in trees
        this.createOwls(width, height);
    }

    createDeer(width, height) {
        const groundY = height * 0.58;
        const deerContainer = this.add.container(-120, groundY - 5);
        deerContainer.setDepth(10);
        deerContainer.setAlpha(0);

        const g = this.add.graphics();

        // --- Shadow ---
        g.fillStyle(0x000000, 0.2);
        g.fillEllipse(0, 15, 90, 18);

        // --- Back legs (behind body) ---
        g.fillStyle(0x7A3E18, 1);
        g.fillRoundedRect(20, -10, 11, 50, 4);  // back-right leg
        g.fillRoundedRect(4, -8, 11, 48, 4);    // back-left leg
        // Hooves
        g.fillStyle(0x2A1808, 1);
        g.fillRoundedRect(20, 36, 13, 10, 3);
        g.fillRoundedRect(4, 34, 13, 10, 3);

        // --- Body ---
        g.fillStyle(0xA05828, 1);
        g.fillEllipse(0, -18, 88, 58);
        // Body shadow underside
        g.fillStyle(0x7A3E18, 0.55);
        g.fillEllipse(4, -4, 76, 28);
        // Body highlight top
        g.fillStyle(0xC07840, 0.45);
        g.fillEllipse(-8, -28, 56, 22);

        // White belly spot
        g.fillStyle(0xE8C898, 0.7);
        g.fillEllipse(2, -8, 36, 22);

        // --- Front legs ---
        g.fillStyle(0x905025, 1);
        g.fillRoundedRect(-30, -6, 12, 52, 4);  // front-left leg
        g.fillRoundedRect(-14, -4, 12, 50, 4);  // front-right leg
        // Hooves
        g.fillStyle(0x2A1808, 1);
        g.fillRoundedRect(-31, 42, 14, 10, 3);
        g.fillRoundedRect(-15, 42, 14, 10, 3);

        // --- Neck ---
        g.fillStyle(0xA05828, 1);
        g.fillEllipse(-38, -44, 26, 44);
        g.fillStyle(0xC07840, 0.4);
        g.fillEllipse(-42, -50, 14, 28);

        // --- Head ---
        g.fillStyle(0xB06030, 1);
        g.fillEllipse(-52, -65, 42, 34);
        // Head shadow
        g.fillStyle(0x7A3E18, 0.45);
        g.fillEllipse(-50, -58, 34, 18);
        // White muzzle
        g.fillStyle(0xE0B888, 1);
        g.fillEllipse(-60, -60, 20, 14);
        // Nostril
        g.fillStyle(0x5A2E10, 1);
        g.fillCircle(-64, -60, 2.5);
        g.fillCircle(-56, -60, 2);
        // Eye
        g.fillStyle(0x1A0E08, 1);
        g.fillCircle(-42, -68, 5);
        g.fillStyle(0xFFFFFF, 0.8);
        g.fillCircle(-40, -70, 2);
        // Ear
        g.fillStyle(0xA05828, 1);
        g.fillEllipse(-32, -78, 10, 20);
        g.fillStyle(0xE09090, 0.7);
        g.fillEllipse(-32, -78, 6, 14);

        // --- Antlers ---
        g.lineStyle(5, 0x5C3010, 1);
        // Main beam left antler
        g.beginPath();
        g.moveTo(-36, -78);
        g.lineTo(-30, -100);
        g.lineTo(-22, -112);
        g.strokePath();
        // Tine left
        g.beginPath();
        g.moveTo(-28, -95);
        g.lineTo(-18, -100);
        g.strokePath();
        g.beginPath();
        g.moveTo(-25, -105);
        g.lineTo(-14, -108);
        g.strokePath();

        // Main beam right antler
        g.lineStyle(5, 0x5C3010, 1);
        g.beginPath();
        g.moveTo(-28, -78);
        g.lineTo(-22, -100);
        g.lineTo(-10, -112);
        g.strokePath();
        // Tines right
        g.beginPath();
        g.moveTo(-20, -97);
        g.lineTo(-8, -102);
        g.strokePath();
        g.beginPath();
        g.moveTo(-14, -107);
        g.lineTo(-4, -110);
        g.strokePath();

        // White rump patch
        g.fillStyle(0xF0E0C0, 0.85);
        g.fillEllipse(30, -25, 22, 18);

        // Tail
        g.fillStyle(0xF8F0E0, 1);
        g.fillEllipse(36, -32, 10, 14);

        deerContainer.add(g);

        // Subtle idle breathing
        this.tweens.add({
            targets: deerContainer,
            scaleY: 1.03,
            duration: 1600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Walk in from left
        this.tweens.add({
            targets: deerContainer,
            alpha: 1,
            x: 160,
            duration: 1400,
            ease: 'Cubic.easeOut'
        });
    }

    createBirds() {
        const { width, height } = this.cameras.main;
        const birdColors = [
            { body: 0xD04020, wing: 0xA02010, belly: 0xFFCCAA, beak: 0xFFAA00 }, // robin red
            { body: 0x2255AA, wing: 0x183A80, belly: 0xAADDFF, beak: 0xFFCC44 }, // bluebird
            { body: 0x448833, wing: 0x2E6022, belly: 0xCCEEAA, beak: 0xFFCC44 }, // green warbler
        ];

        for (let i = 0; i < 3; i++) {
            const bc = birdColors[i];
            const birdContainer = this.add.container(-80 - i * 60, 130 + i * 55);
            birdContainer.setDepth(12);
            birdContainer.setScale(0.9 + i * 0.06);

            const g = this.add.graphics();

            // Tail feathers
            g.fillStyle(bc.wing, 1);
            g.fillTriangle(14, 2, 28, -4, 26, 8);
            g.fillTriangle(14, 2, 30, 1, 26, 10);

            // Wing (up position starting)
            g.fillStyle(bc.wing, 1);
            g.fillEllipse(-2, -8, 28, 14);
            // Wing sheen
            g.fillStyle(0xFFFFFF, 0.18);
            g.fillEllipse(-4, -10, 16, 7);

            // Body
            g.fillStyle(bc.body, 1);
            g.fillEllipse(0, 0, 30, 20);
            // Body shadow
            g.fillStyle(bc.wing, 0.5);
            g.fillEllipse(4, 4, 22, 10);
            // Belly
            g.fillStyle(bc.belly, 1);
            g.fillEllipse(-4, 3, 14, 10);

            // Head
            g.fillStyle(bc.body, 1);
            g.fillCircle(-12, -8, 10);
            // Head cap (slightly darker)
            g.fillStyle(bc.wing, 0.7);
            g.fillEllipse(-12, -13, 14, 8);

            // Eye
            g.fillStyle(0x0A0A0A, 1);
            g.fillCircle(-16, -9, 3);
            g.fillStyle(0xFFFFFF, 0.9);
            g.fillCircle(-17, -10, 1.2);

            // Beak
            g.fillStyle(bc.beak, 1);
            g.fillTriangle(-22, -8, -28, -7, -22, -5);

            birdContainer.add(g);

            // Flapping wings tween via scaleY on the graphics
            this.tweens.add({
                targets: g,
                scaleY: 0.65,
                duration: 160 + i * 20,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });

            // Fly across screen with slight arc
            this.tweens.add({
                targets: birdContainer,
                x: width + 120,
                y: 110 + i * 50,
                duration: 3200 + i * 600,
                ease: 'Linear',
                delay: i * 300
            });

            // Slight vertical wobble
            this.tweens.add({
                targets: birdContainer,
                y: 140 + i * 55,
                duration: 500 + i * 80,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 200
            });
        }
    }

    createRabbits(width, height) {
        const groundY = height * 0.58;
        const rabbitColors = [
            { body: 0xC0C0C0, shadow: 0x909090, ear: 0xFFAAAA },
            { body: 0xD4AA78, shadow: 0xA07848, ear: 0xFFBBAA },
        ];

        for (let i = 0; i < 2; i++) {
            const rc = rabbitColors[i];
            const rabbitContainer = this.add.container(width - 240 - i * 130, groundY - 5);
            rabbitContainer.setDepth(11);
            rabbitContainer.setAlpha(0);
            rabbitContainer.setScale(0.85 + i * 0.1);

            const g = this.add.graphics();

            // Shadow
            g.fillStyle(0x000000, 0.18);
            g.fillEllipse(0, 26, 50, 10);

            // Tail (fluffy white pom)
            g.fillStyle(0xF0F0F0, 1);
            g.fillCircle(22, 0, 9);
            g.fillStyle(0xFFFFFF, 0.7);
            g.fillCircle(21, -2, 6);

            // Body
            g.fillStyle(rc.body, 1);
            g.fillEllipse(0, 4, 50, 40);
            // Body underside shading
            g.fillStyle(rc.shadow, 0.45);
            g.fillEllipse(4, 12, 38, 18);
            // Belly
            g.fillStyle(0xF8F0E8, 0.85);
            g.fillEllipse(-2, 8, 24, 20);

            // Back legs
            g.fillStyle(rc.body, 1);
            g.fillEllipse(14, 22, 26, 14);
            g.fillStyle(rc.shadow, 0.5);
            g.fillEllipse(16, 25, 18, 8);

            // Front paws
            g.fillStyle(rc.body, 1);
            g.fillEllipse(-14, 22, 16, 10);
            g.fillEllipse(-4, 22, 14, 10);

            // Head
            g.fillStyle(rc.body, 1);
            g.fillCircle(-14, -10, 20);
            // Head shadow
            g.fillStyle(rc.shadow, 0.4);
            g.fillCircle(-12, -4, 14);

            // Cheek puffs
            g.fillStyle(0xF8EEE8, 0.7);
            g.fillCircle(-22, -8, 8);
            g.fillCircle(-6, -8, 7);

            // Nose
            g.fillStyle(0xFF9999, 1);
            g.fillEllipse(-14, -3, 7, 5);
            // Nose highlight
            g.fillStyle(0xFFBBBB, 0.6);
            g.fillCircle(-15, -4, 2);

            // Mouth
            g.lineStyle(1.5, 0x884444, 0.8);
            g.beginPath();
            g.moveTo(-14, -1);
            g.lineTo(-18, 2);
            g.strokePath();
            g.beginPath();
            g.moveTo(-14, -1);
            g.lineTo(-10, 2);
            g.strokePath();

            // Eyes
            g.fillStyle(0x1A0A08, 1);
            g.fillCircle(-22, -14, 4.5);
            g.fillCircle(-6, -14, 4.5);
            // Eye highlight
            g.fillStyle(0xFFFFFF, 0.9);
            g.fillCircle(-23.5, -15.5, 2);
            g.fillCircle(-7.5, -15.5, 2);

            // Whiskers
            g.lineStyle(1, 0xCCCCCC, 0.7);
            for (let w = -1; w <= 1; w += 2) {
                g.beginPath();
                g.moveTo(-14, -4);
                g.lineTo(-14 + w * 22, -3 + w * 2);
                g.strokePath();
                g.beginPath();
                g.moveTo(-14, -2);
                g.lineTo(-14 + w * 22, -1 + w);
                g.strokePath();
            }

            // Ears
            g.fillStyle(rc.body, 1);
            g.fillEllipse(-20, -32, 10, 24);
            g.fillEllipse(-8, -34, 10, 26);
            // Inner ear pink
            g.fillStyle(rc.ear, 0.75);
            g.fillEllipse(-20, -32, 5, 16);
            g.fillEllipse(-8, -34, 5, 18);

            rabbitContainer.add(g);

            // Fade in
            this.tweens.add({
                targets: rabbitContainer,
                alpha: 1,
                duration: 500,
                delay: i * 350
            });

            // Cute idle hop
            this.tweens.add({
                targets: rabbitContainer,
                y: groundY - 14,
                duration: 380,
                yoyo: true,
                repeat: -1,
                ease: 'Quad.easeOut',
                delay: i * 350 + 200
            });

            // Ear wiggle
            this.tweens.add({
                targets: g,
                angle: 3,
                duration: 700,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 600
            });
        }
    }

    createButterfly(width, height) {
        const bContainer = this.add.container(width * 0.45, height * 0.3);
        bContainer.setDepth(12);
        bContainer.setAlpha(0);

        const g = this.add.graphics();

        // Upper wings
        g.fillStyle(0xFF8C00, 1);
        g.fillEllipse(-14, -10, 28, 20);
        g.fillEllipse(14, -10, 28, 20);
        // Wing veins / markings
        g.fillStyle(0x1A0800, 0.7);
        g.fillEllipse(-16, -8, 10, 8);
        g.fillEllipse(16, -8, 10, 8);
        g.fillStyle(0xFFFFFF, 0.85);
        g.fillCircle(-20, -12, 3);
        g.fillCircle(20, -12, 3);

        // Lower wings
        g.fillStyle(0xFF6600, 0.9);
        g.fillEllipse(-12, 6, 22, 16);
        g.fillEllipse(12, 6, 22, 16);
        g.fillStyle(0x1A0800, 0.5);
        g.fillEllipse(-14, 8, 8, 7);
        g.fillEllipse(14, 8, 8, 7);

        // Body
        g.fillStyle(0x1A0800, 1);
        g.fillEllipse(0, 0, 5, 22);
        // Antennae
        g.lineStyle(1.5, 0x1A0800, 1);
        g.beginPath();
        g.moveTo(-2, -10);
        g.lineTo(-8, -22);
        g.strokePath();
        g.beginPath();
        g.moveTo(2, -10);
        g.lineTo(8, -22);
        g.strokePath();
        g.fillStyle(0x1A0800, 1);
        g.fillCircle(-8, -22, 2.5);
        g.fillCircle(8, -22, 2.5);

        bContainer.add(g);

        // Wing flutter (scaleX pulse)
        this.tweens.add({
            targets: g,
            scaleX: 0.3,
            duration: 100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Float in and drift
        this.tweens.add({
            targets: bContainer,
            alpha: 1,
            duration: 600,
            delay: 400
        });

        this.tweens.add({
            targets: bContainer,
            x: width * 0.62,
            y: height * 0.22,
            duration: 4000,
            ease: 'Sine.easeInOut',
            delay: 400
        });

        // Gentle vertical float
        this.tweens.add({
            targets: bContainer,
            y: height * 0.28,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: 600
        });
    }

    createOwls(width, height) {
        // Owls perch on tree branches — two owls at different spots
        const groundY = height * 0.58;
        // Place owls on canopy tops of mid-ground trees (no branch — round canopy only).
        // canopyTop = (groundY - trunkH + 10) - (cR * 1.55 / 2)
        // container.y = canopyTop - 20  (feet at local y≈24 sit ~4px into canopy for natural look)
        // Tree x=730:  trunkH=190, cR=95  → canopyTop = groundY-253.6 → container = groundY-273.6
        // Tree x=1520: trunkH=170, cR=90  → canopyTop = groundY-229.8 → container = groundY-249.8
        const owlData = [
            { x: 730,  branchY: groundY - 274, delay: 200, flip: false },
            { x: 1520, branchY: groundY - 250, delay: 600, flip: true  },
        ];

        owlData.forEach(od => {
            const owlContainer = this.add.container(od.x, od.branchY);
            owlContainer.setDepth(11);
            owlContainer.setAlpha(0);
            if (od.flip) owlContainer.setScale(-1, 1);

            const g = this.add.graphics();

            // --- Feet / talons (perching on canopy top, no branch needed) ---
            g.fillStyle(0xB89050, 1);
            // Three toes per foot, fanning out on canopy surface
            for (let foot = -1; foot <= 1; foot += 2) {
                const fx = foot * 9;
                // Leg stub
                g.fillRoundedRect(fx - 3, 12, 6, 10, 2);
                // Toes
                g.fillRoundedRect(fx - 8, 20, 5, 3, 1);   // outer toe
                g.fillRoundedRect(fx - 2, 21, 5, 3, 1);   // middle toe
                g.fillRoundedRect(fx + 4, 20, 5, 3, 1);   // inner toe
                // Claw tips
                g.fillStyle(0x2A1808, 1);
                g.fillCircle(fx - 5, 22, 2);
                g.fillCircle(fx + 1, 23, 2);
                g.fillCircle(fx + 7, 22, 2);
                g.fillStyle(0xB89050, 1);
            }

            // --- Tail feathers ---
            g.fillStyle(0x7A6040, 1);
            g.fillEllipse(0, 22, 22, 12);
            // Tail barring
            g.lineStyle(1.2, 0x5A4428, 0.6);
            for (let b = 0; b < 3; b++) {
                g.beginPath();
                g.moveTo(-9, 18 + b * 3);
                g.lineTo(9, 18 + b * 3);
                g.strokePath();
            }

            // --- Body ---
            // Main body shape (rounded bottom, slightly tapered top)
            g.fillStyle(0x8A7040, 1);
            g.fillEllipse(0, 4, 40, 50);
            // Body shadow (left side)
            g.fillStyle(0x5C4820, 0.55);
            g.fillEllipse(-8, 6, 18, 44);
            // Feather streaks
            g.fillStyle(0x4A3818, 0.4);
            for (let s = 0; s < 5; s++) {
                g.fillEllipse(-6 + s * 3, -2 + s * 4, 5, 12);
            }
            // Belly (pale)
            g.fillStyle(0xE8D8A0, 1);
            g.fillEllipse(2, 8, 22, 30);
            // Belly streaks/spots
            g.fillStyle(0x8A7040, 0.5);
            for (let r = 0; r < 4; r++) {
                g.fillEllipse(0, 1 + r * 7, 10 - r, 4);
            }
            // Wing edge visible on right
            g.fillStyle(0x6A5230, 0.7);
            g.fillEllipse(14, 4, 14, 38);
            // Wing feather tips
            g.fillStyle(0x4A3818, 0.5);
            for (let f = 0; f < 4; f++) {
                g.fillEllipse(15, -6 + f * 9, 8, 6);
            }

            // --- Head ---
            g.fillStyle(0x9A8050, 1);
            g.fillCircle(0, -18, 18);
            // Head shadow
            g.fillStyle(0x5C4820, 0.4);
            g.fillCircle(-4, -15, 12);
            // Head feather texture
            g.fillStyle(0x7A6030, 0.4);
            for (let h = 0; h < 3; h++) {
                g.fillEllipse(-2 + h * 3, -26 + h, 6, 8);
            }

            // --- Ear tufts ---
            g.fillStyle(0x7A6030, 1);
            // Left tuft
            g.fillTriangle(-8, -30, -14, -42, -3, -32);
            g.fillTriangle(-8, -30, -4, -41, -2, -30);
            // Right tuft
            g.fillTriangle(8, -30, 14, -42, 3, -32);
            g.fillTriangle(8, -30, 4, -41, 2, -30);
            // Tuft highlight
            g.fillStyle(0xAA9060, 0.5);
            g.fillTriangle(-6, -30, -10, -39, -3, -30);
            g.fillTriangle(6, -30, 10, -39, 3, -30);

            // --- Facial disc ---
            g.fillStyle(0xC8AA70, 1);
            g.fillEllipse(0, -18, 28, 26);
            // Disc inner (paler)
            g.fillStyle(0xF0E0B0, 0.75);
            g.fillEllipse(0, -18, 20, 20);
            // Disc border
            g.lineStyle(2, 0x7A5C28, 0.7);
            g.strokeEllipse(0, -18, 28, 26);

            // --- Eyes ---
            // Sclera
            g.fillStyle(0xFFEE88, 1);
            g.fillCircle(-6, -19, 7);
            g.fillCircle(6, -19, 7);
            // Iris (large, orange-yellow)
            g.fillStyle(0xE87800, 1);
            g.fillCircle(-6, -19, 5.5);
            g.fillCircle(6, -19, 5.5);
            // Pupil
            g.fillStyle(0x080408, 1);
            g.fillCircle(-6, -19, 3);
            g.fillCircle(6, -19, 3);
            // Eye highlights
            g.fillStyle(0xFFFFFF, 0.9);
            g.fillCircle(-7.5, -20.5, 1.8);
            g.fillCircle(4.5, -20.5, 1.8);
            // Eye rings
            g.lineStyle(1, 0x4A3010, 0.8);
            g.strokeCircle(-6, -19, 6.5);
            g.strokeCircle(6, -19, 6.5);

            // --- Beak ---
            g.fillStyle(0xC8A040, 1);
            g.fillTriangle(-3, -13, 3, -13, 0, -7);
            // Beak highlight
            g.fillStyle(0xFFDD70, 0.6);
            g.fillTriangle(-2, -13, 1, -13, 0, -10);

            owlContainer.add(g);

            // Fade + drop in from slightly above
            this.tweens.add({
                targets: owlContainer,
                alpha: 1,
                y: od.branchY,
                duration: 600,
                ease: 'Back.easeOut',
                delay: od.delay
            });
            owlContainer.y = od.branchY - 20;

            // Idle head bob
            this.tweens.add({
                targets: owlContainer,
                y: od.branchY + 3,
                duration: 1400,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: od.delay + 800
            });

            // Periodic head-turn (rotate slightly)
            this.time.addEvent({
                delay: 2800 + od.delay,
                callback: () => {
                    this.tweens.add({
                        targets: owlContainer,
                        angle: od.flip ? 15 : -15,
                        duration: 350,
                        yoyo: true,
                        ease: 'Quad.easeInOut'
                    });
                },
                loop: true
            });

            // Blink: scale pupils to near-zero briefly
            this.time.addEvent({
                delay: 3600 + od.delay * 1.5,
                callback: () => {
                    this.tweens.add({
                        targets: g,
                        scaleY: 0.08,
                        duration: 80,
                        yoyo: true,
                        ease: 'Power2'
                    });
                },
                loop: true
            });
        });
    }

    showSunlight() {
        const { width, height } = this.cameras.main;
        const sunX = width * 0.62;
        const sunY = -60;

        // Outer soft glow
        const sunGlow = this.add.circle(sunX, sunY, 180, 0xFFEE88, 0.0);
        sunGlow.setDepth(2);
        this.tweens.add({
            targets: sunGlow,
            alpha: 0.25,
            scale: 1,
            duration: 1800,
            ease: 'Power2'
        });

        // Sun disc
        const sun = this.add.circle(sunX, sunY, 80, 0xFFEE44, 0.0);
        sun.setDepth(3);
        this.tweens.add({
            targets: sun,
            alpha: 0.65,
            duration: 1500,
            ease: 'Power2'
        });

        // Sun rays (12 rays fanning from top)
        const numRays = 12;
        const raySpread = width * 1.1;
        for (let i = 0; i < numRays; i++) {
            const ray = this.add.graphics();
            ray.fillStyle(0xFFFF99, 0.25);
            const angle = (-0.5 + (i / (numRays - 1))) * raySpread * 0.5;
            const halfW = 18 + i * 2;
            ray.fillTriangle(
                sunX, sunY,
                sunX + angle - halfW, height * 0.65,
                sunX + angle + halfW, height * 0.65
            );
            ray.setDepth(2);
            ray.setAlpha(0);

            this.tweens.add({
                targets: ray,
                alpha: 0.22 - (Math.abs(i - numRays / 2) * 0.01),
                duration: 1200,
                delay: i * 60,
                ease: 'Power2'
            });
        }
    }

    showMinionDialogue() {
        const { width, height } = this.cameras.main;

        // Create Minion character (reuse Scene1's drawing code)
        this.createMinionCharacter();

        // Dialogue container — raised to allow room for speaker badge tab
        const dialogueContainer = this.add.container(width / 2, height - 230);

        // Box dimensions (centered)
        const bw = width - 70, bh = 180;
        const bx = -bw / 2, by = -5;
        const boxCY = by + bh / 2;

        // Ambient glow
        const outerGlow      = this.add.rectangle(0, boxCY, bw + 30, bh + 28, 0xFFE135, 0.07);

        // Drop shadows
        const shadow1        = this.add.rectangle(7,  boxCY + 5, bw + 10, bh + 8, 0x000000, 0.55);
        const shadow2        = this.add.rectangle(3,  boxCY + 2, bw + 5,  bh + 4, 0x000000, 0.3);

        // Gradient background
        const boxBase        = this.add.rectangle(0, boxCY,        bw,     bh,       0x05050d, 1);
        const mainBox        = this.add.rectangle(0, boxCY,        bw - 2, bh - 2,   0x0e0e1c, 0.98);
        const gradientMid    = this.add.rectangle(0, boxCY - 12,   bw - 6, bh * 0.5, 0x161626, 0.65);
        const gradientBottom = this.add.rectangle(0, by + bh - 22, bw - 6, 44,       0x050510, 0.75);

        // Inner top-edge shine
        const innerHighlight = this.add.rectangle(0, by + 10, bw - 16, 16, 0x22224a, 0.5);

        // Triple gold border
        const border = this.add.graphics();
        border.lineStyle(3, 0xB8860B, 0.9);
        border.strokeRect(bx, by, bw, bh);
        border.lineStyle(2.5, 0xFFD700, 1);
        border.strokeRect(bx + 2, by + 2, bw - 4, bh - 4);
        border.lineStyle(1, 0xFFE873, 0.5);
        border.strokeRect(bx + 5, by + 5, bw - 10, bh - 10);

        // Left accent bar (Minion yellow)
        const leftBar = this.add.rectangle(bx + 7, boxCY, 4, bh - 16, 0xFFD700, 1);

        // Corner accent squares
        const cs = 7;
        const cTL = this.add.rectangle(bx + cs / 2,      by + cs / 2,      cs, cs, 0xFFD700, 1);
        const cTR = this.add.rectangle(bx + bw - cs / 2, by + cs / 2,      cs, cs, 0xFFD700, 1);
        const cBL = this.add.rectangle(bx + cs / 2,      by + bh - cs / 2, cs, cs, 0xFFD700, 1);
        const cBR = this.add.rectangle(bx + bw - cs / 2, by + bh - cs / 2, cs, cs, 0xFFD700, 1);

        // Speaker badge tab
        const badgeX = bx + 12, badgeW = 200, badgeH = 48, badgeY = by - 36;
        const speakerBgShadow = this.add.graphics();
        speakerBgShadow.fillStyle(0x000000, 0.45);
        speakerBgShadow.fillRoundedRect(badgeX + 3, badgeY + 4, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        const speakerBg = this.add.graphics();
        speakerBg.fillStyle(0xFFD700, 1);
        speakerBg.fillRoundedRect(badgeX, badgeY, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        const speakerHighlight = this.add.graphics();
        speakerHighlight.fillStyle(0xFFFFFF, 0.32);
        speakerHighlight.fillRoundedRect(badgeX + 4, badgeY + 4, badgeW - 8, 16, 7);

        const speakerBorder = this.add.graphics();
        speakerBorder.lineStyle(2, 0x8B6914, 1);
        speakerBorder.strokeRoundedRect(badgeX, badgeY, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        const speakerLabel = this.add.text(badgeX + badgeW / 2, badgeY + badgeH / 2, 'Minion', {
            fontSize: '21px', fontFamily: 'Arial Black', color: '#1a0a02',
            stroke: '#FFE873', strokeThickness: 1.5
        }).setOrigin(0.5);

        // Dialogue text
        const text = this.add.text(0, boxCY + 10, '', {
            fontSize: '25px',
            fontFamily: 'Arial',
            color: '#F2F2F2',
            align: 'center',
            wordWrap: { width: bw - 70 },
            lineSpacing: 11,
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        // Continue indicator with pill background
        const ciY = by + bh - 22;
        const ciBg = this.add.graphics();
        ciBg.fillStyle(0x000000, 0.5);
        ciBg.fillRoundedRect(-115, ciY - 13, 230, 28, 6);
        ciBg.setAlpha(0);

        const continueIndicator = this.add.text(0, ciY, '▼  click to continue', {
            fontSize: '15px', fontFamily: 'Arial', fontStyle: 'italic',
            color: '#FFE135', stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5).setAlpha(0);

        dialogueContainer.add([
            outerGlow, shadow1, shadow2,
            boxBase, mainBox, gradientMid, gradientBottom,
            innerHighlight, border,
            leftBar, cTL, cTR, cBL, cBR,
            speakerBgShadow, speakerBg, speakerHighlight, speakerBorder, speakerLabel,
            text, ciBg, continueIndicator
        ]);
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
        this.typewriterText(text, fullText, continueIndicator, ciBg);
    }

    createMinionCharacter() {
        const { width, height } = this.cameras.main;

        // Minion character positioned at bottom right
        const minionContainer = this.add.container(width - 200, height - 200);
        minionContainer.setScale(0.8);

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
        const overallsGraphics = this.add.graphics();

        // Outer/dark border layer
        overallsGraphics.fillStyle(0x4A7AA0, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-41, 20);
        overallsGraphics.lineTo(41, 20);
        overallsGraphics.lineTo(39, 27);
        overallsGraphics.lineTo(35, 34);
        overallsGraphics.lineTo(29, 42);
        overallsGraphics.lineTo(22, 48);
        overallsGraphics.lineTo(22, 76);
        overallsGraphics.lineTo(7, 76);
        overallsGraphics.lineTo(7, 57);
        overallsGraphics.lineTo(-7, 57);
        overallsGraphics.lineTo(-7, 76);
        overallsGraphics.lineTo(-22, 76);
        overallsGraphics.lineTo(-22, 48);
        overallsGraphics.lineTo(-29, 42);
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
        overallsGraphics.lineTo(20, 49);
        overallsGraphics.lineTo(20, 75);
        overallsGraphics.lineTo(8, 75);
        overallsGraphics.lineTo(8, 58);
        overallsGraphics.lineTo(-8, 58);
        overallsGraphics.lineTo(-8, 75);
        overallsGraphics.lineTo(-20, 75);
        overallsGraphics.lineTo(-20, 49);
        overallsGraphics.lineTo(-27, 43);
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
        const strapGraphics = this.add.graphics();
        strapGraphics.fillStyle(0x5B8DB8, 1);

        // Left strap
        strapGraphics.beginPath();
        strapGraphics.moveTo(-18, 20);
        strapGraphics.lineTo(-27, 20);
        strapGraphics.lineTo(-44, -5);
        strapGraphics.lineTo(-33, -5);
        strapGraphics.closePath();
        strapGraphics.fillPath();

        // Right strap (mirror)
        strapGraphics.beginPath();
        strapGraphics.moveTo(18, 20);
        strapGraphics.lineTo(27, 20);
        strapGraphics.lineTo(44, -5);
        strapGraphics.lineTo(33, -5);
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

        // Mouth - smile
        const mouthGraphics = this.add.graphics();
        mouthGraphics.lineStyle(3.5, 0x1a1a1a, 1);
        mouthGraphics.beginPath();
        mouthGraphics.arc(0, 4, 9, 0.2, Math.PI - 0.2, false);
        mouthGraphics.strokePath();

        // Arms - rendered BEHIND the body in z-order
        const armGraphics = this.add.graphics();

        // Left arm
        armGraphics.fillStyle(0xD4B81E, 1);
        armGraphics.fillEllipse(-44, 15, 24, 40);
        armGraphics.fillStyle(0xFFE135, 1);
        armGraphics.fillEllipse(-43, 14, 22, 38);
        armGraphics.fillStyle(0xD4A01E, 0.55);
        armGraphics.fillEllipse(-50, 16, 10, 36);
        armGraphics.fillStyle(0xFFF9C4, 0.4);
        armGraphics.fillEllipse(-38, 11, 8, 24);

        // Right arm
        armGraphics.fillStyle(0xD4B81E, 1);
        armGraphics.fillEllipse(44, 15, 24, 40);
        armGraphics.fillStyle(0xFFE135, 1);
        armGraphics.fillEllipse(43, 14, 22, 38);
        armGraphics.fillStyle(0xFFF9C4, 0.45);
        armGraphics.fillEllipse(50, 11, 10, 30);
        armGraphics.fillStyle(0xD4A01E, 0.4);
        armGraphics.fillEllipse(38, 16, 8, 34);

        // Black gloves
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
        minionContainer.setDepth(26);

        // Breathing animation
        this.tweens.add({
            targets: minionContainer,
            scaleY: 0.83,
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
    }

    typewriterText(textObject, fullText, continueIndicator, indicatorBg) {
        this.isTyping = true;
        let currentIndex = 0;

        this.typewriterEvent = this.time.addEvent({
            delay: 40,
            callback: () => {
                textObject.setText(fullText.substring(0, currentIndex + 1));
                currentIndex++;

                if (currentIndex >= fullText.length) {
                    this.typewriterEvent.remove();
                    this.isTyping = false;
                    this.showContinueIndicator(continueIndicator, indicatorBg);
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
                this.showContinueIndicator(continueIndicator, indicatorBg);
                this.input.off('pointerdown', skipHandler);
                this.input.once('pointerdown', () => {
                    this.showTransitionText();
                });
            } else {
                this.showTransitionText();
                this.input.off('pointerdown', skipHandler);
            }
        };

        this.input.on('pointerdown', skipHandler);
    }

    showContinueIndicator(indicator, indicatorBg) {
        const targets = indicatorBg ? [indicator, indicatorBg] : [indicator];
        this.tweens.add({ targets, alpha: 1, duration: 300, ease: 'Power2' });

        // Gentle bounce
        this.tweens.add({
            targets: indicator,
            y: '+=4',
            duration: 550,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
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
