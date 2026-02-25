// ============================================
// 雷霆战机 - Thunder Fighter
// 纯前端射击游戏 MVP
// ============================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

// ============================================
// Game State
// ============================================
const GameState = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  UPGRADE: 'upgrade',
  GAMEOVER: 'gameover',
  VICTORY: 'victory'
};

let state = GameState.MENU;
let score = 0;
let highScore = loadHighScore();
let lastTime = 0;

// ============================================
// Player
// ============================================
const player = {
  x: W / 2,
  y: H - 80,
  width: 30,
  height: 40,
  speed: 300,
  // Upgrades
  bulletCount: 1,
  fireRate: 2.5,      // bullets per second (slower start, upgrade to improve)
  damage: 1,
  // State
  fireCooldown: 0
};

// ============================================
// Input
// ============================================
const keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === 'Escape' && state === GameState.PLAYING) {
    state = GameState.PAUSED;
  } else if (e.key === 'Escape' && state === GameState.PAUSED) {
    state = GameState.PLAYING;
  }
});
document.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});

// ============================================
// Entities
// ============================================
let bullets = [];
let enemies = [];
let particles = [];

// ============================================
// Wave System - Continuous spawning with mixed enemy types
// ============================================
let waveNumber = 1;
let spawnTimer = 0;
let bossSpawned = false;
let totalKills = 0;
const BOSS_WAVE = 10;  // Boss appears after wave 10

// Elite spawn control: probability-based, max 4 per wave
const MAX_ELITE_PER_WAVE = 4;
let elitesSpawnedThisWave = 0;

// Get spawn settings based on current wave
function getWaveConfig() {
  // Elite chance increases with wave: 5% -> 25%
  const eliteChance = Math.min(0.25, 0.05 + waveNumber * 0.02);
  
  return {
    // Spawn interval decreases: 1.0s -> 0.4s (slower spawn)
    spawnInterval: Math.max(0.4, 1.0 - waveNumber * 0.06),
    // Enemies per spawn batch: 1 -> 3 (fewer per batch)
    spawnBatch: Math.min(3, 1 + Math.floor(waveNumber / 4)),
    // Elite spawn chance
    eliteChance: eliteChance,
    // Wave duration in seconds (how long before next wave)
    waveDuration: 8,
    // Target enemies on screen scales up: 8 -> 40 (reduced from 80)
    targetOnScreen: Math.min(40, 6 + waveNumber * 3)
  };
}

let waveTimer = 0;  // Time in current wave

// ============================================
// Upgrade System
// ============================================
const MAX_BULLET_COUNT = 5;
const MAX_FIRE_RATE = 10;     // 10 bullets per second
const MAX_DAMAGE = 5;         // 5 damage = one-shot max HP normal enemy

const upgradeOptions = [
  { 
    name: '火力+1', 
    desc: '增加一发子弹', 
    apply: () => player.bulletCount++,
    isMaxed: () => player.bulletCount >= MAX_BULLET_COUNT
  },
  { 
    name: '射速提升', 
    desc: '射击更快', 
    apply: () => player.fireRate = Math.min(MAX_FIRE_RATE, player.fireRate * 1.5),
    isMaxed: () => player.fireRate >= MAX_FIRE_RATE
  },
  { 
    name: '伤害提升', 
    desc: '子弹伤害+1', 
    apply: () => player.damage++,
    isMaxed: () => player.damage >= MAX_DAMAGE
  }
];
let currentUpgrades = [];
let selectedUpgrade = 0;

// ============================================
// Cookie Functions
// ============================================
function loadHighScore() {
  const match = document.cookie.match(/highScore=(\d+)/);
  return match ? parseInt(match[1]) : 0;
}

function saveHighScore() {
  if (score > highScore) {
    highScore = score;
    document.cookie = `highScore=${highScore};max-age=31536000;path=/`;
  }
}

// ============================================
// Factory Functions
// ============================================
function createBullet(x, y, offsetX = 0) {
  return {
    x: x + offsetX,
    y: y,
    width: 6,
    height: 15,
    speed: 600,
    damage: player.damage
  };
}

function createEnemy(type) {
  // Scale enemy stats with wave number
  const speedMultiplier = 1 + (waveNumber - 1) * 0.08;  // +8% speed per wave
  
  const configs = {
    // Normal: always 1 HP so max damage (1) can one-shot
    normal: { width: 30, height: 30, hp: 1, speed: 100, score: 10, color: '#ff6b6b' },
    // Elite: scales with wave
    elite: { width: 40, height: 40, hp: 5, speed: 70, score: 50, color: '#ffd93d' },
    // Boss: 2500 HP for ~10s kill time at max DPS (5 bullets * 5 damage * 10/sec = 250 DPS)
    boss: { width: 120, height: 80, hp: 2500, speed: 20, score: 1000, color: '#c44dff' }
  };
  const cfg = configs[type];
  
  // HP scales with wave
  let finalHp = cfg.hp;
  if (type === 'normal') {
    // Normal: 1 -> 5 HP over 10 waves
    finalHp = Math.min(5, 1 + Math.floor((waveNumber - 1) / 2));
  } else if (type === 'elite') {
    // Elite: scales more aggressively
    finalHp = Math.ceil(cfg.hp * (1 + (waveNumber - 1) * 0.15));
  }
  const finalSpeed = cfg.speed * (type === 'boss' ? 1 : speedMultiplier);
  
  return {
    x: type === 'boss' ? W / 2 : Math.random() * (W - cfg.width - 40) + 20,
    y: -cfg.height,
    width: cfg.width,
    height: cfg.height,
    hp: finalHp,
    maxHp: finalHp,
    speed: finalSpeed,
    score: cfg.score,
    color: cfg.color,
    type: type
  };
}

function createParticle(x, y, color) {
  return {
    x, y,
    vx: (Math.random() - 0.5) * 200,
    vy: (Math.random() - 0.5) * 200,
    life: 0.5,
    color: color,
    size: Math.random() * 4 + 2
  };
}

// ============================================
// Game Logic
// ============================================
function resetGame() {
  player.x = W / 2;
  player.bulletCount = 1;
  player.fireRate = 2.5;  // Reset to initial slow fire rate
  player.damage = 1;
  player.fireCooldown = 0;
  
  bullets = [];
  enemies = [];
  particles = [];
  
  waveNumber = 1;
  spawnTimer = 0;
  waveTimer = 0;
  bossSpawned = false;
  totalKills = 0;
  elitesSpawnedThisWave = 0;
  score = 0;
  
  state = GameState.PLAYING;
}

function shootBullets() {
  const count = player.bulletCount;
  const spread = 20; // pixels between bullets
  const totalWidth = (count - 1) * spread;
  const startX = -totalWidth / 2;
  
  for (let i = 0; i < count; i++) {
    const offsetX = startX + i * spread;
    bullets.push(createBullet(player.x, player.y - player.height / 2, offsetX));
  }
}

function spawnEnemies(dt) {
  // Boss phase
  if (waveNumber > BOSS_WAVE) {
    if (!bossSpawned) {
      enemies.push(createEnemy('boss'));
      bossSpawned = true;
    }
    return;
  }
  
  const config = getWaveConfig();
  
  // Advance wave timer
  waveTimer += dt;
  if (waveTimer >= config.waveDuration) {
    waveTimer = 0;
    waveNumber++;
    elitesSpawnedThisWave = 0;  // Reset elite counter for new wave
  }
  
  // Only spawn if below target enemy count
  if (enemies.length >= config.targetOnScreen) return;
  
  // Spawn timer
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnTimer = config.spawnInterval;
    
    // Spawn a batch of enemies
    for (let i = 0; i < config.spawnBatch; i++) {
      // Spawn elite by chance, max 4 per wave
      const canSpawnElite = elitesSpawnedThisWave < MAX_ELITE_PER_WAVE;
      if (canSpawnElite && Math.random() < config.eliteChance) {
        enemies.push(createEnemy('elite'));
        elitesSpawnedThisWave++;
      } else {
        enemies.push(createEnemy('normal'));
      }
    }
  }
}

function checkCollision(a, b) {
  return a.x - a.width/2 < b.x + b.width/2 &&
         a.x + a.width/2 > b.x - b.width/2 &&
         a.y - a.height/2 < b.y + b.height/2 &&
         a.y + a.height/2 > b.y - b.height/2;
}

function showUpgradeMenu() {
  // Filter out maxed upgrades
  const availableUpgrades = upgradeOptions.filter(u => !u.isMaxed());
  
  // If all upgrades are maxed, don't show menu
  if (availableUpgrades.length === 0) {
    return;  // Continue game without pause
  }
  
  // Randomly pick up to 3 from available upgrades
  currentUpgrades = [...availableUpgrades].sort(() => Math.random() - 0.5).slice(0, 3);
  selectedUpgrade = 0;
  state = GameState.UPGRADE;
}

function applyUpgrade(index) {
  currentUpgrades[index].apply();
  state = GameState.PLAYING;
}

// ============================================
// Update Functions
// ============================================
function update(dt) {
  if (state !== GameState.PLAYING) return;
  
  // Player movement
  if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
    player.x -= player.speed * dt;
  }
  if (keys['ArrowRight'] || keys['d'] || keys['D']) {
    player.x += player.speed * dt;
  }
  player.x = Math.max(player.width / 2, Math.min(W - player.width / 2, player.x));
  
  // Auto shooting
  player.fireCooldown -= dt;
  if (player.fireCooldown <= 0) {
    shootBullets();
    player.fireCooldown = 1 / player.fireRate;
  }
  
  // Update bullets
  bullets.forEach(b => b.y -= b.speed * dt);
  bullets = bullets.filter(b => b.y > -b.height);
  
  // Spawn enemies
  spawnEnemies(dt);
  
  // Update enemies
  enemies.forEach(e => e.y += e.speed * dt);
  
  // Check enemy reaching bottom
  for (const e of enemies) {
    if (e.y > H + e.height / 2) {
      saveHighScore();
      state = GameState.GAMEOVER;
      return;
    }
  }
  
  // Bullet-enemy collision
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (checkCollision(b, e)) {
        e.hp -= b.damage;
        bullets.splice(i, 1);
        
        // Spawn particles
        for (let k = 0; k < 5; k++) {
          particles.push(createParticle(b.x, b.y, e.color));
        }
        
        if (e.hp <= 0) {
          score += e.score;
          totalKills++;
          
          // More particles on death
          for (let k = 0; k < 15; k++) {
            particles.push(createParticle(e.x, e.y, e.color));
          }
          
          // Check for elite kill -> upgrade
          if (e.type === 'elite') {
            enemies.splice(j, 1);
            showUpgradeMenu();
            return;
          }
          
          // Check for boss kill -> victory
          if (e.type === 'boss') {
            enemies.splice(j, 1);
            saveHighScore();
            state = GameState.VICTORY;
            return;
          }
          
          enemies.splice(j, 1);
        }
        break;
      }
    }
  }
  
  // Update particles
  particles.forEach(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  });
  particles = particles.filter(p => p.life > 0);
}

// ============================================
// Render Functions
// ============================================
function render() {
  // Clear
  ctx.fillStyle = '#0f0f23';
  ctx.fillRect(0, 0, W, H);
  
  // Draw stars background
  ctx.fillStyle = '#ffffff22';
  for (let i = 0; i < 50; i++) {
    const x = (i * 73) % W;
    const y = (i * 137 + Date.now() / 50) % H;
    ctx.fillRect(x, y, 2, 2);
  }
  
  if (state === GameState.MENU) {
    renderMenu();
    return;
  }
  
  if (state === GameState.GAMEOVER) {
    renderGameOver();
    return;
  }
  
  if (state === GameState.VICTORY) {
    renderVictory();
    return;
  }
  
  // Draw game entities
  renderPlayer();
  renderBullets();
  renderEnemies();
  renderParticles();
  renderHUD();
  
  if (state === GameState.PAUSED) {
    renderPaused();
  }
  
  if (state === GameState.UPGRADE) {
    renderUpgradeMenu();
  }
}

function renderPlayer() {
  ctx.fillStyle = '#4fc3f7';
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - player.height / 2);
  ctx.lineTo(player.x - player.width / 2, player.y + player.height / 2);
  ctx.lineTo(player.x + player.width / 2, player.y + player.height / 2);
  ctx.closePath();
  ctx.fill();
  
  // Engine glow
  ctx.fillStyle = '#ff9800';
  ctx.beginPath();
  ctx.moveTo(player.x - 8, player.y + player.height / 2);
  ctx.lineTo(player.x, player.y + player.height / 2 + 15 + Math.random() * 5);
  ctx.lineTo(player.x + 8, player.y + player.height / 2);
  ctx.closePath();
  ctx.fill();
}

function renderBullets() {
  ctx.fillStyle = '#ffeb3b';
  bullets.forEach(b => {
    ctx.fillRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height);
  });
}

function renderEnemies() {
  enemies.forEach(e => {
    ctx.fillStyle = e.color;
    
    if (e.type === 'boss') {
      // Boss: hexagon shape
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const x = e.x + Math.cos(angle) * e.width / 2;
        const y = e.y + Math.sin(angle) * e.height / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Boss HP bar
      const hpPercent = e.hp / e.maxHp;
      ctx.fillStyle = '#333';
      ctx.fillRect(e.x - 50, e.y - e.height / 2 - 15, 100, 8);
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(e.x - 50, e.y - e.height / 2 - 15, 100 * hpPercent, 8);
    } else if (e.type === 'elite') {
      // Elite: diamond shape
      ctx.beginPath();
      ctx.moveTo(e.x, e.y - e.height / 2);
      ctx.lineTo(e.x + e.width / 2, e.y);
      ctx.lineTo(e.x, e.y + e.height / 2);
      ctx.lineTo(e.x - e.width / 2, e.y);
      ctx.closePath();
      ctx.fill();
      
      // Glow effect
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      // Normal: square
      ctx.fillRect(e.x - e.width / 2, e.y - e.height / 2, e.width, e.height);
    }
  });
}

function renderParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = p.life * 2;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  });
  ctx.globalAlpha = 1;
}

function renderHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`分数: ${score}`, 15, 30);
  ctx.textAlign = 'right';
  ctx.fillText(`最高: ${highScore}`, W - 15, 30);
  
  // Wave indicator
  ctx.textAlign = 'center';
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#888';
  const waveDisplay = waveNumber > BOSS_WAVE ? 'BOSS' : `Wave ${waveNumber}/${BOSS_WAVE}`;
  ctx.fillText(waveDisplay, W / 2, 30);
  
  // Player stats
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4fc3f7';
  ctx.font = '12px sans-serif';
  ctx.fillText(`子弹: ${player.bulletCount}/5  射速: ${player.fireRate.toFixed(1)}/10  伤害: ${player.damage}/5`, 15, 50);
  
  // Enemy count
  ctx.textAlign = 'right';
  ctx.fillStyle = '#666';
  ctx.fillText(`敌人: ${enemies.length}`, W - 15, 50);
}

function renderMenu() {
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('雷霆战机', W / 2, H / 2 - 80);
  
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText(`最高分: ${highScore}`, W / 2, H / 2 - 30);
  
  ctx.fillStyle = '#4fc3f7';
  ctx.font = '24px sans-serif';
  ctx.fillText('点击开始', W / 2, H / 2 + 40);
  
  ctx.fillStyle = '#666';
  ctx.font = '14px sans-serif';
  ctx.fillText('← → 或 A D 移动', W / 2, H / 2 + 100);
  ctx.fillText('自动射击 | ESC 暂停', W / 2, H / 2 + 125);
}

function renderPaused() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, W, H);
  
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('暂停', W / 2, H / 2);
  
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText('按 ESC 继续', W / 2, H / 2 + 40);
}

function renderUpgradeMenu() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fillRect(0, 0, W, H);
  
  ctx.fillStyle = '#ffd93d';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('选择升级', W / 2, H / 2 - 120);
  
  currentUpgrades.forEach((upg, i) => {
    const y = H / 2 - 40 + i * 80;
    const isSelected = i === selectedUpgrade;
    
    // Box
    ctx.fillStyle = isSelected ? '#4fc3f7' : '#333';
    ctx.fillRect(W / 2 - 140, y - 25, 280, 60);
    
    // Text
    ctx.fillStyle = isSelected ? '#000' : '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(upg.name, W / 2, y);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = isSelected ? '#333' : '#888';
    ctx.fillText(upg.desc, W / 2, y + 22);
  });
  
  ctx.fillStyle = '#666';
  ctx.font = '14px sans-serif';
  ctx.fillText('↑↓ 选择 | Enter 确认', W / 2, H / 2 + 150);
}

function renderGameOver() {
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('游戏结束', W / 2, H / 2 - 60);
  
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#ff6b6b';
  ctx.fillText(`得分: ${score}`, W / 2, H / 2);
  
  if (score >= highScore) {
    ctx.fillStyle = '#ffd93d';
    ctx.font = '18px sans-serif';
    ctx.fillText('🎉 新纪录!', W / 2, H / 2 + 35);
  }
  
  ctx.fillStyle = '#4fc3f7';
  ctx.font = '20px sans-serif';
  ctx.fillText('点击重新开始', W / 2, H / 2 + 80);
}

function renderVictory() {
  ctx.fillStyle = '#ffd93d';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎉 胜利!', W / 2, H / 2 - 60);
  
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(`得分: ${score}`, W / 2, H / 2);
  
  if (score >= highScore) {
    ctx.fillStyle = '#ffd93d';
    ctx.font = '18px sans-serif';
    ctx.fillText('新纪录!', W / 2, H / 2 + 35);
  }
  
  ctx.fillStyle = '#4fc3f7';
  ctx.font = '20px sans-serif';
  ctx.fillText('点击重新开始', W / 2, H / 2 + 80);
}

// ============================================
// Input Handlers for Menus
// ============================================
canvas.addEventListener('click', () => {
  if (state === GameState.MENU || state === GameState.GAMEOVER || state === GameState.VICTORY) {
    resetGame();
  }
});

document.addEventListener('keydown', (e) => {
  if (state === GameState.UPGRADE) {
    if (e.key === 'ArrowUp') {
      selectedUpgrade = (selectedUpgrade - 1 + currentUpgrades.length) % currentUpgrades.length;
    } else if (e.key === 'ArrowDown') {
      selectedUpgrade = (selectedUpgrade + 1) % currentUpgrades.length;
    } else if (e.key === 'Enter') {
      applyUpgrade(selectedUpgrade);
    }
  }
});

// ============================================
// Game Loop
// ============================================
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1); // cap at 100ms
  lastTime = timestamp;
  
  update(dt);
  render();
  
  requestAnimationFrame(gameLoop);
}

// Start
requestAnimationFrame(gameLoop);
