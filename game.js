function gameCoinDelta(type) {
  return type === 'danger' ? -1 : 1;
}

function isGameCoinCollected(player, coin, coinRadius = 24) {
  const closestX = Math.max(player.x - player.halfWidth, Math.min(coin.x, player.x + player.halfWidth));
  const closestY = Math.max(player.y - player.halfHeight, Math.min(coin.y, player.y + player.halfHeight));
  return Math.hypot(coin.x - closestX, coin.y - closestY) <= coinRadius;
}

function isGameCollision(player, obstacle, canvasHeight = 520, edgePadding = 16) {
  const { x, y, halfWidth, halfHeight } = player;
  if (y - halfHeight <= edgePadding || y + halfHeight >= canvasHeight - edgePadding) return true;
  if (!obstacle) return false;
  const horizontalOverlap = x + halfWidth > obstacle.x && x - halfWidth < obstacle.x + obstacle.width;
  if (!horizontalOverlap) return false;
  const gapTop = obstacle.gapY - obstacle.gapSize / 2;
  const gapBottom = obstacle.gapY + obstacle.gapSize / 2;
  return y - halfHeight < gapTop || y + halfHeight > gapBottom;
}

function mountGame() {
  const canvas = document.querySelector('#starty-game');
  const context = canvas.getContext('2d');
  const startButton = document.querySelector('#game-start');
  const flapButton = document.querySelector('#game-flap');
  const scoreNode = document.querySelector('#game-score');
  const message = document.querySelector('#game-message');
  const robotImage = new Image();
  const coinImage = new Image();
  const dangerCoinImage = new Image();
  const pillarImage = new Image();
  const backgroundImage = new Image();
  robotImage.src = './assets/game-robot-cape-2d.webp';
  coinImage.src = './assets/starty-coin-2d.webp';
  dangerCoinImage.src = './assets/game-coin-danger.webp';
  pillarImage.src = './assets/game-stone-pillar.webp';
  backgroundImage.src = './assets/game-sky-background.jpg';
  const world = { running: false, score: 0, green: 0, red: 0, runId: null, robotY: 250, velocity: 0, obstacles: [], spawnIn: .7, spawnCount: 0, lastTime: 0, frame: 0 };

  function showMessage(title, copy, visible = true) {
    message.innerHTML = `<strong>${title}</strong><span>${copy}</span>`;
    message.classList.toggle('hidden', !visible);
  }

  function resetWorld() {
    world.score = 0;
    world.green = 0;
    world.red = 0;
    world.robotY = 250;
    world.velocity = 0;
    world.obstacles = [];
    world.spawnIn = .8;
    world.spawnCount = 0;
    world.lastTime = 0;
    scoreNode.textContent = '0';
  }


  const best = document.querySelector('#best');
  try { best.textContent = Number(localStorage.getItem('starty-flight-best')) || 0; } catch {}
  function flap() {
    if (!world.running) {
      resetWorld();
      world.running = true;
      startButton.disabled = true;
      startButton.textContent = 'Идёт полёт';
      showMessage('', '', false);
    }
    world.velocity = -500;
  }
  function finish() {
    world.running = false;
    startButton.disabled = false;
    startButton.textContent = 'Играть ещё';
    if (world.score > Number(best.textContent)) {
      best.textContent = String(world.score);
      try { localStorage.setItem('starty-flight-best', best.textContent); } catch {}
    }
    showMessage('Полёт завершён', 'Очки: ' + world.score + ' · Зелёных: ' + world.green + ' · Красных: ' + world.red);
  }
  function spawnObstacle() {
    const gapSize = Math.max(238, 258 - world.spawnCount * 1.2);
    const safeMargin = gapSize / 2 + 34;
    const gapY = safeMargin + Math.random() * (520 - safeMargin * 2);
    const coinType = world.spawnCount % 4 === 1 ? 'danger' : 'reward';
    const dangerOffset = world.spawnCount % 2 ? -88 : 88;
    world.spawnCount += 1;
    world.obstacles.push({ x: 1010, width: 92, gapY, gapSize, coinY: coinType === 'danger' ? gapY + dangerOffset : gapY, coinTaken: false, coinType });
  }

  const playerX = () => 210;

  function update(delta) {
    if (!world.running) return;
    world.velocity += 1420 * delta;
    world.robotY += world.velocity * delta;
    world.spawnIn -= delta;
    if (world.spawnIn <= 0) {
      spawnObstacle();
      world.spawnIn = 1.2;
    }
    for (const obstacle of world.obstacles) {
      obstacle.x -= 245 * delta;
      const coinX = obstacle.x + obstacle.width / 2;
      if (!obstacle.coinTaken && isGameCoinCollected({ x: playerX(), y: world.robotY, halfWidth: 34, halfHeight: 22 }, { x: coinX, y: obstacle.coinY })) {
        obstacle.coinTaken = true;
        if (obstacle.coinType === 'danger') world.red += 1;
        else world.green += 1;
        world.score += gameCoinDelta(obstacle.coinType);
        scoreNode.textContent = String(world.score);
      }
      if (isGameCollision({ x: playerX(), y: world.robotY, halfWidth: 26, halfHeight: 20 }, obstacle)) {
        finish();
        return;
      }
    }
    world.obstacles = world.obstacles.filter(item => item.x > -120);
    if (isGameCollision({ x: playerX(), y: world.robotY, halfWidth: 26, halfHeight: 20 }, null)) finish();
  }

  function drawGate(x, width, gapY, gapSize) {
    const topHeight = gapY - gapSize / 2;
    const bottomY = gapY + gapSize / 2;
    if (pillarImage.complete && pillarImage.naturalWidth) {
      context.drawImage(pillarImage, x - 18, -8, width + 36, topHeight + 8);
      context.drawImage(pillarImage, x - 18, bottomY, width + 36, 528 - bottomY);
    } else {
      context.fillStyle = '#445371';
      context.fillRect(x, 0, width, topHeight);
      context.fillRect(x, bottomY, width, 520 - bottomY);
    }
  }

  function draw() {
    if (backgroundImage.complete && backgroundImage.naturalWidth) context.drawImage(backgroundImage, 0, 0, 960, 520);
    else { context.fillStyle = '#242b80'; context.fillRect(0, 0, 960, 520); }
    context.fillStyle = 'rgba(10,13,56,.16)';
    context.fillRect(0, 0, 960, 520);
    for (const obstacle of world.obstacles) {
      drawGate(obstacle.x, obstacle.width, obstacle.gapY, obstacle.gapSize);
      if (!obstacle.coinTaken) {
        const currentCoin = obstacle.coinType === 'danger' ? dangerCoinImage : coinImage;
        if (currentCoin.complete && currentCoin.naturalWidth) context.drawImage(currentCoin, obstacle.x + obstacle.width / 2 - 24, obstacle.coinY - 24, 48, 48);
        else { context.fillStyle = '#79eb11'; context.beginPath(); context.arc(obstacle.x + obstacle.width / 2, obstacle.coinY, 22, 0, Math.PI * 2); context.fill(); }
      }
    }
    context.save();
    context.translate(playerX(), world.robotY);
    context.rotate(Math.max(-.28, Math.min(.38, world.velocity / 1400)));
    if (robotImage.complete && robotImage.naturalWidth) context.drawImage(robotImage, -56, -38, 112, 75);
    context.restore();
    context.fillStyle = 'rgba(255,255,255,.7)';
    context.font = '700 18px Jura, sans-serif';
    context.fillText('Зелёная +1  ·  Красная −1', 28, 38);
  }

  function frame(time) {
    const delta = world.lastTime ? Math.min(.033, (time - world.lastTime) / 1000) : 0;
    world.lastTime = time;
    world.frame += 1;
    update(delta);
    draw();
    world.animation = requestAnimationFrame(frame);
  }

  function onKey(event) {
    if (event.code !== 'Space' || event.target.closest('a') || event.repeat) return;
    event.preventDefault();
    flap();
  }
  startButton.addEventListener('click', flap);
  flapButton.addEventListener('click', flap);
  canvas.addEventListener('pointerdown', flap);
  window.addEventListener('keydown', onKey);
  world.animation = requestAnimationFrame(frame);
}
mountGame();
