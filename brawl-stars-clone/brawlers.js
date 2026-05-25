class Brawler {
    constructor(id, x, y) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.radius = 25;
        this.health = 100;
        this.maxHealth = 100;
        this.speed = 200; // pixels/sec
        this.lastShot = 0;
        this.shootCooldown = 0.5; // sec
        this.color = id === 'player' ? '#00ff00' : '#ff0000';
        this.angle = 0;
    }

    update(keys, map) {
        if (this.health <= 0) return;

        const dt = 1/60;
        let dx = 0, dy = 0;
        if (keys) {
            if (keys.w) dy -= this.speed * dt;
            if (keys.s) dy += this.speed * dt;
            if (keys.a) dx -= this.speed * dt;
            if (keys.d) dx += this.speed * dt;

            const len = Math.sqrt(dx*dx + dy*dy);
            if (len > 0) {
                dx = (dx / len) * this.speed * dt;
                dy = (dy / len) * this.speed * dt;
            }
        }

        const newX = this.x + dx;
        const newY = this.y + dy;
        if (!map.collidesWithWall(newX, newY, this.radius)) {
            this.x = newX;
            this.y = newY;
        }
        this.x = Math.max(this.radius, Math.min(1024 - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(1024 - this.radius, this.y));
    }

    shoot(tx, ty) {
        const now = performance.now() / 1000;
        if (now - this.lastShot < this.shootCooldown) return;

        const dx = tx - this.x;
        const dy = ty - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const vx = (dx / dist) * 400;
        const vy = (dy / dist) * 400;

        game.projectiles.push(new Projectile(this.x, this.y, vx, vy, 20, this.color, this));
        this.lastShot = now;
    }

    takeDamage(dmg) {
        this.health -= dmg;
        if (this.health <= 0) {
            game.score += 100;
            // Remove enemy
        }
    }

    render(ctx) {
        // Body
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Health bar
        const barWidth = this.radius * 1.5;
        const barHeight = 6;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(-barWidth/2, -this.radius - 15, barWidth, barHeight);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(-barWidth/2, -this.radius - 15, (this.health / this.maxHealth) * barWidth, barHeight);

        ctx.restore();
    }
}

class Projectile {
    constructor(x, y, vx, vy, damage, color, owner) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.radius = 5;
        this.damage = damage;
        this.life = 2; // sec
        this.color = color;
        this.owner = owner;
        this.startTime = performance.now() / 1000;
    }

    update() {
        this.x += this.vx / 60;
        this.y += this.vy / 60;
        this.life -= 1/60;
    }

    render(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

