function createCreditSpotlight(canvas, phrases, isContent) {
    const context = canvas.getContext("2d");
    if (!context) return null;

    const desktop = matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const lineHeight = 19;
    const radius = 80;
    const spotSize = radius * 2;
    const baseTile = document.createElement("canvas");
    const orangeTile = document.createElement("canvas");
    const light = document.createElement("canvas");
    const lightContext = light.getContext("2d");
    const words = [];
    const highlights = new Map();
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, opacity: 0, inside: false };
    let drag;
    let width;
    let height;
    let pixelRatio;
    let period;
    let visible = false;
    let frame;
    let lastFrame;
    let lastPaint = -Infinity;
    let time = 0;

    const canInteract = () => visible && desktop.matches && !reduced.matches && !document.hidden;
    const rowOrigin = (row) => (row * 83.19) % period + (row % 2 ? 1 : -1) * time * .002;
    const modulo = (value, size) => ((value % size) + size) % size;

    function prepareTiles() {
        const font = `400 13px ${getComputedStyle(canvas).fontFamily}`;
        context.font = font;
        const space = context.measureText(" ").width;
        period = 0;
        words.length = 0;
        for (const phrase of phrases) {
            const metrics = context.measureText(phrase);
            words.push({ phrase, start: period, width: metrics.width,
                ascent: metrics.actualBoundingBoxAscent, descent: metrics.actualBoundingBoxDescent });
            period += metrics.width + space;
        }
        const accent = getComputedStyle(canvas).getPropertyValue("--accent-color").trim();
        for (const [tile, color] of [[baseTile, "#0B0B0B"], [orangeTile, accent]]) {
            tile.width = Math.ceil(period * pixelRatio);
            tile.height = lineHeight * pixelRatio;
            const brush = tile.getContext("2d");
            brush.scale(pixelRatio, pixelRatio);
            brush.font = font;
            brush.fillStyle = color;
            for (const word of words) brush.fillText(word.phrase, word.start, 14);
        }
    }

    function drawRows(brush, tile, left, top, areaWidth, areaHeight) {
        const firstRow = Math.max(0, Math.floor(top / lineHeight));
        const lastRow = Math.min(Math.ceil(height / lineHeight), Math.ceil((top + areaHeight) / lineHeight));
        for (let row = firstRow; row < lastRow; row++) {
            const start = left - modulo(left - rowOrigin(row), period);
            for (let x = start; x < left + areaWidth; x += period) {
                brush.drawImage(tile, 0, 0, period * pixelRatio, tile.height,
                    x - left, row * lineHeight - top, period, lineHeight);
            }
        }
    }

    function drawLight() {
        if (pointer.opacity < .002) return;

        const x = pointer.x - radius;
        const y = pointer.y - radius;
        lightContext.clearRect(0, 0, spotSize, spotSize);
        drawRows(lightContext, orangeTile, x, y, spotSize, spotSize);
        lightContext.globalCompositeOperation = "destination-in";
        lightContext.fillRect(0, 0, spotSize, spotSize);
        lightContext.globalCompositeOperation = "source-over";
        context.globalAlpha = pointer.opacity * .5;
        context.drawImage(light, x, y, spotSize, spotSize);
        context.globalAlpha = 1;
    }

    function drawHighlights() {
        for (const [key, hit] of highlights) {
            const elapsed = time - hit.start;
            if (elapsed >= 2750) {
                highlights.delete(key);
                continue;
            }
            const intensity = elapsed < 150 ? hit.from + (1 - hit.from) * elapsed / 150
                : elapsed < 1150 ? 1 : (1 - (elapsed - 1150) / 1600) ** 2;
            hit.intensity = intensity;
            const word = words[hit.word];
            if (!word) continue;
            const x = rowOrigin(hit.row) + hit.tile * period + word.start;
            context.globalAlpha = intensity;
            context.drawImage(orangeTile, word.start * pixelRatio, 0, word.width * pixelRatio,
                orangeTile.height, x, hit.row * lineHeight, word.width, lineHeight);
        }
        context.globalAlpha = 1;
    }

    function paint() {
        context.clearRect(0, 0, width, height);
        drawRows(context, baseTile, 0, 0, width, height);
        if (canInteract()) {
            drawLight();
            drawHighlights();
        }
    }

    function tick(now) {
        frame = undefined;
        const dt = lastFrame === undefined ? 0 : now - lastFrame;
        lastFrame = now;
        time += dt;
        const follow = 1 - Math.exp(-dt / 95);
        const unsettled = Math.hypot(pointer.targetX - pointer.x, pointer.targetY - pointer.y) > .15;
        pointer.x += (pointer.targetX - pointer.x) * follow;
        pointer.y += (pointer.targetY - pointer.y) * follow;
        pointer.opacity = pointer.inside ? 1 - (1 - pointer.opacity) * (1 - follow)
            : Math.max(0, pointer.opacity - dt / 375);
        if (unsettled || highlights.size || now - lastPaint >= 32) {
            paint();
            lastPaint = now;
        }
        if (canInteract()) frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
        if (frame !== undefined) cancelAnimationFrame(frame);
        frame = undefined;
        lastFrame = undefined;
        if (!visible || !period) return;
        paint();
        if (canInteract()) frame = requestAnimationFrame(tick);
    }

    function resize() {
        if (!visible) return;
        width = document.documentElement.clientWidth;
        height = window.innerHeight;
        pixelRatio = Math.max(1, Math.min(2, Math.round(window.devicePixelRatio)));
        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;
        context.scale(pixelRatio, pixelRatio);
        light.width = light.height = spotSize * pixelRatio;
        lightContext.scale(pixelRatio, pixelRatio);
        const gradient = lightContext.createRadialGradient(radius, radius, 0, radius, radius, radius);
        gradient.addColorStop(0, "white");
        gradient.addColorStop(1, "transparent");
        lightContext.fillStyle = gradient;
        prepareTiles();
        syncMotion();
    }

    function hitAt(x, y) {
        if (x < 0 || x >= width || y < 0 || y >= height) return;
        const row = Math.floor(y / lineHeight);
        const offset = x - rowOrigin(row);
        const tile = Math.floor(offset / period);
        const position = offset - tile * period;
        const baselineOffset = y - row * lineHeight - 14;
        const word = words.findIndex((entry) => position >= entry.start && position < entry.start + entry.width
            && baselineOffset >= -entry.ascent && baselineOffset <= entry.descent);
        if (word < 0) return;
        const key = `${row}:${tile}:${word}`;
        if (drag?.lastHit === key || isContent(document.elementFromPoint(x, y), x, y)) return;
        if (drag) drag.lastHit = key;
        const previous = highlights.get(key);
        const from = previous?.intensity ?? 0;
        highlights.set(key, { row, tile, word, from, start: time, intensity: from });
    }

    function release() {
        drag = undefined;
    }

    function leave() {
        pointer.inside = false;
        release();
    }

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || !canInteract()) return;
        const { clientX: x, clientY: y } = event;
        if (!pointer.inside && !pointer.opacity) {
            pointer.x = x;
            pointer.y = y;
        }
        pointer.targetX = x;
        pointer.targetY = y;
        pointer.inside = true;
        if (!drag || !(event.buttons & 1)) {
            release();
            return;
        }
        const steps = Math.max(1, Math.ceil(Math.hypot(x - drag.x, y - drag.y) / 3));
        for (let step = 1; step <= steps; step++) {
            const progress = step / steps;
            hitAt(drag.x + (x - drag.x) * progress, drag.y + (y - drag.y) * progress);
        }
        drag.x = x;
        drag.y = y;
    });

    document.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse" || event.button !== 0 || !canInteract()
            || isContent(event.target, event.clientX, event.clientY)) return;
        event.preventDefault();
        drag = { x: event.clientX, y: event.clientY };
        hitAt(drag.x, drag.y);
    });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", () => {
        leave();
        syncMotion();
    });
    window.addEventListener("resize", resize);
    document.fonts.ready.then(() => {
        if (!visible) return;
        prepareTiles();
        paint();
    });
    for (const query of [desktop, reduced]) query.addEventListener("change", () => {
        leave();
        pointer.opacity = 0;
        highlights.clear();
        syncMotion();
    });

    return {
        setVisible(next) {
            release();
            if (next === visible) return;
            visible = next;
            canvas.hidden = !visible;
            document.body.classList.toggle("has-credit-spotlight", visible);
            if (visible) {
                resize();
            } else {
                leave();
                pointer.opacity = 0;
                highlights.clear();
                syncMotion();
            }
        },
    };
}
