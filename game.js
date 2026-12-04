
import * as THREE from 'three';

const $ = id => document.getElementById(id);

const LEVELS = [
 {name:"Initiation Chamber",diff:"EASY",topic:"Power Rule",story:"The first seal responds to the basic power rule.",q:"f(x) = x⁴",hint:"Bring the exponent down, then subtract 1 from the exponent.",answers:["4x^3","4*x^3"]},
 {name:"Polynomial Archive",diff:"EASY",topic:"Polynomial Rules",story:"Differentiate each term separately. Constants disappear.",q:"f(x) = 5x³ − 2x + 7",hint:"Differentiate 5x³ and −2x separately. The derivative of 7 is zero.",answers:["15x^2-2","15*x^2-2"]},
 {name:"Trigonometry Hall",diff:"MEDIUM",topic:"Trigonometric Derivatives",story:"The symbols on this door are governed by sine and cosine.",q:"f(x) = 3 sin(x) + 2 cos(x)",hint:"(sin x)' = cos x and (cos x)' = −sin x.",answers:["3cos(x)-2sin(x)","3cosx-2sinx","3*cos(x)-2*sin(x)"]},
 {name:"Exponential Vault",diff:"MEDIUM",topic:"Exponential & Logarithmic",story:"Use the derivative rules for eˣ and ln(x).",q:"f(x) = eˣ + 4 ln(x)",hint:"(eˣ)' = eˣ and (ln x)' = 1/x.",answers:["e^x+4/x","e^x+4x^-1","e^x+4*x^-1"]},
 {name:"Product Engine",diff:"MEDIUM",topic:"Product Rule",story:"Two functions change together. Apply the product rule.",q:"f(x) = (x² + 3)(2x − 1)",hint:"Use f'g + fg', or expand first.",answers:["6x^2-2x+6","6*x^2-2*x+6"]},
 {name:"Quotient Crypt",diff:"HARD",topic:"Quotient Rule",story:"A divided function guards the sixth chamber.",q:"f(x) = (x² + 1) / x",hint:"Simplify first: x + 1/x. Then differentiate each term.",answers:["1-1/x^2","1-x^-2"]},
 {name:"Chain Reactor",diff:"HARD",topic:"Chain Rule",story:"A function is nested inside another function.",q:"f(x) = (3x² + 1)⁴",hint:"Differentiate the outside power, then multiply by the derivative of the inside.",answers:["24x(3x^2+1)^3","24*x*(3*x^2+1)^3","24*x*(3x^2+1)^3"]},
 {name:"Sine Labyrinth",diff:"HARD",topic:"Trigonometric Chain Rule",story:"A trigonometric function hides a polynomial inside it.",q:"f(x) = sin(2x²)",hint:"The derivative of sin(u) is cos(u)·u'. Here u = 2x².",answers:["4xcos(2x^2)","4*x*cos(2*x^2)","4*x*cos(2x^2)"]},
 {name:"Energy Core",diff:"EXPERT",topic:"Product + Exponential",story:"Combine two changing functions to power the final gate.",q:"f(x) = x²eˣ",hint:"Use the product rule: (x²)'eˣ + x²(eˣ)'.",answers:["e^x(x^2+2x)","e^x*(x^2+2*x)","e^x*(2x+x^2)"]},
 {name:"Final Dimension",diff:"EXPERT",topic:"Logarithmic Chain Rule",story:"The final seal requires the logarithmic chain rule.",q:"f(x) = ln(x² + 4x)",hint:"For ln(u), the derivative is u'/u. Differentiate the inside first.",answers:["(2x+4)/(x^2+4x)","(2*x+4)/(x^2+4*x)","(2x+4)/(x*(x+4))"]}
];

const ACCENTS = [
 0x16c9f2,0x7a72ff,0xff4fa3,0xffa64d,0x48e0b5,
 0x5d9cff,0xd37aff,0xff6e6e,0x8de35d,0xffd166
];

const mainMenu = $('mainMenu');
const infoScreen = $('infoScreen');
const puzzleScreen = $('puzzleScreen');
const endScreen = $('endScreen');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050b18);
scene.fog = new THREE.FogExp2(0x071426,.018);

const camera = new THREE.PerspectiveCamera(
 75,innerWidth/innerHeight,.1,120
);
camera.position.set(0,1.7,10);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
$('game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb8e7ff,0x101326,1.65));

const sun = new THREE.DirectionalLight(0xc5eaff,2);
sun.position.set(5,10,7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.near = .5;
sun.shadow.camera.far = 40;
sun.shadow.bias = -.00015;
scene.add(sun);

const roomLight = new THREE.PointLight(0x29cfff,45,40);
roomLight.position.set(0,4,-3);
scene.add(roomLight);

const raycaster = new THREE.Raycaster();
const promptEl = $('prompt');

let levelIndex = 0;
let completed = new Set();
let collected = new Set();
let room = new THREE.Group();
let door = null;
let terminal = null;
let targets = [];
let decor = [];
let yaw = 0;
let pitch = 0;
let puzzleOpen = false;
let started = false;
let won = false;

const clock = new THREE.Clock();
const keys = {};

const roomBounds = {x:9.35,z:14.2};

function toast(msg) {
 $('toast').textContent = msg;
 $('toast').style.display = 'block';
 clearTimeout(toast.timer);
 toast.timer = setTimeout(
  () => $('toast').style.display = 'none',
  2200
 );
}

function showToast(msg) {
 toast(msg);
}

function updateHUD() {
 const d = LEVELS[levelIndex];
 const n = collected.size;

 $('levelName').textContent =
 `LEVEL ${levelIndex+1} / 10 · ${d.name}`;

 $('difficulty').textContent = d.diff;
 $('relicCount').textContent = `${n} / 3`;

 $('sealStatus').textContent =
 completed.has(levelIndex) ? 'OPEN' : 'LOCKED';

 $('sealStatusText').textContent =
 completed.has(levelIndex)
  ? 'CHAMBER SEAL OPEN'
  : collected.size===3
   ? 'TERMINAL READY'
   : 'SEARCH THE CHAMBER';

 $('progress').style.width = `${completed.size*10}%`;

 $('inventoryText').textContent =
 n ? `${n}/3 objects collected` : 'Nothing collected';
}

function material(
 color,
 emissive=0,
 roughness=.4,
 metalness=.25
) {
 return new THREE.MeshStandardMaterial({
  color,
  emissive,
  emissiveIntensity:.8,
  roughness,
  metalness
 });
}

function mesh(geometry,mat,x,y,z) {
 const o = new THREE.Mesh(geometry,mat);
 o.position.set(x,y,z);
 o.castShadow = true;
 o.receiveShadow = true;
 room.add(o);
 return o;
}

function cube(w,h,d,x,y,z,color,em=0) {
 return mesh(
  new THREE.BoxGeometry(w,h,d),
  material(color,em),
  x,y,z
 );
}

function label(text,x,y,z,color) {
 const c = document.createElement('canvas');
 c.width = 512;
 c.height = 128;

 const ctx = c.getContext('2d');
 ctx.clearRect(0,0,512,128);
 ctx.font = 'bold 42px Arial';
 ctx.textAlign = 'center';
 ctx.fillStyle = color;
 ctx.shadowColor = color;
 ctx.shadowBlur = 18;
 ctx.fillText(text,256,78);

 const t = new THREE.CanvasTexture(c);

 const s = new THREE.Sprite(
  new THREE.SpriteMaterial({
   map:t,
   transparent:true,
   depthWrite:false
  })
 );

 s.position.set(x,y,z);
 s.scale.set(4.2,1,1);
 room.add(s);
}

function buildRoom() {
 scene.remove(room);

 room.traverse(o => {
  if(o.geometry) o.geometry.dispose();

  if(o.material) {
   if(Array.isArray(o.material)) {
    o.material.forEach(m => m.dispose());
   } else {
    o.material.dispose();
   }
  }
 });

 room = new THREE.Group();
 scene.add(room);

 targets = [];
 decor = [];
 collected = new Set();
 door = null;
 terminal = null;

 const accent = ACCENTS[levelIndex];

 const base = [
  0x101f37,0x171b3b,0x28182f,0x30241a,
  0x102c31,0x14233c,0x251c3c,0x321b28,
  0x1b3022,0x342b16
 ][levelIndex];

 scene.background.set(base);
 scene.fog.color.set(base);
 roomLight.color.setHex(accent);

 // Room shell

 cube(20,.5,30,0,-.3,0,0x111d31);
 cube(20,.5,30,0,6.5,0,0x0a1426);

 cube(.5,6.5,30,-10,3,0,0x142640);
 cube(.5,6.5,30,10,3,0,0x142640);

 cube(20,6.5,.5,0,3,15,0x142640);

 cube(7,6.5,.5,-6.5,3,-15,0x142640);
 cube(7,6.5,.5,6.5,3,-15,0x142640);

 // Floor inlays and ceiling lights

 for(let x=-8;x<=8;x+=2) {
  cube(.018,.018,27,x,.012,0,0x2d7895,0x2d7895);
  cube(.018,.018,27,x,6.22,0,0x245c82,0x245c82);
 }

 for(let z=-12;z<=12;z+=3) {
  cube(18,.018,.018,0,.014,z,0x285d7b);

  if(z%6===0) {
   cube(18,.045,.16,0,6.12,z,accent,accent);
  }
 }

 for(const side of [-1,1]) {
  for(let z=-11;z<=11;z+=5) {
   cube(.12,2.5,2.1,side*9.68,3,z,0x183b59,accent);
   cube(.035,1.9,1.55,side*9.58,3,z,accent,accent);
  }
 }

 // Central platform

 const dais = mesh(
  new THREE.CylinderGeometry(3.25,3.5,.22,64),
  material(0x102b46,accent,.28,.72),
  0,.05,1.2
 );

 const daisRing = mesh(
  new THREE.TorusGeometry(3.12,.055,10,80),
  material(accent,accent,.2,.65),
  0,.19,1.2
 );

 daisRing.rotation.x = Math.PI/2;
 decor.push(daisRing);

 for(let x=-8;x<=8;x+=4) {
  cube(.07,.07,29,x,.04,0,accent,accent);
  cube(.07,.07,29,x,6.17,0,accent,accent);
 }

 for(let z=-12;z<=12;z+=4) {
  cube(19,.05,.07,0,.05,z,accent,accent);
 }

 // Exit doorway

 cube(.32,4.8,.5,-1.8,2.4,-14.7,accent,accent);
 cube(.32,4.8,.5,1.8,2.4,-14.7,accent,accent);
 cube(3.9,.32,.5,0,4.8,-14.7,accent,accent);

 door = cube(
  3.35,4.35,.38,
  0,2.15,-14.65,
  0x173d5b,accent
 );

 door.material.transparent = true;
 door.material.opacity = .95;

 // Pillars

 for(const x of [-8.1,8.1]) {
  for(const z of [-10,-4,4,10]) {
   mesh(
    new THREE.CylinderGeometry(.32,.48,5.5,10),
    material(0x1c3853,accent),
    x,2.75,z
   );

   const ring = mesh(
    new THREE.TorusGeometry(.46,.045,8,24),
    material(accent,accent),
    x,1,z
   );

   ring.rotation.x = Math.PI/2;

   mesh(
    new THREE.CylinderGeometry(.55,.55,.16,10),
    material(accent,accent),
    x,5.6,z
   );
  }
 }

 for(const z of [-10,-3,4,11]) {
  const l = new THREE.PointLight(accent,22,12);
  l.position.set(0,5.6,z);
  room.add(l);

  cube(2,.08,.35,0,6.1,z,accent,accent);
 }

 // Central terminal

 cube(2.8,.45,1.9,0,.25,-3.3,0x142d47);
 cube(2.25,.12,1.5,0,.53,-3.3,accent,accent);

 terminal = cube(
  1.9,1.35,.22,
  0,1.35,-4.05,
  0x09253e,accent
 );

 terminal.userData.kind = 'terminal';

 label('DERIVATIVE SEAL',0,2.35,-4.08,'#a8f2ff');

 // Rotating centerpiece

 const geo = levelIndex%3===0
  ? new THREE.IcosahedronGeometry(1.1,1)
  : levelIndex%3===1
   ? new THREE.OctahedronGeometry(1.25)
   : new THREE.TorusKnotGeometry(.8,.22,90,12);

 const centerpiece = mesh(
  geo,
  material(accent,accent,.22,.5),
  0,3.8,5
 );

 decor.push(centerpiece);

 const orbitA = mesh(
  new THREE.TorusGeometry(1.75,.035,10,80),
  material(accent,accent,.18,.7),
  0,3.8,5
 );

 orbitA.rotation.set(.9,.25,.2);
 decor.push(orbitA);

 const orbitB = mesh(
  new THREE.TorusGeometry(2.05,.022,8,80),
  material(0xb7f6ff,0x4aaaff,.2,.65),
  0,3.8,5
 );

 orbitB.rotation.set(.2,.8,1.1);
 decor.push(orbitB);

 const coreLight = new THREE.PointLight(accent,7,13);
 coreLight.position.set(0,3.8,5);
 room.add(coreLight);

 // Collectible objects

 const spots = [
  [-7,1.15,7],
  [7,1.15,-1],
  [-5,1.15,-10],
  [5,1.15,8],
  [0,1.15,10],
  [7,1.15,-9]
 ];

 const chosen = [
  spots[(levelIndex*2)%6],
  spots[(levelIndex*2+2)%6],
  spots[(levelIndex*2+4)%6]
 ];

 const shapes = [
  new THREE.OctahedronGeometry(.46),
  new THREE.TorusKnotGeometry(.3,.11,64,9),
  new THREE.IcosahedronGeometry(.45,1)
 ];

 const names = [
  'AZURE CRYSTAL',
  'GOLDEN GEAR',
  'VIOLET SIGIL'
 ];

 const colors = [
  0x65eaff,
  0xffd36a,
  0xc28aff
 ];

 chosen.forEach((p,i) => {
  const r = mesh(
   shapes[i],
   material(colors[i],colors[i],.2,.55),
   p[0],p[1],p[2]
  );

  r.userData = {
   kind:'relic',
   index:i,
   name:names[i],
   baseY:p[1]
  };

  targets.push(r);

  const halo = mesh(
   new THREE.TorusGeometry(.65,.025,8,32),
   material(colors[i],colors[i]),
   p[0],.12,p[2]
  );

  halo.rotation.x = Math.PI/2;

  const glow = new THREE.PointLight(colors[i],3,4);
  glow.position.set(p[0],p[1],p[2]);
  room.add(glow);

  mesh(
   new THREE.CylinderGeometry(.42,.55,.18,24),
   material(0x183650,colors[i],.3,.65),
   p[0],.12,p[2]
  );

  const beam = mesh(
   new THREE.CylinderGeometry(.025,.16,1.35,16,1,true),
   new THREE.MeshBasicMaterial({
    color:colors[i],
    transparent:true,
    opacity:.12,
    side:THREE.DoubleSide,
    depthWrite:false
   }),
   p[0],.85,p[2]
  );

  decor.push(beam);

  const topRing = mesh(
   new THREE.TorusGeometry(.34,.025,8,32),
   material(colors[i],colors[i]),
   p[0],.34,p[2]
  );

  topRing.rotation.x = Math.PI/2;
  decor.push(topRing);
 });

 targets.push(terminal);

 // Floating particles

 const pos = [];

 for(let i=0;i<650;i++) {
  pos.push(
   (Math.random()-.5)*18,
   Math.random()*6,
   (Math.random()-.5)*27
  );
 }

 const pg = new THREE.BufferGeometry();

 pg.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(pos,3)
 );

 const dust = new THREE.Points(
  pg,
  new THREE.PointsMaterial({
   color:0xb8efff,
   size:.045,
   transparent:true,
   opacity:.72,
   blending:THREE.AdditiveBlending,
   depthWrite:false
  })
 );

 room.add(dust);
 decor.push(dust);

 camera.position.set(0,1.7,10);
 yaw = 0;
 pitch = 0;
 camera.rotation.set(0,0,0);

 if(completed.has(levelIndex)) {
  door.userData.opening = true;
 }

 updateHUD();

 promptEl.textContent =
 'Find the three glowing objects, then activate the derivative terminal.';
}

function normalize(s) {
 return s.toLowerCase()
  .replace(/\s/g,'')
  .replace(/[−–]/g,'-')
  .replace(/×/g,'*');
}

function openPuzzle() {
 if(collected.size<3) {
  toast(`You need all 3 objects first. Found ${collected.size}/3.`);
  return;
 }

 puzzleOpen = true;
 document.exitPointerLock?.();

 const d = LEVELS[levelIndex];

 $('puzzleKicker').textContent =
 `${d.topic.toUpperCase()} · DERIVATIVE SEAL`;

 $('puzzleTitle').textContent =
 `LEVEL ${levelIndex+1}: ${d.name}`;

 $('puzzleStory').textContent = d.story;
 $('problem').textContent = d.q;
 $('answerInput').value = '';
 $('feedback').textContent = '';
 $('hintText').textContent = '';

 puzzleScreen.classList.remove('hidden');
 $('answerInput').focus();
}

function closePuzzle() {
 puzzleOpen = false;
 puzzleScreen.classList.add('hidden');
}

function submitAnswer() {
 const value = normalize($('answerInput').value);

 if(!value) {
  $('feedback').textContent = 'Enter an answer first.';
  return;
 }

 const valid = LEVELS[levelIndex].answers.map(normalize);

 if(valid.includes(value)) {
  completed.add(levelIndex);

  door.userData.opening = true;

  $('feedback').textContent =
  'CORRECT! The seal is powered and the exit is open.';

  $('feedback').style.color = '#72ffb0';

  updateHUD();

  promptEl.textContent =
  'Exit unlocked! Walk through the glowing doorway.';

  showToast('Derivative solved — exit unlocked!');

 } else {
  $('feedback').textContent =
  'Not quite. Review the rule or use a hint.';

  $('feedback').style.color = '#ff9a9a';
 }
}

$('submitAnswer').onclick = submitAnswer;

$('answerInput').addEventListener('keydown',e => {
 if(e.key==='Enter') submitAnswer();
});

$('showHint').onclick = () => {
 $('hintText').textContent =
 'HINT: '+LEVELS[levelIndex].hint;
};

$('closePuzzle').onclick = closePuzzle;

// Object interaction

function interact() {
 if(!started||puzzleOpen) return;

 const origin = camera.position.clone();
 const dir = new THREE.Vector3();

 camera.getWorldDirection(dir);

 raycaster.set(origin,dir);
 raycaster.far = 4.2;

 const hits = raycaster.intersectObjects(targets,false);

 if(!hits.length) {
  toast('Look directly at a glowing object or terminal.');
  return;
 }

 const obj = hits[0].object;

 if(obj.userData.kind==='relic') {
  const id = `${levelIndex}-${obj.userData.index}`;

  if(collected.has(id)) return;

  collected.add(id);
  obj.visible = false;

  updateHUD();

  showToast(`${obj.userData.name} collected!`);

  if(collected.size===3) {
   promptEl.textContent =
   'All objects found! Look at the terminal and press E.';
  }

 } else if(obj.userData.kind==='terminal') {
  openPuzzle();
 }
}

// Keyboard controls

document.addEventListener('keydown',e => {
 keys[e.code] = true;

 if(e.code==='KeyE') interact();
});

document.addEventListener('keyup',e => {
 keys[e.code] = false;
});

// Mouse controls

document.addEventListener('mousemove',e => {
 if(
  document.pointerLockElement!==renderer.domElement||
  puzzleOpen
 ) return;

 yaw -= e.movementX*.002;
 pitch -= e.movementY*.002;

 pitch = Math.max(-1.35,Math.min(1.35,pitch));

 camera.rotation.order = 'YXZ';
 camera.rotation.set(pitch,yaw,0);
});

renderer.domElement.addEventListener('click',() => {
 if(started&&!puzzleOpen&&!mainMenu.classList.contains('hidden')) return;

 if(started&&!puzzleOpen) {
  renderer.domElement.requestPointerLock();
 }
});

// Player movement

function movePlayer(dt) {
 if(
  !started||
  puzzleOpen||
  !mainMenu.classList.contains('hidden')
 ) return;

 const forward = new THREE.Vector3(
  -Math.sin(yaw),0,-Math.cos(yaw)
 );

 const right = new THREE.Vector3(
  Math.cos(yaw),0,-Math.sin(yaw)
 );

 const v = new THREE.Vector3();

 if(keys.KeyW||keys.ArrowUp) v.add(forward);
 if(keys.KeyS||keys.ArrowDown) v.sub(forward);
 if(keys.KeyD||keys.ArrowRight) v.add(right);
 if(keys.KeyA||keys.ArrowLeft) v.sub(right);

 if(v.lengthSq()) {
  v.normalize().multiplyScalar(5*dt);
 }

 const nx = THREE.MathUtils.clamp(
  camera.position.x+v.x,-9.1,9.1
 );

 const nz = THREE.MathUtils.clamp(
  camera.position.z+v.z,-14.3,14.3
 );

 camera.position.x = nx;

 if(nz< -13.7&&!completed.has(levelIndex)) {
  camera.position.z = -13.65;
 } else {
  camera.position.z = nz;
 }

 camera.position.y = 1.7;
}

// Interaction prompt

function updatePrompt() {
 if(!started||puzzleOpen) return;

 const origin = camera.position.clone();
 const dir = new THREE.Vector3();

 camera.getWorldDirection(dir);

 raycaster.set(origin,dir);
 raycaster.far = 4.2;

 const hits = raycaster.intersectObjects(targets,false);

 if(hits.length) {
  const o = hits[0].object;

  promptEl.textContent =
   o.userData.kind==='relic'
    ? `Press E to collect ${o.userData.name}`
    : collected.size===3
     ? 'Press E to activate the derivative terminal'
     : 'Find all 3 glowing objects before using the terminal.';

 } else if(collected.size===3&&!completed.has(levelIndex)) {
  promptEl.textContent =
   'All objects collected. Find the terminal and press E.';

 } else if(completed.has(levelIndex)) {
  promptEl.textContent =
   'Exit unlocked — walk through the doorway.';

 } else {
  promptEl.textContent =
   `Explore the chamber. Objects found: ${collected.size}/3.`;
 }
}

// Level progression

function nextLevel() {
 if(levelIndex===9) {
  started = false;
  document.exitPointerLock?.();

  $('finalStats').textContent =
   '10 / 10 chambers completed · 30 objects recovered';

  endScreen.classList.remove('hidden');
  return;
 }

 levelIndex++;
 buildRoom();

 showToast(
  `Chamber ${levelIndex+1}: ${LEVELS[levelIndex].topic}`
 );
}

function startAt(index) {
 levelIndex = index;
 started = true;
 won = false;

 mainMenu.classList.add('hidden');
 infoScreen.classList.add('hidden');
 endScreen.classList.add('hidden');

 buildRoom();

 renderer.domElement.requestPointerLock();
}

// Information screens

function showInfo(title,html) {
 $('infoTitle').textContent = title;
 $('infoBody').innerHTML = html;
 infoScreen.classList.remove('hidden');
}

$('howBtn').onclick = () => {
 showInfo(
  'HOW TO PLAY',
  `<h3>CONTROLS</h3>
  <p><b>W A S D</b> move · <b>Mouse</b> look around ·
  <b>E</b> collect/use · <b>ESC</b> release mouse</p>
  <h3>YOUR OBJECTIVE</h3>
  <p>Each chamber contains three hidden objects:
  an Azure Crystal, a Golden Gear, and a Violet Sigil.
  Find all three, then look at the central terminal
  and press E. Solve the derivative question to unlock
  the exit. Walk through the doorway to continue.</p>
  <h3>IMPORTANT</h3>
  <p>Look directly at an object with the crosshair
  before pressing E. Hints are available at each
  derivative terminal.</p>`
 );
};

$('creditsBtn').onclick = () => {
 showInfo(
  'CREDITS',
  `<h3>DERIVATIVE DIMENSION</h3>
  <p>A browser-based educational 3D escape-room prototype.</p>
  <p>Topics: power, polynomial, trigonometric, exponential,
  logarithmic, product, quotient and chain rules.</p>
  <p>Built with HTML, CSS, JavaScript and Three.js.</p>`
 );
};

$('infoBack').onclick = () => {
 infoScreen.classList.add('hidden');
};

// Level selection

$('levelBtn').onclick = () => {
 let html = '<p>Choose a chamber you have unlocked.</p><div class="levelGrid">';

 for(let i=0;i<10;i++) {
  const can = i===0||completed.has(i)||completed.has(i-1);

  html += `<button ${can?'':'disabled'} data-level="${i}">
   ${can?'🔓':'🔒'} LEVEL ${i+1}<br>${LEVELS[i].name}
  </button>`;
 }

 html += '</div>';

 showInfo('LEVEL SELECT',html);

 $('infoBody').querySelectorAll('[data-level]').forEach(b => {
  b.addEventListener('click',() => {
   startAt(Number(b.dataset.level));
  });
 });
};

$('playBtn').onclick = () => {
 startAt(completed.size?Math.min(completed.size,9):0);
};

$('returnMenu').onclick = () => {
 endScreen.classList.add('hidden');
 mainMenu.classList.remove('hidden');
 started = false;
};

// Main animation loop

function animate() {
 requestAnimationFrame(animate);

 const dt = Math.min(clock.getDelta(),.04);
 const t = clock.elapsedTime;

 movePlayer(dt);

 decor.forEach(o => {
  if(
   o.geometry.type==='IcosahedronGeometry'||
   o.geometry.type==='OctahedronGeometry'||
   o.geometry.type==='TorusKnotGeometry'
  ) {
   o.rotation.y += dt*.45;
   o.rotation.x += dt*.2;
  }
 });

 targets.forEach(o => {
  if(o.userData.kind==='relic'&&o.visible) {
   o.rotation.y += dt*.8;

   o.position.y =
    o.userData.baseY+
    Math.sin(t*2+o.userData.index)*.13;
  }
 });

 if(door?.userData.opening) {
  door.position.y = THREE.MathUtils.lerp(
   door.position.y,5.2,.055
  );

  door.material.opacity =
   Math.max(.08,door.material.opacity-.012);
 }

 if(started&&completed.has(levelIndex)&&camera.position.z< -14.0) {
  nextLevel();
 }

 if(started) updatePrompt();

 renderer.render(scene,camera);
}

buildRoom();
animate();

// Responsive screen

window.addEventListener('resize',() => {
 camera.aspect = innerWidth/innerHeight;
 camera.updateProjectionMatrix();

 renderer.setSize(innerWidth,innerHeight);
});
