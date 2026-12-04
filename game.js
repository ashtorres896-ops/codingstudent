
import * as THREE from 'three';

const $ = id => document.getElementById(id);

const LEVELS = [
 {name:"The Forgotten Dungeon",diff:"EASY",topic:"Power Rule",chapter:"01 · THE PRISONER'S KEY",narrative:"The engine's first spark is trapped behind the dungeon bars. A rusted key lies somewhere in the cell, but the ward will only release it when the old derivative seal is restored.",story:"The first seal responds to the basic power rule.",q:"f(x) = x⁴",hint:"Bring the exponent down, then subtract 1 from the exponent.",answers:["4x^3","4*x^3"]},
 {name:"The Lost Library",diff:"EASY",topic:"Polynomial Rules",chapter:"02 · THE LIBRARY THAT FORGOT",narrative:"The keeper has scattered three books from the engine's instruction manual. Return them to the proper order; the library's shelves remember the sequence even when its keeper does not.",story:"Differentiate each term separately. Constants disappear.",q:"f(x) = 5x³ − 2x + 7",hint:"Differentiate 5x³ and −2x separately. The derivative of 7 is zero.",answers:["15x^2-2","15*x^2-2"]},
 {name:"The Alchemist's Laboratory",diff:"MEDIUM",topic:"Trigonometric Derivatives",chapter:"03 · THE ALCHEMIST'S LAST BREW",narrative:"A cooling cauldron holds the next engine shard. The alchemist left three reagents on the bench; combine every ingredient to rekindle the flame, then face the sine-and-cosine seal.",story:"The symbols on this door are governed by sine and cosine.",q:"f(x) = 3 sin(x) + 2 cos(x)",hint:"(sin x)' = cos x and (cos x)' = −sin x.",answers:["3cos(x)-2sin(x)","3cosx-2sinx","3*cos(x)-2*sin(x)"]},
 {name:"The Clockwork Chamber",diff:"MEDIUM",topic:"Exponential & Logarithmic",chapter:"04 · THE CLOCK THAT LOST AN HOUR",narrative:"A giant clock is frozen one hour before midnight. Its three gears must each be turned the right number of quarter-turns, or the chamber resets. Find the rhythm that brings time back.",story:"Use the derivative rules for eˣ and ln(x).",q:"f(x) = eˣ + 4 ln(x)",hint:"(eˣ)' = eˣ and (ln x)' = 1/x.",answers:["e^x+4/x","e^x+4x^-1","e^x+4*x^-1"]},
 {name:"The Overgrown Garden",diff:"MEDIUM",topic:"Product Rule",chapter:"05 · THE GARDEN BENEATH THE STONE",narrative:"The engine shard is tangled in sleeping roots. Wake each root and the garden will carry its light back to the central mechanism; no root should be left in the dark.",story:"Two functions change together. Apply the product rule.",q:"f(x) = (x² + 3)(2x − 1)",hint:"Use f'g + fg', or expand first.",answers:["6x^2-2x+6","6*x^2-2*x+6"]},
 {name:"The Sunken Passage",diff:"HARD",topic:"Quotient Rule",chapter:"06 · THE FLOODED CAUSEWAY",narrative:"Water is rising through the passage. Cross the pressure plates from the far end toward the exit to open the sluice before the current sweeps the relic away.",story:"A divided function guards the sixth chamber.",q:"f(x) = (x² + 1) / x",hint:"Simplify first: x + 1/x. Then differentiate each term.",answers:["1-1/x^2","1-x^-2"]},
 {name:"The Celestial Observatory",diff:"HARD",topic:"Chain Rule",chapter:"07 · THE BROKEN CONSTELLATION",narrative:"The observatory's star map has gone dark. Trace the constellation from its brightest point across the western sky to the eastern star, and the next shard will answer.",story:"A function is nested inside another function.",q:"f(x) = (3x² + 1)⁴",hint:"Differentiate the outside power, then multiply by the derivative of the inside.",answers:["24x(3x^2+1)^3","24*x*(3*x^2+1)^3","24*x*(3x^2+1)^3"]},
 {name:"The Engine Chamber",diff:"HARD",topic:"Trigonometric Chain Rule",chapter:"08 · THE ENGINE'S THREE VALVES",narrative:"You have reached the engine itself, but its power is routed through three stubborn valves. Turn each valve to its marked quarter-turn position to redirect the current into the core.",story:"A trigonometric function hides a polynomial inside it.",q:"f(x) = sin(2x²)",hint:"The derivative of sin(u) is cos(u)·u'. Here u = 2x².",answers:["4xcos(2x^2)","4*x*cos(2*x^2)","4*x*cos(2x^2)"]},
 {name:"The Memory Vault",diff:"EXPERT",topic:"Product + Exponential",chapter:"09 · THE MAKER'S MEMORY",narrative:"The maker's final memory is fragmented across three glyphs. Watch their light carefully, then repeat the exact pattern to learn why the engine was sealed away.",story:"Combine two changing functions to power the final gate.",q:"f(x) = x²eˣ",hint:"Use the product rule: (x²)'eˣ + x²(eˣ)'.",answers:["e^x(x^2+2x)","e^x*(x^2+2*x)","e^x*(2x+x^2)"]},
 {name:"The Final Gate",diff:"EXPERT",topic:"Logarithmic Chain Rule",chapter:"10 · THE HEART OF THE ENGINE",narrative:"The engine is awake, but its final seal still holds the valley's light. Balance the three ancient seals, solve the last derivative, and send the engine's power back through the dimension.",story:"The final seal requires the logarithmic chain rule.",q:"f(x) = ln(x² + 4x)",hint:"For ln(u), the derivative is u'/u. Differentiate the inside first.",answers:["(2x+4)/(x^2+4x)","(2*x+4)/(x^2+4*x)","(2x+4)/(x*(x+4))"]}
];

const CACHE_CODES = [
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = x^2; f'(2) = ?\n2) g(x) = 3x; g'(2) = ?\n3) h(x) = x^3; h'(1) = ?",code:"433",hint:"Use the power rule. For a linear function, its derivative is its coefficient."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = 2x^2 + 1; f'(1) = ?\n2) g(x) = 5x + 7; g'(1) = ?\n3) h(x) = x^3 - 2x; h'(1) = ?",code:"451",hint:"Differentiate each term separately; constants disappear."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = sin(x); f'(0) = ?\n2) g(x) = 2cos(x); g'(0) = ?\n3) h(x) = 3sin(2x); h'(0) = ?",code:"106",hint:"Use (sin x)' = cos x and (cos x)' = -sin x. Remember the inner derivative for sin(2x)."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = e^(2x); f'(0) = ?\n2) g(x) = 3ln(x); g'(1) = ?\n3) h(x) = 4x^2; h'(1) = ?",code:"238",hint:"Use the chain rule for e^(2x), (ln x)' = 1/x, and the power rule."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = (x + 1)(x + 2); f'(1) = ?\n2) g(x) = (x + 1)^2; g'(1) = ?\n3) h(x) = x(x + 3); h'(1) = ?",code:"545",hint:"Apply the product rule: (uv)' = u'v + uv'."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order. Simplify first where helpful:\n1) f(x) = x^2/x; f'(2) = ?\n2) g(x) = 2x/x; g'(2) = ?\n3) h(x) = 3x^2/(3x); h'(2) = ?",code:"101",hint:"Each quotient can be simplified for x != 0 before differentiating."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = (2x + 1)^2; f'(0) = ?\n2) g(x) = (3x + 1)^3; g'(0) = ?\n3) h(x) = sin(2x); h'(0) = ?",code:"492",hint:"Use the chain rule: differentiate the outside, then multiply by the derivative of the inside."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = sin(2x); f'(0) = ?\n2) g(x) = cos(3x); g'(0) = ?\n3) h(x) = sin(x^2); h'(0) = ?",code:"200",hint:"Use the chain rule, and remember sin(0) = 0 and cos(0) = 1."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = x*e^x; f'(0) = ?\n2) g(x) = 3x*e^x; g'(0) = ?\n3) h(x) = 2x^2*e^x; h'(0) = ?",code:"130",hint:"Use the product rule. At x = 0, e^x = 1."},
 {question:"Differentiate each function, evaluate at the given x, and enter the three answers in order:\n1) f(x) = ln(x^2 + 1); f'(1) = ?\n2) g(x) = ln(x + 1); g'(0) = ?\n3) h(x) = ln(e^x); h'(0) = ?",code:"111",hint:"For ln(u), use u'/u. You can also simplify ln(e^x) = x."}
];

const CACHE_SPOTS = [
 [6.5,-.5],[-7.6,-.2],[-7.3,-2.5],[-7.2,-7.5],[7.4,5],
 [-6.7,-2.2], [7.2,-6],[7.2,7],[5.8,-6],[0,-12.5]
];

const RELIC_SPOTS = [
 [[-7.2,.9,6.8],[4.2,1.1,7.2]],
 [[-8.05,1.1,1.2],[6.8,1.4,8]],
 [[-5.5,.75,7.2],[7,1.3,-4.5]],
 [[-7.2,4.2,1],[7.3,.8,-9]],
 [[-7.2,.8,-6],[7,1.8,2]],
 [[-5,.45,9],[7,.8,-8]],
 [[-7,1.2,7],[7,1.2,8]],
 [[-7.3,4.1,-7],[7,.8,-1]],
 [[-7.2,1.1,-1],[5,1.2,8]],
 [[-4.6,1.1,-12],[4.7,1.3,7]]
];

const ACCENTS = [
 0xc49a5a,0x8d9a72,0x729397,0xb27a4d,0x72885f,
 0x658b96,0x897ca3,0xb56d43,0x968264,0xd3ad62
];

const ROOM_STYLES = [
 {background:0x171b21,fog:.022,stone:0x8992a0,floor:0x776b5b,light:0x89a6c4,flame:0x8fc7ed},
 {background:0x1c1510,fog:.013,stone:0x97836a,floor:0x987044,light:0xffc078,flame:0xe49e58},
 {background:0x12201f,fog:.018,stone:0x8da69d,floor:0x658078,light:0x83d7ca,flame:0x68d8c8},
 {background:0x23170e,fog:.014,stone:0xa58a69,floor:0x80613e,light:0xffac58,flame:0xffa64f},
 {background:0x152014,fog:.021,stone:0x90a085,floor:0x6f8053,light:0xb1d87d,flame:0xa4cc66},
 {background:0x102026,fog:.025,stone:0x799aa0,floor:0x557c83,light:0x72bad6,flame:0x74d0e8},
 {background:0x18152b,fog:.015,stone:0x9490ae,floor:0x6c678d,light:0xa79bfa,flame:0x9796ff},
 {background:0x24130f,fog:.02,stone:0x9c8170,floor:0x76504b,light:0xef7250,flame:0xff754f},
 {background:0x191521,fog:.018,stone:0xaaa19c,floor:0x756f7e,light:0x9eb7d5,flame:0x8ea7d7},
 {background:0x21190f,fog:.012,stone:0xaaa18a,floor:0x987c50,light:0xffd36f,flame:0xffce65}
];

const ROOM_MECHANICS = [
 {type:'prison',name:'Prison lock',instruction:'The prison cell only opens when its three-digit derivative password is accepted.'},
 {type:'sequence',name:'Library book order',names:['VOLUME I','VOLUME II','VOLUME III'],sequence:[1,0,2],instruction:'Activate the books in order: VOLUME II → VOLUME I → VOLUME III.'},
 {type:'mixture',name:'Alchemy mixture',names:['BLUE VIAL','GREEN VIAL','AMBER VIAL'],instruction:'Add all three reagents to the cauldron. Any order works.'},
 {type:'gears',name:'Clockwork alignment',names:['LEFT GEAR','CENTER GEAR','RIGHT GEAR'],turns:[2,1,3],instruction:'Turn the LEFT gear twice, CENTER once, and RIGHT three times.'},
 {type:'roots',name:'Garden root network',names:['LEFT ROOT','CENTER ROOT','RIGHT ROOT'],instruction:'Wake all three roots. Each one will glow when it is alive.'},
 {type:'pressure',name:'Sunken pressure plates',names:['WEST PLATE','CENTER PLATE','EAST PLATE'],sequence:[2,1,0],instruction:'Step on the plates in order: EAST → CENTER → WEST.'},
 {type:'constellation',name:'Observatory constellation',names:['WEST STAR','ZENITH STAR','EAST STAR'],sequence:[1,0,2],instruction:'Trace the constellation by connecting ZENITH → WEST → EAST.'},
 {type:'valves',name:'Engine valve routing',names:['LEFT VALVE','CENTER VALVE','RIGHT VALVE'],turns:[1,3,2],instruction:'Turn LEFT once, CENTER three times, and RIGHT twice to route the power.'},
 {type:'memory',name:'Memory glyph sequence',names:['MOON GLYPH','SUN GLYPH','STAR GLYPH'],sequence:[2,0,1],instruction:'Activate a glyph to reveal the pattern, then repeat it: STAR → MOON → SUN.'},
 {type:'sequence',name:'Final triune seals',names:['FIRST SEAL','SECOND SEAL','THIRD SEAL'],sequence:[0,2,1],instruction:'Balance the final gate by activating the FIRST, THIRD, then SECOND seal.'}
];

const MUSIC_THEMES = [
 {root:55,scale:[0,3,7,10],tempo:1700},
 {root:65.41,scale:[0,2,5,7,9],tempo:1500},
 {root:73.42,scale:[0,3,5,8,10],tempo:1350},
 {root:61.74,scale:[0,2,4,7,9],tempo:1050},
 {root:82.41,scale:[0,2,5,7,10],tempo:1800},
 {root:49,scale:[0,3,5,7,10],tempo:1900},
 {root:87.31,scale:[0,2,5,7,11],tempo:1250},
 {root:46.25,scale:[0,1,5,7,8],tempo:850},
 {root:58.27,scale:[0,3,5,8,10],tempo:1600},
 {root:77.78,scale:[0,2,4,7,11],tempo:1150}
];

const STORY_PAGES = [
 {chapter:"PROLOGUE · THE FRACTURE",title:"THE ENGINE FELL SILENT",text:"Beneath the castle, an ancient engine once kept the valley in balance. Its maker, a master of calculus, sealed its power inside ten chambers. When the engine cracked, the gates locked—and the valley began to change."},
 {chapter:"YOUR MISSION · THE TEN CHAMBERS",title:"FOLLOW THE DERIVATIVE",text:"You are the maker's last apprentice. Search each chamber for two relics, guided by their glowing beacons, then master its unique challenge: order books, gather ingredients, turn gears, awaken roots, cross pressure plates, trace a constellation, route valves, repeat a glyph pattern, or balance the final seals. Differentiate and evaluate the three keypad functions; their ordered results form a three-digit password. In the prison, that code physically lifts the bars."},
 {chapter:"THE WAY OUT · HOW TO PLAY",title:"RESTORE THE SEALS",text:"Complete the room mechanism, solve its derivative password, and collect the cache relic. Then find the terminal, solve the chamber's final derivative, and cross the opened gate. Do this in all ten chambers to restart the engine. Desktop: WASD or arrows to move, mouse to look, E to interact. Phone/tablet: joystick, drag to look, USE to interact. Hints are available."}
];

const mainMenu = $('mainMenu');
const storyScreen = $('storyScreen');
const levelStoryScreen = $('levelStoryScreen');
const infoScreen = $('infoScreen');
const puzzleScreen = $('puzzleScreen');
const codeScreen = $('codeScreen');
const endScreen = $('endScreen');
const audioToggle = $('audioToggle');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100e0b);
scene.fog = new THREE.FogExp2(0x17130f,.014);
const isCoarsePointer = matchMedia('(pointer: coarse)').matches;
const touchControlsAvailable =
 matchMedia('(pointer: coarse), (hover: none)').matches;
const interactionHint = touchControlsAvailable ? 'tap USE' : 'press E';

const camera = new THREE.PerspectiveCamera(
 75,innerWidth/innerHeight,.1,120
);
camera.position.set(0,1.7,10);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,isCoarsePointer?1.5:2));
renderer.shadowMap.enabled = !isCoarsePointer;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
$('game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb6c4d2,0x26190f,1.15));

const sun = new THREE.DirectionalLight(0xc7d4df,1.15);
sun.position.set(5,10,7);
sun.castShadow = !isCoarsePointer;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.near = .5;
sun.shadow.camera.far = 40;
sun.shadow.bias = -.00015;
scene.add(sun);

const roomLight = new THREE.PointLight(0xffc078,24,40);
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
let cacheLidPivot = null;
let cacheGlow = null;
let secretRelic = null;
let relicBeacons = [];
let targets = [];
let decor = [];
let mechanicTargets = [];
let mechanicLinks = [];
let mechanicStep = 0;
let gearTurns = [0,0,0];
let pressureContact = null;
let memoryShown = false;
let mechanicTimers = [];
let mechanicSolved = false;
let prisonOpen = false;
let prisonGates = [];
let yaw = 0;
let pitch = 0;
let puzzleOpen = false;
let codeOpen = false;
let cacheUnlocked = false;
let started = false;
let levelStoryOpen = false;
let won = false;

const clock = new THREE.Clock();
const keys = {};
const mobileMove = new THREE.Vector2();
let storyPage = 0;
let audioContext = null;
let musicBus = null;
let effectsBus = null;
let audioDrones = [];
let musicTimer = null;
let musicStep = 0;
let audioEnabled = true;
let footstepTimer = 0;
let activeLookPointer = null;
let lastLookX = 0;
let lastLookY = 0;

const roomBounds = {x:9.35,z:14.2};
const prisonCells = [
 {minX:-8,maxX:-5,minZ:-4,maxZ:3},
 {minX:5,maxX:8,minZ:-4,maxZ:3}
];
let torchLights = [];

function makeStoneTexture() {
 const canvas = document.createElement('canvas');
 canvas.width = canvas.height = 512;
 const ctx = canvas.getContext('2d');
 ctx.fillStyle = '#28241f';
 ctx.fillRect(0,0,512,512);

 const shades = ['#514b42','#5c554a','#625b50','#49443d','#70685b'];
 const blockW = 128;
 const blockH = 64;

 for(let row=0;row<8;row++) {
  const offset = row%2 ? blockW/2 : 0;
  for(let col=-1;col<5;col++) {
   const x = col*blockW+offset;
   const y = row*blockH;
   ctx.fillStyle = shades[Math.floor(Math.random()*shades.length)];
   ctx.fillRect(x+2,y+2,blockW-4,blockH-4);
   ctx.fillStyle = 'rgba(255,235,195,.08)';
   ctx.fillRect(x+4,y+4,blockW-8,3);
   ctx.fillStyle = 'rgba(8,7,6,.22)';
   ctx.fillRect(x+4,y+blockH-6,blockW-8,3);
  }
 }

 for(let i=0;i<1800;i++) {
  const shade = Math.random()>.5 ? 255 : 0;
  ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random()*.07})`;
  ctx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*3);
 }

 const texture = new THREE.CanvasTexture(canvas);
 texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
 texture.repeat.set(3,2);
 texture.colorSpace = THREE.SRGBColorSpace;
 texture.anisotropy = 4;
 return texture;
}

function makeFloorTexture() {
 const canvas = document.createElement('canvas');
 canvas.width = canvas.height = 512;
 const ctx = canvas.getContext('2d');
 ctx.fillStyle = '#28241f';
 ctx.fillRect(0,0,512,512);

 const shades = ['#514a40','#5a5247','#62594d','#49443c'];
 for(let row=0;row<4;row++) {
  for(let col=0;col<4;col++) {
   const x = col*128;
   const y = row*128;
   ctx.fillStyle = shades[Math.floor(Math.random()*shades.length)];
   ctx.fillRect(x+4,y+4,120,120);
   ctx.strokeStyle = 'rgba(180,151,108,.18)';
   ctx.lineWidth = 2;
   ctx.strokeRect(x+7,y+7,114,114);
   ctx.strokeStyle = 'rgba(12,10,8,.35)';
   ctx.lineWidth = 3;
   ctx.beginPath();
   ctx.moveTo(x+Math.random()*80+15,y+20);
   ctx.lineTo(x+Math.random()*100+10,y+Math.random()*80+30);
   ctx.lineTo(x+Math.random()*90+20,y+112);
   ctx.stroke();
  }
 }

 const texture = new THREE.CanvasTexture(canvas);
 texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
 texture.repeat.set(2,3);
 texture.colorSpace = THREE.SRGBColorSpace;
 texture.anisotropy = 4;
 return texture;
}

function makeWoodTexture() {
 const canvas = document.createElement('canvas');
 canvas.width = 256;
 canvas.height = 512;
 const ctx = canvas.getContext('2d');
 const shades = ['#49301d','#593b23','#68472a','#50351f'];

 for(let plank=0;plank<4;plank++) {
  const x = plank*64;
  ctx.fillStyle = shades[plank];
  ctx.fillRect(x,0,62,512);
  ctx.strokeStyle = 'rgba(18,11,7,.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x+2,1,60,510);
  for(let line=0;line<9;line++) {
   const grainX = x+6+Math.random()*50;
   ctx.strokeStyle = `rgba(20,12,7,${.08+Math.random()*.16})`;
   ctx.lineWidth = 1+Math.random()*2;
   ctx.beginPath();
   ctx.moveTo(grainX,0);
   ctx.bezierCurveTo(grainX-8,150,grainX+8,330,grainX,512);
   ctx.stroke();
  }
 }

 const texture = new THREE.CanvasTexture(canvas);
 texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
 texture.colorSpace = THREE.SRGBColorSpace;
 texture.anisotropy = 4;
 return texture;
}

const stoneTexture = makeStoneTexture();
const floorTexture = makeFloorTexture();
const woodTexture = makeWoodTexture();
const stoneBumpTexture = stoneTexture.clone();
const floorBumpTexture = floorTexture.clone();
stoneBumpTexture.colorSpace = THREE.NoColorSpace;
floorBumpTexture.colorSpace = THREE.NoColorSpace;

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

function updateAudioToggle() {
 audioToggle.textContent = audioEnabled ? 'SOUND: ON' : 'SOUND: OFF';
 audioToggle.setAttribute('aria-pressed',String(audioEnabled));
}

function ensureAudio() {
 if(!audioEnabled) return;

 const AudioContextConstructor =
  window.AudioContext||window.webkitAudioContext;

 if(!AudioContextConstructor) {
  audioEnabled = false;
  audioToggle.disabled = true;
  audioToggle.textContent = 'AUDIO UNAVAILABLE';
  audioToggle.setAttribute('aria-pressed','false');
  showToast('This browser does not support game audio.');
  return;
 }

 if(!audioContext) {
  audioContext = new AudioContextConstructor();
  musicBus = audioContext.createGain();
  effectsBus = audioContext.createGain();
  musicBus.gain.value = .38;
  effectsBus.gain.value = .55;
  musicBus.connect(audioContext.destination);
  effectsBus.connect(audioContext.destination);

  for(const [ratio,volume] of [[.75,.075],[1.5,.025]]) {
   const oscillator = audioContext.createOscillator();
   const gain = audioContext.createGain();
   oscillator.type = 'sine';
   gain.gain.value = volume;
   oscillator.connect(gain);
   gain.connect(musicBus);
   oscillator.start();
   audioDrones.push({oscillator,gain,ratio});
  }
 }

 if(audioContext.state==='suspended') {
  audioContext.resume().catch(error => {
   console.error('Unable to resume the game audio context.',error);
   showToast('Audio could not start. Tap SOUND to try again.');
  });
 }

 const now = audioContext.currentTime;
 musicBus.gain.setTargetAtTime(.38,now,.08);
 effectsBus.gain.setTargetAtTime(.55,now,.08);
 setRoomMusic(levelIndex);
 updateAudioToggle();
}

function setRoomMusic(index) {
 if(!audioContext||!audioDrones.length) return;

 const theme = MUSIC_THEMES[index];
 const now = audioContext.currentTime;
 audioDrones.forEach(voice => {
  voice.oscillator.frequency.setTargetAtTime(
   theme.root*voice.ratio,now,.8
  );
 });

 if(musicTimer) clearInterval(musicTimer);
 musicStep = 0;
 playMusicNote();
 musicTimer = setInterval(playMusicNote,theme.tempo);
}

function playMusicNote() {
 if(!audioEnabled||!audioContext||!musicBus) return;

 const theme = MUSIC_THEMES[levelIndex];
 const pattern = [0,2,1,3,2,1];
 const semitone = theme.scale[pattern[musicStep%pattern.length]%theme.scale.length];
 const octave = musicStep%6===5 ? 12 : 0;
 const start = audioContext.currentTime;
 const oscillator = audioContext.createOscillator();
 const envelope = audioContext.createGain();
 const filter = audioContext.createBiquadFilter();

 oscillator.type = 'sine';
 oscillator.frequency.setValueAtTime(
  theme.root*2**((12+semitone+octave)/12),start
 );
 filter.type = 'lowpass';
 filter.frequency.setValueAtTime(1100,start);
 envelope.gain.setValueAtTime(.0001,start);
 envelope.gain.exponentialRampToValueAtTime(.055,start+.12);
 envelope.gain.exponentialRampToValueAtTime(.0001,start+1.4);
 oscillator.connect(filter);
 filter.connect(envelope);
 envelope.connect(musicBus);
 oscillator.start(start);
 oscillator.stop(start+1.45);
 musicStep++;
}

function playTone(frequency,start,duration,volume,waveform='sine') {
 if(!audioEnabled||!audioContext||!effectsBus) return;

 const oscillator = audioContext.createOscillator();
 const envelope = audioContext.createGain();
 oscillator.type = waveform;
 oscillator.frequency.setValueAtTime(frequency,start);
 envelope.gain.setValueAtTime(.0001,start);
 envelope.gain.exponentialRampToValueAtTime(volume,start+.018);
 envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
 oscillator.connect(envelope);
 envelope.connect(effectsBus);
 oscillator.start(start);
 oscillator.stop(start+duration+.03);
}

function playEffect(name) {
 if(!audioEnabled||!audioContext||!effectsBus) return;

 const patterns = {
  collect:{notes:[740,988],gap:.075,duration:.11,volume:.085,waveform:'sine'},
  unlock:{notes:[392,494,659,784],gap:.105,duration:.22,volume:.1,waveform:'triangle'},
  seal:{notes:[330,440,554,784],gap:.13,duration:.3,volume:.11,waveform:'sine'},
  denied:{notes:[185,155],gap:.12,duration:.16,volume:.07,waveform:'triangle'},
  step:{notes:[82],gap:0,duration:.075,volume:.035,waveform:'triangle'},
  transition:{notes:[523,659,784],gap:.12,duration:.22,volume:.08,waveform:'sine'},
  ui:{notes:[440],gap:0,duration:.06,volume:.045,waveform:'sine'},
  victory:{notes:[392,523,659,784,1047],gap:.12,duration:.28,volume:.12,waveform:'triangle'},
  door:{notes:[196,247,294],gap:.09,duration:.18,volume:.075,waveform:'triangle'}
 };
 const pattern = patterns[name];
 if(!pattern) return;

 const start = audioContext.currentTime;
 pattern.notes.forEach((frequency,index) => {
  playTone(
   frequency,
   start+index*pattern.gap,
   pattern.duration,
   pattern.volume,
   pattern.waveform
  );
 });
}

audioToggle.onclick = () => {
 audioEnabled = !audioEnabled;
 if(audioEnabled) {
  ensureAudio();
 } else {
  if(musicBus) musicBus.gain.setTargetAtTime(0,audioContext.currentTime,.08);
  if(effectsBus) effectsBus.gain.setTargetAtTime(0,audioContext.currentTime,.08);
  updateAudioToggle();
 }
};

updateAudioToggle();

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
   : collected.size===2
   ? cacheUnlocked ? 'FIND THE CACHE RELIC'
    : mechanicSolved ? 'SOLVE DERIVATIVE CODE' : 'ROOM MECHANIC'
   : 'SEARCH THE CHAMBER';

 $('progress').style.width = `${completed.size*10}%`;

 $('inventoryText').textContent =
 n ? `${n}/3 objects collected` : 'Nothing collected';
}

function material(
 color,
 emissive=0,
 roughness=.72,
 metalness=.12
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

function texturedBox(w,h,d,x,y,z,sideMaterial,topMaterial=sideMaterial) {
 return mesh(
  new THREE.BoxGeometry(w,h,d),
  [
   sideMaterial,sideMaterial,topMaterial,sideMaterial,
   sideMaterial,sideMaterial
  ],
  x,y,z
 );
}

function label(text,x,y,z,color) {
 const c = document.createElement('canvas');
 c.width = 512;
 c.height = 128;

 const ctx = c.getContext('2d');
 ctx.clearRect(0,0,512,128);
 ctx.font = 'bold 36px Cinzel, Georgia, serif';
 ctx.textAlign = 'center';
 ctx.fillStyle = color;
 ctx.shadowColor = color;
 ctx.shadowBlur = 10;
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
 return s;
}

function buildRoom() {
 mechanicTimers.forEach(clearTimeout);
 mechanicTimers = [];
 scene.remove(room);

 const disposedMaterials = new Set();
 room.traverse(o => {
  if(o.geometry) o.geometry.dispose();

  if(o.material) {
   const materials = Array.isArray(o.material) ? o.material : [o.material];
   materials.forEach(m => {
    if(disposedMaterials.has(m)) return;
    disposedMaterials.add(m);
    m.dispose();
   });
  }
  if(o.isSprite) o.material.map?.dispose();
 });

 room = new THREE.Group();
 scene.add(room);

 targets = [];
 decor = [];
 mechanicTargets = [];
 mechanicLinks = [];
 relicBeacons = [];
 mechanicStep = 0;
 gearTurns = [0,0,0];
 pressureContact = null;
 memoryShown = false;
 prisonOpen = levelIndex!==0||completed.has(levelIndex);
 prisonGates = [];
 mechanicSolved = ROOM_MECHANICS[levelIndex].type==='prison';
 collected = new Set();
 door = null;
 terminal = null;
 cacheLidPivot = null;
 cacheGlow = null;
 secretRelic = null;
 codeOpen = false;
 cacheUnlocked = false;

 const accent = ACCENTS[levelIndex];
 const style = ROOM_STYLES[levelIndex];

 scene.background.set(style.background);
 scene.fog.color.set(style.background);
 scene.fog.density = style.fog;
 roomLight.color.setHex(style.light);

 const stoneMat = new THREE.MeshStandardMaterial({
  map:stoneTexture,
  roughness:.96,
  bumpMap:isCoarsePointer ? null : stoneBumpTexture,
  bumpScale:.12,
  color:style.stone
 });
 const floorMat = new THREE.MeshStandardMaterial({
  map:floorTexture,
  roughness:.92,
  bumpMap:isCoarsePointer ? null : floorBumpTexture,
  bumpScale:.08,
  color:style.floor
 });
 const darkStoneMat = new THREE.MeshStandardMaterial({
  map:stoneMat.map,
  roughness:.98,
  bumpMap:stoneMat.bumpMap,
  bumpScale:.16,
  color:0x746a5d
 });
 const woodMat = new THREE.MeshStandardMaterial({
  map:woodTexture,
  roughness:.82,
  color:0xd0a76e
 });
 const doorMat = new THREE.MeshStandardMaterial({
  map:woodTexture,
  roughness:.86,
  color:0xb9915f
 });
 const ironMat = new THREE.MeshStandardMaterial({
  color:0x554b3b,
  metalness:.72,
  roughness:.46
 });
 const brassMat = new THREE.MeshStandardMaterial({
  color:0x9c7744,
  metalness:.68,
  roughness:.38
 });
 const flameMat = new THREE.MeshStandardMaterial({
  color:style.flame,
  emissive:style.flame,
  emissiveIntensity:1.2,
  roughness:.45
 });

 // Room shell

 texturedBox(20,.5,30,0,-.25,0,stoneMat,floorMat);
 texturedBox(20,.5,30,0,6.5,0,darkStoneMat);

 texturedBox(.5,6.5,30,-10,3,0,stoneMat);
 texturedBox(.5,6.5,30,10,3,0,stoneMat);

 texturedBox(20,6.5,.5,0,3,15,stoneMat);

 texturedBox(7,6.5,.5,-6.5,3,-15,stoneMat);
 texturedBox(7,6.5,.5,6.5,3,-15,stoneMat);

 // Worn floor joints and ceiling stonework

 for(let x=-8;x<=8;x+=4) {
  cube(.025,.025,27,x,.012,0,0x5b4b37);
 }

 for(let z=-12;z<=12;z+=6) {
  cube(18,.025,.025,0,.014,z,0x5b4b37);
  cube(18,.12,.18,0,6.12,z,0x393126);
 }

 // Central platform

 const dais = mesh(
  new THREE.CylinderGeometry(3.25,3.5,.22,64),
  darkStoneMat,
  0,.05,1.2
 );

 const daisRing = mesh(
  new THREE.TorusGeometry(3.12,.035,10,80),
  brassMat,
  0,.19,1.2
 );

 daisRing.rotation.x = Math.PI/2;
 decor.push(daisRing);

 // Exit doorway

 texturedBox(.38,4.7,.65,-1.9,2.35,-14.45,darkStoneMat);
 texturedBox(.38,4.7,.65,1.9,2.35,-14.45,darkStoneMat);
 texturedBox(4.4,.42,.7,0,4.85,-14.45,darkStoneMat);

 const doorwayArch = mesh(
  new THREE.TorusGeometry(2.15,.22,10,36,Math.PI),
  brassMat,
  0,2.7,-14.28
 );

 door = mesh(
  new THREE.BoxGeometry(3.35,4.35,.38),
  doorMat,
  0,2.15,-14.65
 );

 door.material.transparent = true;
 door.material.opacity = 1;

 const addDoorDetail = (geometry,mat,x,y,z,rotationX=0) => {
  const detail = new THREE.Mesh(geometry,mat);
  detail.position.set(x,y,z);
  detail.rotation.x = rotationX;
  detail.castShadow = true;
  door.add(detail);
  return detail;
 };

 for(const y of [.8,3.35]) {
  addDoorDetail(
   new THREE.BoxGeometry(3.25,.13,.09),ironMat,0,y,.23
  );
  for(let x=-1.38;x<=1.4;x+=.46) {
   addDoorDetail(
    new THREE.SphereGeometry(.055,8,8),brassMat,x,y,.3
   );
  }
 }

 addDoorDetail(
  new THREE.CylinderGeometry(.42,.42,.11,32),
  ironMat,0,2.15,.25,Math.PI/2
 );
 addDoorDetail(
  new THREE.TorusGeometry(.34,.055,8,32),
  brassMat,0,2.15,.33
 );
 const keyhole = new THREE.Mesh(
  new THREE.CapsuleGeometry(.07,.2,4,8),
  new THREE.MeshStandardMaterial({color:0x160f09,roughness:.8})
 );
 keyhole.position.set(0,2.12,.34);
 door.add(keyhole);

 // Pillars

 for(const x of [-8.1,8.1]) {
  for(const z of [-10,-4,4,10]) {
   mesh(
    new THREE.CylinderGeometry(.36,.5,5.5,10),
    stoneMat,
    x,2.75,z
   );

   mesh(
    new THREE.CylinderGeometry(.58,.58,.2,10),
    darkStoneMat,
    x,.1,z
   );
   mesh(
    new THREE.CylinderGeometry(.58,.58,.22,10),
    darkStoneMat,
    x,5.55,z
   );
  }
 }

 torchLights = [];
 [-10,-3,4,11].forEach((z,index) => {
  for(const side of [-1,1]) {
   const x = side*9.64;
   texturedBox(.16,.62,.48,x,2.35,z,ironMat);
   texturedBox(.42,.1,.1,side*9.43,2.55,z,ironMat);
   mesh(
    new THREE.CylinderGeometry(.055,.085,.38,8),
    ironMat,
    side*9.39,2.78,z
   );
   mesh(
    new THREE.ConeGeometry(.14,.42,7),
    flameMat,
    side*9.39,3.13,z
   );

   if(side===(index%2 ? 1 : -1)) {
    const light = new THREE.PointLight(style.flame,14,13);
    light.position.set(side*9.25,3.1,z);
    light.userData.baseIntensity = 14;
    light.userData.phase = index*1.7;
    room.add(light);
    torchLights.push(light);
   }
  }
 });

 relicBeacons.forEach((beacon,index) => {
  if(!beacon?.visible) return;
  const ring = beacon.children[1];
  if(ring) {
   const pulse = 1+Math.sin(t*2.7+index)*.13;
   ring.scale.setScalar(pulse);
  }
 });

 const wallBannerMat = new THREE.MeshStandardMaterial({
  color:accent,
  roughness:.88,
  side:THREE.DoubleSide
 });
 for(const side of [-1,1]) {
  const banner = mesh(
   new THREE.PlaneGeometry(1.15,2.4),
   wallBannerMat,
   side*9.36,4.25,0
  );
  banner.rotation.y = side<0 ? Math.PI/2 : -Math.PI/2;
 }

 const addWallGear = (side,y,z,radius) => {
  const ring = mesh(
   new THREE.TorusGeometry(radius,.09,8,12),
   brassMat,
   side*9.22,y,z
  );
  ring.rotation.y = side*Math.PI/2;
  ring.userData.spin = true;
  decor.push(ring);

  const hub = mesh(
   new THREE.CylinderGeometry(.16,.16,.18,12),
   ironMat,
   side*9.16,y,z
  );
  hub.rotation.z = Math.PI/2;
 };

 if(levelIndex===0) {
  const barMat = new THREE.MeshStandardMaterial({
   color:0x4d565d,
   metalness:.76,
   roughness:.5
  });
  for(const side of [-1,1]) {
   const centerX = side*6.5;
   for(const z of [-4,3]) {
    if(z===3) {
     const gate = new THREE.Group();
     gate.position.set(centerX,prisonOpen?4.2:0,z);
     for(let i=-2;i<=2;i++) {
      const bar = new THREE.Mesh(
       new THREE.BoxGeometry(.09,3.7,.09),
       barMat
      );
      bar.position.set(i*.58,1.85,0);
      gate.add(bar);
     }
     for(const y of [3.65,.1]) {
      const rail = new THREE.Mesh(
       new THREE.BoxGeometry(3.1,.12,.12),
       barMat
      );
      rail.position.set(0,y,0);
      gate.add(rail);
     }
     const lock = new THREE.Mesh(
      new THREE.TorusGeometry(.24,.055,8,18),
      barMat
     );
     lock.position.set(0,3.85,.08);
     gate.add(lock);
     room.add(gate);
     prisonGates.push(gate);
    } else {
     for(let i=-2;i<=2;i++) {
      cube(.09,3.7,.09,centerX+i*.58,1.85,z,0x4d565d);
     }
     cube(3.1,.12,.12,centerX,3.65,z,0x4d565d);
     cube(3.1,.12,.12,centerX,.1,z,0x4d565d);
    }
   }
   for(const xOffset of [-1.5,1.5]) {
    cube(.12,3.7,7,centerX+xOffset,1.85,-.5,0x4d565d);
   }
  }
 }

 if(levelIndex===1) {
  const bookColors = [0x623d2b,0x35473d,0x7a5a32,0x544158];
  for(const side of [-1,1]) {
   const x = side*8.92;
   for(const y of [.7,1.45,2.2]) {
    texturedBox(.5,.12,2.2,x,y,0,woodMat);
   }
   for(const z of [-1.04,1.04]) {
    texturedBox(.5,2.35,.12,x,1.55,z,woodMat);
   }
   for(let shelf=0;shelf<3;shelf++) {
    for(let book=0;book<7;book++) {
     const height = .36+((book+shelf)%3)*.07;
     cube(
      .18,height,.16,
      side*8.62,.82+shelf*.75+height/2,
      -.82+book*.27,
      bookColors[(book+shelf)%bookColors.length]
     );
    }
   }
  }
 }

 if(levelIndex===2) {
  const glassMat = new THREE.MeshStandardMaterial({
   color:0x91a99a,
   metalness:.12,
   roughness:.2,
   transparent:true,
   opacity:.58
  });
  for(const side of [-1,1]) {
   const x = side*7.2;
   cube(1.5,.16,2.2,x,.9,-2,0x4c3824);
   for(let bottle=0;bottle<3;bottle++) {
    const z = -2.7+bottle*.7;
    mesh(
     new THREE.CylinderGeometry(.2,.25,.48,10),
     glassMat,
     x,1.22,z
    );
    mesh(
     new THREE.SphereGeometry(.18,10,8),
     material([0x9b5935,0x87904e,0x496b75][bottle],0,.35,.1),
     x,1.12,z
    );
    cube(.12,.22,.12,x,1.57,z,0x604326);
   }
  }
 }

 if(levelIndex===3||levelIndex===7) {
  for(const side of [-1,1]) {
   for(const [y,z,radius] of [[4.4,-7,.9],[3.1,1,.65],[4.8,8,.75]]) {
    addWallGear(side,y,z,radius);
   }
  }
 }

 if(levelIndex===4) {
  const leafMat = new THREE.MeshStandardMaterial({
   color:0x3e5a36,
   roughness:.9
  });
  for(const side of [-1,1]) {
   for(const z of [-7,-1,5]) {
    const points = [];
    for(let step=0;step<=8;step++) {
     const y = .2+step*.53;
     points.push(new THREE.Vector3(
      side*(9.48+Math.sin(step*1.1+z)*.12),
      y,
      z+Math.cos(step*.8+z)*.42
     ));
    }
    const vine = mesh(
     new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),32,.035,6,false
     ),
     leafMat,
     0,0,0
    );
    for(let leaf=1;leaf<8;leaf+=2) {
     const point = points[leaf];
     mesh(
      new THREE.SphereGeometry(.12,7,5),
      leafMat,
      point.x-side*.08,point.y,point.z+.12
     );
    }
   }
  }
 }

 if(levelIndex===5) {
  const poolMat = new THREE.MeshStandardMaterial({
   color:0x385c60,
   metalness:.25,
   roughness:.2,
   transparent:true,
   opacity:.68,
   depthWrite:false
  });
  for(const [x,z] of [[-5,-2],[5,5],[-5,9]]) {
   const pool = mesh(
    new THREE.CircleGeometry(1.8,32),
    poolMat,
    x,.025,z
   );
   pool.rotation.x = -Math.PI/2;
   mesh(
    new THREE.TorusGeometry(1.82,.045,6,32),
    darkStoneMat,
    x,.04,z
   ).rotation.x = Math.PI/2;
  }
 }

 if(levelIndex===6) {
  const starMetal = new THREE.MeshStandardMaterial({
   color:0x65727c,
   metalness:.65,
   roughness:.42
  });
  for(const [rotationX,rotationY,rotationZ] of [
   [.2,.4,.15],[1.1,.2,.6],[.6,1.15,.1]
  ]) {
   const ring = mesh(
    new THREE.TorusGeometry(1.35,.035,8,48),
    starMetal,
    0,5.45,0
   );
   ring.rotation.set(rotationX,rotationY,rotationZ);
  }
  mesh(
   new THREE.IcosahedronGeometry(.28,1),
   brassMat,
   0,5.45,0
  );
 }

 if(levelIndex===7) {
  const pipeMat = new THREE.MeshStandardMaterial({
   color:0x76513d,
   metalness:.72,
   roughness:.4
  });
  for(const side of [-1,1]) {
   const pipe = mesh(
    new THREE.CylinderGeometry(.22,.22,20,12),
    pipeMat,
    side*7.35,5.35,0
   );
   pipe.rotation.x = Math.PI/2;
   for(const z of [-8,0,8]) {
    mesh(
     new THREE.TorusGeometry(.34,.055,8,16),
     brassMat,
     side*7.35,5.35,z
    ).rotation.x = Math.PI/2;
   }
  }
  for(const x of [-3.6,3.6]) {
   texturedBox(.62,3.2,.62,x,1.6,-7.8,ironMat);
   mesh(
    new THREE.CylinderGeometry(.45,.45,.18,12),
    brassMat,
    x,3.3,-7.8
   );
  }
 }

 if(levelIndex===8) {
  for(const side of [-1,1]) {
   for(const z of [-6,6]) {
    texturedBox(2.2,.68,1.25,side*7.65,.34,z,darkStoneMat);
    texturedBox(2.35,.22,1.38,side*7.65,.78,z,darkStoneMat);
    mesh(
     new THREE.TorusGeometry(.24,.035,8,24),
     brassMat,
     side*7.65,.91,z
    );
   }
  }
 }

 if(levelIndex===9) {
  const glassColors = [0x9b493c,0x4e7295];
  for(const [i,x] of [-5.4,5.4].entries()) {
   const pane = new THREE.MeshStandardMaterial({
    color:glassColors[i],
    emissive:glassColors[i],
    emissiveIntensity:.24,
    roughness:.3,
    transparent:true,
    opacity:.72,
    side:THREE.DoubleSide
   });
   mesh(
    new THREE.PlaneGeometry(2.4,3.7),
    pane,
    x,3.35,-14.05
   );
   cube(.1,4,.1,x-1.23,3.35,-13.98,0x8b703d);
   cube(.1,4,.1,x+1.23,3.35,-13.98,0x8b703d);
  }
  for(const radius of [1.4,2.1,2.8]) {
   const sealRing = mesh(
    new THREE.TorusGeometry(radius,.045,8,64),
    brassMat,
    0,.08,-9.6
   );
   sealRing.rotation.x = Math.PI/2;
  }
 }

 // Central terminal

 texturedBox(2.8,.45,1.9,0,.25,-3.3,darkStoneMat);
 cube(2.25,.12,1.5,0,.53,-3.3,0x705632);

 terminal = mesh(
  new THREE.BoxGeometry(1.9,1.35,.22),
  ironMat,
  0,1.35,-4.05
 );
 cube(
  1.9,1.35,.22,
  0,1.35,-3.91,
  0x554331
 );

 terminal.userData.kind = 'terminal';

 mesh(
  new THREE.BoxGeometry(2.02,1.47,.07),
  brassMat,
  0,1.35,-3.84
 );
 label('DERIVATIVE SEAL',0,2.35,-3.82,'#e1c28a');

 // Brass chamber mechanism

 const centerpiece = mesh(
  new THREE.CylinderGeometry(1.1,1.1,.2,12),
  brassMat,
  0,3.8,5
 );
 centerpiece.rotation.x = Math.PI/2;
 centerpiece.userData.spin = true;
 decor.push(centerpiece);

 const gearRing = mesh(
  new THREE.TorusGeometry(.76,.11,8,12),
  ironMat,
  0,3.8,5.14
 );
 gearRing.userData.spin = true;
 decor.push(gearRing);

 const gearHub = mesh(
  new THREE.CylinderGeometry(.24,.24,.25,12),
  brassMat,
  0,3.8,5.27
 );
 gearHub.rotation.x = Math.PI/2;

 const coreLight = new THREE.PointLight(style.light,2.5,9);
 coreLight.position.set(0,3.8,5);
 room.add(coreLight);

 const addMechanicTarget = (target,index,name,kind='mechanic') => {
  target.userData = {...target.userData,kind,index,name};
  mechanicTargets.push(target);
  targets.push(target);
  return target;
 };

 if(levelIndex===1) {
  const colors = [0x6d392b,0x405646,0x8c6b36];
  for(let i=0;i<3;i++) {
   const book = mesh(
    new THREE.BoxGeometry(.48,.72,.24),
    material(colors[i],0,.84),
    -7.5,1.05,-2+i*2
   );
   addMechanicTarget(book,i,ROOM_MECHANICS[levelIndex].names[i]);
  }
 }

 if(levelIndex===2) {
  const colors = [0x397d9c,0x5c9b54,0xc58b3d];
  for(let i=0;i<3;i++) {
   const vial = mesh(
    new THREE.CylinderGeometry(.2,.24,.62,12),
    new THREE.MeshStandardMaterial({
     color:colors[i],
     emissive:colors[i],
     emissiveIntensity:.24,
     transparent:true,
     opacity:.88,
     roughness:.3
    }),
    -7.2,1.05,-2.5+i*1.5
   );
   addMechanicTarget(vial,i,ROOM_MECHANICS[levelIndex].names[i]);
   mesh(
    new THREE.SphereGeometry(.12,10,8),
    material(0xd7bd88),
    -7.2,1.39,-2.5+i*1.5
   );
  }
 }

 if(levelIndex===3) {
  for(let i=0;i<3;i++) {
   const assembly = new THREE.Group();
   assembly.position.set(-4.2+i*4.2,1.55,3.1);
   const ring = new THREE.Mesh(
    new THREE.TorusGeometry(.48,.1,8,16),
    brassMat
   );
   assembly.add(ring);
   const hub = new THREE.Mesh(
    new THREE.SphereGeometry(.16,12,10),
    ironMat
   );
   assembly.add(hub);
   const pointer = new THREE.Mesh(
    new THREE.BoxGeometry(.08,.38,.06),
    new THREE.MeshStandardMaterial({color:0xb54435})
   );
   pointer.position.y=.2;
   assembly.add(pointer);
   room.add(assembly);
   ring.userData.assembly = assembly;
   addMechanicTarget(ring,i,ROOM_MECHANICS[levelIndex].names[i]);
  }
 }

 if(levelIndex===4) {
  const colors = [0x527b43,0x82a34e,0x527b43];
  for(let i=0;i<3;i++) {
   const root = mesh(
    new THREE.IcosahedronGeometry(.34,1),
    material(colors[i],0,.56),
    -3.5+i*3.5,1.05,2.4
   );
   addMechanicTarget(root,i,ROOM_MECHANICS[levelIndex].names[i]);
   const base = mesh(
    new THREE.TorusGeometry(.44,.07,6,12),
    brassMat,
    -3.5+i*3.5,.15,2.4
   );
   base.rotation.x=Math.PI/2;
  }
 }

 if(levelIndex===5) {
  for(let i=0;i<3;i++) {
   const plate = mesh(
    new THREE.BoxGeometry(1.05,.14,1.05),
    new THREE.MeshStandardMaterial({
     color:0x738a8a,
     metalness:.62,
     roughness:.42,
     emissive:0x123535,
     emissiveIntensity:.28
    }),
    -4+i*4,.08,3.2
   );
   addMechanicTarget(plate,i,ROOM_MECHANICS[levelIndex].names[i],'pressure');
  }
 }

 if(levelIndex===6) {
  const colors = [0x91c9ef,0xf1d987,0xa78df4];
  for(let i=0;i<3;i++) {
   const star = mesh(
    new THREE.OctahedronGeometry(.36,0),
    material(colors[i],colors[i],.35,.2),
    -4+i*4,3.8,2.7
   );
   addMechanicTarget(star,i,ROOM_MECHANICS[levelIndex].names[i]);
  }
 }

 if(levelIndex===7) {
  for(let i=0;i<3;i++) {
   const x = -4+i*4;
   const valve = mesh(
    new THREE.TorusGeometry(.38,.09,8,12),
    material(0x9b7541,0,.4,.64),
    x,1.45,2.8
   );
   const handle = mesh(
    new THREE.BoxGeometry(.1,.76,.14),
    material(0x51483a,0,.55,.72),
    x,1.45,2.8
   );
   handle.userData.valveIndex = i;
   addMechanicTarget(valve,i,ROOM_MECHANICS[levelIndex].names[i]);
   valve.userData.handle = handle;
  }
 }

 if(levelIndex===8) {
  const colors = [0x8798d2,0xd08b4c,0xc3b76d];
  for(let i=0;i<3;i++) {
   const glyph = mesh(
    new THREE.DodecahedronGeometry(.36,0),
    material(colors[i],colors[i],.48,.24),
    -4+i*4,1.55,2.8
   );
   addMechanicTarget(glyph,i,ROOM_MECHANICS[levelIndex].names[i]);
  }
 }

 if(levelIndex===9) {
  const colors = [0x63c7d6,0xc88bdb,0xf0c66c];
  for(let i=0;i<3;i++) {
   const seal = mesh(
    new THREE.TorusKnotGeometry(.34,.09,48,8,2,3),
    material(colors[i],colors[i],.35,.32),
    -4+i*4,1.7,2.8
   );
   addMechanicTarget(seal,i,ROOM_MECHANICS[levelIndex].names[i]);
  }
 }

 // The derivative keypad unlocks a chest containing the third relic.
 const tabletX = 7.7;
 const tabletZ = 8;
 texturedBox(.85,.18,.72,tabletX,.09,tabletZ,darkStoneMat);
 mesh(
  new THREE.BoxGeometry(.8,1.25,.16),
  ironMat,
  tabletX,1.08,tabletZ
 );
 const tablet = mesh(
  new THREE.BoxGeometry(.68,1.08,.12),
  new THREE.MeshStandardMaterial({
   color:0x34434a,
   emissive:0x142229,
   emissiveIntensity:.3,
   roughness:.74
  }),
  tabletX,1.12,tabletZ+.1
 );
 tablet.userData.kind = 'keypad';
 targets.push(tablet);
 label('DERIVATIVE KEYPAD',tabletX,2.1,tabletZ+.12,'#b3c2bd');
 for(let rune=0;rune<3;rune++) {
  mesh(
   new THREE.TorusGeometry(.09,.018,6,12),
   brassMat,
   tabletX,1.45-rune*.29,tabletZ+.18
  );
 }

 const [cacheX,cacheZ] = CACHE_SPOTS[levelIndex];
 const chest = new THREE.Group();
 chest.position.set(cacheX,0,cacheZ);
 room.add(chest);
 const chestWood = new THREE.MeshStandardMaterial({
  map:woodTexture,
  color:0x875b32,
  roughness:.78
 });
 const chestIron = new THREE.MeshStandardMaterial({
  color:0x51483a,
  metalness:.7,
  roughness:.48
 });
 const chestGold = new THREE.MeshStandardMaterial({
  color:0xa27b43,
  metalness:.72,
  roughness:.4
 });
 const chestBody = new THREE.Mesh(
  new THREE.BoxGeometry(1.05,.62,.78),
  chestWood
 );
 chestBody.position.y = .32;
 chest.add(chestBody);
 for(const x of [-.38,.38]) {
  const band = new THREE.Mesh(
   new THREE.BoxGeometry(.1,.68,.81),
   chestIron
  );
  band.position.set(x,.33,0);
  chest.add(band);
 }
 cacheLidPivot = new THREE.Group();
 cacheLidPivot.position.set(0,.61,-.35);
 chest.add(cacheLidPivot);
 const lid = new THREE.Mesh(
  new THREE.BoxGeometry(1.05,.22,.82),
  chestWood
 );
 lid.position.set(0,.11,.4);
 cacheLidPivot.add(lid);
 const lidBand = new THREE.Mesh(
  new THREE.BoxGeometry(.1,.25,.83),
  chestIron
 );
 lidBand.position.set(0,.11,.4);
 cacheLidPivot.add(lidBand);
 const lock = new THREE.Mesh(
  new THREE.BoxGeometry(.2,.25,.08),
  chestGold
 );
 lock.position.set(0,.27,.41);
 chest.add(lock);
 cacheGlow = new THREE.PointLight(0xffcb76,0,3.8);
 cacheGlow.position.set(cacheX,1.05,cacheZ);
 room.add(cacheGlow);

 // Bright beacons make the relics easy to spot throughout each chamber.
 const chosen = RELIC_SPOTS[levelIndex];
 const addRelicBeacon = (x,z,index) => {
  const beacon = new THREE.Group();
  beacon.position.set(x,0,z);
  room.add(beacon);
  const glow = new THREE.Mesh(
   new THREE.CylinderGeometry(.13,.3,4,10,1,true),
   new THREE.MeshBasicMaterial({
    color:accent,
    transparent:true,
    opacity:.2,
    side:THREE.DoubleSide,
    depthWrite:false
   })
  );
  glow.position.y=2.15;
  beacon.add(glow);
  const ring = new THREE.Mesh(
   new THREE.TorusGeometry(.38,.045,8,24),
   new THREE.MeshBasicMaterial({color:accent})
  );
  ring.rotation.x=Math.PI/2;
  ring.position.y=4.25;
  beacon.add(ring);
  const light = new THREE.PointLight(accent,1.8,5);
  light.position.y=3.1;
  beacon.add(light);
  const marker = label(`RELIC ${index+1}`,0,4.65,0,'#ffe09b');
  beacon.add(marker);
  relicBeacons[index]=beacon;
  return beacon;
 };

 const keyShape = new THREE.Shape();
 keyShape.moveTo(-.02,.12);
 keyShape.lineTo(.82,.12);
 keyShape.lineTo(.82,.3);
 keyShape.lineTo(1,.3);
 keyShape.lineTo(1,.02);
 keyShape.lineTo(.72,.02);
 keyShape.lineTo(.72,-.12);
 keyShape.lineTo(-.02,-.12);
 keyShape.absarc(-.34,0,.34,-.36,.36,true);
 const keyHole = new THREE.Path();
 keyHole.absarc(-.34,0,.16,0,Math.PI*2,true);
 keyShape.holes.push(keyHole);
 const keyGeometry = new THREE.ExtrudeGeometry(keyShape,{
  depth:.12,
  bevelEnabled:true,
  bevelSegments:1,
  steps:1,
  bevelSize:.02,
  bevelThickness:.01
 });
 keyGeometry.scale(.8,.8,1);
 keyGeometry.translate(-.13,0,-.06);

 const gearShape = new THREE.Shape();
 const gearTeeth = 8;
 for(let i=0;i<gearTeeth*4;i++) {
  const angle = i*Math.PI*2/(gearTeeth*4);
  const radius = i%4===1||i%4===2 ? .46 : .34;
  const x = Math.cos(angle)*radius;
  const y = Math.sin(angle)*radius;
  if(i===0) gearShape.moveTo(x,y);
  else gearShape.lineTo(x,y);
 }
 gearShape.closePath();
 const gearHole = new THREE.Path();
 gearHole.absarc(0,0,.14,0,Math.PI*2,true);
 gearShape.holes.push(gearHole);
 const gearGeometry = new THREE.ExtrudeGeometry(gearShape,{depth:.12,bevelEnabled:true,bevelSize:.02,bevelThickness:.01,bevelSegments:1});
 gearGeometry.translate(0,0,-.06);

 const sigilShape = new THREE.Shape();
 for(let i=0;i<10;i++) {
  const angle = -Math.PI/2+i*Math.PI/5;
  const radius = i%2 ? .2 : .46;
  const x = Math.cos(angle)*radius;
  const y = Math.sin(angle)*radius;
  if(i===0) sigilShape.moveTo(x,y);
  else sigilShape.lineTo(x,y);
 }
 sigilShape.closePath();
 const sigilGeometry = new THREE.ExtrudeGeometry(sigilShape,{
  depth:.12,
  bevelEnabled:true,
  bevelSize:.025,
  bevelThickness:.015,
  bevelSegments:1
 });
 sigilGeometry.translate(0,0,-.06);

 const shapes = [keyGeometry,gearGeometry,sigilGeometry];

 const names = [
  'IRON KEY',
  'GOLDEN GEAR',
  'ROYAL SIGIL'
 ];

 const colors = [
  0xa5aaa0,
  0xd1a65f,
  0x9a7890
 ];

 chosen.forEach((p,i) => {
  addRelicBeacon(p[0],p[2],i);
  const r = mesh(
   shapes[i],
   material(colors[i],0,.82,.22),
   p[0],p[1],p[2]
  );
  r.scale.setScalar(.72);

  r.userData = {
   kind:'relic',
   index:i,
   name:names[i],
   baseY:p[1]
  };

  targets.push(r);

 });

 secretRelic = mesh(
  shapes[2],
  material(colors[2],0,.56,.52),
  cacheX,1.04,cacheZ
 );
 secretRelic.userData = {
  kind:'relic',
  index:2,
  name:names[2],
  baseY:1.04
 };
 secretRelic.visible = false;
 addRelicBeacon(cacheX,cacheZ,2);
 relicBeacons[2].visible = false;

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
   color:0xd3c09d,
   size:.035,
   transparent:true,
   opacity:.5,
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
 setRoomMusic(levelIndex);

 promptEl.textContent =
 'Follow the glowing relic beacons, complete this chamber’s unique challenge, and restore its derivative seal.';
}

function normalize(s) {
 return s.toLowerCase()
  .replace(/\s/g,'')
  .replace(/[−–]/g,'-')
  .replace(/×/g,'*');
}

function openCodePuzzle() {
 if(collected.size<2) {
  toast(`Find two relics before entering the code. Found ${collected.size}/2.`);
  return;
 }

 if(!mechanicSolved) {
  toast(ROOM_MECHANICS[levelIndex].instruction);
  return;
 }

 if(cacheUnlocked) {
  toast('The derivative code is accepted. Its hidden chest is open.');
  return;
 }

 codeOpen = true;
 document.exitPointerLock?.();
 $('codeQuestion').textContent = CACHE_CODES[levelIndex].question;
 $('codeInput').value = '';
 $('codeFeedback').textContent = '';
 $('codeHint').textContent = '';
 codeScreen.classList.remove('hidden');
 $('mobileControls').classList.add('hidden');
 $('codeInput').focus();
}

function closeCodePuzzle() {
 codeOpen = false;
 codeScreen.classList.add('hidden');
 if(started) $('mobileControls').classList.remove('hidden');
}

function submitCacheCode() {
 if(cacheUnlocked) return;

 const value = normalize($('codeInput').value);

 if(!value) {
  $('codeFeedback').textContent = 'Enter the three-digit code first.';
  $('codeFeedback').style.color = '#ff9a9a';
  return;
 }

 if(value===CACHE_CODES[levelIndex].code) {
  cacheUnlocked = true;
  cacheLidPivot.userData.opening = true;
  cacheGlow.intensity = 2.4;
  secretRelic.visible = true;
  relicBeacons[2].visible = true;
  targets.push(secretRelic);
  if(levelIndex===0) {
   prisonOpen = true;
   prisonGates.forEach(gate => {
    gate.userData.opening = true;
   });
  }
  playEffect('unlock');
  $('codeFeedback').textContent =
   levelIndex===0
    ? 'Correct! The prison bars lift and the hidden cache unlocks.'
    : 'Correct! The derivative password unlocks the hidden cache.';
  $('codeFeedback').style.color = '#72ffb0';
  updateHUD();
  promptEl.textContent =
   'The chest is open. Follow the third relic beacon to the cache.';
  showToast(levelIndex===0
   ? 'Derivative code accepted — prison bars lifted!'
   : 'Derivative code accepted — cache unlocked!');
 } else {
  playEffect('denied');
  $('codeFeedback').textContent =
   'Wrong code. Differentiate and evaluate each line, then try again.';
  $('codeFeedback').style.color = '#ff9a9a';
 }
}

$('submitCode').onclick = submitCacheCode;
$('codeInput').addEventListener('keydown',e => {
 if(e.key==='Enter') submitCacheCode();
});
$('showCodeHint').onclick = () => {
 playEffect('ui');
 $('codeHint').textContent = 'HINT: '+CACHE_CODES[levelIndex].hint;
};
$('closeCode').onclick = () => {
 playEffect('ui');
 closeCodePuzzle();
};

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
 $('mobileControls').classList.add('hidden');
 $('answerInput').focus();
}

function closePuzzle() {
 puzzleOpen = false;
 puzzleScreen.classList.add('hidden');
 if(started) $('mobileControls').classList.remove('hidden');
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
  playEffect('seal');
  playEffect('door');

  $('feedback').textContent =
  'CORRECT! The seal is powered and the exit is open.';

  $('feedback').style.color = '#72ffb0';

  updateHUD();

  promptEl.textContent =
  'Exit unlocked! Walk through the glowing doorway.';

  showToast('Derivative solved — exit unlocked!');

 } else {
  playEffect('denied');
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
 playEffect('ui');
 $('hintText').textContent =
 'HINT: '+LEVELS[levelIndex].hint;
};

$('closePuzzle').onclick = () => {
 playEffect('ui');
 closePuzzle();
};

// Object interaction

function finishRoomMechanic() {
 mechanicSolved = true;
 playEffect('unlock');
 updateHUD();
 showToast('Chamber mechanism solved. The derivative keypad is ready.');
}

function showMemoryPattern() {
 const mechanic = ROOM_MECHANICS[levelIndex];
 memoryShown = true;
 showToast('Watch the glyphs illuminate, then repeat their pattern.');

 mechanic.sequence.forEach((index,step) => {
  const timer = setTimeout(() => {
   const target = mechanicTargets[index];
   if(!target) return;
   const original = target.material.emissive.getHex();
   target.material.emissive.setHex(0xffffff);
   target.material.emissiveIntensity = 1.8;
   playEffect('collect');
   const restoreTimer = setTimeout(() => {
    target.material.emissive.setHex(original);
    target.material.emissiveIntensity = .8;
   },350);
   mechanicTimers.push(restoreTimer);
  },step*600);
  mechanicTimers.push(timer);
 });
}

function resetRoomMechanic() {
 mechanicStep = 0;
 gearTurns = [0,0,0];
 mechanicLinks.forEach(link => {
  room.remove(link);
  link.geometry.dispose();
  link.material.dispose();
 });
 mechanicLinks = [];
 for(const target of mechanicTargets) {
  target.visible = true;
  delete target.userData.aligned;
  delete target.userData.used;
  if(['roots','valves'].includes(ROOM_MECHANICS[levelIndex].type)) {
   target.material.emissive.setHex(0x000000);
   target.material.emissiveIntensity=.8;
  }
  if(target.userData.assembly) {
   target.userData.assembly.rotation.z = 0;
  }
  if(target.userData.handle) {
   target.rotation.z = 0;
   target.userData.handle.rotation.z = 0;
  }
  if(target.userData.kind==='pressure') {
   target.material.emissiveIntensity=.28;
  }
 }
}

function activateMechanicTarget(index) {
 if(mechanicSolved) return;
 if(collected.size<2) {
  toast(`Find two relics before attempting the ${ROOM_MECHANICS[levelIndex].name}.`);
  return;
 }

 const mechanic = ROOM_MECHANICS[levelIndex];
 const target = mechanicTargets[index];
 if(!target) return;

 if(mechanic.type==='memory'&&!memoryShown) {
  showMemoryPattern();
  return;
 }

 if(mechanic.type==='gears') {
  if(target.userData.aligned) {
   toast(`${target.userData.name} is already aligned.`);
   return;
  }
  gearTurns[index]++;
  target.userData.assembly.rotation.z += Math.PI/2;
  playEffect('collect');
  if(gearTurns[index]===mechanic.turns[index]) {
   target.userData.aligned = true;
   if(mechanicTargets.every(item=>item.userData.aligned)) finishRoomMechanic();
   else showToast(`${target.userData.name} aligned.`);
  } else if(gearTurns[index]>mechanic.turns[index]) {
   showToast(`${target.userData.name} has turned too far. Resetting the gears.`);
   resetRoomMechanic();
   playEffect('denied');
  } else {
   showToast(`${target.userData.name}: ${gearTurns[index]} turn${gearTurns[index]===1?'':'s'} complete.`);
  }
  return;
 }

 if(mechanic.type==='mixture') {
  if(target.userData.used) return;
  target.userData.used = true;
  target.material.color.setHex(0x71c78b);
  target.material.emissive.setHex(0x2e7441);
  target.material.emissiveIntensity = .8;
  mechanicStep++;
  playEffect('collect');
  if(mechanicStep===mechanicTargets.length) finishRoomMechanic();
  else showToast(`${target.userData.name} added to the cauldron (${mechanicStep}/3).`);
  return;
 }

 if(mechanic.type==='roots') {
  if(target.userData.aligned) return;
  target.userData.aligned = true;
  target.material.emissive.setHex(0x68ff99);
  target.material.emissiveIntensity = 1.4;
  playEffect('collect');
  if(mechanicTargets.every(item=>item.userData.aligned)) finishRoomMechanic();
  else showToast(`${target.userData.name} awakens. ${mechanicTargets.filter(item=>item.userData.aligned).length}/3 roots alive.`);
  return;
 }

 if(mechanic.type==='valves') {
  if(target.userData.aligned) {
   toast(`${target.userData.name} is already in position.`);
   return;
  }
  gearTurns[index]++;
  target.rotation.z += Math.PI/2;
  target.userData.handle.rotation.z += Math.PI/2;
  if(gearTurns[index]===mechanic.turns[index]) {
   target.userData.aligned = true;
   target.material.emissive.setHex(0x68ff99);
   target.material.emissiveIntensity = 1.4;
   playEffect('collect');
   if(mechanicTargets.every(item=>item.userData.aligned)) finishRoomMechanic();
   else showToast(`${target.userData.name} is routed.`);
  } else if(gearTurns[index]>mechanic.turns[index]) {
   showToast(`${target.userData.name} is over-turned. All valves reset.`);
   resetRoomMechanic();
   playEffect('denied');
  } else {
   playEffect('collect');
   showToast(`${target.userData.name}: ${gearTurns[index]} turn${gearTurns[index]===1?'':'s'} complete.`);
  }
  return;
 }

 if(mechanic.type==='constellation') {
  const expected = mechanic.sequence[mechanicStep];
  if(index!==expected) {
   resetRoomMechanic();
   playEffect('denied');
   showToast(`The star path broke. Trace the constellation again: ${mechanic.instruction}`);
   return;
  }
  if(mechanicStep>0) {
   const previous = mechanicTargets[mechanic.sequence[mechanicStep-1]];
   const geometry = new THREE.BufferGeometry().setFromPoints([
    previous.position.clone(),
    target.position.clone()
   ]);
   const link = new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({color:ACCENTS[levelIndex]})
   );
   room.add(link);
   mechanicLinks.push(link);
  }
  mechanicStep++;
  playEffect('collect');
  if(mechanicStep===mechanic.sequence.length) finishRoomMechanic();
  else showToast(`${target.userData.name} connected (${mechanicStep}/${mechanic.sequence.length}).`);
  return;
 }

 const expected = mechanic.sequence[mechanicStep];
 if(index!==expected) {
  resetRoomMechanic();
  playEffect('denied');
  showToast(`Wrong order. ${mechanic.instruction}`);
  return;
 }

 mechanicStep++;
 if(mechanic.type!=='pressure') {
  target.visible = false;
 } else {
  target.material.emissiveIntensity=.9;
 }
 if(mechanic.type==='valves') {
  target.rotation.z += Math.PI/2;
  target.userData.handle.rotation.z += Math.PI/2;
 }

 playEffect('collect');
 if(mechanicStep===mechanic.sequence.length) {
  finishRoomMechanic();
 } else {
  showToast(`${target.userData.name} activated (${mechanicStep}/${mechanic.sequence.length}).`);
 }
}

function interact() {
 if(!started||puzzleOpen||codeOpen||levelStoryOpen) return;

 const origin = camera.position.clone();
 const dir = new THREE.Vector3();

 camera.getWorldDirection(dir);

 raycaster.set(origin,dir);
 raycaster.far = 4.2;

 const hits = raycaster.intersectObjects(
  targets.filter(target=>target.visible),
  false
 );

 if(!hits.length) {
  playEffect('ui');
  toast(`Look at a relic, derivative keypad, or terminal, then ${interactionHint}.`);
  return;
 }

 const obj = hits[0].object;

 if(obj.userData.kind==='keypad') {
  openCodePuzzle();
 } else if(obj.userData.kind==='relic') {
  if(levelIndex===0&&obj.userData.index===2&&!prisonOpen) {
   toast('The relic is behind locked prison bars. Enter the derivative password to open the cell.');
   return;
  }
  const id = `${levelIndex}-${obj.userData.index}`;

  if(collected.has(id)) return;

  collected.add(id);
  obj.visible = false;
  if(relicBeacons[obj.userData.index]) {
   relicBeacons[obj.userData.index].visible = false;
  }
  playEffect('collect');

  updateHUD();

  showToast(`${obj.userData.name} collected!`);

  if(collected.size===3) {
   promptEl.textContent =
   `All objects found! Look at the terminal and ${interactionHint}.`;
  }

 } else if(obj.userData.kind==='mechanic') {
  activateMechanicTarget(obj.userData.index);
 } else if(obj.userData.kind==='pressure') {
  toast('Step onto the pressure plates to activate them.');

 } else if(obj.userData.kind==='terminal') {
  openPuzzle();
 }
}

// Keyboard controls

document.addEventListener('keydown',e => {
 keys[e.code] = true;

 if(e.code==='KeyE'&&!e.repeat) interact();
});

document.addEventListener('keyup',e => {
 keys[e.code] = false;
});

// Mouse controls

document.addEventListener('mousemove',e => {
 if(
  document.pointerLockElement!==renderer.domElement||
  puzzleOpen||
  codeOpen
 ) return;

 yaw -= e.movementX*.002;
 pitch -= e.movementY*.002;

 pitch = Math.max(-1.35,Math.min(1.35,pitch));

 camera.rotation.order = 'YXZ';
 camera.rotation.set(pitch,yaw,0);
});

renderer.domElement.addEventListener('pointerdown',e => {
 if(e.pointerType!=='touch'||!started||puzzleOpen||codeOpen) return;

 activeLookPointer = e.pointerId;
 lastLookX = e.clientX;
 lastLookY = e.clientY;
 renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener('pointermove',e => {
 if(e.pointerType!=='touch'||e.pointerId!==activeLookPointer||puzzleOpen||codeOpen) return;

 yaw -= (e.clientX-lastLookX)*.004;
 pitch -= (e.clientY-lastLookY)*.004;
 pitch = Math.max(-1.35,Math.min(1.35,pitch));
 camera.rotation.order = 'YXZ';
 camera.rotation.set(pitch,yaw,0);

 lastLookX = e.clientX;
 lastLookY = e.clientY;
});

function stopTouchLook(e) {
 if(e.pointerId===activeLookPointer) activeLookPointer = null;
}

renderer.domElement.addEventListener('pointerup',stopTouchLook);
renderer.domElement.addEventListener('pointercancel',stopTouchLook);

const movePad = $('movePad');
const moveStick = $('moveStick');
let activeMovePointer = null;

function updateMobileMove(e) {
 const rect = movePad.getBoundingClientRect();
 const radius = (rect.width-50)/2;
 const dx = e.clientX-(rect.left+rect.width/2);
 const dy = e.clientY-(rect.top+rect.height/2);
 const distance = Math.min(Math.hypot(dx,dy),radius);
 const angle = Math.atan2(dy,dx);
 const x = Math.cos(angle)*distance;
 const y = Math.sin(angle)*distance;

 mobileMove.set(x/radius,y/radius);
 moveStick.style.transform =
  `translate(-50%,-50%) translate(${x}px,${y}px)`;
}

movePad.addEventListener('pointerdown',e => {
 if(e.pointerType==='mouse') return;
 e.preventDefault();
 activeMovePointer = e.pointerId;
 movePad.setPointerCapture(e.pointerId);
 updateMobileMove(e);
});

movePad.addEventListener('pointermove',e => {
 if(e.pointerId===activeMovePointer) updateMobileMove(e);
});

function stopMobileMove(e) {
 if(e.pointerId!==activeMovePointer) return;
 activeMovePointer = null;
 mobileMove.set(0,0);
 moveStick.style.transform = 'translate(-50%,-50%)';
}

movePad.addEventListener('pointerup',stopMobileMove);
movePad.addEventListener('pointercancel',stopMobileMove);
$('interactBtn').addEventListener('click',interact);

renderer.domElement.addEventListener('click',e => {
 if(started&&!puzzleOpen&&!codeOpen&&!mainMenu.classList.contains('hidden')) return;

 if(
  started&&
  !puzzleOpen&&
  !codeOpen&&
  e.pointerType==='mouse'&&
  matchMedia('(any-pointer: fine)').matches
 ) {
  renderer.domElement.requestPointerLock?.();
 }
});

// Player movement

function movePlayer(dt) {
 if(
  !started||
  puzzleOpen||
  codeOpen||
  levelStoryOpen||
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
 v.addScaledVector(right,mobileMove.x);
 v.addScaledVector(forward,-mobileMove.y);

 if(v.lengthSq()) {
  v.normalize().multiplyScalar(5*dt);
  footstepTimer -= dt;
  if(footstepTimer<=0) {
   playEffect('step');
   footstepTimer = .52;
  }
 } else {
  footstepTimer = 0;
 }

 let nx = THREE.MathUtils.clamp(
  camera.position.x+v.x,-9.1,9.1
 );

 let nz = THREE.MathUtils.clamp(
  camera.position.z+v.z,-14.3,14.3
 );

 const insideCell = (x,z) => prisonCells.some(cell =>
  x>cell.minX&&x<cell.maxX&&z>cell.minZ&&z<cell.maxZ
 );
 if(levelIndex===0&&!prisonOpen) {
  if(insideCell(nx,camera.position.z)) nx=camera.position.x;
  if(insideCell(camera.position.x,nz)) nz=camera.position.z;
  if(insideCell(nx,nz)) {
   nx=camera.position.x;
   nz=camera.position.z;
  }
 }

 camera.position.x = nx;

 if(nz< -13.7&&!completed.has(levelIndex)) {
  camera.position.z = -13.65;
 } else {
  camera.position.z = nz;
 }

 camera.position.y = 1.7;

 if(levelIndex===5&&!mechanicSolved) {
  if(collected.size<2) {
   pressureContact = null;
  } else {
   const plate = mechanicTargets.findIndex(target =>
    Math.abs(camera.position.x-target.position.x)<.72&&
    Math.abs(camera.position.z-target.position.z)<.72
   );
   if(plate!==pressureContact) {
    pressureContact=plate;
    if(plate>=0) {
     activateMechanicTarget(plate);
     pressureContact=plate;
    }
   }
  }
 }
}

// Interaction prompt

function updatePrompt() {
 if(!started||puzzleOpen||codeOpen||levelStoryOpen) return;

 const origin = camera.position.clone();
 const dir = new THREE.Vector3();

 camera.getWorldDirection(dir);

 raycaster.set(origin,dir);
 raycaster.far = 4.2;

 const hits = raycaster.intersectObjects(
  targets.filter(target=>target.visible),
  false
 );

 if(hits.length) {
  const o = hits[0].object;

  if(o.userData.kind==='relic') {
   promptEl.textContent =
    `${touchControlsAvailable?'Tap USE':'Press E'} to collect ${o.userData.name}`;
  } else if(o.userData.kind==='keypad') {
   promptEl.textContent =
    `${touchControlsAvailable?'Tap USE':'Press E'} to enter the derivative password`;
  } else if(o.userData.kind==='mechanic') {
   promptEl.textContent =
    `${touchControlsAvailable?'Tap USE':'Press E'} to activate ${o.userData.name}`;
  } else if(o.userData.kind==='pressure') {
   promptEl.textContent = `Step onto ${o.userData.name}`;
  } else {
   promptEl.textContent = collected.size===3
    ? `${touchControlsAvailable?'Tap USE':'Press E'} to activate the derivative terminal`
    : cacheUnlocked
     ? 'Follow the third relic beacon to the opened cache.'
     : 'Find two relics and enter the derivative password at the keypad.';
  }

 } else if(collected.size===3&&!completed.has(levelIndex)) {
  promptEl.textContent =
   `All objects collected. Find the terminal and ${interactionHint}.`;

 } else if(completed.has(levelIndex)) {
  promptEl.textContent =
   'Exit unlocked — walk through the doorway.';

 } else {
  promptEl.textContent = collected.size<2
   ? `Follow the relic beacons (${collected.size}/2 found), then complete the chamber challenge.`
   : cacheUnlocked
    ? 'Follow the third relic beacon to the opened cache.'
    : !mechanicSolved
     ? `Two relics found. Complete the ${ROOM_MECHANICS[levelIndex].name} before using the keypad.`
     : 'Two relics found. Find the keypad and solve its derivative password.';
 }
}

// Level progression

function nextLevel() {
 if(levelIndex===9) {
  started = false;
  $('mobileControls').classList.add('hidden');
  document.exitPointerLock?.();
  playEffect('victory');

  $('finalStats').textContent =
   '10 / 10 chambers completed · 30 objects recovered';

  endScreen.classList.remove('hidden');
  return;
 }

 levelIndex++;
 playEffect('transition');
 buildRoom();
 showLevelIntro();
}

function showLevelIntro() {
 const level = LEVELS[levelIndex];
 const mechanic = ROOM_MECHANICS[levelIndex];
 levelStoryOpen = true;
 document.exitPointerLock?.();
 $('mobileControls').classList.add('hidden');
 $('levelStoryChapter').textContent = level.chapter;
 $('levelStoryTitle').textContent = level.name.toUpperCase();
 $('levelStoryText').textContent = level.narrative;
 $('levelStoryObjective').textContent = mechanic.type==='prison'
  ? `Find two relics and solve the derivative keypad. Its code lifts the prison bars and opens the cache; collect the third relic, then solve the final derivative seal.`
  : `${mechanic.instruction} Find two relics, complete this room's mechanic, solve the derivative keypad for the third relic, then solve the final derivative seal.`;
 levelStoryScreen.classList.remove('hidden');
}

function enterCurrentLevel() {
 levelStoryOpen = false;
 levelStoryScreen.classList.add('hidden');
 if(!started) return;
 $('mobileControls').classList.remove('hidden');
 if(matchMedia('(pointer: fine)').matches) {
  renderer.domElement.requestPointerLock?.();
 }
 showToast(`Chamber ${levelIndex+1}: ${LEVELS[levelIndex].topic}`);
}

$('enterLevelBtn').onclick = () => {
 playEffect('ui');
 enterCurrentLevel();
};

function startAt(index) {
 levelIndex = index;
 started = true;
 won = false;

 storyScreen.classList.add('hidden');
 mainMenu.classList.add('hidden');
 infoScreen.classList.add('hidden');
 endScreen.classList.add('hidden');
 $('mobileControls').classList.remove('hidden');

 buildRoom();
 ensureAudio();
 showLevelIntro();
}

// Information screens

function renderStoryPage() {
 const page = STORY_PAGES[storyPage];
 $('storyChapter').textContent = page.chapter;
 $('storyTitle').textContent = page.title;
 $('storyText').textContent = page.text;
 $('storyProgress').style.width =
  `${(storyPage+1)/STORY_PAGES.length*100}%`;
 $('storyBack').disabled = storyPage===0;
 $('storyContinue').textContent =
  storyPage===STORY_PAGES.length-1
   ? 'CONTINUE TO MENU'
   : 'NEXT CHAPTER';
}

function continueToMenu() {
 ensureAudio();
 storyScreen.classList.add('hidden');
 mainMenu.classList.remove('hidden');
}

renderStoryPage();

$('storyBack').onclick = () => {
 if(storyPage===0) return;
 playEffect('ui');
 storyPage--;
 renderStoryPage();
};

$('storyContinue').onclick = () => {
 playEffect('ui');
 if(storyPage<STORY_PAGES.length-1) {
  ensureAudio();
  storyPage++;
  renderStoryPage();
 } else {
  continueToMenu();
 }
};

$('storySkip').onclick = () => {
 playEffect('ui');
 continueToMenu();
};

function showInfo(title,html) {
 $('infoTitle').textContent = title;
 $('infoBody').innerHTML = html;
 infoScreen.classList.remove('hidden');
}

$('howBtn').onclick = () => {
 playEffect('ui');
 showInfo(
  'HOW TO PLAY',
  `<h3>CONTROLS</h3>
  <p><b>Desktop:</b> W A S D or arrow keys to move, mouse to look,
  and E to collect/use. Press Esc to release the mouse.</p>
  <p><b>Touchscreen:</b> use the joystick to move, drag across the
  scene to look around, and tap USE to collect/use.</p>
  <h3>YOUR OBJECTIVE</h3>
  <p>Follow the glowing relic beacons to find two relics. Then solve the chamber's unique
  mechanism before using the derivative keypad. Challenges include
  ordering books, gathering ingredients, turning gears, awakening roots,
  crossing pressure plates, tracing stars, routing valves, and repeating
  glyphs. Differentiate and evaluate
  the keypad's three functions;
  enter the results in order as a three-digit password to
  open the hidden chest. The prison bars stay closed until
  its password is accepted. Collect the third relic, solve the
  derivative at the central terminal, then escape through
  the doorway.</p>
  <h3>IMPORTANT</h3>
  <p>Look directly at an object with the crosshair before
  pressing E. Relic beacons make collectibles easy to spot.
  Hints are available for both the password and terminal.</p>`
 );
};

$('creditsBtn').onclick = () => {
 playEffect('ui');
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
 playEffect('ui');
 infoScreen.classList.add('hidden');
};

// Level selection

$('levelBtn').onclick = () => {
 playEffect('ui');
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
   playEffect('ui');
   startAt(Number(b.dataset.level));
  });
 });
};

$('playBtn').onclick = () => {
 playEffect('ui');
 ensureAudio();
 startAt(completed.size?Math.min(completed.size,9):0);
};

$('returnMenu').onclick = () => {
 playEffect('ui');
 endScreen.classList.add('hidden');
 mainMenu.classList.remove('hidden');
 started = false;
 levelStoryOpen = false;
 $('mobileControls').classList.add('hidden');
};

// Main animation loop

function animate() {
 requestAnimationFrame(animate);

 const dt = Math.min(clock.getDelta(),.04);
 const t = clock.elapsedTime;

 movePlayer(dt);

 decor.forEach(o => {
  if(o.userData.spin) {
   o.rotation.z += dt*.2;
   return;
  }

  if(
   o.geometry.type==='IcosahedronGeometry'||
   o.geometry.type==='OctahedronGeometry'||
   o.geometry.type==='TorusKnotGeometry'
  ) {
   o.rotation.y += dt*.45;
   o.rotation.x += dt*.2;
  }
 });

 torchLights.forEach(light => {
  light.intensity =
   light.userData.baseIntensity*
   (.9+.1*Math.sin(t*13+light.userData.phase));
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

 prisonGates.forEach(gate => {
  if(gate.userData.opening) {
   gate.position.y = THREE.MathUtils.lerp(
    gate.position.y,4.2,.065
   );
  }
 });

 if(cacheLidPivot?.userData.opening) {
  cacheLidPivot.rotation.x = THREE.MathUtils.lerp(
   cacheLidPivot.rotation.x,-Math.PI/2,.12
  );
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
