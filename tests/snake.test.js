'use strict';

(() => {
    const tests = [];
    function test(name, fn) { tests.push({name, fn}); }
    function equal(actual, expected) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            throw new Error('Expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
        }
    }
    function ok(value, message = 'Expected truthy value') {
        if (!value) throw new Error(message);
    }
    function playing(random = () => 0) {
        const model = new SnakeModel(32, 16, random);
        model.start();
        return model;
    }
    function key(game, value, repeat = false) {
        let prevented = false;
        game.keyDown({key: value, repeat, preventDefault() { prevented = true; }});
        return prevented;
    }
    function setup() {
        const active = new Map();
        let id = 0;
        const timers = {
            setInterval(fn, ms) { equal(ms, 500); active.set(++id, fn); return id; },
            clearInterval(timer) { active.delete(timer); }
        };
        const model = new SnakeModel(32, 16, () => 0);
        const canvas = document.getElementById('testCanvas');
        const game = new SnakeGame(model, new SnakeView(canvas), timers);
        return {model, game, active, tick() { [...active.values()].forEach(fn => fn()); }};
    }
    function location(model, body, direction = 'left', apple = {x: 0, y: 0}) {
        model.body = body.map(([x, y]) => ({x, y}));
        model.direction = direction;
        model.pendingDirection = null;
        model.apple = apple;
    }

    test('Initial state and field size', () => {
        const model = new SnakeModel();
        equal([model.status, model.width, model.height, model.score], ['startup', 32, 16, 0]);
        equal(model.body, []);
    });
    test('Canvas and model use a 32 × 16 grid of 25-pixel cells', () => {
        const canvas = document.getElementById('testCanvas');
        const view = new SnakeView(canvas);
        const model = new SnakeModel();
        equal([canvas.width, canvas.height], [800, 400]);
        equal([model.width * view.blockSize, model.height * view.blockSize], [canvas.width, canvas.height]);
    });
    test('Start creates three unique segments and resets score', () => {
        const model = playing();
        equal(model.body, [{x:16,y:8},{x:17,y:8},{x:18,y:8}]);
        equal([model.status, model.direction, model.score], ['play','left',0]);
    });
    test('Step does nothing at startup', () => {
        const model = new SnakeModel(); model.step(); equal(model.body, []);
    });
    test('Straight movement preserves length and moves the tail', () => {
        const model = playing(); model.step();
        equal(model.body, [{x:15,y:8},{x:16,y:8},{x:17,y:8}]);
    });
    for (const [direction, delta, startDirection] of [
        ['up',[0,-1],'left'], ['down',[0,1],'left'],
        ['left',[-1,0],'up'], ['right',[1,0],'up']
    ]) {
        test('Turn ' + direction, () => {
            const model = playing();
            location(model, startDirection === 'left' ? [[10,6],[11,6],[12,6]] : [[10,6],[10,7],[10,8]], startDirection);
            ok(model.turn(direction)); model.step();
            equal(model.body[0], {x:10+delta[0],y:6+delta[1]});
        });
    }
    for (const [from, to] of [['left','right'],['right','left'],['up','down'],['down','up']]) {
        test('Reject reversal ' + from + ' → ' + to, () => {
            const model = playing(); model.direction = from;
            equal(model.turn(to), false);
            equal(model.pendingDirection, null);
        });
    }
    test('One accepted turn per tick prevents rapid reversal', () => {
        const model = playing();
        ok(model.turn('up')); equal(model.turn('right'), false);
        model.step(); equal([model.status, model.body[0]], ['play',{x:16,y:7}]);
        ok(model.turn('right')); model.step(); equal(model.body[0],{x:17,y:7});
    });
    test('Invalid direction and repeated same direction are ignored', () => {
        const model = playing();
        equal(model.turn('invalid'), false); equal(model.turn('left'), false);
        equal(model.turn('toString'), false);
    });
    for (const [direction, body] of [
        ['left',[[0,5],[1,5],[2,5]]], ['right',[[31,5],[30,5],[29,5]]],
        ['up',[[5,0],[5,1],[5,2]]], ['down',[[5,15],[5,14],[5,13]]]
    ]) {
        test('Collision with ' + direction + ' wall', () => {
            const model = playing(); location(model, body, direction);
            const before = JSON.stringify(model.body); model.step();
            equal(model.status,'game over'); equal(JSON.stringify(model.body),before);
        });
    }
    test('Collision with body ends game', () => {
        const model = playing();
        location(model, [[2,2],[2,3],[1,3],[1,2],[1,1]]);
        model.step(); equal(model.status,'game over');
    });
    test('Moving into the tail cell that is vacated is legal', () => {
        const model = playing();
        location(model, [[2,2],[2,3],[1,3],[1,2]]);
        model.step(); equal(model.status,'play'); equal(model.body[0],{x:1,y:2});
    });
    test('Apple never occupies a body cell: all 509 free-cell choices', () => {
        let fraction = 0;
        const model = playing(() => fraction);
        const seen = new Set();
        for (let i = 0; i < 509; i++) {
            fraction = (i + 0.5) / 509; model.placeApple();
            ok(!model.body.some(cell => SnakeModel.sameCell(cell, model.apple)));
            seen.add(model.apple.x + ',' + model.apple.y);
        }
        equal(seen.size,509);
    });
    test('Eating increases score and retains the original tail', () => {
        const model = playing(); model.apple = {x:15,y:8}; model.step();
        equal(model.score,1);
        equal(model.body,[{x:15,y:8},{x:16,y:8},{x:17,y:8},{x:18,y:8}]);
        ok(!model.body.some(cell => SnakeModel.sameCell(cell,model.apple)));
    });
    test('A fatal collision cannot change score or apple', () => {
        const model = playing();
        location(model, [[2,2],[2,3],[1,3],[1,2],[1,1]], 'left', {x:1,y:2});
        model.step(); equal([model.status,model.score,model.apple],['game over',0,{x:1,y:2}]);
        model.step(); equal(model.score,0);
    });
    test('Last free cell produces victory; no infinite apple placement', () => {
        const model = new SnakeModel(4,1,() => 0); model.start();
        equal(model.apple,{x:0,y:0}); model.step();
        equal([model.status,model.score,model.body.length,model.apple],['won',1,4,null]);
        model.step(); equal(model.score,1);
    });
    test('A field filled at start is already won', () => {
        const model = new SnakeModel(3,1); model.start();
        equal([model.status,model.apple],['won',null]);
    });
    test('Pause freezes movement and rejects direction changes', () => {
        const model = playing(); const before = JSON.stringify(model.body);
        model.togglePause(); model.step();
        equal(model.turn('up'),false); equal(model.turn('right'),false);
        equal(JSON.stringify(model.body),before);
        model.togglePause(); model.step(); equal(model.body[0],{x:15,y:8});
    });
    test('Restart resets score, body, and pending direction', () => {
        const model = playing(); model.apple = {x:15,y:8}; model.step();
        model.turn('up'); model.start();
        equal([model.score,model.body.length,model.direction,model.pendingDirection],[0,3,'left',null]);
    });
    test('Keyboard startup creates exactly one timer; arrow prevents scrolling', () => {
        const {game,model,active} = setup();
        equal(active.size,0); ok(key(game,'ArrowUp'));
        equal([model.status,active.size,model.pendingDirection],['play',1,'up']);
    });
    test('Mouse starts and resumes game', () => {
        const {game,model,active} = setup(); game.click();
        equal([model.status,active.size],['play',1]); key(game,'Escape');
        equal([model.status,active.size],['pause',0]); game.click();
        equal([model.status,active.size],['play',1]);
    });
    test('Pause removes timer; resume creates a fresh timer', () => {
        const {game,model,active,tick} = setup(); key(game,' ');
        const first = [...active.keys()][0]; key(game,' ');
        equal(active.size,0); tick(); equal(model.body[0],{x:16,y:8});
        key(game,' '); equal(active.size,1); ok([...active.keys()][0] !== first);
        tick(); equal(model.body[0],{x:15,y:8});
    });
    test('Holding pause key does not toggle repeatedly', () => {
        const {game,model} = setup(); key(game,' '); key(game,' ',true);
        equal(model.status,'play'); key(game,'Escape'); key(game,'Escape',true);
        equal(model.status,'pause');
    });
    test('Game over stops timer and Space starts one new timer', () => {
        const {game,model,active,tick} = setup(); game.click();
        for(let i=0;i<17;i++) tick();
        equal([model.status,active.size],['game over',0]); key(game,' ');
        equal([model.status,active.size,model.score],['play',1,0]);
    });
    test('Startup screen explains rules, controls and how to start', () => {
        const view = new SnakeView(document.getElementById('testCanvas'));
        const labels = [];
        const originalText = view.text.bind(view);
        view.text = (text, ...args) => { labels.push(text); originalText(text, ...args); };
        view.render(new SnakeModel());
        for (const phrase of ['Collect apples', 'Fill the field to win', 'Arrow keys', 'Space / Esc', 'click to start']) {
            ok(labels.some(label => label.includes(phrase)), 'Missing startup instruction: ' + phrase);
        }
    });
    test('View renders startup, play, pause, defeat and victory', () => {
        const canvas = document.getElementById('testCanvas');
        const view = new SnakeView(canvas);
        const model = new SnakeModel();
        for (const status of ['startup','play','pause','game over','won']) {
            model.status = status; view.render(model);
        }
    });

    let passed = 0;
    const list = document.getElementById('results');
    for (const {name, fn} of tests) {
        const row = document.createElement('li');
        try {
            fn(); passed++;
            row.className = 'pass'; row.textContent = 'PASS — ' + name;
        } catch (error) {
            row.className = 'fail'; row.textContent = 'FAIL — ' + name + ': ' + error.message;
        }
        list.appendChild(row);
    }
    const failed = tests.length - passed;
    window.snakeTestResult = {total: tests.length, passed, failed};
    const summary = document.getElementById('summary');
    summary.textContent = passed + '/' + tests.length + ' passed; ' + failed + ' failed';
    summary.className = failed ? 'fail' : 'pass';
    document.title = (failed ? 'FAIL' : 'PASS') + ' — SnakeJS tests';
})();
