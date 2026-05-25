function createAI() {
    const side = Math.random() < 0.5 ? 100 : 924;
    return new Brawler('ai', side, Math.random() * 400 + 200);
}

Brawler.prototype.aiUpdate = function(player) {
    if (this.health <= 0) return;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx*dx + dy*dy);

    if (dist > 100) {
        // Move towards player
        const speed = this.speed / 60;
        this.x += (dx / dist) * speed;
        this.y += (dy / dist) * speed;
    }

    // Shoot if close
    if (dist < 200 && Math.random() < 0.02) {
        this.shoot(player.x, player.y);
    }

    // Avoid walls
    if (game.map.collidesWithWall(this.x, this.y, this.radius)) {
        this.x -= (dx / dist) * 10;
        this.y -= (dy / dist) * 10;
    }
};

// Override enemy update in game.js context
// Will be called as e.update(game.player) which passes player

