// Scene 3: The Reef Restoration (Drag coral pieces back to the bleached reef)
class Scene3 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene3' });

        // Reef restoration state
        this.placedCount = 0;
        this.totalSlots = 5;
        this.slots = [];
        this.draggableItems = [];
        this.activeItem = null;
        this.dragOffsetX = 0;
        this.dragOffsetY = 0;

        // Visual references
        this.pollutionGroup = [];
        this.coralLeft = null;
        this.coralRight = null;

        // Dialogue state
        this.isTyping = false;
        this.typewriterEvent = null;

        // Slot definitions — positions on the reef
        this.slotDefs = [
            { id: 'branch_orange', x: 82,   y: 755, label: 'Orange Coral' },
            { id: 'anemone',       x: 52,   y: 852, label: 'Sea Anemone'  },
            { id: 'fan_coral',     x: 132,  y: 818, label: 'Fan Coral'    },
            { id: 'branch_purple', x: 1838, y: 755, label: 'Purple Coral' },
            { id: 'tube_sponge',   x: 1743, y: 812, label: 'Tube Sponge'  },
        ];

        // Item starting positions — clustered in center 2/3 of water area
        this.itemDefs = [
            { id: 'branch_orange', startX: 530,  startY: 460, label: 'Orange Coral' },
            { id: 'fan_coral',     startX: 740,  startY: 250, label: 'Fan Coral'    },
            { id: 'anemone',       startX: 960,  startY: 490, label: 'Sea Anemone'  },
            { id: 'tube_sponge',   startX: 1180, startY: 250, label: 'Tube Sponge'  },
            { id: 'branch_purple', startX: 1390, startY: 460, label: 'Purple Coral' },
        ];
    }

    preload() {
        // All visuals drawn with Graphics API - no assets needed
    }

    create() {
        this.cameras.main.fadeIn(500, 0, 0, 0);

        this.createOceanBackground();
        this.createSandyFloor();
        this.createCoralReef();
        this.createSlots();
        this.createPollutionParticles();
        this.createBubbleAmbience();
        this.createDraggableItems();
        this.createMinionDiver();
        this.createProgressUI();
        this.createInstructionHint();
        this.startIdleAnimations();
        this.setupDragInteraction();
    }

    update() {
        if (this.activeItem) {
            const pointer = this.input.activePointer;
            this.activeItem.container.setPosition(
                pointer.x + this.dragOffsetX,
                pointer.y + this.dragOffsetY
            );
            this.highlightNearestSlot();
        }
    }

    // ─── BACKGROUND ──────────────────────────────────────────────────────────

    createOceanBackground() {
        const { width, height } = this.cameras.main;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x003366, 0x003366, 0x001a33, 0x001a33, 1);
        bg.fillRect(0, 0, width, height);
        bg.setDepth(0);

        const midBand = this.add.graphics();
        midBand.fillGradientStyle(0x004080, 0x004080, 0x003366, 0x003366, 0.4, 0.4, 0, 0);
        midBand.fillRect(0, 100, width, 500);
        midBand.setDepth(0);

        const shaftPositions = [180, 420, 640, 960, 1280, 1500, 1740];
        for (let i = 0; i < 6; i++) {
            const shaftX = shaftPositions[i] + Phaser.Math.Between(-30, 30);
            const shaft = this.add.graphics();
            shaft.fillStyle(0x4499CC, 0.08);
            shaft.fillTriangle(shaftX, 0, shaftX - 70, 520, shaftX + 70, 520);
            shaft.setDepth(1);

            this.tweens.add({
                targets: shaft,
                alpha: 0.03,
                duration: Phaser.Math.Between(2000, 4500),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 300
            });
        }

        const vignette = this.add.graphics();
        vignette.fillStyle(0x000022, 0.5);
        vignette.fillRect(0, 0, 150, height);
        vignette.fillRect(width - 150, 0, 150, height);
        vignette.fillRect(0, 0, width, 80);
        vignette.setDepth(0);
    }

    createSandyFloor() {
        const { width, height } = this.cameras.main;

        const floor = this.add.graphics();
        floor.fillGradientStyle(0xC8A96E, 0xC8A96E, 0xA07850, 0xA07850, 1);
        floor.fillRect(0, 890, width, height - 890);

        floor.lineStyle(1.5, 0xB09060, 0.4);
        for (let i = 0; i < 8; i++) {
            const sx = 100 + i * 230;
            floor.beginPath();
            floor.moveTo(sx, 910);
            floor.lineTo(sx + 80, 910);
            floor.strokePath();
        }

        const pebbleColors = [0x888888, 0x777060, 0x998866, 0xAA9977];
        for (let i = 0; i < 18; i++) {
            const px = Phaser.Math.Between(50, width - 50);
            const py = Phaser.Math.Between(910, height - 20);
            const pr = Phaser.Math.Between(4, 9);
            floor.fillStyle(pebbleColors[i % pebbleColors.length], 0.8);
            floor.fillEllipse(px, py, pr * 2, pr);
        }

        floor.setDepth(2);
    }

    // ─── CORAL REEF ──────────────────────────────────────────────────────────

    createCoralReef() {
        const { width } = this.cameras.main;

        this.coralLeft = this.add.graphics();
        this.drawCoralGroup(this.coralLeft, 0, false);
        this.coralLeft.setDepth(3);

        this.coralRight = this.add.graphics();
        this.drawCoralGroup(this.coralRight, width, true);
        this.coralRight.setDepth(3);
    }

    drawCoralGroup(g, baseX, mirrored) {
        const mx = mirrored ? -1 : 1;
        const ox = mirrored ? baseX : 0;

        const rockColor    = 0x808070;
        const branchColor  = 0xC0C0B0;
        const polyColor    = 0xB0B0A0;
        const anemoneColor = 0xA8A89A;
        const grassColor   = 0x707860;

        // Base rocks
        g.fillStyle(rockColor, 1);
        g.fillEllipse(ox + mx * 80,  870, 220, 70);
        g.fillEllipse(ox + mx * 40,  890, 160, 55);
        g.fillEllipse(ox + mx * 160, 880, 140, 50);
        g.fillEllipse(ox + mx * 200, 900, 100, 40);

        // Main coral branch 1
        g.lineStyle(9, branchColor, 1);
        g.beginPath(); g.moveTo(ox + mx * 80, 850); g.lineTo(ox + mx * 80, 700); g.strokePath();
        g.lineStyle(6, branchColor, 0.9);
        g.beginPath(); g.moveTo(ox + mx * 80, 750); g.lineTo(ox + mx * 120, 690); g.strokePath();
        g.beginPath(); g.moveTo(ox + mx * 80, 730); g.lineTo(ox + mx * 40,  670); g.strokePath();
        g.lineStyle(4, branchColor, 0.8);
        g.beginPath(); g.moveTo(ox + mx * 120, 690); g.lineTo(ox + mx * 140, 655); g.strokePath();
        g.beginPath(); g.moveTo(ox + mx * 120, 690); g.lineTo(ox + mx * 105, 650); g.strokePath();
        g.fillStyle(polyColor, 1);
        g.fillCircle(ox + mx * 80,  700, 6);
        g.fillCircle(ox + mx * 140, 655, 5);
        g.fillCircle(ox + mx * 105, 650, 5);
        g.fillCircle(ox + mx * 40,  670, 5);

        // Main coral branch 2
        g.lineStyle(7, branchColor, 1);
        g.beginPath(); g.moveTo(ox + mx * 180, 870); g.lineTo(ox + mx * 175, 760); g.strokePath();
        g.lineStyle(5, branchColor, 0.85);
        g.beginPath(); g.moveTo(ox + mx * 175, 790); g.lineTo(ox + mx * 205, 755); g.strokePath();
        g.beginPath(); g.moveTo(ox + mx * 175, 790); g.lineTo(ox + mx * 148, 752); g.strokePath();
        g.fillStyle(polyColor, 1);
        g.fillCircle(ox + mx * 175, 760, 5);
        g.fillCircle(ox + mx * 205, 755, 5);
        g.fillCircle(ox + mx * 148, 752, 5);

        // Fan coral
        g.lineStyle(4, branchColor, 0.7);
        const fanBaseX = ox + mx * 130;
        for (let f = 0; f < 7; f++) {
            const spreadX = fanBaseX + mx * (f - 3) * 12;
            g.beginPath(); g.moveTo(fanBaseX, 860); g.lineTo(spreadX, 790); g.strokePath();
        }
        g.lineStyle(2, branchColor, 0.5);
        for (let f = 0; f < 6; f++) {
            const lx = fanBaseX + mx * (f - 3) * 12;
            const rx = fanBaseX + mx * (f - 2) * 12;
            g.beginPath(); g.moveTo(lx, 810); g.lineTo(rx, 810); g.strokePath();
            g.beginPath(); g.moveTo(lx, 830); g.lineTo(rx, 830); g.strokePath();
        }

        // Anemone
        g.lineStyle(3, anemoneColor, 0.8);
        const anemoneX = ox + mx * 55;
        for (let a = 0; a < 6; a++) {
            const angle = (a / 6) * Math.PI * 2;
            const tx = anemoneX + Math.cos(angle) * 22;
            const ty = 870 - Math.abs(Math.sin(angle)) * 35;
            g.beginPath(); g.moveTo(anemoneX, 875); g.lineTo(tx, ty); g.strokePath();
            g.fillStyle(anemoneColor, 0.9);
            g.fillCircle(tx, ty, 5);
        }

        // Sea grass
        g.lineStyle(3, grassColor, 0.85);
        for (let gr = 0; gr < 5; gr++) {
            const gx = ox + mx * (20 + gr * 28);
            g.beginPath();
            g.moveTo(gx, 890); g.lineTo(gx + mx * 8, 855); g.lineTo(gx + mx * 3, 825);
            g.strokePath();
        }
    }

    // ─── SLOT SYSTEM ─────────────────────────────────────────────────────────

    createSlots() {
        this.slotDefs.forEach((def, i) => {
            // Ghost silhouette showing the shape of what goes here
            const silhouette = this.add.graphics();
            this.drawSlotSilhouette(silhouette, def.id);
            silhouette.setPosition(def.x, def.y);
            silhouette.setDepth(8);

            // Pulsing ring indicator
            const ring = this.add.graphics();
            ring.lineStyle(2.5, 0x00FFCC, 0.55);
            ring.strokeCircle(0, 0, 58);
            ring.setPosition(def.x, def.y);
            ring.setDepth(8);

            this.tweens.add({
                targets: ring,
                alpha: 0.2,
                scale: 1.1,
                duration: 1100,
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: i * 220
            });

            this.slots.push({
                id: def.id,
                x: def.x,
                y: def.y,
                ring,
                silhouette,
                filled: false
            });
        });
    }

    drawSlotSilhouette(g, id) {
        // All shapes drawn in a single ghost color — pale teal-white
        const c  = 0xAADDCC;
        const ca = 0.38;
        const sa = 0.28;

        switch (id) {
            case 'branch_orange':
                g.lineStyle(8, c, ca);
                g.beginPath(); g.moveTo(0, 48); g.lineTo(0, 8); g.strokePath();
                g.lineStyle(5, c, ca);
                g.beginPath(); g.moveTo(0, 22); g.lineTo(24, 2);  g.strokePath();
                g.beginPath(); g.moveTo(0, 22); g.lineTo(-24, 2); g.strokePath();
                g.lineStyle(3, c, ca * 0.8);
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(34, -16); g.strokePath();
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(14, -18); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-34, -16); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-14, -18); g.strokePath();
                g.fillStyle(c, sa);
                g.fillCircle(0, 8, 5);
                g.fillCircle(34, -16, 4);  g.fillCircle(14, -18, 4);
                g.fillCircle(-34, -16, 4); g.fillCircle(-14, -18, 4);
                break;

            case 'anemone':
                g.fillStyle(c, sa);
                g.fillEllipse(0, 28, 44, 28);
                for (let a = 0; a < 8; a++) {
                    const angle = (a / 8) * Math.PI * 2 - Math.PI / 2;
                    const tx = Math.cos(angle) * 34;
                    const ty = 18 + Math.sin(angle) * 28;
                    g.lineStyle(3, c, ca);
                    g.beginPath(); g.moveTo(0, 22); g.lineTo(tx, ty); g.strokePath();
                    g.fillStyle(c, sa);
                    g.fillCircle(tx, ty, 5);
                }
                break;

            case 'fan_coral':
                g.lineStyle(4, c, ca);
                g.beginPath(); g.moveTo(0, 48); g.lineTo(0, 10); g.strokePath();
                g.lineStyle(3, c, ca);
                for (let f = 0; f < 7; f++) {
                    g.beginPath(); g.moveTo(0, 10); g.lineTo((f - 3) * 11, -28); g.strokePath();
                }
                g.lineStyle(1.5, c, ca * 0.7);
                for (let row = 0; row < 4; row++) {
                    const ry = 5 - row * 10;
                    g.beginPath(); g.moveTo(-30, ry); g.lineTo(30, ry); g.strokePath();
                }
                g.fillStyle(c, sa);
                for (let f = 0; f < 7; f++) { g.fillCircle((f - 3) * 11, -28, 3); }
                break;

            case 'branch_purple':
                g.lineStyle(8, c, ca);
                g.beginPath(); g.moveTo(0, 48); g.lineTo(0, 8); g.strokePath();
                g.lineStyle(5, c, ca);
                g.beginPath(); g.moveTo(0, 22); g.lineTo(24, 2);  g.strokePath();
                g.beginPath(); g.moveTo(0, 22); g.lineTo(-24, 2); g.strokePath();
                g.lineStyle(3, c, ca * 0.8);
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(32, -18); g.strokePath();
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(12, -20); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-32, -18); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-12, -20); g.strokePath();
                g.fillStyle(c, sa);
                g.fillCircle(0, 8, 5);
                g.fillCircle(32, -18, 4);  g.fillCircle(12, -20, 4);
                g.fillCircle(-32, -18, 4); g.fillCircle(-12, -20, 4);
                break;

            case 'tube_sponge':
                g.fillStyle(c, sa);
                g.fillEllipse(-6, 12, 46, 58);
                g.lineStyle(2, c, ca);
                g.strokeEllipse(-6, 12, 46, 58);
                g.fillStyle(c, sa * 0.6);
                g.fillCircle(-4, -14, 7);
                g.fillCircle(10, -20, 6);
                g.fillCircle(-16, -10, 5);
                break;
        }
    }

    highlightNearestSlot() {
        if (!this.activeItem) return;

        this.slots.forEach(slot => {
            if (slot.filled) return;
            if (slot.id !== this.activeItem.id) return;

            const dist = Phaser.Math.Distance.Between(
                this.activeItem.container.x, this.activeItem.container.y,
                slot.x, slot.y
            );

            if (dist < 90) {
                // Snap zone — bright green ring + silhouette brightens
                slot.ring.clear();
                slot.ring.lineStyle(4, 0x00FF88, 1.0);
                slot.ring.strokeCircle(0, 0, 60);
                slot.ring.fillStyle(0x00FF88, 0.18);
                slot.ring.fillCircle(0, 0, 60);
                slot.silhouette.setAlpha(0.7);
            } else {
                slot.ring.clear();
                slot.ring.lineStyle(2.5, 0x00FFCC, 0.55);
                slot.ring.strokeCircle(0, 0, 58);
                slot.silhouette.setAlpha(1.0);
            }
        });
    }

    resetSlotHighlights() {
        this.slots.forEach(slot => {
            if (!slot.filled) {
                slot.ring.clear();
                slot.ring.lineStyle(2.5, 0x00FFCC, 0.55);
                slot.ring.strokeCircle(0, 0, 58);
                slot.silhouette.setAlpha(1.0);
            }
        });
    }

    // ─── POLLUTION ───────────────────────────────────────────────────────────

    createPollutionParticles() {
        const { width } = this.cameras.main;

        const bagPositions = [
            { x: 350, y: 200 }, { x: 750, y: 340 }, { x: 1100, y: 175 },
            { x: 1450, y: 295 }, { x: 900, y: 440 }
        ];
        bagPositions.forEach(pos => {
            const bag = this.createPlasticBag(pos.x, pos.y);
            this.pollutionGroup.push(bag);
            this.tweens.add({
                targets: bag,
                y: pos.y - 18,
                duration: Phaser.Math.Between(2500, 3500),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 1500)
            });
        });

        const bottlePositions = [
            { x: 500, y: 270 }, { x: 1300, y: 215 },
            { x: 1600, y: 400 }, { x: 250, y: 500 }
        ];
        bottlePositions.forEach(pos => {
            const bottle = this.createPlasticBottle(pos.x, pos.y);
            this.pollutionGroup.push(bottle);
            this.tweens.add({
                targets: bottle,
                y: pos.y - 14, angle: 8,
                duration: Phaser.Math.Between(2000, 3000),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 1200)
            });
        });

        for (let d = 0; d < 12; d++) {
            const dx = Phaser.Math.Between(200, width - 200);
            const dy = Phaser.Math.Between(160, 750);
            const debris = this.add.graphics();
            const debrisColors = [0x5A4A3A, 0x6A5A4A, 0x4A3A2A];
            debris.fillStyle(debrisColors[d % 3], 0.7);
            if (d % 3 === 0)      debris.fillRect(-5, -3, 12, 6);
            else if (d % 3 === 1) debris.fillCircle(0, 0, Phaser.Math.Between(4, 7));
            else                  debris.fillEllipse(0, 0, 10, 5);
            debris.setPosition(dx, dy);
            debris.setDepth(5);
            this.pollutionGroup.push(debris);

            this.tweens.add({
                targets: debris,
                y: dy - Phaser.Math.Between(8, 20),
                duration: Phaser.Math.Between(4000, 8000),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: Phaser.Math.Between(0, 3000)
            });
        }
    }

    createPlasticBag(x, y) {
        const bag = this.add.graphics();
        bag.lineStyle(1.5, 0xCCCCCC, 0.6);
        bag.fillStyle(0xEEEEEE, 0.28);
        bag.fillPoints([
            { x: 0, y: -28 }, { x: 22, y: -15 }, { x: 28, y: 5 },
            { x: 20, y: 25 }, { x: 5, y: 32 }, { x: -10, y: 30 },
            { x: -25, y: 18 }, { x: -28, y: -5 }, { x: -18, y: -20 }
        ], true);
        bag.strokePoints([
            { x: 0, y: -28 }, { x: 22, y: -15 }, { x: 28, y: 5 },
            { x: 20, y: 25 }, { x: 5, y: 32 }, { x: -10, y: 30 },
            { x: -25, y: 18 }, { x: -28, y: -5 }, { x: -18, y: -20 }
        ], true);
        bag.lineStyle(1, 0xCCCCCC, 0.5);
        bag.beginPath(); bag.moveTo(-5, -28); bag.lineTo(-8, -38); bag.strokePath();
        bag.beginPath(); bag.moveTo(5, -28);  bag.lineTo(8, -38);  bag.strokePath();
        bag.setPosition(x, y);
        bag.setDepth(5);
        return bag;
    }

    createPlasticBottle(x, y) {
        const bottle = this.add.graphics();
        bottle.fillStyle(0x87CEEB, 0.55);
        bottle.fillRoundedRect(-10, -2, 20, 42, 4);
        bottle.fillStyle(0x87CEEB, 0.6);
        bottle.fillRect(-5, -16, 10, 16);
        bottle.fillStyle(0x4488CC, 0.8);
        bottle.fillRect(-6, -22, 12, 7);
        bottle.fillStyle(0xFFFFFF, 0.2);
        bottle.fillRect(-8, 8, 16, 18);
        bottle.fillStyle(0xFFFFFF, 0.35);
        bottle.fillRect(-7, 0, 4, 36);
        bottle.setPosition(x, y);
        bottle.setDepth(5);
        return bottle;
    }

    // ─── BUBBLES ─────────────────────────────────────────────────────────────

    createBubbleAmbience() {
        const { width } = this.cameras.main;

        for (let i = 0; i < 20; i++) {
            const startX = Phaser.Math.Between(100, width - 100);
            const startY = Phaser.Math.Between(700, 1050);
            const radius = Phaser.Math.Between(3, 10);

            const bubble = this.add.graphics();
            bubble.lineStyle(1.5, 0xAADDFF, 0.6);
            bubble.strokeCircle(0, 0, radius);
            bubble.fillStyle(0xCCEEFF, 0.12);
            bubble.fillCircle(0, 0, radius);
            bubble.fillStyle(0xFFFFFF, 0.5);
            bubble.fillCircle(-radius * 0.3, -radius * 0.3, radius * 0.28);
            bubble.setPosition(startX, startY);
            bubble.setDepth(4);

            const capturedY = startY;
            this.tweens.add({
                targets: bubble,
                y: -25,
                duration: Phaser.Math.Between(5000, 12000),
                delay: Phaser.Math.Between(0, 8000),
                ease: 'Linear',
                repeat: -1,
                onRepeat: () => {
                    bubble.x = Phaser.Math.Between(100, width - 100);
                    bubble.y = capturedY;
                }
            });

            this.tweens.add({
                targets: bubble,
                x: startX + Phaser.Math.Between(-18, 18),
                duration: Phaser.Math.Between(800, 1800),
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }

    // ─── DRAGGABLE ITEMS ─────────────────────────────────────────────────────

    createDraggableItems() {
        this.itemDefs.forEach(def => {
            const container = this.add.container(def.startX, def.startY);
            container.setDepth(12);

            // Grab-area glow circle
            const bg = this.add.graphics();
            bg.fillStyle(0xFFFFFF, 0.07);
            bg.fillCircle(0, 0, 58);
            bg.lineStyle(1.5, 0xFFFFFF, 0.25);
            bg.strokeCircle(0, 0, 58);

            const graphic = this.add.graphics();
            this.drawItemGraphic(graphic, def.id);

            const label = this.add.text(0, 72, def.label, {
                fontSize: '16px', fontFamily: 'Arial Black',
                color: '#FFFFFF', stroke: '#001133', strokeThickness: 3
            }).setOrigin(0.5);

            container.add([bg, graphic, label]);
            container.setInteractive(
                new Phaser.Geom.Circle(0, 0, 60),
                Phaser.Geom.Circle.Contains
            );
            container.input.cursor = 'grab';

            this.draggableItems.push({
                id: def.id,
                container,
                startX: def.startX,
                startY: def.startY,
                placed: false,
                idleTweens: []
            });
        });
    }

    drawItemGraphic(g, id) {
        switch (id) {
            case 'branch_orange':
                // Stem
                g.lineStyle(8, 0xFF6B35, 1);
                g.beginPath(); g.moveTo(0, 48); g.lineTo(0, 8); g.strokePath();
                // Main branches
                g.lineStyle(5, 0xFF6B35, 0.95);
                g.beginPath(); g.moveTo(0, 22); g.lineTo(24, 2);  g.strokePath();
                g.beginPath(); g.moveTo(0, 22); g.lineTo(-24, 2); g.strokePath();
                // Sub-branches
                g.lineStyle(3, 0xFF8855, 0.88);
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(34, -16); g.strokePath();
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(14, -18); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-34, -16); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-14, -18); g.strokePath();
                // Pink polyp tips
                g.fillStyle(0xFF1493, 1);
                g.fillCircle(0, 8, 5);
                g.fillCircle(34, -16, 4);  g.fillCircle(14, -18, 4);
                g.fillCircle(-34, -16, 4); g.fillCircle(-14, -18, 4);
                break;

            case 'anemone':
                // Base blob
                g.fillStyle(0xFF7F00, 1);
                g.fillEllipse(0, 28, 44, 28);
                g.fillStyle(0xCC5500, 0.55);
                g.fillEllipse(-10, 28, 24, 24);
                g.fillStyle(0xFFAA44, 0.35);
                g.fillEllipse(8, 24, 18, 16);
                // 8 tentacles
                for (let a = 0; a < 8; a++) {
                    const angle = (a / 8) * Math.PI * 2 - Math.PI / 2;
                    const tx = Math.cos(angle) * 34;
                    const ty = 18 + Math.sin(angle) * 28;
                    g.lineStyle(3, 0xFF7F00, 0.88);
                    g.beginPath(); g.moveTo(0, 22); g.lineTo(tx, ty); g.strokePath();
                    g.fillStyle(0xFF9922, 1);
                    g.fillCircle(tx, ty, 5);
                }
                break;

            case 'fan_coral':
                // Stalk
                g.lineStyle(4, 0x009999, 1);
                g.beginPath(); g.moveTo(0, 48); g.lineTo(0, 10); g.strokePath();
                // Fan ribs
                g.lineStyle(3, 0x00CED1, 0.92);
                for (let f = 0; f < 7; f++) {
                    const sx = (f - 3) * 11;
                    g.beginPath(); g.moveTo(0, 10); g.lineTo(sx, -28); g.strokePath();
                }
                // Horizontal connectors
                g.lineStyle(1.5, 0x00BBBB, 0.6);
                for (let row = 0; row < 4; row++) {
                    const ry = 5 - row * 10;
                    g.beginPath(); g.moveTo(-30, ry); g.lineTo(30, ry); g.strokePath();
                }
                // Teal dots at tips
                g.fillStyle(0x00EEEE, 0.9);
                for (let f = 0; f < 7; f++) {
                    g.fillCircle((f - 3) * 11, -28, 3);
                }
                break;

            case 'branch_purple':
                // Stem
                g.lineStyle(8, 0x9B59B6, 1);
                g.beginPath(); g.moveTo(0, 48); g.lineTo(0, 8); g.strokePath();
                // Main branches
                g.lineStyle(5, 0x9B59B6, 0.95);
                g.beginPath(); g.moveTo(0, 22); g.lineTo(24, 2);  g.strokePath();
                g.beginPath(); g.moveTo(0, 22); g.lineTo(-24, 2); g.strokePath();
                // Sub-branches
                g.lineStyle(3, 0xBB77DD, 0.88);
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(32, -18); g.strokePath();
                g.beginPath(); g.moveTo(24, 2);  g.lineTo(12, -20); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-32, -18); g.strokePath();
                g.beginPath(); g.moveTo(-24, 2); g.lineTo(-12, -20); g.strokePath();
                // Lavender polyp tips
                g.fillStyle(0xCC44FF, 1);
                g.fillCircle(0, 8, 5);
                g.fillCircle(32, -18, 4);  g.fillCircle(12, -20, 4);
                g.fillCircle(-32, -18, 4); g.fillCircle(-12, -20, 4);
                break;

            case 'tube_sponge':
                // Main sponge body
                g.fillStyle(0xFFAA00, 0.92);
                g.fillEllipse(-6, 12, 46, 58);
                // Shadow/depth
                g.fillStyle(0xCC7700, 0.6);
                g.fillEllipse(-18, 10, 26, 50);
                // Highlight
                g.fillStyle(0xFFCC55, 0.38);
                g.fillEllipse(6, 8, 22, 42);
                // Tube openings at top
                g.fillStyle(0x663300, 0.85);
                g.fillCircle(-4, -14, 7);
                g.fillCircle(10, -20, 6);
                g.fillCircle(-16, -10, 5);
                // Inner tube darkness
                g.fillStyle(0x331100, 0.7);
                g.fillCircle(-4, -14, 4);
                g.fillCircle(10, -20, 3.5);
                g.fillCircle(-16, -10, 3);
                break;
        }
    }

    // ─── IDLE ANIMATIONS ─────────────────────────────────────────────────────

    startIdleAnimations() {
        this.draggableItems.forEach(item => {
            this.startItemIdleAnimation(item);
        });
    }

    startItemIdleAnimation(item) {
        if (item.placed) return;

        const t1 = this.tweens.add({
            targets: item.container,
            y: item.container.y - Phaser.Math.Between(12, 22),
            duration: Phaser.Math.Between(1600, 2600),
            yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut',
            delay: Phaser.Math.Between(0, 1500)
        });

        const t2 = this.tweens.add({
            targets: item.container,
            x: item.container.x + Phaser.Math.Between(-8, 8),
            duration: Phaser.Math.Between(2200, 3800),
            yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut',
            delay: Phaser.Math.Between(0, 2000)
        });

        item.idleTweens = [t1, t2];
    }

    // ─── PROGRESS UI ─────────────────────────────────────────────────────────

    createProgressUI() {
        const { width } = this.cameras.main;
        const container = this.add.container(width / 2, 50);

        const bg = this.add.graphics();
        bg.fillStyle(0x1a1a1a, 0.85);
        bg.fillRoundedRect(-185, -25, 370, 50, 10);
        bg.lineStyle(2, 0xFFD700, 0.6);
        bg.strokeRoundedRect(-185, -25, 370, 50, 10);

        this.progressBarBg = this.add.graphics();
        this.progressBarBg.fillStyle(0x333333, 1);
        this.progressBarBg.fillRoundedRect(-165, -10, 200, 20, 5);

        this.progressBarFill = this.add.graphics();
        this.progressBarFill.setDepth(1);

        this.progressText = this.add.text(92, 0, 'Restored: 0/5', {
            fontSize: '18px', fontFamily: 'Arial Black',
            color: '#FFD700', stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5);

        container.add([bg, this.progressBarBg, this.progressBarFill, this.progressText]);
        container.setDepth(20);
    }

    updateProgress() {
        const n = this.placedCount;
        const progress = n / this.totalSlots;

        this.progressBarFill.clear();
        const fillWidth = 200 * progress;
        if (fillWidth > 0) {
            this.progressBarFill.fillStyle(0x22AA22, 1);
            this.progressBarFill.fillRoundedRect(-165, -10, fillWidth, 20, 5);
            this.progressBarFill.fillStyle(0x44FF44, 0.4);
            this.progressBarFill.fillRoundedRect(-165, -10, fillWidth, 8, 5);
        }
        this.progressText.setText(`Restored: ${n}/${this.totalSlots}`);

        if (n === this.totalSlots) {
            this.time.delayedCall(600, () => {
                this.playCompletionSequence();
            });
        }
    }

    // ─── INSTRUCTION HINT ────────────────────────────────────────────────────

    createInstructionHint() {
        const { width } = this.cameras.main;
        const hint = this.add.text(
            width / 2, 118,
            'Drag the coral pieces to their glowing spots on the reef!', {
                fontSize: '21px', fontFamily: 'Arial',
                color: '#FFFFFF', stroke: '#001133', strokeThickness: 3,
                backgroundColor: '#00000066',
                padding: { x: 18, y: 8 }
            }
        ).setOrigin(0.5).setDepth(21).setAlpha(0);

        this.tweens.add({ targets: hint, alpha: 1, duration: 600 });
        this.time.delayedCall(5000, () => {
            this.tweens.add({
                targets: hint, alpha: 0, duration: 800,
                onComplete: () => hint.destroy()
            });
        });
    }

    // ─── MINION DIVER ─────────────────────────────────────────────────────────

    createMinionDiver() {
        const minionContainer = this.add.container(960, 870);
        minionContainer.setScale(0.72);

        const shadow       = this.add.ellipse(0, 72, 80, 28, 0x000000, 0.25);
        const bodyBack     = this.add.ellipse(0, 0, 84, 104, 0xD4B81E, 1);
        const bodyMain     = this.add.ellipse(0, 0, 80, 100, 0xFFE135, 1);
        const bodyShadow   = this.add.ellipse(-20, 0, 35, 95, 0xD4A01E, 0.7);
        const bodyHighlight= this.add.ellipse(20, 0, 25, 90, 0xFFFF88, 0.4);

        const armLeft  = this.add.ellipse(-50, 20, 20, 45, 0xFFE135, 1);
        const armRight = this.add.ellipse(50, 20, 20, 45, 0xFFE135, 1);
        const handLeft = this.add.ellipse(-50, 45, 22, 18, 0xFFE135, 1);
        const handRight= this.add.ellipse(50, 45, 22, 18, 0xFFE135, 1);

        const overallsMain   = this.add.rectangle(0, 35, 68, 38, 0x2563EB, 1);
        const overallsShadow = this.add.rectangle(-18, 35, 25, 38, 0x1E40AF, 0.6);
        const strapLeft  = this.add.rectangle(-15, 0, 12, 50, 0x1E3A8A, 1);
        const strapRight = this.add.rectangle(15, 0, 12, 50, 0x1E3A8A, 1);

        const flipperLeft  = this.add.ellipse(-28, 68, 65, 16, 0x2A2A2A, 1);
        const flipperRight = this.add.ellipse(28, 68, 65, 16, 0x2A2A2A, 1);

        const helmetOuter = this.add.circle(0, -15, 48, 0x3A3A3A, 1);
        const helmetInner = this.add.circle(0, -15, 44, 0x222222, 1);
        const visor       = this.add.circle(0, -15, 36, 0x87CEEB, 0.38);

        const visorRim = this.add.graphics();
        visorRim.lineStyle(4, 0x555555, 1);
        visorRim.strokeCircle(0, -15, 36);

        const visorHighlight = this.add.graphics();
        visorHighlight.lineStyle(3, 0xFFFFFF, 0.5);
        visorHighlight.beginPath();
        visorHighlight.arc(0, -15, 28, -2.4, -0.7, false);
        visorHighlight.strokePath();

        const hose = this.add.graphics();
        hose.lineStyle(7, 0x555555, 1);
        hose.beginPath();
        hose.moveTo(-48, -15); hose.lineTo(-68, -5);
        hose.lineTo(-82, 8);   hose.lineTo(-96, 5);
        hose.strokePath();

        const eye          = this.add.circle(0, -18, 10, 0x78350F, 1);
        const pupil        = this.add.circle(2, -18, 5, 0x000000, 1);
        const eyeHighlight = this.add.circle(3, -20, 2, 0xFFFFFF, 1);

        minionContainer.add([
            shadow, bodyBack, bodyMain, bodyShadow, bodyHighlight,
            armLeft, handLeft, armRight, handRight,
            overallsMain, overallsShadow, strapLeft, strapRight,
            flipperLeft, flipperRight,
            helmetOuter, helmetInner, visor, visorRim, visorHighlight,
            hose, eye, pupil, eyeHighlight
        ]);
        minionContainer.setDepth(22);

        this.tweens.add({
            targets: minionContainer,
            y: 858, duration: 2200,
            yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    // ─── DRAG INTERACTION ────────────────────────────────────────────────────

    setupDragInteraction() {
        this.draggableItems.forEach(item => {
            item.container.on('pointerover', () => {
                if (!item.placed) {
                    this.tweens.add({ targets: item.container, scale: 1.12, duration: 150, ease: 'Power2' });
                }
            });

            item.container.on('pointerout', () => {
                if (!item.placed && item !== this.activeItem) {
                    this.tweens.add({ targets: item.container, scale: 1.0, duration: 200, ease: 'Back.easeOut' });
                }
            });

            item.container.on('pointerdown', (pointer) => {
                if (!item.placed) {
                    this.startDrag(item, pointer);
                }
            });
        });

        this.input.on('pointerup', (pointer) => {
            if (this.activeItem) {
                this.stopDrag(pointer);
            }
        });
    }

    startDrag(item, pointer) {
        // Pause idle tweens
        item.idleTweens.forEach(t => t.stop());
        item.idleTweens = [];

        this.activeItem = item;
        this.dragOffsetX = item.container.x - pointer.x;
        this.dragOffsetY = item.container.y - pointer.y;

        item.container.setDepth(25);
        item.container.input.cursor = 'grabbing';

        this.tweens.killTweensOf(item.container);
        this.tweens.add({ targets: item.container, scale: 1.15, duration: 120, ease: 'Power2' });
    }

    stopDrag(pointer) {
        const item = this.activeItem;
        this.activeItem = null;
        this.resetSlotHighlights();

        // Check if dropped near the matching slot
        const matchingSlot = this.slots.find(s => s.id === item.id && !s.filled);
        if (matchingSlot) {
            const dist = Phaser.Math.Distance.Between(
                item.container.x, item.container.y,
                matchingSlot.x, matchingSlot.y
            );
            if (dist < 90) {
                this.placeItem(item, matchingSlot);
                return;
            }
        }

        // Wrong position — float back
        this.returnToStart(item);
    }

    placeItem(item, slot) {
        slot.filled = true;
        item.placed = true;
        item.container.disableInteractive();
        item.container.input.cursor = 'default';

        // Snap to slot with a satisfying pop
        this.tweens.killTweensOf(item.container);
        this.tweens.add({
            targets: item.container,
            x: slot.x,
            y: slot.y,
            scale: 1.25,
            duration: 320,
            ease: 'Back.easeOut',
            onComplete: () => {
                // Success flash
                const flash = this.add.circle(slot.x, slot.y, 72, 0x00FF88, 0.55);
                flash.setDepth(16);
                this.tweens.add({
                    targets: flash,
                    alpha: 0, scale: 1.6,
                    duration: 520,
                    ease: 'Power2',
                    onComplete: () => flash.destroy()
                });

                // Bubble burst
                this.createBubbleBurst(slot.x, slot.y);

                // Fade out the slot ring and silhouette
                this.tweens.add({ targets: [slot.ring, slot.silhouette], alpha: 0, duration: 300 });

                // Subtle persistent glow behind placed item
                const glow = this.add.circle(slot.x, slot.y, 62, 0x00FF88, 0.14);
                glow.setDepth(10);
                this.tweens.add({
                    targets: glow,
                    alpha: 0.07, scale: 1.25,
                    duration: 1600,
                    yoyo: true, repeat: -1,
                    ease: 'Sine.easeInOut'
                });

                this.playSound('success_sort');
                this.placedCount++;
                this.updateProgress();
            }
        });
    }

    returnToStart(item) {
        item.container.setDepth(12);
        item.container.input.cursor = 'grab';

        this.tweens.killTweensOf(item.container);
        this.tweens.add({
            targets: item.container,
            x: item.startX,
            y: item.startY,
            scale: 1.0,
            duration: 550,
            ease: 'Back.easeOut',
            onComplete: () => {
                this.startItemIdleAnimation(item);
            }
        });
    }

    // ─── COMPLETION SEQUENCE ─────────────────────────────────────────────────

    playCompletionSequence() {
        // Disable any remaining drag
        this.draggableItems.forEach(item => {
            if (!item.placed) item.container.disableInteractive();
        });

        // Stage 1: Fade pollution (0ms)
        this.fadePollution();

        // Stage 2: Celebrate placed items + brighten coral (500ms)
        this.time.delayedCall(500, () => {
            this.celebratePlacedItems();
            this.brightenCoral();
        });

        // Stage 3: Completion light shafts (1300ms)
        this.time.delayedCall(1300, () => this.showCompletionLightShafts());

        // Stage 4: Sounds (2100ms)
        this.time.delayedCall(2100, () => {
            this.playSound('completion_fanfare');
            this.playSound('minion_woohoo');
        });

        // Stage 5: Dialogue (2700ms)
        this.time.delayedCall(2700, () => this.showMinionDialogue());
    }

    celebratePlacedItems() {
        this.draggableItems.filter(i => i.placed).forEach((item, idx) => {
            this.tweens.killTweensOf(item.container);
            this.tweens.add({
                targets: item.container,
                y: item.container.y - 22,
                duration: 1200 + idx * 120,
                yoyo: true, repeat: -1,
                ease: 'Sine.easeInOut',
                delay: idx * 160
            });
        });
    }

    fadePollution() {
        this.tweens.add({
            targets: this.pollutionGroup,
            alpha: 0, duration: 900, ease: 'Power2'
        });
    }

    brightenCoral() {
        const { width } = this.cameras.main;

        this.tweens.add({ targets: [this.coralLeft, this.coralRight], alpha: 0, duration: 500 });

        const vCoralLeft = this.add.graphics();
        vCoralLeft.setDepth(3).setAlpha(0);
        this.drawVibrantCoralGroup(vCoralLeft, 0, false);
        this.tweens.add({ targets: vCoralLeft, alpha: 1, duration: 700, delay: 200 });

        const vCoralRight = this.add.graphics();
        vCoralRight.setDepth(3).setAlpha(0);
        this.drawVibrantCoralGroup(vCoralRight, width, true);
        this.tweens.add({ targets: vCoralRight, alpha: 1, duration: 700, delay: 200 });
    }

    drawVibrantCoralGroup(g, baseX, mirrored) {
        const mx = mirrored ? -1 : 1;
        const ox = mirrored ? baseX : 0;

        // Base rocks (warm tan)
        g.fillStyle(0x8B7355, 1);
        g.fillEllipse(ox + mx * 80,  870, 220, 70);
        g.fillEllipse(ox + mx * 40,  890, 160, 55);
        g.fillEllipse(ox + mx * 160, 880, 140, 50);

        // Branch 1 (orange-red)
        g.lineStyle(9, 0xFF6B35, 1);
        g.beginPath(); g.moveTo(ox + mx * 80, 850); g.lineTo(ox + mx * 80, 700); g.strokePath();
        g.lineStyle(6, 0xFF6B35, 0.9);
        g.beginPath(); g.moveTo(ox + mx * 80, 750); g.lineTo(ox + mx * 120, 690); g.strokePath();
        g.beginPath(); g.moveTo(ox + mx * 80, 730); g.lineTo(ox + mx * 40,  670); g.strokePath();
        g.lineStyle(4, 0xFF8855, 0.85);
        g.beginPath(); g.moveTo(ox + mx * 120, 690); g.lineTo(ox + mx * 140, 655); g.strokePath();
        g.beginPath(); g.moveTo(ox + mx * 120, 690); g.lineTo(ox + mx * 105, 650); g.strokePath();
        g.fillStyle(0xFF1493, 1);
        g.fillCircle(ox + mx * 80,  700, 7);
        g.fillCircle(ox + mx * 140, 655, 6);
        g.fillCircle(ox + mx * 105, 650, 6);
        g.fillCircle(ox + mx * 40,  670, 6);

        // Branch 2 (purple)
        g.lineStyle(7, 0x9B59B6, 1);
        g.beginPath(); g.moveTo(ox + mx * 180, 870); g.lineTo(ox + mx * 175, 760); g.strokePath();
        g.lineStyle(5, 0x9B59B6, 0.85);
        g.beginPath(); g.moveTo(ox + mx * 175, 790); g.lineTo(ox + mx * 205, 755); g.strokePath();
        g.beginPath(); g.moveTo(ox + mx * 175, 790); g.lineTo(ox + mx * 148, 752); g.strokePath();
        g.fillStyle(0xCC44FF, 1);
        g.fillCircle(ox + mx * 175, 760, 6);
        g.fillCircle(ox + mx * 205, 755, 6);
        g.fillCircle(ox + mx * 148, 752, 6);

        // Fan coral (teal)
        g.lineStyle(4, 0x00CED1, 0.85);
        const fanBaseX = ox + mx * 130;
        for (let f = 0; f < 7; f++) {
            const spreadX = fanBaseX + mx * (f - 3) * 12;
            g.beginPath(); g.moveTo(fanBaseX, 860); g.lineTo(spreadX, 790); g.strokePath();
        }
        g.lineStyle(2, 0x00BBBB, 0.55);
        for (let f = 0; f < 6; f++) {
            const lx = fanBaseX + mx * (f - 3) * 12;
            const rx = fanBaseX + mx * (f - 2) * 12;
            g.beginPath(); g.moveTo(lx, 810); g.lineTo(rx, 810); g.strokePath();
        }

        // Anemone (orange)
        g.lineStyle(3, 0xFF7F00, 0.9);
        const anemoneX = ox + mx * 55;
        for (let a = 0; a < 6; a++) {
            const angle = (a / 6) * Math.PI * 2;
            const tx = anemoneX + Math.cos(angle) * 22;
            const ty = 870 - Math.abs(Math.sin(angle)) * 35;
            g.beginPath(); g.moveTo(anemoneX, 875); g.lineTo(tx, ty); g.strokePath();
            g.fillStyle(0xFF9922, 1);
            g.fillCircle(tx, ty, 6);
        }

        // Sea grass (lime green)
        g.lineStyle(3, 0x32CD32, 0.9);
        for (let gr = 0; gr < 5; gr++) {
            const gx = ox + mx * (20 + gr * 28);
            g.beginPath();
            g.moveTo(gx, 890); g.lineTo(gx + mx * 8, 855); g.lineTo(gx + mx * 3, 825);
            g.strokePath();
        }
    }

    showCompletionLightShafts() {
        for (let i = 0; i < 8; i++) {
            const shaftX = 160 + i * 210;
            const shaft = this.add.graphics();
            shaft.fillStyle(0x7EC8E3, 0.14);
            shaft.fillTriangle(shaftX, 0, shaftX - 90, 600, shaftX + 90, 600);
            shaft.setDepth(1).setAlpha(0);

            this.tweens.add({
                targets: shaft, alpha: 1,
                duration: 600, delay: i * 80, ease: 'Power2'
            });
        }
    }

    // ─── DIALOGUE ─────────────────────────────────────────────────────────────

    showMinionDialogue() {
        const { width, height } = this.cameras.main;

        const dialogueContainer = this.add.container(width / 2, height - 160);

        const shadow1        = this.add.rectangle(0, 0, 1400, 150, 0x000000, 0.3);
        const shadow2        = this.add.rectangle(0, -2, 1400, 150, 0x000000, 0.2);
        const mainBox        = this.add.rectangle(0, -4, 1400, 150, 0x1a1a1a, 0.95);
        const innerHighlight = this.add.rectangle(0, -6, 1380, 130, 0x2a2a2a, 0.5);

        const border = this.add.graphics();
        border.lineStyle(3, 0xFFD700, 1);
        border.strokeRect(-700, -79, 1400, 150);
        border.strokeRect(-695, -74, 1390, 140);
        border.strokeRect(-690, -69, 1380, 130);

        const speakerBg = this.add.graphics();
        speakerBg.fillStyle(0xFFD700, 1);
        speakerBg.fillRoundedRect(-682, -78, 190, 44, 10);

        const speakerText = this.add.text(-588, -56, 'Minion', {
            fontSize: '20px', fontFamily: 'Arial Black', color: '#2a1a0a'
        }).setOrigin(0.5);

        const text = this.add.text(0, -10, '', {
            fontSize: '24px', fontFamily: 'Arial',
            color: '#FFFFFF', align: 'center',
            wordWrap: { width: 1300 }
        }).setOrigin(0.5);

        const continueIndicator = this.add.text(0, 52, '▼ Click to continue', {
            fontSize: '18px', fontFamily: 'Arial', color: '#FFD700'
        }).setOrigin(0.5).setAlpha(0);

        dialogueContainer.add([
            shadow1, shadow2, mainBox, innerHighlight, border,
            speakerBg, speakerText, text, continueIndicator
        ]);
        dialogueContainer.setDepth(27).setAlpha(0);

        this.tweens.add({ targets: dialogueContainer, alpha: 1, duration: 500 });

        const dialogueText = "Bello! Reef is beautiful again! Minion put all the pieces back... but how Minion know where everything goes?";
        this.typewriterText(text, dialogueText, continueIndicator);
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

    typewriterText(textObject, fullText, continueIndicator) {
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
                    this.showContinueIndicator(continueIndicator);
                }
            },
            loop: true
        });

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
        this.tweens.add({ targets: indicator, alpha: 1, duration: 300, ease: 'Power2' });
        this.tweens.add({
            targets: indicator, alpha: 0.4,
            duration: 800, yoyo: true, repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    playSound(key) {
        if (this.cache.audio.exists(key)) {
            this.sound.play(key);
        }
    }

    createBubbleBurst(x, y) {
        const colors = [0x00FFCC, 0x87CEEB, 0xFFFFFF, 0x00CED1];
        for (let i = 0; i < 10; i++) {
            const r = Phaser.Math.Between(5, 10);
            const bubble = this.add.circle(x, y, r, colors[i % colors.length], 0.9);
            bubble.setDepth(28);

            const angle = (Math.PI * 2 / 10) * i;
            const dist  = Phaser.Math.Between(40, 70);

            this.tweens.add({
                targets: bubble,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0, scale: 0.3,
                duration: Phaser.Math.Between(400, 700),
                ease: 'Power2',
                onComplete: () => bubble.destroy()
            });
        }
    }
}
