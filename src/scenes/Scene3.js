// Scene 3: The Garden Rescue (Care for 5 struggling plants)
class Scene3 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene3' });

        // Game state
        this.healedCount = 0;
        this.totalPlants = 4;
        this.plants = [];
        this.toolButtons = [];
        this.gameOver = false;

        // Drag / carry state
        this.carriedTool = null;      // tool object currently being dragged
        this.carriedGraphic = null;   // container following the cursor
        this.hoverPlant = null;       // plant currently under the carried tool
        this.hoverEffectEvent = null; // repeating particle emitter for tool-use preview

        // Dialogue state
        this.isTyping = false;
        this.typewriterEvent = null;

        // Plant definitions
        this.plantDefs = [
            { id: 'rose',      needs: 'water',   label: 'Rose',      x: 330  },
            { id: 'sunflower', needs: 'sunlight', label: 'Sunflower', x: 750  },
            { id: 'cactus',    needs: 'repot',    label: 'Cactus',    x: 1170 },
            { id: 'herb',      needs: 'prune',    label: 'Herbs',     x: 1590 },
        ];

        // Tool definitions
        this.toolDefs = [
            { id: 'sunlight', label: 'Grow Light',    color: 0xFFCC00 },
            { id: 'prune',   label: 'Pruning Shears', color: 0x888888 },
            { id: 'water',   label: 'Watering Can',   color: 0x3366CC },
            { id: 'repot',   label: 'Bigger Pot',     color: 0xBB6622 },
        ];
    }

    preload() {
        // All visuals drawn with Graphics API - no assets needed
    }

    create() {
        this.cameras.main.fadeIn(500, 0, 0, 0);

        this.createGardenBackground();
        this.createBench();
        this.createPlants();
        this.createToolBar();
        this.createProgressUI();
        this.createInstructionHint();

        // Global drop — release tool anywhere
        this.input.on('pointerup', (pointer) => {
            if (this.carriedTool) this.stopCarrying(pointer);
        });
    }

    update() {
        if (!this.carriedTool || !this.carriedGraphic) return;

        const pointer = this.input.activePointer;
        this.carriedGraphic.setPosition(pointer.x, pointer.y);

        // Find nearest unhealed plant within snap radius
        let nearest = null;
        let nearestDist = 130;
        this.plants.forEach(plant => {
            if (plant.healed) return;
            const dist = Phaser.Math.Distance.Between(
                pointer.x, pointer.y,
                plant.container.x, plant.container.y - 100
            );
            if (dist < nearestDist) { nearestDist = dist; nearest = plant; }
        });

        if (nearest !== this.hoverPlant) {
            this.clearHoverEffect();
            this.hoverPlant = nearest;
            if (nearest) this.startHoverEffect(nearest);
        }
    }

    // ─── BACKGROUND ──────────────────────────────────────────────────────────

    createGardenBackground() {
        const { width, height } = this.cameras.main;

        // Sky gradient — light blue at top, warm golden at horizon
        const sky = this.add.graphics();
        sky.fillGradientStyle(0x6AB8E8, 0x6AB8E8, 0xF0C888, 0xF0C888, 1);
        sky.fillRect(0, 0, width, height * 0.75);
        sky.setDepth(0);

        // Warm horizon band
        const horizon = this.add.graphics();
        horizon.fillGradientStyle(0xF0C888, 0xF0C888, 0x6AB8E8, 0x6AB8E8, 0.55, 0.55, 0, 0);
        horizon.fillRect(0, height * 0.45, width, height * 0.3);
        horizon.setDepth(0);

        // Sun (top-right area)
        this.createSun(1760, 110);

        // Animated clouds
        this.createCloud(220, 110);
        this.createCloud(780, 75);
        this.createCloud(1380, 130);

        // Background trees silhouettes
        this.createBackgroundTrees();

        // Ground
        const ground = this.add.graphics();
        ground.fillGradientStyle(0x4AAA4A, 0x4AAA4A, 0x2A7A2A, 0x2A7A2A, 1);
        ground.fillRect(0, height * 0.74, width, height * 0.26);
        ground.setDepth(1);

        // Grass blades along the ground edge
        this.createGrassBlades();

        // Dirt patch around bench base
        const dirt = this.add.graphics();
        dirt.fillStyle(0x8B6340, 0.35);
        dirt.fillEllipse(width / 2, 815, 1700, 90);
        dirt.setDepth(2);
    }

    createSun(x, y) {
        // Rotating rays
        const rays = this.add.graphics();
        rays.setPosition(x, y);
        rays.setDepth(0);
        for (let i = 0; i < 14; i++) {
            const angle = (i / 14) * Math.PI * 2;
            rays.lineStyle(3, 0xFFDD44, 0.55);
            rays.beginPath();
            rays.moveTo(Math.cos(angle) * 60, Math.sin(angle) * 60);
            rays.lineTo(Math.cos(angle) * 95, Math.sin(angle) * 95);
            rays.strokePath();
        }

        // Sun body
        const sun = this.add.graphics();
        sun.fillStyle(0xFFDD00, 1);
        sun.fillCircle(x, y, 52);
        sun.fillStyle(0xFFEE88, 0.5);
        sun.fillCircle(x - 14, y - 14, 28);
        sun.setDepth(0);

        // Gentle ray rotation
        this.tweens.add({
            targets: rays,
            angle: 360,
            duration: 35000,
            repeat: -1,
            ease: 'Linear'
        });

        // Ambient light shafts from sun
        const shaftPositions = [1620, 1400, 1150, 900, 650, 400, 150];
        shaftPositions.forEach((sx, i) => {
            const shaft = this.add.graphics();
            shaft.fillStyle(0xFFEEAA, 0.05);
            shaft.fillTriangle(x, y + 30, sx - 80, 810, sx + 80, 810);
            shaft.setDepth(0);
            this.tweens.add({
                targets: shaft,
                alpha: 0.025,
                duration: Phaser.Math.Between(3000, 6000),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 400
            });
        });
    }

    createCloud(x, y) {
        const cloud = this.add.graphics();
        cloud.fillStyle(0xFFFFFF, 0.88);
        cloud.fillCircle(0, 0, 38);
        cloud.fillCircle(48, -8, 52);
        cloud.fillCircle(105, 0, 36);
        cloud.fillCircle(55, 14, 42);
        cloud.setPosition(x, y);
        cloud.setDepth(0);

        const drift = Phaser.Math.Between(80, 140);
        this.tweens.add({
            targets: cloud,
            x: x + drift,
            duration: Phaser.Math.Between(20000, 32000),
            yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    createBackgroundTrees() {
        const treeData = [
            { x: 65,  baseY: 760, h: 260, w: 60 },
            { x: 155, baseY: 760, h: 220, w: 52 },
            { x: 1765, baseY: 760, h: 250, w: 58 },
            { x: 1855, baseY: 760, h: 290, w: 65 },
            { x: 1680, baseY: 760, h: 200, w: 48 },
        ];

        treeData.forEach(t => {
            const g = this.add.graphics();
            // Trunk
            g.fillStyle(0x5A3318, 1);
            g.fillRect(t.x - 11, t.baseY - t.h * 0.38, 22, t.h * 0.38);
            // Canopy layers
            g.fillStyle(0x1C6B1C, 1);
            g.fillCircle(t.x, t.baseY - t.h * 0.38 - 52, t.w);
            g.fillStyle(0x267A26, 0.9);
            g.fillCircle(t.x - t.w * 0.5, t.baseY - t.h * 0.38 - 22, t.w * 0.82);
            g.fillStyle(0x2E922E, 0.8);
            g.fillCircle(t.x + t.w * 0.42, t.baseY - t.h * 0.38 - 30, t.w * 0.70);
            g.setDepth(2);
        });
    }

    createGrassBlades() {
        const { width } = this.cameras.main;
        const g = this.add.graphics();
        g.setDepth(2);

        for (let i = 0; i < 65; i++) {
            const gx = Phaser.Math.Between(10, width - 10);
            const gy = Phaser.Math.Between(758, 808);
            const gh = Phaser.Math.Between(10, 20);
            const lean = Phaser.Math.Between(-7, 7);
            const shade = Phaser.Math.Between(0, 1);
            g.lineStyle(2, shade ? 0x44BB44 : 0x33AA33, 0.85);
            g.beginPath();
            g.moveTo(gx, gy);
            g.lineTo(gx + lean, gy - gh);
            g.strokePath();
        }
    }

    // ─── BENCH ───────────────────────────────────────────────────────────────

    createBench() {
        const { width } = this.cameras.main;
        const benchTopY = 762;  // top surface of bench

        const b = this.add.graphics();
        b.setDepth(3);

        // Drop shadow
        b.fillStyle(0x000000, 0.12);
        b.fillEllipse(width / 2, benchTopY + 100, 1680, 45);

        // Legs (4)
        b.fillStyle(0x5A3318, 1);
        [170, 520, 1400, 1750].forEach(lx => {
            b.fillRect(lx - 13, benchTopY, 26, 90);
        });

        // Cross-braces
        b.lineStyle(16, 0x6B4422, 1);
        b.beginPath(); b.moveTo(170, benchTopY + 55); b.lineTo(520, benchTopY + 55); b.strokePath();
        b.beginPath(); b.moveTo(1400, benchTopY + 55); b.lineTo(1750, benchTopY + 55); b.strokePath();

        // Top planks (2 boards)
        b.fillStyle(0x8C5E3A, 1);
        b.fillRoundedRect(110, benchTopY - 22, 1700, 30, 4);
        b.fillRoundedRect(110, benchTopY - 50, 1700, 24, 4);

        // Wood grain lines on top plank
        b.lineStyle(1, 0x7A4E2A, 0.28);
        for (let i = 0; i < 14; i++) {
            const gx = 180 + i * 115;
            b.beginPath(); b.moveTo(gx, benchTopY - 48); b.lineTo(gx + 6, benchTopY + 8); b.strokePath();
        }

        // Top edge highlight
        b.lineStyle(2, 0xAE7A52, 0.55);
        b.beginPath(); b.moveTo(110, benchTopY - 50); b.lineTo(1810, benchTopY - 50); b.strokePath();
    }

    // ─── PLANTS ──────────────────────────────────────────────────────────────

    createPlants() {
        const benchSurface = 762 - 50;  // top plank surface

        this.plantDefs.forEach((def, i) => {
            // Container sits with pot-bottom ON the bench surface
            const container = this.add.container(def.x, benchSurface);
            container.setDepth(5);

            // Pot
            const potGraphic = this.add.graphics();
            this.drawPot(potGraphic);

            // Sick plant
            const sickGraphic = this.add.graphics();
            this.drawSickPlant(sickGraphic, def.id);

            // Healthy plant (hidden until healed)
            const healthyGraphic = this.add.graphics();
            this.drawHealthyPlant(healthyGraphic, def.id);
            healthyGraphic.setAlpha(0);

            container.add([potGraphic, sickGraphic, healthyGraphic]);

            // Plants are not directly interactive — tool must be dragged onto them

            // Build plant record
            const plant = {
                id: def.id,
                needs: def.needs,
                container,
                sickGraphic,
                healthyGraphic,
                healed: false,
                startX: def.x
            };

            // Gentle sick-plant idle sway
            this.tweens.add({
                targets: container,
                angle: 1.8,
                duration: Phaser.Math.Between(2200, 3800),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 350
            });

            this.plants.push(plant);
        });
    }

    drawPot(g) {
        // Pot body (trapezoid) — bottom at y=0, rim at y=-68
        g.fillStyle(0xC07040, 1);
        g.fillPoints([
            { x: -38, y: -68 },
            { x: 38, y: -68 },
            { x: 28, y: 0 },
            { x: -28, y: 0 }
        ], true);

        // Rim ellipse
        g.fillStyle(0xD48550, 1);
        g.fillEllipse(0, -68, 84, 20);

        // Soil inside rim
        g.fillStyle(0x3E2208, 0.95);
        g.fillEllipse(0, -68, 66, 13);

        // Pot bottom
        g.fillStyle(0xA05030, 1);
        g.fillEllipse(0, 0, 60, 14);

        // Highlight stripe
        g.fillStyle(0xE29060, 0.38);
        g.fillRect(-30, -62, 11, 54);

        // Rim highlight
        g.lineStyle(1.5, 0xEAA070, 0.55);
        g.strokeEllipse(0, -68, 84, 20);
    }

    drawSickPlant(g, id) {
        switch (id) {
            case 'rose': {
                // Severely wilted — bone-dry cracked soil makes the need crystal clear

                // Dry cracked soil surface (much lighter tan than healthy dark brown)
                g.fillStyle(0xC8A87A, 0.95);
                g.fillEllipse(0, -68, 62, 13);
                // Radiating cracks across the dry soil
                g.lineStyle(1.5, 0x7A5030, 0.9);
                g.beginPath(); g.moveTo(0, -68); g.lineTo(-20, -62); g.strokePath();
                g.beginPath(); g.moveTo(0, -68); g.lineTo(-14, -74); g.lineTo(-24, -71); g.strokePath();
                g.beginPath(); g.moveTo(0, -68); g.lineTo(16, -72); g.lineTo(26, -68); g.strokePath();
                g.beginPath(); g.moveTo(0, -68); g.lineTo(10, -63); g.lineTo(22, -65); g.strokePath();
                g.beginPath(); g.moveTo(-8, -68); g.lineTo(-4, -60); g.strokePath();

                // Stem dramatically curled/collapsed to one side from dehydration
                g.lineStyle(5, 0x6B7A30, 0.85);
                g.beginPath();
                g.moveTo(0, -72);
                g.lineTo(10, -95);
                g.lineTo(24, -118);
                g.lineTo(32, -148);
                g.lineTo(28, -175);
                g.lineTo(16, -192); // tip droops back downward
                g.strokePath();

                // Wilted leaves hanging limply downward
                g.fillStyle(0x8A9A3A, 0.5);
                g.fillEllipse(30, -138, 36, 10); // flat/squished, drooping right
                g.fillStyle(0x7A8830, 0.48);
                g.fillEllipse(26, -115, 30, 9);
                // Brown dried leaf edges
                g.fillStyle(0x8B6030, 0.55);
                g.fillEllipse(38, -136, 14, 6);
                g.fillEllipse(34, -113, 12, 5);

                // Wilted closed bud — drooping head
                g.fillStyle(0xBB7777, 0.78);
                g.fillEllipse(12, -198, 18, 24);
                g.fillStyle(0x996655, 0.65);
                g.fillEllipse(10, -194, 11, 16);
                // Brown dried petal tips
                g.fillStyle(0x7A5040, 0.7);
                g.fillEllipse(12, -206, 14, 7);
                break;
            }
            case 'sunflower': {
                // Etiolated — extremely long, pale, leggy stem desperately reaching for light

                // Very tall spindly pale stem (etiolated plants stretch toward light source)
                g.lineStyle(4, 0xCCCC7A, 0.85); // pale yellowish-green, not rich green
                g.beginPath();
                g.moveTo(0, -72);
                g.lineTo(5, -118);
                g.lineTo(2, -172);
                g.lineTo(-6, -228);
                g.lineTo(-14, -285); // extreme height — 3x taller than healthy would be
                g.strokePath();

                // Tiny, underdeveloped, pale leaves — starved of light
                g.fillStyle(0xDDDD88, 0.52); // almost white-yellow
                g.fillEllipse(16, -132, 30, 11);
                g.fillEllipse(-18, -198, 26, 10);

                // Bleached, barely-formed flower — almost white from lack of light
                const fx = -14, fy = -292;
                for (let p = 0; p < 10; p++) {
                    const a = (p / 10) * Math.PI * 2;
                    g.fillStyle(0xEEEEAA, 0.58); // nearly white petals
                    g.fillEllipse(
                        fx + Math.cos(a) * 16,
                        fy + Math.sin(a) * 16,
                        9, 20
                    );
                }
                // Pale, underdeveloped center — no seeds formed yet
                g.fillStyle(0xCCBB88, 0.88);
                g.fillCircle(fx, fy, 11);
                g.fillStyle(0xBBAA77, 0.55);
                g.fillCircle(fx + 3, fy - 2, 6);
                break;
            }
            case 'fern': {
                // ALL fronds vivid yellow — classic nitrogen/fertilizer deficiency
                // (healthy ferns are deep green; yellow = nutrient starved)
                const fronds = [
                    { a: -0.75, l: 92 }, { a: -0.22, l: 82 },
                    { a:  0.22, l: 82 }, { a:  0.72, l: 88 },
                    { a: -1.25, l: 66 }, { a:  1.25, l: 66 }
                ];
                fronds.forEach(f => {
                    const ex = Math.sin(f.a) * f.l;
                    const ey = -Math.cos(Math.abs(f.a)) * f.l - 72;
                    // Bright yellow midrib
                    g.lineStyle(3, 0xCCBB22, 0.85);
                    g.beginPath();
                    g.moveTo(0, -72);
                    g.lineTo(ex, ey);
                    g.strokePath();
                    // Vivid yellow leaflets — unmistakably yellow, not green at all
                    for (let l = 1; l <= 5; l++) {
                        const lx = Math.sin(f.a) * (f.l * l / 5.5);
                        const ly = -Math.cos(Math.abs(f.a)) * (f.l * l / 5.5) - 68;
                        g.fillStyle(0xEEDD33, 0.92); // vivid yellow
                        g.fillEllipse(lx, ly, 16, 10);
                        // Slightly orange-yellow center for depth
                        g.fillStyle(0xDDAA22, 0.5);
                        g.fillEllipse(lx, ly, 8, 5);
                    }
                });
                break;
            }
            case 'cactus': {
                // Roots dramatically BURSTING out of a cracked, too-small pot

                // Large cracks in pot sides (drawn over potGraphic)
                g.lineStyle(3, 0x7A3A10, 0.9);
                // Big crack on right side
                g.beginPath(); g.moveTo(28, -55); g.lineTo(38, -40); g.lineTo(32, -22); g.lineTo(40, -8); g.strokePath();
                // Big crack on left side
                g.beginPath(); g.moveTo(-28, -50); g.lineTo(-38, -35); g.lineTo(-30, -18); g.strokePath();
                // Crack at bottom
                g.beginPath(); g.moveTo(-15, -8); g.lineTo(-8, 0); g.lineTo(5, -4); g.strokePath();
                // Additional crack visible in pot body
                g.lineStyle(2, 0x884422, 0.75);
                g.beginPath(); g.moveTo(26, -20); g.lineTo(35, -5); g.lineTo(30, 10); g.strokePath();

                // Thick roots exploding out of pot in all directions
                g.lineStyle(6, 0x7A4A20, 0.92);
                // Root through bottom-left crack
                g.beginPath(); g.moveTo(-18, -8); g.lineTo(-34, 10); g.lineTo(-44, 28); g.lineTo(-38, 44); g.strokePath();
                // Root through bottom-right crack
                g.beginPath(); g.moveTo(18, -8); g.lineTo(36, 12); g.lineTo(48, 30); g.lineTo(44, 46); g.strokePath();
                // Root straight down from bottom
                g.beginPath(); g.moveTo(-4, 0); g.lineTo(-8, 20); g.lineTo(2, 38); g.strokePath();
                g.beginPath(); g.moveTo(6, 0); g.lineTo(12, 22); g.lineTo(8, 40); g.strokePath();
                // Root bursting out right side of pot
                g.lineStyle(5, 0x8B5530, 0.88);
                g.beginPath(); g.moveTo(30, -38); g.lineTo(50, -28); g.lineTo(62, -16); g.strokePath();
                // Root bursting out left side
                g.beginPath(); g.moveTo(-30, -35); g.lineTo(-50, -22); g.lineTo(-60, -10); g.strokePath();

                // Root tips / bulges for emphasis
                g.fillStyle(0x7A4A20, 0.88);
                g.fillCircle(-38, 44, 6); g.fillCircle(44, 46, 6);
                g.fillCircle(2, 38, 5);   g.fillCircle(8, 40, 5);
                g.fillCircle(62, -16, 5); g.fillCircle(-60, -10, 5);

                // Thin cramped cactus body (squeezed into too-small pot)
                g.fillStyle(0x5A8A3A, 1);
                g.fillRoundedRect(-12, -68 - 80, 24, 80, 6);
                // Spines
                g.lineStyle(1.5, 0xEEEEAA, 0.88);
                for (let row = 0; row < 5; row++) {
                    const ry = -68 - 75 + row * 14;
                    g.beginPath(); g.moveTo(-12, ry); g.lineTo(-21, ry - 4); g.strokePath();
                    g.beginPath(); g.moveTo(12, ry);  g.lineTo(21, ry - 4);  g.strokePath();
                }
                break;
            }
            case 'herb': {
                // Extreme overgrowth — stems going every direction including over/below pot edge

                // Stems overflowing over the pot rim and drooping DOWN
                g.lineStyle(3, 0x4A6A1A, 0.78);
                // Drooping stems hanging down past pot edge (below the rim)
                g.beginPath(); g.moveTo(-18, -72); g.lineTo(-36, -60); g.lineTo(-52, -52); g.lineTo(-58, -42); g.strokePath();
                g.beginPath(); g.moveTo(20, -72); g.lineTo(42, -58); g.lineTo(56, -48); g.lineTo(62, -36); g.strokePath();
                g.beginPath(); g.moveTo(8, -70); g.lineTo(30, -62); g.lineTo(50, -65); g.strokePath();

                // Hanging leaf clusters below pot rim
                g.fillStyle(0x5A8A2A, 0.75);
                g.fillEllipse(-58, -40, 26, 18);
                g.fillEllipse(62, -34, 26, 18);
                g.fillEllipse(50, -63, 22, 16);

                // Upward stems going in chaotic directions
                const wildAngles = [-1.4, -0.9, -0.5, -0.05, 0.35, 0.78, 1.2, 1.55, -1.7];
                wildAngles.forEach((angle, i) => {
                    const len = 60 + (i % 4) * 24;
                    const ex = Math.sin(angle) * len;
                    const ey = -68 - len * 0.78;
                    g.lineStyle(3, 0x5A7A2A, 0.82);
                    g.beginPath();
                    g.moveTo(0, -72);
                    g.lineTo(ex * 0.5, -68 + (ey - (-68)) * 0.5);
                    g.lineTo(ex, ey);
                    g.strokePath();
                    g.fillStyle(0x6A9A3A, 0.78);
                    g.fillEllipse(ex, ey, 20, 14);
                });
                break;
            }
        }
    }

    drawHealthyPlant(g, id) {
        switch (id) {
            case 'rose': {
                // Upright lush stem
                g.lineStyle(5, 0x1A7A1A, 1);
                g.beginPath(); g.moveTo(0, -70); g.lineTo(0, -210); g.strokePath();
                // Thorns
                g.fillStyle(0x2A8A2A, 1);
                g.fillTriangle(-8, -120, -20, -114, -4, -106);
                g.fillTriangle(8, -152, 20, -144, 5, -138);
                // Healthy leaves
                g.fillStyle(0x22AA22, 0.92);
                g.fillEllipse(-24, -130, 44, 20);
                g.fillEllipse(20, -160, 40, 18);
                // Open rose bloom
                // Outer petals
                for (let p = 0; p < 8; p++) {
                    const a = (p / 8) * Math.PI * 2;
                    g.fillStyle(0xDD2266, 0.88);
                    g.fillEllipse(Math.cos(a) * 24, -213 + Math.sin(a) * 18, 22, 32);
                }
                // Inner petals
                for (let p = 0; p < 6; p++) {
                    const a = (p / 6) * Math.PI * 2 + 0.25;
                    g.fillStyle(0xFF3377, 0.92);
                    g.fillEllipse(Math.cos(a) * 14, -213 + Math.sin(a) * 10, 18, 24);
                }
                // Center
                g.fillStyle(0xFF6699, 1);
                g.fillCircle(0, -213, 9);
                g.fillStyle(0xFFDD00, 0.9);
                g.fillCircle(0, -213, 5);
                break;
            }
            case 'sunflower': {
                // Tall straight stem
                g.lineStyle(7, 0x1A7A1A, 1);
                g.beginPath(); g.moveTo(0, -70); g.lineTo(0, -248); g.strokePath();
                // Healthy leaves
                g.fillStyle(0x22AA22, 0.92);
                g.fillEllipse(22, -145, 52, 24);
                g.fillEllipse(-22, -188, 48, 22);
                // Bright upright flower
                for (let p = 0; p < 16; p++) {
                    const a = (p / 16) * Math.PI * 2;
                    g.fillStyle(0xFFDD00, 0.96);
                    g.fillEllipse(Math.cos(a) * 36, -255 + Math.sin(a) * 36, 18, 38);
                }
                // Brown center
                g.fillStyle(0x553311, 1);
                g.fillCircle(0, -255, 24);
                g.fillStyle(0x886644, 0.7);
                g.fillCircle(-5, -258, 14);
                // Seed dots
                g.fillStyle(0x442200, 0.85);
                for (let d = 0; d < 8; d++) {
                    const a = (d / 8) * Math.PI * 2;
                    g.fillCircle(Math.cos(a) * 10, -255 + Math.sin(a) * 10, 2.5);
                }
                break;
            }
            case 'fern': {
                const hFronds = [
                    { a: -0.75, l: 105 }, { a: -0.22, l: 98 },
                    { a:  0.22, l: 98 },  { a:  0.72, l: 102 },
                    { a: -1.25, l: 80 },  { a:  1.25, l: 82 },
                    { a: -0.48, l: 90 },  { a:  0.48, l: 90 }
                ];
                hFronds.forEach(f => {
                    const ex = Math.sin(f.a) * f.l;
                    const ey = -Math.cos(Math.abs(f.a)) * f.l - 72;
                    g.lineStyle(3, 0x1A8A1A, 0.92);
                    g.beginPath();
                    g.moveTo(0, -72);
                    g.lineTo(ex, ey);
                    g.strokePath();
                    for (let l = 1; l <= 6; l++) {
                        const lx = Math.sin(f.a) * (f.l * l / 6.5);
                        const ly = -Math.cos(Math.abs(f.a)) * (f.l * l / 6.5) - 68;
                        g.fillStyle(0x22CC44, 0.9);
                        g.fillEllipse(lx, ly, 18, 12);
                    }
                });
                break;
            }
            case 'cactus': {
                // Plump healthy cactus
                g.fillStyle(0x2A8A2A, 1);
                g.fillRoundedRect(-22, -68 - 104, 44, 104, 12);
                // Arms
                g.fillStyle(0x2A8A2A, 1);
                g.fillRoundedRect(-44, -68 - 84, 24, 52, 8);
                g.fillRoundedRect(20, -68 - 78, 24, 52, 8);
                // Spines
                g.lineStyle(1.5, 0xEEEEBB, 0.92);
                for (let row = 0; row < 6; row++) {
                    const ry = -68 - 100 + row * 15;
                    g.beginPath(); g.moveTo(-22, ry); g.lineTo(-32, ry - 4); g.strokePath();
                    g.beginPath(); g.moveTo(22, ry);  g.lineTo(32, ry - 4);  g.strokePath();
                }
                // Top flower
                for (let p = 0; p < 6; p++) {
                    const a = (p / 6) * Math.PI * 2;
                    g.fillStyle(0xFF66AA, 0.92);
                    g.fillEllipse(Math.cos(a) * 11, -68 - 106 + Math.sin(a) * 8, 12, 16);
                }
                g.fillStyle(0xFFDD00, 1);
                g.fillCircle(0, -68 - 106, 7);
                break;
            }
            case 'herb': {
                // Neat, trimmed dome of herbs
                g.fillStyle(0x22AA22, 0.92);
                g.fillCircle(-10, -68 - 72, 44);
                g.fillCircle(14, -68 - 77, 40);
                g.fillCircle(0, -68 - 62, 48);
                g.fillStyle(0x33CC55, 0.72);
                g.fillEllipse(-18, -68 - 82, 24, 16);
                g.fillEllipse(16, -68 - 88, 22, 14);
                g.fillEllipse(-4, -68 - 98, 26, 15);
                g.fillStyle(0x44DD66, 0.5);
                g.fillEllipse(5, -68 - 68, 20, 14);
                // Visible stems at base
                g.lineStyle(3, 0x2A8A2A, 0.82);
                for (let s = -2; s <= 2; s++) {
                    g.beginPath();
                    g.moveTo(s * 10, -70);
                    g.lineTo(s * 7, -68 - 28);
                    g.strokePath();
                }
                break;
            }
        }
    }

    // ─── TOOL BAR ─────────────────────────────────────────────────────────────

    createToolBar() {
        const { width, height } = this.cameras.main;
        const barStartY = 858;
        const toolY = height - 88;

        // Dark panel background with gradient
        const barBg = this.add.graphics();
        barBg.fillGradientStyle(0x1A1A1A, 0x1A1A1A, 0x0A0A0A, 0x0A0A0A, 0.95);
        barBg.fillRect(0, barStartY, width, height - barStartY);

        // Top border with glow effect
        barBg.lineStyle(4, 0x8B7355, 0.8);
        barBg.beginPath();
        barBg.moveTo(0, barStartY);
        barBg.lineTo(width, barStartY);
        barBg.strokePath();

        barBg.lineStyle(2, 0xCCAA77, 0.5);
        barBg.beginPath();
        barBg.moveTo(0, barStartY + 1);
        barBg.lineTo(width, barStartY + 1);
        barBg.strokePath();

        barBg.setDepth(15);

        // Bar instruction label with better styling
        const instructionText = this.add.text(width / 2, barStartY + 18, 'GARDEN TOOLS', {
            fontSize: '22px', fontFamily: 'Arial Black',
            color: '#E8D4A0', stroke: '#2A1A0A', strokeThickness: 4
        }).setOrigin(0.5).setDepth(16);

        const subText = this.add.text(width / 2, barStartY + 46, 'Pick up a tool and drag it to the plant that needs it!', {
            fontSize: '17px', fontFamily: 'Arial',
            color: '#B8A87A', stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5).setDepth(16);

        // Tool spacing
        const toolSpacing = 260;
        const startX = width / 2 - toolSpacing * 1.5;

        this.toolDefs.forEach((def, i) => {
            const tx = startX + i * toolSpacing;
            const container = this.add.container(tx, toolY);
            container.setDepth(16);

            // Shadow for depth
            const shadow = this.add.graphics();
            shadow.fillStyle(0x000000, 0.4);
            shadow.fillCircle(3, 3, 52);

            // Outer glow ring
            const outerGlow = this.add.graphics();
            outerGlow.lineStyle(3, 0x6A5A3A, 0.4);
            outerGlow.strokeCircle(0, 0, 56);

            // Background circle with gradient effect
            const bgCircle = this.add.graphics();
            bgCircle.fillStyle(0x3A3A3A, 1);
            bgCircle.fillCircle(0, 0, 50);

            // Inner circle for depth
            bgCircle.fillStyle(0x2A2A2A, 1);
            bgCircle.fillCircle(0, 0, 48);

            // Highlight arc
            bgCircle.fillStyle(0x4A4A4A, 0.6);
            bgCircle.fillCircle(-8, -8, 32);

            // Border
            bgCircle.lineStyle(3, 0x6A5A3A, 0.9);
            bgCircle.strokeCircle(0, 0, 50);

            // Tool icon
            const toolGraphic = this.add.graphics();
            this.drawToolGraphic(toolGraphic, def.id);

            // Tool label with better styling
            const label = this.add.text(0, 65, def.label, {
                fontSize: '15px', fontFamily: 'Arial Black',
                color: '#E8D4A0', stroke: '#1A0A00', strokeThickness: 3
            }).setOrigin(0.5);

            container.add([shadow, outerGlow, bgCircle, toolGraphic, label]);
            container.setInteractive(
                new Phaser.Geom.Circle(0, 0, 53),
                Phaser.Geom.Circle.Contains
            );
            container.input.cursor = 'grab';

            // Build tool record before event handlers
            const toolObj = {
                id: def.id,
                container,
                toolGraphic,
                homeX: tx,
                homeY: toolY
            };

            container.on('pointerover', () => {
                if (!this.carriedTool) {
                    this.tweens.add({ targets: container, scale: 1.15, duration: 150, ease: 'Back.easeOut' });
                }
            });
            container.on('pointerout', () => {
                if (!this.carriedTool) {
                    this.tweens.add({ targets: container, scale: 1.0, duration: 150, ease: 'Back.easeOut' });
                }
            });
            container.on('pointerdown', (pointer) => {
                if (!this.gameOver) this.startCarryTool(toolObj, pointer);
            });

            this.toolButtons.push(toolObj);
        });
    }

    drawToolGraphic(g, id) {
        switch (id) {
            case 'water': {
                // Can body
                g.fillStyle(0x3366CC, 1);
                g.fillRoundedRect(-22, -20, 40, 30, 6);
                // Spout
                g.fillStyle(0x2255BB, 1);
                g.fillRect(16, -18, 20, 8);
                g.fillRect(34, -23, 7, 13);
                // Handle arc
                g.lineStyle(5, 0x2255BB, 1);
                g.beginPath(); g.moveTo(-22, -18); g.lineTo(-32, -30); g.lineTo(-12, -30); g.strokePath();
                // Water drops
                g.fillStyle(0x99DDFF, 0.95);
                g.fillCircle(38, -7, 3);
                g.fillCircle(42, -2, 2.5);
                g.fillCircle(37, 2, 2);
                // Highlight
                g.fillStyle(0x6699EE, 0.45);
                g.fillRoundedRect(-18, -17, 15, 8, 3);
                break;
            }
            case 'sunlight': {
                // Bright sun circle
                g.fillStyle(0xFFDD00, 1);
                g.fillCircle(0, -6, 20);
                // Rays
                g.lineStyle(4, 0xFFCC00, 0.92);
                for (let r = 0; r < 8; r++) {
                    const a = (r / 8) * Math.PI * 2;
                    g.beginPath();
                    g.moveTo(Math.cos(a) * 24, -6 + Math.sin(a) * 24);
                    g.lineTo(Math.cos(a) * 35, -6 + Math.sin(a) * 35);
                    g.strokePath();
                }
                // Inner highlight
                g.fillStyle(0xFFEE77, 0.65);
                g.fillCircle(-6, -11, 10);
                break;
            }
            case 'fertilizer': {
                // Bag body
                g.fillStyle(0x226622, 1);
                g.fillRoundedRect(-22, -22, 44, 38, 5);
                // Bag top tie
                g.fillStyle(0x338833, 1);
                g.fillRect(-12, -28, 24, 8);
                g.lineStyle(3, 0x115511, 1);
                g.beginPath(); g.moveTo(0, -28); g.lineTo(-8, -38); g.strokePath();
                g.beginPath(); g.moveTo(0, -28); g.lineTo(8, -38);  g.strokePath();
                // Leaf on bag
                g.fillStyle(0x44CC44, 0.9);
                g.fillEllipse(-4, -7, 28, 20);
                // Bag highlight
                g.fillStyle(0x44AA44, 0.38);
                g.fillRoundedRect(-18, -20, 10, 28, 3);
                break;
            }
            case 'repot': {
                // Larger empty pot
                g.fillStyle(0xCC7733, 1);
                g.fillPoints([
                    { x: -26, y: 10 }, { x: 26, y: 10 },
                    { x: 18, y: 28 }, { x: -18, y: 28 }
                ], true);
                g.fillStyle(0xDD8844, 1);
                g.fillEllipse(0, 10, 56, 14);
                g.fillStyle(0x884422, 1);
                g.fillEllipse(0, 28, 40, 10);
                // Soil inside
                g.fillStyle(0x3E2208, 0.9);
                g.fillEllipse(0, 10, 42, 9);
                // Small plant in it
                g.lineStyle(3, 0x44AA44, 1);
                g.beginPath(); g.moveTo(0, 8); g.lineTo(-5, -16); g.strokePath();
                g.beginPath(); g.moveTo(0, 8); g.lineTo(6, -18); g.strokePath();
                g.fillStyle(0x55BB55, 1);
                g.fillCircle(-5, -16, 8);
                g.fillCircle(6, -18, 8);
                g.fillCircle(0, -24, 8);
                break;
            }
            case 'prune': {
                // Scissors / shears
                g.lineStyle(5, 0x999999, 1);
                g.beginPath(); g.moveTo(-4, -4); g.lineTo(-24, -28); g.strokePath();
                g.beginPath(); g.moveTo(-4, -4); g.lineTo(24, -22); g.strokePath();
                g.lineStyle(5, 0x777777, 1);
                g.beginPath(); g.moveTo(4, -4); g.lineTo(24, -28); g.strokePath();
                g.beginPath(); g.moveTo(4, -4); g.lineTo(-24, -22); g.strokePath();
                // Pivot
                g.fillStyle(0x555555, 1);
                g.fillCircle(0, -4, 8);
                g.fillStyle(0xCCCCCC, 0.5);
                g.fillCircle(-2, -6, 4);
                // Handles
                g.lineStyle(6, 0xAA8855, 1);
                g.beginPath(); g.moveTo(-4, -2); g.lineTo(-9, 18); g.strokePath();
                g.beginPath(); g.moveTo(4, -2);  g.lineTo(9, 18);  g.strokePath();
                g.fillStyle(0xCC9966, 1);
                g.fillEllipse(-10, 24, 14, 12);
                g.fillEllipse(10, 24, 14, 12);
                break;
            }
        }
    }

    // ─── DRAG / CARRY SYSTEM ──────────────────────────────────────────────────

    startCarryTool(toolObj, pointer) {
        this.carriedTool = toolObj;

        // Dim the button so it looks "picked up"
        this.tweens.add({ targets: toolObj.container, alpha: 0.35, duration: 120 });
        toolObj.container.input.cursor = 'grabbing';

        // Create a floating carry graphic at cursor position
        const carry = this.add.container(pointer.x, pointer.y);
        carry.setDepth(30);

        const shadow = this.add.graphics();
        shadow.fillStyle(0x000000, 0.22);
        shadow.fillCircle(6, 6, 46);

        const bg = this.add.graphics();
        bg.fillStyle(0x3A3A3A, 1);
        bg.fillCircle(0, 0, 44);
        bg.lineStyle(3, 0xFFDD88, 0.8);
        bg.strokeCircle(0, 0, 44);

        const icon = this.add.graphics();
        this.drawToolGraphic(icon, toolObj.id);

        carry.add([shadow, bg, icon]);
        carry.setScale(1.35);

        this.carriedGraphic = carry;
        this.hoverPlant = null;

        this.playSound('click');
    }

    stopCarrying(pointer) {
        const tool = this.carriedTool;
        const carry = this.carriedGraphic;
        this.carriedTool = null;
        this.carriedGraphic = null;
        this.clearHoverEffect();

        // Find which plant (if any) the cursor is over
        let targetPlant = null;
        this.plants.forEach(plant => {
            if (plant.healed) return;
            const dist = Phaser.Math.Distance.Between(
                pointer.x, pointer.y,
                plant.container.x, plant.container.y - 100
            );
            if (dist < 130) targetPlant = plant;
        });

        if (targetPlant && tool.id === targetPlant.needs) {
            // Correct! Fly tool to plant then heal
            this.tweens.add({
                targets: carry,
                x: targetPlant.container.x,
                y: targetPlant.container.y - 100,
                scale: 1.1,
                duration: 280,
                ease: 'Power2.easeIn',
                onComplete: () => {
                    carry.destroy();
                    this.returnToolToBar(tool);
                    this.healPlant(targetPlant);
                }
            });
        } else if (targetPlant) {
            // Wrong tool — bounce back
            this.tweens.add({
                targets: carry,
                x: tool.homeX, y: tool.homeY,
                scale: 0.8,
                duration: 350,
                ease: 'Back.easeOut',
                onComplete: () => carry.destroy()
            });
            this.returnToolToBar(tool);
            this.rejectTreatment(targetPlant);
        } else {
            // Dropped on nothing — fly back home
            this.tweens.add({
                targets: carry,
                x: tool.homeX, y: tool.homeY,
                scale: 0.7,
                duration: 400,
                ease: 'Back.easeOut',
                onComplete: () => carry.destroy()
            });
            this.returnToolToBar(tool);
        }
    }

    returnToolToBar(toolObj) {
        toolObj.container.input.cursor = 'grab';
        this.tweens.add({ targets: toolObj.container, alpha: 1, scale: 1.0, duration: 200 });
    }

    // ─── HOVER EFFECTS ────────────────────────────────────────────────────────

    startHoverEffect(plant) {
        const isMatch = this.carriedTool && this.carriedTool.id === plant.needs;

        // Plant glow — green for match, red for mismatch
        const glowColor = isMatch ? 0x44FF88 : 0xFF4444;
        const glowAlpha = isMatch ? 0.28 : 0.18;
        plant.hoverGlow = this.add.circle(
            plant.container.x, plant.container.y - 100, 80, glowColor, glowAlpha
        );
        plant.hoverGlow.setDepth(4);
        this.tweens.add({
            targets: plant.hoverGlow,
            alpha: glowAlpha * 0.4,
            scale: 1.15,
            duration: 500, yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut'
        });

        if (!isMatch || !this.carriedTool) return;

        // Tool-specific use-preview particles
        const toolId = this.carriedTool.id;
        this.hoverEffectEvent = this.time.addEvent({
            delay: toolId === 'prune' ? 180 : 80,
            callback: () => {
                if (!this.carriedGraphic) return;
                this.spawnToolPreviewParticle(toolId, this.carriedGraphic.x, this.carriedGraphic.y);
            },
            loop: true
        });

        // Tilt the carried graphic for relevant tools
        if (toolId === 'water') {
            this.tweens.add({ targets: this.carriedGraphic, angle: 40, duration: 200, ease: 'Power2' });
        } else if (toolId === 'fertilizer') {
            this.tweens.add({ targets: this.carriedGraphic, angle: -30, duration: 200, ease: 'Power2' });
        } else if (toolId === 'prune') {
            this.tweens.add({ targets: this.carriedGraphic, angle: 0,
                duration: 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
    }

    clearHoverEffect() {
        if (this.hoverPlant && this.hoverPlant.hoverGlow) {
            this.tweens.killTweensOf(this.hoverPlant.hoverGlow);
            this.hoverPlant.hoverGlow.destroy();
            this.hoverPlant.hoverGlow = null;
        }
        if (this.hoverEffectEvent) {
            this.hoverEffectEvent.remove();
            this.hoverEffectEvent = null;
        }
        if (this.carriedGraphic) {
            this.tweens.killTweensOf(this.carriedGraphic);
            this.carriedGraphic.setAngle(0);
        }
    }

    spawnToolPreviewParticle(toolId, fromX, fromY) {
        switch (toolId) {
            case 'water': {
                // Blue water drop falling from can tip
                const drop = this.add.circle(fromX + 28, fromY - 5, Phaser.Math.Between(3, 6), 0x66AAFF, 0.85);
                drop.setDepth(29);
                this.tweens.add({
                    targets: drop, y: drop.y + Phaser.Math.Between(80, 140),
                    x: drop.x + Phaser.Math.Between(-8, 8),
                    alpha: 0, duration: Phaser.Math.Between(400, 700), ease: 'Power1',
                    onComplete: () => drop.destroy()
                });
                break;
            }
            case 'sunlight': {
                // Golden ray flare
                const ray = this.add.circle(
                    fromX + Phaser.Math.Between(-20, 20),
                    fromY + 20,
                    Phaser.Math.Between(4, 9), 0xFFEE44, 0.7
                );
                ray.setDepth(29);
                this.tweens.add({
                    targets: ray, y: ray.y + Phaser.Math.Between(60, 120), alpha: 0,
                    duration: Phaser.Math.Between(350, 600), ease: 'Power1',
                    onComplete: () => ray.destroy()
                });
                break;
            }
            case 'fertilizer': {
                // Green granule
                const dot = this.add.circle(
                    fromX + Phaser.Math.Between(-18, 18),
                    fromY + 10,
                    Phaser.Math.Between(3, 5), 0x44CC44, 0.88
                );
                dot.setDepth(29);
                this.tweens.add({
                    targets: dot, y: dot.y + Phaser.Math.Between(70, 120),
                    x: dot.x + Phaser.Math.Between(-10, 10),
                    alpha: 0, duration: Phaser.Math.Between(400, 650), ease: 'Power1',
                    onComplete: () => dot.destroy()
                });
                break;
            }
            case 'repot': {
                // Soil crumble particles
                const crumb = this.add.circle(
                    fromX + Phaser.Math.Between(-22, 22),
                    fromY + 15,
                    Phaser.Math.Between(3, 6), 0x8B5E3C, 0.8
                );
                crumb.setDepth(29);
                this.tweens.add({
                    targets: crumb, y: crumb.y + Phaser.Math.Between(50, 100),
                    alpha: 0, duration: Phaser.Math.Between(350, 600), ease: 'Power1',
                    onComplete: () => crumb.destroy()
                });
                break;
            }
            case 'prune': {
                // Leaf clipping
                const leaf = this.add.graphics();
                leaf.fillStyle(0x55CC55, 0.85);
                leaf.fillEllipse(0, 0, 10, 6);
                leaf.setPosition(fromX + Phaser.Math.Between(-25, 25), fromY + 10);
                leaf.setDepth(29);
                this.tweens.add({
                    targets: leaf,
                    y: leaf.y + Phaser.Math.Between(40, 90),
                    x: leaf.x + Phaser.Math.Between(-20, 20),
                    angle: Phaser.Math.Between(-180, 180),
                    alpha: 0, duration: Phaser.Math.Between(500, 800), ease: 'Power1',
                    onComplete: () => leaf.destroy()
                });
                break;
            }
        }
    }

    // ─── INTERACTION ──────────────────────────────────────────────────────────

    healPlant(plant) {
        plant.healed = true;
        plant.container.disableInteractive();

        // Tool already returned to bar by stopCarrying() before healPlant() is called

        // Stop sway tween for this plant
        this.tweens.killTweensOf(plant.container);

        // Excitement wiggle
        this.tweens.add({
            targets: plant.container,
            angle: 6,
            duration: 90,
            yoyo: true, repeat: 2,
            ease: 'Linear',
            onComplete: () => {
                plant.container.setAngle(0);

                // Swap sick → healthy graphics
                this.tweens.add({ targets: plant.sickGraphic, alpha: 0, duration: 380 });
                this.tweens.add({
                    targets: plant.container, scale: 1.18,
                    duration: 220, yoyo: true, ease: 'Back.easeOut',
                    onComplete: () => {
                        this.tweens.add({ targets: plant.healthyGraphic, alpha: 1, duration: 480 });
                    }
                });

                // Sparkle burst
                this.createHealEffect(plant.container.x, plant.container.y - 120);

                // Soft persistent glow beneath healthy plant
                const glow = this.add.circle(plant.container.x, plant.container.y - 80, 72, 0x44FF88, 0.18);
                glow.setDepth(4);
                this.tweens.add({
                    targets: glow,
                    alpha: 0.08, scale: 1.3,
                    duration: 1800, yoyo: true, repeat: -1,
                    ease: 'Sine.easeInOut'
                });

                this.playSound('success_sort');

                this.time.delayedCall(550, () => {
                    this.healedCount++;
                    this.updateProgress();
                });
            }
        });
    }

    rejectTreatment(plant) {
        const origX = plant.container.x;
        this.tweens.add({
            targets: plant.container,
            x: origX + 14,
            duration: 55,
            yoyo: true, repeat: 4,
            ease: 'Linear',
            onComplete: () => { plant.container.x = origX; }
        });
        this.createWrongEffect(plant.container.x, plant.container.y - 150);
        this.playSound('error');
    }

    createHealEffect(x, y) {
        const colors = [0x44FF88, 0xFFDD44, 0xFF88CC, 0x44CCFF, 0xFFFFFF, 0x88FF44];

        // Burst particles
        for (let i = 0; i < 16; i++) {
            const r = Phaser.Math.Between(4, 10);
            const p = this.add.circle(x, y, r, colors[i % colors.length], 0.92);
            p.setDepth(22);
            const a = (Math.PI * 2 / 16) * i + Phaser.Math.FloatBetween(-0.3, 0.3);
            const d = Phaser.Math.Between(38, 88);
            this.tweens.add({
                targets: p,
                x: x + Math.cos(a) * d,
                y: y + Math.sin(a) * d - 18,
                alpha: 0, scale: 0.2,
                duration: Phaser.Math.Between(380, 680),
                ease: 'Power2',
                onComplete: () => p.destroy()
            });
        }

        // Star sparkles
        for (let s = 0; s < 6; s++) {
            const sx = x + Phaser.Math.Between(-55, 55);
            const sy = y + Phaser.Math.Between(-70, 15);
            const star = this.add.star(sx, sy, 5, 4, 10, 0xFFFFAA, 1);
            star.setDepth(22).setAlpha(0);
            this.tweens.add({
                targets: star,
                alpha: 1, scale: 1.4,
                duration: 180, ease: 'Back.easeOut',
                onComplete: () => {
                    this.tweens.add({
                        targets: star, alpha: 0, y: sy - 35,
                        duration: 480, ease: 'Power2',
                        onComplete: () => star.destroy()
                    });
                }
            });
        }
    }

    createWrongEffect(x, y) {
        const xMark = this.add.text(x, y, '✗', {
            fontSize: '38px', color: '#FF4444', stroke: '#880000', strokeThickness: 3
        }).setOrigin(0.5).setDepth(22).setAlpha(0);

        this.tweens.add({
            targets: xMark, alpha: 1,
            duration: 140, ease: 'Power2',
            onComplete: () => {
                this.tweens.add({
                    targets: xMark, alpha: 0, y: y - 32,
                    duration: 550, delay: 280,
                    onComplete: () => xMark.destroy()
                });
            }
        });
    }

    // ─── PROGRESS UI ──────────────────────────────────────────────────────────

    createProgressUI() {
        const { width } = this.cameras.main;
        const uiContainer = this.add.container(width / 2, 50);

        // Background panel
        const bg = this.add.graphics();
        bg.fillStyle(0x1a1a1a, 0.85);
        bg.fillRoundedRect(-225, -33, 450, 66, 12);

        // Gold border
        bg.lineStyle(3, 0xFFD700, 0.8);
        bg.strokeRoundedRect(-225, -33, 450, 66, 12);

        // Progress bar track
        this.progressBarBg = this.add.graphics();
        this.progressBarBg.fillStyle(0x333333, 0.8);
        this.progressBarBg.fillRoundedRect(-145, 2, 290, 20, 9);

        // Progress bar fill
        this.progressBarFill = this.add.graphics();
        this.progressBarFill.setDepth(1);

        // Counter text (centered above bar)
        this.progressText = this.add.text(0, -18, 'Healed: 0 / 4', {
            fontSize: '19px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        uiContainer.add([bg, this.progressBarBg, this.progressBarFill, this.progressText]);
        uiContainer.setDepth(20);
    }

    updateProgress() {
        const n = this.healedCount;
        const progress = n / this.totalPlants;

        this.progressBarFill.clear();
        const fw = 290 * progress;
        if (fw > 0) {
            this.progressBarFill.fillStyle(0x22AA22, 1);
            this.progressBarFill.fillRoundedRect(-145, 2, fw, 20, 9);
            this.progressBarFill.fillStyle(0x55FF55, 0.4);
            this.progressBarFill.fillRoundedRect(-145, 2, fw, 8, 9);
        }
        this.progressText.setText(`Healed: ${n} / ${this.totalPlants}`);

        if (n === this.totalPlants) {
            this.time.delayedCall(600, () => this.playCompletionSequence());
        }
    }

    // ─── INSTRUCTION HINT ─────────────────────────────────────────────────────

    createInstructionHint() {
        const { width } = this.cameras.main;
        const hint = this.add.text(
            width / 2, 120,
            'Drag the right tool from the bottom onto the plant that needs it!', {
                fontSize: '20px', fontFamily: 'Arial',
                color: '#FFFFFF', stroke: '#002200', strokeThickness: 3,
                backgroundColor: '#00000066',
                padding: { x: 18, y: 8 }
            }
        ).setOrigin(0.5).setDepth(21).setAlpha(0);

        this.tweens.add({ targets: hint, alpha: 1, duration: 600 });
        this.time.delayedCall(6500, () => {
            this.tweens.add({
                targets: hint, alpha: 0, duration: 800,
                onComplete: () => hint.destroy()
            });
        });
    }

    // ─── COMPLETION SEQUENCE ──────────────────────────────────────────────────

    playCompletionSequence() {
        this.gameOver = true;

        // Lock tools
        this.toolButtons.forEach(t => t.container.disableInteractive());

        // Stage 1: Brighten garden (0ms)
        this.brightenGarden();

        // Stage 2: Plants bounce happily (500ms)
        this.time.delayedCall(500, () => this.celebratePlants());

        // Stage 3: Golden light shafts (1300ms)
        this.time.delayedCall(1300, () => this.showCompletionLightShafts());

        // Stage 4: Sounds (2100ms)
        this.time.delayedCall(2100, () => {
            this.playSound('completion_fanfare');
            this.playSound('minion_woohoo');
        });

        // Stage 5: Minion dialogue (2800ms)
        this.time.delayedCall(2800, () => this.showMinionDialogue());
    }

    brightenGarden() {
        const { width, height } = this.cameras.main;

        // Warm golden wash over background
        const glow = this.add.graphics();
        glow.fillStyle(0xFFEE88, 0);
        glow.fillRect(0, 0, width, height);
        glow.setDepth(0).setAlpha(0);
        this.tweens.add({ targets: glow, alpha: 0.14, duration: 1200, ease: 'Power2' });

        // Extra sparkle bursts on each plant with staggered delays
        this.plants.forEach((plant, i) => {
            this.time.delayedCall(i * 140, () => {
                this.createHealEffect(plant.container.x, plant.container.y - 120);
            });
        });
    }

    celebratePlants() {
        this.plants.forEach((plant, i) => {
            this.tweens.killTweensOf(plant.container);
            plant.container.setAngle(0);
            this.tweens.add({
                targets: plant.container,
                y: plant.container.y - 22,
                duration: 900 + i * 90,
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 130
            });
        });
    }

    showCompletionLightShafts() {
        for (let i = 0; i < 9; i++) {
            const sx = 100 + i * 215;
            const shaft = this.add.graphics();
            shaft.fillStyle(0xFFEE88, 0.11);
            shaft.fillTriangle(sx, 0, sx - 110, 760, sx + 110, 760);
            shaft.setDepth(1).setAlpha(0);
            this.tweens.add({
                targets: shaft, alpha: 1,
                duration: 700, delay: i * 85, ease: 'Power2'
            });
        }
    }

    // ─── DIALOGUE ─────────────────────────────────────────────────────────────

    showMinionDialogue() {
        const { width, height } = this.cameras.main;

        const dialogueContainer = this.add.container(width / 2, height - 230);

        // Box dimensions (centered)
        const bw = width - 70, bh = 180;
        const bx = -bw / 2, by = -5;
        const boxCY = by + bh / 2;

        // Ambient outer glow
        const outerGlow = this.add.rectangle(0, boxCY, bw + 30, bh + 28, 0xFFE135, 0.07);

        // Drop shadows
        const shadow1 = this.add.rectangle(7, boxCY + 5, bw + 10, bh + 8, 0x000000, 0.55);
        const shadow2 = this.add.rectangle(3, boxCY + 2, bw + 5, bh + 4, 0x000000, 0.3);

        // Gradient background layers
        const boxBase = this.add.rectangle(0, boxCY, bw, bh, 0x05050d, 1);
        const mainBox = this.add.rectangle(0, boxCY, bw - 2, bh - 2, 0x0e0e1c, 0.98);
        const gradientMid = this.add.rectangle(0, boxCY - 12, bw - 6, bh * 0.5, 0x161626, 0.65);
        const gradientBottom = this.add.rectangle(0, by + bh - 22, bw - 6, 44, 0x050510, 0.75);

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

        // Left accent bar (speaker color)
        const leftBar = this.add.rectangle(bx + 7, boxCY, 4, bh - 16, 0xFFD700, 1);

        // Corner accent squares
        const cs = 7;
        const cTL = this.add.rectangle(bx + cs / 2, by + cs / 2, cs, cs, 0xFFD700, 1);
        const cTR = this.add.rectangle(bx + bw - cs / 2, by + cs / 2, cs, cs, 0xFFD700, 1);
        const cBL = this.add.rectangle(bx + cs / 2, by + bh - cs / 2, cs, cs, 0xFFD700, 1);
        const cBR = this.add.rectangle(bx + bw - cs / 2, by + bh - cs / 2, cs, cs, 0xFFD700, 1);

        // Speaker badge tab (straddles the top border)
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

        const speakerText = this.add.text(badgeX + badgeW / 2, badgeY + badgeH / 2, 'Minion', {
            fontSize: '21px', fontFamily: 'Arial Black', color: '#1a0a02',
            stroke: '#FFE873', strokeThickness: 1.5
        }).setOrigin(0.5);

        // Dialogue text
        const text = this.add.text(0, boxCY + 10, '', {
            fontSize: '25px', fontFamily: 'Arial',
            color: '#F2F2F2', align: 'center',
            wordWrap: { width: bw - 70 },
            lineSpacing: 11,
            stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5);

        // Continue indicator with pill background
        const ciY = by + bh - 22;
        const ciBg = this.add.graphics();
        ciBg.fillStyle(0x000000, 0.5);
        ciBg.fillRoundedRect(-125, ciY - 15, 250, 32, 6);
        ciBg.setAlpha(0);

        const continueIndicator = this.add.text(0, ciY, '▼  click to continue', {
            fontSize: '20px', fontFamily: 'Arial', fontStyle: 'italic',
            color: '#FFE135', stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5).setAlpha(0);

        dialogueContainer.add([
            outerGlow, shadow1, shadow2,
            boxBase, mainBox, gradientMid, gradientBottom,
            innerHighlight, border,
            leftBar, cTL, cTR, cBL, cBR,
            speakerBgShadow, speakerBg, speakerHighlight, speakerBorder, speakerText,
            text, ciBg, continueIndicator
        ]);
        dialogueContainer.setDepth(27).setAlpha(0);

        this.tweens.add({ targets: dialogueContainer, alpha: 1, duration: 400 });

        const dialogueText = "Bello! Plants are saved! Oh! Minion just received mysterious message: 'If you want to save the world, look at what you cannot see.' To the laboratory! QUICKLY!";
        this.typewriterText(text, dialogueText, continueIndicator, ciBg);
    }

    showTransitionText() {
        const { width, height } = this.cameras.main;

        const transitionText = this.add.text(
            width / 2, height / 2,
            'Following clues to... a laboratory!', {
                fontSize: '48px', fontFamily: 'Arial Black',
                color: '#FFD700', stroke: '#000', strokeThickness: 6
            }
        ).setOrigin(0.5).setAlpha(0).setDepth(30);

        this.tweens.add({
            targets: transitionText,
            alpha: 1, scale: 1.2,
            duration: 500, ease: 'Back.easeOut'
        });

        this.time.delayedCall(1500, () => this.transitionToScene4());
    }

    transitionToScene4() {
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('Scene4');
        });
    }

    // ─── UTILITIES ────────────────────────────────────────────────────────────

    typewriterText(textObject, fullText, continueIndicator, continueIndicatorBg) {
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
                    this.showContinueIndicator(continueIndicator, continueIndicatorBg);
                }
            },
            loop: true
        });

        const skipHandler = () => {
            if (this.isTyping) {
                this.typewriterEvent.remove();
                textObject.setText(fullText);
                this.isTyping = false;
                this.showContinueIndicator(continueIndicator, continueIndicatorBg);
            } else {
                this.showTransitionText();
                this.input.off('pointerdown', skipHandler);
            }
        };

        this.input.on('pointerdown', skipHandler);
    }

    showContinueIndicator(indicator, indicatorBg) {
        // Fade in both elements
        this.tweens.add({ targets: [indicator, indicatorBg], alpha: 1, duration: 300 });

        // Gentle bounce on the text (matching Scene 5)
        this.tweens.add({
            targets: indicator, y: '+=4',
            duration: 550, yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    playSound(key) {
        if (this.cache.audio.exists(key)) {
            this.sound.play(key);
        }
    }
}
