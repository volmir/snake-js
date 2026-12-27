'use strict';

class SnakeView {
    constructor(canvas, blockSize = 25) {
        this.canvas = canvas;
        this.context = canvas.getContext('2d');
        this.blockSize = blockSize;
    }

    render(model) {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (model.status === 'startup') {
            this.overlay();
            this.text('SNAKE', -86, 'bold 30px Verdana,sans-serif');
            this.text('Collect apples and avoid walls and your own tail.', -42, '16px Verdana,sans-serif');
            this.text('Fill the field to win.', -16, '16px Verdana,sans-serif');
            this.text('Arrow keys: move  |  Space / Esc: pause or resume', 20, '16px Verdana,sans-serif');
            this.text('Press any key or click to start', 65, 'bold 18px Verdana,sans-serif');
            return;
        }

        if (model.status === 'game over' || model.status === 'won') {
            this.overlay();
            this.text(model.status === 'won' ? 'You win!' : 'Game Over', -50,
                'bold 30px Verdana,sans-serif', true);
            this.text('Your result: ' + model.score, -15, 'bold 18px Verdana,sans-serif');
            this.text('Press "Space" to start a new game', 35, '15px Verdana,sans-serif');
            return;
        }

        if (model.apple !== null) {
            this.block(model.apple, 'rgb(255,34,30)');
        }
        model.body.forEach((cell, index) => {
            this.block(cell, 'rgb(0,38,255)', index === 0);
        });

        if (model.status === 'pause') {
            this.overlay();
            this.text('Paused', -15, 'bold 30px Verdana,sans-serif', true);
        }
    }

    block(cell, color, isHead = false) {
        const size = this.blockSize;
        const ctx = this.context;
        ctx.fillStyle = color;
        ctx.fillRect(cell.x * size + 1, cell.y * size + 1, size - 2, size - 2);
        if (isHead) {
            const padding = Math.round(size / 4);
            ctx.fillStyle = 'rgb(128,149,255)';
            ctx.fillRect(cell.x * size + padding, cell.y * size + padding, padding * 2, padding * 2);
        }
    }

    overlay() {
        const ctx = this.context;
        ctx.fillStyle = 'rgba(100,150,185,0.3)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    text(value, offsetY, font, outline = false) {
        const ctx = this.context;
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'black';
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        const x = this.canvas.width / 2;
        const y = this.canvas.height / 2 + offsetY;
        if (outline) {
            ctx.strokeText(value, x, y);
        } else {
            ctx.fillText(value, x, y);
        }
    }
}
