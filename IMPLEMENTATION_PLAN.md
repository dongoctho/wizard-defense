# Wizard Defense — Implementation Plan

**Inspired by Magic Touch: Wizard for Hire**

---

## 1. Directory Structure

```
/home/thodn/wizard-defense/
├── index.html                          # Entry point, loads Phaser + scripts
├── css/
│   └── style.css                       # Responsive layout, loading states, overlay styles
├── src/
│   ├── main.js                         # Phaser.Game config bootstrap
│   ├── config.js                       # Game constants, colors, difficulty tables
│   ├── scenes/
│   │   ├── BootScene.js                # Loads nothing (procedural); creates shared textures
│   │   ├── MenuScene.js                # Animated wizard, title, start button
│   │   ├── GameScene.js                # Core gameplay loop
│   │   └── GameOverScene.js            # Score display, high score, restart
│   ├── entities/
│   │   ├── Wizard.js                   # Wizard sprite + spell casting animation
│   │   ├── Robot.js                    # Base robot class (health, symbol, movement)
│   │   ├── RobotTypes.js               # Type definitions (speed, HP, color, points)
│   │   └── ParticleManager.js          # Explosion, spark, trail effects
│   ├── systems/
│   │   ├── GestureRecognizer.js        # Core gesture recognition algorithm
│   │   ├── GestureTemplates.js         # Template data for 6 symbols
│   │   ├── GestureOverlay.js           # Canvas overlay for drawing + visual feedback
│   │   ├── AudioSystem.js              # Web Audio API procedural sounds
│   │   ├── ScoreManager.js             # Score, combo multiplier, high scores
│   │   └── DifficultyManager.js        # Progressive difficulty scaling
│   ├── ui/
│   │   ├── HUD.js                      # Health bar, score, combo display
│   │   └── Button.js                   # Reusable UI button component
│   └── utils/
│       ├── MathUtils.js                # Vector math, normalization, sampling
│       ├── ColorUtils.js               # Color palette, gradient helpers
│       └── Storage.js                  # LocalStorage wrapper
└── IMPLEMENTATION_PLAN.md              # This file
```

---

## 2. Phaser 3 Scene Architecture

### 2.1 BootScene
```
Purpose: Create procedural textures (wizard sprites, robot sprites, particles),
         initialize shared systems (AudioSystem, ScoreManager)
Flow: generateTextures() → start MenuScene
```

### 2.2 MenuScene
```
Purpose: Title screen with animated wizard, floating spells, start button
Elements:
  - Animated wizard sprite (bobbing idle animation)
  - Floating spell particles around wizard
  - Game title text
  - "TAP TO START" pulsing text
  - High score display
  - Settings button (sound toggle)
Behavior: Click/tap anywhere → transition to GameScene with fade
```

### 2.3 GameScene
```
Purpose: Core gameplay
Elements:
  - Wizard at bottom center
  - Robots spawning from top
  - Gesture overlay (DOM canvas layered on top of Phaser canvas)
  - HUD (health, score, combo, wave number)
  - Pause button
  - Visual feedback flash on gesture recognition
Update Loop:
  1. SpawnManager spawns robots based on DifficultyManager
  2. Robots move downward at increasing speed
  3. Player draws gesture on overlay
  4. GestureRecognizer identifies symbol
  5. Match check: robot symbol === recognized symbol
  6. Success: damage robot → if HP=0: destroy + explosion + score
  7. Failure: wizard takes damage → if HP=0: GameOverScene
  8. Wave progression when all robots cleared
```

### 2.4 GameOverScene
```
Purpose: Score summary, high score check, restart
Elements:
  - "GAME OVER" text
  - Score breakdown (base + combo bonus)
  - High score comparison (new high!)
  - "PLAY AGAIN" button
  - "MENU" button
```

### 2.5 Scene Data Flow
```
MenuScene --[start]--> GameScene (data: { difficulty: 'normal' })
GameScene --[gameover]--> GameOverScene (data: { score, wave, highScore })
GameOverScene --[restart]--> GameScene
GameOverScene --[menu]--> MenuScene
GameScene --[pause]--> (overlay)
```

---

## 3. Gesture Recognition Algorithm

### 3.1 Overview
Point-set matching with directional histogram hybrid approach.
- **Directional Histogram**: 8-direction binning of path segments, normalized
- **Point-Set Matching**: Centroid-distance profile, normalized to unit square

### 3.2 Gesture Templates (6 symbols)

Each template is an array of sampled points (N=64) normalized to [0,1]².

```
Triangle (▽):
  Points along three edges of an inverted equilateral triangle.
  Signature: 3 sharp direction changes, 3 distance peaks.

Circle (○):
  Smooth circular path.
  Signature: uniform direction distribution, consistent centroid distance.

Lightning (⚡):
  Zigzag with a final slash.
  Signature: alternating sharp angles, 3-5 direction reversals.

V (V):
  Down-right then up-right (or mirrored).
  Signature: 1 sharp valley, symmetric.

Star (☆):
  5-pointed star path.
  Signature: 5 peaks in centroid distance, 5 direction changes.

Cross (✕):
  Two intersecting lines.
  Signature: crossing point, 4 endpoints.
```

### 3.3 Algorithm Pseudocode

```
function recognizeGesture(drawnPath):
    // Step 1: Preprocess
    sampled = samplePoints(drawnPath, N=64)     // Resample to 64 points
    normalized = normalizeToUnitSquare(sampled)  // Scale to [0,1]²

    // Step 2: Compute features
    dirHist = computeDirectionalHistogram(normalized, bins=8)  // 8-direction histogram
    distProfile = computeCentroidDistanceProfile(normalized)     // Distance from centroid
    angleProfile = computeTurningAngles(normalized)             // Angle at each point

    // Step 3: Match against each template
    bestScore = -Infinity
    bestGesture = null

    for each template in gestureTemplates:
        score = 0

        // Directional histogram similarity (cosine similarity)
        dirScore = cosineSimilarity(dirHist, template.dirHist)
        score += dirScore * 0.4

        // Centroid distance profile similarity (correlation)
        distScore = correlation(distProfile, template.distProfile)
        score += distScore * 0.3

        // Point-set distance (sum of min distances)
        ptsScore = 1 - averageMinDistance(normalized, template.points)
        score += ptsScore * 0.3

        if score > bestScore:
            bestScore = score
            bestGesture = template.name

    // Step 4: Confidence check
    if bestScore < THRESHOLD (0.55):
        return null  // No recognized gesture

    return { gesture: bestGesture, confidence: bestScore }

function normalizeToUnitSquare(points):
    minX = min(points.x); maxX = max(points.x)
    minY = min(points.y); maxY = max(points.y)
    rangeX = maxX - minX; rangeY = maxY - minY
    scale = max(rangeX, rangeY)
    return points.map(p => ({ x: (p.x - minX) / scale, y: (p.y - minY) / scale }))

function samplePoints(path, N):
    // Compute cumulative arc length
    // Linearly interpolate N equally-spaced points along the path

function computeDirectionalHistogram(points, bins=8):
    // For each consecutive pair, compute direction angle
    // Bin into 8 sectors (45° each)
    // Normalize so sum = 1

function computeCentroidDistanceProfile(points):
    // centroid = average of all points
    // For each point, compute distance to centroid
    // Normalize to [0, 1]

function cosineSimilarity(a, b):
    dot = sum(a[i] * b[i] for i)
    magA = sqrt(sum(a[i]²)); magB = sqrt(sum(b[i]²))
    return dot / (magA * magB)

function averageMinDistance(pts1, pts2):
    // For each point in pts1, find nearest point in pts2
    // Return average of all min distances
```

### 3.4 Error Tolerance
- Confidence threshold: 0.55 (accepts gestures with 30%+ match)
- Template generation: Generate 3 variations per symbol (fast/medium/slow drawing speeds)
- Multi-template voting: Compare against all variations, take best match

---

## 4. Robot Entity System

### 4.1 Robot Types

| Type      | Symbol  | HP | Speed | Points | Color   | Special      |
|-----------|---------|----|-------|--------|---------|--------------|
| Scout     | V       | 1  | 2.0   | 100    | Green   | -            |
| Worker    | Triangle| 1  | 1.5   | 150    | Blue    | -            |
| Soldier   | Circle  | 2  | 1.2   | 200    | Orange  | -            |
| Heavy     | Lightning| 3 | 0.8   | 300    | Red     | -            |
| Elite     | Star    | 2  | 2.5   | 400    | Purple  | Faster spawn |
| Boss      | X       | 5  | 0.6   | 1000   | Gold    | Multi-symbol |

### 4.2 Robot Class Structure

```
class Robot:
    constructor(type, x):
        this.type = type           // RobotType definition
        this.hp = type.hp
        this.maxHp = type.hp
        this.symbol = type.symbol
        this.sprite = createSprite(type)  // Procedural texture
        this.healthBar = createHealthBar()

    update(delta):
        // Move downward (or toward wizard)
        this.sprite.y += this.type.speed * delta * difficultyMultiplier
        // Update health bar position
        this.healthBar.setPosition(this.sprite.x, this.sprite.y - 30)

    takeDamage(amount):
        this.hp -= amount
        updateHealthBar()
        flashRed()
        if this.hp <= 0:
            this.destroy()

    destroy():
        ParticleManager.explode(this.sprite.x, this.sprite.y, this.type.color)
        AudioSystem.playExplosion()
        ScoreManager.addPoints(this.type.points)
        this.sprite.destroy()
        this.healthBar.destroy()
```

### 4.3 Robot Spawning

```
class SpawnManager:
    constructor(scene):
        this.scene = scene
        this.spawnTimer = 0
        this.robots = []

    update(delta):
        this.spawnTimer += delta
        if this.spawnTimer >= spawnInterval():
            spawnRobot()
            this.spawnTimer = 0

    spawnRobot():
        type = selectRobotType(DifficultyManager.wave)
        x = random(100, gameWidth - 100)
        robot = new Robot(type, x, -50)
        this.robots.push(robot)

    selectRobotType(wave):
        // Based on wave, unlock new types and adjust weights
        // Wave 1-3: Scout, Worker
        // Wave 4-6: + Soldier
        // Wave 7-9: + Heavy
        // Wave 10+: + Elite, Boss appears every 5 waves
```

### 4.4 Robot Movement Patterns
- **Default**: Straight down with slight horizontal drift
- **Zigzag**: Sine wave horizontal movement (Heavy, Boss)
- **Dive**: Accelerates toward wizard when close (Scout)
- **Hover**: Pauses briefly mid-descent (Elite)

---

## 5. Scoring & Combo System

### 5.1 Score Calculation

```
Base Points:
  Scout: 100, Worker: 150, Soldier: 200, Heavy: 300, Elite: 400, Boss: 1000

Combo Multiplier:
  Consecutive successful kills without missing:
    1 kill: 1x
    2 kills: 1.5x
    3 kills: 2x
    4 kills: 2.5x
    5+ kills: 3x (cap)

Miss Penalty:
  Wrong gesture or unrecognized: combo resets to 0, no point deduction
  Robot reaches wizard: combo resets, wizard takes damage

Wave Bonus:
  Completing a wave: +500 × wave_number
  No misses in a wave: +1000 bonus
```

### 5.2 Score Display
- Floating score text (+150, +300) at robot position on kill
- Combo counter with flame icon when ≥3x
- Wave bonus text at center on wave clear

### 5.3 High Score System
```
class ScoreManager:
    saveHighScore(score):
        existing = localStorage.getItem('wizardDefense_highScore') || 0
        if score > existing:
            localStorage.setItem('wizardDefense_highScore', score)
            return true  // New high score!
        return false

    getHighScore():
        return parseInt(localStorage.getItem('wizardDefense_highScore')) || 0

    getTopScores():
        return JSON.parse(localStorage.getItem('wizardDefense_topScores') || '[]')
```

---

## 6. UI / HUD Design

### 6.1 HUD Layout (GameScene)

```
┌─────────────────────────────────────┐
│  [♥♥♥♥♥]  Score: 12,450  Wave: 5  │  ← Top bar
│                                     │
│         🤖  🤖  🤖  🤖  🤖          │  ← Robots dropping
│                                     │
│           ⚡  (recognized)          │  ← Gesture feedback
│                                     │
│        ┌─────────────────┐          │
│        │  Gesture Zone   │          │  ← Drawing overlay
│        │   (draw here)   │          │
│        └─────────────────┘          │
│                                     │
│           🔮 WIZARD 🔮              │  ← Wizard at bottom
│                                     │
│  [⏸]           COMBO: 3x          │  ← Bottom bar
└─────────────────────────────────────┘
```

### 6.2 Health Bar
- 5 hearts (procedural graphics)
- Each hit removes one heart
- Shake animation on damage
- Red flash overlay on screen

### 6.3 Combo Display
- Large text: "x3 COMBO!"
- Flame effect when ≥3x
- Scale animation on increment
- Fade out on reset

### 6.4 Gesture Feedback
- Brief flash of recognized symbol (large, centered)
- Green tint on correct match
- Red tint on wrong match
- Fades out in 0.5s

### 6.5 UI Components

```
class Button:
    - Rounded rectangle with gradient
    - Text label
    - Hover/tap states
    - Scale animation on press
    - Emit 'pointerdown' event

class HealthBar:
    - Array of heart sprites
    - Show/hide based on current HP
    - Shake tween on damage
```

---

## 7. Audio System Design

### 7.1 Web Audio API Architecture

```
class AudioSystem:
    constructor():
        this.ctx = new (window.AudioContext || window.webkitAudioContext)()
        this.masterGain = this.ctx.createGain()
        this.masterGain.connect(this.ctx.destination)
        this.enabled = true

    resume():
        if this.ctx.state === 'suspended':
            this.ctx.resume()
```

### 7.2 Procedural Sound Effects

| Sound          | Method                                          | Parameters                    |
|----------------|--------------------------------------------------|-------------------------------|
| Spell cast     | Square wave + noise burst                        | freq: 440→880 sweep, 0.1s     |
| Hit            | Sawtooth wave + filter                           | freq: 200, decay: 0.15s       |
| Explosion      | Noise (white) + lowpass filter                   | filter: 1000→200 sweep, 0.3s  |
| Combo up       | Rising arpeggio (3 square waves)                 | freqs: 440, 554, 659          |
| Damage taken   | Low sine wave + distortion                       | freq: 80, 0.2s                |
| Wave clear     | Major chord arpeggio                             | C-E-G-C, 0.5s                 |
| Game over      | Descending minor scale                           | 4 notes, 0.3s each            |
| UI click       | Short sine blip                                  | freq: 1200, 0.05s             |

### 7.3 Sound Generation Examples

```
playSpellCast():
    osc = ctx.createOscillator()
    osc.type = 'square'
    osc.frequency.setValueAtTime(440, now)
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.1)

    gain = ctx.createGain()
    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15)

    osc.connect(gain); gain.connect(masterGain)
    osc.start(now); osc.stop(now + 0.15)

playExplosion():
    bufferSize = ctx.sampleRate * 0.3
    buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    data = buffer.getChannelData(0)
    for i in range(bufferSize):
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)

    noise = ctx.createBufferSource()
    noise.buffer = buffer

    filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1000, now)
    filter.frequency.exponentialRampToValueAtTime(100, now + 0.3)

    gain = ctx.createGain()
    gain.gain.setValueAtTime(0.4, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3)

    noise.connect(filter); filter.connect(gain); gain.connect(masterGain)
    noise.start(now); noise.stop(now + 0.3)
```

---

## 8. Responsive Design Approach

### 8.1 Phaser Configuration

```
const config = {
    type: Phaser.AUTO,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 720,
        height: 1280,          // Portrait orientation
        parent: 'gameContainer'
    },
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    }
};
```

### 8.2 Gesture Overlay Sizing
- DOM canvas overlays Phaser canvas
- Sized to match Phaser's rendered area via ResizeObserver
- Touch coordinates mapped from screen → Phaser world coordinates

```
window.addEventListener('resize', () => {
    const phaserCanvas = document.querySelector('canvas');
    const rect = phaserCanvas.getBoundingClientRect();
    overlayCanvas.style.left = rect.left + 'px';
    overlayCanvas.style.top = rect.top + 'px';
    overlayCanvas.width = rect.width;
    overlayCanvas.height = rect.height;
});

// Touch coordinate mapping
function screenToWorld(screenX, screenY) {
    const rect = overlayCanvas.getBoundingClientRect();
    return {
        x: (screenX - rect.left) / rect.width * GAME_WIDTH,
        y: (screenY - rect.top) / rect.height * GAME_HEIGHT
    };
}
```

### 8.3 Mobile Considerations
- Touch events for gesture drawing
- Swipe detection for pause (optional)
- Larger touch targets for UI buttons
- Orientation lock to portrait

---

## 9. Performance Optimization

### 9.1 Texture Generation (BootScene)
- Pre-generate all robot/wizard textures once
- Use Phaser.GameObjects.Graphics to draw, then generateTexture()
- Pool particle emitters instead of creating new ones

### 9.2 Object Pooling
```
class RobotPool:
    constructor(maxSize = 50):
        this.pool = []
        this.active = []

    get(type, x, y):
        robot = this.pool.pop() || new Robot()
        robot.init(type, x, y)
        this.active.push(robot)
        return robot

    release(robot):
        robot.deactivate()
        this.active.splice(this.active.indexOf(robot), 1)
        this.pool.push(robot)
```

### 9.3 Frame Rate Targets
- Target: 60 FPS on mid-range devices
- Maximum active robots: 15
- Maximum particles per explosion: 20
- Gesture recognition runs on input end (not per frame)
- Batch sprite updates in single loop

### 9.4 Memory Management
- Destroy off-screen robots immediately
- Limit particle count with recycling
- No dynamic texture creation during gameplay
- Use object pools for all frequently created/destroyed objects

### 9.5 Gesture Recognition Optimization
- Only run recognition when drawing completes (pointerup)
- Cache template computations (static)
- Use typed arrays for point storage
- Early termination when confidence drops below threshold

---

## 10. MVP Development Roadmap

### Phase 1: Foundation (Day 1)
- [ ] Create project structure and index.html
- [ ] Set up Phaser 3 with proper scaling config
- [ ] BootScene: Generate all procedural textures
- [ ] MenuScene: Basic title + start button
- [ ] GameScene skeleton: Wizard at bottom, basic update loop
- [ ] Basic AudioSystem (just initialization)

### Phase 2: Core Gesture System (Day 2)
- [ ] GestureOverlay: Canvas overlay for drawing
- [ ] Point sampling and normalization
- [ ] Template definitions for 6 symbols
- [ ] Directional histogram computation
- [ ] Basic recognition algorithm
- [ ] Visual feedback for gesture display

### Phase 3: Robot System (Day 3)
- [ ] Robot class with movement
- [ ] Robot spawning system
- [ ] Robot-wizard collision detection
- [ ] Symbol display on robots
- [ ] Basic health bar on robots
- [ ] Robot destruction (fade out)

### Phase 4: Game Loop (Day 4)
- [ ] Gesture-robot matching logic
- [ ] Scoring system
- [ ] Combo multiplier
- [ ] Wizard health system
- [ ] Wave progression
- [ ] Pause functionality

### Phase 5: Polish (Day 5)
- [ ] Particle explosion effects
- [ ] All procedural sounds
- [ ] HUD complete (health, score, combo)
- [ ] GameOver scene with high scores
- [ ] Difficulty scaling
- [ ] Responsive testing

### Phase 6: Refinement (Day 6)
- [ ] Tune gesture recognition accuracy
- [ ] Balance difficulty curve
- [ ] Add combo visuals (flames, scaling)
- [ ] Screen shake on damage
- [ ] Mobile touch optimization
- [ ] Final performance pass

---

## 11. index.html Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <title>Wizard Defense</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <div id="gameContainer">
        <div id="loadingScreen">Loading...</div>
    </div>

    <!-- Gesture drawing overlay (positioned over Phaser canvas) -->
    <canvas id="gestureOverlay"></canvas>

    <!-- Phaser 3 from CDN -->
    <script src="https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js"></script>

    <!-- Game scripts (loaded in order) -->
    <script src="src/utils/MathUtils.js"></script>
    <script src="src/utils/ColorUtils.js"></script>
    <script src="src/utils/Storage.js"></script>
    <script src="src/config.js"></script>
    <script src="src/systems/GestureTemplates.js"></script>
    <script src="src/systems/GestureRecognizer.js"></script>
    <script src="src/systems/GestureOverlay.js"></script>
    <script src="src/systems/AudioSystem.js"></script>
    <script src="src/systems/ScoreManager.js"></script>
    <script src="src/systems/DifficultyManager.js"></script>
    <script src="src/entities/RobotTypes.js"></script>
    <script src="src/entities/Robot.js"></script>
    <script src="src/entities/Wizard.js"></script>
    <script src="src/entities/ParticleManager.js"></script>
    <script src="src/ui/Button.js"></script>
    <script src="src/ui/HUD.js"></script>
    <script src="src/scenes/BootScene.js"></script>
    <script src="src/scenes/MenuScene.js"></script>
    <script src="src/scenes/GameScene.js"></script>
    <script src="src/scenes/GameOverScene.js"></script>
    <script src="src/main.js"></script>
</body>
</html>
```

**Note**: Since we're not using ES6 modules (no build tools), all scripts are loaded as global scripts. Each file defines its class on `window` (e.g., `window.Robot = class Robot { ... }`). This keeps it simple and compatible with direct browser opening.

---

## 12. Configuration Constants (config.js)

```javascript
window.GameConfig = {
    GAME_WIDTH: 720,
    GAME_HEIGHT: 1280,

    COLORS: {
        BACKGROUND: 0x1a1a2e,
        WIZARD: 0x7c3aed,
        UI_TEXT: 0xffffff,
        HEALTH_BAR: 0xff4444,
        COMBO: 0xffd700,
        CORRECT: 0x22c55e,
        WRONG: 0xef4444
    },

    WIZARD: {
        X: 360,
        Y: 1150,
        WIDTH: 80,
        HEIGHT: 120,
        MAX_HEALTH: 5
    },

    ROBOTS: {
        SPAWN_Y: -60,
        MIN_X: 80,
        MAX_X: 640,
        REACH_Y: 1100,  // Where robot damages wizard
        MAX_ACTIVE: 15
    },

    GESTURE: {
        SAMPLE_POINTS: 64,
        CONFIDENCE_THRESHOLD: 0.55,
        FEEDBACK_DURATION: 500,  // ms
        DIRECTION_BINS: 8
    },

    SCORING: {
        COMBO_THRESHOLDS: [1, 2, 3, 4, 5],
        COMBO_MULTIPLIERS: [1, 1.5, 2, 2.5, 3],
        WAVE_BONUS_MULTIPLIER: 500,
        PERFECT_WAVE_BONUS: 1000
    },

    DIFFICULTY: {
        BASE_SPAWN_INTERVAL: 2000,  // ms
        MIN_SPAWN_INTERVAL: 500,
        SPAWN_INTERVAL_DECAY: 100,  // ms less per wave
        BASE_SPEED_MULTIPLIER: 1.0,
        SPEED_INCREMENT_PER_WAVE: 0.1
    }
};
```

---

## 13. Procedural Texture Generation

### Wizard Sprite
```
// BootScene creates wizard texture
graphics = scene.add.graphics()
// Body (robe)
graphics.fillStyle(0x7c3aed)
graphics.fillRoundedRect(10, 40, 60, 80, 8)
// Head
graphics.fillStyle(0xfbbf24)
graphics.fillCircle(40, 30, 15)
// Hat
graphics.fillStyle(0x5b21b6)
graphics.fillTriangle(40, 0, 25, 25, 55, 25)
// Staff
graphics.fillStyle(0x92400e)
graphics.fillRect(60, 50, 4, 60)
// Staff orb
graphics.fillStyle(0x60a5fa)
graphics.fillCircle(62, 45, 6)
graphics.generateTexture('wizard', 80, 120)
```

### Robot Sprites
```
// Each robot type gets its own texture
// Scout (green, small)
graphics.fillStyle(0x22c55e)
graphics.fillRect(10, 10, 40, 30)   // Body
graphics.fillStyle(0x16a34a)
graphics.fillCircle(30, 10, 12)      // Head
// Add symbol icon overlay
graphics.generateTexture('robotScout', 60, 50)

// Similar for other types with different colors and sizes
```

### Particle Texture
```
// Small circle for explosion particles
graphics.fillStyle(0xffffff)
graphics.fillCircle(4, 4, 4)
graphics.generateTexture('particle', 8, 8)
```

---

## 14. Key Implementation Notes

1. **Gesture Overlay**: Must be a separate DOM canvas layered above Phaser's canvas. Phaser handles all game rendering; the overlay handles only gesture drawing and feedback. This avoids Phaser's input system overhead for drawing.

2. **Script Loading Order**: Scripts must load in dependency order (utils → config → systems → entities → scenes → main). Each file attaches to `window` namespace.

3. **AudioContext Resume**: Browsers require user gesture to start AudioContext. Call `AudioSystem.resume()` on first user interaction.

4. **Touch vs Mouse**: Use both `pointerdown`/`pointermove`/`pointerup` for unified input handling across mouse and touch.

5. **Robot Symbol Display**: Draw the symbol (▽, ○, ⚡, V, ☆, ✕) directly on the robot's sprite texture during generation. Use Phaser's text objects or draw with graphics primitives.

6. **Scene Transitions**: Use Phaser's camera fade effects for smooth transitions between scenes.

7. **LocalStorage Fallback**: Wrap all localStorage calls in try-catch for environments where storage is unavailable (private browsing, quota exceeded).
