// script.js

// ======= Navegação entre seções =======
const menuItems = document.querySelectorAll('.sidebar li');
const sections = document.querySelectorAll('.section');

menuItems.forEach(item => {
  item.addEventListener('click', () => {
    const target = item.getAttribute('data-section');

    // Troca seção ativa
    sections.forEach(sec => sec.classList.remove('active'));
    document.getElementById(target).classList.add('active');

    // Destaque no menu
    menuItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
  });
});

// ======= Estado do jogo =======
let points = 0;
let pointsPerClick = 1;
let pointsPerSecond = 0;

// Elementos principais
const pointsDisplay = document.getElementById('points');
const cookie = document.getElementById('cookie');

// Clique manual
cookie.addEventListener('click', () => {
  points += pointsPerClick;
  updatePoints();
  checkAchievements();
});

function updatePoints() {
  pointsDisplay.textContent = points;
}

// ======= LOJA de Upgrades =======
const upgrades = [
  {
    id: 'click-power',
    name: 'Clique +1',
    description: 'Aumenta em +1 o valor por clique.',
    cost: 10,
    effect: () => { pointsPerClick += 1; }
  },
  {
    id: 'auto-clicker',
    name: 'Auto-Click +1/s',
    description: 'Gera +1 ponto por segundo.',
    cost: 50,
    effect: () => { pointsPerSecond += 1; }
  },
  {
    id: 'click-x2',
    name: 'Clique x2',
    description: 'Multiplica por 2 o valor por clique.',
    cost: 200,
    effect: () => { pointsPerClick *= 2; }
  }
];

const upgradeList = document.getElementById('upgrade-list');

function renderUpgrades() {
  upgradeList.innerHTML = '';
  upgrades.forEach(upg => {
    const card = document.createElement('div');
    card.className = 'upgrade-card';

    const title = document.createElement('h3');
    title.textContent = upg.name;

    const desc = document.createElement('p');
    desc.textContent = upg.description;

    const price = document.createElement('p');
    price.textContent = `Custo: ${upg.cost} pts`;

    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = `Comprar`;
    btn.disabled = points < upg.cost;
    btn.addEventListener('click', () => buyUpgrade(upg));

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(price);
    card.appendChild(btn);
    upgradeList.appendChild(card);
  });
}

function buyUpgrade(upgrade) {
  if (points >= upgrade.cost) {
    points -= upgrade.cost;
    upgrade.effect();
    // encarece o upgrade
    upgrade.cost = Math.floor(upgrade.cost * 1.5);
    updatePoints();
    checkAchievements();
    renderUpgrades();
  } else {
    alert('Pontos insuficientes!');
  }
}

renderUpgrades();

// ======= PRODUÇÃO AUTOMÁTICA =======
const statPoints = document.getElementById('stat-points');
const statPPC = document.getElementById('stat-ppc');
const statPPS = document.getElementById('stat-pps');

function gameTick() {
  points += pointsPerSecond;
  updatePoints();
  // Atualiza estatísticas
  if (statPoints) statPoints.textContent = points;
  if (statPPC) statPPC.textContent = pointsPerClick;
  if (statPPS) statPPS.textContent = pointsPerSecond;
  // Atualiza estado dos botões da loja (habilitar/desabilitar)
  renderUpgrades();
  checkAchievements();
}
setInterval(gameTick, 1000);

// ======= CONQUISTAS =======
const achievements = [
  { id: 'points-10', name: '10 pontos!', condition: () => points >= 10 },
  { id: 'points-100', name: '100 pontos!', condition: () => points >= 100 },
  { id: 'auto-1', name: '1 ponto por segundo!', condition: () => pointsPerSecond >= 1 }
];

const unlockedAchievements = new Set();
const achievementsList = document.getElementById('achievements-list');

function renderAchievements() {
  achievementsList.innerHTML = '';
  unlockedAchievements.forEach(id => {
    const ach = achievements.find(a => a.id === id);
    if (ach) {
      const li = document.createElement('li');
      li.textContent = `🏆 ${ach.name}`;
      achievementsList.appendChild(li);
    }
  });
}

function checkAchievements() {
  achievements.forEach(ach => {
    if (!unlockedAchievements.has(ach.id) && ach.condition()) {
      unlockedAchievements.add(ach.id);
      const li = document.createElement('li');
      li.textContent = `🏆 ${ach.name}`;
      achievementsList.appendChild(li);
    }
  });
}

// ======= Minijogo =======
const minigameBtn = document.getElementById('minigame-btn');
const minigameResult = document.getElementById('minigame-result');

minigameBtn.addEventListener('click', () => {
  playMinigame();
});

function playMiniggameCore() {
  const roll = Math.random();
  if (roll < 0.2) { // 20% de chance
    points += 100;
    return '🎉 Você ganhou 100 pontos!';
  } else if (roll < 0.5) { // 30% de chance
    points += 20;
    return '👌 Você ganhou 20 pontos.';
  } else {
    return '😢 Não foi dessa vez. Tente novamente!';
  }
}

function playMinigame() {
  if (points < 50) {
    alert('Você precisa de 50 pontos para jogar!');
    return;
  }
  points -= 50;
  const result = playMiniggameCore();
  minigameResult.textContent = result;
  updatePoints();
  checkAchievements();
}

// ======= Tema e Reset =======
const themeToggle = document.getElementById('theme-toggle');
const resetBtn = document.getElementById('reset-btn');

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

resetBtn.addEventListener('click', () => {
  if (confirm('Tem certeza que deseja resetar o jogo?')) {
    localStorage.removeItem('clickerSave');
    location.reload();
  }
});

// ======= Salvamento (localStorage) =======
function saveGame() {
  const gameData = {
    points,
    pointsPerClick,
    pointsPerSecond,
    achievements: Array.from(unlockedAchievements),
    upgrades: upgrades.map(upg => upg.cost),
    themeDark: document.body.classList.contains('dark')
  };
  localStorage.setItem('clickerSave', JSON.stringify(gameData));
}

function loadGame() {
  const raw = localStorage.getItem('clickerSave');
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    points = data.points ?? points;
    pointsPerClick = data.pointsPerClick ?? pointsPerClick;
    pointsPerSecond = data.pointsPerSecond ?? pointsPerSecond;
    if (Array.isArray(data.achievements)) {
      data.achievements.forEach(id => unlockedAchievements.add(id));
    }
    if (Array.isArray(data.upgrades)) {
      data.upgrades.forEach((cost, i) => {
        if (upgrades[i]) upgrades[i].cost = cost;
      });
    }
    if (data.themeDark) document.body.classList.add('dark');

    updatePoints();
    renderUpgrades();
    renderAchievements();
  } catch (e) {
    console.warn('Save corrompido, iniciando novo jogo.', e);
  }
}

loadGame();
setInterval(saveGame, 5000);
