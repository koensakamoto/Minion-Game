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

        // ═══════════════════════════════════════════════
        //  CEILING — institutional drop ceiling tiles
        // ═══════════════════════════════════════════════
        const tileW = 120, tileH = 60;
        const ceilH = 200;
        // Tile faces
        for (let tx = 0; tx < width; tx += tileW) {
            for (let ty = 0; ty < ceilH; ty += tileH) {
                g.fillStyle(0xF0F0EC, 1);
                g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
                // Subtle inner texture
                g.fillStyle(0xE8E8E4, 0.4);
                g.fillRect(tx + 4, ty + 4, tileW - 8, tileH - 8);
            }
        }
        // T-bar grid (ceiling frame rails)
        g.lineStyle(3, 0xC8C8C4, 1);
        for (let tx = 0; tx <= width; tx += tileW) {
            g.beginPath(); g.moveTo(tx, 0); g.lineTo(tx, ceilH); g.strokePath();
        }
        for (let ty = 0; ty <= ceilH; ty += tileH) {
            g.beginPath(); g.moveTo(0, ty); g.lineTo(width, ty); g.strokePath();
        }
        // T-bar shadow (gives rails a 3D raised look)
        g.lineStyle(1, 0xB0B0AC, 0.7);
        for (let tx = 0; tx <= width; tx += tileW) {
            g.beginPath(); g.moveTo(tx + 2, 0); g.lineTo(tx + 2, ceilH); g.strokePath();
        }
        for (let ty = 0; ty <= ceilH; ty += tileH) {
            g.beginPath(); g.moveTo(0, ty + 2); g.lineTo(width, ty + 2); g.strokePath();
        }

        // Ceiling-to-wall crown shadow
        g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.22, 0.22, 0, 0);
        g.fillRect(0, ceilH - 2, width, 16);

        // ═══════════════════════════════════════════════
        //  WALL — clean pale institutional off-white/sage
        //  (classic lab / hospital wall color)
        // ═══════════════════════════════════════════════
        // Upper wall: light from above fades down
        g.fillGradientStyle(0xEAEEEB, 0xEAEEEB, 0xD6DDD8, 0xD6DDD8, 1);
        g.fillRect(0, 214, width, 506);

        // ── Frosted window (upper-right — between shelves & right wall) ──
        const winX = 1390, winY = 240, winW = 220, winH = 190;
        // Exterior wall reveal (depth around window)
        g.fillStyle(0xC4C8C2, 1);
        g.fillRect(winX - 14, winY - 14, winW + 28, winH + 28);
        // Frame
        g.fillStyle(0xD8DCD4, 1);
        g.fillRect(winX - 8, winY - 8, winW + 16, winH + 16);
        // Glass panes — frosted blue-white (overcast daylight)
        g.fillGradientStyle(0xC8DCF0, 0xD4E8F8, 0xB8CCE4, 0xC4D8F0, 1);
        g.fillRect(winX, winY, winW, winH);
        // Subtle cloud smear highlight
        g.fillStyle(0xE8F4FF, 0.35);
        g.fillRect(winX + 10, winY + 12, winW - 30, 40);
        // Window cross dividers
        g.lineStyle(5, 0xCACEC6, 1);
        g.beginPath(); g.moveTo(winX + winW / 2, winY); g.lineTo(winX + winW / 2, winY + winH); g.strokePath();
        g.beginPath(); g.moveTo(winX, winY + winH / 2); g.lineTo(winX + winW, winY + winH / 2); g.strokePath();
        // Frame inner bevel
        g.lineStyle(2, 0xE8ECE4, 0.8);
        g.strokeRect(winX, winY, winW, winH);
        // Window sill
        g.fillGradientStyle(0xCCCEC8, 0xCCCEC8, 0xB4B6B0, 0xB4B6B0, 1);
        g.fillRect(winX - 14, winY + winH + 8, winW + 28, 14);
        g.lineStyle(1, 0xE0E2DC, 0.7);
        g.beginPath(); g.moveTo(winX - 14, winY + winH + 8); g.lineTo(winX + winW + 14, winY + winH + 8); g.strokePath();
        // Daylight bleed on wall from window
        g.fillGradientStyle(0xD8EEFF, 0xD8EEFF, 0xD8EEFF, 0xD8EEFF, 0.09, 0.09, 0, 0);
        g.fillRect(winX - 60, winY, winW + 120, 300);

        // ── Biohazard awareness poster (upper-left wall) ──
        const pX = 155, pY = 250, pW = 96, pH = 128;
        // Poster backing (slight shadow)
        g.fillStyle(0x000000, 0.12);
        g.fillRect(pX + 3, pY + 3, pW, pH);
        // Poster face
        g.fillStyle(0xFAF6E8, 1);
        g.fillRect(pX, pY, pW, pH);
        // Header bar — yellow warning
        g.fillStyle(0xFFCC00, 1);
        g.fillRect(pX, pY, pW, 24);
        // Header text lines (implied)
        g.fillStyle(0x1A1A00, 1);
        g.fillRect(pX + 10, pY + 7, 52, 5);
        g.fillRect(pX + 10, pY + 15, 38, 4);
        // Biohazard symbol body
        const bx = pX + pW / 2, by = pY + 76;
        g.fillStyle(0xFF6600, 1);
        g.fillCircle(bx, by, 22);
        g.fillStyle(0xFAF6E8, 1);
        g.fillCircle(bx, by, 13);
        g.fillCircle(bx, by, 5);
        // Three lobes
        g.fillStyle(0xFF6600, 1);
        g.fillCircle(bx,      by - 17, 11);
        g.fillCircle(bx - 15, by + 8,  11);
        g.fillCircle(bx + 15, by + 8,  11);
        // Center cutout
        g.fillStyle(0xFAF6E8, 1);
        g.fillCircle(bx, by, 7);
        // Footer text lines
        g.fillStyle(0xB8A888, 0.7);
        g.fillRect(pX + 10, pY + 106, pW - 20, 4);
        g.fillRect(pX + 14, pY + 114, pW - 28, 4);
        // Poster border
        g.lineStyle(1, 0xC8C0A0, 1);
        g.strokeRect(pX, pY, pW, pH);
        // Tape on corners (masking tape look)
        g.fillStyle(0xFFFFCC, 0.6);
        g.fillRect(pX - 4, pY - 6, 20, 8);
        g.fillRect(pX + pW - 16, pY - 6, 20, 8);

        // ── Emergency eyewash station marker (green sign, right wall) ──
        const eX = width - 110, eY = 300;
        g.fillStyle(0x228822, 1);
        g.fillRect(eX, eY, 72, 44);
        g.fillStyle(0x00CC00, 0.3);
        g.fillRect(eX + 2, eY + 2, 68, 20);
        // Eye icon
        g.fillStyle(0xFFFFFF, 1);
        g.fillEllipse(eX + 22, eY + 22, 24, 14);
        g.fillStyle(0x228822, 1);
        g.fillCircle(eX + 22, eY + 22, 5);
        // Water droplets
        g.fillStyle(0x88DDFF, 1);
        g.fillCircle(eX + 22, eY + 34, 3);
        g.fillCircle(eX + 16, eY + 36, 2);
        g.fillCircle(eX + 28, eY + 36, 2);
        // Text lines
        g.fillStyle(0xFFFFFF, 0.9);
        g.fillRect(eX + 46, eY + 12, 20, 3);
        g.fillRect(eX + 46, eY + 18, 20, 3);
        g.fillRect(eX + 46, eY + 24, 14, 3);
        g.lineStyle(1, 0x116611, 1);
        g.strokeRect(eX, eY, 72, 44);

        // ═══════════════════════════════════════════════
        //  WAINSCOTING — raised panel molding
        // ═══════════════════════════════════════════════
        g.fillStyle(0xC0C8CA, 1);
        g.fillRect(0, 720, width, 32);
        g.lineStyle(2, 0xD8E0E2, 1);
        g.beginPath(); g.moveTo(0, 720); g.lineTo(width, 720); g.strokePath();
        g.lineStyle(1, 0xA0A8AA, 0.8);
        g.beginPath(); g.moveTo(0, 723); g.lineTo(width, 723); g.strokePath();
        g.lineStyle(2, 0x909899, 1);
        g.beginPath(); g.moveTo(0, 751); g.lineTo(width, 751); g.strokePath();
        g.lineStyle(1, 0xC8D0D2, 0.7);
        g.beginPath(); g.moveTo(0, 748); g.lineTo(width, 748); g.strokePath();

        // ═══════════════════════════════════════════════
        //  BASEBOARD
        // ═══════════════════════════════════════════════
        g.fillGradientStyle(0xA0A6A8, 0xA0A6A8, 0x828888, 0x828888, 1);
        g.fillRect(0, 752, width, 18);
        g.lineStyle(1, 0xBEC4C6, 0.9);
        g.beginPath(); g.moveTo(0, 753); g.lineTo(width, 753); g.strokePath();
        g.lineStyle(1, 0x686E70, 0.9);
        g.beginPath(); g.moveTo(0, 769); g.lineTo(width, 769); g.strokePath();

        // ═══════════════════════════════════════════════
        //  FLOOR — classic lab vinyl checkerboard tile
        // ═══════════════════════════════════════════════
        const floorTile = 110;
        const floorY = 770;
        const fCols = Math.ceil(width / floorTile) + 1;
        const fRows = Math.ceil((height - floorY) / floorTile) + 1;
        for (let row = 0; row < fRows; row++) {
            for (let col = 0; col < fCols; col++) {
                const isLight = (row + col) % 2 === 0;
                g.fillStyle(isLight ? 0xECECE8 : 0xD8D8D4, 1);
                g.fillRect(col * floorTile, floorY + row * floorTile, floorTile, floorTile);
            }
        }
        // Grout lines
        g.lineStyle(1, 0xBCBCB8, 0.55);
        for (let fx = 0; fx <= width; fx += floorTile) {
            g.beginPath(); g.moveTo(fx, floorY); g.lineTo(fx, height); g.strokePath();
        }
        for (let fy = floorY; fy <= height; fy += floorTile) {
            g.beginPath(); g.moveTo(0, fy); g.lineTo(width, fy); g.strokePath();
        }
        // Floor front shadow (bench base)
        g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.14, 0.14, 0, 0);
        g.fillRect(130, 968, width - 260, 18);

        g.setDepth(0);

        // ═══════════════════════════════════════════════
        //  FLUORESCENT LIGHTS — fixtures + cone beams
        // ═══════════════════════════════════════════════
        for (let lx = 240; lx < width; lx += 480) {
            // Light cone — trapezoid shape, faint warm white
            const coneG = this.add.graphics();
            // Inner bright core cone
            coneG.fillStyle(0xFFFFF0, 0.09);
            coneG.fillPoints([
                { x: lx - 70,  y: 32 },
                { x: lx + 70,  y: 32 },
                { x: lx + 240, y: 760 },
                { x: lx - 240, y: 760 }
            ], true);
            // Outer diffuse halo cone
            coneG.fillStyle(0xFFFFF0, 0.04);
            coneG.fillPoints([
                { x: lx - 100, y: 32 },
                { x: lx + 100, y: 32 },
                { x: lx + 350, y: 760 },
                { x: lx - 350, y: 760 }
            ], true);
            coneG.setDepth(0);

            // Fixture housing
            const fixture = this.add.graphics();
            fixture.fillStyle(0xCCCCC8, 1);
            fixture.fillRect(lx - 92, 6, 184, 26);
            // End caps
            fixture.fillStyle(0xB8B8B4, 1);
            fixture.fillRect(lx - 92, 6, 10, 26);
            fixture.fillRect(lx + 82, 6, 10, 26);
            // Bulb tube
            fixture.fillStyle(0xFFFFF8, 1);
            fixture.fillRect(lx - 82, 9, 164, 18);
            // Fixture frame
            fixture.lineStyle(1, 0xAAAAAA, 1);
            fixture.strokeRect(lx - 92, 6, 184, 26);
            fixture.setDepth(1);

            // Animated flicker glow
            const glow = this.add.rectangle(lx, 18, 162, 16, 0xFFFFCC, 0.32).setDepth(1);
            this.tweens.add({
                targets: glow, alpha: 0.10,
                duration: 2800 + lx * 0.5, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        }

        // ═══════════════════════════════════════════════
        //  VIGNETTE (corners/edges darken)
        // ═══════════════════════════════════════════════
        const vig = this.add.graphics();
        vig.fillStyle(0x000000, 0.20);
        vig.fillRect(0, 0, 140, height);
        vig.fillRect(width - 140, 0, 140, height);
        // Top corner darkening
        vig.fillStyle(0x000000, 0.10);
        vig.fillRect(0, 0, width, 30);
        vig.setDepth(0);
    }

    // ─── LAB BENCH ───────────────────────────────────────────────────────────

    createLabBench() {
        const { width } = this.cameras.main;
        const g = this.add.graphics();

        // ── Backsplash (back wall strip behind bench top) ──
        g.fillGradientStyle(0xC8C8CC, 0xC8C8CC, 0xB0B0B4, 0xB0B0B4, 1);
        g.fillRect(110, 730, width - 220, 30);
        g.lineStyle(1, 0xA0A0A4, 0.8);
        g.strokeRect(110, 730, width - 220, 30);

        // ── Bench top surface (lighter epoxy-resin lab gray) ──
        g.fillGradientStyle(0xD4D4D8, 0xD4D4D8, 0xBCBCC0, 0xBCBCC0, 1);
        g.fillRect(110, 758, width - 220, 38);

        // Top surface highlight line
        g.lineStyle(2, 0xE8E8EC, 0.9);
        g.beginPath(); g.moveTo(110, 759); g.lineTo(width - 110, 759); g.strokePath();

        // Reflection strip
        g.fillStyle(0xE0E0E4, 0.5);
        g.fillRect(120, 761, width - 240, 8);

        // ── Surface front edge (gives thickness) ──
        g.fillGradientStyle(0xA8A8AC, 0xA8A8AC, 0x909094, 0x909094, 1);
        g.fillRect(110, 796, width - 220, 10);
        g.lineStyle(1, 0x808084, 0.8);
        g.strokeRect(110, 796, width - 220, 10);

        // ── Bench front panel ──
        g.fillGradientStyle(0x3C3C44, 0x3C3C44, 0x2C2C34, 0x2C2C34, 1);
        g.fillRect(110, 806, width - 220, 162);

        // Horizontal seam lines dividing the panel
        g.lineStyle(1, 0x505058, 0.6);
        for (const sy of [860, 914]) {
            g.beginPath(); g.moveTo(118, sy); g.lineTo(width - 118, sy); g.strokePath();
        }

        // Vertical seam lines
        g.lineStyle(1, 0x484850, 0.5);
        for (const sx of [width / 2 - 140, width / 2 + 140]) {
            g.beginPath(); g.moveTo(sx, 806); g.lineTo(sx, 968); g.strokePath();
        }

        // ── Bench legs ──
        g.fillStyle(0x28282E, 1);
        for (const lx of [220, width - 220]) {
            g.fillRect(lx - 20, 806, 40, 162);
        }
        for (const lx of [width / 2 - 140, width / 2 + 140]) {
            g.fillRect(lx - 16, 806, 32, 162);
        }

        // ── Left drawer bank ──
        g.fillStyle(0x383840, 1);
        g.fillRect(340, 814, 290, 140);
        for (let di = 0; di < 3; di++) {
            const dy = 822 + di * 43;
            // Drawer face
            g.fillGradientStyle(0x48484E, 0x48484E, 0x3E3E46, 0x3E3E46, 1);
            g.fillRect(348, dy, 274, 37);
            g.lineStyle(1, 0x606068, 0.8);
            g.strokeRect(348, dy, 274, 37);
            // Bar-style handle
            g.fillStyle(0x9A9AA2, 1);
            g.fillRect(445, dy + 15, 80, 7);
            g.lineStyle(1, 0xB8B8C0, 0.9);
            g.strokeRect(445, dy + 15, 80, 7);
        }

        // ── Right cabinet bank ──
        const rx = width - 340 - 290;
        g.fillStyle(0x383840, 1);
        g.fillRect(rx, 814, 290, 140);
        // Two cabinet doors
        for (let ci = 0; ci < 2; ci++) {
            const cdx = rx + 8 + ci * 139;
            g.fillGradientStyle(0x48484E, 0x48484E, 0x3E3E46, 0x3E3E46, 1);
            g.fillRect(cdx, 822, 131, 124);
            g.lineStyle(1, 0x606068, 0.8);
            g.strokeRect(cdx, 822, 131, 124);
            // Bar-style handle (vertical on cabinet doors)
            g.fillStyle(0x9A9AA2, 1);
            g.fillRect(cdx + 60, 868, 11, 36);
            g.lineStyle(1, 0xB8B8C0, 0.9);
            g.strokeRect(cdx + 60, 868, 11, 36);
        }

        // ── Toe-kick strip at base ──
        g.fillStyle(0x1E1E24, 1);
        g.fillRect(130, 960, width - 260, 8);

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

        // Petri dishes — realistic lab specimens
        // Each dish uses scientifically accurate agar media + colony morphology
        const dishPositions = [
            // E. coli on LB agar: warm cream broth agar, small off-white circular colonies
            { x: 740,  y: 748, agar: 0xF0E2B0, agarDark: 0xC8B870, colonyColor: 0xFAF4DC, colonyAlpha: 0.9, colonies: 'ecoli'   },
            // Lactobacillus on MRS agar: pale rose agar, tiny punctate white colonies
            { x: 860,  y: 750, agar: 0xF5DDD0, agarDark: 0xC8A898, colonyColor: 0xFFF8F0, colonyAlpha: 0.85, colonies: 'lacto'   },
            // Salmonella on XLD agar: rose-pink agar with characteristic black-centered colonies
            { x: 980,  y: 748, agar: 0xE8A8A8, agarDark: 0xB87070, colonyColor: 0xFFDDDD, colonyAlpha: 0.9, colonies: 'salmon'  },
            // Penicillium on PDA: cream agar, blue-green powdery mold with white margin
            { x: 1100, y: 750, agar: 0xECE8D0, agarDark: 0xB8B490, colonyColor: 0x4A8C90, colonyAlpha: 1.0, colonies: 'penici'  },
            // S. aureus on blood agar: deep red agar, golden glistening colonies + clearing halos
            { x: 1220, y: 748, agar: 0xAA2828, agarDark: 0x771818, colonyColor: 0xE8B800, colonyAlpha: 1.0, colonies: 'staph'   },
        ];
        dishPositions.forEach(d => {
            const rw = 52;   // half-width
            const rh = 30;   // half-height — rounder for realism
            const cx = d.x, cy = d.y;

            // ── 1. Soft drop shadow ──────────────────────────────────────────
            g.fillStyle(0x000000, 0.22);
            g.fillEllipse(cx + 4, cy + rh + 6, rw * 2 + 16, 16);
            g.fillStyle(0x000000, 0.10);
            g.fillEllipse(cx + 6, cy + rh + 9, rw * 2 + 28, 12);

            // ── 2. Lid outer edge (slightly larger than base, translucent plastic) ──
            g.fillStyle(0xDDDDEE, 0.7);
            g.fillEllipse(cx, cy - 2, rw * 2 + 14, rh * 2 + 14);
            g.lineStyle(1, 0xBBBBCC, 0.9);
            g.strokeEllipse(cx, cy - 2, rw * 2 + 14, rh * 2 + 14);

            // ── 3. Dish wall — dark outer ring shows wall thickness ──────────
            g.fillStyle(0x999999, 0.6);
            g.fillEllipse(cx, cy, rw * 2 + 8, rh * 2 + 8);

            // ── 4. Dish wall inner face — lighter, shows depth ────────────────
            g.fillStyle(0xCCCCCC, 0.5);
            g.fillEllipse(cx, cy, rw * 2 + 3, rh * 2 + 3);

            // ── 5. Agar surface ──────────────────────────────────────────────
            g.fillStyle(d.agar, 1);
            g.fillEllipse(cx, cy, rw * 2, rh * 2);

            // ── 6. Agar meniscus — dark ring at edge where gel meets glass ───
            g.lineStyle(4, d.agarDark, 0.55);
            g.strokeEllipse(cx, cy, rw * 2 - 2, rh * 2 - 2);
            g.lineStyle(2, d.agarDark, 0.3);
            g.strokeEllipse(cx, cy, rw * 2 - 6, rh * 2 - 6);

            // ── 7. Bacterial colonies ────────────────────────────────────────
            g.fillStyle(d.colonyColor, d.colonyAlpha);

            if (d.colonies === 'ecoli') {
                // E. coli — many small, distinct circular colonies scattered across plate
                const pts = [[-28,-8],[20,-14],[-6,-18],[32,4],[14,16],[-22,12],[4,4],
                             [-14,-2],[26,-6],[-34,2],[8,-10],[22,10],[-18,18],[0,-22]];
                pts.forEach(([ox, oy]) => {
                    g.fillCircle(cx + ox * 0.88, cy + oy * 0.72, 3.5);
                    // Slight shadow edge on each colony for 3D look
                    g.fillStyle(d.agarDark, 0.25);
                    g.fillCircle(cx + ox * 0.88 + 1, cy + oy * 0.72 + 1, 3.5);
                    g.fillStyle(d.colonyColor, d.colonyAlpha);
                });
            } else if (d.colonies === 'lacto') {
                // Lactobacillus — tiny punctate colonies, very small and dense
                const pts = [[-30,-6],[24,-12],[-8,-20],[34,2],[16,14],[-24,10],[2,6],
                             [-16,0],[28,-8],[-36,4],[10,-12],[20,12],[-10,20],[-2,-16],
                             [38,-2],[12,4],[-28,16],[6,-4],[30,8],[-18,-14]];
                pts.forEach(([ox, oy]) => g.fillCircle(cx + ox * 0.88, cy + oy * 0.72, 2));
            } else if (d.colonies === 'salmon') {
                // Salmonella on XLD — pink colonies with jet-black H2S centers
                const pts = [[-24,-6],[18,-14],[0,-4],[28,6],[10,18],[-18,14],[-8,-16],[22,-2]];
                pts.forEach(([ox, oy]) => {
                    // Pink colony body
                    g.fillStyle(0xFFCCCC, 0.95);
                    g.fillCircle(cx + ox * 0.88, cy + oy * 0.72, 5);
                    // Black H2S precipitate center (characteristic of Salmonella)
                    g.fillStyle(0x111111, 0.9);
                    g.fillCircle(cx + ox * 0.88, cy + oy * 0.72, 2.2);
                    g.fillStyle(d.colonyColor, d.colonyAlpha);
                });
            } else if (d.colonies === 'penici') {
                // Penicillium — large central mold colony, blue-green powdery center, white margin
                // White outer margin (mycelium)
                g.fillStyle(0xF5F0E0, 0.9);
                g.fillEllipse(cx, cy, rw * 1.3, rh * 1.3);
                // Blue-green conidial zone
                g.fillStyle(0x3A7A80, 0.85);
                g.fillEllipse(cx, cy, rw * 1.0, rh * 1.0);
                // Darker blue-green center (sporulating mass)
                g.fillStyle(0x1A5055, 1.0);
                g.fillEllipse(cx, cy, rw * 0.6, rh * 0.6);
                // Powdery texture dots
                g.fillStyle(0x5AACB2, 0.6);
                for (let i = 0; i < 14; i++) {
                    const a = (i / 14) * Math.PI * 2;
                    g.fillCircle(cx + Math.cos(a) * 22 * 0.88, cy + Math.sin(a) * 22 * 0.72, 3);
                }
                // Radial growth lines (hyphae direction)
                g.lineStyle(1, 0x2A6065, 0.4);
                for (let i = 0; i < 12; i++) {
                    const a = (i / 12) * Math.PI * 2;
                    g.beginPath();
                    g.moveTo(cx + Math.cos(a) * 8 * 0.88,  cy + Math.sin(a) * 8 * 0.72);
                    g.lineTo(cx + Math.cos(a) * 32 * 0.88, cy + Math.sin(a) * 32 * 0.72);
                    g.strokePath();
                }
            } else if (d.colonies === 'staph') {
                // S. aureus on blood agar — golden glistening colonies + beta-hemolysis clearing halos
                const pts = [[-24,-8],[20,-12],[0,-2],[26,8],[8,18],[-18,12],[36,-4],[-8,-18]];
                pts.forEach(([ox, oy]) => {
                    const bx = cx + ox * 0.88, by = cy + oy * 0.72;
                    // Hemolysis halo (clearing zone in blood agar — lighter red)
                    g.fillStyle(0xCC5555, 0.6);
                    g.fillCircle(bx, by, 9);
                    // Golden colony
                    g.fillStyle(0xE8B800, 1.0);
                    g.fillCircle(bx, by, 5);
                    // Specular shine on colony
                    g.fillStyle(0xFFEE66, 0.8);
                    g.fillCircle(bx - 1.5, by - 1.5, 2);
                });
            }

            // ── 8. Lid edge inner shadow (reinforces the lid sitting on base) ─
            g.lineStyle(2, 0x888888, 0.3);
            g.strokeEllipse(cx, cy - 2, rw * 2 + 8, rh * 2 + 8);

            // ── 9. Glass lid specular highlight ──────────────────────────────
            // Large soft glare blob (top-left)
            g.fillStyle(0xFFFFFF, 0.18);
            g.fillEllipse(cx - rw * 0.38, cy - rh * 0.52, rw * 0.7, rh * 0.55);
            // Small sharp specular spot
            g.fillStyle(0xFFFFFF, 0.7);
            g.fillEllipse(cx - rw * 0.44, cy - rh * 0.58, rw * 0.18, rh * 0.14);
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
        const clkX = width - 165, clkY = 278, clkR = 44;
        // Drop shadow
        g.fillStyle(0x000000, 0.18);
        g.fillCircle(clkX + 3, clkY + 4, clkR + 3);
        // Outer bezel (dark ring)
        g.fillStyle(0x2a2a2a, 1);
        g.fillCircle(clkX, clkY, clkR + 5);
        // Bezel highlight ring
        g.lineStyle(2, 0x888888, 0.6);
        g.strokeCircle(clkX, clkY, clkR + 4);
        // Clock face (cream white)
        g.fillStyle(0xFFFAF0, 1);
        g.fillCircle(clkX, clkY, clkR);
        // Face inner shadow ring
        g.lineStyle(1.5, 0xcccccc, 0.5);
        g.strokeCircle(clkX, clkY, clkR - 2);
        // Hour tick marks
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const isHour = (i % 3 === 0);
            const innerR = isHour ? clkR - 10 : clkR - 7;
            const outerR = clkR - 3;
            const x1 = clkX + Math.cos(angle) * innerR;
            const y1 = clkY + Math.sin(angle) * innerR;
            const x2 = clkX + Math.cos(angle) * outerR;
            const y2 = clkY + Math.sin(angle) * outerR;
            g.lineStyle(isHour ? 2.5 : 1.5, isHour ? 0x222222 : 0x888888, 1);
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokePath();
        }
        // Hour hand (pointing to 12)
        g.lineStyle(3.5, 0x111111, 1);
        g.beginPath(); g.moveTo(clkX, clkY); g.lineTo(clkX, clkY - clkR * 0.58); g.strokePath();
        // Minute hand (pointing to 3)
        g.lineStyle(2.5, 0x333333, 1);
        g.beginPath(); g.moveTo(clkX, clkY); g.lineTo(clkX + clkR * 0.72, clkY); g.strokePath();
        // Second hand (pointing to ~6, decorative red)
        g.lineStyle(1.5, 0xDD2222, 1);
        g.beginPath(); g.moveTo(clkX, clkY - clkR * 0.15); g.lineTo(clkX, clkY + clkR * 0.68); g.strokePath();
        // Center cap
        g.fillStyle(0x111111, 1);
        g.fillCircle(clkX, clkY, 4);
        g.fillStyle(0xDD2222, 1);
        g.fillCircle(clkX, clkY, 2.5);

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

        // ── STICKY NOTES ── 2-column triangle layout on right half of board
        // Board right region: x ~ 465–635, y ~ 385–555 (above safety strip)
        const notes = [
            { x: cx + 18,  y: cy - 55, color: 0xFFEE88, lines: ['Lab Hrs:', '8am–5pm'],  rot: -0.06 },
            { x: cx + 110, y: cy - 48, color: 0xAAEEAA, lines: ['Sample', 'prep TBD'],   rot:  0.07 },
            { x: cx + 62,  y: cy + 42, color: 0xFFBBAA, lines: ['Safety', 'first!'],     rot: -0.04 },
        ];
        notes.forEach(n => {
            const ng = this.add.graphics();
            ng.setDepth(4);
            // Drop shadow
            ng.fillStyle(0x000000, 0.15);
            ng.fillRect(-36, -28, 76, 66);
            // Note body
            ng.fillStyle(n.color, 0.95);
            ng.fillRect(-38, -30, 76, 66);
            // Top fold highlight (simulates paper top edge)
            ng.fillStyle(0xFFFFFF, 0.3);
            ng.fillRect(-38, -30, 76, 5);
            // Bottom-right fold corner shadow
            ng.fillStyle(0x000000, 0.12);
            ng.fillTriangle(18, 12, 38, 12, 38, 36);
            // Push pin needle
            ng.fillStyle(0x888888, 1);
            ng.fillRect(-1, -36, 2, 9);
            // Push pin head
            ng.fillStyle(0x2244BB, 1);
            ng.fillCircle(0, -38, 6);
            ng.fillStyle(0x6688EE, 0.55);
            ng.fillCircle(-1.5, -41, 2.5);
            ng.setPosition(n.x, n.y);
            ng.setRotation(n.rot);
        });

        g.setDepth(4);

        // Sticky note text (rotated to match each note's tilt)
        notes.forEach(n => {
            this.add.text(n.x, n.y + 6, n.lines.join('\n'), {
                fontSize: '13px', fontFamily: 'Arial', color: '#333333',
                align: 'center', lineSpacing: 4
            }).setOrigin(0.5).setRotation(n.rot).setDepth(5);
        });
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

        // Pulsing glow hint — centered on the microscope body
        const glow = this.add.circle(-6, -165, 125, 0xFFDD44, 0.1);
        this.microscopeGlow = glow;
        this.tweens.add({
            targets: glow, alpha: 0.04, scale: 1.18,
            duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // Invisible hit zone — covers full height including binocular top
        const hit = this.add.rectangle(0, -160, 240, 340, 0x000000, 0);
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
        // White/silver modern lab microscope — high contrast so it reads clearly.
        // Color palette: body = white/light-gray, accent = teal, shadows = mid-gray.
        const W  = 0xF2F4F6;   // main body white
        const WS = 0xD4D8DD;   // body shadow side
        const WD = 0xB8BCC2;   // body dark underside / recesses
        const AC = 0x3AAFCC;   // teal accent (knobs, collar rings)
        const ACD= 0x2288AA;   // teal dark
        const DK = 0x2A2E34;   // very dark gray for lens glass / apertures
        const SH = 0x000000;   // shadow

        const tx = ox - 6;    // body tube / eyepiece center
        const ax = ox + 18;   // arm pillar center

        // ── SHADOW ────────────────────────────────────────────────────────────
        g.fillStyle(SH, 0.28);
        g.fillEllipse(ox, oy + 10, 160, 18);

        // ── BASE ──────────────────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRoundedRect(ox - 74, oy - 22, 148, 30, 10);
        g.fillStyle(W, 1);
        g.fillRoundedRect(ox - 72, oy - 21, 144, 20, 8);
        g.fillStyle(WS, 1);
        g.fillRoundedRect(ox - 70, oy - 21, 140, 9, 6);  // top highlight band
        // Rubber feet bumps
        g.fillStyle(0x444A52, 1);
        g.fillRoundedRect(ox - 66, oy + 4, 22, 7, 3);
        g.fillRoundedRect(ox + 44, oy + 4, 22, 7, 3);

        // ── ILLUMINATOR (LED condenser in base) ───────────────────────────────
        g.fillStyle(WD, 1);
        g.fillCircle(tx, oy - 8, 20);
        g.fillStyle(0x1A3A55, 1);
        g.fillCircle(tx, oy - 8, 14);
        g.fillStyle(0x2B6AB0, 0.9);
        g.fillCircle(tx, oy - 8, 9);
        g.fillStyle(0x66AAEE, 1);
        g.fillCircle(tx, oy - 8, 5);
        g.fillStyle(0xCCEEFF, 1);
        g.fillCircle(tx, oy - 8, 2.5);
        // Light beam suggestion
        g.fillStyle(0x88BBFF, 0.07);
        g.fillTriangle(tx - 12, oy - 20, tx + 12, oy - 20, tx, oy - 160);

        // ── ARM PILLAR ────────────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRect(ax - 15, oy - 262, 30, 245);
        g.fillStyle(W, 1);
        g.fillRect(ax - 13, oy - 262, 16, 245);  // lit face
        g.fillStyle(WS, 1);
        g.fillRect(ax - 13, oy - 262, 6, 245);   // highlight strip
        // Arm-base bracket
        g.fillStyle(WD, 1);
        g.fillRoundedRect(ax - 20, oy - 36, 52, 26, 7);
        g.fillStyle(W, 1);
        g.fillRoundedRect(ax - 18, oy - 35, 36, 12, 5);

        // ── C-ARM HORIZONTAL BRIDGE ───────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRoundedRect(tx - 18, oy - 272, (ax + 18) - (tx - 18), 32, 10);
        g.fillStyle(W, 1);
        g.fillRoundedRect(tx - 16, oy - 271, (ax + 14) - (tx - 16), 13, 7);
        g.fillStyle(WS, 1);
        g.fillRoundedRect(tx - 16, oy - 245, (ax + 16) - (tx - 16), 5, 3);

        // ── STAGE PLATFORM ────────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRoundedRect(ox - 72, oy - 165, 144, 28, 7);
        g.fillStyle(W, 1);
        g.fillRoundedRect(ox - 70, oy - 164, 140, 16, 6);
        g.fillStyle(WS, 1);
        g.fillRoundedRect(ox - 68, oy - 163, 100, 6, 3);
        // Stage rail
        g.fillStyle(WD, 1);
        g.fillRoundedRect(ox - 72, oy - 140, 144, 7, 3);
        // Glass slide
        g.fillStyle(0xBBDDFF, 0.35);
        g.fillRoundedRect(tx - 32, oy - 163, 64, 15, 2);
        g.lineStyle(1, 0x88AACC, 0.6);
        g.strokeRoundedRect(tx - 32, oy - 163, 64, 15, 2);
        // Stage aperture
        g.fillStyle(DK, 1);
        g.fillCircle(tx, oy - 153, 16);
        g.fillStyle(0x060810, 1);
        g.fillCircle(tx, oy - 153, 11);
        // Stage clips
        g.fillStyle(AC, 1);
        g.fillRoundedRect(tx - 68, oy - 169, 26, 14, 3);
        g.fillStyle(ACD, 1);
        g.fillRoundedRect(tx - 66, oy - 167, 22, 5, 2);
        g.fillStyle(AC, 1);
        g.fillRoundedRect(tx + 42, oy - 169, 26, 14, 3);
        g.fillStyle(ACD, 1);
        g.fillRoundedRect(tx + 44, oy - 167, 22, 5, 2);
        // XY knob
        g.fillStyle(AC, 1);
        g.fillCircle(ox + 78, oy - 154, 14);
        g.fillStyle(ACD, 1);
        g.fillCircle(ox + 78, oy - 154, 10);
        g.lineStyle(1.5, 0x55CCEE, 0.7);
        for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            g.beginPath();
            g.moveTo(ox + 78 + Math.cos(a) * 5, oy - 154 + Math.sin(a) * 5);
            g.lineTo(ox + 78 + Math.cos(a) * 10, oy - 154 + Math.sin(a) * 10);
            g.strokePath();
        }

        // ── CONDENSER ─────────────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRoundedRect(tx - 17, oy - 138, 34, 26, 6);
        g.fillStyle(W, 1);
        g.fillRoundedRect(tx - 14, oy - 137, 28, 11, 4);
        g.fillStyle(DK, 1);
        g.fillCircle(tx, oy - 121, 8);

        // ── FOCUS KNOBS ───────────────────────────────────────────────────────
        const drawKnob = (kx, ky, r, ridges) => {
            g.fillStyle(WD, 1);
            g.fillCircle(kx, ky, r + 2);
            g.fillStyle(AC, 1);
            g.fillCircle(kx, ky, r);
            g.fillStyle(ACD, 1);
            g.fillCircle(kx, ky, r - 4);
            g.fillStyle(WD, 1);
            g.fillCircle(kx, ky, r - 9);
            g.lineStyle(1.5, 0x55CCEE, 0.6);
            for (let k = 0; k < ridges; k++) {
                const a = (k / ridges) * Math.PI * 2;
                g.beginPath();
                g.moveTo(kx + Math.cos(a) * (r - 8), ky + Math.sin(a) * (r - 8));
                g.lineTo(kx + Math.cos(a) * (r + 1), ky + Math.sin(a) * (r + 1));
                g.strokePath();
            }
        };
        drawKnob(ax - 38, oy - 198, 23, 14);
        drawKnob(ax + 38, oy - 198, 23, 14);
        drawKnob(ax - 38, oy - 158, 14, 10);
        drawKnob(ax + 38, oy - 158, 14, 10);

        // ── BODY TUBE ─────────────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRect(tx - 15, oy - 264, 30, 74);
        g.fillStyle(W, 1);
        g.fillRect(tx - 13, oy - 264, 17, 74);
        g.fillStyle(WS, 1);
        g.fillRect(tx - 13, oy - 264, 6, 74);
        // Diopter ring
        g.fillStyle(AC, 1);
        g.fillRect(tx - 16, oy - 232, 32, 11);
        g.fillStyle(ACD, 1);
        g.fillRect(tx - 14, oy - 231, 28, 4);
        g.lineStyle(1.5, 0x55CCEE, 0.5);
        for (let k = 0; k < 9; k++) {
            g.beginPath();
            g.moveTo(tx - 12 + k * 3.2, oy - 225);
            g.lineTo(tx - 12 + k * 3.2, oy - 221);
            g.strokePath();
        }

        // ── NOSEPIECE (revolving turret) ──────────────────────────────────────
        const noy = oy - 178;
        g.fillStyle(WD, 1);
        g.fillCircle(tx, noy, 32);
        g.fillStyle(W, 1);
        g.fillCircle(tx, noy, 27);
        g.lineStyle(2, WD, 1);
        g.strokeCircle(tx, noy, 20);
        g.lineStyle(1.5, WS, 0.8);
        g.strokeCircle(tx, noy, 13);
        [Math.PI / 2, Math.PI / 2 + 2.09, Math.PI / 2 - 2.09].forEach(a => {
            g.fillStyle(AC, 1);
            g.fillCircle(tx + Math.cos(a) * 22, noy + Math.sin(a) * 22, 5);
        });
        g.fillStyle(DK, 1);
        g.fillCircle(tx, noy, 7);

        // ── OBJECTIVE LENSES ──────────────────────────────────────────────────
        const objectives = [
            { ang: Math.PI / 2,        len: 68, color: 0x2255BB, hi: 0x4488EE }, // 40x
            { ang: Math.PI / 2 + 0.62, len: 48, color: 0x226633, hi: 0x44AA66 }, // 10x
            { ang: Math.PI / 2 - 0.62, len: 32, color: 0x882222, hi: 0xCC4444 }, // 4x
        ];
        objectives.forEach(({ ang, len, color, hi }) => {
            const nx   = -Math.sin(ang);
            const ny   =  Math.cos(ang);
            const bx   = tx + Math.cos(ang) * 27;
            const by   = noy + Math.sin(ang) * 27;
            const tipx = tx + Math.cos(ang) * (27 + len);
            const tipy = noy + Math.sin(ang) * (27 + len);
            const w1 = 8, w2 = 3.5;
            g.fillStyle(color, 1);
            g.fillPoints([
                { x: bx + nx * w1, y: by + ny * w1 },
                { x: bx - nx * w1, y: by - ny * w1 },
                { x: tipx - nx * w2, y: tipy - ny * w2 },
                { x: tipx + nx * w2, y: tipy + ny * w2 },
            ], true);
            g.fillStyle(hi, 0.55);
            g.fillPoints([
                { x: bx + nx * w1,       y: by + ny * w1 },
                { x: bx + nx * (w1 - 3), y: by + ny * (w1 - 3) },
                { x: tipx + nx * (w2+1), y: tipy + ny * (w2+1) },
                { x: tipx + nx * w2,     y: tipy + ny * w2 },
            ], true);
            // Collar ring (white band)
            g.lineStyle(3, W, 0.85);
            g.strokeCircle(bx, by, 7);
            // Lens tip
            g.fillStyle(DK, 1);
            g.fillCircle(tipx, tipy, 5.5);
            g.fillStyle(0x1A3A6A, 0.9);
            g.fillCircle(tipx, tipy, 3.5);
            g.fillStyle(0xAADDFF, 0.7);
            g.fillCircle(tipx - 1, tipy - 1, 1.5);
        });

        // ── BINOCULAR HEAD ────────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillRoundedRect(tx - 32, oy - 282, 64, 22, 8);
        g.fillStyle(W, 1);
        g.fillRoundedRect(tx - 30, oy - 281, 46, 10, 5);
        g.fillStyle(DK, 0.4);
        g.fillRect(tx - 2, oy - 282, 4, 20);  // center groove

        // ── LEFT EYEPIECE TUBE ────────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillPoints([
            { x: tx - 6,  y: oy - 276 },
            { x: tx - 18, y: oy - 276 },
            { x: tx - 34, y: oy - 320 },
            { x: tx - 22, y: oy - 320 },
        ], true);
        g.fillStyle(W, 1);
        g.fillPoints([
            { x: tx - 6,  y: oy - 276 },
            { x: tx - 10, y: oy - 276 },
            { x: tx - 26, y: oy - 320 },
            { x: tx - 22, y: oy - 320 },
        ], true);
        // Left collar
        g.fillStyle(AC, 1);
        g.fillRoundedRect(tx - 42, oy - 325, 24, 11, 4);

        // ── RIGHT EYEPIECE TUBE ───────────────────────────────────────────────
        g.fillStyle(WD, 1);
        g.fillPoints([
            { x: tx + 6,  y: oy - 276 },
            { x: tx + 18, y: oy - 276 },
            { x: tx + 34, y: oy - 320 },
            { x: tx + 22, y: oy - 320 },
        ], true);
        g.fillStyle(W, 1);
        g.fillPoints([
            { x: tx + 6,  y: oy - 276 },
            { x: tx + 10, y: oy - 276 },
            { x: tx + 26, y: oy - 320 },
            { x: tx + 22, y: oy - 320 },
        ], true);
        // Right collar
        g.fillStyle(AC, 1);
        g.fillRoundedRect(tx + 18, oy - 325, 24, 11, 4);

        // ── OCULAR LENSES ─────────────────────────────────────────────────────
        [[tx - 28, oy - 323], [tx + 28, oy - 323]].forEach(([lx, ly]) => {
            g.fillStyle(0x333A42, 1);
            g.fillCircle(lx, ly, 14);    // rubber eye guard
            g.fillStyle(WS, 1);
            g.fillCircle(lx, ly, 11);    // chrome ring
            g.lineStyle(2, W, 0.8);
            g.strokeCircle(lx, ly, 11);
            g.fillStyle(DK, 1);
            g.fillCircle(lx, ly, 8);     // lens glass
            g.fillStyle(0x1A3A60, 0.9);
            g.fillCircle(lx, ly, 5);     // AR coating
            g.fillStyle(0xAADDFF, 0.65);
            g.fillEllipse(lx - 2, ly - 2, 6, 4);
            g.fillStyle(0xFFFFFF, 0.9);
            g.fillCircle(lx - 3, ly - 3, 1.8);
        });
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
        this.tweens.add({ targets: this.labOverlay, alpha: 0.92, duration: 380 });

        // Main container centered on screen
        this.microscopeViewContainer = this.add.container(width / 2, height / 2);
        this.microscopeViewContainer.setDepth(35).setAlpha(0).setScale(0.88);
        this.tweens.add({ targets: this.microscopeViewContainer, alpha: 1, scale: 1, duration: 380, ease: 'Back.easeOut' });

        // ── Layout constants ──
        const vpX = -330;   // viewport center X (relative to container)
        const vpY = -40;    // viewport center Y
        const vpR = 240;    // viewport radius
        const pX  = 215;    // right panel center X
        const pW  = 450;    // right panel width
        const pH  = 680;    // right panel height
        const pL  = pX - pW / 2;
        const pT  = -pH / 2;

        // ── OUTER FRAME ──
        const frame = this.add.graphics();
        frame.fillStyle(0x020A06, 0.98);
        frame.fillRoundedRect(-width / 2 + 18, -height / 2 + 18, width - 36, height - 36, 22);
        frame.lineStyle(2, 0x0D3A1E, 1);
        frame.strokeRoundedRect(-width / 2 + 18, -height / 2 + 18, width - 36, height - 36, 22);
        this.microscopeViewContainer.add(frame);

        // Top bar
        const topBar = this.add.graphics();
        topBar.fillStyle(0x041408, 1);
        topBar.fillRoundedRect(-width / 2 + 18, -height / 2 + 18, width - 36, 66, { tl: 22, tr: 22, bl: 0, br: 0 });
        topBar.lineStyle(1, 0x1A6635, 0.7);
        topBar.beginPath();
        topBar.moveTo(-width / 2 + 36, -height / 2 + 84);
        topBar.lineTo(width / 2 - 36, -height / 2 + 84);
        topBar.strokePath();
        this.microscopeViewContainer.add(topBar);

        const titleText = this.add.text(pX / 2, -height / 2 + 51, '🔬  MICROBIOLOGY LAB  —  SPECIMEN ANALYSIS', {
            fontSize: '18px', fontFamily: 'Arial Black',
            color: '#55EE99', stroke: '#001108', strokeThickness: 3
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(titleText);

        // ── VIEWPORT (left column) ──
        // Outer glow ring
        const vpGlow = this.add.graphics();
        vpGlow.lineStyle(18, 0x1A6635, 0.15);
        vpGlow.strokeCircle(vpX, vpY, vpR + 22);
        this.microscopeViewContainer.add(vpGlow);

        // Bezel rings
        const viewBg = this.add.graphics();
        viewBg.fillStyle(0x060E08, 1);
        viewBg.fillCircle(vpX, vpY, vpR + 14);
        viewBg.lineStyle(8, 0x0B2A14, 1);
        viewBg.strokeCircle(vpX, vpY, vpR + 10);
        viewBg.lineStyle(2, 0x22774A, 0.9);
        viewBg.strokeCircle(vpX, vpY, vpR + 3);
        // Dark-field interior
        viewBg.fillStyle(0x030A05, 1);
        viewBg.fillCircle(vpX, vpY, vpR);
        this.microscopeViewContainer.add(viewBg);

        // Reticle grid
        const reticle = this.add.graphics();
        reticle.lineStyle(1, 0x1A4428, 0.45);
        reticle.beginPath(); reticle.moveTo(vpX - vpR + 12, vpY); reticle.lineTo(vpX + vpR - 12, vpY); reticle.strokePath();
        reticle.beginPath(); reticle.moveTo(vpX, vpY - vpR + 12); reticle.lineTo(vpX, vpY + vpR - 12); reticle.strokePath();
        reticle.strokeCircle(vpX, vpY, vpR * 0.32);
        reticle.strokeCircle(vpX, vpY, vpR * 0.62);
        reticle.strokeCircle(vpX, vpY, vpR * 0.90);
        // Corner crosshair ticks
        for (let a = 0; a < 4; a++) {
            const ang = (a / 4) * Math.PI * 2;
            const ix = vpX + Math.cos(ang) * (vpR - 20);
            const iy = vpY + Math.sin(ang) * (vpR - 20);
            const ox = vpX + Math.cos(ang) * (vpR - 4);
            const oy = vpY + Math.sin(ang) * (vpR - 4);
            reticle.lineStyle(1.5, 0x33AA66, 0.6);
            reticle.beginPath(); reticle.moveTo(ix, iy); reticle.lineTo(ox, oy); reticle.strokePath();
        }
        this.microscopeViewContainer.add(reticle);

        // Magnification badge (bottom-left of viewport)
        const magBg = this.add.graphics();
        magBg.fillStyle(0x041408, 0.88);
        magBg.fillRoundedRect(vpX - vpR + 8, vpY + vpR - 32, 88, 24, 5);
        magBg.lineStyle(1, 0x22774A, 0.7);
        magBg.strokeRoundedRect(vpX - vpR + 8, vpY + vpR - 32, 88, 24, 5);
        this.microscopeViewContainer.add(magBg);
        this.microscopeViewContainer.add(
            this.add.text(vpX - vpR + 52, vpY + vpR - 20, '400×  OIL', {
                fontSize: '11px', fontFamily: 'Arial Black', color: '#44CC77'
            }).setOrigin(0.5)
        );

        // Organism graphic — positioned at viewport center, scaled to fit
        this.currentOrganismGraphic = this.add.graphics();
        this.currentOrganismGraphic.x = vpX;
        this.currentOrganismGraphic.y = vpY;
        this.currentOrganismGraphic.setScale((vpR - 10) / 300);
        this.microscopeViewContainer.add(this.currentOrganismGraphic);

        // ── DISH SELECTOR (below viewport) ──
        const dishRowY = vpY + vpR + 78;
        const dishLabel = this.add.text(vpX, dishRowY - 42, 'SELECT SAMPLE DISH', {
            fontSize: '11px', fontFamily: 'Arial Black',
            color: '#2A6644', letterSpacing: 3
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(dishLabel);
        this.createDishSelector(vpX, dishRowY);

        // ── RIGHT PANEL ──
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0x040D07, 0.97);
        panelBg.fillRoundedRect(pL, pT, pW, pH, 16);
        panelBg.lineStyle(2, 0x1A5530, 0.9);
        panelBg.strokeRoundedRect(pL, pT, pW, pH, 16);
        this.microscopeViewContainer.add(panelBg);

        // Panel header
        const panelHeader = this.add.graphics();
        panelHeader.fillStyle(0x081C0E, 1);
        panelHeader.fillRoundedRect(pL, pT, pW, 62, { tl: 16, tr: 16, bl: 0, br: 0 });
        panelHeader.lineStyle(1, 0x226640, 0.8);
        panelHeader.beginPath();
        panelHeader.moveTo(pL + 20, pT + 62); panelHeader.lineTo(pL + pW - 20, pT + 62);
        panelHeader.strokePath();
        this.microscopeViewContainer.add(panelHeader);

        this.microscopeViewContainer.add(
            this.add.text(pX, pT + 31, 'ORGANISM PROFILE', {
                fontSize: '13px', fontFamily: 'Arial Black',
                color: '#44DD88', letterSpacing: 4
            }).setOrigin(0.5)
        );

        // Organism name section
        this.microscopeViewContainer.add(
            this.add.text(pX, pT + 100, 'SPECIMEN IDENTIFIED', {
                fontSize: '10px', fontFamily: 'Arial Black',
                color: '#1F5535', letterSpacing: 3
            }).setOrigin(0.5)
        );

        this.organismNameText = this.add.text(pX, pT + 148, '', {
            fontSize: '28px', fontFamily: 'Arial Black',
            color: '#88FFCC', stroke: '#010E06', strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5);
        this.microscopeViewContainer.add(this.organismNameText);

        // Divider
        const div1 = this.add.graphics();
        div1.lineStyle(1, 0x163322, 1);
        div1.beginPath(); div1.moveTo(pL + 30, pT + 200); div1.lineTo(pL + pW - 30, pT + 200); div1.strokePath();
        this.microscopeViewContainer.add(div1);

        // Classification section
        this.microscopeViewContainer.add(
            this.add.text(pX, pT + 232, 'CLASSIFY THIS ORGANISM', {
                fontSize: '10px', fontFamily: 'Arial Black',
                color: '#1F5535', letterSpacing: 3
            }).setOrigin(0.5)
        );

        this.createIdentificationButtons(pX, pT + 310);

        // Divider before feedback area
        const div2 = this.add.graphics();
        div2.lineStyle(1, 0x163322, 1);
        div2.beginPath(); div2.moveTo(pL + 30, pT + 380); div2.lineTo(pL + pW - 30, pT + 380); div2.strokePath();
        this.microscopeViewContainer.add(div2);

        // ── BACK BUTTON ──
        const backBtn = this.add.text(
            -width / 2 + 76, -height / 2 + 51,
            '← Back', {
                fontSize: '15px', fontFamily: 'Arial Black',
                color: '#88FFBB', stroke: '#000', strokeThickness: 3,
                backgroundColor: '#00000077',
                padding: { x: 12, y: 7 }
            }
        ).setOrigin(0.5).setInteractive({ cursor: 'pointer' });
        backBtn.on('pointerover', () => this.tweens.add({ targets: backBtn, scale: 1.08, duration: 100 }));
        backBtn.on('pointerout',  () => this.tweens.add({ targets: backBtn, scale: 1.0,  duration: 100 }));
        backBtn.on('pointerdown', () => { if (this.inMicroscopeView) this.exitMicroscopeView(); });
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
        const gap = 112;

        this.beneficialBtn = this.add.text(panelCenterX - gap, btnY, '✓  BENEFICIAL', {
            fontSize: '18px', fontFamily: 'Arial Black',
            color: '#CCFFDD', stroke: '#001A08', strokeThickness: 3,
            backgroundColor: '#0D4A20',
            padding: { x: 18, y: 13 }
        }).setOrigin(0.5).setInteractive({ cursor: 'pointer' });

        this.harmfulBtn = this.add.text(panelCenterX + gap, btnY, '✗  HARMFUL', {
            fontSize: '18px', fontFamily: 'Arial Black',
            color: '#FFCCCC', stroke: '#1A0000', strokeThickness: 3,
            backgroundColor: '#4A0D0D',
            padding: { x: 18, y: 13 }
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
        const panelX  = 215;
        const feedY   = 110;   // final resting Y (relative to container center)
        const slideY  = 140;   // starting Y for slide-in

        this.feedbackBox = this.add.container(panelX, slideY);

        const bgColor     = correct ? 0x021408 : 0x140202;
        const borderColor = correct ? 0x44FF88 : 0xFF4444;
        const boxW = 410, boxH = 220;

        const boxBg = this.add.rectangle(0, 0, boxW, boxH, bgColor, 0.97);
        const boxBorder = this.add.graphics();
        boxBorder.lineStyle(2, borderColor, 1);
        boxBorder.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

        const statusIcon = this.add.text(-boxW / 2 + 34, -14, correct ? '✓' : '✗', {
            fontSize: '36px', color: correct ? '#44FF88' : '#FF4444'
        }).setOrigin(0.5);

        const quoteText = this.add.text(-boxW / 2 + 68, -boxH / 2 + 20, `Minion: "${org.minionQuote}"`, {
            fontSize: '13px', fontFamily: 'Arial',
            color: '#DDFFEE', align: 'left',
            wordWrap: { width: boxW - 90 }
        }).setOrigin(0, 0);

        const factText = this.add.text(0, boxH / 2 - 36, org.fact, {
            fontSize: '12px', fontFamily: 'Arial',
            color: correct ? '#77EEB0' : '#FF8888',
            align: 'center', wordWrap: { width: boxW - 30 }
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
