// 미공개곡에는 공개용 블러 파일명만 넣습니다. 발매 시 released와 cover를 변경합니다.
const tracks = [
    { story: "첫 번째 이야기", title: "시도 때도 없이", catalog: "EON-001", released: true, cover: "EON-001.webp",
        releaseDate: "2026-03-20", duration: "05:15", englishTitle: "105",
        isrc: "KRMIM2620597", uci: "uci:i500-1000017746968.100090642181-1",
        platforms: {
            "Apple Music": "https://music.apple.com/us/album/105-single/1885774269",
            YouTube: "https://www.youtube.com/watch?v=iHz_yNhSkuY",
            Bugs: "https://music.bugs.co.kr/album/20797535",
        } },
    { story: "두 번째 이야기", title: "코 끝이 닿기 전에", catalog: "EON-002", released: true, cover: "EON-002.webp",
        releaseDate: "2025-06-03", duration: "05:26", englishTitle: "The Moment Before",
        isrc: "KRMIM2531720", uci: "uci:i500-1000015559179.100083684431-1",
        platforms: {
            "Apple Music": "https://music.apple.com/us/album/the-moment-before-single/1816144277",
            YouTube: "https://www.youtube.com/watch?v=XrbBs5RxcEg",
            Bugs: "https://music.bugs.co.kr/album/20728864",
        } },
    { story: "세 번째 이야기", title: "너무 밝아", catalog: "EON-003", released: false, cover: "EON-003-blurred.webp", instrumental: true },
    { story: "네 번째 이야기", title: "끓는점", catalog: "EON-004", released: true, cover: "EON-004.webp",
        releaseDate: "2025-03-17", duration: "07:01", englishTitle: "Boiling Point",
        isrc: "KRMIM2515912", uci: "uci:i500-1000014942735.100081528441-1",
        platforms: {
            "Apple Music": "https://music.apple.com/us/album/boiling-point-single/1801705479",
            YouTube: "https://www.youtube.com/watch?v=GnBiD0Jj8Ow",
            Bugs: "https://music.bugs.co.kr/album/20711668",
            Genie: "https://genie.co.kr/detail/albumInfo?axnm=86077348",
        } },
    { story: "다섯 번째 이야기", title: "당신의 꽃말", catalog: "EON-005", released: true, cover: "EON-005.webp",
        releaseDate: "2025-04-02", duration: "04:42", englishTitle: "Floriography Of You",
        isrc: "KRMIM2520318", uci: "uci:i500-1000015000165.100081722325-1",
        platforms: {
            "Apple Music": "https://music.apple.com/us/album/floriography-of-you-single/1804817582",
            YouTube: "https://www.youtube.com/watch?v=GhdeMlCnv0o",
            Bugs: "https://music.bugs.co.kr/track/33488355",
        } },
    { story: "여섯 번째 이야기", title: "너의 패배", catalog: "EON-006", released: false, cover: "EON-006-blurred.webp" },
    { story: "일곱 번째 이야기", title: "마침표", catalog: "EON-007", released: false, cover: "EON-007-blurred.webp" },
    { story: "여덟 번째 이야기", title: "확실하진 않지만", catalog: "EON-008", released: true, cover: "EON-008.webp",
        releaseDate: "2025-04-25", duration: "04:39", englishTitle: "Not Sure",
        isrc: "KRMIM2524904", uci: "uci:i500-1000015238635.100082685349-1",
        platforms: {
            "Apple Music": "https://music.apple.com/us/album/not-sure-single/1809935734",
            YouTube: "https://www.youtube.com/watch?v=2ElaRpu8l1Y",
            Bugs: "https://music.bugs.co.kr/album/20721632",
            Genie: "https://www.genie.co.kr/detail/songInfo?xgnm=109897322",
        } },
    { story: "아홉 번째 이야기", title: "삐가리", catalog: "EON-009", released: false, cover: "EON-009-blurred.webp" },
    { story: "열 번째 이야기", title: "사랑한다는 말을", catalog: "EON-010", released: true, cover: "EON-010.webp",
        releaseDate: "2023-05-20", duration: "04:00", englishTitle: "Saying I love you",
        isrc: "KRMIM2351517", uci: "uci:i500-1000010382744.100068030213-1",
        platforms: {
            "Apple Music": "https://music.apple.com/us/album/saying-i-love-you-single/1688338485",
            YouTube: "https://www.youtube.com/watch?v=U7PYu8YURCU",
            Bugs: "https://music.bugs.co.kr/album/20566593",
        }, omitCredits: ["Bass", "Drum"] },
];

const trackList = document.querySelector("#tracks");
const music = document.querySelector("#music");
const orbit = music.querySelector(".orbit");
const albumIntroTrigger = orbit.querySelector(".album-intro-trigger");
const albumIntroPanel = orbit.querySelector(".album-intro");
const touchGuide = orbit.querySelector(".touch-guide");
const about = document.querySelector("#about");
const aboutTitle = about.querySelector("h2");
about.querySelector(".about-copy").append(...Array.from(albumIntroPanel.children, (paragraph) => paragraph.cloneNode(true)));
const musicMenu = document.querySelector('header nav a[href="#music"]');
const aboutMenu = document.querySelector('header nav a[href="#about"]');
const shop = document.querySelector("#shop");
const shopMenu = document.querySelector('header nav a[href="#shop"]');
const siteTitle = document.title;
const compactScreen = matchMedia("(width < 1024px)");
const mobileTransition = matchMedia("(width < 1024px), (hover: none) and (pointer: coarse)");
const reducedMusicMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const baseGap = 360 / tracks.length;
const baseAngles = Object.freeze(tracks.map((_, index) => (index + .5) * baseGap));
const continuityDiscs = about.querySelector(".continuity-discs");
if (continuityDiscs) {
    const svgNamespace = "http://www.w3.org/2000/svg";
    baseAngles.forEach((degrees, index) => {
        const angle = degrees * Math.PI / 180;
        const position = document.createElementNS(svgNamespace, "g");
        position.classList.add("continuity-disc-position");
        position.setAttribute("transform", `translate(${80 + 53 * Math.sin(angle)} ${80 - 53 * Math.cos(angle)})`);
        position.style.setProperty("--disc-order", index);

        const disc = document.createElementNS(svgNamespace, "g");
        disc.classList.add("continuity-disc");
        for (const radius of [8, 47 / 20, 20 / 20]) {
            const circle = document.createElementNS(svgNamespace, "circle");
            circle.setAttribute("r", radius);
            disc.append(circle);
        }
        position.append(disc);
        continuityDiscs.append(position);
    });
}

const symbolVisibility = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle("is-symbol-visible", entry.isIntersecting);
});
for (const symbol of document.querySelectorAll(".editorial-symbol")) symbolVisibility.observe(symbol);
const detail = document.querySelector("#track-detail");
const detailTitle = document.querySelector("#detail-title");
const detailImage = document.querySelector("#detail-image");
const detailPreviewImage = document.querySelector("#detail-preview-image");
const detailNumber = document.querySelector("#detail-number");
let hoveredItem = null;
let focusedItem = null;
let touchedItem = null;
let lastPointerType;
let previewedItem = null;
let hoverReset;
let selectingPointer = null;
let suppressRestoredHover = false;
let restoringTrackFocus = false;
let albumIntroOpen = false;
let albumIntroPinned = false;
let albumIntroPointer = null;
let albumIntroCloseTimer;
let albumIntroReturnTimer;
let touchGuideTimer;
const desktopOrbit = matchMedia("(width >= 1024px) and (hover: hover) and (pointer: fine)");
const orbitRestDuration = 5000;
const orbitPointers = new Set();
let orbitPulseTimer;
let orbitWindowActive = true;

function stopOrbitPulse() {
    clearTimeout(orbitPulseTimer);
    orbitPulseTimer = undefined;
    orbit.classList.remove("is-idle-pulsing");
}

function canPulseOrbit() {
    return desktopOrbit.matches && !reducedMusicMotion.matches && !document.hidden
        && orbitWindowActive && !music.hidden && !activePageTransition
        && !previewedItem && !albumIntroOpen && !orbitPointers.size
        && !orbit.classList.contains("is-introducing")
        && !document.querySelector("header a:hover");
}

function queueOrbitPulse(delay = orbitRestDuration) {
    stopOrbitPulse();
    if (!canPulseOrbit()) return;

    orbitPulseTimer = setTimeout(() => {
        orbitPulseTimer = undefined;
        if (canPulseOrbit()) orbit.classList.add("is-idle-pulsing");
    }, delay);
}

function restartOrbitRest() {
    queueOrbitPulse();
}

document.addEventListener("pointermove", restartOrbitRest, { passive: true });
document.addEventListener("pointerdown", (event) => {
    if (music.hidden || !desktopOrbit.matches) return;
    orbitPointers.add(event.pointerId);
    stopOrbitPulse();
}, { capture: true, passive: true });
for (const type of ["pointerup", "pointercancel"]) {
    window.addEventListener(type, (event) => {
        if (orbitPointers.delete(event.pointerId)) restartOrbitRest();
    }, { passive: true });
}
document.documentElement.addEventListener("pointerleave", restartOrbitRest);
document.querySelector("header").addEventListener("pointerout", restartOrbitRest);
document.addEventListener("keydown", restartOrbitRest);
document.addEventListener("focusin", restartOrbitRest);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) orbitPointers.clear();
    restartOrbitRest();
});
window.addEventListener("blur", () => {
    orbitWindowActive = false;
    orbitPointers.clear();
    stopOrbitPulse();
});
window.addEventListener("focus", () => {
    orbitWindowActive = true;
    restartOrbitRest();
});
desktopOrbit.addEventListener("change", () => {
    orbitPointers.clear();
    restartOrbitRest();
});
reducedMusicMotion.addEventListener("change", restartOrbitRest);

function updatePreview() {
    const next = albumIntroOpen ? null : (touchedItem || hoveredItem || focusedItem);
    touchGuide.classList.toggle("is-selected", Boolean(touchedItem));
    if (touchedItem) touchGuide.classList.remove("has-intro-accent");
    if (next === previewedItem) return;

    previewedItem?.classList.remove("is-previewed");
    next?.classList.add("is-previewed");
    previewedItem = next;
    queueOrbitPulse();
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

    if (touchedItem) {
        touchedItem = null;
        updatePreview();
    }
    if (suppressRestoredHover) {
        suppressRestoredHover = false;
        if (albumIntroTrigger.contains(event.target) && !orbit.classList.contains("is-introducing")) {
            setAlbumIntro(true);
        }
    }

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
        touchedItem = null;
        cancelHoverReset();
    } else {
        albumIntroPinned = false;
        albumIntroPointer = null;
    }
    updatePreview();
    queueOrbitPulse();
}

function scheduleAlbumIntroClose() {
    if (!albumIntroOpen || albumIntroPinned || albumIntroPointer !== null
        || albumIntroCloseTimer !== undefined) return;

    albumIntroCloseTimer = setTimeout(() => setAlbumIntro(false), 200);
}

for (const area of [albumIntroTrigger, albumIntroPanel]) {
    area.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" && !suppressRestoredHover
            && !orbit.classList.contains("is-introducing")) {
            setAlbumIntro(true);
        }
    });
    area.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") scheduleAlbumIntroClose();
    });
}

albumIntroTrigger.addEventListener("click", (event) => {
    if (event.detail > 0 && !isTouchActivation(event)) return;

    if (albumIntroOpen) {
        setAlbumIntro(false);
    } else {
        stopMusicIntro();
        albumIntroPinned = true;
        setAlbumIntro(true);
    }
});

function isTouchActivation(event) {
    return event.detail > 0 && (event.sourceCapabilities?.firesTouchEvents
        || event.pointerType === "touch" || lastPointerType === "touch");
}

albumIntroPanel.addEventListener("click", (event) => {
    if (isTouchActivation(event) && event.target === albumIntroPanel) setAlbumIntro(false);
});

document.addEventListener("click", (event) => {
    if (!isTouchActivation(event) || event.target.closest?.(".track, .preview")) return;

    touchedItem = null;
    updatePreview();
    if (!albumIntroTrigger.contains(event.target) && !albumIntroPanel.contains(event.target)) setAlbumIntro(false);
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
    lastPointerType = event.pointerType;
    if (event.pointerType === "touch") return;

    if (!albumIntroTrigger.contains(event.target) && !albumIntroPanel.contains(event.target)) {
        setAlbumIntro(false);
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && albumIntroOpen) setAlbumIntro(false);
});

function resetTouchGuide(visible) {
    clearTimeout(touchGuideTimer);
    touchGuide.classList.remove("is-intro-reveal", "has-intro-accent");
    touchGuide.classList.toggle("is-ready", visible);
}

function stopMusicIntro(completed = false) {
    if (!orbit.classList.contains("is-introducing")) return;
    orbit.classList.remove("is-introducing");
    if (completed) queueInitialLogo();
    else cancelLogoAutoplay();
    if (music.hidden) return;
    if (completed) queueOrbitPulse(0);

    clearTimeout(touchGuideTimer);
    touchGuideTimer = setTimeout(() => {
        touchGuide.classList.add("is-ready", "is-intro-reveal");
        touchGuide.classList.toggle("has-intro-accent", !touchedItem);
    }, 500);
}

function playMusicIntro() {
    setAlbumIntro(false);
    stopMusicIntro();
    stopOrbitPulse();
    resetTouchGuide(reducedMusicMotion.matches);
    if (reducedMusicMotion.matches) return;

    // Commit the removed class before relaunching the CSS timeline.
    void orbit.offsetWidth;
    orbit.classList.add("is-introducing");
}

orbit.addEventListener("animationend", (event) => {
    if (event.animationName === "music-title-in") stopMusicIntro(true);
});
window.addEventListener("pageshow", (event) => {
    if (event.persisted && detail.hidden) suppressRestoredHover = true;
    if (event.persisted) restartOrbitRest();
});
window.addEventListener("pagehide", () => {
    stopMusicIntro();
    resetTouchGuide(!music.hidden);
    resetTrackPreview();
    setAlbumIntro(false);
    orbitPointers.clear();
    stopOrbitPulse();
});
reducedMusicMotion.addEventListener("change", () => {
    if (!reducedMusicMotion.matches) return;
    stopMusicIntro();
    resetTouchGuide(!music.hidden);
});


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
        if (!image.srcset && image.currentSrc && image.currentSrc !== image.src) return;

        image.hidden = false;
        placeholder.hidden = true;
    };
    image.src = `images/albums/${variant}/${filename}`;
    if (image.complete && image.naturalWidth) image.onload();
}

// 가사는 lyrics.js에서 관리합니다. 발매 정보는 트랙의 releaseDate (YYYY-MM-DD), platforms를 사용합니다.
// platforms는 아래 이름을 키로 하고 공식 HTTPS 링크를 값으로 사용합니다.
const creditGroups = [
    ["Lyric", "Composed", "Produced"],
    ["Vocal", "Guitar", "Bass", "Keyboard", "Drum"],
    ["Mixed", "Mastered"],
    ["Artwork"],
];
const creditCanvas = document.querySelector(".credit-spotlight");
const spotlight = creditCanvas && typeof createCreditSpotlight === "function"
    ? createCreditSpotlight(creditCanvas, creditGroups.flat().map((role) => role + " by 고대언"),
        (target, x, y) => target?.closest("a, button, .album-heading, .album-intro, .preview, .editorial-symbol, .editorial-kicker, .editorial-page h2, .editorial-line, .editorial-copy p, .about-period")
            || (!music.hidden && isInPreviewGap({ clientX: x, clientY: y })))
    : null;
const trackButtons = [];
let routeIndex = null;
let routePage = "";
let requestedIndex;
let requestedPage;
let requestedLyric;
let activePageTransition;
let routeVersion = 0;
let replayIntroForRoute = false;

function trackNumber(index) {
    return String(index + 1).padStart(2, "0");
}

function trackHash(index) {
    return "#track/" + trackNumber(index);
}

function readTrackRoute() {
    const match = /^#track\/(\d{2})(?:\/lyrics\/([a-z0-9-]+))?$/.exec(location.hash);
    const index = match ? Number(match[1]) - 1 : -1;
    const valid = index >= 0 && index < tracks.length;
    return { index: valid ? index : null, lyric: valid ? match[2] : undefined };
}


function renderCredits(track) {
    const section = document.querySelector("#detail-credits");
    const groups = document.querySelector("#credit-groups");
    groups.replaceChildren();
    section.hidden = track.showCredits === false;
    if (section.hidden) return;

    const omitted = track.omitCredits || [];
    for (const group of creditGroups) {
        const lines = group.filter((role) => !omitted.includes(role));
        if (!lines.length) continue;

        const paragraph = document.createElement("p");
        paragraph.textContent = lines.map((role) => role + " by 고대언").join("\n");
        groups.append(paragraph);
    }
}

const appleMusicLink = document.querySelector("#detail-apple-music");
const youtubeLink = document.querySelector("#detail-youtube");
for (const link of [appleMusicLink, youtubeLink]) {
    link.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "touch") link.classList.add("is-pressed");
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
        link.addEventListener(event, () => link.classList.remove("is-pressed"));
    }
}

function renderRelease(track) {
    const date = track.released ? track.releaseDate : "";
    const duration = track.released ? track.duration : "";
    const url = track.released ? track.platforms?.["Apple Music"] : "";
    const release = document.querySelector("#detail-release");
    const runtime = document.querySelector("#detail-duration");
    const link = appleMusicLink;
    link.classList.remove("is-pressed");

    release.textContent = date?.replaceAll("-", ".") || "";
    release.dateTime = date || "";
    release.hidden = !date;
    runtime.textContent = duration || "";
    runtime.hidden = !duration;
    document.querySelector("#detail-release-meta").hidden = !date && !duration;

    if (url) {
        link.href = url;
    } else {
        link.removeAttribute("href");
    }
    link.hidden = !url;
    const youtubeUrl = track.released ? track.platforms?.YouTube : null;
    youtubeLink.classList.remove("is-pressed");
    youtubeLink.hidden = !youtubeUrl;
    if (youtubeUrl) {
        youtubeLink.href = youtubeUrl;
    } else {
        youtubeLink.removeAttribute("href");
    }

    document.querySelector("#detail-release-info").hidden = !date && !duration && !url && !youtubeUrl;
}

function renderStoryLink(selector, index) {
    const link = document.querySelector(selector);
    const track = tracks[index];
    const thumbnail = link.querySelector(".booklet-thumbnail");
    const image = document.createElement("img");
    const placeholder = document.createElement("span");
    image.alt = "";
    image.decoding = "async";
    link.href = trackHash(index);
    link.querySelector(".booklet-story-title").textContent = track.title;
    thumbnail.classList.toggle("is-unreleased", !track.released);
    thumbnail.replaceChildren(image, placeholder);
    loadCover(image, placeholder, trackNumber(index), track, "thumbnail");
}

function renderBooklet(index) {
    const track = tracks[index];
    const number = trackNumber(index);
    document.querySelector("#detail-story").textContent = track.story;
    document.querySelector("#detail-catalog").textContent = track.catalog;
    detailTitle.textContent = track.title;
    document.querySelector("#detail-artwork").classList.toggle("is-released", track.released);
    document.querySelector("#detail-cover").classList.toggle("is-unreleased", !track.released);
    document.querySelector("#detail-status").hidden = track.released;
    detailImage.alt = track.title + (track.released ? " 앨범커버" : " 앨범커버 미리보기");
    loadCover(detailPreviewImage, detailNumber, number, track, "thumbnail");
    loadCover(detailImage, detailNumber, number, track, "detail");

    lyricConnections.render(track, index);
    renderCredits(track);
    renderRelease(track);
    renderStoryLink("#previous-story", (index + tracks.length - 1) % tracks.length);
    renderStoryLink("#next-story", (index + 1) % tracks.length);
    const dots = document.querySelector(".booklet-index-orbit").children;
    for (const [dotIndex, dot] of Array.from(dots).entries()) {
        if (dotIndex === index) dot.setAttribute("aria-current", "page");
        else dot.removeAttribute("aria-current");
    }
    document.querySelector(".booklet-index-link").setAttribute("aria-label", number + "번 트랙에서 Album Index로 돌아가기");
}

function resetTrackPreview() {
    cancelHoverReset();
    hoveredItem = null;
    focusedItem = null;
    touchedItem = null;
    selectingPointer = null;
    updatePreview();
}

function showRoute(index, page, direction, animate, lyric, savedScroll, lyricNavigation, sharedLyric) {
    if (detailDisc) {
        detailDisc.classList.remove("is-fitted");
        detailDisc.hidden = index === null || !tracks[index].released;
    }
    const fromPage = routePage;
    const fromTrack = routeIndex !== null;
    const isMusic = index === null && !page;
    suppressRestoredHover = isMusic && (fromTrack || fromPage);
    routeIndex = index;
    routePage = page;
    resetTrackPreview();
    setAlbumIntro(false);
    stopMusicIntro();
    resetTouchGuide(isMusic);
    detail.classList.remove("booklet-enter", "booklet-previous", "booklet-next", "booklet-lyric-route", "booklet-story-enter", "booklet-shared-entry");
    music.classList.remove("route-fade-in");
    music.hidden = !isMusic;
    about.hidden = page !== "about";
    detail.hidden = index === null;
    if (shop) shop.hidden = page !== "shop";
    const activeMenu = page === "shop" ? shopMenu : page === "about" ? aboutMenu : musicMenu;
    document.title = page ? activeMenu.textContent + " — 고대언" : siteTitle;
    for (const menu of [musicMenu, aboutMenu, shopMenu]) {
        if (!menu) continue;
        if (menu === activeMenu) menu.setAttribute("aria-current", "page");
        else menu.removeAttribute("aria-current");
    }

    if (index === null) {
        window.scrollTo({ top: 0, behavior: "instant" });
        if (animate && isMusic && (fromPage || (fromTrack && mobileTransition.matches))) {
            music.classList.add("route-fade-in");
        }
        if (page === "about") aboutTitle.focus({ preventScroll: true });
        if (page === "shop") shop.querySelector("h2").focus({ preventScroll: true });
    } else {
        renderBooklet(index);
        if (!lyricConnections.prepareVisit(lyric, savedScroll)) window.scrollTo({ top: 0, behavior: "instant" });
        if (animate) {
            void detail.offsetWidth;
            if (lyricNavigation) {
                if (!sharedLyric) detail.classList.add("booklet-lyric-route");
            } else {
                detail.classList.add("booklet-enter");
                if (direction) detail.classList.add("booklet-" + direction);
            }
        }
        if (!lyric && !Number.isFinite(savedScroll)) {
            void detail.offsetWidth;
            detail.classList.add("booklet-story-enter");
        }
        detailTitle.focus({ preventScroll: true });
        fitDetailDisc();
    }
    spotlight?.setVisible(index === null);
}

function routeToHash({ initial = false, replayIntro = false, restoreScroll = false, lyricSource } = {}) {
    const { index, lyric } = readTrackRoute();
    const page = location.hash === "#about" ? "about"
        : location.hash === "#shop" && shop && shopMenu ? "shop" : "";
    if (requestedIndex === index && requestedLyric === lyric && requestedPage === page) {
        if (index === null && !page && replayIntro) {
            if (activePageTransition) replayIntroForRoute = true;
            else playMusicIntro();
        }
        return;
    }
    stopOrbitPulse();
    requestedIndex = index;
    requestedPage = page;
    requestedLyric = lyric;
    const savedScroll = restoreScroll ? history.state?.lyricScroll : undefined;
    replayIntroForRoute = index === null && !page && replayIntro;
    if (!replayIntroForRoute) resetLogoInteraction();
    const version = ++routeVersion;
    activePageTransition?.skipTransition();
    resetDetailDiscMotion();
    document.querySelectorAll(".shared-booklet-cover, .shared-lyric-expression").forEach((element) =>
        element.classList.remove("shared-booklet-cover", "shared-lyric-expression"));

    const previous = routeIndex;
    const previousPage = routePage;
    const detailCover = document.querySelector("#detail-cover");
    const entering = previous === null && !previousPage && index !== null;
    const leaving = previous !== null && index === null && !page;
    const direction = previous !== null && index !== null && previous !== index
        ? (index === (previous + tracks.length - 1) % tracks.length ? "previous" : "next")
        : "";
    const animate = !initial && !reducedMusicMotion.matches;
    const supportsTransition = !mobileTransition.matches && typeof document.startViewTransition === "function";
    const shared = animate && (entering || leaving) && supportsTransition;
    const lyricNavigation = Boolean(lyricSource?.isConnected && previous !== null && index !== null);
    const sharedLyric = animate && lyricNavigation && Boolean(lyric) && supportsTransition;
    document.documentElement.classList.toggle("is-lyric-transition", sharedLyric);
    document.documentElement.classList.toggle("booklet-returning", shared && leaving);
    document.documentElement.classList.toggle("is-booklet-transition", shared);
    const update = () => {
        if (version !== routeVersion) return;
        lyricConnections.clear();
        if (index !== previous || page !== previousPage || initial) showRoute(index, page, direction, animate, lyric, savedScroll, lyricNavigation, sharedLyric);
        else lyricConnections.prepareVisit(lyric, savedScroll);
        if (sharedLyric) lyricConnections.sharedExpression()?.classList.add("shared-lyric-expression");
        if (shared) {
            if (entering) detail.classList.add("booklet-shared-entry");
            const destination = entering ? detailCover : trackButtons[previous].querySelector(".track-cover");
            destination.classList.add("shared-booklet-cover");
        }
    };
    const finish = () => {
        if (version !== routeVersion) return;
        document.querySelectorAll(".shared-booklet-cover, .shared-lyric-expression").forEach((element) =>
        element.classList.remove("shared-booklet-cover", "shared-lyric-expression"));
        activePageTransition = undefined;
        document.documentElement.classList.remove("booklet-returning", "is-lyric-transition", "is-booklet-transition");
        if (index !== null) revealDetailDisc(version, shared || sharedLyric);
        if (index === null && !page) {
            if (previous !== null) {
                restoringTrackFocus = true;
                trackButtons[previous].focus({ preventScroll: true });
                restoringTrackFocus = false;
            }
            if (replayIntroForRoute) {
                replayIntroForRoute = false;
                playMusicIntro();
            } else {
                queueOrbitPulse();
            }
        } else if (lyric && !Number.isFinite(savedScroll)) {
            // Reveal the emphasis after the booklet transition has settled.
            requestAnimationFrame(() => {
                const animations = detail.getAnimations();
                Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
                    if (version === routeVersion) lyricConnections.showHighlight();
                });
            });
        }
    };

    if (shared || sharedLyric) {
        if (sharedLyric) {
            lyricSource.classList.add("shared-lyric-expression");
        } else {
            const origin = entering ? trackButtons[index].querySelector(".track-cover") : detailCover;
            origin.classList.add("shared-booklet-cover");
        }
        activePageTransition = document.startViewTransition(update);
        activePageTransition.finished.then(finish, finish);
    } else {
        update();
        finish();
    }
}

function navigateTo(hash, options) {
    if (location.hash !== hash) history.pushState(null, "", hash);
    routeToHash(options);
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
    if (track.released) {
        image.sizes = "(min-width: 1024px) 200px, 145px";
        image.srcset = `images/albums/thumbnail/${track.cover} 600w, images/albums/detail/${track.cover} 1200w`;
    }
    art.append(image, placeholder);
    loadCover(image, placeholder, number, track, "thumbnail");

    button.addEventListener("focus", () => {
        if (restoringTrackFocus || !button.matches(":focus-visible")) return;

        focusedItem = item;
        setAlbumIntro(false);
        updatePreview();
    });
    button.addEventListener("blur", () => {
        if (focusedItem !== item) return;

        focusedItem = null;
        updatePreview();
    });
    button.addEventListener("click", (event) => {
        if (isTouchActivation(event) && touchedItem !== item) {
            stopMusicIntro();
            cancelHoverReset();
            hoveredItem = null;
            focusedItem = null;
            touchedItem = item;
            setAlbumIntro(false);
            updatePreview();
            return;
        }
        navigateTo(trackHash(index));
    });
    trackButtons.push(button);

    cover.append(art);
    if (!track.released) {
        const status = document.createElement("span");
        status.className = "cover-status";
        status.textContent = "UNRELEASED";
        cover.append(status);
    }
    const motion = document.createElement("span");
    motion.className = "track-motion";
    motion.append(cover);
    button.append(motion);
    if (track.released) {
        const disc = document.createElement("span");
        disc.className = "track-disc";
        disc.setAttribute("aria-hidden", "true");
        item.classList.add("has-disc");
        item.append(disc);
    }
    item.append(button, createPreview(track));
    const storyNumber = document.createElement("span");
    storyNumber.className = "mobile-story-number";
    storyNumber.setAttribute("aria-hidden", "true");
    storyNumber.textContent = number;
    item.append(storyNumber);
    trackList.append(item);
});

const logoLink = document.querySelector(".artist-logo");
const logoImage = logoLink.querySelector("img");
const logoMessage = document.querySelector(".logo-message");
const logoCanvas = document.querySelector(".logo-particles");
const logoMotion = reducedMusicMotion;
const logoPhrase = "With you, in every direction.";
const logoPauseAt = "With you,".length;
const logoTouchDevice = matchMedia("(hover: none) and (pointer: coarse)");
const logoHeading = logoLink.parentElement;
const headerMenu = document.querySelector("header nav");
let logoTypingTimer;
let logoTurnFrame;
let logoParticleFrame;
let logoAutoplayTimer;
let initialLogoPending = false;
let logoActivation;
let logoVersion = 0;

function fitLogoMessage() {
    logoHeading.classList.remove("logo-message-below");
    if (logoActivation !== "touch" && !compactScreen.matches) return;

    const text = logoMessage.textContent;
    logoMessage.textContent = logoPhrase;
    const room = Math.min(headerMenu.getBoundingClientRect().left - 14, document.documentElement.clientWidth - 16);
    logoHeading.classList.toggle("logo-message-below", logoMessage.getBoundingClientRect().right > room);
    logoMessage.textContent = text;
}

function clearLogoMessage() {
    cancelAnimationFrame(logoParticleFrame);
    logoParticleFrame = undefined;
    logoCanvas.hidden = true;
    logoMessage.classList.remove("is-dissolving");
    logoMessage.textContent = "";
}

function cancelLogoAutoplay() {
    clearTimeout(logoAutoplayTimer);
    initialLogoPending = false;
}

function queueInitialLogo() {
    if (!initialLogoPending) return;

    initialLogoPending = false;
    logoAutoplayTimer = setTimeout(() => {
        if (!music.hidden && !document.hidden && logoTouchDevice.matches) startLogoInteraction("touch");
    }, 500);
}

function resetLogoInteraction() {
    cancelLogoAutoplay();
    logoVersion += 1;
    logoActivation = undefined;
    clearTimeout(logoTypingTimer);
    cancelAnimationFrame(logoTurnFrame);
    logoLink.classList.remove("is-logo-active");
    clearLogoMessage();
}

function dissolveLogoMessage() {
    const text = logoMessage.textContent;
    const context = logoCanvas.getContext("2d", { willReadFrequently: true });
    if (!text || logoMotion.matches || !context || document.hidden) {
        clearLogoMessage();
        return;
    }

    const style = getComputedStyle(logoMessage);
    const bounds = logoMessage.getBoundingClientRect();
    const parent = logoHeading.getBoundingClientRect();
    const padding = 14;
    const scale = 2;
    const left = Math.max(0, bounds.left - padding);
    const top = Math.max(0, bounds.top - padding);
    const width = Math.min(document.documentElement.clientWidth - left, Math.ceil(bounds.right - left) + padding);
    const height = Math.ceil(bounds.bottom - top) + padding;
    logoCanvas.width = Math.floor(width * scale);
    logoCanvas.height = height * scale;
    logoCanvas.style.width = (logoCanvas.width / scale) + "px";
    logoCanvas.style.height = height + "px";
    logoCanvas.style.left = (left - parent.left) + "px";
    logoCanvas.style.top = (top - parent.top) + "px";

    context.scale(scale, scale);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.fillStyle = style.color;
    const metrics = context.measureText(text);
    const ascent = metrics.fontBoundingBoxAscent ?? parseFloat(style.fontSize) * .8;
    const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * .2;
    const baseline = bounds.top - top + (bounds.height + ascent - descent) / 2;
    context.fillText(text, bounds.left - left, baseline);

    const pixels = context.getImageData(0, 0, logoCanvas.width, logoCanvas.height).data;
    const particles = [];
    for (let y = 0; y < logoCanvas.height; y++) {
        for (let x = 0; x < logoCanvas.width; x++) {
            const alpha = pixels[(y * logoCanvas.width + x) * 4 + 3];
            if (alpha < 48) continue;

            // Each pixel starts at its own glyph position and drifts in an independent direction.
            const angle = Math.random() * Math.PI * 2;
            const range = 5 + Math.random() * 7;
            particles.push({
                x: (x + .5) / scale,
                y: (y + .5) / scale,
                size: .5 + Math.random(),
                opacity: alpha / 255,
                dx: Math.cos(angle) * range,
                dy: Math.sin(angle) * range,
            });
        }
    }

    if (!particles.length) {
        clearLogoMessage();
        return;
    }

    let startedAt;
    function draw(time) {
        startedAt ??= time;
        const progress = Math.min(1, (time - startedAt) / 1000);
        if (progress >= 1 || logoMotion.matches || document.hidden) {
            clearLogoMessage();
            return;
        }

        const distance = 1 - (1 - progress) ** 2;
        context.clearRect(0, 0, width, height);
        for (const particle of particles) {
            const size = particle.size * (1 - .8 * progress);
            context.globalAlpha = particle.opacity * (1 - progress) ** 1.5;
            context.fillRect(
                particle.x + particle.dx * distance - size / 2,
                particle.y + particle.dy * distance - size / 2,
                size,
                size,
            );
        }
        logoMessage.classList.add("is-dissolving");
        logoCanvas.hidden = false;
        logoParticleFrame = requestAnimationFrame(draw);
    }

    logoParticleFrame = requestAnimationFrame(draw);
}

function endLogoInteraction() {
    if (!logoActivation) return;

    logoVersion += 1;
    logoActivation = undefined;
    clearTimeout(logoTypingTimer);
    cancelAnimationFrame(logoTurnFrame);
    logoLink.classList.remove("is-logo-active");
    dissolveLogoMessage();
}

function startLogoInteraction(input) {
    cancelLogoAutoplay();
    if (document.hidden || logoActivation === input) return;

    const version = ++logoVersion;
    logoActivation = input;
    clearTimeout(logoTypingTimer);
    cancelAnimationFrame(logoTurnFrame);
    clearLogoMessage();
    fitLogoMessage();
    logoLink.classList.add("is-logo-active");

    function holdTouchMessage() {
        if (input === "touch") logoTypingTimer = setTimeout(endLogoInteraction, 3000);
    }

    if (logoMotion.matches) {
        logoMessage.textContent = logoPhrase;
        holdTouchMessage();
        return;
    }

    logoTurnFrame = requestAnimationFrame(async () => {
        if (version !== logoVersion) return;

        const turn = logoImage.getAnimations?.().find((animation) => animation.transitionProperty === "--logo-angle");
        try {
            await turn?.finished;
        } catch {
            return;
        }
        if (version !== logoVersion) return;

        let length = 0;
        function typeNextCharacter() {
            if (version !== logoVersion) return;

            length += 1;
            logoMessage.textContent = logoPhrase.slice(0, length);
            if (length < logoPhrase.length) {
                logoTypingTimer = setTimeout(typeNextCharacter, length === logoPauseAt ? 320 : 35);
            } else {
                holdTouchMessage();
            }
        }

        logoTypingTimer = setTimeout(typeNextCharacter, 50);
    });
}

logoLink.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && logoActivation !== "touch") startLogoInteraction("mouse");
});
logoLink.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && logoActivation === "mouse") endLogoInteraction();
});

window.addEventListener("resize", () => {
    if (logoActivation) fitLogoMessage();
    else if (logoParticleFrame !== undefined) clearLogoMessage();
});
document.fonts.ready.then(() => {
    if (logoActivation) fitLogoMessage();
});
window.addEventListener("pagehide", resetLogoInteraction);
document.addEventListener("visibilitychange", () => {
    document.documentElement.classList.toggle("is-page-hidden", document.hidden);
    if (document.hidden) resetLogoInteraction();
});

function returnToMusic(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    replayIntroForRoute = false;
    if (requestedIndex === null && !requestedPage) {
        window.scrollTo({ top: 0, behavior: "instant" });
    } else {
        navigateTo("#music");
    }
}

function restartMusicFromLogo(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cancelLogoAutoplay();
    if (isTouchActivation(event)) startLogoInteraction("touch");
    if (requestedIndex === null && !requestedPage) {
        resetTrackPreview();
        window.scrollTo({ top: 0, behavior: "instant" });
        routeToHash({ replayIntro: true });
    } else {
        navigateTo("#music", { replayIntro: true });
    }
}

logoMotion.addEventListener("change", resetLogoInteraction);
for (const menu of [aboutMenu, shopMenu]) menu?.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateTo(menu.hash);
});

const miniOrbit = document.querySelector(".booklet-index-orbit");
tracks.forEach((track, index) => {
    const dot = document.createElement("a");
    dot.className = "booklet-index-dot";
    dot.href = trackHash(index);
    dot.setAttribute("aria-label", trackNumber(index) + "번 트랙 " + track.title);
    dot.style.setProperty("--track-angle", `${baseAngles[index]}deg`);
    const label = document.createElement("span");
    label.setAttribute("aria-hidden", "true");
    label.textContent = String(index + 1);
    dot.append(label);
    miniOrbit.append(dot);
});

const credits = detail.querySelector("#detail-credits");
const lyricsSection = detail.querySelector("#detail-lyrics-section");
const bookletSpread = detail.querySelector(".booklet-spread");
const detailArtwork = detail.querySelector(".booklet-artwork");
const detailDisc = detailArtwork.querySelector(".detail-disc");
let detailDiscReady = false;

function fitDetailDisc() {
    if (compactScreen.matches || detail.hidden) return;

    const cover = detailArtwork.getBoundingClientRect();
    credits.style.setProperty("--detail-cover-height", cover.height + "px");
    if (!detailDisc || detailDisc.hidden) return;

    const boundary = credits.hidden ? bookletSpread.getBoundingClientRect().right : credits.getBoundingClientRect().left;
    const exposure = Math.min(cover.width * .45, boundary - cover.right - 12);
    detailDisc.classList.toggle("is-fitted", exposure >= cover.width * .12);
    detailDisc.style.setProperty("--detail-disc-exposure", Math.max(0, exposure) + "px");
    syncDetailDiscVisibility();
}

function resetDetailDiscMotion() {
    detailDiscReady = false;
    detailDisc?.classList.remove("is-revealed", "is-in-view");
}

function syncDetailDiscVisibility() {
    if (!detailDisc || detailDisc.hidden || detail.hidden || compactScreen.matches) return;

    const cover = detailArtwork.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportTop = viewport?.offsetTop ?? 0;
    const inView = cover.bottom > viewportTop && cover.top < viewportTop + (viewport?.height ?? innerHeight);
    detailDisc.classList.toggle("is-in-view", detailDiscReady && inView);
    if (detailDiscReady && inView && detailDisc.classList.contains("is-fitted")
        && !detailDisc.classList.contains("is-revealed")) {
        void detailDisc.offsetWidth;
        detailDisc.classList.add("is-revealed");
    }
}

async function revealDetailDisc(version, usedViewTransition) {
    if (!detailDisc || detailDisc.hidden) return;

    if (!usedViewTransition) {
        const animations = detail.getAnimations({ subtree: true }).filter(({ animationName }) =>
            animationName === "booklet-copy-in" || animationName === "lyric-route-in");
        await Promise.allSettled(animations.map(({ finished }) => finished));
    }
    if (version !== routeVersion) return;

    detailDiscReady = true;
    fitDetailDisc();
}

const discResize = new ResizeObserver(fitDetailDisc);
discResize.observe(bookletSpread);
discResize.observe(detailArtwork);
const discVisibility = new IntersectionObserver(syncDetailDiscVisibility);
discVisibility.observe(detailArtwork);
window.addEventListener("resize", fitDetailDisc);

function arrangeBooklet() {
    if (compactScreen.matches) lyricsSection.after(credits);
    else bookletSpread.append(credits);
}
compactScreen.addEventListener("change", arrangeBooklet);
arrangeBooklet();

function fitMobileStoryNumbers() {
    if (!compactScreen.matches || !orbit.offsetWidth) return;

    const bounds = orbit.getBoundingClientRect();
    const screenWidth = document.documentElement.clientWidth;
    trackButtons.forEach((button, index) => {
        const item = button.parentElement;
        const label = item.querySelector(".mobile-story-number");
        const angle = baseAngles[index] * Math.PI / 180;
        const x = Math.sin(angle);
        const ax = Math.abs(x);
        const ay = Math.abs(Math.cos(angle));
        const center = bounds.left + bounds.width * (.5 + .4 * x);
        const halfWidth = label.offsetWidth / 2;
        const padX = halfWidth + 4;
        const padY = label.offsetHeight / 2 + 4;
        const size = button.offsetWidth;
        const space = (x > 0 ? screenWidth - center : center) - halfWidth - 8;
        const limit = space / ax;
        const scale = Math.min(1.45, Math.max(1, 2 * Math.max(limit * ax - padX, limit * ay - padY) / size));
        const halfCover = size * scale / 2;
        let distance = Math.min((halfCover + padX) / ax, (halfCover + padY) / ay);
        const disc = item.querySelector(".track-disc");
        if (disc && getComputedStyle(disc).display !== "none" && x > 0) {
            const diameter = Math.min(size * 1.25, Math.max(limit * ax - padX, 2 * (limit * ay - padY)));
            distance = Math.max(distance, Math.min((diameter + padX) / ax, (diameter / 2 + padY) / ay));
            item.style.setProperty("--mobile-disc-diameter", String(diameter / size));
        } else {
            item.style.removeProperty("--mobile-disc-diameter");
        }
        item.style.setProperty("--mobile-cover-scale", String(scale));
        item.style.setProperty("--selected-number-distance", `${Math.min(limit, Math.max(bounds.width * .15, distance))}px`);
    });
}
new ResizeObserver(fitMobileStoryNumbers).observe(orbit);
window.addEventListener("resize", fitMobileStoryNumbers);
document.fonts.ready.then(fitMobileStoryNumbers);

for (const link of document.querySelectorAll('a[href="#music"]')) {
    link.addEventListener("click", link === logoLink ? restartMusicFromLogo : returnToMusic);
}
document.querySelector(".booklet-nav").addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#track/"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    navigateTo(link.getAttribute("href"));
});
window.addEventListener("hashchange", () => routeToHash());
window.addEventListener("popstate", () => routeToHash({ restoreScroll: true }));
detail.addEventListener("keydown", (event) => {
    if (event.key === "Escape") navigateTo("#music");
});
const lyricConnections = createLyricConnections(tracks, trackLyrics, navigateTo, loadCover);
const navigationType = performance.getEntriesByType("navigation")[0]?.type;
routeToHash({
    initial: true,
    replayIntro: navigationType !== "back_forward",
    restoreScroll: navigationType === "back_forward",
});
if (navigationType !== "back_forward" && !requestedPage && requestedIndex === null && logoTouchDevice.matches) {
    initialLogoPending = true;
    if (logoMotion.matches) queueInitialLogo();
}
