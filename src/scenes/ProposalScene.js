// Proposal Scene: Minion Orchestra - The Big Question
class ProposalScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ProposalScene' });
    }

    create() {
        const { width, height } = this.cameras.main;
        this.minionData = [];

        this.createBackground(width, height);
        this.createStage(width, height);
        this.createFloatingHearts(width, height);

        // Title fades in
        const title = this.add.text(width / 2, 58, 'MINION HAS A QUESTION...', {
            fontSize: '34px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#880033',
            strokeThickness: 6
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({ targets: title, alpha: 1, duration: 1100, ease: 'Power2' });

        // Build the orchestra
        const words = ['Will', 'you', 'be', 'my', 'girlfriend?'];
        // align feet (localY=57 * scale=0.92 = 52.4) to stage lip (height*0.785)
        const minionBaseY = height * 0.785 - 83 * 0.92;
        const margin = width * 0.10;
        const usableWidth = width - margin * 2;

        words.forEach((word, i) => {
            const targetX = margin + (usableWidth / (words.length - 1)) * i;
            const container = this.createMinionWithSign(-140, minionBaseY, word);
            this.minionData.push({ container, targetX, baseY: minionBaseY });
        });

        // March minions in one by one
        const startDelay = 1000;
        const gap = 800;

        this.minionData.forEach((m, i) => {
            this.time.delayedCall(startDelay + i * gap, () => {
                this.marchMinionIn(m.container, m.targetX, m.baseY);
            });
        });

        // After all arrive → dramatic moment → buttons
        const totalTime = startDelay + words.length * gap + 250;
        this.time.delayedCall(totalTime, () => this.allMinionsReady(width, height));
    }

    createBackground(width, height) {
        const g = this.add.graphics();
        this.drawPastelGradient(g, width, height);
        this.drawVignette(width, height);
        this.drawBackgroundFlowers(width, height);
        this.drawBackgroundHearts(width, height);
        this.drawSparkles(width, height);
        this.drawTitleBanner(width, height);
    }

    drawVignette(width, height) {
        // Soft dark edge fade on the sides and top to add depth
        const vg = this.add.graphics();
        const edgeW = width * 0.18;

        // Left fade
        for (let i = 0; i < 20; i++) {
            const t = 1 - (i / 20);
            vg.fillStyle(0xCC4488, t * 0.12);
            vg.fillRect(i * (edgeW / 20), 0, edgeW / 20 + 1, height * 0.80);
        }
        // Right fade
        for (let i = 0; i < 20; i++) {
            const t = i / 20;
            vg.fillStyle(0xCC4488, t * 0.12);
            vg.fillRect(width - edgeW + i * (edgeW / 20), 0, edgeW / 20 + 1, height * 0.80);
        }
        // Top fade
        for (let i = 0; i < 14; i++) {
            const t = 1 - (i / 14);
            vg.fillStyle(0xAA2266, t * 0.10);
            vg.fillRect(0, i * 6, width, 6);
        }
        // Bottom fade — blends sky into stage
        const fadeH = height * 0.12;
        const fadeY = height * 0.74;
        for (let i = 0; i < 24; i++) {
            const t = i / 24;
            vg.fillStyle(0x880044, t * 0.28);
            vg.fillRect(0, fadeY + i * (fadeH / 24), width, fadeH / 24 + 1);
        }
    }

    drawSparkles(width, height) {
        // Small glitter dots scattered across the background
        const sg = this.add.graphics();
        const sparkleColors = [0xFFFFFF, 0xFFDDEE, 0xFFAACC, 0xFFEEFF];
        for (let i = 0; i < 55; i++) {
            const sx = Phaser.Math.Between(0, width);
            const sy = Phaser.Math.Between(0, height * 0.73);
            const sr = Phaser.Math.FloatBetween(1.2, 3.5);
            const sa = Phaser.Math.FloatBetween(0.3, 0.75);
            const col = sparkleColors[i % sparkleColors.length];
            sg.fillStyle(col, sa);
            sg.fillCircle(sx, sy, sr);
        }

        // Gentle slow pulse on the whole sparkle layer
        this.tweens.add({
            targets: sg,
            alpha: { from: 1, to: 0.45 },
            duration: 2800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    drawTitleBanner(width, height) {
        // Decorative ribbon banner behind the title text
        const bg = this.add.graphics();
        const bw = 620;
        const bh = 64;
        const bx = width / 2 - bw / 2;
        const by = 26;

        // Drop shadow
        bg.fillStyle(0x000000, 0.18);
        bg.fillRoundedRect(bx + 4, by + 4, bw, bh, 16);

        // Banner fill — deep rose with gradient effect
        bg.fillStyle(0xCC2266, 0.82);
        bg.fillRoundedRect(bx, by, bw, bh, 16);

        // Inner highlight
        bg.fillStyle(0xFF88BB, 0.30);
        bg.fillRoundedRect(bx + 6, by + 5, bw - 12, bh / 2 - 2, 10);

        // Border
        bg.lineStyle(2.5, 0xFF44AA, 0.9);
        bg.strokeRoundedRect(bx, by, bw, bh, 16);

        // Small heart accents on each end of the banner
        const heartG = this.add.graphics();
        [[bx + 22, by + bh / 2], [bx + bw - 22, by + bh / 2]].forEach(([hx, hy]) => {
            this.drawHeart(heartG, hx, hy, 18, 0xFF99CC, 0.9);
        });
    }

    drawPastelGradient(g, width, height) {
        const STEPS = 60;
        const bandH = height / STEPS;
        // Soft pastel: light blush → soft pink → gentle rose
        const stops = [
            { r: 255, g: 235, b: 245 }, // 0xFFEBF5 very light blush
            { r: 255, g: 182, b: 220 }, // 0xFFB6DC soft pink
            { r: 255, g: 140, b: 190 }  // 0xFF8CBE gentle rose
        ];
        for (let i = 0; i < STEPS; i++) {
            const t = i / (STEPS - 1);
            let r, gv, b;
            if (t < 0.5) {
                const t2 = t / 0.5;
                r  = Math.round(stops[0].r + (stops[1].r - stops[0].r) * t2);
                gv = Math.round(stops[0].g + (stops[1].g - stops[0].g) * t2);
                b  = Math.round(stops[0].b + (stops[1].b - stops[0].b) * t2);
            } else {
                const t2 = (t - 0.5) / 0.5;
                r  = Math.round(stops[1].r + (stops[2].r - stops[1].r) * t2);
                gv = Math.round(stops[1].g + (stops[2].g - stops[1].g) * t2);
                b  = Math.round(stops[1].b + (stops[2].b - stops[1].b) * t2);
            }
            const color = (r << 16) | (gv << 8) | b;
            g.fillStyle(color, 1);
            g.fillRect(0, i * bandH, width, bandH + 1);
        }
    }

    // Draw a smooth heart using the parametric heart curve
    drawHeart(g, cx, cy, size, color, alpha) {
        g.fillStyle(color, alpha);
        const pts = [];
        const steps = 64;
        for (let i = 0; i < steps; i++) {
            const t = (i / steps) * Math.PI * 2;
            const px = 16 * Math.pow(Math.sin(t), 3);
            const py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            pts.push({ x: cx + px * (size / 17), y: cy + py * (size / 15) });
        }
        g.fillPoints(pts, true);
    }

    // Draw a 5-petal flower
    drawFlower(g, cx, cy, petalSize, color, centerColor, alpha) {
        g.fillStyle(color, alpha);
        for (let p = 0; p < 5; p++) {
            const angle = (p / 5) * Math.PI * 2 - Math.PI / 2;
            const px = cx + Math.cos(angle) * petalSize * 0.7;
            const py = cy + Math.sin(angle) * petalSize * 0.7;
            // Use a circle per petal — fillEllipse does not support rotation
            g.fillCircle(px, py, petalSize * 0.5);
        }
    }

    drawBackgroundFlowers(width, height) {
        const flowerData = [
            { x: width * 0.06, y: height * 0.62, size: 52, color: 0xFFB3DE },
            { x: width * 0.18, y: height * 0.62, size: 38, color: 0xDDA0DD },
            { x: width * 0.28, y: height * 0.58, size: 44, color: 0xFFCCF0 },
            { x: width * 0.48, y: height * 0.66, size: 30, color: 0xFFAACC },
            { x: width * 0.62, y: height * 0.60, size: 48, color: 0xEEBBFF },
            { x: width * 0.75, y: height * 0.58, size: 36, color: 0xFFB8D4 },
            { x: width * 0.88, y: height * 0.64, size: 56, color: 0xFFCCE8 },
            { x: width * 0.93, y: height * 0.68, size: 34, color: 0xDDB8FF },
            { x: width * 0.10, y: height * 0.38, size: 28, color: 0xFFAADD },
            { x: width * 0.38, y: height * 0.30, size: 24, color: 0xFFBBDD },
            { x: width * 0.82, y: height * 0.38, size: 32, color: 0xEECCFF },
        ];

        flowerData.forEach((fd, idx) => {
            const fg = this.add.graphics();

            // Stem
            const stemH = fd.size * 1.4;
            fg.lineStyle(fd.size * 0.12, 0x66BB66, 0.55);
            fg.beginPath();
            fg.moveTo(fd.x, fd.y + fd.size * 0.4);
            fg.lineTo(fd.x, fd.y + fd.size * 0.4 + stemH);
            fg.strokePath();

            // Small leaf off the stem
            fg.fillStyle(0x55AA55, 0.45);
            fg.fillEllipse(fd.x + fd.size * 0.22, fd.y + fd.size * 0.85 + stemH * 0.3, fd.size * 0.55, fd.size * 0.22);

            this.drawFlower(fg, fd.x, fd.y, fd.size, fd.color, null, 0.55);

            // Pivot sway from bottom of stem
            fg.x = 0;
            fg.y = 0;
            this.tweens.add({
                targets: fg,
                angle: Phaser.Math.Between(-6, 6),
                duration: 3200 + idx * 380,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: idx * 150
            });
        });
    }

    drawBackgroundHearts(width, height) {
        // Large static decorative hearts scattered in background
        const heartData = [
            { x: width * 0.05, y: height * 0.25, size: 70,  color: 0xFF85B3, alpha: 0.30 },
            { x: width * 0.14, y: height * 0.50, size: 48,  color: 0xFF69B4, alpha: 0.25 },
            { x: width * 0.22, y: height * 0.18, size: 38,  color: 0xFFAACC, alpha: 0.35 },
            { x: width * 0.33, y: height * 0.62, size: 56,  color: 0xFF1493, alpha: 0.18 },
            { x: width * 0.45, y: height * 0.12, size: 44,  color: 0xFF69B4, alpha: 0.28 },
            { x: width * 0.58, y: height * 0.55, size: 62,  color: 0xFF85B3, alpha: 0.22 },
            { x: width * 0.68, y: height * 0.22, size: 36,  color: 0xFFAACC, alpha: 0.32 },
            { x: width * 0.78, y: height * 0.48, size: 50,  color: 0xFF69B4, alpha: 0.24 },
            { x: width * 0.88, y: height * 0.28, size: 66,  color: 0xFF85B3, alpha: 0.26 },
            { x: width * 0.95, y: height * 0.58, size: 42,  color: 0xFF1493, alpha: 0.20 },
            // A few smaller accent hearts
            { x: width * 0.30, y: height * 0.32, size: 22,  color: 0xFFCCDD, alpha: 0.50 },
            { x: width * 0.55, y: height * 0.35, size: 18,  color: 0xFFBBCC, alpha: 0.45 },
            { x: width * 0.70, y: height * 0.65, size: 26,  color: 0xFFCCEE, alpha: 0.40 },
            { x: width * 0.42, y: height * 0.44, size: 20,  color: 0xFFAABB, alpha: 0.38 },
        ];

        heartData.forEach((hd, idx) => {
            const hg = this.add.graphics();
            this.drawHeart(hg, hd.x, hd.y, hd.size, hd.color, hd.alpha);

            // Gentle floating drift
            const driftY  = Phaser.Math.Between(12, 28);
            const driftX  = Phaser.Math.Between(-15, 15);
            this.tweens.add({
                targets: hg,
                y: `-=${driftY}`,
                x: `+=${driftX}`,
                duration: 3500 + idx * 350,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: idx * 200
            });
        });
    }

    createStage(width, height) {
        const g = this.add.graphics();
        const stageY = height * 0.785;

        // Stage floor
        g.fillStyle(0x7A1550);
        g.fillRect(0, stageY, width, height - stageY);

        // Stage lip
        g.fillStyle(0xBB2277);
        g.fillRect(0, stageY, width, 10);

    }

    createFloatingHearts(width, height) {
        this.time.addEvent({
            delay: 750,
            callback: () => {
                if (!this.scene.isActive('ProposalScene')) return;
                const x = Phaser.Math.Between(30, width - 30);
                const size = Phaser.Math.Between(14, 28);
                const colors = [0xFF69B4, 0xFF1493, 0xFF85C2, 0xFF4DAA];
                const color = colors[Phaser.Math.Between(0, colors.length - 1)];
                const heart = this.add.graphics();
                this.drawHeart(heart, x, height * 0.76, size, color, 0.85);
                this.tweens.add({
                    targets: heart,
                    y: `-=${height * 0.70}`,
                    alpha: { from: 0.85, to: 0 },
                    x: `+=${Phaser.Math.Between(-55, 55)}`,
                    duration: Phaser.Math.Between(3200, 5200),
                    ease: 'Power1',
                    onComplete: () => heart.destroy()
                });
            },
            loop: true
        });
    }

    createMinionWithSign(x, y, word) {
        const container = this.add.container(x, y);
        container.setScale(0.92);

        const isLong = word === 'girlfriend?';
        const sw = isLong ? 130 : 120;
        const sh = 68;
        const sx = -sw / 2;
        const signTopY    = -183;
        const signBotY    = signTopY + sh;  // -132
        const signCenterY = signTopY + sh / 2; // -166

        // Hand grip positions: bottom corners of the sign
        const hGripY = signBotY;           // -132 — hands sit at sign bottom
        const hGripLx = sx + 18;           // left hand x  (inset from corner)
        const hGripRx = -sx - 18;          // right hand x (inset from corner)

        // ── CARDBOARD SIGN ────────────────────────────────────────────────
        const signG = this.add.graphics();

        // Drop shadow
        signG.fillStyle(0x000000, 0.22);
        signG.fillRect(sx + 5, signTopY + 5, sw, sh);

        // Card face — warm tan/kraft colour
        signG.fillStyle(0xC8A96E);
        signG.fillRect(sx, signTopY, sw, sh);

        // Subtle horizontal grain lines
        signG.fillStyle(0xAD8D52, 0.45);
        for (let gy = signTopY + 10; gy < signBotY - 6; gy += 12) {
            signG.fillRect(sx + 4, gy, sw - 8, 2);
        }

        // Light face highlight (top-left catch)
        signG.fillStyle(0xEDD89A, 0.35);
        signG.fillRect(sx + 3, signTopY + 3, sw - 6, sh / 2 - 4);

        // Dark border
        signG.lineStyle(3, 0x7A5C28, 1);
        signG.strokeRect(sx, signTopY, sw, sh);

        // Inner inset border
        signG.lineStyle(1.5, 0x7A5C28, 0.5);
        signG.strokeRect(sx + 5, signTopY + 5, sw - 10, sh - 10);

        // ── GROUND SHADOW ─────────────────────────────────────────────────
        const groundShadow = this.add.ellipse(-5, 100, 90, 14, 0x000000, 0.3);

        // ── ARMS — angled outward from shoulders to sign corners ──────────
        // Shoulder origin ~(±28, -15); hand grip at (hGripLx/Rx, hGripY)
        // Midpoint gives arm centre; slight outward rotation for the angle
        const armCY = ((-15) + hGripY) / 2;   // ≈ -73
        const armH  = Math.abs(hGripY - (-15)) + 10; // ≈ 127

        const armL       = this.add.ellipse(hGripLx - 4, armCY, 18, armH, 0xFFE135);
        const armLShadow = this.add.ellipse(hGripLx - 7, armCY + 2, 12, armH - 4, 0xD4A01E).setAlpha(0.6);
        const armR       = this.add.ellipse(hGripRx + 4, armCY, 18, armH, 0xFFE135);
        const armRHL     = this.add.ellipse(hGripRx + 7, armCY - 2, 12, armH - 4, 0xFFF9C4).setAlpha(0.4);

        // Tilt arms inward slightly so they angle from wide shoulders to sign corners
        armL.setRotation(-0.10);
        armLShadow.setRotation(-0.10);
        armR.setRotation(0.10);
        armRHL.setRotation(0.10);

        // ── BODY (exact Scene1 pill dimensions) ───────────────────────────
        const bodyBack      = this.add.ellipse(0, -3, 90, 118, 0xD4B81E);
        const bodyMain      = this.add.ellipse(0, -3, 86, 114, 0xFFE135);
        const bodyShadow    = this.add.ellipse(-20, -1, 28, 108, 0xD4A01E).setAlpha(0.6);
        const bodyHighlight = this.add.ellipse(18, -8, 24, 88, 0xFFF9C4).setAlpha(0.45);
        const bodyShine     = this.add.ellipse(22, -22, 14, 44, 0xFFFFDD).setAlpha(0.55);

        // ── LEGS (denim, below overalls) — exact Scene1 ───────────────────
        const minionLegLeft  = this.add.rectangle(-16, 69, 15, 17, 0x7AADDB);
        const minionLegRight = this.add.rectangle(16, 69, 15, 17, 0x7AADDB);

        // ── BOOTS — exact Scene1 ──────────────────────────────────────────
        const footL = this.add.ellipse(-18, 83, 26, 19, 0x111111);
        const footR = this.add.ellipse(18, 83, 26, 19, 0x111111);

        // ── OVERALLS — exact Scene1 polygon coordinates ───────────────────
        const overallsGraphics = this.add.graphics();
        // Outer border
        overallsGraphics.fillStyle(0x4A7AA0, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-41, 20); overallsGraphics.lineTo(41, 20);
        overallsGraphics.lineTo(39, 27);  overallsGraphics.lineTo(35, 34);
        overallsGraphics.lineTo(29, 42);  overallsGraphics.lineTo(22, 48);
        overallsGraphics.lineTo(22, 76);  overallsGraphics.lineTo(7, 76);
        overallsGraphics.lineTo(7, 57);   overallsGraphics.lineTo(-7, 57);
        overallsGraphics.lineTo(-7, 76);  overallsGraphics.lineTo(-22, 76);
        overallsGraphics.lineTo(-22, 48); overallsGraphics.lineTo(-29, 42);
        overallsGraphics.lineTo(-35, 34); overallsGraphics.lineTo(-39, 27);
        overallsGraphics.closePath(); overallsGraphics.fillPath();
        // Main fill
        overallsGraphics.fillStyle(0x7AADDB, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-39, 21); overallsGraphics.lineTo(39, 21);
        overallsGraphics.lineTo(37, 28);  overallsGraphics.lineTo(33, 35);
        overallsGraphics.lineTo(27, 43);  overallsGraphics.lineTo(20, 49);
        overallsGraphics.lineTo(20, 75);  overallsGraphics.lineTo(8, 75);
        overallsGraphics.lineTo(8, 58);   overallsGraphics.lineTo(-8, 58);
        overallsGraphics.lineTo(-8, 75);  overallsGraphics.lineTo(-20, 75);
        overallsGraphics.lineTo(-20, 49); overallsGraphics.lineTo(-27, 43);
        overallsGraphics.lineTo(-33, 35); overallsGraphics.lineTo(-37, 28);
        overallsGraphics.closePath(); overallsGraphics.fillPath();
        // Left shadow
        overallsGraphics.fillStyle(0x5B8DB8, 0.45);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-39, 21); overallsGraphics.lineTo(-5, 21);
        overallsGraphics.lineTo(-5, 57);  overallsGraphics.lineTo(-8, 58);
        overallsGraphics.lineTo(-8, 75);  overallsGraphics.lineTo(-20, 75);
        overallsGraphics.lineTo(-20, 49); overallsGraphics.lineTo(-27, 43);
        overallsGraphics.lineTo(-33, 35); overallsGraphics.lineTo(-37, 28);
        overallsGraphics.closePath(); overallsGraphics.fillPath();
        // Right highlight
        overallsGraphics.fillStyle(0x9DC4E8, 0.30);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(8, 21);  overallsGraphics.lineTo(38, 21);
        overallsGraphics.lineTo(37, 28); overallsGraphics.lineTo(33, 35);
        overallsGraphics.lineTo(25, 44); overallsGraphics.lineTo(15, 49);
        overallsGraphics.lineTo(8, 44);
        overallsGraphics.closePath(); overallsGraphics.fillPath();
        // Top dark separator
        overallsGraphics.lineStyle(3, 0x2a2a2a, 1);
        overallsGraphics.beginPath();
        overallsGraphics.moveTo(-41, 20); overallsGraphics.lineTo(41, 20);
        overallsGraphics.strokePath();

        const pocket    = this.add.rectangle(0, 48, 28, 14, 0x5B8DB8);
        const pocketTop = this.add.rectangle(0, 41, 28, 3, 0x4a7aa0);

        // ── STRAPS — exact Scene1 ─────────────────────────────────────────
        const strapGraphics = this.add.graphics();
        strapGraphics.fillStyle(0x5B8DB8, 1);
        strapGraphics.beginPath();
        strapGraphics.moveTo(-18, 20); strapGraphics.lineTo(-27, 20);
        strapGraphics.lineTo(-44, -5); strapGraphics.lineTo(-33, -5);
        strapGraphics.closePath(); strapGraphics.fillPath();
        strapGraphics.beginPath();
        strapGraphics.moveTo(18, 20);  strapGraphics.lineTo(27, 20);
        strapGraphics.lineTo(44, -5);  strapGraphics.lineTo(33, -5);
        strapGraphics.closePath(); strapGraphics.fillPath();

        const btnL   = this.add.circle(-23, 21, 4, 0x1a1a1a);
        const btnLHL = this.add.circle(-22, 20, 2, 0x4a4a4a);
        const btnR   = this.add.circle(23, 21, 4, 0x1a1a1a);
        const btnRHL = this.add.circle(24, 20, 2, 0x4a4a4a);

        // footShineL/R kept for z-order compatibility (invisible placeholders)
        const footShineL = this.add.ellipse(-16, 77, 11, 5, 0x555555).setAlpha(0.35);
        const footShineR = this.add.ellipse(16, 77, 11, 5, 0x555555).setAlpha(0.35);

        // ── HANDS — black gloves gripping the bottom corners of the sign ──
        const handL   = this.add.ellipse(hGripLx, hGripY, 30, 18, 0x1A1A1A);
        const handLSh = this.add.ellipse(hGripLx - 3, hGripY + 1, 20, 16, 0x000000).setAlpha(0.5);
        const handR   = this.add.ellipse(hGripRx, hGripY, 30, 18, 0x1A1A1A);
        const handRHL = this.add.ellipse(hGripRx + 3, hGripY - 1, 20, 16, 0x444444).setAlpha(0.4);

        // 3-finger bumps pointing up into the sign bottom
        const f1L = this.add.circle(hGripLx - 10, hGripY - 5, 5, 0x1A1A1A);
        const f2L = this.add.circle(hGripLx,      hGripY - 8, 5, 0x1A1A1A);
        const f3L = this.add.circle(hGripLx + 10, hGripY - 5, 5, 0x1A1A1A);
        const f1R = this.add.circle(hGripRx - 10, hGripY - 5, 5, 0x1A1A1A);
        const f2R = this.add.circle(hGripRx,      hGripY - 8, 5, 0x1A1A1A);
        const f3R = this.add.circle(hGripRx + 10, hGripY - 5, 5, 0x1A1A1A);

        // ── HAIR — exact Scene1 (body top y≈-62) ─────────────────────────
        const hairGraphics = this.add.graphics();
        hairGraphics.fillStyle(0x111111, 1);
        hairGraphics.fillRect(-9, -63, 18, 5);
        hairGraphics.beginPath();
        hairGraphics.moveTo(-9, -61); hairGraphics.lineTo(-10, -73); hairGraphics.lineTo(-4, -61);
        hairGraphics.closePath(); hairGraphics.fillPath();
        hairGraphics.beginPath();
        hairGraphics.moveTo(-4, -61); hairGraphics.lineTo(-1, -79); hairGraphics.lineTo(4, -61);
        hairGraphics.closePath(); hairGraphics.fillPath();
        hairGraphics.beginPath();
        hairGraphics.moveTo(4, -61); hairGraphics.lineTo(10, -73); hairGraphics.lineTo(9, -61);
        hairGraphics.closePath(); hairGraphics.fillPath();

        // ── GOGGLES — exact Scene1 (y=-24, strap width 76) ───────────────
        const goggleStrap  = this.add.rectangle(0, -24, 76, 7, 0x1a1a1a);
        const goggleFOuter = this.add.circle(0, -24, 22, 0x2a2a2a);
        const goggleFInner = this.add.circle(0, -24, 20, 0x888888);
        const goggleLens   = this.add.circle(0, -24, 17, 0xE8F4F8);
        const lensGrad     = this.add.ellipse(-3, -28, 15, 9, 0xB0D8F0).setAlpha(0.5);
        const lensRefl1    = this.add.ellipse(-5, -28, 7, 5, 0xFFFFFF).setAlpha(0.75);
        const lensRefl2    = this.add.circle(6, -20, 4, 0xFFFFFF).setAlpha(0.4);
        const iris         = this.add.circle(2, -23, 10, 0x4A2810);
        const pupil        = this.add.circle(3, -22, 6, 0x000000);
        const pupilHL      = this.add.circle(5, -24, 2, 0xFFFFFF).setAlpha(0.9);

        // ── MOUTH — exact Scene1 ──────────────────────────────────────────
        const mouthG = this.add.graphics();
        mouthG.lineStyle(3.5, 0x1a1a1a, 1);
        mouthG.beginPath();
        mouthG.arc(0, 3, 9, 0.2, Math.PI - 0.2, false);
        mouthG.strokePath();

        // ── Z-ORDER ASSEMBLY ──────────────────────────────────────────────
        container.add([
            signG,
            groundShadow,
            armL, armLShadow, armR, armRHL,
            minionLegLeft, minionLegRight,
            footL, footR, footShineL, footShineR,
            bodyBack, bodyMain, bodyShadow, bodyHighlight, bodyShine,
            overallsGraphics,
            pocket, pocketTop,
            strapGraphics,
            btnL, btnLHL, btnR, btnRHL,
            handL, handLSh, handR, handRHL,
            f1L, f2L, f3L, f1R, f2R, f3R,
            hairGraphics,
            goggleStrap, goggleFOuter, goggleFInner, goggleLens,
            lensGrad, lensRefl1, lensRefl2,
            iris, pupil, pupilHL,
            mouthG
        ]);

        container.blinkTargets = [goggleLens, lensGrad, lensRefl1, lensRefl2, iris, pupil, pupilHL];

        // ── WORD TEXT ON SIGN ─────────────────────────────────────────────
        const fontSize = isLong ? '20px' : '28px';
        const wordText = this.add.text(0, signCenterY, word, {
            fontSize,
            fontFamily: 'Arial Black',
            color: '#3D1F00',
            stroke: '#C8A96E',
            strokeThickness: 2
        }).setOrigin(0.5).setAlpha(0).setScale(0);

        container.add(wordText);
        container.wordText = wordText;

        return container;
    }

    marchMinionIn(container, targetX, baseY) {
        this.tweens.add({
            targets: container,
            x: targetX,
            duration: 520,
            ease: 'Linear',
            onUpdate: (tween) => {
                // Walking bob
                container.y = baseY + Math.sin(tween.progress * Math.PI * 7) * 9;
            },
            onComplete: () => {
                container.y = baseY;

                // Word pops onto sign
                this.tweens.add({
                    targets: container.wordText,
                    alpha: 1,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 380,
                    ease: 'Back.Out'
                });

                // Little arrival bounce
                this.tweens.add({
                    targets: container,
                    y: baseY - 20,
                    duration: 130,
                    yoyo: true,
                    ease: 'Power2'
                });

                // Start idle blinking
                this.time.addEvent({
                    delay: 2500 + Math.random() * 2000,
                    callback: () => {
                        if (container.blinkTargets && this.scene.isActive('ProposalScene')) {
                            this.tweens.add({
                                targets: container.blinkTargets,
                                scaleY: 0.05,
                                duration: 75,
                                yoyo: true,
                                ease: 'Power2'
                            });
                        }
                    },
                    loop: true
                });
            }
        });
    }

    allMinionsReady(width, height) {
        // All minions jump together in excitement
        this.minionData.forEach(({ container, baseY }) => {
            this.tweens.add({
                targets: container,
                y: baseY - 32,
                duration: 170,
                yoyo: true,
                repeat: 2,
                ease: 'Power2'
            });
        });

        this.time.delayedCall(950, () => this.showButtons(width, height));
    }

    showButtons(width, height) {
        const buttonY = height * 0.875;

        // === YES BUTTON ===
        const yesContainer = this.add.container(width * 0.30, height + 130);

        const yesBg = this.add.graphics();

        // Outer glow ring
        yesBg.fillStyle(0xFF4499, 0.20);
        yesBg.fillRoundedRect(-148, -52, 296, 104, 30);

        // Drop shadow
        yesBg.fillStyle(0x880033, 0.35);
        yesBg.fillRoundedRect(-132, -38, 264, 84, 22);

        // Main body — deep rose
        yesBg.fillStyle(0xEE2277, 1);
        yesBg.fillRoundedRect(-136, -44, 272, 88, 22);

        // Lighter middle band
        yesBg.fillStyle(0xFF4499, 1);
        yesBg.fillRoundedRect(-136, -44, 272, 52, 22);

        // Top shine highlight
        yesBg.fillStyle(0xFFAACC, 0.45);
        yesBg.fillRoundedRect(-122, -38, 244, 28, 14);

        // Border
        yesBg.lineStyle(3, 0xFF88BB, 0.9);
        yesBg.strokeRoundedRect(-136, -44, 272, 88, 22);

        // Heart accents on each side (drawn into the button)
        const btnHeartG = this.add.graphics();
        this.drawHeart(btnHeartG, -100, 0, 28, 0xFFCCDD, 0.75);
        this.drawHeart(btnHeartG,  100, 0, 28, 0xFFCCDD, 0.75);

        const yesLabel = this.add.text(0, 2, 'YES!', {
            fontSize: '46px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#AA0044',
            strokeThickness: 5
        }).setOrigin(0.5);

        yesContainer.add([yesBg, btnHeartG, yesLabel]);
        yesContainer.setSize(272, 88);
        yesContainer.setInteractive({ useHandCursor: true });

        // Slide in from below
        this.tweens.add({
            targets: yesContainer,
            y: buttonY,
            duration: 700,
            ease: 'Back.Out'
        });

        // Gentle idle pulse after arrival
        this.time.delayedCall(900, () => {
            this.tweens.add({
                targets: yesContainer,
                scaleX: 1.04, scaleY: 1.04,
                duration: 700,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });

        yesContainer.on('pointerover', () => {
            this.tweens.killTweensOf(yesContainer);
            this.tweens.add({
                targets: yesContainer,
                scaleX: 1.12, scaleY: 1.12,
                duration: 120, ease: 'Back.Out'
            });
        });
        yesContainer.on('pointerout', () => {
            this.tweens.killTweensOf(yesContainer);
            this.tweens.add({
                targets: yesContainer,
                scaleX: 1, scaleY: 1,
                duration: 120, ease: 'Power1'
            });
        });
        yesContainer.on('pointerdown', () => {
            this.scene.start('CelebrationScene');
        });

        // === ENTHUSIASTIC YES BUTTON ===
        const ohYesContainer = this.add.container(width * 0.70, height + 130);

        const ohYesBg = this.add.graphics();

        // Outer glow ring — bigger/brighter than regular yes
        ohYesBg.fillStyle(0xFF1177, 0.25);
        ohYesBg.fillRoundedRect(-158, -58, 316, 116, 30);

        // Drop shadow
        ohYesBg.fillStyle(0x660022, 0.40);
        ohYesBg.fillRoundedRect(-142, -44, 284, 96, 24);

        // Main body — brighter, more saturated pink
        ohYesBg.fillStyle(0xFF0066, 1);
        ohYesBg.fillRoundedRect(-146, -50, 292, 100, 24);

        // Lighter mid band
        ohYesBg.fillStyle(0xFF3388, 1);
        ohYesBg.fillRoundedRect(-146, -50, 292, 58, 24);

        // Top shine
        ohYesBg.fillStyle(0xFF99CC, 0.50);
        ohYesBg.fillRoundedRect(-130, -44, 260, 30, 14);

        // Border — bright pink
        ohYesBg.lineStyle(3.5, 0xFFAADD, 1);
        ohYesBg.strokeRoundedRect(-146, -50, 292, 100, 24);

        // Heart accents — larger than regular yes
        const ohHeartG = this.add.graphics();
        this.drawHeart(ohHeartG, -108, 0, 34, 0xFFDDEE, 0.80);
        this.drawHeart(ohHeartG,  108, 0, 34, 0xFFDDEE, 0.80);

        const ohYesLabel = this.add.text(0, 2, 'OF COURSE!!!', {
            fontSize: '38px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#990033',
            strokeThickness: 5
        }).setOrigin(0.5);

        ohYesContainer.add([ohYesBg, ohHeartG, ohYesLabel]);
        ohYesContainer.setSize(292, 100);
        ohYesContainer.setInteractive({ useHandCursor: true });

        // Slide in from below — slightly more delay for drama
        this.tweens.add({
            targets: ohYesContainer,
            y: buttonY,
            duration: 750,
            delay: 120,
            ease: 'Back.Out'
        });

        // More energetic idle pulse
        this.time.delayedCall(1100, () => {
            this.tweens.add({
                targets: ohYesContainer,
                scaleX: 1.06, scaleY: 1.06,
                duration: 550,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });

        ohYesContainer.on('pointerover', () => {
            this.tweens.killTweensOf(ohYesContainer);
            this.tweens.add({
                targets: ohYesContainer,
                scaleX: 1.14, scaleY: 1.14,
                duration: 110, ease: 'Back.Out'
            });
        });
        ohYesContainer.on('pointerout', () => {
            this.tweens.killTweensOf(ohYesContainer);
            this.tweens.add({
                targets: ohYesContainer,
                scaleX: 1, scaleY: 1,
                duration: 110, ease: 'Power1'
            });
        });
        ohYesContainer.on('pointerdown', () => {
            this.scene.start('CelebrationScene');
        });

    }
}
