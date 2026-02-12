// Scene 5: The Revelation
class Scene5 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene5' });
        this.typewriterEvent = null;
        this.isTyping = false;
    }

    create() {
        const { width, height } = this.cameras.main;

        this.cameras.main.fadeIn(600, 0, 0, 0);

        this.drawRoom();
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
        g.fillStyle(0x000000, 0.15);
        g.fillRect(picX + 4, picY + 4, 140, 110);
        g.fillStyle(0x8B5A2B, 1);
        g.fillRect(picX - 8, picY - 8, 156, 126);
        g.fillStyle(0xDDCC99, 1);
        g.fillRect(picX, picY, 140, 110);
        // Simple painted landscape inside
        g.fillStyle(0x88CCEE, 1);
        g.fillRect(picX + 2, picY + 2, 136, 60);
        g.fillStyle(0x44AA66, 1);
        g.fillRect(picX + 2, picY + 58, 136, 50);
        g.fillStyle(0x336633, 1);
        g.fillTriangle(picX + 40, picY + 58, picX + 65, picY + 18, picX + 90, picY + 58);
        g.fillTriangle(picX + 70, picY + 58, picX + 100, picY + 10, picX + 130, picY + 58);
        g.lineStyle(3, 0x6B3A10, 1);
        g.strokeRect(picX, picY, 140, 110);

        g.setDepth(0);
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
        this.add.text(ex + ew / 2, ey + eh * 0.72, 'To: My Minion 💛', {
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
        this.minionX = 360;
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
        g.fillEllipse(mx - 18, my + 89, 30, 22);
        g.fillEllipse(mx + 18, my + 89, 30, 22);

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

        // === HAIR (3 black spikes) ===
        g.fillStyle(0x111111, 1);
        g.beginPath();
        g.moveTo(mx - 12, my - 56); g.lineTo(mx - 8, my - 69); g.lineTo(mx - 3, my - 56);
        g.closePath(); g.fillPath();
        g.beginPath();
        g.moveTo(mx - 4, my - 58); g.lineTo(mx, my - 74); g.lineTo(mx + 5, my - 58);
        g.closePath(); g.fillPath();
        g.beginPath();
        g.moveTo(mx + 4, my - 56); g.lineTo(mx + 9, my - 69); g.lineTo(mx + 13, my - 56);
        g.closePath(); g.fillPath();

        // === OVERALLS (curved polygon following body contour) ===
        // Outer border
        g.fillStyle(0x4A7AA0, 1);
        g.beginPath();
        g.moveTo(mx - 37, my + 20); g.lineTo(mx + 37, my + 20);
        g.lineTo(mx + 35, my + 27); g.lineTo(mx + 32, my + 34);
        g.lineTo(mx + 27, my + 42); g.lineTo(mx + 25, my + 48);
        g.lineTo(mx + 25, my + 83); g.lineTo(mx + 7,  my + 83);
        g.lineTo(mx + 7,  my + 60); g.lineTo(mx - 7,  my + 60);
        g.lineTo(mx - 7,  my + 83); g.lineTo(mx - 25, my + 83);
        g.lineTo(mx - 25, my + 48); g.lineTo(mx - 27, my + 42);
        g.lineTo(mx - 32, my + 34); g.lineTo(mx - 35, my + 27);
        g.closePath(); g.fillPath();
        // Main fill
        g.fillStyle(0x7AADDB, 1);
        g.beginPath();
        g.moveTo(mx - 35, my + 21); g.lineTo(mx + 35, my + 21);
        g.lineTo(mx + 33, my + 28); g.lineTo(mx + 30, my + 35);
        g.lineTo(mx + 25, my + 43); g.lineTo(mx + 23, my + 49);
        g.lineTo(mx + 23, my + 82); g.lineTo(mx + 8,  my + 82);
        g.lineTo(mx + 8,  my + 61); g.lineTo(mx - 8,  my + 61);
        g.lineTo(mx - 8,  my + 82); g.lineTo(mx - 23, my + 82);
        g.lineTo(mx - 23, my + 49); g.lineTo(mx - 25, my + 43);
        g.lineTo(mx - 30, my + 35); g.lineTo(mx - 33, my + 28);
        g.closePath(); g.fillPath();
        // Left shadow
        g.fillStyle(0x5B8DB8, 0.45);
        g.beginPath();
        g.moveTo(mx - 35, my + 21); g.lineTo(mx - 5, my + 21);
        g.lineTo(mx - 5,  my + 60); g.lineTo(mx - 8, my + 61);
        g.lineTo(mx - 8,  my + 82); g.lineTo(mx - 23, my + 82);
        g.lineTo(mx - 23, my + 49); g.lineTo(mx - 25, my + 43);
        g.lineTo(mx - 30, my + 35); g.lineTo(mx - 33, my + 28);
        g.closePath(); g.fillPath();
        // Right highlight
        g.fillStyle(0x9DC4E8, 0.30);
        g.beginPath();
        g.moveTo(mx + 8, my + 21); g.lineTo(mx + 28, my + 21);
        g.lineTo(mx + 33, my + 28); g.lineTo(mx + 30, my + 35);
        g.lineTo(mx + 23, my + 46); g.lineTo(mx + 15, my + 49);
        g.lineTo(mx + 8,  my + 44);
        g.closePath(); g.fillPath();
        // Top dark separator
        g.lineStyle(3, 0x2a2a2a, 1);
        g.beginPath(); g.moveTo(mx - 37, my + 20); g.lineTo(mx + 37, my + 20); g.strokePath();

        // === STRAPS (angled outward over shoulders) ===
        g.fillStyle(0x5B8DB8, 1);
        g.beginPath();
        g.moveTo(mx - 18, my + 20); g.lineTo(mx - 26, my + 20);
        g.lineTo(mx - 37, my - 2);  g.lineTo(mx - 29, my - 2);
        g.closePath(); g.fillPath();
        g.beginPath();
        g.moveTo(mx + 18, my + 20); g.lineTo(mx + 26, my + 20);
        g.lineTo(mx + 37, my - 2);  g.lineTo(mx + 29, my - 2);
        g.closePath(); g.fillPath();

        // Strap buttons
        g.fillStyle(0x1a1a1a, 1); g.fillCircle(mx - 22, my + 21, 4);
        g.fillStyle(0x4a4a4a, 1); g.fillCircle(mx - 21, my + 20, 2);
        g.fillStyle(0x1a1a1a, 1); g.fillCircle(mx + 22, my + 21, 4);
        g.fillStyle(0x4a4a4a, 1); g.fillCircle(mx + 23, my + 20, 2);

        // Pocket
        g.fillStyle(0x5B8DB8, 1); g.fillRect(mx - 14, my + 41, 28, 14);
        g.fillStyle(0x4a7aa0, 1); g.fillRect(mx - 14, my + 38, 28, 3);

        // === GOGGLE STRAP ===
        g.fillStyle(0x1a1a1a, 1);
        g.fillRect(mx - 45, my - 28, 90, 7);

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
        const dc = this.add.container(width / 2, height - 160);

        const shadow1        = this.add.rectangle(0, 0,  1400, 150, 0x000000, 0.28);
        const shadow2        = this.add.rectangle(0, -2, 1400, 150, 0x000000, 0.18);
        const mainBox        = this.add.rectangle(0, -4, 1400, 150, 0x1a1a1a, 0.95);
        const innerHighlight = this.add.rectangle(0, -6, 1380, 130, 0x2a2a2a, 0.5);
        const border         = this.add.graphics();
        border.lineStyle(3, 0xFFD700, 1);
        border.strokeRect(-700, -79, 1400, 150);
        border.strokeRect(-695, -74, 1390, 140);
        const speakerBg = this.add.graphics();
        speakerBg.fillStyle(0xFFD700, 1);
        speakerBg.fillRoundedRect(-682, -78, 160, 44, 10);
        const speakerText = this.add.text(-602, -56, line.speaker, {
            fontSize: '20px', fontFamily: 'Arial Black', color: '#2a1a0a'
        }).setOrigin(0.5);
        const text = this.add.text(0, -10, '', {
            fontSize: '24px', fontFamily: 'Arial',
            color: '#FFFFFF', align: 'center', wordWrap: { width: 1300 }
        }).setOrigin(0.5);
        const continueIndicator = this.add.text(0, 52, '▼ Click to continue', {
            fontSize: '18px', fontFamily: 'Arial', color: '#FFD700'
        }).setOrigin(0.5).setAlpha(0);

        dc.add([shadow1, shadow2, mainBox, innerHighlight, border, speakerBg, speakerText, text, continueIndicator]);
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
        });
    }

    typewriterText(textObject, fullText, continueIndicator, onContinue) {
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
                    this.showContinueIndicator(continueIndicator, onContinue);
                }
            },
            loop: true
        });

        this.input.once('pointerdown', () => {
            if (this.isTyping) {
                // Skip typewriter
                if (this.typewriterEvent) { this.typewriterEvent.remove(); this.typewriterEvent = null; }
                textObject.setText(fullText);
                this.isTyping = false;
                this.showContinueIndicator(continueIndicator, onContinue);
            }
        });
    }

    showContinueIndicator(indicator, onContinue) {
        this.tweens.add({ targets: indicator, alpha: 1, duration: 400, yoyo: true, repeat: -1 });
        this.input.once('pointerdown', () => {
            this.tweens.killTweensOf(indicator);
            if (onContinue) onContinue();
        });
    }

    // ─── REVEAL SEQUENCE ─────────────────────────────────────────────────────

    startOpeningDialogue() {
        const openingLines = [
            { speaker: 'Minion', text: "Minion sorted trash in polluted forest. Minion restored coral reef. Minion identified microorganisms in lab. Not bad for one day." },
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
