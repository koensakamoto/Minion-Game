// Scene 5: The Revelation
class Scene5 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene5' });
        this.typewriterEvent = null;
        this.isTyping = false;
    }

    preload() {
        this.load.image('bogophoto3', 'bogophoto3.PNG');
    }

    create() {
        const { width, height } = this.cameras.main;

        this.cameras.main.fadeIn(600, 0, 0, 0);

        this.drawRoom();
        this.drawWallPhoto();
        this.drawOrchid();
        this.drawBookshelf();
        this.drawDesk();
        this.drawMinion();

        // Short opening dialogue, then wait for envelope click
        this.time.delayedCall(700, () => this.startOpeningDialogue());
    }

    // ─── ROOM ────────────────────────────────────────────────────────────────

    drawRoom() {
        const { width, height } = this.cameras.main;
        const g = this.add.graphics();

        // Warm amber walls
        g.fillStyle(0xC8824A, 1);
        g.fillRect(0, 0, width, height);

        // Ceiling band
        g.fillStyle(0x9A5E30, 1);
        g.fillRect(0, 0, width, 70);
        g.fillStyle(0x7A4420, 1);
        g.fillRect(0, 65, width, 8);

        // Wooden floor
        g.fillStyle(0x8B5A2B, 1);
        g.fillRect(0, 650, width, height - 650);
        // Floor highlight
        g.fillStyle(0xA06A35, 0.5);
        g.fillRect(0, 650, width, 18);
        // Floor boards
        g.lineStyle(1, 0x704520, 0.3);
        for (let i = 0; i < 18; i++) {
            const bx = i * 112 - 40;
            g.beginPath(); g.moveTo(bx, 650); g.lineTo(bx + 60, height); g.strokePath();
        }
        g.lineStyle(1, 0x704520, 0.2);
        for (let fy = 680; fy < height; fy += 38) {
            g.beginPath(); g.moveTo(0, fy); g.lineTo(width, fy); g.strokePath();
        }

        // Floor / wall divider trim
        g.fillStyle(0x5A3010, 1);
        g.fillRect(0, 648, width, 8);

        // ── LEFT WINDOW ──────────────────────────────────────────────────────
        const wx = 140, wy = 120, ww = 260, wh = 340;
        // Warm light cast on wall from window
        g.fillStyle(0xFFCC66, 0.12);
        g.fillTriangle(wx, wy, wx + ww, wy, wx + ww * 2.2, 648);
        // Window frame outer
        g.fillStyle(0x5A3010, 1);
        g.fillRect(wx - 14, wy - 14, ww + 28, wh + 28);
        // Sky outside
        g.fillStyle(0xBBDDFF, 1);
        g.fillRect(wx, wy, ww, wh);
        // Sunset gradient suggestion (lower sky)
        g.fillStyle(0xFFCC88, 0.4);
        g.fillRect(wx, wy + wh * 0.55, ww, wh * 0.45);
        // Sun (soft)
        g.fillStyle(0xFFEE44, 0.7);
        g.fillCircle(wx + ww * 0.6, wy + wh * 0.7, 38);
        g.fillStyle(0xFFFFAA, 0.35);
        g.fillCircle(wx + ww * 0.6, wy + wh * 0.7, 58);
        // Window cross divider
        g.fillStyle(0x5A3010, 1);
        g.fillRect(wx - 6, wy + wh / 2 - 4, ww + 12, 9);
        g.fillRect(wx + ww / 2 - 4, wy - 6, 9, wh + 12);
        // Window inner frame
        g.lineStyle(4, 0x7A4420, 1);
        g.strokeRect(wx, wy, ww, wh);
        // Light beam on floor
        g.fillStyle(0xFFCC66, 0.06);
        g.fillTriangle(wx, 648, wx + ww, 648, wx + ww * 1.4, height);

        // ── WALL PICTURE (left of desk) ───────────────────────────────────────
        const picX = 520, picY = 160;
        // Drop shadow
        g.fillStyle(0x000000, 0.15);
        g.fillRect(picX + 4, picY + 4, 140, 110);
        // Wooden frame
        g.fillStyle(0x8B5A2B, 1);
        g.fillRect(picX - 8, picY - 8, 156, 126);
        // Frame border
        g.lineStyle(3, 0x6B3A10, 1);
        g.strokeRect(picX - 8, picY - 8, 156, 126);

        g.setDepth(0);
    }

    drawWallPhoto() {
        const picX = 520 + 70, picY = 160 + 55; // center of the 140x110 frame interior
        const photo = this.add.image(picX, picY, 'bogophoto3');
        photo.setDisplaySize(140, 110);
        photo.setDepth(1);
    }

    drawOrchid() {
        const g = this.add.graphics();
        // Pot sits in the far-left corner, against the wall
        const px = 90, py = 648;

        // ── POT ───────────────────────────────────────────────────────────────
        // Shadow
        g.fillStyle(0x000000, 0.18);
        g.fillEllipse(px, py + 4, 72, 14);
        // Pot body (terracotta)
        g.fillStyle(0xB85C2A, 1);
        g.beginPath();
        g.moveTo(px - 28, py - 48);
        g.lineTo(px + 28, py - 48);
        g.lineTo(px + 34, py);
        g.lineTo(px - 34, py);
        g.closePath(); g.fillPath();
        // Pot highlight
        g.fillStyle(0xD4744A, 0.6);
        g.beginPath();
        g.moveTo(px - 24, py - 46);
        g.lineTo(px - 8, py - 46);
        g.lineTo(px - 4, py - 2);
        g.lineTo(px - 26, py - 2);
        g.closePath(); g.fillPath();
        // Pot rim
        g.fillStyle(0xC96830, 1);
        g.fillRoundedRect(px - 32, py - 56, 64, 14, 5);
        g.fillStyle(0xE07840, 0.5);
        g.fillRoundedRect(px - 30, py - 55, 40, 6, 3);
        // Soil
        g.fillStyle(0x3B2008, 1);
        g.fillEllipse(px, py - 49, 58, 10);

        // ── MAIN STEM ─────────────────────────────────────────────────────────
        // Tall arching cane
        g.lineStyle(5, 0x3A6622, 1);
        g.beginPath();
        g.moveTo(px + 4, py - 52);
        g.lineTo(px + 10, py - 200);
        g.strokePath();

        // Second thinner cane
        g.lineStyle(4, 0x3A6622, 1);
        g.beginPath();
        g.moveTo(px - 6, py - 52);
        g.lineTo(px - 18, py - 180);
        g.strokePath();

        // ── LEAVES ────────────────────────────────────────────────────────────
        // Long strap-like orchid leaves at base
        const leafColor = 0x2E7D32;
        const leaves = [
            { cx: px + 30, cy: py - 80,  rx: 36, ry: 10, angle: -0.5 },
            { cx: px - 30, cy: py - 70,  rx: 38, ry: 10, angle:  0.6 },
            { cx: px + 24, cy: py - 105, rx: 30, ry: 8,  angle: -0.35 },
        ];
        leaves.forEach(({ cx, cy, rx, ry, angle }) => {
            g.fillStyle(leafColor, 0.9);
            // Rotate via manual transform approximation using fillEllipse rotation
            // Phaser graphics doesn't support per-shape rotation, so we draw
            // a rotated quad manually
            const cos = Math.cos(angle), sin = Math.sin(angle);
            const pts = [
                { x: cx + rx * cos - 0,        y: cy + rx * sin + 0 },
                { x: cx + 0,                   y: cy + ry },
                { x: cx - rx * cos,            y: cy - rx * sin },
                { x: cx,                       y: cy - ry },
            ];
            g.fillPoints(pts, true);
            // Midrib
            g.lineStyle(1.5, 0x1B5E20, 0.6);
            g.beginPath();
            g.moveTo(cx - rx * cos, cy - rx * sin);
            g.lineTo(cx + rx * cos, cy + rx * sin);
            g.strokePath();
        });

        // ── ORCHID BLOOMS ─────────────────────────────────────────────────────
        // Helper: draw one orchid flower at (fx, fy)
        const drawBloom = (fx, fy, petalColor, lipColor, scale = 1) => {
            // 3 outer sepals (alternating angles from top)
            const sepalAngles = [-Math.PI / 2, -Math.PI / 2 + (2 * Math.PI / 3), -Math.PI / 2 - (2 * Math.PI / 3)];
            sepalAngles.forEach(a => {
                const ex2 = fx + Math.cos(a) * 22 * scale;
                const ey2 = fy + Math.sin(a) * 22 * scale;
                g.fillStyle(petalColor, 0.9);
                g.fillEllipse(ex2, ey2, 22 * scale, 11 * scale);
            });
            // 2 lateral petals (wider, horizontal)
            [- Math.PI / 6, Math.PI + Math.PI / 6].forEach(a => {
                const ex2 = fx + Math.cos(a) * 18 * scale;
                const ey2 = fy + Math.sin(a) * 18 * scale;
                g.fillStyle(petalColor, 0.85);
                g.fillEllipse(ex2, ey2, 26 * scale, 13 * scale);
            });
            // Lip (labellum) — larger, contrasting, at bottom
            g.fillStyle(lipColor, 1);
            g.fillEllipse(fx, fy + 14 * scale, 22 * scale, 16 * scale);
            // Lip detail stripe
            g.fillStyle(0xFFFFFF, 0.35);
            g.fillEllipse(fx, fy + 13 * scale, 8 * scale, 10 * scale);
            // Column (center)
            g.fillStyle(0xFFF8E1, 1);
            g.fillCircle(fx, fy, 5 * scale);
            g.fillStyle(0xFFD54F, 0.8);
            g.fillCircle(fx, fy, 3 * scale);
        };

        // Blooms along the main cane
        drawBloom(px + 22, py - 230, 0xE91E8C, 0xFF6EC7, 1.0);
        drawBloom(px + 16, py - 285, 0xD81B60, 0xFF80AB, 0.9);
        drawBloom(px + 8,  py - 335, 0xC2185B, 0xF48FB1, 0.8);

        // Blooms on second cane
        drawBloom(px - 26, py - 205, 0xE91E8C, 0xFF6EC7, 0.9);
        drawBloom(px - 32, py - 258, 0xD81B60, 0xFF80AB, 0.85);

        g.setDepth(1);
    }

    drawBookshelf() {
        const { width } = this.cameras.main;
        const g = this.add.graphics();
        const sx = width - 310, sy = 100, sw = 270, sh = 530;

        // Shadow
        g.fillStyle(0x000000, 0.2);
        g.fillRect(sx + 8, sy + 8, sw, sh);
        // Back panel
        g.fillStyle(0x5C3010, 1);
        g.fillRect(sx, sy, sw, sh);
        // Front face
        g.fillStyle(0x7A4420, 1);
        g.fillRect(sx, sy, sw - 12, sh);
        // Shelf boards (5 shelves)
        const shelves = [sy + 90, sy + 192, sy + 294, sy + 396, sy + 498];
        shelves.forEach(ssy => {
            g.fillStyle(0x8B5230, 1);
            g.fillRect(sx - 8, ssy, sw + 8, 14);
            g.fillStyle(0xA06240, 0.5);
            g.fillRect(sx - 6, ssy, sw + 4, 5);
        });

        // Books on each shelf
        const bookColors = [
            [0x2255AA, 0xCC4422, 0x228844, 0x9944AA, 0xCC8822],
            [0x44AA66, 0x885522, 0x3366CC, 0xAA2244, 0x556622],
            [0xCC7722, 0x4466AA, 0x993344, 0x228866, 0xAA6622],
            [0x336688, 0xCC5533, 0x448844, 0x884422, 0x5566AA],
            [0x993388, 0x226644, 0xAA4422, 0x3355AA, 0x668833],
        ];
        shelves.forEach((ssy, si) => {
            let bx = sx + 8;
            bookColors[si].forEach((bc) => {
                const bw = Phaser.Math.Between(22, 34);
                const bh = Phaser.Math.Between(55, 78);
                const by = ssy - bh;
                g.fillStyle(bc, 1);
                g.fillRect(bx, by, bw - 2, bh);
                g.fillStyle(0xFFFFFF, 0.15);
                g.fillRect(bx, by, 3, bh);
                g.fillStyle(0x000000, 0.1);
                g.fillRect(bx + bw - 4, by, 3, bh);
                bx += bw + Phaser.Math.Between(2, 6);
            });
        });

        // Side trim
        g.fillStyle(0x4A2808, 1);
        g.fillRect(sx - 10, sy, 10, sh);
        g.fillRect(sx + sw - 10, sy, 20, sh);

        g.setDepth(1);
    }

    drawDesk() {
        const { width } = this.cameras.main;
        const g = this.add.graphics();
        const dx = 580, dy = 570, dw = 720, dh = 100;

        // Desk drop shadow
        g.fillStyle(0x000000, 0.25);
        g.fillRect(dx + 8, dy + 8, dw, dh);

        // Desk surface
        g.fillStyle(0x7A4420, 1);
        g.fillRoundedRect(dx, dy, dw, dh, 8);
        g.fillStyle(0x9A5A30, 1);
        g.fillRoundedRect(dx, dy, dw, 22, { tl: 8, tr: 8, bl: 0, br: 0 });
        g.fillStyle(0x6A3410, 1);
        g.fillRoundedRect(dx, dy + dh - 10, dw, 10, { tl: 0, tr: 0, bl: 8, br: 8 });

        // Desk legs
        g.fillStyle(0x5A2A08, 1);
        g.fillRect(dx + 30, dy + dh, 28, 80);
        g.fillRect(dx + dw - 58, dy + dh, 28, 80);
        // Leg shadows
        g.fillStyle(0x000000, 0.15);
        g.fillRect(dx + 30, dy + dh, 8, 80);
        g.fillRect(dx + dw - 58, dy + dh, 8, 80);

        // ── DESK LAMP ─────────────────────────────────────────────────────────
        const lx = dx + 90, ly = dy;
        // Lamp base
        g.fillStyle(0x333333, 1);
        g.fillEllipse(lx, ly + 4, 44, 12);
        g.fillStyle(0x555555, 1);
        g.fillRect(lx - 5, ly - 60, 10, 64);
        // Lamp arm joint
        g.fillStyle(0x444444, 1);
        g.fillCircle(lx, ly - 60, 8);
        // Arm
        g.fillStyle(0x444444, 1);
        g.fillRect(lx - 4, ly - 110, 8, 55);
        g.fillCircle(lx, ly - 110, 7);
        // Shade
        g.fillStyle(0xDDAA22, 1);
        g.fillTriangle(lx - 30, ly - 110, lx + 30, ly - 110, lx + 18, ly - 148);
        g.fillStyle(0xFFCC44, 0.85);
        g.fillTriangle(lx - 28, ly - 112, lx + 28, ly - 112, lx + 16, ly - 146);
        // Lamp light cone on desk
        g.fillStyle(0xFFEE88, 0.12);
        g.fillTriangle(lx - 20, ly - 110, lx + 20, ly - 110, lx + 80, dy + 5);
        g.fillStyle(0xFFEE88, 0.07);
        g.fillTriangle(lx - 30, ly - 108, lx + 30, ly - 108, lx + 120, dy + 5);

        // ── ENVELOPE / LETTER ─────────────────────────────────────────────────
        const ex = dx + 270, ey = dy - 10;
        const ew = 280, eh = 160;
        // Store for hit zone
        this.envelopeBounds = { x: ex + ew / 2, y: ey + eh / 2, w: ew, h: eh };
        // Envelope shadow
        g.fillStyle(0x000000, 0.2);
        g.fillRoundedRect(ex + 5, ey + 5, ew, eh, 6);
        // Envelope body
        g.fillStyle(0xFFFDE8, 1);
        g.fillRoundedRect(ex, ey, ew, eh, 6);
        // Envelope flap (open)
        g.fillStyle(0xF5E8CC, 1);
        g.fillTriangle(ex, ey, ex + ew, ey, ex + ew / 2, ey + eh * 0.45);
        g.lineStyle(1.5, 0xCCBB88, 0.8);
        g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + ew / 2, ey + eh * 0.45); g.lineTo(ex + ew, ey); g.strokePath();
        g.lineStyle(1, 0xCCBB88, 0.5);
        g.beginPath(); g.moveTo(ex, ey + eh); g.lineTo(ex + ew / 2, ey + eh * 0.5); g.lineTo(ex + ew, ey + eh); g.strokePath();
        // Border
        g.lineStyle(1.5, 0xCCBB88, 0.7);
        g.strokeRoundedRect(ex, ey, ew, eh, 6);
        // Wax seal
        g.fillStyle(0xCC3333, 1);
        g.fillCircle(ex + ew / 2, ey + eh * 0.44, 16);
        g.fillStyle(0xEE5555, 0.7);
        g.fillCircle(ex + ew / 2 - 3, ey + eh * 0.44 - 3, 7);
        g.lineStyle(1, 0xAA1111, 1);
        g.strokeCircle(ex + ew / 2, ey + eh * 0.44, 16);

        // "To: My Minion 💛" text on letter
        this.add.text(ex + ew / 2, ey + eh * 0.72, 'To: My Minion', {
            fontSize: '18px', fontFamily: 'Arial',
            color: '#555522', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(3);

        // ── SMALL FLOWER VASE ─────────────────────────────────────────────────
        const vx = dx + 600, vy = dy;
        g.fillStyle(0x3A7ABB, 1);
        g.fillRoundedRect(vx - 16, vy - 50, 32, 52, { bl: 10, br: 10, tl: 5, tr: 5 });
        g.fillStyle(0x5599DD, 0.6);
        g.fillRoundedRect(vx - 14, vy - 48, 16, 20, 3);
        g.fillStyle(0x2A5A8A, 1);
        g.fillRoundedRect(vx - 20, vy - 8, 40, 8, 3);  // vase rim
        // Stems
        [[vx - 8, -80, 0xCC2244], [vx, -95, 0xFF6688], [vx + 9, -78, 0xFF44AA], [vx - 4, -88, 0xFFAA44]].forEach(([sx, sy, col]) => {
            g.lineStyle(2, 0x336622, 1);
            g.beginPath(); g.moveTo(sx, vy - 5); g.lineTo(sx + sy * 0.08, vy + sy); g.strokePath();
            g.fillStyle(col, 1);
            g.fillCircle(sx + sy * 0.08, vy + sy, 10);
            g.fillStyle(0xFFFFFF, 0.4);
            g.fillCircle(sx + sy * 0.08 - 3, vy + sy - 3, 4);
        });

        g.setDepth(2);
    }

    drawMinion() {
        const g = this.add.graphics();
        this.minionG = g;
        g.setDepth(5);
        this.minionX = 490;
        // my=545 puts shadow at y=645 (at floor) and hair top at y=471
        this.drawMinionAt(g, this.minionX, 545);
    }

    // All coordinates relative to (mx, my) — same layout as Scene1 container origin.
    drawMinionAt(g, mx, my) {
        g.clear();

        // Shadow on floor
        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(mx - 5, my + 100, 90, 14);

        // === BOOTS ===
        g.fillStyle(0x111111, 1);
        g.fillEllipse(mx - 18, my + 83, 26, 19);
        g.fillEllipse(mx + 18, my + 83, 26, 19);

        // === ARMS (behind body — body covers inner edges naturally) ===
        g.fillStyle(0xD4B81E, 1);
        g.fillEllipse(mx - 44, my + 15, 24, 40);
        g.fillStyle(0xFFE135, 1);
        g.fillEllipse(mx - 43, my + 14, 22, 38);
        g.fillStyle(0xD4A01E, 0.55);
        g.fillEllipse(mx - 50, my + 16, 10, 36);
        g.fillStyle(0xFFF9C4, 0.4);
        g.fillEllipse(mx - 38, my + 11, 8, 24);

        g.fillStyle(0xD4B81E, 1);
        g.fillEllipse(mx + 44, my + 15, 24, 40);
        g.fillStyle(0xFFE135, 1);
        g.fillEllipse(mx + 43, my + 14, 22, 38);
        g.fillStyle(0xFFF9C4, 0.45);
        g.fillEllipse(mx + 50, my + 11, 10, 30);
        g.fillStyle(0xD4A01E, 0.4);
        g.fillEllipse(mx + 38, my + 16, 8, 34);

        // === BODY (pill/capsule shape) ===
        g.fillStyle(0xD4B81E, 1);
        g.fillEllipse(mx, my - 3, 90, 118);
        g.fillStyle(0xFFE135, 1);
        g.fillEllipse(mx, my - 3, 86, 114);
        g.fillStyle(0xD4A01E, 0.6);
        g.fillEllipse(mx - 20, my - 1, 28, 108);
        g.fillStyle(0xFFF9C4, 0.45);
        g.fillEllipse(mx + 18, my - 8, 24, 88);
        g.fillStyle(0xFFFFDD, 0.55);
        g.fillEllipse(mx + 22, my - 22, 14, 44);

        // === HAIR (tight cluster of spikes — canonical Minion style) ===
        g.fillStyle(0x111111, 1);
        // Base connecting all spikes to scalp
        g.fillRect(mx - 9, my - 63, 18, 5);
        // Left spike
        g.beginPath();
        g.moveTo(mx - 9, my - 61); g.lineTo(mx - 10, my - 73); g.lineTo(mx - 4, my - 61);
        g.closePath(); g.fillPath();
        // Center spike (tallest)
        g.beginPath();
        g.moveTo(mx - 4, my - 61); g.lineTo(mx - 1, my - 79); g.lineTo(mx + 4, my - 61);
        g.closePath(); g.fillPath();
        // Right spike
        g.beginPath();
        g.moveTo(mx + 4, my - 61); g.lineTo(mx + 10, my - 73); g.lineTo(mx + 9, my - 61);
        g.closePath(); g.fillPath();

        // === OVERALLS (curved polygon following body contour) ===
        // Outer border
        g.fillStyle(0x4A7AA0, 1);
        g.beginPath();
        g.moveTo(mx - 41, my + 20); g.lineTo(mx + 41, my + 20);
        g.lineTo(mx + 39, my + 27); g.lineTo(mx + 35, my + 34);
        g.lineTo(mx + 29, my + 42); g.lineTo(mx + 22, my + 48);
        g.lineTo(mx + 22, my + 76); g.lineTo(mx + 7,  my + 76);
        g.lineTo(mx + 7,  my + 57); g.lineTo(mx - 7,  my + 57);
        g.lineTo(mx - 7,  my + 76); g.lineTo(mx - 22, my + 76);
        g.lineTo(mx - 22, my + 48); g.lineTo(mx - 29, my + 42);
        g.lineTo(mx - 35, my + 34); g.lineTo(mx - 39, my + 27);
        g.closePath(); g.fillPath();
        // Main fill
        g.fillStyle(0x7AADDB, 1);
        g.beginPath();
        g.moveTo(mx - 39, my + 21); g.lineTo(mx + 39, my + 21);
        g.lineTo(mx + 37, my + 28); g.lineTo(mx + 33, my + 35);
        g.lineTo(mx + 27, my + 43); g.lineTo(mx + 20, my + 49);
        g.lineTo(mx + 20, my + 75); g.lineTo(mx + 8,  my + 75);
        g.lineTo(mx + 8,  my + 58); g.lineTo(mx - 8,  my + 58);
        g.lineTo(mx - 8,  my + 75); g.lineTo(mx - 20, my + 75);
        g.lineTo(mx - 20, my + 49); g.lineTo(mx - 27, my + 43);
        g.lineTo(mx - 33, my + 35); g.lineTo(mx - 37, my + 28);
        g.closePath(); g.fillPath();
        // Left shadow
        g.fillStyle(0x5B8DB8, 0.45);
        g.beginPath();
        g.moveTo(mx - 39, my + 21); g.lineTo(mx - 5, my + 21);
        g.lineTo(mx - 5,  my + 57); g.lineTo(mx - 8, my + 58);
        g.lineTo(mx - 8,  my + 75); g.lineTo(mx - 20, my + 75);
        g.lineTo(mx - 20, my + 49); g.lineTo(mx - 27, my + 43);
        g.lineTo(mx - 33, my + 35); g.lineTo(mx - 37, my + 28);
        g.closePath(); g.fillPath();
        // Right highlight
        g.fillStyle(0x9DC4E8, 0.30);
        g.beginPath();
        g.moveTo(mx + 8, my + 21); g.lineTo(mx + 38, my + 21);
        g.lineTo(mx + 37, my + 28); g.lineTo(mx + 33, my + 35);
        g.lineTo(mx + 25, my + 44); g.lineTo(mx + 15, my + 49);
        g.lineTo(mx + 8,  my + 44);
        g.closePath(); g.fillPath();
        // Top dark separator
        g.lineStyle(3, 0x2a2a2a, 1);
        g.beginPath(); g.moveTo(mx - 41, my + 20); g.lineTo(mx + 41, my + 20); g.strokePath();

        // === STRAPS (angled outward to cover full shoulder width) ===
        g.fillStyle(0x5B8DB8, 1);
        g.beginPath();
        g.moveTo(mx - 18, my + 20); g.lineTo(mx - 27, my + 20);
        g.lineTo(mx - 44, my - 5);  g.lineTo(mx - 33, my - 5);
        g.closePath(); g.fillPath();
        g.beginPath();
        g.moveTo(mx + 18, my + 20); g.lineTo(mx + 27, my + 20);
        g.lineTo(mx + 44, my - 5);  g.lineTo(mx + 33, my - 5);
        g.closePath(); g.fillPath();

        // Strap buttons
        g.fillStyle(0x1a1a1a, 1); g.fillCircle(mx - 23, my + 21, 4);
        g.fillStyle(0x4a4a4a, 1); g.fillCircle(mx - 22, my + 20, 2);
        g.fillStyle(0x1a1a1a, 1); g.fillCircle(mx + 23, my + 21, 4);
        g.fillStyle(0x4a4a4a, 1); g.fillCircle(mx + 24, my + 20, 2);

        // Pocket
        g.fillStyle(0x5B8DB8, 1); g.fillRect(mx - 14, my + 41, 28, 14);
        g.fillStyle(0x4a7aa0, 1); g.fillRect(mx - 14, my + 38, 28, 3);

        // === GOGGLE STRAP ===
        g.fillStyle(0x1a1a1a, 1);
        g.fillRect(mx - 38, my - 28, 76, 7);

        // === GOGGLE FRAME ===
        g.fillStyle(0x2a2a2a, 1); g.fillCircle(mx, my - 24, 22);
        g.fillStyle(0x888888, 1); g.fillCircle(mx, my - 24, 20);

        // === LENS ===
        g.fillStyle(0xE8F4F8, 1); g.fillCircle(mx, my - 24, 17);
        g.fillStyle(0xFFFFFF, 0.7); g.fillCircle(mx - 5, my - 28, 7);
        g.fillStyle(0xFFFFFF, 0.4); g.fillCircle(mx + 6, my - 20, 4);

        // Iris + pupil
        g.fillStyle(0x4A2810, 1); g.fillCircle(mx + 2, my - 23, 10);
        g.fillStyle(0x000000, 1); g.fillCircle(mx + 3, my - 22, 6);
        g.fillStyle(0xFFFFFF, 0.9); g.fillCircle(mx + 5, my - 24, 2);

        // === MOUTH ===
        g.lineStyle(3.5, 0x1a1a1a, 1);
        g.beginPath();
        g.arc(mx, my + 4, 9, 0.2, Math.PI - 0.2, false);
        g.strokePath();

        // === GLOVES ===
        g.fillStyle(0x111111, 1); g.fillEllipse(mx - 44, my + 34, 22, 18);
        g.fillStyle(0x444444, 0.7); g.fillEllipse(mx - 42, my + 31, 8, 6);
        g.fillStyle(0x111111, 1); g.fillEllipse(mx + 44, my + 34, 22, 18);
        g.fillStyle(0x444444, 0.7); g.fillEllipse(mx + 46, my + 31, 8, 6);
    }

    // ─── DIALOGUE SYSTEM (same as Scene 4) ───────────────────────────────────

    showDialogueSequence(lines, index, onComplete) {
        const { width, height } = this.cameras.main;
        if (index >= lines.length) {
            if (onComplete) onComplete();
            return;
        }
        const line = lines[index];

        // Speaker color map
        const speakerColors = { 'Minion': 0xFFD700, 'Gru': 0x00BFFF };
        const badgeColor = speakerColors[line.speaker] || 0xFFFFFF;

        const dc = this.add.container(width / 2, height - 230);

        // Box dimensions (centered)
        const bw = width - 70, bh = 180;
        const bx = -bw / 2, by = -5;
        const boxCY = by + bh / 2;

        // Ambient outer glow
        const outerGlow      = this.add.rectangle(0, boxCY, bw + 30, bh + 28, 0xFFE135, 0.07);

        // Drop shadows
        const shadow1        = this.add.rectangle(7,  boxCY + 5, bw + 10, bh + 8, 0x000000, 0.55);
        const shadow2        = this.add.rectangle(3,  boxCY + 2, bw + 5,  bh + 4, 0x000000, 0.3);

        // Gradient background layers
        const boxBase        = this.add.rectangle(0, boxCY,          bw,     bh,       0x05050d, 1);
        const mainBox        = this.add.rectangle(0, boxCY,          bw - 2, bh - 2,   0x0e0e1c, 0.98);
        const gradientMid    = this.add.rectangle(0, boxCY - 12,     bw - 6, bh * 0.5, 0x161626, 0.65);
        const gradientBottom = this.add.rectangle(0, by + bh - 22,   bw - 6, 44,       0x050510, 0.75);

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
        const leftBar = this.add.rectangle(bx + 7, boxCY, 4, bh - 16, badgeColor, 1);

        // Corner accent squares
        const cs = 7;
        const cTL = this.add.rectangle(bx + cs / 2,      by + cs / 2,      cs, cs, 0xFFD700, 1);
        const cTR = this.add.rectangle(bx + bw - cs / 2, by + cs / 2,      cs, cs, 0xFFD700, 1);
        const cBL = this.add.rectangle(bx + cs / 2,      by + bh - cs / 2, cs, cs, 0xFFD700, 1);
        const cBR = this.add.rectangle(bx + bw - cs / 2, by + bh - cs / 2, cs, cs, 0xFFD700, 1);

        // Speaker badge tab (straddles the top border)
        const badgeX = bx + 12, badgeW = 200, badgeH = 48, badgeY = by - 36;
        const speakerBgShadow = this.add.graphics();
        speakerBgShadow.fillStyle(0x000000, 0.45);
        speakerBgShadow.fillRoundedRect(badgeX + 3, badgeY + 4, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        const speakerBg = this.add.graphics();
        speakerBg.fillStyle(badgeColor, 1);
        speakerBg.fillRoundedRect(badgeX, badgeY, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        const speakerHighlight = this.add.graphics();
        speakerHighlight.fillStyle(0xFFFFFF, 0.32);
        speakerHighlight.fillRoundedRect(badgeX + 4, badgeY + 4, badgeW - 8, 16, 7);

        const speakerBorder = this.add.graphics();
        speakerBorder.lineStyle(2, 0x8B6914, 1);
        speakerBorder.strokeRoundedRect(badgeX, badgeY, badgeW, badgeH,
            { tl: 12, tr: 12, bl: 0, br: 0 });

        const speakerText = this.add.text(badgeX + badgeW / 2, badgeY + badgeH / 2, line.speaker, {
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
        ciBg.fillRoundedRect(-115, ciY - 13, 230, 28, 6);
        ciBg.setAlpha(0);

        const continueIndicator = this.add.text(0, ciY, '▼  click to continue', {
            fontSize: '15px', fontFamily: 'Arial', fontStyle: 'italic',
            color: '#FFE135', stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5).setAlpha(0);

        dc.add([
            outerGlow, shadow1, shadow2,
            boxBase, mainBox, gradientMid, gradientBottom,
            innerHighlight, border,
            leftBar, cTL, cTR, cBL, cBR,
            speakerBgShadow, speakerBg, speakerHighlight, speakerBorder, speakerText,
            text, ciBg, continueIndicator
        ]);
        dc.setDepth(27).setAlpha(0);
        this.tweens.add({ targets: dc, alpha: 1, duration: 400 });

        this.typewriterText(text, line.text, continueIndicator, () => {
            this.tweens.add({
                targets: dc, alpha: 0, duration: 300,
                onComplete: () => {
                    dc.destroy();
                    this.showDialogueSequence(lines, index + 1, onComplete);
                }
            });
        }, ciBg);
    }

    typewriterText(textObject, fullText, continueIndicator, onContinue, indicatorBg) {
        this.isTyping = true;
        let currentIndex = 0;
        if (this.typewriterEvent) { this.typewriterEvent.remove(); this.typewriterEvent = null; }

        this.typewriterEvent = this.time.addEvent({
            delay: 36,
            callback: () => {
                textObject.setText(fullText.substring(0, currentIndex + 1));
                currentIndex++;
                if (currentIndex >= fullText.length) {
                    this.typewriterEvent.remove();
                    this.typewriterEvent = null;
                    this.isTyping = false;
                    this.showContinueIndicator(continueIndicator, onContinue, indicatorBg);
                }
            },
            loop: true
        });

        this.input.once('pointerdown', () => {
            if (this.isTyping) {
                if (this.typewriterEvent) { this.typewriterEvent.remove(); this.typewriterEvent = null; }
                textObject.setText(fullText);
                this.isTyping = false;
                this.showContinueIndicator(continueIndicator, onContinue, indicatorBg);
            }
        });
    }

    showContinueIndicator(indicator, onContinue, indicatorBg) {
        const targets = indicatorBg ? [indicator, indicatorBg] : [indicator];
        this.tweens.add({ targets, alpha: 1, duration: 300 });
        // Gentle bounce on the text
        this.tweens.add({
            targets: indicator, y: '+=4', duration: 550,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        this.input.once('pointerdown', () => {
            this.tweens.killTweensOf(indicator);
            if (onContinue) onContinue();
        });
    }

    // ─── REVEAL SEQUENCE ─────────────────────────────────────────────────────

    startOpeningDialogue() {
        const openingLines = [
            { speaker: 'Minion', text: "Minion sorted trash in polluted forest. Minion nursed sick plants back to health. Minion identified microorganisms in lab. Not bad for one day." },
            { speaker: 'Minion', text: "But... who sent Minion on all these missions? Every single one was about protecting the planet." },
            { speaker: 'Minion', text: "And there is an envelope. Right there on the desk. It say... 'To: My Minion'." },
        ];
        this.showDialogueSequence(openingLines, 0, () => this.showEnvelopePrompt());
    }

    showEnvelopePrompt() {
        const { x, y, w, h } = this.envelopeBounds;

        // Pulsing glow ring around envelope
        this.envelopeGlow = this.add.graphics().setDepth(10);
        this.tweens.add({
            targets: this.envelopeGlow,
            alpha: 0.2, duration: 700, yoyo: true, repeat: -1,
            onUpdate: () => {
                this.envelopeGlow.clear();
                this.envelopeGlow.lineStyle(6, 0xFFD700, 1);
                this.envelopeGlow.strokeRoundedRect(x - w / 2 - 10, y - h / 2 - 10, w + 20, h + 20, 10);
            }
        });

        // "Click to open!" hint label
        this.envelopeHint = this.add.text(x, y - h / 2 - 44, '✉  Click to open!', {
            fontSize: '22px', fontFamily: 'Arial Black',
            color: '#FFD700', stroke: '#000', strokeThickness: 4,
            backgroundColor: '#00000088', padding: { x: 12, y: 6 }
        }).setOrigin(0.5).setDepth(11).setAlpha(0);

        this.tweens.add({ targets: this.envelopeHint, alpha: 1, y: y - h / 2 - 50, duration: 400, ease: 'Power2' });
        // Bobbing
        this.tweens.add({ targets: this.envelopeHint, y: y - h / 2 - 56, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 450 });

        // Invisible hit zone over the envelope
        const hitZone = this.add.rectangle(x, y, w + 20, h + 20, 0x000000, 0)
            .setDepth(12)
            .setInteractive({ cursor: 'pointer' });

        hitZone.on('pointerover', () => this.tweens.add({ targets: hitZone, scaleX: 1.02, scaleY: 1.02, duration: 100 }));
        hitZone.on('pointerout',  () => this.tweens.add({ targets: hitZone, scaleX: 1,    scaleY: 1,    duration: 100 }));
        hitZone.on('pointerdown', () => {
            hitZone.destroy();
            this.tweens.killTweensOf(this.envelopeGlow);
            this.tweens.killTweensOf(this.envelopeHint);
            this.tweens.add({ targets: [this.envelopeGlow, this.envelopeHint], alpha: 0, duration: 200,
                onComplete: () => {
                    this.envelopeGlow.destroy();
                    this.envelopeHint.destroy();
                }
            });
            this.openEnvelope();
        });
    }

    openEnvelope() {
        const { x, y, w, h } = this.envelopeBounds;

        // Flash pop on the envelope
        const pop = this.add.rectangle(x, y, w, h, 0xFFFFCC, 0.6).setDepth(13).setScale(0.9);
        this.tweens.add({
            targets: pop, scale: 1.15, alpha: 0, duration: 400, ease: 'Power2',
            onComplete: () => pop.destroy()
        });

        this.time.delayedCall(350, () => this.transitionToProposal());
    }

    transitionToProposal() {
        this.cameras.main.fadeOut(600, 255, 220, 220);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('ProposalScene');
        });
    }
}
