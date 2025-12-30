// ===== CANVAS =====
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = innerWidth;
canvas.height = innerHeight;

// ===== GAME STATES =====
const STATE = { MENU:0, GAME:1, SHOP:2, SETTINGS:3 };
let state = STATE.MENU;

// ===== ASSETS =====
const bgDay = new Image(); bgDay.src = "bg_day.png";
const bgNight = new Image(); bgNight.src = "bg_night.png";

const birds = [
  {img:"bird1.png", price:0},
  {img:"bird2.png", price:50},
  {img:"bird3.png", price:100}
];

const pipesSkins = [
  {img:"pipe1.png", price:0},
  {img:"pipe2.png", price:50}
];

let birdImg = new Image();
let pipeImg = new Image();

const flapSound = new Audio("flap.mp3");
const hitSound = new Audio("hit.mp3");

// ===== STORAGE =====
let coins = +localStorage.getItem("coins") || 0;
let best = +localStorage.getItem("best") || 0;
let birdSkin = +localStorage.getItem("birdSkin") || 0;
let pipeSkin = +localStorage.getItem("pipeSkin") || 0;
let graphics = localStorage.getItem("graphics") || "high";

// ===== GAME VARS =====
let bird, pipes, frame, score, night, gameOver;
const gravity = 0.5;
const jump = -9;
const gap = 170;

// ===== HTML ELEMENTS =====
const menuDiv = document.getElementById("menu");
const hudDiv = document.getElementById("hud");
const shopDiv = document.getElementById("shop-ui");
const settingsDiv = document.getElementById("settings-ui");
const scoreEl = document.getElementById("score");
const coinsEl = document.getElementById("coins-display");
const homeBtn = document.getElementById("home-btn");

// ===== INIT GAME =====
function resetGame() {
  bird = { x:80, y:canvas.height/2, w:40, h:30, v:0 };
  pipes = [];
  frame = 0;
  score = 0;
  night = false;
  gameOver = false;

  birdImg.src = birds[birdSkin].img;
  pipeImg.src = pipesSkins[pipeSkin].img;
  scoreEl.innerText = score;

  showHUD();
}

// ===== UI SHOW/HIDE =====
function showMenu() {
  state = STATE.MENU;
  menuDiv.style.display = "flex";
  hudDiv.style.display = "none";
  shopDiv.style.display = "none";
  settingsDiv.style.display = "none";
}

function showHUD() {
  state = STATE.GAME;
  menuDiv.style.display = "none";
  hudDiv.style.display = "flex";
  shopDiv.style.display = "none";
  settingsDiv.style.display = "none";
}

function showShop() {
  state = STATE.SHOP;
  menuDiv.style.display = "none";
  hudDiv.style.display = "none";
  shopDiv.style.display = "flex";
  settingsDiv.style.display = "none";
}

function showSettings() {
  state = STATE.SETTINGS;
  menuDiv.style.display = "none";
  hudDiv.style.display = "none";
  shopDiv.style.display = "none";
  settingsDiv.style.display = "flex";
}

// ===== BUTTON EVENTS =====
document.getElementById("play-btn").addEventListener("click", resetGame);
document.getElementById("shop-btn").addEventListener("click", showShop);
document.getElementById("settings-btn").addEventListener("click", showSettings);
document.getElementById("shop-back").addEventListener("click", showMenu);
document.getElementById("settings-back").addEventListener("click", showMenu);
homeBtn.addEventListener("click", showMenu);

// Graphics buttons
document.querySelectorAll(".settings-btn").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    graphics = btn.dataset.graphics;
    localStorage.setItem("graphics",graphics);
  });
});

// Shop skins selection
document.querySelectorAll(".skin").forEach(el=>{
  el.addEventListener("click", ()=>{
    const type = el.dataset.type;
    const index = +el.dataset.index;
    if(type==="bird"){
      if(coins>=birds[index].price){
        coins -= birds[index].price;
        localStorage.setItem("coins",coins);
        birdSkin=index;
        localStorage.setItem("birdSkin",birdSkin);
        birdImg.src=birds[birdSkin].img;
        coinsEl.innerText="Coins: "+coins;
      } else alert("Not enough coins!");
    }
    else if(type==="pipe"){
      if(coins>=pipesSkins[index].price){
        coins -= pipesSkins[index].price;
        localStorage.setItem("coins",coins);
        pipeSkin=index;
        localStorage.setItem("pipeSkin",pipeSkin);
        pipeImg.src=pipesSkins[pipeSkin].img;
        coinsEl.innerText="Coins: "+coins;
      } else alert("Not enough coins!");
    }
  });
});

// Touch control
document.addEventListener("touchstart", () => {
  if(state===STATE.GAME && !gameOver){
    bird.v = jump;
    flapSound.currentTime=0;
    flapSound.play().catch(()=>{});
  }
},{passive:true});

// ===== PIPE =====
function addPipe() {
  const top = Math.random()*(canvas.height-gap-200)+100;
  pipes.push({ x:canvas.width, top, passed:false });
}

function hitPipe(p){
  return bird.x+bird.w>p.x && bird.x<p.x+60 && (bird.y<p.top || bird.y+bird.h>p.top+gap);
}

// ===== MEDAL =====
function medal(s){
  if(s>=40) return "🥇 GOLD";
  if(s>=25) return "🥈 SILVER";
  if(s>=10) return "🥉 BRONZE";
  return "NO MEDAL";
}

// ===== GAME LOOP =====
function gameLoop(){
  // Background
  if(graphics==="high"){
    ctx.drawImage(night?bgNight:bgDay,0,0,canvas.width,canvas.height);
  } else {
    ctx.fillStyle = night ? "#1a1a2e" : "#70c5ce";
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }

  // Bird
  bird.v += gravity;
  bird.y += bird.v;
  if(graphics==="high"){
    ctx.drawImage(birdImg,bird.x,bird.y,bird.w,bird.h);
  } else {
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(bird.x+bird.w/2,bird.y+bird.h/2,bird.w/2,0,Math.PI*2);
    ctx.fill();
  }

  // Ground collision
  if(bird.y + bird.h >= canvas.height) endGame();

  // Pipes
  frame++;
  if(frame%120===0) addPipe();

  pipes.forEach(p=>{
    p.x -= graphics==="low"?2:3;
    if(graphics==="high"){
      ctx.drawImage(pipeImg,p.x,p.top-320,60,320);
      ctx.drawImage(pipeImg,p.x,p.top+gap,60,320);
    } else {
      ctx.fillStyle="green";
      ctx.fillRect(p.x,0,60,p.top); // top pipe
      ctx.fillRect(p.x,p.top+gap,60,canvas.height-(p.top+gap)); // bottom pipe
    }

    if(hitPipe(p)) endGame();

    if(!p.passed && p.x+60<bird.x){
      p.passed=true;
      score++;
      scoreEl.innerText=score;
      if(score%20===0) night=!night;
    }
  });

  pipes=pipes.filter(p=>p.x>-60);
}

// ===== END GAME =====
function endGame(){
  if(gameOver) return;
  gameOver=true;
  hitSound.play().catch(()=>{});

  coins+=score;
  localStorage.setItem("coins",coins);
  if(score>best){
    best=score;
    localStorage.setItem("best",best);
  }

  drawCenter("GAME OVER",canvas.height/2,40,"red");
  drawCenter("Best: "+best,canvas.height/2+50,20,"white");
  drawCenter("Medal: "+medal(score),canvas.height/2+90,20,"yellow");

  coinsEl.innerText="Coins: "+coins;

  // Show menu
  showMenu();
}

// ===== DRAW CENTER TEXT =====
function drawCenter(text,y,size=30,color="#fff"){
  ctx.fillStyle=color;
  ctx.font=`bold ${size}px Arial`;
  ctx.fillText(text,canvas.width/2-ctx.measureText(text).width/2,y);
}

// ===== MAIN LOOP =====
function loop(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(state===STATE.MENU){}
  else if(state===STATE.GAME) gameLoop();
  requestAnimationFrame(loop);
}

// ===== START =====
showMenu();
loop();