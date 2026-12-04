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

Each of the ten chambers opens with its own story and objective. Glowing beacons make the relics easy to spot. Challenges are deliberately varied: order library books, add alchemy ingredients in any order, align gears by turning them the correct number of times, awaken roots, cross pressure plates in sequence, trace a constellation, route each engine valve to its own position, repeat a memory glyph pattern, and balance the final seals. The first chamber's keypad lifts the prison bars.

Find two relics and complete the chamber challenge to use its derivative keypad. Differentiate and evaluate the keypad's three functions, then enter the results in order as a three-digit password to open the cache. Collect its relic, solve the chamber's final derivative seal, and continue. Hints are available for both derivative puzzles.

The opening prologue explains the world and controls; each chamber then
introduces its own story and challenge before play begins. Every room also has
its own palette, scenery, and musical motif. Background
ambience, footsteps, relic pickups, keypad unlocks, and opened seals are
generated in-browser with Web Audio; no audio files are downloaded.
