const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const WORLD_SIZE = 1024;

const game = {
    player: null,
    enemies: [],
    projectiles: [],
    particles: [],
    map: window.gameMap,
    keys: {},
    mouse: { x: 0, y: 0 },
    camera: { x: 0, y: 0, target: null },
    score: 0,
    gameOver: false
};

canvas.width = WORLD_SIZE;
canvas.height = WORLD_SIZE;

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    game.mouse.x = e.clientX - rect.left;
    game.mouse.y = e.clientY - rect.top;
});

canvas.addEventListener('click', () => {
    if (game.player) game.player.shoot(game.mouse.x, game.mouse.y);
});

document.addEventListener('keydown', (e) => game.keys[e.key.toLowerCase()] = true);
document.addEventListener('keyup', (e) => game.keys[e.key.toLowerCase()] = false);

function updateCamera() {
    if (game.player) {
        game.camera.x = game.player.x - canvas.width / 2;
        game.camera.y = game.player.y - canvas.height / 2;
        game.camera.x = Math.max(0, Math.min(game.camera.x, WORLD_SIZE - canvas.width));
        game.camera.y = Math.max(0, Math.min(game.camera.y, WORLD_SIZE - canvas.height));
    }
}

function gameLoop() {
    ctx.save();
    ctx.translate(-game.camera.x, -game.camera.y);

    // Update
    updateCamera();
    if (!game.gameOver) {
        if (game.player) game.player.update(game.keys, game.map);
        game.enemies.forEach(e => e.aiUpdate(game.player));
        // Filter dead enemies
        game.enemies = game.enemies.filter(e => e.health > 0);
        updateProjectiles();
        updateParticles();

        // Spawn enemy if none
        if (game.enemies.length === 0) {
            game.enemies.push(createAI());
        }
        // Check player death
        if (game.player.health <= 0) {
            game.gameOver = true;
        }
    }

    // Render
    ctx.clearRect(0, 0, WORLD_SIZE, WORLD_SIZE);
    game.map.render(ctx);
    game.enemies.forEach(e => e.render(ctx));
    if (game.player) game.player.render(ctx);
    renderProjectiles(ctx);
    renderParticles(ctx);

    ctx.restore();
    updateUI();

    requestAnimationFrame(gameLoop);
}

function initGame() {
    game.player = new Brawler('player', 512, 512);
    gameLoop();
}

game.projectiles = [];

function updateProjectiles() {
    for (let i = game.projectiles.length - 1; i >= 0; i--) {
        const p = game.projectiles[i];
        p.update();
        if (p.life <= 0 || outOfBounds(p)) {
            game.projectiles.splice(i, 1);
            continue;
        }
        // Collision with enemies
        game.enemies.forEach((e) => {
            if (collides(p, e)) {
                e.takeDamage(p.damage);
                game.projectiles.splice(i, 1);
                createExplosion(p.x, p.y);
                return;
            }
        });
        // Player projectiles don't hit self, but enemy proj hit player
        if (p.owner !== game.player && game.player && collides(p, game.player)) {
            game.player.takeDamage(p.damage);
            game.projectiles.splice(i, 1);
            createExplosion(p.x, p.y);
            return;
        }
    }
}

function renderProjectiles(ctx) {
    game.projectiles.forEach(p => p.render(ctx));
}

// Placeholder functions
function outOfBounds(obj) {
    return obj.x < 0 || obj.x > WORLD_SIZE || obj.y < 0 || obj.y > WORLD_SIZE;
}

function collides(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    return dist < a.radius + b.radius;
}

game.particles = [];

function createExplosion(x, y) {
    for (let i = 0; i < 10; i++) {
        game.particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 200,
            vy: (Math.random() - 0.5) * 200,
            life: 0.5,
            color: '#ffaa00'
        });
    }
}

function updateParticles() {
    for (let i = game.particles.length - 1; i >= 0; i--) {
        const p = game.particles[i];
        p.x += p.vx / 60;
        p.y += p.vy / 60;
        p.life -= 1/60;
        if (p.life <= 0) game.particles.splice(i, 1);
    }
}

function renderParticles(ctx) {
    game.particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.life / 0.5;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

function updateUI() {
    document.getElementById('healthBar').textContent = `Health: ${game.player ? game.player.health : 0}`;
    document.getElementById('score').textContent = `Score: ${game.score}`;
    document.getElementById('ammo').textContent = 'Ammo: ∞';
}

initGame();

