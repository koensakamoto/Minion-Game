// Scene 4: The Microbiology Lab (Microscope investigation)
class Scene4 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene4' });

        // Game state
        this.identifiedCount = 0;
        this.totalOrganisms = 5;
        this.currentOrganismIndex = 0;
        this.inMicroscopeView = false;
        this.isTyping = false;
        this.typewriterEvent = null;

        // Visual references
        this.microscopeContainer = null;
        this.microscopeGlow = null;
        this.microscopeViewContainer = null;
        this.labOverlay = null;
        this.progressText = null;
        this.progressBarFill = null;
        this.currentOrganismGraphic = null;
        this.organismNameText = null;
        this.beneficialBtn = null;
        this.harmfulBtn = null;
        this.feedbackBox = null;
        this.dishButtons = [];

        // Organism definitions
        this.organisms = [
            {
                id: 'ecoli',
                name: 'E. coli',
                type: 'harmful',
                minionQuote: "Ooh! Me KNOW this one! Looks delicious! ...Wait, me NOT supposed to eat this?",
                fact: "E. coli can cause food poisoning. Some harmless strains are used in research labs!",
                identified: false
            },
            {
                id: 'lactobacillus',
                name: 'Lactobacillus',
                type: 'beneficial',
                minionQuote: "Tiny helpful bacteria! These make yogurt! Minion LOVE yogurt!",
                fact: "Lactobacillus is a probiotic that keeps your gut healthy and ferments foods like yogurt!",
                identified: false
            },
            {
                id: 'salmonella',
                name: 'Salmonella',
                type: 'harmful',
                minionQuote: "Uhh... Minion feel queasy just looking. Very bad feeling in tummy...",
                fact: "Salmonella causes food poisoning. Always cook chicken and eggs thoroughly!",
                identified: false
            },
            {
                id: 'penicillium',
                name: 'Penicillium',
                type: 'beneficial',
                minionQuote: "Fluffy blue mold! Like tiny banana gone fuzzy? No... NOT banana. But still cool!",
                fact: "Penicillium gave us penicillin - one of the greatest medical discoveries in history!",
                identified: false
            },
            {
                id: 'staphylococcus',
                name: 'Staphylococcus',
                type: 'harmful',
                minionQuote: "Round round round... like tiny grapes! But Minion NOT eat these! Very bad grapes!",
                fact: "Staphylococcus can cause skin infections. Wash your hands frequently!",
                identified: false
            },
        ];
    }

    preload() {
        this.load.image('bogo', 'assets/images/props/bogo.jpg');
    }

    create() {
        this.cameras.main.fadeIn(500, 0, 0, 0);

        this.createLabBackground();
        this.createLabBench();
        this.createShelvesAndEquipment();
        this.createCorkBoard();
        this.createLabCoat();
        this.createMicroscope();
        this.createProgressUI();

        // Entry dialogue after short delay
        this.time.delayedCall(800, () => this.showEntryDialogue());
    }

    // ─── BACKGROUND ──────────────────────────────────────────────────────────

    createLabBackground() {
        const { width, height } = this.cameras.main;
        const g = this.add.graphics();

        // Ceiling — off-white
        g.fillGradientStyle(0xF5F5F2, 0xF5F5F2, 0xEAEAE5, 0xEAEAE5, 1);
        g.fillRect(0, 0, width, 200);

        // Upper wall — cool light gray
        g.fillGradientStyle(0xDDE4EC, 0xDDE4EC, 0xCDD4DC, 0xCDD4DC, 1);
        g.fillRect(0, 200, width, 560);

        // Wainscoting band
        g.fillStyle(0xC8D0D8, 1);
        g.fillRect(0, 720, width, 32);
        g.lineStyle(2, 0xB0B8C0, 1);
        g.beginPath(); g.moveTo(0, 720); g.lineTo(width, 720); g.strokePath();
        g.beginPath(); g.moveTo(0, 752); g.lineTo(width, 752); g.strokePath();

        // Floor — light tile
        g.fillGradientStyle(0xE8E8E4, 0xE8E8E4, 0xD8D8D4, 0xD8D8D4, 1);
        g.fillRect(0, 780, width, height - 780);

        // Floor tile grid
        g.lineStyle(1, 0xCCCCC8, 0.55);
        for (let fx = 0; fx < width; fx += 120) {
            g.beginPath(); g.moveTo(fx, 780); g.lineTo(fx, height); g.strokePath();
        }
        for (let fy = 780; fy < height; fy += 120) {
            g.beginPath(); g.moveTo(0, fy); g.lineTo(width, fy); g.strokePath();
        }

        // Vignette edges
        const vig = this.add.graphics();
        vig.fillStyle(0x000000, 0.16);
        vig.fillRect(0, 0, 160, height);
        vig.fillRect(width - 160, 0, 160, height);
        vig.setDepth(0);

        g.setDepth(0);

        // Overhead fluorescent lights
        for (let lx = 240; lx < width; lx += 480) {
            const fixture = this.add.graphics();
            // Housing
            fixture.fillStyle(0xD0D0CC, 1);
            fixture.fillRect(lx - 90, 8, 180, 24);
            // Bulb panel
            fixture.fillStyle(0xFFFFF8, 1);
            fixture.fillRect(lx - 86, 10, 172, 18);
            fixture.setDepth(1);

            // Soft glow
            const glow = this.add.rectangle(lx, 19, 170, 16, 0xFFFFDD, 0.3).setDepth(1);
            this.tweens.add({
                targets: glow, alpha: 0.12,
                duration: 3200 + lx * 0.4, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        }
    }

    // ─── LAB BENCH ───────────────────────────────────────────────────────────

    createLabBench() {
        const { width } = this.cameras.main;
        const g = this.add.graphics();

        // Bench top surface
        g.fillGradientStyle(0x4A4A52, 0x4A4A52, 0x3A3A42, 0x3A3A42, 1);
        g.fillRect(110, 758, width - 220, 42);

        // Surface edge highlight
        g.lineStyle(2, 0x6A6A72, 1);
        g.beginPath(); g.moveTo(110, 758); g.lineTo(width - 110, 758); g.strokePath();

        // Reflection strip
        g.fillStyle(0x5A5A62, 0.45);
        g.fillRect(120, 760, width - 240, 9);

        // Bench front panel
        g.fillGradientStyle(0x383840, 0x383840, 0x2A2A32, 0x2A2A32, 1);
        g.fillRect(110, 800, width - 220, 175);

        // Bench legs
        g.fillStyle(0x2A2A32, 1);
        for (const lx of [220, width - 220]) {
            g.fillRect(lx - 20, 800, 40, 175);
        }
        for (const lx of [width / 2 - 140, width / 2 + 140]) {
            g.fillRect(lx - 16, 800, 32, 175);
        }

        // Under-bench drawer bank (left of center)
        g.fillStyle(0x3A3A40, 1);
        g.fillRect(340, 808, 290, 145);
        for (let di = 0; di < 3; di++) {
            g.fillStyle(0x454550, 1);
            g.fillRect(348, 816 + di * 44, 274, 38);
            g.lineStyle(1, 0x5A5A62, 0.75);
            g.strokeRect(348, 816 + di * 44, 274, 38);
            // Drawer handle
            g.fillStyle(0x888890, 1);
            g.fillRoundedRect(472, 831 + di * 44, 30, 8, 3);
        }

        g.setDepth(5);
    }

    // ─── SHELVES & EQUIPMENT ─────────────────────────────────────────────────

    createShelvesAndEquipment() {
        const { width } = this.cameras.main;
        const g = this.add.graphics();

        // Upper shelf plank — starts right of cork board right edge (~x=654) and lab coat grouping
        // Cork board right edge (with frame): cx=490 + bw/2 + 9 = 490+155+9 = 654; gap ~26px
        const shelfX = 680;
        const shelfW = 655;   // shelf from x=680 to x=1335
        g.fillStyle(0xC8B898, 1);
        g.fillRect(shelfX, 385, shelfW, 22);
        g.lineStyle(2, 0xA89878, 1);
        g.strokeRect(shelfX, 385, shelfW, 22);

        // Shelf brackets (spaced within new bounds)
        for (let bx = shelfX + 60; bx < shelfX + shelfW - 40; bx += 190) {
            g.fillStyle(0xA89878, 1);
            g.fillRect(bx - 7, 385, 14, 38);
        }

        // Reagent bottles on shelf — left section begins just past shelf start
        const bottleData = [
            // Left section (x=710–840, gap around microscope center x=960)
            { x: 710,  color: 0xFF88AA, h: 74 }, { x: 758,  color: 0x88EEFF, h: 82 },
            { x: 806,  color: 0xFFAA44, h: 67 }, { x: 854,  color: 0xAAFF99, h: 79 },
            // Center-right section (x=1090–1282, clear of microscope area)
            { x: 1092, color: 0xFF9966, h: 73 }, { x: 1142, color: 0x99DDFF, h: 85 },
            { x: 1192, color: 0xFFDD99, h: 68 }, { x: 1242, color: 0xBB88FF, h: 81 },
            { x: 1290, color: 0x88FFAA, h: 76 },
        ];
        bottleData.forEach(b => {
            const bw   = 28;          // bottle body width
            const nw   = 14;          // neck width
            const nh   = 16;          // neck height
            const capH = 10;          // cap height
            const capW = nw + 4;      // cap slightly wider than neck
            const baseY = 385;        // shelf surface y
            const bodyTop = baseY - b.h;
            const neckTop = bodyTop - nh;
            const capTop  = neckTop - capH;
            const bx = b.x - bw / 2;

            // Drop shadow beneath bottle
            g.fillStyle(0x000000, 0.15);
            g.fillEllipse(b.x, baseY + 3, bw * 1.1, 7);

            // Glass body — cool white tint for glass effect
            g.fillStyle(0xDDEEFF, 0.1);
            g.fillRoundedRect(bx, bodyTop, bw, b.h, { bl: 6, br: 6, tl: 3, tr: 3 });

            // Liquid fill (90% of body height, slightly inset)
            const liquidH = Math.floor(b.h * 0.88);
            g.fillStyle(b.color, 0.72);
            g.fillRoundedRect(bx + 2, baseY - liquidH + 2, bw - 4, liquidH - 4, { bl: 5, br: 5, tl: 2, tr: 2 });

            // Liquid surface meniscus (bright strip at top of liquid)
            g.fillStyle(b.color, 0.95);
            g.fillRoundedRect(bx + 2, baseY - liquidH, bw - 4, 4, 2);

            // Outer glass wall outline
            g.lineStyle(1.5, 0x8899AA, 0.55);
            g.strokeRoundedRect(bx, bodyTop, bw, b.h, { bl: 6, br: 6, tl: 3, tr: 3 });

            // Neck — tapered, uses fillRoundedRect
            const nx = b.x - nw / 2;
            g.fillStyle(0xDDEEFF, 0.12);
            g.fillRoundedRect(nx, neckTop, nw, nh, 2);
            g.fillStyle(b.color, 0.55);
            g.fillRoundedRect(nx + 1, neckTop + 2, nw - 2, nh - 2, 2);
            g.lineStyle(1.5, 0x8899AA, 0.5);
            g.strokeRoundedRect(nx, neckTop, nw, nh, 2);

            // Cap — dark with subtle rim detail
            const cx2 = b.x - capW / 2;
            g.fillStyle(0x2A2A2A, 1);
            g.fillRoundedRect(cx2, capTop, capW, capH, 3);
            // Cap highlight band
            g.fillStyle(0x555555, 0.7);
            g.fillRoundedRect(cx2 + 1, capTop + 1, capW - 2, 3, { tl: 2, tr: 2, bl: 0, br: 0 });
            // Cap bottom rim
            g.fillStyle(0x111111, 0.6);
            g.fillRect(cx2, capTop + capH - 3, capW, 3);

            // White label — centered vertically on body
            const labelH = 20;
            const labelY = bodyTop + Math.floor(b.h * 0.38);
            g.fillStyle(0xFFFFFF, 0.88);
            g.fillRoundedRect(bx + 3, labelY, bw - 6, labelH, 2);
            g.lineStyle(1, 0xCCCCCC, 0.7);
            g.strokeRoundedRect(bx + 3, labelY, bw - 6, labelH, 2);
            // Label line details (simulates text)
            g.lineStyle(1, 0xAAAAAA, 0.4);
            g.beginPath(); g.moveTo(bx + 6, labelY + 7);  g.lineTo(bx + bw - 9, labelY + 7);  g.strokePath();
            g.beginPath(); g.moveTo(bx + 7, labelY + 13); g.lineTo(bx + bw - 10, labelY + 13); g.strokePath();

            // Left-edge glass highlight (bright vertical stripe)
            g.fillStyle(0xFFFFFF, 0.3);
            g.fillRoundedRect(bx + 3, bodyTop + 6, 4, b.h - 14, 2);

            // Right-edge narrow glint
            g.fillStyle(0xFFFFFF, 0.1);
            g.fillRect(bx + bw - 5, bodyTop + 10, 2, b.h - 20);
        });

        // Beakers — left cluster (evenly spaced at 90px intervals)
        // Beakers — all anchored to bench top surface (y=758)
        this.drawBeaker(g, 200, 758, 52, 68, 0x88CCFF, 0.45);
        this.drawBeaker(g, 290, 758, 42, 58, 0xFFCC44, 0.5);
        this.drawBeaker(g, 380, 758, 36, 48, 0xCC88FF, 0.3);
        // Right-side beakers — tucked near the mug/rack cluster so they're not isolated
        this.drawBeaker(g, 1430, 758, 44, 60, 0x88FF99, 0.4);
        this.drawBeaker(g, 1510, 758, 36, 50, 0xFF9988, 0.38);

        // Petri dishes — evenly spaced at 110px intervals, centered on microscope
        const dishPositions = [
            { x: 740,  y: 750, color: 0xFFEEDD, r: 30 },
            { x: 850,  y: 752, color: 0xDDEEFF, r: 27 },
            { x: 960,  y: 750, color: 0xEEFFDD, r: 29 },
            { x: 1070, y: 752, color: 0xFFDDEE, r: 26 },
            { x: 1180, y: 750, color: 0xDDDDFF, r: 30 },
        ];
        dishPositions.forEach(d => {
            g.fillStyle(0xCCCCCC, 0.45);
            g.fillEllipse(d.x, d.y + 5, d.r * 2 + 6, 14);
            g.fillStyle(d.color, 0.65);
            g.fillEllipse(d.x, d.y, d.r * 2, 12);
            g.lineStyle(1.5, 0xAAAAAA, 0.75);
            g.strokeEllipse(d.x, d.y, d.r * 2, 12);
            g.fillStyle(d.color, 0.9);
            g.fillEllipse(d.x, d.y, d.r * 2 - 8, 7);
        });


        // Pipette rack (right side of bench, moved right for better spacing)
        g.fillStyle(0x888888, 0.9);
        g.fillRect(1648, 718, 10, 52);
        g.fillRect(1690, 718, 10, 52);
        g.fillRect(1642, 722, 64, 8);
        for (let p = 0; p < 4; p++) {
            g.fillStyle(0x3344AA, 0.85);
            g.fillRect(1650 + p * 14, 730, 8, 40);
            g.fillStyle(0x6688EE, 1);
            g.fillRect(1651 + p * 14, 732, 6, 12);
        }

        // Wall clock
        g.fillStyle(0xFFFFFF, 0.92);
        g.fillCircle(width - 165, 278, 42);
        g.lineStyle(3, 0x555555, 1);
        g.strokeCircle(width - 165, 278, 42);
        g.lineStyle(3, 0x222222, 1);
        g.beginPath(); g.moveTo(width - 165, 278); g.lineTo(width - 165, 247); g.strokePath();
        g.lineStyle(2, 0x444444, 1);
        g.beginPath(); g.moveTo(width - 165, 278); g.lineTo(width - 139, 278); g.strokePath();

        g.setDepth(6);
    }

    drawBeaker(g, x, y, w, h, color, alpha) {
        const bx       = x - w / 2;   // body left edge
        const by       = y - h;        // body top edge
        const liquidH  = Math.floor(h * 0.58);   // liquid fills ~58% of body
        const rimW     = w + 10;       // opening rim slightly wider than body
        const rimH     = 10;           // rim/neck height

        // ── Drop shadow beneath base ──
        g.fillStyle(0x000000, 0.13);
        g.fillEllipse(x, y + 4, w * 1.25, 8);

        // ── Glass body (subtle cool-white fill) ──
        g.fillStyle(0xDDEEFF, 0.14);
        g.fillRect(bx, by, w, h);

        // ── Liquid body ──
        g.fillStyle(color, alpha);
        g.fillRect(bx + 2, y - liquidH + 3, w - 4, liquidH - 7);

        // ── Liquid surface band (brighter meniscus line) ──
        g.fillStyle(color, Math.min(alpha + 0.3, 1.0));
        g.fillRect(bx + 2, y - liquidH, w - 4, 5);

        // ── Outer glass walls ──
        g.lineStyle(1.8, 0x5577AA, 0.9);
        g.strokeRect(bx, by, w, h);

        // ── Thick base line ──
        g.lineStyle(3, 0x446688, 0.85);
        g.beginPath(); g.moveTo(bx - 1, y); g.lineTo(bx + w + 1, y); g.strokePath();

        // ── Rim / opening (slightly wider, with pour lip) ──
        const rx = x - rimW / 2;
        g.fillStyle(0xDDEEFF, 0.22);
        g.fillRect(rx, by - rimH, rimW, rimH + 3);
        g.lineStyle(1.5, 0x5577AA, 0.88);
        g.strokeRect(rx, by - rimH, rimW, rimH + 3);

        // Pour spout (small V-notch on top-right of rim)
        g.lineStyle(1.5, 0x5577AA, 0.8);
        g.beginPath();
        g.moveTo(rx + rimW - 14, by - rimH);
        g.lineTo(rx + rimW - 8,  by - rimH - 7);
        g.lineTo(rx + rimW - 2,  by - rimH);
        g.strokePath();

        // ── Left-side glass reflection (bright vertical stripe) ──
        g.fillStyle(0xFFFFFF, 0.26);
        g.fillRect(bx + 3, by + 5, Math.max(Math.floor(w * 0.2), 4), h - 13);

        // ── Narrow right-edge glint ──
        g.fillStyle(0xFFFFFF, 0.12);
        g.fillRect(bx + w - 4, by + 8, 3, h - 18);

        // ── Graduation marks (right side, alternating long/short) ──
        g.lineStyle(1, 0x6688AA, 0.75);
        for (let ml = 1; ml <= 4; ml++) {
            const lineY  = y - Math.floor(h * ml / 5);
            const markLen = ml % 2 === 0 ? 11 : 6;
            g.beginPath();
            g.moveTo(bx + w - markLen, lineY);
            g.lineTo(bx + w - 1, lineY);
            g.strokePath();
        }

        // ── White label strip (center of body) ──
        const labelY = by + Math.floor(h * 0.38);
        g.fillStyle(0xFFFFFF, 0.55);
        g.fillRect(bx + 5, labelY, w - 10, Math.floor(h * 0.22));
        g.lineStyle(0.8, 0xAABBCC, 0.5);
        g.strokeRect(bx + 5, labelY, w - 10, Math.floor(h * 0.22));
    }

    // ─── CORK BOARD ──────────────────────────────────────────────────────────

    createCorkBoard() {
        // Positioned to the right of the lab coat at the same wall height
        // Lab coat body: cy=590, top of body ~y=448; board sits at similar mid-wall height
        const cx = 490;
        const cy = 490;
        const bw = 310;
        const bh = 230;

        const g = this.add.graphics();

        // Board shadow
        g.fillStyle(0x000000, 0.18);
        g.fillRect(cx - bw / 2 + 7, cy - bh / 2 + 7, bw, bh);

        // Wooden frame
        g.fillStyle(0x6B4423, 1);
        g.fillRect(cx - bw / 2 - 9, cy - bh / 2 - 9, bw + 18, bh + 18);

        // Cork surface
        g.fillStyle(0xC8954A, 1);
        g.fillRect(cx - bw / 2, cy - bh / 2, bw, bh);

        // Cork texture dots (adjusted for smaller board)
        for (let i = 0; i < 40; i++) {
            const tx = cx - bw / 2 + (i % 8) * 36 + Phaser.Math.Between(-6, 6);
            const ty = cy - bh / 2 + Math.floor(i / 8) * 46 + Phaser.Math.Between(-7, 7);
            g.fillStyle(0xB07838, Phaser.Math.FloatBetween(0.2, 0.45));
            g.fillCircle(tx, ty, Phaser.Math.Between(3, 6));
        }

        // ── BOGO PHOTO ── (left portion of board)
        const photoX = cx - bw / 2 + 68;
        const photoY = cy - bh / 2 + 82;

        // photo is 100x100, centered at (photoX, photoY - 12)
        // frame: 7px side padding, 8px top, 28px bottom (polaroid style)
        // frame rect: (photoX - 57, photoY - 70, 114, 136)

        // Drop shadow behind polaroid
        g.fillStyle(0x000000, 0.22);
        g.fillRect(photoX - 54, photoY - 66, 114, 126);

        // White photo backing (polaroid-style border)
        g.fillStyle(0xFFFFFF, 1);
        g.fillRect(photoX - 57, photoY - 70, 114, 126);
        g.lineStyle(1, 0xDDDDDD, 1);
        g.strokeRect(photoX - 57, photoY - 70, 114, 126);

        // Push pin — needle stem piercing top of frame, head above
        g.fillStyle(0x888888, 1);
        g.fillRect(photoX - 1, photoY - 70, 2, 10);
        g.fillStyle(0xFF3333, 1);
        g.fillCircle(photoX, photoY - 75, 7);
        g.fillStyle(0xFF8888, 0.6);
        g.fillCircle(photoX - 2, photoY - 78, 3);

        g.setDepth(4);

        // Actual Bogo photo — displayed inside the white border with padding
        const bogoImg = this.add.image(photoX, photoY - 12, 'bogo');
        bogoImg.setDisplaySize(100, 100);
        bogoImg.setDepth(5);

        // ── STICKY NOTES ── (right portion of board, repositioned to fit)
        const notes = [
            { x: cx + 60,  y: cy - 72, color: 0xFFEE88, lines: ['Lab Hrs:', '8am–5pm'] },
            { x: cx + 90,  y: cy,      color: 0xAAEEAA, lines: ['Sample', 'prep TBD'] },
            { x: cx + 58,  y: cy + 62, color: 0xFFBBAA, lines: ['Safety', '  first!'] },
        ];
        notes.forEach(n => {
            g.fillStyle(n.color, 0.92);
            g.fillRect(n.x - 38, n.y - 30, 76, 66);
            // Fold corner shadow
            g.fillStyle(0x000000, 0.08);
            g.fillTriangle(n.x + 17, n.y + 9, n.x + 38, n.y + 9, n.x + 38, n.y + 36);
            // Push pin
            g.fillStyle(0x3344AA, 0.9);
            g.fillCircle(n.x, n.y - 30, 5);
        });

        // Safety strip
        g.fillStyle(0xFFCC00, 0.88);
        g.fillRect(cx - bw / 2 + 8, cy + bh / 2 - 40, bw - 16, 30);
        g.lineStyle(2, 0xAA8800, 0.75);
        g.strokeRect(cx - bw / 2 + 8, cy + bh / 2 - 40, bw - 16, 30);
        const stripeCount = Math.floor((bw - 16) / 20);
        for (let si = 0; si < stripeCount; si++) {
            g.fillStyle(0x000000, 0.12);
            g.fillRect(cx - bw / 2 + 8 + si * 20, cy + bh / 2 - 40, 10, 30);
        }

        g.setDepth(4);

        // Sticky note text
        notes.forEach(n => {
            this.add.text(n.x, n.y + 4, n.lines.join('\n'), {
                fontSize: '13px', fontFamily: 'Arial', color: '#333333', align: 'center'
            }).setOrigin(0.5).setDepth(5);
        });

        this.add.text(cx, cy + bh / 2 - 25, '⚠  LAB SAFETY FIRST', {
            fontSize: '13px', fontFamily: 'Arial Black', color: '#222222'
        }).setOrigin(0.5).setDepth(5);
    }

    // ─── LAB COAT ────────────────────────────────────────────────────────────

    createLabCoat() {
        const cx = 220;
        const cy = 575;
        const g = this.add.graphics();

        // Wall hook
        g.fillStyle(0x666666, 1);
        g.fillRect(cx - 4, cy - 185, 8, 32);
        g.fillCircle(cx, cy - 151, 10);
        g.fillStyle(0x555555, 1);
        g.fillCircle(cx, cy - 151, 7);

        // Coat body
        g.fillStyle(0xF0F0F0, 1);
        g.fillRect(cx - 52, cy - 142, 104, 202);
        g.lineStyle(2, 0xDDDDDD, 1);
        g.strokeRect(cx - 52, cy - 142, 104, 202);

        // Left lapel
        g.fillStyle(0xE0E0E0, 1);
        g.fillTriangle(cx - 22, cy - 142, cx, cy - 100, cx, cy - 142);
        // Right lapel
        g.fillTriangle(cx + 22, cy - 142, cx, cy - 100, cx, cy - 142);

        // Left sleeve
        g.fillStyle(0xF0F0F0, 1);
        g.fillRect(cx - 82, cy - 132, 32, 155);
        g.lineStyle(2, 0xDDDDDD, 1);
        g.strokeRect(cx - 82, cy - 132, 32, 155);

        // Right sleeve
        g.fillStyle(0xF0F0F0, 1);
        g.fillRect(cx + 50, cy - 132, 32, 155);
        g.lineStyle(2, 0xDDDDDD, 1);
        g.strokeRect(cx + 50, cy - 132, 32, 155);

        // Chest pocket
        g.fillStyle(0xE8E8E8, 1);
        g.fillRect(cx + 10, cy - 62, 38, 42);
        g.lineStyle(1.5, 0xDDDDDD, 1);
        g.strokeRect(cx + 10, cy - 62, 38, 42);

        // Buttons
        g.fillStyle(0xCCCCCC, 1);
        for (let b = 0; b < 4; b++) {
            g.fillCircle(cx - 6, cy - 112 + b * 40, 5);
            g.lineStyle(1, 0xBBBBBB, 0.8);
            g.strokeCircle(cx - 6, cy - 112 + b * 40, 5);
        }

        // Name badge
        g.fillStyle(0x3344CC, 0.8);
        g.fillRect(cx - 44, cy - 90, 52, 24);
        g.lineStyle(1, 0x2233AA, 0.9);
        g.strokeRect(cx - 44, cy - 90, 52, 24);

        g.setDepth(4);

        this.add.text(cx - 18, cy - 78, 'KARLEE', {
            fontSize: '12px', fontFamily: 'Arial Black', color: '#FFFFFF'
        }).setOrigin(0.5).setDepth(5);
    }

    // ─── MICROSCOPE ──────────────────────────────────────────────────────────

    createMicroscope() {
        const mx = 960;
        const my = 665;
        this.microscopeContainer = this.add.container(mx, my);

        const g = this.add.graphics();
        this.drawMicroscope(g, 0, 0);

        // Pulsing glow hint
        const glow = this.add.circle(0, -95, 88, 0xFFDD44, 0.1);
        this.microscopeGlow = glow;
        this.tweens.add({
            targets: glow, alpha: 0.04, scale: 1.18,
            duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // Invisible hit zone
        const hit = this.add.rectangle(0, -100, 190, 270, 0x000000, 0);
        hit.setInteractive({ cursor: 'pointer' });

        hit.on('pointerover', () => this.tweens.add({ targets: this.microscopeContainer, scale: 1.04, duration: 150 }));
        hit.on('pointerout',  () => this.tweens.add({ targets: this.microscopeContainer, scale: 1.0,  duration: 150 }));
        hit.on('pointerdown', () => {
            if (!this.inMicroscopeView) this.startMicroscopeInteraction();
        });

        this.microscopeContainer.add([glow, g, hit]);
        this.microscopeContainer.setDepth(8);
    }

    drawMicroscope(g, ox, oy) {
        // Base
        g.fillStyle(0x222233, 1);
        g.fillRoundedRect(ox - 62, oy - 14, 124, 22, 6);

        // Column / arm
        g.fillStyle(0x1A1A28, 1);
        g.fillRect(ox - 14, oy - 225, 28, 211);
        g.fillStyle(0x2A2A38, 0.7);
        g.fillRect(ox - 8, oy - 225, 9, 211);

        // Stage (specimen platform)
        g.fillStyle(0x2A2A38, 1);
        g.fillRoundedRect(ox - 58, oy - 148, 116, 16, 5);
        g.fillStyle(0x3A3A48, 0.8);
        g.fillRoundedRect(ox - 53, oy - 150, 106, 14, 4);

        // Stage clips
        g.fillStyle(0x555566, 1);
        g.fillRect(ox - 53, oy - 152, 20, 9);
        g.fillRect(ox + 33, oy - 152, 20, 9);

        // Aperture hole
        g.fillStyle(0x000000, 1);
        g.fillCircle(ox, oy - 140, 16);

        // Coarse focus knob (left)
        g.fillStyle(0x444455, 1);
        g.fillCircle(ox - 50, oy - 104, 20);
        g.fillStyle(0x555566, 1);
        g.fillCircle(ox - 50, oy - 104, 15);
        g.lineStyle(2, 0x666677, 0.75);
        for (let k = 0; k < 8; k++) {
            const angle = (k / 8) * Math.PI * 2;
            g.beginPath();
            g.moveTo(ox - 50 + Math.cos(angle) * 9,  oy - 104 + Math.sin(angle) * 9);
            g.lineTo(ox - 50 + Math.cos(angle) * 15, oy - 104 + Math.sin(angle) * 15);
            g.strokePath();
        }

        // Fine focus knob (left, smaller)
        g.fillStyle(0x444455, 1);
        g.fillCircle(ox - 50, oy - 70, 13);
        g.fillStyle(0x555566, 1);
        g.fillCircle(ox - 50, oy - 70, 10);

        // Mirror knob (right)
        g.fillStyle(0x444455, 1);
        g.fillCircle(ox + 50, oy - 104, 20);
        g.fillStyle(0x555566, 1);
        g.fillCircle(ox + 50, oy - 104, 15);

        // Nosepiece (revolving)
        g.fillStyle(0x1A1A28, 1);
        g.fillCircle(ox, oy - 162, 28);
        g.fillStyle(0x2A2A38, 0.9);
        g.fillCircle(ox, oy - 162, 22);

        // Objective lenses (3)
        const objAngles  = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6];
        const objLengths = [58, 42, 28];
        const objColors  = [0x3344AA, 0x33AA44, 0xAA4433];
        objAngles.forEach((ang, i) => {
            const ex = ox + Math.cos(ang) * 22;
            const ey = oy - 162 + Math.sin(ang) * 22;
            g.fillStyle(objColors[i], 1);
            g.fillRect(ex - 5, ey, 10, objLengths[i]);
            g.fillStyle(0x111122, 1);
            g.fillCircle(ex, ey + objLengths[i], 7);
            g.lineStyle(1, objColors[i], 0.5);
            g.strokeCircle(ex, ey + objLengths[i], 7);
        });

        // Eyepiece tube
        g.fillStyle(0x1A1A28, 1);
        g.fillRect(ox - 15, oy - 288, 30, 66);
        g.fillStyle(0x2A2A38, 1);
        g.fillRect(ox - 10, oy - 290, 20, 66);

        // Eyepiece top
        g.fillStyle(0x111122, 1);
        g.fillCircle(ox, oy - 288, 22);
        g.lineStyle(3, 0x444455, 1);
        g.strokeCircle(ox, oy - 288, 22);
        g.fillStyle(0x334466, 0.7);
        g.fillCircle(ox, oy - 288, 15);
        g.fillStyle(0x88AACC, 0.4);
        g.fillCircle(ox - 5, oy - 294, 7);

        // Illuminator (bottom light)
        g.fillStyle(0x222233, 1);
        g.fillCircle(ox, oy, 20);
        g.fillStyle(0xFFEE88, 0.6);
        g.fillCircle(ox, oy, 14);
        // Light beam triangle
        g.fillStyle(0xFFFF88, 0.1);
        g.fillTriangle(ox - 13, oy - 12, ox + 13, oy - 12, ox, oy - 135);
    }

    // ─── PROGRESS UI ─────────────────────────────────────────────────────────

    createProgressUI() {
        const { width } = this.cameras.main;

        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.55);
        bg.fillRoundedRect(width / 2 - 225, 18, 450, 58, 12);
        bg.lineStyle(2, 0xFFD700, 0.75);
        bg.strokeRoundedRect(width / 2 - 225, 18, 450, 58, 12);
        bg.setDepth(20);

        // Track
        const track = this.add.graphics();
        track.fillStyle(0x333333, 0.8);
        track.fillRoundedRect(width / 2 - 145, 35, 290, 20, 9);
        track.setDepth(21);

        this.progressBarFill = this.add.graphics().setDepth(22);

        this.progressText = this.add.text(width / 2, 27, 'Organisms Identified: 0 / 5', {
            fontSize: '18px', fontFamily: 'Arial Black',
            color: '#FFD700', stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5).setDepth(23);

        this.updateProgressBar(0);
    }

    updateProgressBar(count) {
        const { width } = this.cameras.main;
        this.progressBarFill.clear();
        const fillW = (count / this.totalOrganisms) * 290;
        if (fillW > 0) {
            this.progressBarFill.fillStyle(0x44DD88, 1);
            this.progressBarFill.fillRoundedRect(width / 2 - 145, 35, fillW, 20, 9);
        }
        this.progressText.setText(`Organisms Identified: ${count} / ${this.totalOrganisms}`);
    }

    // ─── ENTRY DIALOGUE ──────────────────────────────────────────────────────

    showEntryDialogue() {
        const lines = [
            { speaker: 'Minion', text: "Oooh! Science place! Gru say important scientist works here!" },
            { speaker: 'Minion', text: "Maybe microscope has clues... Click microscope to investigate!" },
        ];
        this.showDialogueSequence(lines, 0, () => {
            // Pulse the microscope glow to hint at it
            this.tweens.add({
                targets: this.microscopeGlow, alpha: 0.3, scale: 1.3,
                duration: 500, yoyo: true, repeat: 4, ease: 'Sine.easeInOut'
            });
        });
    }

    // ─── DIALOGUE SYSTEM ─────────────────────────────────────────────────────

    showDialogueSequence(lines, index, onComplete) {
        const { width, height } = this.cameras.main;

        if (index >= lines.length) {
            if (onComplete) onComplete();
            return;
        }

        const line = lines[index];

        // Build dialogue box
        const dc = this.add.container(width / 2, height - 160);

        const shadow1        = this.add.rectangle(0, 0,  1400, 150, 0x000000, 0.28);
        const shadow2        = this.add.rectangle(0, -2, 1400, 150, 0x000000, 0.18);
        const mainBox        = this.add.rectangle(0, -4, 1400, 150, 0x1a1a1a, 0.95);
        const innerHighlight = this.add.rectangle(0, -6, 1380, 130, 0x2a2a2a, 0.5);

        const border = this.add.graphics();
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
            color: '#FFFFFF', align: 'center',
            wordWrap: { width: 1300 }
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

        if (this.typewriterEvent) {
            this.typewriterEvent.remove();
            this.typewriterEvent = null;
        }

        this.typewriterEvent = this.time.addEvent({
            delay: 38,
            callback: () => {
                textObject.setText(fullText.substring(0, currentIndex + 1));
                currentIndex++;
                if (currentIndex >= fullText.length) {
                    this.typewriterEvent.remove();
                    this.typewriterEvent = null;
                    this.isTyping = false;
                    this.showContinueIndicator(continueIndicator);
                }
            },
            loop: true
        });

        const clickHandler = () => {
            if (this.isTyping) {
                // Skip to end of current line
                if (this.typewriterEvent) { this.typewriterEvent.remove(); this.typewriterEvent = null; }
                textObject.setText(fullText);
                this.isTyping = false;
                this.showContinueIndicator(continueIndicator);
                // Re-register for the "continue" click
                this.input.once('pointerdown', () => { if (onContinue) onContinue(); });
            } else {
                this.input.off('pointerdown', clickHandler);
                if (onContinue) onContinue();
            }
        };

        this.input.on('pointerdown', clickHandler);
    }

    showContinueIndicator(indicator) {
        this.tweens.add({ targets: indicator, alpha: 1, duration: 300, ease: 'Power2' });
        this.tweens.add({ targets: indicator, alpha: 0.4, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    // ─── MICROSCOPE VIEW ─────────────────────────────────────────────────────

    startMicroscopeInteraction() {
        if (this.inMicroscopeView) return;
        this.inMicroscopeView = true;

        const { width, height } = this.cameras.main;

        // White flash transition
        const flash = this.add.rectangle(width / 2, height / 2, width, height, 0xFFFFFF, 0).setDepth(50);
        this.tweens.add({
            targets: flash, alpha: 0.7, duration: 180, yoyo: true,
            onComplete: () => {
                flash.destroy();
                this.showMicroscopeView();
            }
        });
    }

    showMicroscopeView() {
        const { width, height } = this.cameras.main;

        // Dark lab overlay
        this.labOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0).setDepth(30);
        this.tweens.add({ targets: this.labOverlay, alpha: 0.84, duration: 380 });

        // Main microscope view container (centered)
        this.microscopeViewContainer = this.add.container(width / 2, height / 2);
        this.microscopeViewContainer.setDepth(35).setAlpha(0).setScale(0.82);
        this.tweens.add({ targets: this.microscopeViewContainer, alpha: 1, scale: 1, duration: 380, ease: 'Back.easeOut' });

        // ── Layout constants ──
        // Left panel: circular viewport
        const vpX = -410;  // viewport center X (relative to container)
        const vpY = 10;    // viewport center Y
        const vpR = 270;   // viewport radius
        // Right panel: controls
        const panelX  = 330;  // panel center X
        const panelW  = 700;  // panel width
        const panelH  = 880;  // panel height
        const panelL  = panelX - panelW / 2;  // panel left edge  = -20
        const panelT  = -panelH / 2;          // panel top edge   = -440

        // ── LEFT PANEL: Circular viewport ──
        const viewBg = this.add.graphics();
        viewBg.fillStyle(0x080810, 1);
        viewBg.fillCircle(vpX, vpY, vpR);
        viewBg.lineStyle(12, 0x1A1A2A, 1);
        viewBg.strokeCircle(vpX, vpY, vpR);
        viewBg.lineStyle(4, 0x2A3A55, 1);
        viewBg.strokeCircle(vpX, vpY, vpR - 14);

        // Crosshair / reticle (centered on viewport)
        const reticle = this.add.graphics();
        reticle.lineStyle(1, 0x334466, 0.35);
        reticle.beginPath(); reticle.moveTo(vpX - vpR + 8, vpY); reticle.lineTo(vpX + vpR - 8, vpY); reticle.strokePath();
        reticle.beginPath(); reticle.moveTo(vpX, vpY - vpR + 8); reticle.lineTo(vpX, vpY + vpR - 8); reticle.strokePath();
        reticle.strokeCircle(vpX, vpY, 72);
        reticle.strokeCircle(vpX, vpY, 144);
        reticle.strokeCircle(vpX, vpY, 216);

        // "Microscope" label above viewport
        const microscopeLabel = this.add.text(vpX, vpY - vpR - 30, '🔬  MICROSCOPE VIEW', {
            fontSize: '20px', fontFamily: 'Arial Black',
            color: '#88AACC', stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5);

        this.microscopeViewContainer.add([viewBg, reticle, microscopeLabel]);

        // Organism graphic — positioned at viewport center, scaled to fit inside
        this.currentOrganismGraphic = this.add.graphics();
        this.currentOrganismGraphic.x = vpX;
        this.currentOrganismGraphic.y = vpY;
        this.currentOrganismGraphic.setScale((vpR - 8) / 300);
        this.microscopeViewContainer.add(this.currentOrganismGraphic);

        // ── RIGHT PANEL: dark background ──
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x06060F, 0.96);
        panelBg.fillRoundedRect(panelL, panelT, panelW, panelH, 20);
        panelBg.lineStyle(2, 0x2A3A5A, 0.9);
        panelBg.strokeRoundedRect(panelL, panelT, panelW, panelH, 20);
        this.microscopeViewContainer.add(panelBg);

        // Panel header band
        const headerBg = this.add.graphics();
        headerBg.fillStyle(0x112244, 0.85);
        headerBg.fillRoundedRect(panelL, panelT, panelW, 72, { tl: 20, tr: 20, bl: 0, br: 0 });
        this.microscopeViewContainer.add(headerBg);

        const headerText = this.add.text(panelX, panelT + 36, 'SPECIMEN ANALYSIS', {
            fontSize: '21px', fontFamily: 'Arial Black',
            color: '#88CCFF', stroke: '#001133', strokeThickness: 3
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(headerText);

        // ── Section: Select dish ──
        const dishSectionLabel = this.add.text(panelX, panelT + 96, 'SELECT SAMPLE DISH', {
            fontSize: '13px', fontFamily: 'Arial Black', color: '#4466AA',
            letterSpacing: 2
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(dishSectionLabel);

        // Dish selector row
        this.createDishSelector(panelX, panelT + 170);

        // Divider
        const div1 = this.add.graphics();
        div1.lineStyle(1, 0x1A2A44, 1);
        div1.beginPath();
        div1.moveTo(panelL + 30, panelT + 240); div1.lineTo(panelL + panelW - 30, panelT + 240);
        div1.strokePath();
        this.microscopeViewContainer.add(div1);

        // ── Section: Organism identity ──
        const identLabel = this.add.text(panelX, panelT + 268, 'ORGANISM UNDER EXAMINATION', {
            fontSize: '13px', fontFamily: 'Arial Black', color: '#4466AA',
            letterSpacing: 1
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(identLabel);

        this.organismNameText = this.add.text(panelX, panelT + 316, '', {
            fontSize: '36px', fontFamily: 'Arial Black',
            color: '#88CCFF', stroke: '#000C22', strokeThickness: 5
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(this.organismNameText);

        // Divider
        const div2 = this.add.graphics();
        div2.lineStyle(1, 0x1A2A44, 1);
        div2.beginPath();
        div2.moveTo(panelL + 30, panelT + 360); div2.lineTo(panelL + panelW - 30, panelT + 360);
        div2.strokePath();
        this.microscopeViewContainer.add(div2);

        // ── Section: Classification ──
        const classifyLabel = this.add.text(panelX, panelT + 390, 'CLASSIFY THIS ORGANISM', {
            fontSize: '13px', fontFamily: 'Arial Black', color: '#4466AA',
            letterSpacing: 2
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(classifyLabel);

        // Identification buttons
        this.createIdentificationButtons(panelX, panelT + 466);

        // Divider before feedback
        const div3 = this.add.graphics();
        div3.lineStyle(1, 0x1A2A44, 1);
        div3.beginPath();
        div3.moveTo(panelL + 30, panelT + 530); div3.lineTo(panelL + panelW - 30, panelT + 530);
        div3.strokePath();
        this.microscopeViewContainer.add(div3);

        // ── Back button (top-left of screen) ──
        const backBtn = this.add.text(
            -width / 2 + 80, -height / 2 + 38,
            '← Back to Lab', {
                fontSize: '20px', fontFamily: 'Arial Black',
                color: '#FFD700', stroke: '#000', strokeThickness: 3,
                backgroundColor: '#00000099',
                padding: { x: 14, y: 8 }
            }
        ).setOrigin(0.5).setInteractive({ cursor: 'pointer' });

        backBtn.on('pointerover', () => this.tweens.add({ targets: backBtn, scale: 1.06, duration: 100 }));
        backBtn.on('pointerout',  () => this.tweens.add({ targets: backBtn, scale: 1.0,  duration: 100 }));
        backBtn.on('pointerdown', () => {
            if (this.inMicroscopeView) this.exitMicroscopeView();
        });
        this.microscopeViewContainer.add(backBtn);

        // Show first organism
        this.showOrganism(0);
    }

    createDishSelector(panelCenterX, dishY) {
        // 5 dishes evenly spaced, centered on panelCenterX
        const spacing    = 100;
        const startX     = panelCenterX - spacing * 2;
        const agarColors = [0xFFEEDD, 0xDDEEFF, 0xEEFFDD, 0xFFDDEE, 0xDDDDFF];
        const dishLabels = ['E. coli', 'Lacto.', 'Salm.', 'Penic.', 'Staph.'];

        this.dishButtons = [];

        this.organisms.forEach((_org, i) => {
            const bx = startX + i * spacing;
            const dc = this.add.container(bx, dishY);

            const dishBg = this.add.graphics();
            dishBg.fillStyle(0x1A1A2E, 1);
            dishBg.fillCircle(0, 0, 36);
            dishBg.lineStyle(3, 0x3A3A55, 1);
            dishBg.strokeCircle(0, 0, 36);

            const agar = this.add.graphics();
            agar.fillStyle(agarColors[i], 0.75);
            agar.fillCircle(0, 0, 26);

            // Organism abbreviation below dish
            const numLabel = this.add.text(0, 46, dishLabels[i], {
                fontSize: '12px', fontFamily: 'Arial Black',
                color: '#667799', stroke: '#000', strokeThickness: 1
            }).setOrigin(0.5);

            dc.add([dishBg, agar, numLabel]);
            dc.setInteractive(new Phaser.Geom.Circle(0, 0, 38), Phaser.Geom.Circle.Contains);
            dc.input.cursor = 'pointer';

            dc.on('pointerover', () => { if (!this.organisms[i].identified || this.currentOrganismIndex !== i) this.tweens.add({ targets: dc, scale: 1.12, duration: 100 }); });
            dc.on('pointerout',  () => this.tweens.add({ targets: dc, scale: 1.0, duration: 100 }));
            dc.on('pointerdown', () => { if (!this.organisms[i].identified) this.showOrganism(i); });

            this.microscopeViewContainer.add(dc);
            this.dishButtons.push({ container: dc, dishBg, agar });
        });

        this.highlightDish(0);
    }

    highlightDish(index) {
        this.dishButtons.forEach((d, i) => {
            d.dishBg.clear();
            if (i === index) {
                d.dishBg.fillStyle(0x1A2A44, 1);
                d.dishBg.fillCircle(0, 0, 36);
                d.dishBg.lineStyle(3, 0x88CCFF, 1);
                d.dishBg.strokeCircle(0, 0, 36);
            } else {
                d.dishBg.fillStyle(0x1A1A2E, 1);
                d.dishBg.fillCircle(0, 0, 36);
                const borderColor = this.organisms[i].identified ? 0x44FF88 : 0x3A3A55;
                d.dishBg.lineStyle(3, borderColor, 1);
                d.dishBg.strokeCircle(0, 0, 36);
            }
        });
    }

    showOrganism(index) {
        this.currentOrganismIndex = index;
        const org = this.organisms[index];

        this.highlightDish(index);

        this.currentOrganismGraphic.clear();
        this.drawOrganism(this.currentOrganismGraphic, org.id);
        this.organismNameText.setText(org.name);

        if (!org.identified) {
            this.beneficialBtn.setVisible(true);
            this.harmfulBtn.setVisible(true);
        } else {
            this.beneficialBtn.setVisible(false);
            this.harmfulBtn.setVisible(false);
        }
    }

    // ─── ORGANISM DRAWINGS ───────────────────────────────────────────────────

    drawOrganism(g, id) {
        switch (id) {
            case 'ecoli':          this.drawEcoli(g);          break;
            case 'lactobacillus':  this.drawLactobacillus(g);  break;
            case 'salmonella':     this.drawSalmonella(g);     break;
            case 'penicillium':    this.drawPenicillium(g);    break;
            case 'staphylococcus': this.drawStaphylococcus(g); break;
        }
    }

    drawEcoli(g) {
        // Rod-shaped bacteria with wavy flagella — scattered
        g.fillStyle(0xFFEEDD, 0.1);
        g.fillCircle(0, 0, 300);

        const positions = [
            [-38, -62, -0.3], [ 82, 28, 0.5],  [-90, 42, 0.8],
            [ 22, 78, -0.2],  [-58, -8, 1.1],  [102, -52, -0.7],
            [ 32, -88, 0.4],  [-108, 68, 0.9], [ 62, 58, -0.5],
        ];
        positions.forEach(([x, y, rot]) => {
            g.save();
            g.translateCanvas(x, y);
            g.rotateCanvas(rot);
            // Rod body
            g.fillStyle(0xFF6644, 0.85);
            g.fillRoundedRect(-22, -9, 44, 18, 9);
            // Flagella
            g.lineStyle(1.5, 0xFF8866, 0.6);
            g.beginPath(); g.moveTo(22, 0); g.lineTo(36, -10); g.lineTo(50, 4); g.lineTo(64, -6); g.strokePath();
            g.beginPath(); g.moveTo(-22, 0); g.lineTo(-36, 10); g.lineTo(-50, -4); g.lineTo(-64, 6); g.strokePath();
            g.restore();
        });
    }

    drawLactobacillus(g) {
        // Chains of short rods
        g.fillStyle(0xDDEEFF, 0.1);
        g.fillCircle(0, 0, 300);

        const chain1 = [[-120, -60], [-65, -78], [-10, -68], [45, -58], [100, -48]];
        const chain2 = [[-100, 18],  [-45,  8],  [ 14,  18], [68,  14], [122,  24]];
        const chain3 = [[ -80, 96],  [-24,  88], [ 36,  98], [90,  93]];

        [chain1, chain2, chain3].forEach((chain, ci) => {
            const angle = [0.1, 0.5, -0.2][ci];
            chain.forEach(([x, y], ri) => {
                g.save();
                g.translateCanvas(x, y);
                g.rotateCanvas(angle + (ri % 2) * 0.15);
                g.fillStyle(0x44CC88, 0.82);
                g.fillRoundedRect(-18, -6, 36, 12, 6);
                g.restore();
            });
            // Chain links
            g.lineStyle(1, 0x22AA66, 0.38);
            for (let i = 0; i < chain.length - 1; i++) {
                const [x1, y1] = chain[i], [x2, y2] = chain[i + 1];
                g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokePath();
            }
        });
    }

    drawSalmonella(g) {
        // Rods with many peritrichous flagella
        g.fillStyle(0xFFEEDD, 0.08);
        g.fillCircle(0, 0, 300);

        const positions = [
            [-58, -80, 0.3], [78, -42, -0.5],  [-18, 42, 0.8],
            [108, 60, 0.2],  [-98, 58, -0.3],  [38, -108, 0.6],
            [-42, 108, -0.8],[70, 108, 0.4],   [-108, -12, 0.9],
        ];
        positions.forEach(([x, y, rot]) => {
            g.save();
            g.translateCanvas(x, y);
            g.rotateCanvas(rot);
            g.fillStyle(0xFF8844, 0.82);
            g.fillRoundedRect(-24, -10, 48, 20, 10);
            // Peritrichous flagella (all sides)
            g.lineStyle(1.5, 0xFFAA66, 0.48);
            for (let f = 0; f < 4; f++) {
                const fy = (f - 1.5) * 5;
                const dir = f % 2 === 0 ? 1 : -1;
                g.beginPath(); g.moveTo(dir * 24, fy); g.lineTo(dir * 38, fy - 8 * dir); g.lineTo(dir * 52, fy + 5); g.lineTo(dir * 66, fy - 7); g.strokePath();
            }
            g.restore();
        });
    }

    drawPenicillium(g) {
        // Conidiophores with branching spore chains
        g.fillStyle(0xDDDDFF, 0.1);
        g.fillCircle(0, 0, 300);

        // Background hyphae
        g.lineStyle(1.5, 0x3355AA, 0.22);
        [[-200, -120, 80, 60], [100, -180, -60, 80], [-60, 100, 140, -80]].forEach(([x1, y1, dx, dy]) => {
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + dx, y1 + dy); g.strokePath();
        });

        const moldCenters = [[-78, -42], [62, -78], [-32, 58], [108, 38], [-118, 78]];
        moldCenters.forEach(([cx, cy]) => {
            // Stalk
            g.lineStyle(3, 0x4466CC, 0.85);
            g.beginPath(); g.moveTo(cx, cy + 52); g.lineTo(cx, cy); g.strokePath();
            // Branches (metulae)
            for (let b = 0; b < 5; b++) {
                const angle = (-Math.PI / 2) + (b - 2) * 0.3;
                const bx = cx + Math.cos(angle) * 26;
                const by = cy + Math.sin(angle) * 26;
                g.lineStyle(2, 0x4466CC, 0.72);
                g.beginPath(); g.moveTo(cx, cy); g.lineTo(bx, by); g.strokePath();
                // Spore chain
                for (let s = 0; s < 4; s++) {
                    const sx = bx + Math.cos(angle) * (s * 10 + 9);
                    const sy = by + Math.sin(angle) * (s * 10 + 9);
                    g.fillStyle(0x6688EE, 0.72 - s * 0.1);
                    g.fillCircle(sx, sy, 7 - s * 0.5);
                }
            }
        });
    }

    drawStaphylococcus(g) {
        // Grape-like clusters of spherical cocci
        g.fillStyle(0xFFDDEE, 0.1);
        g.fillCircle(0, 0, 300);

        const clusters = [
            { cx: -58, cy: -62, count: 9  },
            { cx:  82, cy: -30, count: 7  },
            { cx: -18, cy:  70, count: 10 },
            { cx: 108, cy:  80, count: 6  },
            { cx: -118,cy:  40, count: 8  },
        ];

        clusters.forEach(({ cx, cy, count }) => {
            // Center cell
            g.fillStyle(0xFF88CC, 0.88);
            g.fillCircle(cx, cy, 13);
            g.lineStyle(1, 0xFF44AA, 0.5);
            g.strokeCircle(cx, cy, 13);

            // Surrounding cells
            for (let c = 0; c < count; c++) {
                const ang = (c / count) * Math.PI * 2;
                const r   = 20 + (c % 2) * 8;
                const px  = cx + Math.cos(ang) * r;
                const py  = cy + Math.sin(ang) * r;
                g.fillStyle(0xFF88CC, 0.78);
                g.fillCircle(px, py, 11);
                g.lineStyle(1, 0xFF44AA, 0.38);
                g.strokeCircle(px, py, 11);
                // Highlight
                g.fillStyle(0xFFBBDD, 0.5);
                g.fillCircle(px - 3, py - 3, 4);
            }
        });
    }

    // ─── IDENTIFICATION BUTTONS ───────────────────────────────────────────────

    createIdentificationButtons(panelCenterX, btnY) {
        const gap = 168;

        this.beneficialBtn = this.add.text(panelCenterX - gap, btnY, '✓  BENEFICIAL', {
            fontSize: '24px', fontFamily: 'Arial Black',
            color: '#FFFFFF', stroke: '#003300', strokeThickness: 4,
            backgroundColor: '#1A6630',
            padding: { x: 22, y: 14 }
        }).setOrigin(0.5).setInteractive({ cursor: 'pointer' });

        this.harmfulBtn = this.add.text(panelCenterX + gap, btnY, '✗  HARMFUL', {
            fontSize: '24px', fontFamily: 'Arial Black',
            color: '#FFFFFF', stroke: '#330000', strokeThickness: 4,
            backgroundColor: '#662222',
            padding: { x: 22, y: 14 }
        }).setOrigin(0.5).setInteractive({ cursor: 'pointer' });

        this.beneficialBtn.on('pointerover', () => this.tweens.add({ targets: this.beneficialBtn, scale: 1.06, duration: 100 }));
        this.beneficialBtn.on('pointerout',  () => this.tweens.add({ targets: this.beneficialBtn, scale: 1.0,  duration: 100 }));
        this.harmfulBtn.on('pointerover',    () => this.tweens.add({ targets: this.harmfulBtn,    scale: 1.06, duration: 100 }));
        this.harmfulBtn.on('pointerout',     () => this.tweens.add({ targets: this.harmfulBtn,    scale: 1.0,  duration: 100 }));

        this.beneficialBtn.on('pointerdown', () => this.checkAnswer('beneficial'));
        this.harmfulBtn.on('pointerdown',    () => this.checkAnswer('harmful'));

        this.microscopeViewContainer.add([this.beneficialBtn, this.harmfulBtn]);
    }

    checkAnswer(guess) {
        const org = this.organisms[this.currentOrganismIndex];
        if (org.identified) return;

        const isCorrect = (guess === org.type);

        if (isCorrect) {
            org.identified = true;
            this.identifiedCount++;
            this.updateProgressBar(this.identifiedCount);

            // Mark dish green with checkmark
            const d = this.dishButtons[this.currentOrganismIndex];
            d.dishBg.clear();
            d.dishBg.fillStyle(0x0A2218, 1);
            d.dishBg.fillCircle(0, 0, 36);
            d.dishBg.lineStyle(3, 0x44FF88, 1);
            d.dishBg.strokeCircle(0, 0, 36);
            const check = this.add.text(0, 0, '✓', { fontSize: '28px', color: '#44FF88' }).setOrigin(0.5);
            d.container.add(check);

            this.beneficialBtn.setVisible(false);
            this.harmfulBtn.setVisible(false);

            this.showOrganismFeedback(org, true);
            this.playSound('success_sort');

            if (this.identifiedCount >= this.totalOrganisms) {
                this.time.delayedCall(3200, () => this.playCompletionSequence());
            } else {
                // Advance to next unidentified
                this.time.delayedCall(3200, () => {
                    const next = this.organisms.findIndex(o => !o.identified);
                    if (next !== -1) {
                        this.hideFeedback();
                        this.showOrganism(next);
                    }
                });
            }
        } else {
            // Wrong — shake the button
            this.showOrganismFeedback(org, false);
            const wrongBtn = guess === 'beneficial' ? this.beneficialBtn : this.harmfulBtn;
            this.tweens.add({ targets: wrongBtn, x: wrongBtn.x - 10, duration: 55, yoyo: true, repeat: 5, ease: 'Linear' });
            this.time.delayedCall(2600, () => this.hideFeedback());
        }
    }

    showOrganismFeedback(org, correct) {
        if (this.feedbackBox) { this.feedbackBox.destroy(); this.feedbackBox = null; }

        // Positioned in the right panel below the classification buttons
        const panelX  = 330;
        const feedY   = 200;   // final resting Y (relative to container center)
        const slideY  = 228;   // starting Y for slide-in

        this.feedbackBox = this.add.container(panelX, slideY);

        const bgColor     = correct ? 0x001A0A : 0x1A0000;
        const borderColor = correct ? 0x44FF88 : 0xFF4444;

        const boxBg = this.add.rectangle(0, 0, 640, 165, bgColor, 0.97);
        const boxBorder = this.add.graphics();
        boxBorder.lineStyle(3, borderColor, 1);
        boxBorder.strokeRect(-320, -82, 640, 165);

        const statusIcon = this.add.text(-285, -22, correct ? '✓' : '✗', {
            fontSize: '42px', color: correct ? '#44FF88' : '#FF4444'
        }).setOrigin(0.5);

        const quoteText = this.add.text(-240, -36, `Minion: "${org.minionQuote}"`, {
            fontSize: '15px', fontFamily: 'Arial',
            color: '#FFFFFF', align: 'left',
            wordWrap: { width: 520 }
        }).setOrigin(0, 0);

        const factText = this.add.text(0, 44, org.fact, {
            fontSize: '14px', fontFamily: 'Arial',
            color: correct ? '#88FFBB' : '#FF8888',
            align: 'center', wordWrap: { width: 610 }
        }).setOrigin(0.5);

        this.feedbackBox.add([boxBg, boxBorder, statusIcon, quoteText, factText]);
        this.microscopeViewContainer.add(this.feedbackBox);
        this.feedbackBox.setDepth(42).setAlpha(0);

        this.tweens.add({ targets: this.feedbackBox, alpha: 1, y: feedY, duration: 280, ease: 'Power2' });
    }

    hideFeedback() {
        if (!this.feedbackBox) return;
        this.tweens.add({
            targets: this.feedbackBox, alpha: 0, duration: 200,
            onComplete: () => {
                if (this.feedbackBox) { this.feedbackBox.destroy(); this.feedbackBox = null; }
            }
        });
    }

    exitMicroscopeView() {
        this.inMicroscopeView = false;
        this.tweens.add({ targets: [this.microscopeViewContainer, this.labOverlay], alpha: 0, duration: 400 });
        this.time.delayedCall(420, () => {
            if (this.microscopeViewContainer) { this.microscopeViewContainer.destroy(); this.microscopeViewContainer = null; }
            if (this.labOverlay) { this.labOverlay.destroy(); this.labOverlay = null; }
        });
    }

    // ─── COMPLETION SEQUENCE ─────────────────────────────────────────────────

    playCompletionSequence() {
        this.inMicroscopeView = false;

        // Fade out microscope view
        this.tweens.add({ targets: this.microscopeViewContainer, alpha: 0, duration: 600 });
        this.tweens.add({ targets: this.labOverlay, alpha: 0, duration: 600 });

        this.time.delayedCall(650, () => {
            if (this.microscopeViewContainer) { this.microscopeViewContainer.destroy(); this.microscopeViewContainer = null; }
            if (this.labOverlay) { this.labOverlay.destroy(); this.labOverlay = null; }

            // Success star burst
            this.time.delayedCall(600, () => this.showSuccessParticles());

            // Completion dialogue
            this.time.delayedCall(1400, () => this.showCompletionDialogue());
        });
    }

    showSuccessParticles() {
        const { width, height } = this.cameras.main;
        const colors = [0xFFD700, 0x44FF88, 0xFF88CC, 0x88AAFF, 0xFF8844];
        for (let i = 0; i < 32; i++) {
            const px = Phaser.Math.Between(200, width - 200);
            const py = Phaser.Math.Between(150, height - 150);
            const r  = Phaser.Math.Between(5, 13);
            const star = this.add.circle(px, py, r, colors[i % colors.length], 0).setDepth(28);
            this.tweens.add({
                targets: star, alpha: 1, scale: 1.6,
                duration: 280, delay: i * 55, ease: 'Power2',
                onComplete: () => {
                    this.tweens.add({
                        targets: star, alpha: 0, y: py - 70, duration: 650,
                        onComplete: () => star.destroy()
                    });
                }
            });
        }
    }

    showCompletionDialogue() {
        const lines = [
            { speaker: 'Minion', text: "Minion identified ALL organisms! Minion is basically scientist now!" },
            { speaker: 'Minion', text: "Whoever works here... must be PRETTY amazing!" },
            { speaker: 'Minion', text: "Wait... something on this desk look very very familiar..." },
        ];
        this.showDialogueSequence(lines, 0, () => {
            this.time.delayedCall(400, () => this.showTransitionText());
        });
    }

    showTransitionText() {
        const { width, height } = this.cameras.main;

        const text = this.add.text(
            width / 2, height / 2,
            'The mystery deepens...', {
                fontSize: '56px', fontFamily: 'Arial Black',
                color: '#FFD700', stroke: '#000', strokeThickness: 7
            }
        ).setOrigin(0.5).setAlpha(0).setDepth(40);

        this.tweens.add({ targets: text, alpha: 1, scale: 1.15, duration: 480, ease: 'Back.easeOut' });

        this.time.delayedCall(1800, () => this.transitionToScene5());
    }

    transitionToScene5() {
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('Scene5');
        });
    }

    // ─── UTILITIES ────────────────────────────────────────────────────────────

    playSound(key) {
        if (this.cache.audio.exists(key)) {
            this.sound.play(key);
        }
    }
}
