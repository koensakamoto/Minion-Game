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
            fontSize: '36px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#AA0055',
            strokeThickness: 7
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({ targets: title, alpha: 1, duration: 1100, ease: 'Power2' });

        // Build the orchestra
        const words = ['Will', 'you', 'be', 'my', 'girlfriend?'];
        // align feet (localY=57 * scale=0.68 = 38.8) to stage lip (height*0.785)
        const minionBaseY = height * 0.785 - 57 * 0.68;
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

        // Pink gradient bands
        const bands = [0xFF9FCE, 0xFF74BA, 0xFF4DA6, 0xFF2692, 0xDD0077];
        const bandH = height / bands.length;
        bands.forEach((c, i) => {
            g.fillStyle(c);
            g.fillRect(0, i * bandH, width, bandH + 2);
        });

        // Sparkle dots
        g.fillStyle(0xFFFFFF, 0.5);
        for (let i = 0; i < 45; i++) {
            const x = Phaser.Math.Between(0, width);
            const y = Phaser.Math.Between(0, height * 0.72);
            g.fillCircle(x, y, Phaser.Math.Between(1, 3.5));
        }

        // Corner ribbon decorations
        const ribbonColors = [0xCC0066, 0xFF69B4];
        [0, width].forEach((cx, si) => {
            ribbonColors.forEach((rc, ri) => {
                g.fillStyle(rc, 0.5);
                g.fillTriangle(
                    cx, 0,
                    cx + (si === 0 ? 80 : -80), 0,
                    cx, 80 + ri * 30
                );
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

        // Footlights
        const numLights = 8;
        for (let i = 0; i < numLights; i++) {
            const lx = (width / (numLights + 1)) * (i + 1);

            // Glow halo
            g.fillStyle(0xFFFF99, 0.2);
            g.fillCircle(lx, stageY + 5, 24);

            // Bulb
            g.fillStyle(0xFFEE00, 0.95);
            g.fillCircle(lx, stageY + 5, 9);

            // Rim
            g.lineStyle(2, 0xBBAA00, 1);
            g.strokeCircle(lx, stageY + 5, 9);
        }
    }

    createFloatingHearts(width, height) {
        this.time.addEvent({
            delay: 750,
            callback: () => {
                if (!this.scene.isActive('ProposalScene')) return;
                const x = Phaser.Math.Between(30, width - 30);
                const size = Phaser.Math.Between(13, 26);
                const heart = this.add.text(x, height * 0.76, '♥', {
                    fontSize: `${size}px`,
                    color: '#FF69B4',
                    stroke: '#FF1493',
                    strokeThickness: 1
                });
                this.tweens.add({
                    targets: heart,
                    y: 10,
                    alpha: { from: 0.85, to: 0 },
                    x: x + Phaser.Math.Between(-55, 55),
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
        container.setScale(0.68);

        const isLong = word === 'girlfriend?';
        const sw = isLong ? 168 : 140;
        const sh = 74;
        const sx = -sw / 2;
        const signTopY = -252;
        const signBotY = signTopY + sh;   // -178
        const signCenterY = signTopY + sh / 2; // -215

        // ── SIGN GRAPHICS ──────────────────────────────────────────────
        const signG = this.add.graphics();

        // Wooden pole (behind minion) — reaches down to hand-grip at y=-120
        const poleTop = signBotY;   // -178
        const poleBot = -120;       // clearly above head top (y=-78)
        const poleH   = poleBot - poleTop; // 58
        signG.fillStyle(0x8B5A2B);
        signG.fillRect(-5, poleTop, 10, poleH);
        signG.fillStyle(0x6B4520);
        signG.fillRect(-5, poleTop, 4, poleH);   // left-edge shadow
        signG.fillStyle(0xAA7040);
        signG.fillRect(3, poleTop, 3, poleH);    // right-edge highlight

        // Sign shadow
        signG.fillStyle(0x000000, 0.18);
        signG.fillRoundedRect(sx + 4, signTopY + 4, sw, sh, 9);

        // Sign board
        signG.fillStyle(0xFFF5FA);
        signG.fillRoundedRect(sx, signTopY, sw, sh, 9);

        // Sign inner tint
        signG.fillStyle(0xFFDDEE, 0.35);
        signG.fillRoundedRect(sx + 4, signTopY + 4, sw - 8, sh - 8, 6);

        // Sign border
        signG.lineStyle(3, 0xDD1177, 1);
        signG.strokeRoundedRect(sx, signTopY, sw, sh, 9);

        // Dot decorations top & bottom edge
        signG.fillStyle(0xFF69B4);
        const dotCount = isLong ? 7 : 6;
        for (let i = 0; i <= dotCount; i++) {
            const dx = sx + (sw / dotCount) * i;
            signG.fillCircle(dx, signTopY, 3.5);
            signG.fillCircle(dx, signTopY + sh, 3.5);
        }

        // ── GROUND SHADOW ───────────────────────────────────────────────
        const groundShadow = this.add.ellipse(0, 60, 72, 24, 0x000000, 0.3);

        // ── ARMS (raised up to grip pole above head) ──────────────────────
        // Centered at x=±28 to align with hands at ±26, y=-50 spans shoulder to hands
        const armL       = this.add.ellipse(-28, -50, 17, 82, 0xFFE135);
        const armLShadow = this.add.ellipse(-31, -48, 11, 78, 0xD4A01E).setAlpha(0.6);
        const armR       = this.add.ellipse(28, -50, 17, 82, 0xFFE135);
        const armRHL     = this.add.ellipse(31, -52, 11, 76, 0xFFF9C4).setAlpha(0.4);

        // ── BODY ────────────────────────────────────────────────────────
        const bodyBack      = this.add.ellipse(0, 0, 86, 106, 0xD4B81E);
        const bodyMain      = this.add.ellipse(0, 0, 82, 102, 0xFFE135);
        const bodyShadow    = this.add.ellipse(-21, 2, 36, 96, 0xC89A18).setAlpha(0.65);
        const bodyHighlight = this.add.ellipse(19, -6, 32, 82, 0xFFF9C4).setAlpha(0.5);
        const bodyShine     = this.add.ellipse(24, -18, 18, 42, 0xFFFFDD).setAlpha(0.6);

        // ── OVERALLS ────────────────────────────────────────────────────
        const overallsBot  = this.add.rectangle(0, 27, 76, 56, 0x2C5AA0);
        const overallsMain = this.add.rectangle(0, 24, 72, 52, 0x4169E1);
        const overallsSh   = this.add.rectangle(-16, 24, 32, 52, 0x2C5AA0).setAlpha(0.6);
        const overallsHL   = this.add.rectangle(16, 20, 26, 47, 0x6B9AFF).setAlpha(0.45);

        // Pocket
        const pocket    = this.add.rectangle(0, 33, 37, 22, 0x2C5AA0);
        const pocketTop = this.add.rectangle(0, 23, 37, 3, 0x1a4080);

        // Straps
        const strapL = this.add.rectangle(-19, -7, 13, 37, 0x2C5AA0);
        const strapR = this.add.rectangle(19, -7, 13, 37, 0x2C5AA0);

        // Strap buttons (rivets)
        const btnL   = this.add.circle(-19, 11, 5, 0x1a1a1a);
        const btnLHL = this.add.circle(-18, 10, 2, 0x4a4a4a);
        const btnR   = this.add.circle(19, 11, 5, 0x1a1a1a);
        const btnRHL = this.add.circle(20, 10, 2, 0x4a4a4a);

        // ── FEET ────────────────────────────────────────────────────────
        const footL      = this.add.ellipse(-16, 57, 30, 15, 0x1A1A1A);
        const footR      = this.add.ellipse(16, 57, 30, 15, 0x1A1A1A);
        const footShineL = this.add.ellipse(-14, 53, 13, 7, 0x555555).setAlpha(0.38);
        const footShineR = this.add.ellipse(14, 53, 13, 7, 0x555555).setAlpha(0.38);

        // ── HANDS (black gloves gripping pole) ────────────────────────────
        const handL   = this.add.ellipse(-26, -80, 32, 16, 0x1A1A1A);
        const handLSh = this.add.ellipse(-29, -81, 22, 14, 0x000000).setAlpha(0.5);
        const handR   = this.add.ellipse(26, -80, 32, 16, 0x1A1A1A);
        const handRHL = this.add.ellipse(29, -81, 22, 14, 0x444444).setAlpha(0.4);

        // 3-finger bumps on each hand pointing up toward pole
        const f1L = this.add.circle(-36, -84, 5, 0x1A1A1A);
        const f2L = this.add.circle(-26, -87, 5, 0x1A1A1A);
        const f3L = this.add.circle(-16, -84, 5, 0x1A1A1A);
        const f1R = this.add.circle(16,  -84, 5, 0x1A1A1A);
        const f2R = this.add.circle(26,  -87, 5, 0x1A1A1A);
        const f3R = this.add.circle(36,  -84, 5, 0x1A1A1A);

        // ── HEAD ─────────────────────────────────────────────────────────
        const headBack = this.add.circle(0, -53, 27, 0xD4B81E);
        const headMain = this.add.circle(0, -53, 25, 0xFFE135);
        const headSh   = this.add.ellipse(-13, -53, 16, 46, 0xC89A18).setAlpha(0.5);
        const headHL   = this.add.ellipse(11, -60, 12, 20, 0xFFF9C4).setAlpha(0.4);

        // Hair nubs
        const hairBase  = this.add.ellipse(0, -77, 11, 8, 0x3B2D12);
        const hairLeft  = this.add.ellipse(-5, -80, 7, 12, 0x3B2D12);
        const hairRight = this.add.ellipse(5, -80, 7, 12, 0x3B2D12);

        // ── GOGGLES (sized to fit head radius=25) ────────────────────────
        // Strap: just slightly wider than head diameter (54px vs 50px)
        const goggleStrap  = this.add.rectangle(0, -53, 54, 8, 0x1a1a1a);
        const goggleFOuter = this.add.circle(0, -53, 17, 0x2a2a2a);
        const goggleFInner = this.add.circle(0, -53, 15, 0x1a1a1a);
        const goggleLens   = this.add.circle(0, -53, 12, 0xE8F4F8);

        // Lens tint gradient
        const lensGrad  = this.add.ellipse(-3, -57, 15, 9, 0xB0D8F0).setAlpha(0.5);

        // Lens reflections
        const lensRefl1 = this.add.ellipse(-4, -58, 7, 5, 0xFFFFFF).setAlpha(0.75);
        const lensRefl2 = this.add.circle(5, -49, 3.5, 0xFFFFFF).setAlpha(0.4);

        // Iris and pupil
        const iris    = this.add.circle(1, -52, 6.5, 0x4A2810);
        const pupil   = this.add.circle(2, -51, 4,   0x000000);
        const pupilHL = this.add.circle(3, -53, 1.6, 0xFFFFFF).setAlpha(0.9);

        // ── MOUTH (Graphics) ─────────────────────────────────────────────
        const mouthG = this.add.graphics();

        // Open mouth cavity
        mouthG.fillStyle(0x1a1a1a, 1);
        mouthG.fillEllipse(0, -35, 26, 13);
        mouthG.fillStyle(0xFFE135, 1);
        mouthG.fillEllipse(0, -33, 26, 9);

        // Teeth (3 white rectangles)
        mouthG.fillStyle(0xFFFFFF, 1);
        mouthG.fillRect(-9, -37, 6, 5);
        mouthG.fillRect(-1.5, -37, 6, 5);
        mouthG.fillRect(6, -37, 6, 5);

        // Smile outline arc
        mouthG.lineStyle(2.5, 0x1a1a1a, 1);
        mouthG.beginPath();
        mouthG.arc(0, -35, 13, 0.25, Math.PI - 0.25, false);
        mouthG.strokePath();

        // ── Z-ORDER ASSEMBLY ─────────────────────────────────────────────
        container.add([
            signG,
            groundShadow,
            armL, armLShadow, armR, armRHL,
            bodyBack, bodyMain, bodyShadow, bodyHighlight, bodyShine,
            overallsBot, overallsMain, overallsSh, overallsHL,
            pocket, pocketTop,
            strapL, strapR,
            btnL, btnLHL, btnR, btnRHL,
            footL, footR, footShineL, footShineR,
            handL, handLSh, handR, handRHL,
            f1L, f2L, f3L, f1R, f2R, f3R,
            headBack, headMain, headSh, headHL,
            hairBase, hairLeft, hairRight,
            goggleStrap, goggleFOuter, goggleFInner, goggleLens,
            lensGrad, lensRefl1, lensRefl2,
            iris, pupil, pupilHL,
            mouthG
        ]);

        // Store blink targets for idle animation
        container.blinkTargets = [goggleLens, lensGrad, lensRefl1, lensRefl2, iris, pupil, pupilHL];

        // ── WORD TEXT ON SIGN ─────────────────────────────────────────────
        const fontSize = isLong ? '22px' : '30px';
        const wordText = this.add.text(0, signCenterY, word, {
            fontSize,
            fontFamily: 'Arial Black',
            color: '#CC0055',
            stroke: '#FFD0EC',
            strokeThickness: 3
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
        const yesContainer = this.add.container(width / 2, height + 130);

        const yesBg = this.add.graphics();
        yesBg.fillStyle(0x00BB44, 1);
        yesBg.fillRoundedRect(-130, -42, 260, 84, 20);
        yesBg.lineStyle(5, 0x007722, 1);
        yesBg.strokeRoundedRect(-130, -42, 260, 84, 20);

        // Inner highlight shine
        yesBg.fillStyle(0x44FF88, 0.28);
        yesBg.fillRoundedRect(-118, -36, 236, 36, 12);

        const yesLabel = this.add.text(0, 1, '💛  YES!  💛', {
            fontSize: '40px',
            fontFamily: 'Arial Black',
            color: '#FFFFFF',
            stroke: '#005522',
            strokeThickness: 5
        }).setOrigin(0.5);

        yesContainer.add([yesBg, yesLabel]);
        yesContainer.setSize(260, 84);
        yesContainer.setInteractive({ useHandCursor: true });

        // Slide in from below
        this.tweens.add({
            targets: yesContainer,
            y: buttonY,
            duration: 650,
            ease: 'Back.Out'
        });

        yesContainer.on('pointerover', () => {
            this.tweens.add({
                targets: yesContainer,
                scaleX: 1.08, scaleY: 1.08,
                duration: 110, ease: 'Power1'
            });
        });
        yesContainer.on('pointerout', () => {
            this.tweens.add({
                targets: yesContainer,
                scaleX: 1, scaleY: 1,
                duration: 110, ease: 'Power1'
            });
        });
        yesContainer.on('pointerdown', () => {
            this.scene.start('CelebrationScene');
        });

        // === NO BUTTON ===
        const noX = width * 0.76;
        const noY = height * 0.935;

        const noButton = this.add.rectangle(noX, height + 60, 88, 36, 0x777777);
        noButton.setStrokeStyle(2, 0x444444);
        noButton.setAlpha(0.8);
        noButton.setInteractive({ useHandCursor: true });

        const noLabel = this.add.text(noX, height + 60, 'No...', {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#DDDDDD'
        }).setOrigin(0.5);

        // Slide in from below (delayed)
        this.tweens.add({
            targets: [noButton, noLabel],
            y: noY,
            duration: 450,
            delay: 350,
            ease: 'Power2.Out'
        });

        // NO button runs away on hover
        noButton.on('pointerover', () => {
            const nx = Phaser.Math.Between(80, this.cameras.main.width - 80);
            const ny = Phaser.Math.Between(
                this.cameras.main.height * 0.8,
                this.cameras.main.height - 28
            );
            this.tweens.add({
                targets: [noButton, noLabel],
                x: nx, y: ny,
                duration: 270,
                ease: 'Power2'
            });
        });

        noButton.on('pointerdown', () => {
            const { width: w, height: h } = this.cameras.main;
            this.add.text(w / 2, h * 0.74, 'Minion sad... but will try again!', {
                fontSize: '22px',
                fontFamily: 'Arial Black',
                color: '#FFFFFF',
                stroke: '#880044',
                strokeThickness: 4
            }).setOrigin(0.5);

            this.time.delayedCall(2000, () => this.scene.restart());
        });
    }
}
