// 공개 가사 앵커만 등록합니다. 빈 줄을 포함한 1부터의 줄 번호를 사용합니다.
// ranges: [줄 번호, 시작 문자 위치, 끝 문자 위치(제외)].
// emphasis가 있으면 팝오버와 도착 화면의 강조에 ranges 대신 사용합니다.
const lyricAnchors = [
    { track: 1, id: "love-01", line: 1, count: 2, ranges: [[1,0,9]] },
    { track: 1, id: "flower-02", line: 60, count: 1, ranges: [[60,0,4]] },
    { track: 1, id: "flower-01", line: 15, count: 1, ranges: [[15,3,5]] },
    { track: 1, id: "clarity-01", line: 24, count: 1, ranges: [[24,0,8]] },
    { track: 2, id: "flower-01", line: 11, count: 1, ranges: [[11,5,8]] },
    { track: 2, id: "flower-02", line: 17, count: 1, ranges: [[17,11,20]], emphasis: [[17,11,17]] },
    { track: 2, id: "night-01", line: 16, count: 1, ranges: [[16,11,21]] },
    { track: 2, id: "eternity-01", line: 32, count: 3, ranges: [[32,0,3],[33,8,17]] },
    { track: 5, id: "flower-02", line: 11, count: 1, ranges: [[11,4,6]] },
    { track: 5, id: "flower-08", line: 26, count: 1, ranges: [[26,0,9]], emphasis: [[26,0,6]] },
    { track: 8, id: "love-01", line: 1, count: 1, ranges: [[1,0,8]] },
    { track: 10, id: "love-01", line: 5, count: 2, ranges: [[5,0,8],[5,9,17]] },
    { track: 10, id: "love-06", line: 23, count: 2, ranges: [[23,0,8],[23,9,17]] },
];

// 각 방향을 개별 등록합니다. 사랑의 발전 C·D·E와 수미상관 A만 양방향입니다.
const lyricRelationships = [
    { relation: "A", from: [10, "love-06"], to: [1, "love-01"] },
    { relation: "A", from: [1, "love-01"], to: [10, "love-06"] },
    { relation: "B", from: [8, "love-01"], to: [1, "love-01"] },
    { relation: "B", from: [10, "love-01"], to: [8, "love-01"] },
    { relation: "C", from: [2, "flower-01"], to: [1, "flower-02"] },
    { relation: "C", from: [1, "flower-02"], to: [2, "flower-01"] },
    { relation: "D", from: [5, "flower-02"], to: [1, "flower-01"] },
    { relation: "D", from: [1, "flower-01"], to: [5, "flower-02"] },
    { relation: "E", from: [5, "flower-08"], to: [2, "flower-02"] },
    { relation: "E", from: [2, "flower-02"], to: [5, "flower-08"] },
    { relation: "G", from: [9, "clarity-01"], to: [1, "clarity-01"] },
    { relation: "H", from: [9, "dizziness-01"], to: [2, "night-01"] },
    { relation: "J", from: [7, "eternity-01"], to: [2, "eternity-01"] },
    { relation: "J", from: [9, "eternity-01"], to: [7, "eternity-01"] },
    { relation: "K", from: [9, "unfinished-01"], to: [7, "unfinished-01"] },
];

function createLyricConnections(tracks, lyricsByCatalog, navigate, loadCover) {
    const body = document.querySelector("#detail-lyrics");
    const section = document.querySelector("#detail-lyrics-section");
    const popover = document.querySelector("#lyric-popover");
    const emphasisLayer = document.createElement("div");
    emphasisLayer.className = "lyric-emphasis-layer";
    emphasisLayer.setAttribute("aria-hidden", "true");
    section.append(emphasisLayer);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sourceLines = tracks.map((track) => track.released && lyricsByCatalog[track.catalog]
        ? lyricsByCatalog[track.catalog].split("\n") : []);
    const anchorKey = (track, id) => track + ":" + id;
    const anchors = new Map(lyricAnchors
        .filter((entry) => sourceLines[entry.track - 1]?.[entry.line - 1]?.trim())
        .map((entry) => [anchorKey(entry.track, entry.id), entry]));
    const neighbors = new Map();
    for (const { relation, from, to } of lyricRelationships) {
        const isAlbumLoop = relation === "A"
            && from[0] === 1 && from[1] === "love-01"
            && to[0] === 10 && to[1] === "love-06";
        const isEarlyRelationship = ["C", "D", "E"].includes(relation)
            && from[0] <= 5 && to[0] <= 5;
        if (to[0] === from[0] || (to[0] > from[0] && !isEarlyRelationship && !isAlbumLoop)) continue;

        const sourceKey = anchorKey(...from);
        if (!neighbors.has(sourceKey)) neighbors.set(sourceKey, new Map());
        neighbors.get(sourceKey).set(anchorKey(...to), to);
    }

    const triggerData = new WeakMap();
    let renderedLines = [];
    let renderedPassages = [];
    let activeTrigger = null;
    let pendingTrigger = null;
    let showTimer;
    let closeTimer;
    let highlightTimer;
    let departureTimer;
    let departureTrigger;
    let arrival;
    let highlighted = [];
    let focusSuppressed = false;

    function emphasisRanges(anchor) {
        return anchor.emphasis ?? anchor.ranges;
    }

    function appendExcerpt(excerpt, target) {
        const lines = target.words.split("\n");
        excerpt.append('"');
        lines.forEach((line, index) => {
            if (index) excerpt.append("\n");
            const number = target.line + index;
            let offset = 0;
            for (const [, start, end] of target.ranges.filter(([n]) => n === number)) {
                excerpt.append(line.slice(offset, start));
                const mark = document.createElement("strong");
                mark.textContent = line.slice(start, end);
                excerpt.append(mark);
                offset = end;
            }
            excerpt.append(line.slice(offset));
        });
        excerpt.append('"');
    }

    function targetsFor(sourceAnchors) {
        const targets = new Map();
        for (const source of sourceAnchors) {
            const direct = neighbors.get(anchorKey(source.track, source.id));
            for (const [key, [track, id]] of direct || []) {
                if (targets.has(key)) continue;

                const released = tracks[track - 1]?.released;
                const entry = anchors.get(key);
                const words = released && entry
                    ? sourceLines[track - 1].slice(entry.line - 1, entry.line - 1 + entry.count).join("\n")
                    : "";
                targets.set(key, { track, id, released, words, line: entry?.line ?? 0, ranges: entry ? emphasisRanges(entry) : [] });
            }
        }
        return [...targets.values()].sort((a, b) => a.track - b.track || a.line - b.line);
    }


    function render(track, index) {
        clear();
        section.hidden = !track.released;
        const lines = sourceLines[index];
        body.textContent = track.released && !lines.length ? "가사 입력 예정" : "";
        renderedLines = [];
        renderedPassages = [...anchors.values()].filter((entry) => entry.track === index + 1);
        const fragment = document.createDocumentFragment();
        lines.forEach((text, indexInTrack) => {
            const number = indexInTrack + 1;
            const line = document.createElement("span");
            line.id = track.catalog + "-lyric-line-" + String(number).padStart(3, "0");
            line.className = "lyric-line";

            const marks = renderedPassages
                .filter(({ track, id }) => neighbors.has(anchorKey(track, id)))
                .flatMap((passage) =>
                    passage.ranges.filter(([n]) => n === number)
                        .map(([, start, end]) => ({ start, end, passage })),
                ).sort((a, b) => a.start - b.start || a.end - b.end);
            const spans = [];
            for (const mark of marks) {
                const last = spans.at(-1);
                if (last && mark.start < last.end) {
                    last.end = Math.max(last.end, mark.end);
                    last.passages.push(mark.passage);
                } else {
                    spans.push({ ...mark, passages: [mark.passage] });
                }
            }

            let offset = 0;
            for (const span of spans) {
                line.append(text.slice(offset, span.start));
                const trigger = document.createElement("span");
                trigger.textContent = text.slice(span.start, span.end);
                const targets = targetsFor(span.passages);
                if (targets.length) {
                    trigger.className = "lyric-connection";
                    trigger.tabIndex = 0;
                    trigger.setAttribute("role", "button");
                    trigger.setAttribute("aria-controls", popover.id);
                    trigger.setAttribute("aria-expanded", "false");
                    triggerData.set(trigger, targets);
                }
                line.append(trigger);
                offset = span.end;
            }
            line.append(text.slice(offset));
            renderedLines.push(line);
            if (indexInTrack) fragment.append("\n");
            fragment.append(line);
        });
        body.append(fragment);
    }

    function position() {
        if (!activeTrigger) return;

        const anchor = activeTrigger.getClientRects()[0] || activeTrigger.getBoundingClientRect();
        const margin = 12;
        const gap = 8;
        const viewport = window.visualViewport;
        const styles = getComputedStyle(popover);
        const safeInset = (edge) => Number.parseFloat(styles.getPropertyValue("--popover-safe-" + edge)) || 0;
        const viewportLeft = viewport?.offsetLeft ?? 0;
        const viewportTop = viewport?.offsetTop ?? 0;
        const left = viewportLeft + safeInset("left");
        const top = viewportTop + safeInset("top");
        const right = viewportLeft + (viewport?.width ?? document.documentElement.clientWidth) - safeInset("right");
        const bottom = viewportTop + (viewport?.height ?? window.innerHeight) - safeInset("bottom");
        if (anchor.bottom < top || anchor.top > bottom || anchor.right < left || anchor.left > right) {
            close();
            return;
        }

        popover.style.maxWidth = Math.max(0, right - left - 2 * margin) + "px";
        const below = bottom - margin - anchor.bottom - gap;
        const above = anchor.top - gap - top - margin;
        const borders = popover.offsetHeight - popover.clientHeight;
        const desired = Math.min(320, popover.scrollHeight + borders);
        const placeAbove = below < desired && above > below;
        const available = placeAbove ? above : below;
        popover.style.maxHeight = Math.min(desired, Math.max(available, Math.min(96, bottom - top - 2 * margin))) + "px";
        const width = popover.offsetWidth;
        const preferredX = anchor.left + width <= right - margin ? anchor.left : anchor.right - width;
        const x = Math.max(left + margin, Math.min(preferredX, right - width - margin));
        const preferredY = placeAbove ? anchor.top - gap - popover.offsetHeight : anchor.bottom + gap;
        const y = Math.max(top + margin, Math.min(preferredY, bottom - popover.offsetHeight - margin));
        popover.style.left = x + "px";
        popover.style.top = y + "px";
    }

    function cancelClose() {
        clearTimeout(closeTimer);
        closeTimer = undefined;
    }

    function cancelPending() {
        clearTimeout(showTimer);
        pendingTrigger = null;
    }

    function close(restoreFocus = false) {
        cancelClose();
        cancelPending();
        const previous = activeTrigger;
        activeTrigger = null;
        previous?.setAttribute("aria-expanded", "false");
        popover.classList.remove("is-open");
        popover.inert = true;
        if (previous && (restoreFocus || popover.contains(document.activeElement))) {
            focusSuppressed = true;
            previous.focus({ preventScroll: true });
            focusSuppressed = false;
        }
    }

    function open(trigger) {
        cancelClose();
        cancelPending();
        if (activeTrigger === trigger) return;

        activeTrigger?.setAttribute("aria-expanded", "false");
        activeTrigger = trigger;
        trigger.setAttribute("aria-expanded", "true");
        const fragment = document.createDocumentFragment();
        for (const target of triggerData.get(trigger)) {
            const link = document.createElement("a");
            const excerpt = document.createElement("span");
            const title = document.createElement("span");
            const number = String(target.track).padStart(2, "0");
            const trackUrl = "#track/" + number;
            link.href = target.words ? trackUrl + "/lyrics/" + target.id : trackUrl;
            if (!target.released) {
                excerpt.className = "lyric-unreleased";
                excerpt.textContent = "UNRELEASED";
            } else if (target.words) {
                appendExcerpt(excerpt, target);
            } else {
                excerpt.textContent = "가사 입력 예정";
            }
            const track = tracks[target.track - 1];
            const storyNumber = Number(track.catalog.slice(-3));
            const story = document.createElement("span");
            story.className = "lyric-popover-story";
            story.textContent = "(" + storyNumber + "번째 이야기)";
            title.append(track.title + " ", story);
            const trackInfo = document.createElement("div");
            trackInfo.className = "lyric-popover-track";
            const artwork = document.createElement("div");
            artwork.className = "lyric-popover-artwork";
            artwork.setAttribute("aria-hidden", "true");
            const image = document.createElement("img");
            image.alt = "";
            image.width = 18;
            image.height = 18;
            const placeholder = document.createElement("span");
            artwork.append(image, placeholder);
            trackInfo.append(title, artwork);
            link.append(excerpt, trackInfo);
            loadCover(image, placeholder, number, track, "thumbnail");
            fragment.append(link);
        }
        popover.replaceChildren(fragment);
        popover.inert = false;
        popover.scrollTop = 0;
        popover.style.maxHeight = "320px";
        position();
        if (activeTrigger) popover.classList.add("is-open");
    }

    function begin(trigger) {
        cancelClose();
        if (activeTrigger === trigger) {
            cancelPending();
            return;
        }
        if (pendingTrigger === trigger) return;

        cancelPending();
        pendingTrigger = trigger;
        showTimer = setTimeout(() => open(trigger), 150);
    }

    function deferClose() {
        if (!activeTrigger || closeTimer !== undefined) return;

        closeTimer = setTimeout(() => close(), 250);
    }

    // The geometric bridge leaves the underlying lyrics available for selection.
    function inBridge(x, y) {
        const anchor = activeTrigger.getClientRects()[0] || activeTrigger.getBoundingClientRect();
        const panel = popover.getBoundingClientRect();
        const left = Math.min(anchor.left, panel.left);
        const right = Math.max(anchor.right, panel.right);
        const top = panel.top >= anchor.bottom ? anchor.bottom : panel.bottom;
        const bottom = panel.top >= anchor.bottom ? panel.top : anchor.top;
        return x >= left && x <= right && y >= top - 3 && y <= bottom + 3;
    }

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;

        const trigger = event.target.closest?.(".lyric-connection");
        if (trigger) {
            begin(trigger);
        } else if (popover.contains(event.target)) {
            cancelClose();
            cancelPending();
        } else {
            cancelPending();
            if (activeTrigger && inBridge(event.clientX, event.clientY)) cancelClose();
            else deferClose();
        }
    });
    document.addEventListener("pointerout", (event) => {
        if (event.pointerType === "mouse" && !event.relatedTarget) {
            cancelPending();
            deferClose();
        }
    });
    document.addEventListener("pointerdown", (event) => {
        if (!popover.contains(event.target) && !event.target.closest?.(".lyric-connection")) close();
    });
    body.addEventListener("focusin", (event) => {
        if (!focusSuppressed && event.target.matches(".lyric-connection:focus-visible")) begin(event.target);
    });
    body.addEventListener("click", (event) => {
        const trigger = event.target.closest(".lyric-connection");
        if (!trigger || (event.detail > 0 && window.getSelection()?.toString())) return;

        if (activeTrigger === trigger && event.pointerType !== "mouse") close();
        else open(trigger);
    });
    body.addEventListener("keydown", (event) => {
        if (!event.target.matches(".lyric-connection") || !["Enter", " ", "ArrowDown"].includes(event.key)) return;

        event.preventDefault();
        open(event.target);
        popover.querySelector("a")?.focus({ preventScroll: true });
    });
    document.addEventListener("focusout", (event) => {
        if (event.target !== activeTrigger && !popover.contains(event.target)
            && event.target !== pendingTrigger) return;
        if (event.relatedTarget === activeTrigger || popover.contains(event.relatedTarget)) return;

        cancelPending();
        deferClose();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || (!activeTrigger && !pendingTrigger)) return;

        close(true);
        event.stopPropagation();
    }, true);
    popover.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        event.preventDefault();
        history.replaceState({ ...history.state, lyricScroll: window.scrollY }, "", location.href);
        const hash = link.getAttribute("href");
        departureTrigger = activeTrigger;
        departureTrigger?.classList.add("is-lyric-departure");
        close();
        clearTimeout(departureTimer);
        const follow = () => navigate(hash, { lyricSource: departureTrigger });
        if (motion.matches) follow();
        else departureTimer = setTimeout(follow, 140);
    });
    window.addEventListener("scroll", position, { passive: true });
    window.addEventListener("resize", position);
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    window.addEventListener("blur", () => close());

    function clear() {
        close();
        clearTimeout(highlightTimer);
        clearTimeout(departureTimer);
        departureTrigger?.classList.remove("is-lyric-departure");
        departureTrigger = null;
        arrival = null;
        section.classList.remove("is-lyric-arrival", "is-lyric-settling");
        highlighted.forEach((line) => line.classList.remove("is-lyric-highlighted"));
        highlighted = [];
        emphasisLayer.replaceChildren();
    }

    // Measure the original inline glyph positions, including any wrapped fragments.
    function measureFragments(line, start, end) {
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        const fragments = [];
        let offset = 0;
        for (let node = walker.nextNode(); node && offset < end; node = walker.nextNode()) {
            const first = Math.max(0, start - offset);
            const last = Math.min(node.length, end - offset);
            for (let position = first; position < last; position++) {
                range.setStart(node, position);
                range.setEnd(node, position + 1);
                const rect = range.getBoundingClientRect();
                if (!rect.height) continue;

                const previous = fragments.at(-1);
                if (previous && Math.abs(previous.top - rect.top) < 1) {
                    previous.right = rect.right;
                    previous.text += node.data[position];
                } else {
                    fragments.push({
                        left: rect.left, right: rect.right, top: rect.top, height: rect.height,
                        text: node.data[position],
                    });
                }
            }
            offset += node.length;
        }
        return fragments;
    }

    function paintEmphasis() {
        const fragment = document.createDocumentFragment();
        const bounds = section.getBoundingClientRect();
        const measurements = [];
        for (const [line, start, end] of arrival.ranges) {
            for (const rect of measureFragments(renderedLines[line - 1], start, end)) {
                const overlay = document.createElement("span");
                overlay.textContent = rect.text;
                overlay.style.left = (rect.left - bounds.left) + "px";
                overlay.style.top = (rect.top - bounds.top) + "px";
                overlay.style.lineHeight = rect.height + "px";
                fragment.append(overlay);
                measurements.push([overlay, rect.right - rect.left]);
            }
        }
        emphasisLayer.replaceChildren(fragment);
        for (const [overlay, width] of measurements) {
            const renderedWidth = overlay.getBoundingClientRect().width;
            if (renderedWidth > 0) overlay.style.transform = "scaleX(" + width / renderedWidth + ")";
        }
    }

    function showHighlight() {
        if (!arrival) return;

        arrival.line.tabIndex = -1;
        arrival.line.focus({ preventScroll: true });
        if (!arrival.ranges.length) return;

        highlightTimer = setTimeout(() => {
            section.classList.add("is-lyric-settling");
            section.classList.remove("is-lyric-arrival");
            highlightTimer = setTimeout(() => {
                section.classList.remove("is-lyric-settling");
                highlightTimer = setTimeout(() => {
                    highlighted.forEach((line) => line.classList.remove("is-lyric-highlighted"));
                    highlighted = [];
                    emphasisLayer.replaceChildren();
                }, motion.matches ? 0 : 1500);
            }, motion.matches ? 650 : 3150);
        }, 1000);
    }

    window.addEventListener("resize", () => {
        if (arrival && section.classList.contains("is-lyric-arrival")) paintEmphasis();
    });

    function prepareVisit(id, savedScroll) {
        if (Number.isFinite(savedScroll) && savedScroll >= 0) {
            window.scrollTo({ top: savedScroll, behavior: "instant" });
            return true;
        }
        if (!id) return;

        const passage = renderedPassages.find((entry) => entry.id === id);
        const lineNumber = /^line-(\d{3})$/.exec(id);
        const start = passage?.line ?? (lineNumber ? Number(lineNumber[1]) : 0);
        if (!start || !renderedLines[start - 1]?.textContent) return;

        const lines = renderedLines.slice(start - 1, start - 1 + (passage?.count ?? 1));
        arrival = { line: lines[0], lines, ranges: passage ? emphasisRanges(passage) : [] };
        const first = lines[0].getBoundingClientRect();
        const last = lines.at(-1).getBoundingClientRect();
        const center = (first.top + last.bottom) / 2;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const viewport = window.visualViewport;
        const viewportCenter = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) / 2;
        const top = Math.max(0, Math.min(maxScroll, center + window.scrollY - viewportCenter));
        window.scrollTo({ top, behavior: "instant" });
        if (arrival.ranges.length) {
            highlighted = arrival.lines;
            highlighted.forEach((line) => line.classList.add("is-lyric-highlighted"));
            paintEmphasis();
            section.classList.add("is-lyric-arrival");
        }
        return true;
    }

    return { render, clear, prepareVisit, showHighlight, sharedExpression: () => emphasisLayer.firstElementChild };
}
