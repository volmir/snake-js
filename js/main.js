'use strict';

class SnakeGame {
    constructor(model, view, timers = window, speed = 500) {
        this.model = model;
        this.view = view;
        this.timers = timers;
        this.speed = speed;
        this.timer = null;
        this.view.render(this.model);
    }

    start() {
        this.stopTimer();
        this.model.start();
        this.render();
    }

    stopTimer() {
        if (this.timer !== null) {
            this.timers.clearInterval(this.timer);
            this.timer = null;
        }
    }

    render() {
        this.view.render(this.model);
        if (this.model.status === 'play') {
            if (this.timer === null) {
                this.timer = this.timers.setInterval(() => {
                    this.model.step();
                    this.render();
                }, this.speed);
            }
        } else {
            this.stopTimer();
        }
    }

    keyDown(event) {
        const key = event.key;
        const directions = {ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right'};
        const direction = Object.prototype.hasOwnProperty.call(directions, key) ? directions[key] : null;
        const space = key === ' ' || key === 'Spacebar';
        if (direction || space) {
            event.preventDefault();
        }
        if (event.repeat && (space || key === 'Escape')) {
            return;
        }
        if (this.model.status === 'startup') {
            this.start();
        } else if ((this.model.status === 'game over' || this.model.status === 'won') && space) {
            this.start();
            return;
        } else if (space || key === 'Escape') {
            this.model.togglePause();
            this.render();
            return;
        }
        if (direction) {
            this.model.turn(direction);
        }
    }

    click() {
        if (this.model.status === 'startup') {
            this.start();
        } else if (this.model.status === 'pause') {
            this.model.togglePause();
            this.render();
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('snakeField');
    if (!canvas) {
        return;
    }
    const view = new SnakeView(canvas);
    const model = new SnakeModel(Math.floor(canvas.width / view.blockSize),
        Math.floor(canvas.height / view.blockSize));
    const game = new SnakeGame(model, view);
    window.addEventListener('keydown', event => game.keyDown(event));
    canvas.addEventListener('click', () => game.click());
});
