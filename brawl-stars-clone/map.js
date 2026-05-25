class Map {
    constructor() {
        this.walls = [];
        this.bushes = [];
        // Simple walls
        this.walls = [
            {x: 100, y: 100, w: 50, h: 800},
            {x: 874, y: 100, w: 50, h: 800},
            {x: 200, y: 100, w: 600, h: 50},
            {x: 200, y: 874, w: 600, h: 50},
            // Obstacles
            {x: 400, y: 400, w: 100, h: 100},
            {x: 524, y: 400, w: 100, h: 100}
        ];
        this.bushes = [
            {x: 300, y: 200, radius: 30},
            {x: 700, y: 700, radius: 30}
        ];
    }

    render(ctx) {
        // Ground
        const gradient = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
        gradient.addColorStop(0, '#90ee90');
        gradient.addColorStop(1, '#228b22');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1024, 1024);

        // Walls (gray)
        ctx.fillStyle = '#666';
        this.walls.forEach(wall => {
            ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
        });

        // Bushes (green/dark)
        ctx.fillStyle = '#006400';
        this.bushes.forEach(bush => {
            ctx.beginPath();
            ctx.arc(bush.x, bush.y, bush.radius, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    collidesWithWall(x, y, radius) {
        for (let wall of this.walls) {
            if (x + radius > wall.x && x - radius < wall.x + wall.w &&
                y + radius > wall.y && y - radius < wall.y + wall.h) {
                return true;
            }
        }
        return false;
    }
}

window.gameMap = new Map();

