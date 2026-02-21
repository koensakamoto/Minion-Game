// Celebration Scene: Photo Album Memory Montage
class CelebrationScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CelebrationScene' });
    }

    preload() {
        // Load the photobooth picture
        this.load.image('photobooth', 'assets/images/photobooth.jpg');
    }

    create() {
        const { width, height } = this.cameras.main;

        this.createBackground(width, height);
        this.createFloatingPetals(width, height);

        // Show photobooth picture immediately
        this.time.delayedCall(500, () => this.showPhotoboothCard(width, height));

        // Final message after photobooth
        const finalDelay = 2500;
        this.time.delayedCall(finalDelay, () => this.showFinalMessage(width, height));

    }

    createBackground(width, height) {
        // Warm cream to blush gradient
        const g = this.add.graphics();
        const STEPS = 50;
        const bandH = height / STEPS;
        const stops = [
            { r: 255, g: 245, b: 235 },
            { r: 255, g: 220, b: 230 },
            { r: 255, g: 195, b: 210 },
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
            g.fillStyle((r << 16) | (gv << 8) | b, 1);
            g.fillRect(0, i * bandH, width, bandH + 1);
        }
    }

    createFloatingPetals(width, height) {
        this.time.addEvent({
            delay: 600,
            callback: () => {
                if (!this.scene.isActive('CelebrationScene')) return;
                const x = Phaser.Math.Between(20, width - 20);
                const size = Phaser.Math.Between(6, 14);
                const colors = [0xFFB3C6, 0xFFD6E0, 0xFF85B3, 0xFFCCDD];
                const color = colors[Phaser.Math.Between(0, colors.length - 1)];
                const petal = this.add.graphics();
                petal.fillStyle(color, 0.75);
                petal.fillEllipse(x, -16, size, size * 1.5);
                this.tweens.add({
                    targets: petal,
                    y: `+=${height + 40}`,
                    x: `+=${Phaser.Math.Between(-50, 50)}`,
                    angle: Phaser.Math.Between(-180, 180),
                    alpha: { from: 0.75, to: 0 },
                    duration: Phaser.Math.Between(3500, 5500),
                    ease: 'Linear',
                    onComplete: () => petal.destroy()
                });
            },
            loop: true
        });
    }

    spawnCard(cx, cy, cardW, cardH, mem, delay) {
        const container = this.add.container(cx, cy);
        container.setAlpha(0);
        container.setScale(0.6);

        const g = this.add.graphics();

        // Drop shadow
        g.fillStyle(0x000000, 0.18);
        g.fillRoundedRect(-cardW / 2 + 5, -cardH / 2 + 5, cardW, cardH, 12);

        // Card body — white polaroid style
        g.fillStyle(0xFFFFFF, 1);
        g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);

        // Coloured top strip (photo area)
        const photoH = cardH * 0.52;
        g.fillStyle(mem.color, 1);
        g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, photoH, 12);
        // Flatten bottom corners of photo strip
        g.fillRect(-cardW / 2, -cardH / 2 + photoH - 12, cardW, 12);

        // Subtle border
        g.lineStyle(1.5, 0xDDCCCC, 0.7);
        g.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);

        container.add(g);

        // Icon drawn in the photo area
        const iconY = -cardH / 2 + photoH / 2;
        this.drawIcon(container, mem.icon, 0, iconY, mem.color);

        // Title text
        const titleText = this.add.text(0, cardH / 2 - 72, mem.title, {
            fontSize: '22px',
            fontFamily: 'Arial Black',
            color: '#3D1F00'
        }).setOrigin(0.5);

        // Sub text
        const subText = this.add.text(0, cardH / 2 - 38, mem.sub, {
            fontSize: '15px',
            fontFamily: 'Arial',
            color: '#886655',
            fontStyle: 'italic'
        }).setOrigin(0.5);

        container.add([titleText, subText]);

        // Slight random rotation for scrapbook feel
        container.setAngle(Phaser.Math.Between(-4, 4));

        // Animate in
        this.time.delayedCall(delay, () => {
            this.tweens.add({
                targets: container,
                alpha: 1,
                scaleX: 1,
                scaleY: 1,
                duration: 450,
                ease: 'Back.Out'
            });
        });

        // Gentle idle float after arrival
        this.time.delayedCall(delay + 500, () => {
            this.tweens.add({
                targets: container,
                y: cy - 6,
                duration: 2200 + Phaser.Math.Between(0, 600),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }

    showPhotoboothCard(width, height) {
        const container = this.add.container(width / 2, height / 2);
        container.setAlpha(0);
        container.setScale(0.7);

        // Large polaroid-style card
        const cardW = 600;
        const cardH = 540;  // Reduced height since no text below
        const photoW = 520;
        const photoH = 390; // 4:3 aspect ratio

        const g = this.add.graphics();

        // Drop shadow
        g.fillStyle(0x000000, 0.22);
        g.fillRoundedRect(-cardW/2 + 8, -cardH/2 + 8, cardW, cardH, 16);

        // White polaroid card
        g.fillStyle(0xFFFFFF, 0.98);
        g.fillRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 16);

        // Photo frame area (top section)
        const photoY = -cardH/2 + 60;
        g.fillStyle(0xF8F8F8, 1);
        g.fillRoundedRect(-photoW/2 - 10, photoY - 10, photoW + 20, photoH + 20, 10);

        // Inner photo border
        g.lineStyle(1.5, 0xDDDDDD, 0.7);
        g.strokeRoundedRect(-photoW/2 - 5, photoY - 5, photoW + 10, photoH + 10, 8);

        // Outer card border
        g.lineStyle(2, 0xDDCCCC, 0.8);
        g.strokeRoundedRect(-cardW/2, -cardH/2, cardW, cardH, 16);

        container.add(g);

        // Load and display the photobooth image
        const photo = this.add.image(0, photoY + photoH/2, 'photobooth');

        // Scale photo to fit frame (maintain aspect ratio)
        const scaleX = photoW / photo.width;
        const scaleY = photoH / photo.height;
        const scale = Math.min(scaleX, scaleY);
        photo.setScale(scale);

        // Clip photo to frame
        const photoMask = this.add.graphics();
        photoMask.fillStyle(0xFFFFFF, 1);
        photoMask.fillRoundedRect(-photoW/2, photoY, photoW, photoH, 6);
        const mask = photoMask.createGeometryMask();
        photo.setMask(mask);

        container.add([photoMask, photo]);

        // ── WASHI TAPE AT CORNERS ────────────────────────────────────────
        const washiColors = [
            { base: 0xFFB3D9, pattern: 0xFFCCE5 },  // Pink
            { base: 0xFFD4B3, pattern: 0xFFE8CC },  // Peach
        ];

        const tapeW = 100;
        const tapeH = 35;

        // Top-left washi tape
        const tlWashi = this.add.graphics();
        const tlColor = washiColors[0];

        tlWashi.fillStyle(tlColor.base, 0.88);
        tlWashi.fillRect(-tapeW/2, -tapeH/2, tapeW, tapeH);
        // Pattern stripes
        tlWashi.fillStyle(tlColor.pattern, 0.65);
        for (let i = 0; i < 4; i++) {
            tlWashi.fillRect(-tapeW/2 + i * 24, -tapeH/2, 12, tapeH);
        }
        // Add subtle edge shadow
        tlWashi.fillStyle(0x000000, 0.1);
        tlWashi.fillRect(-tapeW/2, tapeH/2 - 2, tapeW, 2);

        tlWashi.setAngle(-40);
        tlWashi.setPosition(-photoW/2 + 30, photoY - 5);

        // Top-right washi tape
        const trWashi = this.add.graphics();
        const trColor = washiColors[1];

        trWashi.fillStyle(trColor.base, 0.88);
        trWashi.fillRect(-tapeW/2, -tapeH/2, tapeW, tapeH);
        // Dot pattern (constrained to stay within tape bounds)
        trWashi.fillStyle(trColor.pattern, 0.65);
        const dotRadius = 3;
        for (let dx = 5; dx < tapeW - 5; dx += 15) {
            for (let dy = 5; dy < tapeH - 4; dy += 11) {
                trWashi.fillCircle(-tapeW/2 + dx, -tapeH/2 + dy, dotRadius);
            }
        }
        // Add subtle edge shadow
        trWashi.fillStyle(0x000000, 0.1);
        trWashi.fillRect(-tapeW/2, tapeH/2 - 2, tapeW, 2);

        trWashi.setAngle(40);
        trWashi.setPosition(photoW/2 - 30, photoY - 5);

        container.add([tlWashi, trWashi]);

        // ── SCATTERED HEARTS & SPARKLES ──────────────────────────────────
        const decorPositions = [
            // Around the polaroid
            { x: -cardW/2 - 40, y: -cardH/2 - 30, type: 'heart', size: 16, color: 0xFFB3D9 },
            { x: cardW/2 + 35, y: -cardH/2 - 35, type: 'heart', size: 14, color: 0xFF85C2 },
            { x: -cardW/2 - 50, y: cardH/2 + 20, type: 'heart', size: 18, color: 0xFF69B4 },
            { x: cardW/2 + 45, y: cardH/2 + 25, type: 'heart', size: 15, color: 0xFFAACC },
            { x: -cardW/2 - 30, y: 0, type: 'heart', size: 12, color: 0xFFCCE5 },
            { x: cardW/2 + 30, y: 0, type: 'heart', size: 13, color: 0xFF88BB },

            // Sparkles
            { x: -cardW/2 + 30, y: -cardH/2 - 15, type: 'sparkle', size: 10, color: 0xFFD700 },
            { x: cardW/2 - 25, y: -cardH/2 - 20, type: 'sparkle', size: 8, color: 0xFFE5B3 },
            { x: -cardW/2 + 25, y: cardH/2 - 20, type: 'sparkle', size: 9, color: 0xFFCC99 },
            { x: cardW/2 - 30, y: cardH/2 - 15, type: 'sparkle', size: 7, color: 0xFFD4B3 },
        ];

        decorPositions.forEach(pos => {
            const decor = this.add.graphics();

            if (pos.type === 'heart') {
                // Draw small heart
                decor.fillStyle(pos.color, 0.85);
                this.drawHeartShape(decor, pos.x, pos.y, pos.size);
            } else if (pos.type === 'sparkle') {
                // Draw 4-point sparkle/star
                decor.fillStyle(pos.color, 0.9);
                const pts = [];
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
                    const radius = i % 2 === 0 ? pos.size : pos.size * 0.35;
                    pts.push({
                        x: pos.x + Math.cos(angle) * radius,
                        y: pos.y + Math.sin(angle) * radius
                    });
                }
                decor.fillPoints(pts, true);
            }

            container.add(decor);

            // Add twinkle animation to sparkles
            if (pos.type === 'sparkle') {
                this.time.delayedCall(1000 + Math.random() * 1000, () => {
                    this.tweens.add({
                        targets: decor,
                        alpha: 0.3,
                        duration: 800,
                        yoyo: true,
                        repeat: -1,
                        ease: 'Sine.easeInOut',
                        delay: Math.random() * 500
                    });
                });
            }
        });

        // Random tilt for scrapbook feel
        container.setAngle(Phaser.Math.Between(-3, 3));

        // Animate in
        this.tweens.add({
            targets: container,
            alpha: 1,
            scaleX: 1,
            scaleY: 1,
            duration: 800,
            ease: 'Back.Out'
        });

        // Gentle float animation
        this.time.delayedCall(900, () => {
            this.tweens.add({
                targets: container,
                y: height / 2 - 8,
                duration: 2800,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }

    drawIcon(container, type, x, y, bgColor) {
        const ig = this.add.graphics();

        if (type === 'wave') {
            // Hand wave
            ig.fillStyle(0xFFE135, 1);
            ig.fillCircle(x, y - 8, 22);
            ig.fillStyle(0xFFCC00, 0.5);
            ig.fillCircle(x - 6, y - 8, 14);
            ig.lineStyle(4, 0xCC8800, 1);
            // Three finger lines
            for (let f = -1; f <= 1; f++) {
                ig.beginPath();
                ig.moveTo(x + f * 9, y - 24);
                ig.lineTo(x + f * 9, y - 38 + Math.abs(f) * 4);
                ig.strokePath();
            }
        } else if (type === 'laugh') {
            // Smiley
            ig.fillStyle(0xFFE135, 1);
            ig.fillCircle(x, y, 22);
            ig.fillStyle(0x000000, 1);
            ig.fillCircle(x - 8, y - 6, 4);
            ig.fillCircle(x + 8, y - 6, 4);
            ig.lineStyle(3, 0x000000, 1);
            ig.beginPath();
            ig.arc(x, y + 2, 11, 0.2, Math.PI - 0.2, false);
            ig.strokePath();
        } else if (type === 'film') {
            // Film reel / clapperboard
            ig.fillStyle(0x222222, 1);
            ig.fillRoundedRect(x - 22, y - 16, 44, 32, 4);
            ig.fillStyle(0xFFFFFF, 1);
            for (let s = -1; s <= 1; s++) {
                ig.fillRect(x + s * 13 - 3, y - 14, 6, 10);
                ig.fillRect(x + s * 13 - 3, y + 4, 6, 10);
            }
            ig.fillStyle(0xFF4444, 1);
            ig.fillRect(x - 22, y - 22, 44, 9);
            ig.fillStyle(0xFFFFFF, 0.6);
            for (let s = -2; s <= 2; s++) {
                ig.fillRect(x + s * 10 - 3, y - 22, 6, 9);
            }
        } else if (type === 'walk') {
            // Footprints
            ig.fillStyle(0xCC8866, 1);
            ig.fillEllipse(x - 10, y - 10, 14, 20);
            ig.fillEllipse(x + 10, y + 8, 14, 20);
            ig.fillStyle(0xAA6644, 0.5);
            for (let t = -1; t <= 1; t += 2) {
                ig.fillCircle(x - 10 + t * 5, y - 16, 4);
                ig.fillCircle(x + 10 + t * 5, y + 2, 4);
            }
        } else if (type === 'stars') {
            // Stars / sparkles
            const starColors = [0xFFD700, 0xFFAA00, 0xFFEE88];
            const positions = [{ x: x - 14, y: y - 10, r: 10 }, { x: x + 14, y: y - 8, r: 8 }, { x: x, y: y + 10, r: 12 }];
            positions.forEach((p, i) => {
                ig.fillStyle(starColors[i], 1);
                this.drawStar(ig, p.x, p.y, p.r);
            });
        } else if (type === 'heart') {
            // Heart
            ig.fillStyle(0xFF4488, 1);
            this.drawHeartShape(ig, x, y, 28);
            ig.fillStyle(0xFF88BB, 0.5);
            ig.fillEllipse(x - 6, y - 8, 12, 8);
        }

        container.add(ig);
    }

    showFinalMessage(width, height) {
        const overlay = this.add.rectangle(0, 0, width, height, 0x1A0010, 0).setOrigin(0, 0);
        this.tweens.add({ targets: overlay, fillAlpha: 0.72, duration: 700, ease: 'Power2' });

        this.time.delayedCall(500, () => {
            const msg = this.add.container(width / 2, height / 2 + 20);
            msg.setAlpha(0);
            msg.setScale(0.8);

            const bg = this.add.graphics();
            bg.fillStyle(0x000000, 0.2);
            bg.fillRoundedRect(-295, -141, 590, 282, 28);
            bg.fillStyle(0xFFFFFF, 0.96);
            bg.fillRoundedRect(-300, -145, 600, 290, 28);
            bg.fillStyle(0xFF88BB, 0.22);
            bg.fillRoundedRect(-300, -145, 600, 74, 28);
            bg.fillRect(-300, -145 + 60, 600, 14);
            bg.lineStyle(2.5, 0xFF88BB, 0.8);
            bg.strokeRoundedRect(-300, -145, 600, 290, 28);

            const mainMsg = this.add.text(0, -22, "Can't wait to make\nmore memories with you", {
                fontSize: '34px',
                fontFamily: 'Arial Black',
                color: '#3D1020',
                align: 'center'
            }).setOrigin(0.5);

            const heartG = this.add.graphics();
            heartG.fillStyle(0xFF4488, 1);
            this.drawHeartShape(heartG, 0, 96, 24);

            const hint = this.add.text(0, 130, 'tap anywhere to close', {
                fontSize: '14px',
                fontFamily: 'Arial',
                fontStyle: 'italic',
                color: '#993366'
            }).setOrigin(0.5).setAlpha(0);

            msg.add([bg, mainMsg, heartG, hint]);

            this.tweens.add({
                targets: msg,
                alpha: 1,
                scaleX: 1,
                scaleY: 1,
                duration: 600,
                ease: 'Back.Out',
                onComplete: () => {
                    this.tweens.add({ targets: hint, alpha: 1, duration: 400 });
                }
            });

            const dismiss = () => {
                this.tweens.add({
                    targets: [overlay, msg],
                    alpha: 0,
                    duration: 350,
                    ease: 'Power2',
                    onComplete: () => { overlay.destroy(); msg.destroy(); }
                });
            };

            overlay.setInteractive({ useHandCursor: true });
            overlay.once('pointerdown', () => dismiss());
            msg.setSize(600, 290);
            msg.setInteractive({ useHandCursor: true });
            msg.once('pointerdown', () => dismiss());

            for (let i = 0; i < 18; i++) {
                this.time.delayedCall(i * 80, () => {
                    const hg = this.add.graphics();
                    const hx = Phaser.Math.Between(40, width - 40);
                    const hy = height * 0.75;
                    const hs = Phaser.Math.Between(10, 22);
                    const hcolors = [0xFF69B4, 0xFF1493, 0xFF85C2, 0xFF4DAA, 0xFFAACC];
                    hg.fillStyle(hcolors[Phaser.Math.Between(0, hcolors.length - 1)], 0.9);
                    this.drawHeartShape(hg, hx, hy, hs);
                    this.tweens.add({
                        targets: hg,
                        y: `-=${Phaser.Math.Between(height * 0.4, height * 0.75)}`,
                        alpha: { from: 0.9, to: 0 },
                        x: `+=${Phaser.Math.Between(-60, 60)}`,
                        duration: Phaser.Math.Between(1400, 2400),
                        ease: 'Power1',
                        onComplete: () => hg.destroy()
                    });
                });
            }
        });
    }

    drawStar(g, cx, cy, r) {
        const pts = [];
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
            const radius = i % 2 === 0 ? r : r * 0.45;
            pts.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
        }
        g.fillPoints(pts, true);
    }

    drawHeartShape(g, cx, cy, size) {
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

}
