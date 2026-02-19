// Title Scene: Dramatic opening screen
class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
    }

    preload() {
        // TODO: Load title assets when available
    }

    create() {
        const { width, height } = this.cameras.main;

        // Animated gradient background
        this.createAnimatedBackground(width, height);

        // Main title with dramatic entrance
        this.createTitle(width, height);

        // Floating particles effect
        this.createFloatingParticles(width, height);

        // Start button appears after delay
        this.time.delayedCall(2000, () => {
            this.createStartButton(width, height);
        });

        // DEV MODE: Quick scene navigation buttons
        this.createDevModeButtons(width, height);
    }

    createAnimatedBackground(width, height) {
        // Create realistic sky gradient background
        const bgGraphics = this.add.graphics();

        // Sky gradient - realistic blue sky colors (top to bottom)
        bgGraphics.fillGradientStyle(0x1e3c72, 0x1e3c72, 0x7fb3d5, 0x7fb3d5, 1);
        bgGraphics.fillRect(0, 0, width, height);

        // Add animated cloud layer
        this.createClouds(width, height);

        // Subtle light rays from top
        const raysGraphics = this.add.graphics();
        raysGraphics.fillStyle(0xffffff, 0.05);
        for (let i = 0; i < 5; i++) {
            const x = width * (0.2 + i * 0.15);
            raysGraphics.fillTriangle(
                x, 0,
                x - 40, height,
                x + 40, height
            );
        }

        // Animated shimmer overlay
        const shimmer = this.add.graphics();
        shimmer.fillStyle(0xffffff, 0.1);
        shimmer.fillRect(0, 0, width, height);

        this.tweens.add({
            targets: shimmer,
            alpha: 0.05,
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    createClouds(width, height) {
        // Create realistic fluffy clouds
        const cloudPositions = [
            { x: 150, y: 100, scale: 1 },
            { x: 450, y: 80, scale: 0.8 },
            { x: 700, y: 120, scale: 1.2 },
            { x: 250, y: 200, scale: 0.9 }
        ];

        cloudPositions.forEach((pos, index) => {
            const cloud = this.add.graphics();
            this.drawRealisticCloud(cloud, pos.scale);
            cloud.setPosition(pos.x, pos.y);
            cloud.setAlpha(0.7);

            // Slow drift animation
            this.tweens.add({
                targets: cloud,
                x: pos.x + 50,
                duration: 20000 + index * 2000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
    }

    drawRealisticCloud(graphics, scale) {
        // Draw a fluffy cloud with multiple circles
        const cloudParts = [
            { x: 0, y: 0, r: 25 },
            { x: 20, y: -5, r: 30 },
            { x: 45, y: 0, r: 28 },
            { x: 65, y: 5, r: 22 },
            { x: 25, y: 15, r: 20 },
            { x: 45, y: 18, r: 18 }
        ];

        graphics.fillStyle(0xffffff, 0.9);
        cloudParts.forEach(part => {
            graphics.fillCircle(part.x * scale, part.y * scale, part.r * scale);
        });

        // Add subtle shadow at bottom
        graphics.fillStyle(0xe8e8e8, 0.4);
        cloudParts.forEach(part => {
            if (part.y >= 0) {
                graphics.fillCircle(part.x * scale, (part.y + 8) * scale, part.r * scale * 0.6);
            }
        });
    }

    createTitle(width, height) {
        // Create title shadow layer for depth
        const titleShadow = this.add.text(width / 2 + 6, height / 2 - 74, 'MINION MISSION', {
            fontSize: '76px',
            fontFamily: 'Arial Black',
            color: '#000000',
            alpha: 0.4
        }).setOrigin(0.5).setAlpha(0).setScale(0.5).setDepth(9);

        // Main title with realistic 3D effect
        const titleText = this.add.text(width / 2, height / 2 - 80, 'MINION MISSION', {
            fontSize: '76px',
            fontFamily: 'Arial Black',
            color: '#FFE135',
            stroke: '#8B6914',
            strokeThickness: 10,
            shadow: {
                offsetX: 3,
                offsetY: 3,
                color: '#4A3010',
                blur: 12,
                fill: true
            }
        }).setOrigin(0.5).setAlpha(0).setScale(0.5).setDepth(10);

        // Add highlight layer on top for glossy effect
        const titleHighlight = this.add.text(width / 2, height / 2 - 85, 'MINION MISSION', {
            fontSize: '76px',
            fontFamily: 'Arial Black',
            color: '#FFFACD',
            alpha: 0.5
        }).setOrigin(0.5).setAlpha(0).setScale(0.5).setDepth(11);

        // Subtitle with better styling
        const subtitleShadow = this.add.text(width / 2 + 3, height / 2 - 17, 'Save the World', {
            fontSize: '44px',
            fontFamily: 'Arial',
            fontStyle: 'italic',
            color: '#000000',
            alpha: 0.3
        }).setOrigin(0.5).setAlpha(0).setScale(0.5).setDepth(9);

        const subtitle = this.add.text(width / 2, height / 2 - 20, 'Save the World', {
            fontSize: '44px',
            fontFamily: 'Arial',
            fontStyle: 'italic',
            color: '#E8F4F8',
            stroke: '#1e3c72',
            strokeThickness: 5,
            shadow: {
                offsetX: 2,
                offsetY: 2,
                color: '#0a1930',
                blur: 8,
                fill: true
            }
        }).setOrigin(0.5).setAlpha(0).setScale(0.5).setDepth(10);

        // Dramatic entrance animation
        this.tweens.add({
            targets: [titleText, titleShadow, titleHighlight],
            alpha: { from: 0, to: 1 },
            scale: 1,
            duration: 1200,
            ease: 'Back.easeOut'
        });

        this.tweens.add({
            targets: [subtitle, subtitleShadow],
            alpha: { from: 0, to: 1 },
            scale: 1,
            duration: 1000,
            delay: 400,
            ease: 'Back.easeOut'
        });

        // Subtle floating animation
        this.tweens.add({
            targets: [titleText, titleShadow, titleHighlight, subtitle, subtitleShadow],
            y: '+=8',
            duration: 2500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Gentle shine pulse on title
        this.tweens.add({
            targets: titleHighlight,
            alpha: 0.3,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    createFloatingParticles(width, height) {
        // Create banana textures at different scales for variety
        this.createBananaTextures();

        // Create particle emitter for banana rain effect
        const buttonAreaY = height - 200; // Stop before button area

        // Create emitter for bananas
        const bananaEmitter = this.add.particles(0, 0, 'banana-large', {
            x: { min: 0, max: width },
            y: -50,
            lifespan: { min: 4000, max: 6000 },
            speedY: { min: 80, max: 150 },
            speedX: { min: -20, max: 20 },
            gravityY: 50,
            scale: { min: 0.5, max: 1.2 },
            rotate: { min: -180, max: 180 },
            angle: { min: -15, max: 15 },
            frequency: 200, // Emit every 200ms
            maxParticles: 25,
            alpha: { start: 0.9, end: 0.3 },
            blendMode: 'NORMAL',
            emitZone: {
                type: 'random',
                source: new Phaser.Geom.Rectangle(0, -50, width, 10)
            },
            deathZone: {
                type: 'onEnter',
                source: new Phaser.Geom.Rectangle(0, buttonAreaY, width, height - buttonAreaY)
            }
        });

        bananaEmitter.setDepth(5);

        // Add medium-sized bananas with different timing
        const bananaEmitter2 = this.add.particles(0, 0, 'banana-medium', {
            x: { min: 0, max: width },
            y: -50,
            lifespan: { min: 3500, max: 5500 },
            speedY: { min: 100, max: 180 },
            speedX: { min: -30, max: 30 },
            gravityY: 60,
            scale: { min: 0.6, max: 1.0 },
            rotate: { min: -200, max: 200 },
            angle: { min: -20, max: 20 },
            frequency: 250,
            maxParticles: 20,
            alpha: { start: 0.85, end: 0.25 },
            blendMode: 'NORMAL',
            emitZone: {
                type: 'random',
                source: new Phaser.Geom.Rectangle(0, -50, width, 10)
            },
            deathZone: {
                type: 'onEnter',
                source: new Phaser.Geom.Rectangle(0, buttonAreaY, width, height - buttonAreaY)
            }
        });

        bananaEmitter2.setDepth(4);
    }

    createBananaTextures() {
        // Create banana textures at different scales
        // Large banana - increased size for better visibility
        const bananaLarge = this.add.graphics();
        this.drawBanana(bananaLarge, 1.0);
        bananaLarge.generateTexture('banana-large', 50, 100);
        bananaLarge.destroy();

        // Medium banana - increased size for better visibility
        const bananaMedium = this.add.graphics();
        this.drawBanana(bananaMedium, 0.75);
        bananaMedium.generateTexture('banana-medium', 40, 80);
        bananaMedium.destroy();
    }

    drawBanana(graphics, scale) {
        // Ultra-realistic banana with proper shading and gradients
        const segments = 24; // Even more segments for ultra-smooth curve
        const curveAmplitude = 12;
        const segmentSpacing = 4.5;
        const centerX = 25 * scale;
        const topY = 10 * scale;

        // Create gradient for realistic banana color
        const baseColor = 0xFFE135;
        const shadowColor = 0xC4A01E;
        const highlightColor = 0xFFF9C4;

        // Main banana body with smooth gradient shading
        for (let i = 0; i < segments; i++) {
            const progress = i / (segments - 1);
            const yPos = topY + (i * segmentSpacing * scale);
            const xOffset = centerX + Math.sin(progress * Math.PI * 0.7) * curveAmplitude * scale;
            const radius = (8.5 - Math.abs(i - segments/2) * 0.45) * scale;

            // Base layer with gradient effect
            graphics.fillStyle(baseColor, 1);
            graphics.fillCircle(xOffset, yPos, radius);
        }

        // Left shadow side - enhanced depth
        for (let i = 1; i < segments - 1; i++) {
            const progress = i / (segments - 1);
            const yPos = topY + (i * segmentSpacing * scale);
            const xOffset = centerX + Math.sin(progress * Math.PI * 0.7) * curveAmplitude * scale - 6 * scale;
            const radius = (4.5 - Math.abs(i - segments/2) * 0.3) * scale;
            graphics.fillStyle(shadowColor, 0.85);
            graphics.fillCircle(xOffset, yPos, radius);
        }

        // Core shadow (darker center-left)
        for (let i = 3; i < segments - 3; i++) {
            const progress = i / (segments - 1);
            const yPos = topY + (i * segmentSpacing * scale);
            const xOffset = centerX + Math.sin(progress * Math.PI * 0.7) * curveAmplitude * scale - 8 * scale;
            const radius = (2.5 - Math.abs(i - segments/2) * 0.2) * scale;
            graphics.fillStyle(0xA67C00, 0.6);
            graphics.fillCircle(xOffset, yPos, radius);
        }

        // Primary highlight stripe (center-right)
        for (let i = 2; i < segments - 2; i++) {
            const progress = i / (segments - 1);
            const yPos = topY + (i * segmentSpacing * scale);
            const xOffset = centerX + Math.sin(progress * Math.PI * 0.7) * curveAmplitude * scale + 3 * scale;
            const radius = (4 - Math.abs(i - segments/2) * 0.35) * scale;
            graphics.fillStyle(highlightColor, 0.9);
            graphics.fillCircle(xOffset, yPos, radius);
        }

        // Bright specular highlight (glossy reflection)
        for (let i = 5; i < segments - 5; i++) {
            const progress = i / (segments - 1);
            const yPos = topY + (i * segmentSpacing * scale);
            const xOffset = centerX + Math.sin(progress * Math.PI * 0.7) * curveAmplitude * scale + 5.5 * scale;
            const radius = (2.5 - Math.abs(i - segments/2) * 0.25) * scale;
            graphics.fillStyle(0xFFFFEE, 1);
            graphics.fillCircle(xOffset, yPos, radius);
        }

        // Realistic brown spots with variation
        graphics.fillStyle(0x6B5416, 0.7);
        const spots = [
            {x: 1, y: 22, size: 2.5}, {x: -3, y: 28, size: 1.8},
            {x: 4, y: 35, size: 2.2}, {x: -1, y: 42, size: 1.5},
            {x: 3, y: 49, size: 2.8}, {x: 1, y: 56, size: 2},
            {x: -2, y: 62, size: 1.6}, {x: 2, y: 68, size: 2.3}
        ];
        spots.forEach(spot => {
            const xPos = centerX + (spot.x * scale);
            const yPos = topY + (spot.y * scale);
            graphics.fillEllipse(xPos, yPos, spot.size * scale, spot.size * scale * 0.8);
            // Add sub-spots for texture
            graphics.fillStyle(0x4A3410, 0.4);
            graphics.fillCircle(xPos + 1 * scale, yPos + 0.5 * scale, 0.8 * scale);
        });

        // Detailed stem at top
        graphics.fillStyle(0x4A3010, 1);
        graphics.fillCircle(centerX, topY - 1 * scale, 6 * scale);
        graphics.fillStyle(0x3A2008, 0.8);
        graphics.fillCircle(centerX - 2 * scale, topY, 4 * scale);
        graphics.fillStyle(0x6B4A1E, 0.6);
        graphics.fillCircle(centerX + 2 * scale, topY - 2 * scale, 3 * scale);

        // Bottom tip with gradient
        const lastProgress = 1;
        const lastXOffset = centerX + Math.sin(lastProgress * Math.PI * 0.7) * curveAmplitude * scale;
        const lastYPos = topY + ((segments - 1) * segmentSpacing * scale);
        graphics.fillStyle(0x2E1A08, 1);
        graphics.fillCircle(lastXOffset, lastYPos + 1 * scale, 5 * scale);
        graphics.fillStyle(0x1A0F04, 0.7);
        graphics.fillCircle(lastXOffset, lastYPos + 2 * scale, 3 * scale);

        // Subtle edge definition
        graphics.lineStyle(0.5 * scale, 0xE0BE2E, 0.4);
        graphics.beginPath();
        for (let i = 0; i < segments; i++) {
            const progress = i / (segments - 1);
            const yPos = topY + (i * segmentSpacing * scale);
            const xOffset = centerX + Math.sin(progress * Math.PI * 0.7) * curveAmplitude * scale + 6.5 * scale;
            if (i === 0) graphics.moveTo(xOffset, yPos);
            else graphics.lineTo(xOffset, yPos);
        }
        graphics.strokePath();
    }

    createStartButton(width, height) {
        const buttonY = height - 150;
        const buttonCenterX = width / 2;

        // Create realistic 3D button with multiple layers
        const buttonContainer = this.add.container(buttonCenterX, buttonY);

        // Deep shadow layer
        const deepShadow = this.add.graphics();
        deepShadow.fillStyle(0x000000, 0.4);
        deepShadow.fillRoundedRect(-168, -38, 336, 86, 16);
        deepShadow.setPosition(0, 8);

        // Mid shadow layer
        const midShadow = this.add.graphics();
        midShadow.fillStyle(0x000000, 0.3);
        midShadow.fillRoundedRect(-166, -39, 332, 84, 15);
        midShadow.setPosition(0, 4);

        // Button base (darker bottom edge for 3D effect)
        const buttonBase = this.add.graphics();
        buttonBase.fillStyle(0xC4A01E, 1);
        buttonBase.fillRoundedRect(-165, -37, 330, 82, 14);
        buttonBase.setPosition(0, 2);

        // Main button surface with gradient effect
        const buttonMain = this.add.graphics();
        buttonMain.fillStyle(0xFFD700, 1);
        buttonMain.fillRoundedRect(-165, -40, 330, 80, 14);

        // Top highlight for glossy effect
        const buttonHighlight = this.add.graphics();
        buttonHighlight.fillStyle(0xFFE873, 0.6);
        buttonHighlight.fillRoundedRect(-160, -35, 320, 35, 12);

        // Top edge shine
        const buttonShine = this.add.graphics();
        buttonShine.fillStyle(0xFFFACD, 0.8);
        buttonShine.fillRoundedRect(-155, -32, 310, 15, 10);

        // Border
        const buttonBorder = this.add.graphics();
        buttonBorder.lineStyle(4, 0x8B6914, 1);
        buttonBorder.strokeRoundedRect(-165, -40, 330, 80, 14);

        // Outer glow
        const outerGlow = this.add.graphics();
        outerGlow.lineStyle(3, 0xFFE135, 0.3);
        outerGlow.strokeRoundedRect(-170, -45, 340, 90, 16);

        // Button text with 3D effect
        const textShadow = this.add.text(0, 2, 'CLICK TO START', {
            fontSize: '34px',
            fontFamily: 'Arial Black',
            color: '#4A3010',
            alpha: 0.4
        }).setOrigin(0.5);

        const buttonText = this.add.text(0, 0, 'CLICK TO START', {
            fontSize: '34px',
            fontFamily: 'Arial Black',
            color: '#2C1810',
            stroke: '#FFE873',
            strokeThickness: 1
        }).setOrigin(0.5);

        // Add all to container in order
        buttonContainer.add([deepShadow, midShadow, outerGlow, buttonBase, buttonMain,
                            buttonHighlight, buttonShine, buttonBorder, textShadow, buttonText]);
        buttonContainer.setAlpha(0).setDepth(15);

        // Pulsing glow rings
        const pulseRing1 = this.add.circle(buttonCenterX, buttonY, 90, 0xFFE135, 0).setDepth(12);
        const pulseRing2 = this.add.circle(buttonCenterX, buttonY, 90, 0xFFD700, 0).setDepth(12);

        // Interactive zone
        const buttonZone = this.add.zone(buttonCenterX, buttonY, 330, 80)
            .setInteractive({ useHandCursor: true })
            .setDepth(16);

        // Fade in animation
        this.tweens.add({
            targets: buttonContainer,
            alpha: 1,
            duration: 800,
            delay: 100,
            ease: 'Power2'
        });

        // Gentle pulse animation
        this.buttonPulseTween = this.tweens.add({
            targets: buttonContainer,
            scaleX: 1.02,
            scaleY: 1.02,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Pulsing glow rings
        this.time.addEvent({
            delay: 2000,
            callback: () => {
                this.tweens.add({
                    targets: pulseRing1,
                    scale: 2.8,
                    alpha: { from: 0.5, to: 0 },
                    duration: 1600,
                    ease: 'Power2'
                });
                this.tweens.add({
                    targets: pulseRing2,
                    scale: 2.8,
                    alpha: { from: 0.4, to: 0 },
                    duration: 1600,
                    delay: 250,
                    ease: 'Power2'
                });
            },
            loop: true
        });

        // Hover effects
        buttonZone.on('pointerover', () => {
            if (this.buttonPulseTween) this.buttonPulseTween.stop();

            this.tweens.add({
                targets: buttonContainer,
                scale: 1.06,
                duration: 200,
                ease: 'Back.easeOut'
            });

            buttonMain.clear();
            buttonMain.fillStyle(0xFFE135, 1);
            buttonMain.fillRoundedRect(-165, -40, 330, 80, 14);
        });

        buttonZone.on('pointerout', () => {
            this.tweens.add({
                targets: buttonContainer,
                scale: 1,
                duration: 200,
                ease: 'Power2.easeOut',
                onComplete: () => {
                    this.buttonPulseTween = this.tweens.add({
                        targets: buttonContainer,
                        scaleX: 1.02,
                        scaleY: 1.02,
                        duration: 1500,
                        yoyo: true,
                        repeat: -1,
                        ease: 'Sine.easeInOut'
                    });
                }
            });

            buttonMain.clear();
            buttonMain.fillStyle(0xFFD700, 1);
            buttonMain.fillRoundedRect(-165, -40, 330, 80, 14);
        });

        // Click handler
        buttonZone.on('pointerdown', () => {
            buttonZone.disableInteractive();
            if (this.buttonPulseTween) this.buttonPulseTween.stop();
            this.tweens.killTweensOf(buttonContainer);

            // Step 1: quick press-down
            this.tweens.add({
                targets: buttonContainer,
                scale: 0.93,
                duration: 80,
                ease: 'Power2.easeIn',
                onComplete: () => {
                    // Step 2: bounce back + burst
                    this.createButtonBurst(buttonCenterX, buttonY);

                    this.tweens.add({
                        targets: buttonContainer,
                        scale: 1.08,
                        duration: 140,
                        ease: 'Power2.easeOut',
                        onComplete: () => {
                            // Step 3: fade out scene
                            this.cameras.main.fadeOut(600, 0, 0, 0);
                            this.tweens.add({
                                targets: buttonContainer,
                                alpha: 0,
                                scale: 1.12,
                                duration: 500,
                                ease: 'Power2.easeIn'
                            });
                            this.time.delayedCall(600, () => {
                                this.scene.start('Scene1');
                            });
                        }
                    });
                }
            });
        });
    }

    createButtonSparkles(x, y) {
        // Create small sparkle particles around the button
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const distance = 180;
            const sparkleX = x + Math.cos(angle) * distance;
            const sparkleY = y + Math.sin(angle) * distance;

            const sparkle = this.add.circle(sparkleX, sparkleY, 3, 0xFFFF00, 0.8);

            this.tweens.add({
                targets: sparkle,
                alpha: 0.2,
                scale: 0.5,
                duration: 1000,
                delay: i * 100,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }

    createButtonBurst(x, y) {
        // Create burst effect when button is clicked
        const colors = [0xFFFF00, 0xFFD700, 0xFFA500];

        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 / 20) * i;
            const particle = this.add.circle(x, y, Phaser.Math.Between(4, 8),
                colors[Phaser.Math.Between(0, colors.length - 1)], 0.9);

            const distance = Phaser.Math.Between(100, 200);
            const targetX = x + Math.cos(angle) * distance;
            const targetY = y + Math.sin(angle) * distance;

            this.tweens.add({
                targets: particle,
                x: targetX,
                y: targetY,
                alpha: 0,
                scale: 0,
                duration: 600,
                ease: 'Power2'
            });
        }
    }

    createDevModeButtons(width, height) {
        // DEV MODE: Quick navigation buttons for testing
        const scenes = [
            { name: 'Scene1', label: 'S1' },
            { name: 'Scene2', label: 'S2' },
            { name: 'Scene3', label: 'S3' },
            { name: 'Scene4', label: 'S4' },
            { name: 'Scene5', label: 'S5' },
            { name: 'ProposalScene', label: 'PR' },
            { name: 'CelebrationScene', label: 'CE' }
        ];

        // Title
        const devTitle = this.add.text(width - 20, 20, 'DEV MODE', {
            fontSize: '16px',
            fontFamily: 'Arial Black',
            color: '#FF0000',
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(1, 0).setDepth(100);

        // Create button for each scene
        scenes.forEach((scene, index) => {
            const y = 60 + (index * 45);
            const x = width - 70;

            // Button background
            const button = this.add.rectangle(x, y, 60, 35, 0x000000, 0.8)
                .setInteractive({ useHandCursor: true })
                .setDepth(100);

            // Button text
            const text = this.add.text(x, y, scene.label, {
                fontSize: '14px',
                fontFamily: 'Arial Black',
                color: '#00FF00'
            }).setOrigin(0.5).setDepth(101);

            // Hover effect
            button.on('pointerover', () => {
                button.setFillStyle(0x00FF00, 0.9);
                text.setColor('#000000');
            });

            button.on('pointerout', () => {
                button.setFillStyle(0x000000, 0.8);
                text.setColor('#00FF00');
            });

            // Click to jump to scene
            button.on('pointerdown', () => {
                this.cameras.main.fadeOut(200, 0, 0, 0);
                this.time.delayedCall(200, () => {
                    this.scene.start(scene.name);
                });
            });
        });
    }
}
