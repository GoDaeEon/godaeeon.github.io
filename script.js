// 미공개곡에는 공개용 블러 파일명만 넣습니다. 발매 시 released와 cover를 변경합니다.
const tracks = [
    { story: "첫 번째 이야기", title: "시도 때도 없이", catalog: "EON-001", released: true, cover: "EON-001.webp" },
    { story: "두 번째 이야기", title: "코 끝이 닿기 전에", catalog: "EON-002", released: true, cover: "EON-002.webp" },
    { story: "세 번째 이야기", title: "너무 밝아", catalog: "EON-003", released: false, cover: "EON-003-blurred.webp", instrumental: true },
    { story: "네 번째 이야기", title: "끓는점", catalog: "EON-004", released: true, cover: "EON-004.webp" },
    { story: "다섯 번째 이야기", title: "당신의 꽃말", catalog: "EON-005", released: true, cover: "EON-005.webp" },
    { story: "여섯 번째 이야기", title: "너의 패배", catalog: "EON-006", released: false, cover: "EON-006-blurred.webp" },
    { story: "일곱 번째 이야기", title: "마침표", catalog: "EON-007", released: false, cover: "EON-007-blurred.webp" },
    { story: "여덟 번째 이야기", title: "확실하진 않지만", catalog: "EON-008", released: true, cover: "EON-008.webp" },
    { story: "아홉 번째 이야기", title: "삐가리", catalog: "EON-009", released: false, cover: "EON-009-blurred.webp" },
    { story: "열 번째 이야기", title: "사랑한다는 말을", catalog: "EON-010", released: true, cover: "EON-010.webp" },
];

const trackList = document.querySelector("#tracks");
const music = document.querySelector("#music");
const orbit = music.querySelector(".orbit");
const albumIntroTrigger = orbit.querySelector(".album-intro-trigger");
const albumIntroPanel = orbit.querySelector(".album-intro");
const reducedMusicMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const baseGap = 360 / tracks.length;
const baseAngles = Object.freeze(tracks.map((_, index) => (index + .5) * baseGap));
const detail = document.querySelector("#track-detail");
const detailTitle = document.querySelector("#detail-title");
const detailImage = document.querySelector("#detail-image");
const detailNumber = document.querySelector("#detail-number");
let selectedButton = null;
let hoveredItem = null;
let focusedItem = null;
let previewedItem = null;
let hoverReset;
let selectingPointer = null;
let albumIntroOpen = false;
let albumIntroPinned = false;
let albumIntroPointer = null;
let albumIntroCloseTimer;
let albumIntroReturnTimer;

function updatePreview() {
    const next = albumIntroOpen ? null : (hoveredItem || focusedItem);
    if (next === previewedItem) return;

    previewedItem?.classList.remove("is-previewed");
    next?.classList.add("is-previewed");
    previewedItem = next;
}

function cancelHoverReset() {
    clearTimeout(hoverReset);
    hoverReset = undefined;
}

function scheduleHoverReset() {
    if (!hoveredItem || selectingPointer !== null || hoverReset !== undefined) return;

    hoverReset = setTimeout(() => {
        hoverReset = undefined;
        hoveredItem = null;
        updatePreview();
    }, 200);
}

function isInPreviewGap(event) {
    if (!hoveredItem) return false;

    // 빈 공간만 좌표로 확인합니다. 다른 커버 위에 투명한 요소를 놓지 않습니다.
    const cover = hoveredItem.querySelector(".track-cover").getBoundingClientRect();
    const preview = hoveredItem.querySelector(".preview").getBoundingClientRect();
    const disc = hoveredItem.querySelector(".track-disc")?.getBoundingClientRect();
    if (disc) {
        const x = event.clientX - (disc.left + disc.right) / 2;
        const y = event.clientY - (disc.top + disc.bottom) / 2;
        if (Math.hypot(x, y) <= disc.width / 2) return true;
    }

    const leftSide = hoveredItem.classList.contains("track-left");
    const left = leftSide ? preview.right : cover.right;
    const right = leftSide ? cover.left : preview.left;
    return event.clientX >= left && event.clientX <= right
        && event.clientY >= Math.max(cover.top, preview.top)
        && event.clientY <= Math.min(cover.bottom, preview.bottom);
}

function handleHoverMove(event) {
    if (event.pointerType !== "mouse" || selectingPointer !== null || albumIntroPointer !== null) return;

    const target = event.target.closest?.(".track, .is-previewed .preview");
    if (target && music.contains(target)) {
        cancelHoverReset();
        hoveredItem = target.parentElement;
        setAlbumIntro(false);
        updatePreview();
    } else if (isInPreviewGap(event)) {
        cancelHoverReset();
    } else {
        scheduleHoverReset();
    }
}

// 실제 움직임만 사용해 크기가 변하는 커버가 호버를 반복해서 바꾸지 않게 합니다.
music.addEventListener("pointermove", handleHoverMove);
music.addEventListener("pointerleave", scheduleHoverReset);
music.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0
        || !event.target.closest(".is-previewed .preview")) return;

    handleHoverMove(event);
    selectingPointer = event.pointerId;
    cancelHoverReset();
});

window.addEventListener("pointerup", (event) => {
    if (event.pointerId !== selectingPointer) return;

    selectingPointer = null;
    handleHoverMove(event);
});
window.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== selectingPointer) return;

    selectingPointer = null;
    scheduleHoverReset();
});
window.addEventListener("blur", () => {
    selectingPointer = null;
    scheduleHoverReset();
});


function setAlbumIntro(open) {
    clearTimeout(albumIntroCloseTimer);
    albumIntroCloseTimer = undefined;
    if (open === albumIntroOpen) return;

    clearTimeout(albumIntroReturnTimer);
    albumIntroOpen = open;
    const isReturning = !open && !reducedMusicMotion.matches;
    orbit.classList.toggle("is-reading-album-intro", open);
    orbit.classList.toggle("is-returning-album-intro", isReturning);
    if (isReturning) {
        albumIntroReturnTimer = setTimeout(() => orbit.classList.remove("is-returning-album-intro"), 1200);
    }
    albumIntroTrigger.setAttribute("aria-expanded", String(open));
    albumIntroPanel.setAttribute("aria-hidden", String(!open));
    if (open) {
        hoveredItem = null;
        cancelHoverReset();
    } else {
        albumIntroPinned = false;
        albumIntroPointer = null;
    }
    updatePreview();
}

function scheduleAlbumIntroClose() {
    if (!albumIntroOpen || albumIntroPinned || albumIntroPointer !== null
        || albumIntroCloseTimer !== undefined) return;

    albumIntroCloseTimer = setTimeout(() => setAlbumIntro(false), 200);
}

for (const area of [albumIntroTrigger, albumIntroPanel]) {
    area.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" && !orbit.classList.contains("is-introducing")) {
            setAlbumIntro(true);
        }
    });
    area.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") scheduleAlbumIntroClose();
    });
}

albumIntroTrigger.addEventListener("click", (event) => {
    if (event.detail > 0 && event.pointerType === "mouse") return;

    if (albumIntroOpen) {
        setAlbumIntro(false);
    } else {
        stopMusicIntro();
        albumIntroPinned = true;
        setAlbumIntro(true);
    }
});

albumIntroPanel.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    albumIntroPointer = event.pointerId;
    clearTimeout(albumIntroCloseTimer);
    albumIntroCloseTimer = undefined;
});

function endAlbumIntroSelection(event) {
    if (event.pointerId !== albumIntroPointer) return;

    albumIntroPointer = null;
    if (!albumIntroPanel.contains(event.target) && !albumIntroTrigger.contains(event.target)) {
        scheduleAlbumIntroClose();
    }
}

window.addEventListener("pointerup", endAlbumIntroSelection);
window.addEventListener("pointercancel", endAlbumIntroSelection);
window.addEventListener("blur", () => setAlbumIntro(false));
document.addEventListener("pointerdown", (event) => {
    if (!albumIntroTrigger.contains(event.target) && !albumIntroPanel.contains(event.target)) {
        setAlbumIntro(false);
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && albumIntroOpen) setAlbumIntro(false);
});

function stopMusicIntro() {
    orbit.classList.remove("is-introducing");
}

function playMusicIntro() {
    setAlbumIntro(false);
    stopMusicIntro();
    if (reducedMusicMotion.matches) return;

    // Commit the removed class before relaunching the CSS timeline.
    void orbit.offsetWidth;
    orbit.classList.add("is-introducing");
}

orbit.addEventListener("animationend", (event) => {
    if (event.animationName === "music-title-in") stopMusicIntro();
});
window.addEventListener("pageshow", (event) => {
    if (event.persisted && detail.hidden) playMusicIntro();
});
window.addEventListener("pagehide", stopMusicIntro);
reducedMusicMotion.addEventListener("change", () => {
    if (reducedMusicMotion.matches) stopMusicIntro();
});


function closeDetail({ restoreFocus = true } = {}) {
    if (!selectedButton) return;

    const button = selectedButton;
    selectedButton = null;
    button.setAttribute("aria-expanded", "false");
    detail.hidden = true;
    if (restoreFocus) button.focus();
    playMusicIntro();
}

function loadCover(image, placeholder, number, track, variant) {
    placeholder.textContent = number;
    placeholder.hidden = false;
    image.hidden = true;
    image.onload = null;

    const filename = track.cover;
    if (!filename || (!track.released && filename !== `${track.catalog}-blurred.webp`)) {
        image.removeAttribute("src");
        return;
    }

    image.onload = () => {
        image.hidden = false;
        placeholder.hidden = true;
    };
    image.src = `images/albums/${variant}/${filename}`;
    if (image.complete && image.naturalWidth) image.onload();
}

function openDetail(button, number, track) {
    if (selectedButton === button) {
        closeDetail();
        return;
    }

    setAlbumIntro(false);
    stopMusicIntro();
    selectedButton?.setAttribute("aria-expanded", "false");
    selectedButton = button;
    button.setAttribute("aria-expanded", "true");

    document.querySelector("#detail-story").textContent = track.story;
    document.querySelector("#detail-catalog").textContent = track.catalog;
    detailTitle.textContent = track.title;
    document.querySelector("#detail-cover").classList.toggle("is-unreleased", !track.released);
    document.querySelector("#detail-status").hidden = track.released;
    document.querySelector("#detail-public-info").hidden = !track.released;
    detailImage.alt = track.released
        ? `${track.title} 앨범커버`
        : `${track.title} 앨범커버 미리보기`;
    loadCover(detailImage, detailNumber, number, track, "detail");
    if (track.released) {
        document.querySelector("#detail-lyrics").textContent =
            track.instrumental ? "연주곡" : (track.lyrics || "미등록");
        document.querySelector("#detail-release").textContent = track.release || "미등록";
    }

    detail.hidden = false;
    detailTitle.focus({ preventScroll: true });
    detail.scrollIntoView({ block: "start" });
}

function createPreview(track) {
    const preview = document.createElement("div");
    preview.className = "preview";
    preview.setAttribute("aria-hidden", "true");

    const metadata = document.createElement("div");
    metadata.className = "metadata";
    const story = document.createElement("span");
    const catalog = document.createElement("span");
    const title = document.createElement("p");
    story.textContent = track.story;
    catalog.textContent = track.catalog;
    title.textContent = track.title;
    metadata.append(story, catalog);
    preview.append(metadata, title);
    return preview;
}

tracks.forEach((track, index) => {
    const number = String(index + 1).padStart(2, "0");
    // 12시에서 반 칸을 비우고 시계 방향으로 한 칸씩 배치합니다.
    const baseAngle = baseAngles[index];
    const item = document.createElement("li");
    item.style.setProperty("--track-index", index);
    item.style.setProperty("--track-angle", `${baseAngle}deg`);
    item.classList.toggle("track-left", baseAngle > 180);
    item.classList.toggle("is-unreleased", !track.released);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "track";
    const statusLabel = track.released ? "" : ", 미공개";
    button.setAttribute("aria-label", `${track.story}, ${track.title}, ${track.catalog}${statusLabel}`);
    button.setAttribute("aria-controls", detail.id);
    button.setAttribute("aria-expanded", "false");

    const cover = document.createElement("span");
    cover.className = "track-cover";
    cover.setAttribute("aria-hidden", "true");
    const art = document.createElement("span");
    art.className = "track-art";
    const image = document.createElement("img");
    const placeholder = document.createElement("span");
    image.alt = "";
    image.loading = "eager";
    image.decoding = "async";
    art.append(image, placeholder);
    loadCover(image, placeholder, number, track, "thumbnail");

    button.addEventListener("focus", () => {
        if (!button.matches(":focus-visible")) return;

        focusedItem = item;
        setAlbumIntro(false);
        updatePreview();
    });
    button.addEventListener("blur", () => {
        if (focusedItem !== item) return;

        focusedItem = null;
        updatePreview();
    });
    button.addEventListener("click", () => openDetail(button, number, track));

    cover.append(art);
    if (!track.released) {
        const status = document.createElement("span");
        status.className = "cover-status";
        status.textContent = "UNRELEASED";
        cover.append(status);
    }
    button.append(cover);
    if (track.released) {
        const disc = document.createElement("span");
        disc.className = "track-disc";
        disc.setAttribute("aria-hidden", "true");
        item.classList.add("has-disc");
        item.append(disc);
    }
    item.append(button, createPreview(track));
    trackList.append(item);
});

const logoLink = document.querySelector(".artist-logo");
const logoImage = logoLink.querySelector("img");
const logoMessage = document.querySelector(".logo-message");
const logoCanvas = document.querySelector(".logo-particles");
const logoMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const logoPhrase = "With you, in every direction.";
const logoPauseAt = "With you,".length;
let logoTypingTimer;
let logoTurnFrame;
let logoParticleFrame;
let logoHoverVersion = 0;

function clearLogoParticles() {
    cancelAnimationFrame(logoParticleFrame);
    logoParticleFrame = undefined;
    logoCanvas.hidden = true;
}

function dissolveLogoMessage() {
    const text = logoMessage.textContent;
    if (!text || logoMotion.matches) {
        logoMessage.textContent = "";
        return;
    }

    const context = logoCanvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
        logoMessage.textContent = "";
        return;
    }

    const style = getComputedStyle(logoMessage);
    const bounds = logoMessage.getBoundingClientRect();
    const padding = 24;
    const scale = 2;
    const width = Math.ceil(bounds.width) + 2 * padding;
    const height = Math.ceil(bounds.height) + 2 * padding;
    logoCanvas.width = width * scale;
    logoCanvas.height = height * scale;
    logoCanvas.style.width = `${width}px`;
    logoCanvas.style.height = `${height}px`;
    logoCanvas.style.marginLeft = `-${padding}px`;

    context.scale(scale, scale);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.fillStyle = style.color;
    const metrics = context.measureText(text);
    const baseline = (bounds.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
    context.fillText(text, padding, padding + baseline);

    const pixels = context.getImageData(0, 0, logoCanvas.width, logoCanvas.height).data;
    const particles = [];
    for (let y = 0; y < logoCanvas.height; y++) {
        for (let x = 0; x < logoCanvas.width; x++) {
            const alpha = pixels[(y * logoCanvas.width + x) * 4 + 3];
            if (alpha < 48) continue;

            const px = (x + .5) / scale;
            const py = (y + .5) / scale;
            // Normalize the wide text bounds so the spread can also travel vertically.
            const angle = Math.atan2(
                (py - height / 2) / bounds.height,
                (px - width / 2) / bounds.width,
            );
            const range = 5 + Math.random() * 7;
            particles.push({
                x: px,
                y: py,
                size: .5 + Math.random(),
                opacity: alpha / 255,
                dx: Math.cos(angle) * range,
                dy: Math.sin(angle) * range,
                delay: .08 + Math.random() * .22,
            });
        }
    }

    logoMessage.textContent = "";
    if (!particles.length) return;

    logoCanvas.hidden = false;
    const startedAt = performance.now();
    function draw(time) {
        const progress = Math.min(1, (time - startedAt) / 1000);
        if (progress >= 1 || logoMotion.matches) {
            clearLogoParticles();
            return;
        }

        context.clearRect(0, 0, width, height);
        for (const particle of particles) {
            const elapsed = Math.max(0, (progress - particle.delay) / (1 - particle.delay));
            const distance = 1 - (1 - elapsed) ** 2;
            const size = particle.size * (1 - .8 * elapsed);
            context.globalAlpha = particle.opacity * (1 - elapsed) ** 1.5;
            context.fillRect(
                particle.x + particle.dx * distance - size / 2,
                particle.y + particle.dy * distance - size / 2,
                size,
                size,
            );
        }
        logoParticleFrame = requestAnimationFrame(draw);
    }

    logoParticleFrame = requestAnimationFrame(draw);
}

logoLink.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;

    const version = ++logoHoverVersion;
    clearTimeout(logoTypingTimer);
    clearLogoParticles();
    logoMessage.textContent = "";

    if (logoMotion.matches) {
        logoMessage.textContent = logoPhrase;
        return;
    }

    logoTurnFrame = requestAnimationFrame(async () => {
        logoTurnFrame = undefined;
        if (version !== logoHoverVersion) return;

        const turn = logoImage.getAnimations().find(
            (animation) => animation.transitionProperty === "--logo-angle",
        );
        try {
            await turn?.finished;
        } catch {
            return;
        }
        if (version !== logoHoverVersion) return;

        let length = 0;
        function typeNextCharacter() {
            if (version !== logoHoverVersion) return;

            length += 1;
            logoMessage.textContent = logoPhrase.slice(0, length);
            if (length < logoPhrase.length) {
                logoTypingTimer = setTimeout(typeNextCharacter, length === logoPauseAt ? 320 : 35);
            }
        }

        logoTypingTimer = setTimeout(typeNextCharacter, 50);
    });
});

logoLink.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;

    logoHoverVersion += 1;
    clearTimeout(logoTypingTimer);
    cancelAnimationFrame(logoTurnFrame);
    dissolveLogoMessage();
});

function returnToMusic() {
    if (selectedButton) {
        closeDetail({ restoreFocus: false });
    } else {
        playMusicIntro();
    }
}

logoLink.addEventListener("click", returnToMusic);
document.querySelector('nav a[href="#music"]').addEventListener("click", returnToMusic);
playMusicIntro();
document.querySelector("#close-detail").addEventListener("click", () => closeDetail());
detail.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDetail();
});
