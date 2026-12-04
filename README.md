# Derivative Dimension

A torchlit medieval first-person 3D calculus escape room with an interactive prologue, original synthesized music and sound effects, ten distinct chambers, hidden relics, and derivative-based password locks.

## Files

- `index.html` — page structure and menus
- `style.css` — interface styling and visual effects
- `game.js` — Three.js scene, controls, collectibles, puzzles, and level logic

Stone, floor, and wood textures are generated in the browser, so the game
doesn't need downloaded art assets.

## Run it

1. Keep all three files in the same folder.
2. Open the folder in Visual Studio Code.
3. Install the Live Server extension if needed.
4. Right-click `index.html` and choose **Open with Live Server** (or serve the
   folder from any static web host).
5. Use a modern browser with WebGL and Web Audio support plus an internet
   connection; Three.js and the fonts load from CDNs. Audio begins after your
   first click and can be toggled at any time.

## Controls

### Desktop

- **W / A / S / D** or **arrow keys** — move
- **Mouse** — look around
- **E** — collect an object, use the derivative keypad, or activate the terminal
- **Esc** — release mouse pointer

### Phones and tablets

- **On-screen joystick** — move
- **Drag across the scene** — look around
- **USE** — collect an object, use the derivative keypad, or activate the terminal

The layout and touch controls adapt to smaller screens. On a touchscreen
computer, keyboard and mouse controls remain available too.

Find two small, unmarked relics in each chamber, then complete its room-specific mechanism before using the keypad. The prison bars physically block the cells until the derivative password opens them. Other chambers require ordering books or potions, aligning gears, activating roots, stepping on pressure plates, connecting stars, routing valves, repeating a glyph pattern, or balancing the final triune seals. Differentiate and evaluate the keypad's three functions, then enter the results in order as a three-digit password to open the hidden cache. Collect the final relic and solve the chamber's derivative seal to escape. Hints are available for both puzzles.

The opening prologue explains the story and controls one chapter at a time.
Each chamber has its own palette, scenery, and musical motif. Background
ambience, footsteps, relic pickups, keypad unlocks, and opened seals are
generated in-browser with Web Audio; no audio files are downloaded.
