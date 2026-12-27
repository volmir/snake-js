'use strict';

const SNAKE_DIRECTIONS = Object.freeze({
    up: Object.freeze({x: 0, y: -1}),
    down: Object.freeze({x: 0, y: 1}),
    left: Object.freeze({x: -1, y: 0}),
    right: Object.freeze({x: 1, y: 0})
});

class SnakeModel {
    constructor(width = 32, height = 16, random = Math.random) {
        if (!Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 1) {
            throw new RangeError('The field must be at least 3 × 1 cells.');
        }
        this.width = width;
        this.height = height;
        this.random = random;
        this.body = [];
        this.apple = null;
        this.score = 0;
        this.direction = 'left';
        this.pendingDirection = null;
        this.status = 'startup';
    }

    start() {
        const x = Math.min(Math.floor(this.width / 2), this.width - 3);
        const y = Math.floor(this.height / 2);
        this.body = [{x, y}, {x: x + 1, y}, {x: x + 2, y}];
        this.score = 0;
        this.direction = 'left';
        this.pendingDirection = null;
        this.status = 'play';
        this.placeApple();
    }

    turn(direction) {
        if (this.status !== 'play' || this.pendingDirection !== null ||
                !Object.prototype.hasOwnProperty.call(SNAKE_DIRECTIONS, direction)) {
            return false;
        }
        const current = SNAKE_DIRECTIONS[this.direction];
        const next = SNAKE_DIRECTIONS[direction];
        if (current.x * next.x + current.y * next.y !== 0) {
            return false;
        }
        this.pendingDirection = direction;
        return true;
    }

    togglePause() {
        if (this.status === 'play') {
            this.status = 'pause';
        } else if (this.status === 'pause') {
            this.status = 'play';
        }
    }

    step() {
        if (this.status !== 'play') {
            return;
        }

        this.direction = this.pendingDirection || this.direction;
        this.pendingDirection = null;
        const delta = SNAKE_DIRECTIONS[this.direction];
        const head = {x: this.body[0].x + delta.x, y: this.body[0].y + delta.y};
        const eating = this.apple !== null && SnakeModel.sameCell(head, this.apple);

        if (head.x < 0 || head.x >= this.width || head.y < 0 || head.y >= this.height ||
                this.body.some((cell, index) =>
                    (eating || index < this.body.length - 1) && SnakeModel.sameCell(cell, head))) {
            this.status = 'game over';
            return;
        }

        this.body.unshift(head);
        if (eating) {
            this.score++;
            this.placeApple();
        } else {
            this.body.pop();
        }
    }

    placeApple() {
        const occupied = new Set(this.body.map(cell => cell.y * this.width + cell.x));
        const free = [];
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (!occupied.has(y * this.width + x)) {
                    free.push({x, y});
                }
            }
        }

        if (free.length === 0) {
            this.apple = null;
            this.status = 'won';
        } else {
            this.apple = free[Math.floor(this.random() * free.length)];
        }
    }

    static sameCell(a, b) {
        return a.x === b.x && a.y === b.y;
    }
}
