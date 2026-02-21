// Scene 4: The Microbiology Lab (Microscope investigation)
class Scene4 extends Phaser.Scene {
    constructor() {
        super({ key: 'Scene4' });

        // Game state
        this.identifiedCount = 0;
        this.totalOrganisms = 5;
        this.currentOrganismIndex = 0;
        this.isTyping = false;
        this.typewriterEvent = null;

        // Visual references
        this.progressText = null;
        this.progressBarFill = null;
        this.currentOrganismGraphic = null;
        this.organismNameText = null;
        this.beneficialBtn = null;
        this.harmfulBtn = null;
        this.dishButtons = [];

        this.inMicroscopeView = false;
        this.microscopeContainer = null;
        this.microscopeGlow = null;
        this.microscopeViewContainer = null;
        this.labOverlay = null;
        this.feedbackBox = null;
        this.completionTimer = null;
        this.completionInProgress = false;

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
        this.createMicroscope();
        this.createCorkBoard();
        this.createLabCoat();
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

        // Beakers — left cluster (evenly spaced at 90px intervals)
        // Beakers — all anchored to bench top surface (y=758)
        this.drawBeaker(g, 200, 758, 52, 68, 0x88CCFF, 0.45);
        this.drawBeaker(g, 290, 758, 42, 58, 0xFFCC44, 0.5);
        this.drawBeaker(g, 380, 758, 36, 48, 0xCC88FF, 0.3);

        // Petri dishes — realistic lab specimens
        // Each dish uses scientifically accurate agar media + colony morphology
        const dishPositions = [
            // E. coli on LB agar: warm cream broth agar, small off-white circular colonies
            { x: 940,  y: 748, agar: 0xF0E2B0, agarDark: 0xC8B870, colonyColor: 0xFAF4DC, colonyAlpha: 0.9, colonies: 'ecoli'   },
            // Lactobacillus on MRS agar: pale rose agar, tiny punctate white colonies
            { x: 1070, y: 750, agar: 0xF5DDD0, agarDark: 0xC8A898, colonyColor: 0xFFF8F0, colonyAlpha: 0.85, colonies: 'lacto'   },
            // Salmonella on XLD agar: rose-pink agar with characteristic black-centered colonies
            { x: 1200, y: 748, agar: 0xE8A8A8, agarDark: 0xB87070, colonyColor: 0xFFDDDD, colonyAlpha: 0.9, colonies: 'salmon'  },
            // Penicillium on PDA: cream agar, blue-green powdery mold with white margin
            { x: 1330, y: 750, agar: 0xECE8D0, agarDark: 0xB8B490, colonyColor: 0x4A8C90, colonyAlpha: 1.0, colonies: 'penici'  },
            // S. aureus on blood agar: deep red agar, golden glistening colonies + clearing halos
            { x: 1460, y: 748, agar: 0xAA2828, agarDark: 0x771818, colonyColor: 0xE8B800, colonyAlpha: 1.0, colonies: 'staph'   },
        ];
        dishPositions.forEach(d => {
            const rw = 38;   // half-width (reduced for smaller dishes)
            const rh = 22;   // half-height — rounder for realism (reduced)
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

            // ── 5. Agar surface (translucent jelly-like appearance) ───────────
            g.fillStyle(d.agar, 0.35);  // Translucent like tinted glass
            g.fillEllipse(cx, cy, rw * 2, rh * 2);

            // ── 6. Agar meniscus — subtle ring at edge where gel meets glass ─
            g.lineStyle(3, d.agarDark, 0.45);
            g.strokeEllipse(cx, cy, rw * 2 - 2, rh * 2 - 2);
            g.lineStyle(1.5, d.agarDark, 0.25);
            g.strokeEllipse(cx, cy, rw * 2 - 6, rh * 2 - 6);

            // Add subtle shine to show gel-like surface
            g.lineStyle(1, 0xFFFFFF, 0.15);
            g.strokeEllipse(cx - 2, cy - 1, rw * 2 - 8, rh * 2 - 8);

            // ── 6.5. Quadrant streaking pattern (standard lab technique) ─────
            // Streaks are lighter/fainter versions of colony color
            const streakColor = d.colonyColor;
            const streakAlpha = d.colonyAlpha * 0.4;

            // Quadrant 1: Dense initial inoculation streak (top)
            g.lineStyle(1.8, streakColor, streakAlpha);
            g.beginPath();
            g.moveTo(cx - rw * 0.8, cy - rh * 0.6);
            g.lineTo(cx - rw * 0.5, cy - rh * 0.7);
            g.lineTo(cx - rw * 0.2, cy - rh * 0.6);
            g.lineTo(cx + rw * 0.1, cy - rh * 0.7);
            g.lineTo(cx + rw * 0.4, cy - rh * 0.6);
            g.lineTo(cx + rw * 0.7, cy - rh * 0.65);
            g.strokePath();

            // Quadrant 2: Medium density (right side)
            g.lineStyle(1.5, streakColor, streakAlpha * 0.85);
            g.beginPath();
            g.moveTo(cx + rw * 0.6, cy - rh * 0.4);
            g.lineTo(cx + rw * 0.7, cy - rh * 0.1);
            g.lineTo(cx + rw * 0.65, cy + rh * 0.2);
            g.lineTo(cx + rw * 0.75, cy + rh * 0.4);
            g.strokePath();

            // Quadrant 3: Lower density (bottom)
            g.lineStyle(1.2, streakColor, streakAlpha * 0.7);
            g.beginPath();
            g.moveTo(cx + rw * 0.5, cy + rh * 0.5);
            g.lineTo(cx + rw * 0.2, cy + rh * 0.6);
            g.lineTo(cx - rw * 0.1, cy + rh * 0.55);
            g.lineTo(cx - rw * 0.4, cy + rh * 0.65);
            g.strokePath();

            // Quadrant 4: Lightest density (left side - most diluted)
            g.lineStyle(1.0, streakColor, streakAlpha * 0.6);
            g.beginPath();
            g.moveTo(cx - rw * 0.6, cy + rh * 0.3);
            g.lineTo(cx - rw * 0.7, cy + rh * 0.05);
            g.lineTo(cx - rw * 0.65, cy - rh * 0.25);
            g.strokePath();

            // ── 7. Bacterial colonies ────────────────────────────────────────
            g.fillStyle(d.colonyColor, d.colonyAlpha);

            if (d.colonies === 'ecoli') {
                // E. coli — irregular clusters of tiny dots (realistic colony morphology)
                const clusterCenters = [[-28,-8],[20,-14],[-6,-18],[32,4],[14,16],[-22,12],
                                        [-14,-2],[26,-6],[-34,2],[8,-10],[22,10],[-18,18]];
                clusterCenters.forEach(([ox, oy]) => {
                    const clx = cx + ox * 0.88;
                    const cly = cy + oy * 0.72;

                    // Each "colony" is actually a cluster of tiny individual bacteria dots
                    const numDots = 8 + Math.floor(Math.random() * 6);
                    for (let i = 0; i < numDots; i++) {
                        const dotX = clx + (Math.random() - 0.5) * 5;
                        const dotY = cly + (Math.random() - 0.5) * 3.5;
                        const dotSize = 0.6 + Math.random() * 0.8;
                        g.fillStyle(d.colonyColor, d.colonyAlpha - Math.random() * 0.15);
                        g.fillCircle(dotX, dotY, dotSize);
                    }
                });
            } else if (d.colonies === 'lacto') {
                // Lactobacillus — tiny irregular clusters, very small and dense
                const clusterCenters = [[-30,-6],[24,-12],[-8,-20],[34,2],[16,14],[-24,10],
                                        [-16,0],[28,-8],[-36,4],[10,-12],[20,12],[-10,20]];
                clusterCenters.forEach(([ox, oy]) => {
                    const clx = cx + ox * 0.88;
                    const cly = cy + oy * 0.72;

                    // Tiny clustered dots for lactobacillus
                    const numDots = 5 + Math.floor(Math.random() * 4);
                    for (let i = 0; i < numDots; i++) {
                        const dotX = clx + (Math.random() - 0.5) * 3;
                        const dotY = cly + (Math.random() - 0.5) * 2.2;
                        const dotSize = 0.4 + Math.random() * 0.5;
                        g.fillStyle(d.colonyColor, d.colonyAlpha - Math.random() * 0.1);
                        g.fillCircle(dotX, dotY, dotSize);
                    }
                });
            } else if (d.colonies === 'salmon') {
                // Salmonella on XLD — pink irregular clusters with jet-black H2S centers
                const clusterCenters = [[-24,-6],[18,-14],[0,-4],[28,6],[10,18],[-18,14],[-8,-16],[22,-2]];
                clusterCenters.forEach(([ox, oy]) => {
                    const clx = cx + ox * 0.88;
                    const cly = cy + oy * 0.72;

                    // Pink colony cluster
                    const numDots = 10 + Math.floor(Math.random() * 6);
                    for (let i = 0; i < numDots; i++) {
                        const dotX = clx + (Math.random() - 0.5) * 6;
                        const dotY = cly + (Math.random() - 0.5) * 4.5;
                        const dotSize = 0.7 + Math.random() * 0.9;
                        g.fillStyle(0xFFCCCC, 0.9 - Math.random() * 0.1);
                        g.fillCircle(dotX, dotY, dotSize);
                    }

                    // Black H2S precipitate center (characteristic of Salmonella)
                    const numBlackDots = 4 + Math.floor(Math.random() * 3);
                    for (let i = 0; i < numBlackDots; i++) {
                        const dotX = clx + (Math.random() - 0.5) * 2.5;
                        const dotY = cly + (Math.random() - 0.5) * 1.8;
                        const dotSize = 0.5 + Math.random() * 0.6;
                        g.fillStyle(0x111111, 0.9);
                        g.fillCircle(dotX, dotY, dotSize);
                    }
                    g.fillStyle(d.colonyColor, d.colonyAlpha);
                });
            } else if (d.colonies === 'penici') {
                // Penicillium — fuzzy irregular mold colony with powdery spore clusters

                // White outer margin (mycelium) - irregular fuzzy edge, kept within dish
                const outerDots = 35 + Math.floor(Math.random() * 15);
                for (let i = 0; i < outerDots; i++) {
                    const a = (i / outerDots) * Math.PI * 2;
                    const radiusVar = 0.7 + Math.random() * 0.25;  // Reduced to stay within bounds
                    const px = cx + Math.cos(a) * rw * 0.95 * radiusVar;  // Reduced multiplier
                    const py = cy + Math.sin(a) * rh * 0.95 * radiusVar;
                    const dotSize = 1.2 + Math.random() * 1.5;
                    g.fillStyle(0xF5F0E0, 0.8 - Math.random() * 0.2);
                    g.fillCircle(px, py, dotSize);
                }

                // Blue-green conidial zone - irregular clusters
                const midDots = 45 + Math.floor(Math.random() * 20);
                for (let i = 0; i < midDots; i++) {
                    const a = (Math.random()) * Math.PI * 2;
                    const r = Math.random() * rw * 0.9;
                    const px = cx + Math.cos(a) * r * 0.88;
                    const py = cy + Math.sin(a) * r * 0.72;
                    const dotSize = 0.8 + Math.random() * 1.8;
                    g.fillStyle(0x3A7A80, 0.75 - Math.random() * 0.2);
                    g.fillCircle(px, py, dotSize);
                }

                // Darker blue-green center (dense sporulating mass)
                const centerDots = 30 + Math.floor(Math.random() * 15);
                for (let i = 0; i < centerDots; i++) {
                    const a = (Math.random()) * Math.PI * 2;
                    const r = Math.random() * rw * 0.5;
                    const px = cx + Math.cos(a) * r * 0.88;
                    const py = cy + Math.sin(a) * r * 0.72;
                    const dotSize = 0.6 + Math.random() * 1.2;
                    g.fillStyle(0x1A5055, 0.9 - Math.random() * 0.15);
                    g.fillCircle(px, py, dotSize);
                }

                // Radial growth lines (hyphae extending outward)
                g.lineStyle(0.8, 0x2A6065, 0.35);
                for (let i = 0; i < 16; i++) {
                    const a = (i / 16) * Math.PI * 2 + Math.random() * 0.2;
                    const innerR = 8 + Math.random() * 4;
                    const outerR = 24 + Math.random() * 6;  // Reduced to stay within bounds
                    g.beginPath();
                    g.moveTo(cx + Math.cos(a) * innerR * 0.88, cy + Math.sin(a) * innerR * 0.72);
                    g.lineTo(cx + Math.cos(a) * outerR * 0.88, cy + Math.sin(a) * outerR * 0.72);
                    g.strokePath();
                }
            } else if (d.colonies === 'staph') {
                // S. aureus on blood agar — golden irregular clusters + beta-hemolysis clearing halos
                const clusterCenters = [[-24,-8],[20,-12],[0,-2],[26,8],[8,18],[-18,12],[36,-4],[-8,-18]];
                clusterCenters.forEach(([ox, oy]) => {
                    const clx = cx + ox * 0.88;
                    const cly = cy + oy * 0.72;

                    // Hemolysis halo (clearing zone in blood agar — lighter red, larger than colony)
                    const haloNumDots = 15 + Math.floor(Math.random() * 8);
                    for (let i = 0; i < haloNumDots; i++) {
                        const dotX = clx + (Math.random() - 0.5) * 12;
                        const dotY = cly + (Math.random() - 0.5) * 8.5;
                        const dotSize = 1.0 + Math.random() * 1.2;
                        g.fillStyle(0xCC5555, 0.5 - Math.random() * 0.15);
                        g.fillCircle(dotX, dotY, dotSize);
                    }

                    // Golden colony cluster (characteristic "grape-like" clusters)
                    const numDots = 12 + Math.floor(Math.random() * 7);
                    for (let i = 0; i < numDots; i++) {
                        const dotX = clx + (Math.random() - 0.5) * 6.5;
                        const dotY = cly + (Math.random() - 0.5) * 4.5;
                        const dotSize = 0.8 + Math.random() * 1.0;
                        g.fillStyle(0xE8B800, 0.95 - Math.random() * 0.1);
                        g.fillCircle(dotX, dotY, dotSize);

                        // Add specular shine to some dots
                        if (Math.random() > 0.6) {
                            g.fillStyle(0xFFEE66, 0.7);
                            g.fillCircle(dotX - 0.3, dotY - 0.3, dotSize * 0.4);
                        }
                    }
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


        // Pipette rack (right side of bench)
        const rackX = 1638, rackTopY = 690, rackW = 72, rackH = 68;
        const rackColors = [0xCC3333, 0x2255CC, 0x229944, 0xDD8800]; // accent band colors only

        // Rack shadow
        g.fillStyle(0x000000, 0.15);
        g.fillRect(rackX + 4, rackTopY + 4, rackW, rackH);

        // Rack back panel
        g.fillStyle(0x999999, 1);
        g.fillRect(rackX, rackTopY, rackW, rackH);
        g.fillStyle(0xAAAAAA, 1);
        g.fillRect(rackX + 2, rackTopY + 2, rackW - 4, rackH - 4);

        // Rack top rail
        g.fillStyle(0x777777, 1);
        g.fillRect(rackX, rackTopY, rackW, 8);
        g.lineStyle(1, 0xBBBBBB, 0.8);
        g.strokeRect(rackX, rackTopY, rackW, 8);

        // Rack bottom rail
        g.fillStyle(0x777777, 1);
        g.fillRect(rackX, rackTopY + rackH - 8, rackW, 8);
        g.lineStyle(1, 0xBBBBBB, 0.8);
        g.strokeRect(rackX, rackTopY + rackH - 8, rackW, 8);

        // Pipette holes in top rail
        for (let p = 0; p < 4; p++) {
            const px = rackX + 10 + p * 16;
            g.fillStyle(0x444444, 1);
            g.fillCircle(px + 4, rackTopY + 4, 4);
        }

        // Pipettes (hanging tip-down through rack)
        for (let p = 0; p < 4; p++) {
            const px = rackX + 10 + p * 16;
            const accentCol = rackColors[p];

            // Plunger button (top, sticks above rack) — light gray
            g.fillStyle(0xDDDDDD, 1);
            g.fillRoundedRect(px, rackTopY - 14, 8, 14, 2);
            g.lineStyle(1, 0x999999, 0.8);
            g.strokeRoundedRect(px, rackTopY - 14, 8, 14, 2);
            // Button highlight
            g.fillStyle(0xFFFFFF, 0.5);
            g.fillRoundedRect(px + 1, rackTopY - 13, 4, 5, 1);

            // Upper body — white/light gray
            g.fillStyle(0xF0F0F0, 1);
            g.fillRoundedRect(px - 1, rackTopY, 10, 38, 2);
            g.lineStyle(1, 0xBBBBBB, 0.8);
            g.strokeRoundedRect(px - 1, rackTopY, 10, 38, 2);
            // Body shine
            g.fillStyle(0xFFFFFF, 0.6);
            g.fillRoundedRect(px + 1, rackTopY + 3, 3, 28, 1);

            // Colored accent band near top of body
            g.fillStyle(accentCol, 1);
            g.fillRoundedRect(px - 1, rackTopY + 6, 10, 6, 1);

            // Volume window (small white label strip)
            g.fillStyle(0xFFFFFF, 0.9);
            g.fillRoundedRect(px, rackTopY + 16, 8, 12, 1);
            g.lineStyle(0.5, 0xBBBBBB, 0.7);
            g.strokeRoundedRect(px, rackTopY + 16, 8, 12, 1);
            // Lines on label
            g.lineStyle(0.5, 0xAAAAAA, 0.6);
            g.beginPath(); g.moveTo(px + 1, rackTopY + 20); g.lineTo(px + 7, rackTopY + 20); g.strokePath();
            g.beginPath(); g.moveTo(px + 1, rackTopY + 24); g.lineTo(px + 7, rackTopY + 24); g.strokePath();

            // Narrow barrel (below rack) — light gray
            g.fillStyle(0xE0E0E0, 1);
            g.fillRect(px + 2, rackTopY + rackH - 8, 4, 22);
            g.lineStyle(0.5, 0xAAAAAA, 0.5);
            g.strokeRect(px + 2, rackTopY + rackH - 8, 4, 22);

            // Tapered tip — translucent white/clear plastic look
            g.fillStyle(0xF4F4F4, 1);
            g.fillTriangle(
                px + 2, rackTopY + rackH + 14,
                px + 6, rackTopY + rackH + 14,
                px + 4, rackTopY + rackH + 26
            );
            g.lineStyle(0.5, 0x999999, 0.7);
            g.strokeTriangle(
                px + 2, rackTopY + rackH + 14,
                px + 6, rackTopY + rackH + 14,
                px + 4, rackTopY + rackH + 26
            );
        }

        // Wall clock
        const clkX = width - 175, clkY = 278, clkR = 44;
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

    // ─── MICROSCOPE ──────────────────────────────────────────────────────────

    createMicroscope() {
        const mx = 750;
        const my = 700;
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

        hit.on('pointerover', () => this.tweens.add({ targets: this.microscopeContainer, scaleX: -1.04, scaleY: 1.04, duration: 150 }));
        hit.on('pointerout',  () => this.tweens.add({ targets: this.microscopeContainer, scaleX: -1.0,  scaleY: 1.0,  duration: 150 }));
        hit.on('pointerdown', () => {
            if (!this.inMicroscopeView) this.startMicroscopeInteraction();
        });

        this.microscopeContainer.add([glow, g, hit]);
        this.microscopeContainer.setDepth(8);
        this.microscopeContainer.setScale(-1, 1);
    }

    drawMicroscope(g, ox, oy) {
        // Color palette — white/light-gray lab microscope matching reference
        const W  = 0xE8E8E2;   // body white-gray
        const WL = 0xF6F6F2;   // highlight face
        const WD = 0xC0C0B8;   // shadow edge
        const BD = 0x1E1E26;   // dark metal (stage, knobs, eyepiece)
        const BM = 0x3A3A42;   // medium dark metal
        const BL = 0x4A4A52;   // lighter dark metal accent

        // aperture / condenser x-center (aligned with body tube center)
        // Moved further left and all components centered on same optical axis
        const npX = ox - 20;

        // ── MIRROR — dark cylinder viewed from the side, sits flush on base ──
        // Looks like a short dark disc/puck: wider than tall, flat top, rounded corners
        const mirX  = npX;
        const mirTop = oy + 44;   // top of cylinder; bottom = oy+58 = base top surface

        // Cylinder body (dark, ~30 wide × 14 tall)
        g.fillStyle(BD, 1);
        g.fillRoundedRect(mirX - 15, mirTop, 30, 14, 4);
        // Top edge highlight (subtle lighter strip)
        g.fillStyle(BL, 0.45);
        g.fillRoundedRect(mirX - 13, mirTop + 1, 26, 4, 2);
        // Horizontal mid-groove / pivot axle line
        g.lineStyle(1.5, BM, 0.9);
        g.beginPath();
        g.moveTo(mirX - 15, mirTop + 7);
        g.lineTo(mirX + 15, mirTop + 7);
        g.strokePath();
        // Outer outline
        g.lineStyle(1, BM, 0.8);
        g.strokeRoundedRect(mirX - 15, mirTop, 30, 14, 4);

        // ── STAGE — horizontal platform with clips and focus knob ──────────────
        const stageCX = npX;                     // center on optical axis
        const stageY = oy - 20;                  // vertical position - moved down
        const stageW = 60;                       // stage width
        const stageH = 12;                       // stage thickness
        const stageHoleW = 20;                   // center hole width for light

        // Main stage platform (black/dark metal) - single piece with hole
        g.fillStyle(BD, 1);
        g.fillRoundedRect(stageCX - stageW / 2, stageY, stageW, stageH, 3);

        // Cut out center hole
        g.fillStyle(0x000000, 0);
        g.fillRect(stageCX - stageHoleW / 2, stageY, stageHoleW, stageH);

        // Redraw left and right sections properly
        g.fillStyle(BD, 1);
        g.fillRoundedRect(stageCX - stageW / 2, stageY, (stageW - stageHoleW) / 2 - 1, stageH, 3);
        g.fillRoundedRect(stageCX + stageHoleW / 2 + 1, stageY, (stageW - stageHoleW) / 2 - 1, stageH, 3);

        // Top surface highlight
        g.fillStyle(BL, 0.5);
        g.fillRoundedRect(stageCX - stageW / 2 + 1, stageY + 1, (stageW - stageHoleW) / 2 - 3, 3, 2);
        g.fillRoundedRect(stageCX + stageHoleW / 2 + 2, stageY + 1, (stageW - stageHoleW) / 2 - 3, 3, 2);

        // Bottom edge shadow
        g.fillStyle(0x101018, 0.8);
        g.fillRect(stageCX - stageW / 2, stageY + stageH - 2, (stageW - stageHoleW) / 2 - 1, 2);
        g.fillRect(stageCX + stageHoleW / 2 + 1, stageY + stageH - 2, (stageW - stageHoleW) / 2 - 1, 2);

        // Stage outlines
        g.lineStyle(1.5, BM, 0.9);
        g.strokeRoundedRect(stageCX - stageW / 2, stageY, (stageW - stageHoleW) / 2 - 1, stageH, 3);
        g.strokeRoundedRect(stageCX + stageHoleW / 2 + 1, stageY, (stageW - stageHoleW) / 2 - 1, stageH, 3);

        // Stage clips (dark metal, on top of stage) - wider and more visible
        const clipW = 6;
        const clipH = 10;
        g.fillStyle(BD, 1);

        // Left clip
        g.fillRoundedRect(stageCX - 18, stageY - 3, clipW, clipH, 2);
        g.fillStyle(BL, 0.3);
        g.fillRect(stageCX - 18 + 1, stageY - 2, 2, clipH - 2);

        // Right clip
        g.fillStyle(BD, 1);
        g.fillRoundedRect(stageCX + 12, stageY - 3, clipW, clipH, 2);
        g.fillStyle(BL, 0.3);
        g.fillRect(stageCX + 12 + 1, stageY - 2, 2, clipH - 2);

        // ── CONDENSER — cone/trapezoid shape attached to stage bottom ──────────────
        const condCX = npX;                      // center on optical axis
        const condTop = stageY + stageH;         // top of condenser (attached to stage bottom)
        const condH = 18;                        // condenser height
        const condBot = condTop + condH;         // bottom of condenser
        const condTopW = 24;                     // top width (wider)
        const condBotW = 14;                     // bottom width (narrower)

        // Mounting collar/bracket connecting condenser to stage
        g.fillStyle(BM, 1);
        g.fillRect(condCX - condTopW / 2 - 1, condTop - 2, condTopW + 2, 3);
        g.lineStyle(1, BD, 0.8);
        g.strokeRect(condCX - condTopW / 2 - 1, condTop - 2, condTopW + 2, 3);

        // Main cone body (trapezoid - wider at top, narrower at bottom)
        g.fillStyle(BD, 1);
        g.beginPath();
        g.moveTo(condCX - condTopW / 2, condTop);          // top left
        g.lineTo(condCX + condTopW / 2, condTop);          // top right
        g.lineTo(condCX + condBotW / 2, condBot);          // bottom right
        g.lineTo(condCX - condBotW / 2, condBot);          // bottom left
        g.closePath();
        g.fillPath();

        // Left face highlight
        g.fillStyle(BL, 0.35);
        g.beginPath();
        g.moveTo(condCX - condTopW / 2, condTop);
        g.lineTo(condCX - condTopW / 2 + 5, condTop + 2);
        g.lineTo(condCX - condBotW / 2 + 3, condBot - 2);
        g.lineTo(condCX - condBotW / 2, condBot);
        g.closePath();
        g.fillPath();

        // Right face shadow
        g.fillStyle(0x101018, 0.3);
        g.beginPath();
        g.moveTo(condCX + condTopW / 2, condTop);
        g.lineTo(condCX + condBotW / 2, condBot);
        g.lineTo(condCX + condBotW / 2 - 3, condBot - 2);
        g.lineTo(condCX + condTopW / 2 - 5, condTop + 2);
        g.closePath();
        g.fillPath();

        // Outline
        g.lineStyle(1.5, BM, 0.8);
        g.beginPath();
        g.moveTo(condCX - condTopW / 2, condTop);
        g.lineTo(condCX + condTopW / 2, condTop);
        g.lineTo(condCX + condBotW / 2, condBot);
        g.lineTo(condCX - condBotW / 2, condBot);
        g.closePath();
        g.strokePath();

        // ── BASE — wide flat rectangle, sits on bench ──────────────────
        g.fillStyle(W, 1);
        g.fillRoundedRect(ox - 68, oy + 58, 136, 22, 7);
        g.fillStyle(WL, 0.75);
        g.fillRoundedRect(ox - 64, oy + 60, 128, 9, 5);
        g.lineStyle(1.5, WD, 1);
        g.strokeRoundedRect(ox - 68, oy + 58, 136, 22, 7);
        // Feet
        g.fillStyle(WD, 1);
        g.fillRoundedRect(ox - 60, oy + 78, 18, 7, 3);
        g.fillRoundedRect(ox + 42, oy + 78, 18, 7, 3);


        // ── C-ARM — four-segment C-shape: diagonal, vertical, diagonal, horizontal ──────
        // Body tube center is now at npX, width is 28, so edges at npX±14
        const armStartX = npX + 14;            // start at right edge of body tube (left visually when flipped)
        const armStartY = oy - 127;            // at top of nosepiece trapezoid
        const armOutX = ox + 48;               // extend out left (when flipped)
        const corner1Y = oy - 90;              // first corner (end of upper diagonal) - below start
        const corner2Y = oy - 35;              // second corner (end of vertical)
        const corner3X = ox + 20;              // third corner (end of lower diagonal)
        const corner3Y = oy - 15;              // at condenser level
        const armEndX = ox + 10;               // end before condenser
        const armThickness = 8;                // arm thickness

        // C-ARM FILL (white fill between inner and outer outlines)
        g.fillStyle(W, 1);
        g.beginPath();
        // Follow inner outline
        g.moveTo(armStartX, armStartY);              // start at nosepiece
        g.lineTo(armOutX - 10, corner1Y);            // diagonal down-left
        g.lineTo(armOutX - 10, corner2Y);            // vertical down
        g.lineTo(corner3X - 5, corner3Y);            // diagonal down-right
        g.lineTo(armEndX, corner3Y);                 // horizontal right to end
        // Connect to outer outline and follow it in reverse
        g.lineTo(armEndX + 8, corner3Y + 45);        // connect to outer end
        g.lineTo(corner3X + 15, corner3Y + 45);      // outer horizontal (reversed)
        g.lineTo(armOutX + 10, corner2Y);            // outer diagonal (reversed)
        g.lineTo(armOutX + 10, corner1Y);            // outer vertical (reversed)
        g.lineTo(armStartX - 5, armStartY - 60);     // outer diagonal to start (reversed)
        g.closePath();
        g.fillPath();

        // C-ARM INNER OUTLINE (4 segments following colored outline)
        g.lineStyle(8, W, 1);
        g.beginPath();
        g.moveTo(armStartX, armStartY);              // start at nosepiece
        g.lineTo(armOutX - 10, corner1Y);            // diagonal down-left
        g.lineTo(armOutX - 10, corner2Y);            // vertical down
        g.lineTo(corner3X - 5, corner3Y);            // diagonal down-right
        g.lineTo(armEndX, corner3Y);                 // horizontal right to end
        g.strokePath();

        // C-ARM OUTER OUTLINE (following pink lines - creates arm thickness)
        g.lineStyle(8, W, 1);
        g.beginPath();
        g.moveTo(armStartX - 5, armStartY - 60);     // start higher up, near body tube
        g.lineTo(armOutX + 10, corner1Y);            // diagonal down-left (outer) - end at same Y as inner
        g.lineTo(armOutX + 10, corner2Y);            // vertical down (outer) - same Y coordinates as inner
        g.lineTo(corner3X + 15, corner3Y + 45);      // diagonal down-right (outer) - extended much farther lower
        g.lineTo(armEndX + 8, corner3Y + 45);        // horizontal right (outer) - extended much farther lower
        g.strokePath();

        // ── FOCUS KNOBS — coarse and fine adjustment knobs on C-arm ──────────────
        // Position knobs spread out along upper diagonal section of arm
        // Coarse knob: positioned away from body tube, very high on arm (near body tube level)
        const coarseKnobX = armStartX + (armOutX - 10 - armStartX) * 0.30;  // 30% along X (a bit more left)
        const coarseKnobY = armStartY - 15;                                 // Positioned high, at body tube level
        // Fine knob: further down the diagonal with more spacing
        const fineKnobX = armStartX + (armOutX - 10 - armStartX) * 0.60;    // 60% along X
        const fineKnobY = armStartY + (corner1Y - armStartY) * 0.30;        // 30% along Y (higher vertically)
        const knobR = 6;                             // knob radius

        // Coarse focus knob (upper) - solid dark circle like reference
        g.fillStyle(BD, 1);
        g.fillCircle(coarseKnobX, coarseKnobY, knobR);
        // Subtle highlight for 3D effect
        g.fillStyle(BL, 0.35);
        g.fillCircle(coarseKnobX - 2, coarseKnobY - 2, 2.5);
        // Dark outline
        g.lineStyle(1.5, 0x000000, 0.6);
        g.strokeCircle(coarseKnobX, coarseKnobY, knobR);

        // Fine focus knob (lower) - lighter gray circle like reference
        g.fillStyle(BM, 1);
        g.fillCircle(fineKnobX, fineKnobY, knobR - 1);  // slightly smaller
        // Subtle highlight for 3D effect
        g.fillStyle(WL, 0.6);
        g.fillCircle(fineKnobX - 1.5, fineKnobY - 1.5, 2);
        // Light outline
        g.lineStyle(1.5, BD, 0.8);
        g.strokeCircle(fineKnobX, fineKnobY, knobR - 1);

        // ── VERTICAL SUPPORT PILLAR — connects stage/condenser area to base ──────────────
        // Runs from stage bottom down to base, connects directly to shark fin
        const pillarX = ox + 6;                // positioned to connect with shark fin (right edge at ox+10)
        const pillarTop = stageY + stageH;     // start at stage bottom (connected to condenser)
        const pillarBot = oy + 58;             // end at base level
        const pillarW = 8;                     // pillar width

        // Draw pillar as stroke to match C-arm style
        g.lineStyle(8, W, 1);
        g.beginPath();
        g.moveTo(pillarX, pillarTop);
        g.lineTo(pillarX, pillarBot);
        g.strokePath();

        // ── SHARK FIN / INCLINATION BRACE ─────────────────────────────────────
        // Triangular gusset to the LEFT of mirror (when flipped).
        // Since microscope is flipped with scaleX:-1, use POSITIVE x to appear left.
        // Right side: straight vertical. Left side: angled diagonal. Top: rounded corner.
        const finRight = ox + 10;              // right edge (straight vertical line)
        const finTop   = oy - 15;              // top of curve
        const finBaseLeft = ox + 48;           // left extent at base (wide)

        g.fillStyle(0xE0E0E0, 1);              // light gray to distinguish from white pillar
        g.beginPath();
        g.moveTo(finRight, finTop + 10);       // start on right side, below top
        g.lineTo(finRight, oy + 58);           // straight down to base (RIGHT EDGE - STRAIGHT)
        g.lineTo(finBaseLeft, oy + 58);        // along base to left (wide)
        g.lineTo(finRight + 18, finTop + 8);   // diagonal up-inward to near top
        // Multi-point smooth curve at top
        g.lineTo(finRight + 12, finTop + 4);   // curve point 1
        g.lineTo(finRight + 6, finTop + 5);    // curve point 2
        g.lineTo(finRight, finTop + 10);       // back to start
        g.closePath();
        g.fillPath();

        // Subtle highlight on the fin's face
        g.fillStyle(0xF0F0F0, 0.22);           // lighter gray for highlight
        g.beginPath();
        g.moveTo(finRight + 4, finTop + 14);
        g.lineTo(finRight + 4, oy + 50);
        g.lineTo(finBaseLeft - 8, oy + 52);
        g.lineTo(finRight + 14, finTop + 12);
        g.closePath();
        g.fillPath();

        // Outline - left diagonal edge, top curve, and base
        g.lineStyle(1.5, WD, 0.65);
        g.beginPath();
        g.moveTo(finRight, oy + 58);
        g.lineTo(finBaseLeft, oy + 58);
        g.lineTo(finRight + 18, finTop + 8);
        g.lineTo(finRight + 12, finTop + 4);
        g.lineTo(finRight + 6, finTop + 5);
        g.lineTo(finRight, finTop + 10);
        g.strokePath();

        // ── INCLINATION JOINT — circular pivot bolt on the fin ────────────────
        // Disc positioned below the top, slightly left of center
        const ijX = ox + 20;
        const ijY = oy + 5;
        // Outer disc (smaller sizing)
        g.fillStyle(WD, 1);
        g.fillCircle(ijX, ijY, 7);
        // Middle ring
        g.fillStyle(W, 1);
        g.fillCircle(ijX, ijY, 5);
        // Center hub
        g.fillStyle(WD, 0.9);
        g.fillCircle(ijX, ijY, 2.5);
        // Highlight spot
        g.fillStyle(WL, 0.55);
        g.fillCircle(ijX - 1.5, ijY - 1.5, 1.5);
        g.lineStyle(1, WD, 0.85);
        g.strokeCircle(ijX, ijY, 7);

        // Define body tube position (used by eyepiece and nosepiece)
        // Aligned with optical axis (mirror, condenser, stage)
        const tubeX = npX;             // center x - aligned with optical axis
        const tubeW = 28;              // width
        const tubeTop = oy - 215;      // top (shifted down a bit more)
        const tubeBot = oy - 121;      // bottom (shifted down, maintains tube length)

        // ── EYEPIECE — two-cylinder shape matching reference ───────────
        const epCX = tubeX;  // center x = center of body tube

        // Lower sleeve — wider section that fits over the body tube top
        g.fillStyle(BD, 1);
        g.fillRoundedRect(epCX - 13, tubeTop - 14, 26, 14, 4);
        g.fillStyle(BL, 0.4);
        g.fillRect(epCX - 11, tubeTop - 13, 5, 10);

        // Upper shaft — narrower tube rising straight up
        g.fillStyle(BD, 1);
        g.fillRoundedRect(epCX - 8, tubeTop - 58, 16, 47, 4);
        // Shaft left-face highlight
        g.fillStyle(0x505058, 0.5);
        g.fillRect(epCX - 6, tubeTop - 56, 4, 42);

        // Tip cap — very slightly wider flat end at the very top
        g.fillStyle(BD, 1);
        g.fillRoundedRect(epCX - 10, tubeTop - 60, 20, 6, 3);

        // ── REVOLVING NOSEPIECE — inverted trapezoid below body tube ──────
        // WIDE at the top (disc platform at body-tube bottom),
        // NARROWS toward the bottom where objectives attach.
        const rnpCX    = tubeX;      // same centre as body tube
        const rnpTop   = tubeBot;    // flush with body tube bottom
        const rnpBot   = tubeBot + 18;   // 18px lower
        const rnpTopHW = 14;         // half-width at top  — matches body tube (28px total)
        const rnpBotHW = 10;         // half-width at bottom — narrow neck (20px total)

        // Inverted-trapezoid body (wide at top, narrowing downward)
        g.fillStyle(BD, 1);
        g.beginPath();
        g.moveTo(rnpCX - rnpTopHW, rnpTop);   // top-left
        g.lineTo(rnpCX + rnpTopHW, rnpTop);   // top-right
        g.lineTo(rnpCX + rnpBotHW, rnpBot);   // bottom-right (narrow)
        g.lineTo(rnpCX - rnpBotHW, rnpBot);   // bottom-left  (narrow)
        g.closePath();
        g.fillPath();

        // Top highlight strip
        g.fillStyle(BL, 0.35);
        g.fillRect(rnpCX - rnpTopHW + 2, rnpTop + 1, (rnpTopHW * 2) - 4, 4);

        // Bottom shadow strip
        g.fillStyle(0x101018, 0.45);
        g.fillRect(rnpCX - rnpBotHW, rnpBot - 3, rnpBotHW * 2, 3);

        // Outline
        g.lineStyle(1, 0x101018, 0.8);
        g.beginPath();
        g.moveTo(rnpCX - rnpTopHW, rnpTop);
        g.lineTo(rnpCX + rnpTopHW, rnpTop);
        g.lineTo(rnpCX + rnpBotHW, rnpBot);
        g.lineTo(rnpCX - rnpBotHW, rnpBot);
        g.closePath();
        g.strokePath();

        // ── BODY TUBE — vertical tube connecting eyepiece and nosepiece ────────
        // Drawn AFTER nosepiece so it appears on top
        g.fillStyle(W, 1);
        g.fillRoundedRect(tubeX - tubeW/2, tubeTop, tubeW, tubeBot - tubeTop, 7);
        g.fillStyle(WL, 0.7);
        g.fillRect(tubeX - tubeW/2 + 2, tubeTop + 4, 11, (tubeBot - tubeTop) - 8);
        g.fillStyle(WD, 0.4);
        g.fillRect(tubeX + tubeW/2 - 7, tubeTop + 4, 5, (tubeBot - tubeTop) - 8);
        g.lineStyle(1, WD, 0.65);
        g.strokeRoundedRect(tubeX - tubeW/2, tubeTop, tubeW, tubeBot - tubeTop, 7);

        // ── TURRET DISC — slightly tilted bar hanging below nosepiece ────────
        const tdHW  = 24;          // half-width (48px total)
        const tdH   = 10;
        const tdAng = 0.18;        // ~10° tilt — left end higher, right end lower
        const tdCX  = rnpCX;
        const tdCY  = rnpBot + 1;   // raised so top-right corner aligns with rnpBot
        const tdCA  = Math.cos(tdAng), tdSA = Math.sin(tdAng);
        const hw = tdHW, hh = tdH / 2;

        // 4 corners of the tilted rectangle
        const tdTL = [tdCX - hw * tdCA + hh * tdSA,  tdCY - hw * tdSA - hh * tdCA];
        const tdTR = [tdCX + hw * tdCA + hh * tdSA,  tdCY + hw * tdSA - hh * tdCA];
        const tdBR = [tdCX + hw * tdCA - hh * tdSA,  tdCY + hw * tdSA + hh * tdCA];
        const tdBL = [tdCX - hw * tdCA - hh * tdSA,  tdCY - hw * tdSA + hh * tdCA];

        g.fillStyle(BM, 1);
        g.beginPath();
        g.moveTo(tdTL[0], tdTL[1]);
        g.lineTo(tdTR[0], tdTR[1]);
        g.lineTo(tdBR[0], tdBR[1]);
        g.lineTo(tdBL[0], tdBL[1]);
        g.closePath();
        g.fillPath();

        // Top-face highlight strip
        g.fillStyle(BL, 0.45);
        g.beginPath();
        g.moveTo(tdTL[0] + tdCA * 2, tdTL[1] + tdSA * 2);
        g.lineTo(tdTR[0] - tdCA * 2, tdTR[1] - tdSA * 2);
        g.lineTo(tdTR[0] - tdCA * 2 + tdSA * 3, tdTR[1] - tdSA * 2 + tdCA * 3);
        g.lineTo(tdTL[0] + tdCA * 2 + tdSA * 3, tdTL[1] + tdSA * 2 + tdCA * 3);
        g.closePath();
        g.fillPath();

        // Bottom shadow strip
        g.fillStyle(0x101018, 0.5);
        g.beginPath();
        g.moveTo(tdBL[0], tdBL[1]);
        g.lineTo(tdBR[0], tdBR[1]);
        g.lineTo(tdBR[0] - tdSA * 2, tdBR[1] - tdCA * 2);
        g.lineTo(tdBL[0] - tdSA * 2, tdBL[1] - tdCA * 2);
        g.closePath();
        g.fillPath();

        // Outline
        g.lineStyle(1, 0x101018, 0.85);
        g.beginPath();
        g.moveTo(tdTL[0], tdTL[1]);
        g.lineTo(tdTR[0], tdTR[1]);
        g.lineTo(tdBR[0], tdBR[1]);
        g.lineTo(tdBL[0], tdBL[1]);
        g.closePath();
        g.strokePath();

        // ── OBJECTIVES — lenses hanging from the turret disc bottom ─────────
        // ACTIVE objective (straight down from centre, longest barrel)
        const aObjCX  = rnpCX;
        const aObjTop = tdCY + hh * tdCA;   // bottom centre of tilted disc
        g.fillStyle(BD, 1);
        g.fillRoundedRect(aObjCX - 6, aObjTop, 12, 35, 3);
        g.fillStyle(BL, 0.38);
        g.fillRect(aObjCX - 4, aObjTop + 3, 3, 28);
        // Identification colour band (gold = 40×)
        g.fillStyle(0xBB8822, 1);
        g.fillRect(aObjCX - 6, aObjTop + 14, 12, 4);
        // Bottom lens housing
        g.fillStyle(BM, 1);
        g.fillRoundedRect(aObjCX - 7, aObjTop + 31, 14, 8, 3);
        // Lens glass
        g.fillStyle(0x3366AA, 0.45);
        g.fillEllipse(aObjCX, aObjTop + 39, 10, 5);
        g.lineStyle(0.8, 0x303048, 0.7);
        g.strokeRoundedRect(aObjCX - 6, aObjTop, 12, 35, 3);

        // LEFT objective (short 4×, angled outward — starts 25% along bottom edge)
        const la   = -0.58;
        const lOX  = tdBL[0] + (tdBR[0] - tdBL[0]) * 0.25,
              lOY  = tdBL[1] + (tdBR[1] - tdBL[1]) * 0.25 - 4;
        const lL   = 22, lW = 8;
        const lDX  = Math.sin(la) * lL, lDY = Math.cos(la) * lL;
        const lPX  = Math.cos(la) * lW / 2, lPY = -Math.sin(la) * lW / 2;
        g.fillStyle(BM, 0.72);
        g.beginPath();
        g.moveTo(lOX - lPX, lOY - lPY);
        g.lineTo(lOX + lPX, lOY + lPY);
        g.lineTo(lOX + lDX + lPX, lOY + lDY + lPY);
        g.lineTo(lOX + lDX - lPX, lOY + lDY - lPY);
        g.closePath();
        g.fillPath();
        g.fillStyle(BL, 0.6);
        g.fillCircle(lOX + lDX, lOY + lDY, 4);

        // RIGHT objective (medium 10×, angled outward — starts 75% along bottom edge)
        const ra   = 0.58;
        const rOX  = tdBL[0] + (tdBR[0] - tdBL[0]) * 0.75,
              rOY  = tdBL[1] + (tdBR[1] - tdBL[1]) * 0.75 - 4;
        const rL   = 24, rW = 8;
        const rDX  = Math.sin(ra) * rL, rDY = Math.cos(ra) * rL;
        const rPX  = Math.cos(ra) * rW / 2, rPY = -Math.sin(ra) * rW / 2;
        g.fillStyle(BM, 0.72);
        g.beginPath();
        g.moveTo(rOX - rPX, rOY - rPY);
        g.lineTo(rOX + rPX, rOY + rPY);
        g.lineTo(rOX + rDX + rPX, rOY + rDY + rPY);
        g.lineTo(rOX + rDX - rPX, rOY + rDY - rPY);
        g.closePath();
        g.fillPath();
        g.fillStyle(BL, 0.6);
        g.fillCircle(rOX + rDX, rOY + rDY, 4);


    }

    // ─── MICROSCOPE INTERACTION ───────────────────────────────────────────────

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
        const vpX = -410;
        const vpY = 10;
        const vpR = 270;
        const panelX  = 330;
        const panelW  = 700;
        const panelH  = 880;
        const panelL  = panelX - panelW / 2;
        const panelT  = -panelH / 2;

        // ── LEFT PANEL: Circular viewport ──
        const viewBg = this.add.graphics();
        viewBg.fillStyle(0x080810, 1);
        viewBg.fillCircle(vpX, vpY, vpR);
        viewBg.lineStyle(12, 0x1A1A2A, 1);
        viewBg.strokeCircle(vpX, vpY, vpR);
        viewBg.lineStyle(4, 0x2A3A55, 1);
        viewBg.strokeCircle(vpX, vpY, vpR - 14);

        // Crosshair / reticle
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

        // Organism graphic — positioned at viewport center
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

        // ── Back button ──
        const backBtn = this.add.text(
            -width / 2 + 100, -height / 2 + 50,
            '← Back to Lab', {
                fontSize: '20px', fontFamily: 'Arial Black',
                color: '#FFD700', stroke: '#000', strokeThickness: 3,
                backgroundColor: '#00000099',
                padding: { x: 14, y: 8 }
            }
        ).setOrigin(0, 0.5).setInteractive({ cursor: 'pointer' });

        backBtn.on('pointerover', () => this.tweens.add({ targets: backBtn, scale: 1.06, duration: 100 }));
        backBtn.on('pointerout',  () => this.tweens.add({ targets: backBtn, scale: 1.0,  duration: 100 }));
        backBtn.on('pointerdown', () => {
            if (this.inMicroscopeView && !this.completionInProgress) {
                this.exitMicroscopeView();
            }
        });
        this.microscopeViewContainer.add(backBtn);

        // Show first organism
        this.showOrganism(0);
    }

    createDishSelector(panelCenterX, dishY) {
        const spacing    = 100;
        const startX     = panelCenterX - spacing * 2;
        const dishLabels = ['E. coli', 'Lacto.', 'Salm.', 'Penic.', 'Staph.'];

        // Define realistic organism characteristics based on microbiology
        const organisms = [
            {
                // E. coli - greyish-white, smooth, opaque colonies
                agarColor: 0xFFE8D8, colonyColor: 0xE8DDD0,
                colonySize: 1.8, opacity: 0.9, sheen: true
            },
            {
                // Lactobacillus - white/cream, small colonies
                agarColor: 0xF5F0E8, colonyColor: 0xF8F5F0,
                colonySize: 1.3, opacity: 0.85, sheen: false
            },
            {
                // Salmonella - pink/red with some black centers on XLD agar
                agarColor: 0xFFD8D8, colonyColor: 0xFF9999,
                colonySize: 1.6, opacity: 0.88, blackCenter: true
            },
            {
                // Penicillium - blue-green fuzzy mold
                agarColor: 0xE8F5E8, colonyColor: 0x6B9B7B,
                colonySize: 2.5, opacity: 0.75, fuzzy: true
            },
            {
                // Staphylococcus aureus - golden yellow, smooth, shiny
                agarColor: 0xFFF5E8, colonyColor: 0xFFCC66,
                colonySize: 2.0, opacity: 0.92, shiny: true
            }
        ];

        this.dishButtons = [];

        this.organisms.forEach((_org, i) => {
            const bx = startX + i * spacing;
            const dc = this.add.container(bx, dishY);
            const orgData = organisms[i];

            const dishBg = this.add.graphics();
            dishBg.fillStyle(0x1A1A2E, 1);
            dishBg.fillCircle(0, 0, 36);
            dishBg.lineStyle(3, 0x3A3A55, 1);
            dishBg.strokeCircle(0, 0, 36);

            const agar = this.add.graphics();

            // Translucent agar base (jelly-like appearance)
            agar.fillStyle(orgData.agarColor, 0.4);
            agar.fillCircle(0, 0, 26);

            // Add subtle gradient rim for depth (like real agar)
            agar.lineStyle(1.5, orgData.agarColor, 0.6);
            agar.strokeCircle(0, 0, 26);
            agar.lineStyle(0.5, 0xFFFFFF, 0.2);
            agar.strokeCircle(0, 0, 25);

            // QUADRANT STREAKING PATTERN (standard microbiology technique)
            // Quadrant 1: Dense initial streak
            agar.lineStyle(1.2, orgData.colonyColor, 0.5);
            agar.beginPath();
            agar.moveTo(-20, -18);
            agar.lineTo(-12, -20);
            agar.lineTo(-4, -18);
            agar.lineTo(4, -20);
            agar.lineTo(12, -18);
            agar.strokePath();

            // Quadrant 2: Medium density
            agar.lineStyle(1.0, orgData.colonyColor, 0.4);
            agar.beginPath();
            agar.moveTo(15, -12);
            agar.lineTo(20, -6);
            agar.lineTo(18, 2);
            agar.lineTo(22, 8);
            agar.strokePath();

            // Quadrant 3: Lower density
            agar.lineStyle(0.8, orgData.colonyColor, 0.35);
            agar.beginPath();
            agar.moveTo(12, 14);
            agar.lineTo(6, 18);
            agar.lineTo(-2, 16);
            agar.lineTo(-8, 20);
            agar.strokePath();

            // Quadrant 4: Isolated colonies (most diluted)
            agar.lineStyle(0.6, orgData.colonyColor, 0.3);
            agar.beginPath();
            agar.moveTo(-14, 12);
            agar.lineTo(-18, 6);
            agar.lineTo(-16, -2);
            agar.strokePath();

            // Draw discrete colonies along streaks
            // Quadrant 1: Many colonies
            this.drawColonies(agar, orgData, [
                [-18, -16], [-10, -18], [-2, -16], [6, -18], [10, -16]
            ]);

            // Quadrant 2: Fewer colonies
            this.drawColonies(agar, orgData, [
                [18, -10], [20, -2], [19, 4], [21, 10]
            ]);

            // Quadrant 3: Even fewer
            this.drawColonies(agar, orgData, [
                [10, 16], [2, 18], [-6, 18]
            ]);

            // Quadrant 4: Isolated individual colonies (ideal for picking)
            this.drawColonies(agar, orgData, [
                [-16, 10], [-18, 2], [-15, -4]
            ]);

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

    // Helper method to draw realistic bacterial/fungal colonies
    drawColonies(graphics, orgData, positions) {
        positions.forEach(([x, y]) => {
            const size = orgData.colonySize;

            if (orgData.fuzzy) {
                // Penicillium - fuzzy mold appearance
                graphics.fillStyle(orgData.colonyColor, orgData.opacity);
                graphics.fillCircle(x, y, size);
                // Add fuzzy edges
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    const fx = x + Math.cos(angle) * size * 0.8;
                    const fy = y + Math.sin(angle) * size * 0.8;
                    graphics.fillCircle(fx, fy, size * 0.3);
                }
            } else if (orgData.blackCenter) {
                // Salmonella - pink with black center
                graphics.fillStyle(orgData.colonyColor, orgData.opacity);
                graphics.fillCircle(x, y, size);
                graphics.fillStyle(0x000000, 0.7);
                graphics.fillCircle(x, y, size * 0.4);
            } else {
                // Standard smooth colony (E. coli, Staph, Lacto)
                graphics.fillStyle(orgData.colonyColor, orgData.opacity);
                graphics.fillCircle(x, y, size);

                // Add sheen/shine for metallic or shiny colonies
                if (orgData.sheen || orgData.shiny) {
                    graphics.fillStyle(0xFFFFFF, 0.3);
                    graphics.fillCircle(x - size * 0.3, y - size * 0.3, size * 0.4);
                }
            }
        });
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
            g.fillStyle(0xFF6644, 0.85);
            g.fillRoundedRect(-22, -9, 44, 18, 9);
            g.lineStyle(1.5, 0xFF8866, 0.6);
            g.beginPath(); g.moveTo(22, 0); g.lineTo(36, -10); g.lineTo(50, 4); g.lineTo(64, -6); g.strokePath();
            g.beginPath(); g.moveTo(-22, 0); g.lineTo(-36, 10); g.lineTo(-50, -4); g.lineTo(-64, 6); g.strokePath();
            g.restore();
        });
    }

    drawLactobacillus(g) {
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
            g.lineStyle(1, 0x22AA66, 0.38);
            for (let i = 0; i < chain.length - 1; i++) {
                const [x1, y1] = chain[i], [x2, y2] = chain[i + 1];
                g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokePath();
            }
        });
    }

    drawSalmonella(g) {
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
        g.fillStyle(0xDDDDFF, 0.1);
        g.fillCircle(0, 0, 300);

        g.lineStyle(1.5, 0x3355AA, 0.22);
        [[-200, -120, 80, 60], [100, -180, -60, 80], [-60, 100, 140, -80]].forEach(([x1, y1, dx, dy]) => {
            g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + dx, y1 + dy); g.strokePath();
        });

        const moldCenters = [[-78, -42], [62, -78], [-32, 58], [108, 38], [-118, 78]];
        moldCenters.forEach(([cx, cy]) => {
            g.lineStyle(3, 0x4466CC, 0.85);
            g.beginPath(); g.moveTo(cx, cy + 52); g.lineTo(cx, cy); g.strokePath();
            for (let b = 0; b < 5; b++) {
                const angle = (-Math.PI / 2) + (b - 2) * 0.3;
                const bx = cx + Math.cos(angle) * 26;
                const by = cy + Math.sin(angle) * 26;
                g.lineStyle(2, 0x4466CC, 0.72);
                g.beginPath(); g.moveTo(cx, cy); g.lineTo(bx, by); g.strokePath();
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
            g.fillStyle(0xFF88CC, 0.88);
            g.fillCircle(cx, cy, 13);
            g.lineStyle(1, 0xFF44AA, 0.5);
            g.strokeCircle(cx, cy, 13);

            for (let c = 0; c < count; c++) {
                const ang = (c / count) * Math.PI * 2;
                const r   = 20 + (c % 2) * 8;
                const px  = cx + Math.cos(ang) * r;
                const py  = cy + Math.sin(ang) * r;
                g.fillStyle(0xFF88CC, 0.78);
                g.fillCircle(px, py, 11);
                g.lineStyle(1, 0xFF44AA, 0.38);
                g.strokeCircle(px, py, 11);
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
                this.completionInProgress = true;  // Lock completion state
                this.completionTimer = this.time.delayedCall(1500, () => this.playCompletionSequence());
            } else {
                this.time.delayedCall(3200, () => {
                    const next = this.organisms.findIndex(o => !o.identified);
                    if (next !== -1) {
                        this.hideFeedback();
                        this.showOrganism(next);
                    }
                });
            }
        } else {
            this.showOrganismFeedback(org, false);
            const wrongBtn = guess === 'beneficial' ? this.beneficialBtn : this.harmfulBtn;
            this.tweens.add({ targets: wrongBtn, x: wrongBtn.x - 10, duration: 55, yoyo: true, repeat: 5, ease: 'Linear' });
            this.time.delayedCall(2600, () => this.hideFeedback());
        }
    }

    showOrganismFeedback(org, correct) {
        if (this.feedbackBox) { this.feedbackBox.destroy(); this.feedbackBox = null; }

        const panelX  = 330;
        const feedY   = 200;
        const slideY  = 228;

        this.feedbackBox = this.add.container(panelX, slideY);

        const bgColor     = correct ? 0x001A0A : 0x1A0000;
        const borderColor = correct ? 0x44FF88 : 0xFF4444;

        const boxBg = this.add.rectangle(0, 0, 820, 210, bgColor, 0.97);
        const boxBorder = this.add.graphics();
        boxBorder.lineStyle(4, borderColor, 1);
        boxBorder.strokeRect(-410, -105, 820, 210);

        const statusIcon = this.add.text(-365, -28, correct ? '✓' : '✗', {
            fontSize: '54px', color: correct ? '#44FF88' : '#FF4444'
        }).setOrigin(0.5);

        const quoteText = this.add.text(-305, -46, `Minion: "${org.minionQuote}"`, {
            fontSize: '19px', fontFamily: 'Arial',
            color: '#FFFFFF', align: 'left',
            wordWrap: { width: 640 }
        }).setOrigin(0, 0);

        const factText = this.add.text(0, 56, org.fact, {
            fontSize: '18px', fontFamily: 'Arial',
            color: correct ? '#88FFBB' : '#FF8888',
            align: 'center', wordWrap: { width: 780 }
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
            const baseX = cx - bw / 2 + (i % 8) * 36;
            const baseY = cy - bh / 2 + Math.floor(i / 8) * 46;
            const offsetX = Phaser.Math.Between(-6, 6);
            const offsetY = Phaser.Math.Between(-7, 7);

            // Clamp positions to stay within cork surface bounds
            const tx = Phaser.Math.Clamp(baseX + offsetX, cx - bw / 2 + 6, cx + bw / 2 - 6);
            const ty = Phaser.Math.Clamp(baseY + offsetY, cy - bh / 2 + 6, cy + bh / 2 - 6);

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
        g.fillRect(cx - 50, cy - 90, 64, 24);
        g.lineStyle(1, 0x2233AA, 0.9);
        g.strokeRect(cx - 50, cy - 90, 64, 24);

        g.setDepth(4);

        this.add.text(cx - 18, cy - 78, 'KARLEE', {
            fontSize: '12px', fontFamily: 'Arial Black', color: '#FFFFFF'
        }).setOrigin(0.5).setDepth(5);
    }

    // ─── PROGRESS UI ─────────────────────────────────────────────────────────

    createProgressUI() {
        const { width } = this.cameras.main;
        const container = this.add.container(width / 2, 50);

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
        this.progressText = this.add.text(0, -18, 'Organisms Identified: 0 / 5', {
            fontSize: '19px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5);

        container.add([bg, this.progressBarBg, this.progressBarFill, this.progressText]);
        container.setDepth(20);

        this.updateProgressBar(0);
    }

    updateProgressBar(count) {
        this.progressBarFill.clear();
        const fillW = (count / this.totalOrganisms) * 290;
        if (fillW > 0) {
            this.progressBarFill.fillStyle(0x44DD88, 1);
            this.progressBarFill.fillRoundedRect(-145, 2, fillW, 20, 9);

            // Highlight on top
            this.progressBarFill.fillStyle(0x88FFBB, 0.4);
            this.progressBarFill.fillRoundedRect(-145, 2, fillW, 8, 9);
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
