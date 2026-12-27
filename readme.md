# SnakeJS

A small implementation of the classic Snake game, written in vanilla JavaScript
with HTML5 Canvas. Originally created in January 2018.

## Play

[Play online on GitHub Pages](https://volmir.github.io/snake-js/).

Alternatively, clone the repository and open `index.html` in your browser:

```sh
git clone https://github.com/volmir/snake-js.git
cd snake-js
```

No build step, packages, server or framework is required.

### Controls

- **Any key** or click the canvas: start the game.
- **Arrow keys**: change direction.
- **Space / Escape**: pause or resume. Clicking the paused canvas also resumes.
- **Space** after a loss or victory: start a new game.

Collect red apples to grow. Avoid walls and your own body. Fill the entire board to win.
The game accepts one perpendicular turn per movement tick.

## Screenshots

![Startup screen and controls](docs/browser-start.jpg)

![Gameplay](docs/gameplay.png)

The startup image is a screenshot of the published game in Chrome. The gameplay example is rendered directly using the Canvas view. [Browser gameplay screenshot](docs/browser-gameplay.jpg).

## Implementation

- `js/snake-model.js` — discrete game state, movement, collision detection, scoring
  and apple placement; independent of the DOM.
- `js/snake.js` — Canvas rendering.
- `js/main.js` — keyboard/mouse handling and the game timer.

## Tests

Open [tests/index.html](tests/index.html) in a browser to run the test suite.
The [online test runner](https://volmir.github.io/snake-js/tests/) is available as well. No Node.js, npm or external test library is required.

Tests cover startup, movement in all directions, rapid turns, all four walls,
self-collisions, safely entering the vacated tail cell, apple placement, growth,
scoring, victory, pause/resume, restarting and timer lifecycle. A deterministic
random function and fake timers make the scenarios reproducible. Rendering smoke
tests exercise the Canvas view. Results are shown in the page.

## License

[MIT](LICENSE)
