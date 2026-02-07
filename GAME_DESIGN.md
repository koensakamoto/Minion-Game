# Minion Mission: Save the World
## Game Design Document

### Overview
A web-based adventure game (10-20 min playtime) where a Minion goes on an environmental mission, ultimately leading to a girlfriend proposal. The game subtly incorporates inside jokes and references to her interests in environmental science and microbiology.

---

## Target Audience
- Her name: Karlee
- Interests: Minions/Despicable Me, Environmental Science major, works in microbiology lab
- Inside jokes to incorporate subtly:
  - 3D Eiffel Tower puzzle from first date (box showed flag but puzzle had none)
  - Bogo the cat (inside joke: "we're the biggest fans")
  - Arkansas joke (she jokes she hates Arkansas, you're from there)
  - E. coli joke (we like to eat E. coli - she works with E. coli at her lab job)

---

## SCENE 1: THE CALL TO ACTION
**Duration:** ~2-3 minutes
**Type:** Narrative/Introduction

### Setting
Minion's living room, cozy and cluttered.

### Visual Elements
- TV on wall showing environmental news (pollution, climate change)
- Coffee table with 3D Eiffel Tower puzzle (partially assembled) ⭐ CALLBACK SETUP
- Small framed photo on shelf of a gray cat (Bogo)
- Minion sitting on couch looking worried

### Dialogue Sequence
1. Minion watches TV: "Oh no! Planet in trouble!"
2. Phone rings - it's Gru calling
3. Gru: "Minion! I need your help with a very important mission!"
4. Minion: "Bello! Me ready!"
5. Gru: "The environment needs saving... and someone very special is already working on this. You must learn from the best scientists!"
6. Minion: "Ohhh! Where me start?"
7. Gru: "Follow the clues, Minion. Start with the forest!"

### Interaction
Button appears: **"START MISSION!"**

### Technical Notes
- Simple scene, mostly static with one animation (Minion reacting to TV/phone)
- Button click transitions to Scene 2

---

## SCENE 2: THE POLLUTED FOREST
**Duration:** ~2-4 minutes
**Type:** Interactive Game (Drag-and-drop)

### Setting
Beautiful forest landscape currently covered in trash and pollution. Trees look sad, animals hiding.

### Visual Elements
- Layers of trash scattered everywhere
- Polluted stream in background
- Three sorting bins: "Recyclable," "Compostable," "Hazardous"
- Dim, grayish lighting (brightens when complete)
- Lab equipment visible in distant background (subtle foreshadowing)

### Game Mechanic
**Drag-and-drop waste sorting**

Items to sort:
- Plastic bottles → Recyclable
- Food scraps → Compostable
- Batteries → Hazardous
- Paper → Recyclable
- Banana peels → Compostable
- Old paint cans → Hazardous
- **Arkansas state sign** → Any bin works, but Minion reacts: "Good riddance!" ⭐ INSIDE JOKE

### Feedback System
- **Correct:** Bin glows green, encouraging sound, item disappears
- **Wrong:** Bin shakes red, try again sound
- Progress bar or counter showing items remaining

### Completion
- Animation plays: pollution clears away
- Forest becomes vibrant and colorful
- Animals emerge (birds, deer, rabbits)
- Sun breaks through clouds
- Minion: "Woohoo! Forest saved! But... how me know what goes where? Someone must be teaching Minion..."
- Transition text: **"Next stop: The Ocean!"**

### Technical Notes
- Reusable drag-drop code for Scene 3
- Simple physics or snap-to-bin mechanics
- Visual feedback is key for satisfying gameplay

---

## SCENE 3: THE OCEAN CLEANUP
**Duration:** ~2-4 minutes
**Type:** Interactive Game (Matching)

### Setting
Underwater ocean scene, currently disrupted and polluted.

### Visual Elements
- Blue underwater environment with subtle water effects
- Plastic debris floating around
- Marine organisms scattered and separated
- Coral reef in background (bleached/damaged initially)

### Game Mechanic
**Match organisms to restore the food chain/ecosystem**

Organisms to match:
- Phytoplankton → Zooplankton
- Small fish → Large fish (predator-prey)
- Dead matter → Decomposers
- Seaweed → Herbivores
- Various other ecological relationships

### Interaction Style
- Click/drag to connect organisms
- Lines appear showing relationships
- Educational tooltips can briefly explain connections

### Feedback System
- **Correct match:** Organisms swim together happily, connection line appears
- **Wrong match:** Organisms shake "no"
- Optional: Brief educational fact appears

### Completion
- Food web completes
- Pollution vanishes with animation
- Coral reef regains vibrant colors
- Marine life swims in harmony
- Minion (in diving suit): "Bello! Ocean is happy again! Minion getting smarter... but who is helping?"
- Transition text: **"Following clues to... a laboratory!"**

### Technical Notes
- Can reuse some drag-drop code from Scene 2
- Matching logic instead of sorting logic
- Smooth animations for ocean life

---

## SCENE 4: THE MICROBIOLOGY LAB
**Duration:** ~3-5 minutes
**Type:** Interactive Game (Microscope investigation)

### Setting
Professional microbiology laboratory - the most personal scene.

### Visual Elements
- Clean lab benches with realistic equipment
- Microscope in center (main interactive element)
- Petri dishes scattered on desk
- Cork board on wall with:
  - Blurry photo of gray cat (Bogo)
  - Lab schedule/notes
  - Safety reminders
- Coffee mug with ring stains on desk
- Beakers, pipettes, lab coat hanging on hook
- Small shelf with lab supplies

### Dialogue
- Minion enters: "Oooh! Science place! Gru say important scientist works here!"
- "Maybe microscope has clues..."

### Game Mechanic
**Microscope investigation**

Flow:
1. Click on microscope to "zoom in"
2. Screen transitions to microscope view
3. Multiple petri dishes appear (can click to view each)
4. Each dish shows different microorganisms (illustrated)
5. Player must identify if beneficial or harmful

### Organisms to Identify
- **E. coli** - Minion: "Ooh! Me know this one! Looks delicious! ...Wait, me not supposed to eat this?" ⭐ INSIDE JOKE
- Lactobacillus (beneficial - yogurt/probiotics)
- Salmonella (harmful)
- Penicillium (beneficial - antibiotics)
- Staphylococcus (potentially harmful)

### Feedback System
- **Correct:** Educational fact appears, Minion celebrates
- **Wrong:** Gentle correction with hint, try again
- Progress tracker showing organisms identified

### Completion
- All organisms identified correctly
- Zoom out from microscope
- Minion looks around lab more carefully
- Minion: "Whoever works here... must be pretty amazing!"
- Camera begins panning to desk area
- **Smooth transition into Scene 5**

### Technical Notes
- Zoom effect for microscope (scale/fade transition)
- Clear illustrations of microorganisms
- Educational but not overwhelming
- Sets up for the reveal

---

## SCENE 5: THE REVELATION
**Duration:** ~1-2 minutes
**Type:** Narrative/Discovery

### Setting
Same lab, camera focuses on desk details.

### Visual Sequence

**1. Minion investigates desk:**
- Picks up sticky notes with scientific shorthand
- Minion: "Hmm... very smart person!"

**2. Notices the 3D Eiffel Tower:** ⭐ MAJOR CALLBACK
- The SAME puzzle from Scene 1, now fully completed
- Sits on desk as decoration
- Minion: "Wait... me seen this before! But where?"
- **Quick flashback:** Camera flashes back to Scene 1 living room showing partial puzzle
- Minion: "SAME PUZZLE!"

**3. Minion connects the dots:**
- "Someone who knows bacteria..."
- "Someone who saves environment..."
- "Someone Boss talks about..."
- Growing realization on Minion's face

**4. Photo frame moment:**
- Minion picks up face-down photo frame from desk
- Camera angle shows Minion's face only (not the photo contents)
- Minion's eyes widen, huge smile grows
- "OHHHHH! IT'S YOU!"

**5. Direct address:**
- Minion turns to camera (breaks 4th wall)
- Music softens slightly, becomes gentler
- Background blurs for focus
- Minion's expression shifts to sincere but still playful

### Technical Notes
- Camera work is crucial here
- Timing of realizations builds emotion
- The Eiffel Tower callback should be clear and impactful
- Smooth transition to final question

---

## THE BIG QUESTION
**Duration:** ~1 minute (plus user decision time)
**Type:** Interactive/Climax

### Visual
Minion center screen, holding a big sign/banner.

### Minion's Speech
Short and sweet:
- "Boss [YOUR NAME] has question for you!"

### The Sign Reveals
**"Will you be my girlfriend?"**

### Button Options

**"YES!" button:**
- Large, bright yellow, banana-shaped
- Glowing/pulsing animation
- Sparkles/particles around it
- Clearly the intended choice

**"No" button:**
- Smaller, gray/dim
- When cursor hovers over it, button slides away toward YES
- Cursor gets "slippery" effect
- (Still technically clickable if she really tries, but playfully difficult)

### Technical Notes
- Button physics for the sliding "No"
- Clear, readable text
- Heartfelt but playful moment
- Mobile-friendly button sizes

---

## CELEBRATION (If YES)
**Duration:** ~30 seconds
**Type:** Victory animation

### Sequence

**1. Immediate reaction:**
- Screen explodes with confetti/particles
- Banana rain effect
- Minion jumps up and down: "BANANAAAA! 🎉"
- Upbeat celebration music

**2. Multiple Minions appear:**
- Dancing Minions slide in from sides
- Doing silly celebration dances
- Party atmosphere
- Lots of movement and color

**3. Game ends:**
- Celebration animation loops or fades out
- Optional: Simple "Thank you for playing" or fade to black

### Technical Notes
- High-energy particle effects
- Looping animations
- Keep it fun and lighthearted
- Maybe 20-30 seconds total before fade

---

## BACKUP (If NO Clicked)
**Duration:** ~10 seconds
**Type:** Playful redirect

### Sequence
- Minion looks sad for 2 seconds
- Then: "Wait... me check with Gru..."
- Phone rings, "Gru" calls
- Gru's voice: "Minion, try again!"
- Button appears: **"Ask Again"**
- Returns to question screen
- (The "no" isn't really accepted - gentle loop)

---

## INSIDE JOKES INTEGRATION SUMMARY

| Memory/Joke | How It's Integrated | Scene(s) | Subtlety Level |
|-------------|-------------------|----------|----------------|
| **3D Eiffel Tower puzzle** | Partial in Scene 1 → Completed on her desk in Scene 5 (big callback moment) | 1 & 5 | Medium - She'll definitely notice |
| **Bogo the cat** | Photo in Scene 1 background, photo in lab cork board | 1 & 4 | Subtle - Background element |
| **Arkansas joke** | State sign in trash, Minion happy to throw away | 2 | Subtle - One-liner |
| **E. coli** | Minion jokes about wanting to eat it (inside joke: "we like to eat E. coli") | 4 | Subtle - She'll laugh at the inside joke |
| **Environmental Science** | Entire game theme | All | Obvious - Central theme |
| **Microbiology Lab** | Dedicated scene to her work environment | 4 | Obvious - Shows you know her career |

---

## EMOTIONAL ARC

```
Curiosity     Engaged       Recognition    Realization      Touched          Joy
    ↓            ↓              ↓              ↓               ↓               ↓
 Scene 1    Scenes 2-3      Scene 4        Scene 5      The Question    Celebration
```

1. **Curious** - What's this mission about?
2. **Engaged** - Fun gameplay, learning environmental concepts
3. **Recognition** - "Hey, this is MY field of study/work!"
4. **Realization** - "Wait... this is about ME?"
5. **Touched** - "He made this whole game for me..."
6. **Joy** - Happy ending!

---

## TECHNICAL IMPLEMENTATION PLAN

### Tech Stack Recommendations
- **HTML5/CSS3/JavaScript** (vanilla or simple framework)
- **Canvas API** or **Phaser.js** for game mechanics
- **Howler.js** for audio/music management
- **CSS animations** for transitions
- **Responsive design** for mobile/tablet

### Art Style
- Minion-inspired (yellow characters with goggles) - avoid direct copyright
- Flat design, colorful, web-friendly
- Simple, clean illustrations
- Consistent style throughout

### File Structure
```
/minion-game
  /assets
    /images
      - backgrounds (scenes 1-5)
      - minion sprites
      - UI elements
      - trash items
      - organisms
      - lab equipment
    /audio
      - background music (multiple tracks)
      - sound effects
      - voice clips (optional)
  /src
    - main.js
    - scene1.js
    - scene2.js
    - scene3.js
    - scene4.js
    - scene5.js
    - utils.js
  - index.html
  - styles.css
  - README.md
```

### Development Time Estimate
- **Scene 1:** 1-2 hours (mostly setup and narrative)
- **Scene 2:** 2-3 hours (drag-drop mechanics)
- **Scene 3:** 2 hours (reuse Scene 2 code, different logic)
- **Scene 4:** 2-3 hours (microscope zoom, new mechanic)
- **Scene 5:** 2-3 hours (polish, emotional beats)
- **Polish/Testing:** 1-2 hours
- **TOTAL:** 10-15 hours focused work

### Key Features to Implement
- [ ] Scene transition system
- [ ] Drag-and-drop mechanic (Scenes 2-3)
- [ ] Click/zoom mechanic (Scene 4)
- [ ] Progress tracking
- [ ] Sound effects and music
- [ ] Particle effects (confetti)
- [ ] Responsive design
- [ ] Save state (if needed)
- [ ] Mobile touch support

### Assets Needed
- [ ] 5 background images (one per scene)
- [ ] Minion character sprites/animations
- [ ] UI elements (buttons, bins, microscope)
- [ ] Trash items (8-10 variations)
- [ ] Ocean organisms (5-8 types)
- [ ] Microorganism illustrations (5 types)
- [ ] Bogo cat image
- [ ] 3D Eiffel Tower image (partial and complete)
- [ ] Background music (2-3 tracks)
- [ ] Sound effects (clicks, success, wrong, celebration)
- [ ] Confetti/particle graphics

---

## IMPORTANT NOTES

### Tone
- Playful and cute throughout
- Not too sentimental or heavy
- Minion stays in character (silly but earnest)
- The reveal is sweet but not overly dramatic

### Pacing
- Each scene should feel complete but not drag
- Gameplay is simple enough to not frustrate
- Story keeps moving forward
- Total 10-20 minutes is perfect (not too short, not exhausting)

### Personalization
- The inside jokes are subtle - integrated naturally
- She should discover them with delight, not have them pointed out
- The game works as a standalone experience but is extra special for her
- Shows you know her interests, work, and personality

### Mobile Considerations
- Must work on phone/tablet (she might play anywhere)
- Touch-friendly buttons and interactions
- Responsive layout
- Test on multiple devices

---

## LAUNCH PLAN

### Before Giving Her the Game
- [ ] Full playthrough test (multiple times)
- [ ] Test on different devices/browsers
- [ ] Check all animations and transitions
- [ ] Verify all text/spelling
- [ ] Test audio (volume levels, timing)
- [ ] Have backup plan if tech issues

### How to Present It
- Send her a link (hosted on Netlify, Vercel, or GitHub Pages)
- Simple message: "I made something for you... play this when you have 15-20 minutes"
- Let the game speak for itself
- Be available if she has tech issues

### After She Says Yes
- You'll have this whole creative project to look back on
- Can show friends/family later
- Keep the game live as a memory

---

## CUSTOMIZATION CHECKLIST

Before building, fill in:
- [Koen Sakamoto] Your name (for "Boss [YOUR NAME]")
- [Karlee ] Her name (for personalization if needed)
- [ ] Bogo cat photo/description
- [ ] Your actual photos for celebration (optional)
- [ ] Specific microorganisms she works with
- [ ] Any additional inside jokes that come up

---

*This game is a declaratioaand environmental science. It shows you pay attention, you value her work, and you're creative and thoughtful. Good luck!*
