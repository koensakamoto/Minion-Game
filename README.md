# Minion Mission: Save the World

A personalized web-based adventure game created as a unique proposal for Karlee. The game combines environmental science themes, microbiology, and Minion fun with subtle inside jokes and references.

## Project Overview

This is a 15-30 minute interactive game where a Minion goes on an environmental mission, learning about science and ultimately leading to a special question. Built with Phaser.js, this game features multiple scenes with different game mechanics.

## Game Flow

1. **Scene 1:** The Call to Action - Introduction and mission briefing
2. **Scene 2:** Polluted Forest - Drag-and-drop waste sorting game
3. **Scene 3:** Ocean Cleanup - Match organisms to restore ecosystem
4. **Scene 4:** Microbiology Lab - Microscope investigation mini-game
5. **Scene 5:** The Revelation - Discovery that leads to the big moment
6. **Proposal Scene:** The big question with a playful YES/NO interaction
7. **Celebration Scene:** Confetti and Minion party!

## Tech Stack

- **Framework:** Phaser 3 (game framework)
- **Languages:** HTML5, CSS3, JavaScript (ES6+)
- **Target:** Desktop browsers (Chrome, Firefox, Safari, Edge)
- **Resolution:** Optimized for 1920x1080, responsive design

## Project Structure

```
Minion-Game/
├── index.html              # Main HTML file
├── styles.css              # Game styling
├── assets/                 # Game assets
│   ├── images/            # All image assets
│   │   ├── backgrounds/   # Scene backgrounds
│   │   ├── minion/        # Minion sprites
│   │   ├── props/         # Props and decorations
│   │   ├── trash/         # Trash items for Scene 2
│   │   ├── organisms/     # Ocean life for Scene 3
│   │   └── lab/           # Lab equipment for Scene 4
│   ├── audio/             # Audio files
│   │   ├── music/         # Background music
│   │   └── sfx/           # Sound effects
│   └── ASSETS_GUIDE.md    # Guide for finding/creating assets
├── src/                   # Source code
│   ├── main.js            # Main game configuration
│   └── scenes/            # Scene files
│       ├── Scene1.js      # Living room intro
│       ├── Scene2.js      # Forest cleanup
│       ├── Scene3.js      # Ocean restoration
│       ├── Scene4.js      # Lab investigation
│       ├── Scene5.js      # The revelation
│       ├── ProposalScene.js    # The big question
│       └── CelebrationScene.js # Victory celebration
├── GAME_DESIGN.md         # Complete game design document
└── README.md              # This file
```

## Current Status

### Completed
- ✅ Project structure setup
- ✅ Phaser.js integration
- ✅ Scene 1 fully implemented with dialogue system
- ✅ All scene placeholders created
- ✅ Proposal scene with slippery "No" button
- ✅ Celebration scene with confetti effects
- ✅ Asset directory structure
- ✅ Asset guide documentation

### To Do
- [ ] Gather/create Minion assets (see `assets/ASSETS_GUIDE.md`)
- [ ] Implement Scene 2 (forest drag-and-drop game)
- [ ] Implement Scene 3 (ocean matching game)
- [ ] Implement Scene 4 (microscope investigation)
- [ ] Implement Scene 5 (revelation sequence)
- [ ] Add sound effects and music
- [ ] Polish transitions and animations
- [ ] Full playtesting
- [ ] Deploy to web host (Netlify/Vercel)

## Getting Started

### Running Locally

1. **Simple HTTP Server:**
   ```bash
   # Using Python 3
   python3 -m http.server 8000

   # Or using Node.js
   npx http-server
   ```

2. **Open in browser:**
   Navigate to `http://localhost:8000`

3. **Play the game:**
   Click through Scene 1 to see the dialogue system and flow

### Development Workflow

1. **Test current implementation:**
   - Open `index.html` in a browser via local server
   - Scene 1 is fully playable with dialogue
   - Other scenes are placeholders (click to advance)

2. **Add assets:**
   - Follow `assets/ASSETS_GUIDE.md` to find/create assets
   - Drop assets into appropriate folders
   - Update scene preload() functions to load them

3. **Implement scenes:**
   - Start with Scene 2 (forest cleanup)
   - Use Scene 1 as a template for structure
   - Implement game mechanics one at a time

## Inside Jokes Integration

The game subtly incorporates personal references:

- **3D Eiffel Tower Puzzle:** Appears partial in Scene 1, completed in Scene 5 (major callback)
- **Bogo the Cat:** Photo appears in Scene 1 and Scene 4 lab
- **Arkansas Joke:** State sign in trash during Scene 2
- **E. coli Joke:** Minion calls it "yummy" in Scene 4
- **Environmental Science:** Central theme throughout
- **Microbiology Lab:** Dedicated scene showing her work environment

## Features

### Scene 1 Highlights
- Interactive dialogue system
- Click to advance through story
- Automatic transitions
- Character and prop placeholders
- Smooth button interactions

### Proposal Scene Highlights
- Playful YES/NO button interaction
- "No" button runs away from cursor
- Even clicking "No" leads to trying again
- Celebratory transition on "Yes"

### Celebration Scene Highlights
- Animated confetti effect
- Bouncing celebration text
- Thank you message
- Looping party atmosphere

## Browser Compatibility

Tested and designed for:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment Options

When ready to share:

1. **Netlify (Recommended):**
   - Drag and drop the entire project folder
   - Get instant HTTPS URL
   - Free for personal projects

2. **Vercel:**
   - Similar to Netlify
   - Easy deployment via CLI or GitHub

3. **GitHub Pages:**
   - Push to GitHub repository
   - Enable Pages in repository settings
   - Access via `username.github.io/repo-name`

## Development Timeline Estimate

- Scene 2 (Forest): 2-3 hours
- Scene 3 (Ocean): 2-3 hours
- Scene 4 (Lab): 2-3 hours
- Scene 5 (Revelation): 1-2 hours
- Asset gathering/creation: 2-4 hours
- Polish and testing: 2-3 hours
- **Total:** 11-18 hours

## Notes

- This game is for personal use only
- If using official Minion assets, they belong to Universal Pictures/Illumination
- Consider creating original Minion-inspired graphics for broader sharing
- The placeholder version is fully playable - you can test the flow now!

## Next Steps

1. **Immediate:** Run the game locally to see Scene 1 in action
2. **Short-term:** Gather basic Minion assets (even temporary ones)
3. **Medium-term:** Implement Scene 2 drag-and-drop mechanics
4. **Long-term:** Complete all scenes and add polish

---

**Built with love for Karlee 💛**

*This project combines your appreciation for her interests, personality, and your shared memories into an interactive experience. Even as a work in progress, it represents creativity, effort, and thoughtfulness!*
