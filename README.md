# Derivative Dimension

A torchlit medieval first-person 3D escape-room game with ten derivative challenges, chamber-specific riddles, hidden cache relics, procedural stone and wood textures, and themed scenery.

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
5. Use a modern browser with WebGL enabled and an internet connection; Three.js
   and the fonts load from CDNs.

## Controls

### Desktop

- **W / A / S / D** or **arrow keys** — move
- **Mouse** — look around
- **E** — collect an object, read the rune tablet, or use the terminal
- **Esc** — release mouse pointer

### Phones and tablets

- **On-screen joystick** — move
- **Drag across the scene** — look around
- **USE** — collect an object, read the rune tablet, or use the terminal

The layout and touch controls adapt to smaller screens. On a touchscreen
computer, keyboard and mouse controls remain available too.

Find two discreet relics in each chamber, locate the rune tablet, and solve its riddle to open the hidden cache. Collect the revealed third relic, solve the derivative at the terminal, and walk through the exit. Optional hints are available for both riddles and derivative challenges.
