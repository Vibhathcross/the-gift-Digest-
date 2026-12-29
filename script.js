/**
 * LOVE GALLERY - Multi-Section Romantic Gallery with Automatic GitHub Sync
 * Repository: Vibhathcross/the-gift-Digest-
 */

const GITHUB_OWNER = "Vibhathcross";
const GITHUB_REPO = "the-gift-Digest-";

// Section definitions with display names and mapped GitHub folder names
const SECTIONS = {
    colophon: {
        title: "Monthly Colophon",
        folder: "colophon",
        sortByMonth: true,
        locked: true,
        // Local fallback list in case GitHub API is offline or rate-limited
        fallbackImages: [
            "colophon/01-january.jpg",
            "colophon/02-february.jpg",
            "colophon/03-march.jpeg",
            "colophon/04-april.jpeg",
            "colophon/05-may.jpeg",
            "colophon/06-june.jpeg",
            "colophon/07-july.jpeg",
            "colophon/08-august.jpeg",
            "colophon/09-september.jpeg",
            "colophon/10-october.jpg",
            "colophon/11-november.jpg",
            "colophon/12-december.jpg"
        ]
    },
    important_memories: {
        title: "Important Memories",
        folder: "important_memories",
        locked: true,
        fallbackImages: []
    },
    cosmic_love: {
        title: "The Cosmic Love Edition",
        isBook: true,
        locked: true
    },
    newyear_fantasy: {
        title: "Newyear Fantasy",
        isNewyear: true,
        locked: false
    }
};

// Global state
let currentSectionKey = null;
let currentImages = [];
let currentIndex = 0;
let isTransitioning = false;
let isOpeningEnvelope = false;
let imageLoadToken = 0;

// DOM Elements
const introScreen = document.getElementById('intro-screen');
const sectionsScreen = document.getElementById('sections-screen');
const galleryScreen = document.getElementById('gallery-screen');
const bookScreen = document.getElementById('book-screen');
const newyearScreen = document.getElementById('newyear-screen');
const navControls = document.getElementById('nav-controls');

const btnStart = document.getElementById('btn-start');
const btnBack = document.getElementById('btn-back');
const btnNext = document.getElementById('btn-next');
const btnPrev = document.getElementById('btn-prev');
const tapZoneNext = document.getElementById('tap-zone-next');
const tapZonePrev = document.getElementById('tap-zone-prev');

const imgActive = document.getElementById('img-active');
const imgNext = document.getElementById('img-next');
const loadingSpinner = document.getElementById('loading-spinner');
const iconArrow = document.getElementById('icon-arrow');
const iconReplay = document.getElementById('icon-replay');
const categoryTitleEl = document.getElementById('gallery-category-title');
const currentIndexEl = document.getElementById('current-index');
const totalCountEl = document.getElementById('total-count');
const galleryProgressWrap = document.getElementById('gallery-counter');
const galleryProgressFill = document.getElementById('gallery-progress-fill');

// Cosmic Book Elements
const btnBookBack = document.getElementById('btn-book-back');
const bookBtnPrev = document.getElementById('book-btn-prev');
const bookBtnNext = document.getElementById('book-btn-next');
const bookCurrentPageEl = document.getElementById('book-current-page');
const bookTotalPagesEl = document.getElementById('book-total-pages');
const bookTapPrev = document.getElementById('book-tap-prev');
const bookTapNext = document.getElementById('book-tap-next');
const btnSoundToggle = document.getElementById('btn-sound-toggle');
const bookPagesStack = document.getElementById('book-pages-stack');

// Old-money romantic password gate (SHA-256 hash stored instead of plaintext)
const PASSCODE_HASH = "0741d778caf60eb3f7654af5c4db499d9e411bf943e946f63c5f290d01963054";
const UNLOCK_STORAGE_KEY = "loveGalleryUnlocked";

function isUnlocked() {
    try {
        return sessionStorage.getItem(UNLOCK_STORAGE_KEY) === "1";
    } catch (e) {
        return false;
    }
}

async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return "";
}

function initLockScreen() {
    const lockScreen = document.getElementById("lock-screen");
    if (!lockScreen) {
        checkDirectRoute();
        return;
    }

    if (isUnlocked()) {
        lockScreen.classList.add("hidden-immediately");
        checkDirectRoute();
        return;
    }

    initLockDust();

    const form = document.getElementById("lock-form");
    const input = document.getElementById("lock-input");
    const inputWrap = document.getElementById("lock-input-wrap");
    const errorEl = document.getElementById("lock-error");
    const visBtn = document.getElementById("lock-toggle-vis");
    const eyeOpen = document.getElementById("icon-eye-open");
    const eyeClosed = document.getElementById("icon-eye-closed");

    if (visBtn && input) {
        visBtn.addEventListener("click", () => {
            const show = input.type === "password";
            input.type = show ? "text" : "password";
            if (eyeOpen) eyeOpen.classList.toggle("hidden", show);
            if (eyeClosed) eyeClosed.classList.toggle("hidden", !show);
            input.focus();
        });
    }

    if (input) {
        input.addEventListener("input", () => {
            if (errorEl) errorEl.classList.remove("visible");
        });
        setTimeout(() => {
            try { input.focus({ preventScroll: true }); } catch (e) {}
        }, 450);
    }

    let isChecking = false;
    if (form && input) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (isChecking) return;
            const value = input.value.trim().toLowerCase();
            if (!value) {
                if (errorEl) {
                    errorEl.textContent = "Please whisper the secret word first";
                    errorEl.classList.add("visible");
                }
                triggerShake(inputWrap);
                return;
            }

            isChecking = true;
            const digest = await sha256Hex(value);
            isChecking = false;

            if (digest === PASSCODE_HASH) {
                playPageChime();
                try { sessionStorage.setItem(UNLOCK_STORAGE_KEY, "1"); } catch (err) {}
                input.blur();
                lockScreen.classList.add("unlocking");
                setTimeout(() => {
                    lockScreen.classList.add("unlocked");
                    checkDirectRoute();
                }, 420);
                setTimeout(() => {
                    lockScreen.classList.add("hidden-immediately");
                }, 1350);
            } else {
                if (errorEl) {
                    errorEl.textContent = "That word does not open this seal — try again";
                    errorEl.classList.add("visible");
                }
                input.value = "";
                triggerShake(inputWrap);
                input.focus();
            }
        });
    }
}

function triggerShake(el) {
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
}

function initLockDust() {
    const canvas = document.getElementById("lock-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const motes = [];
    const count = window.innerWidth < 600 ? 22 : 38;
    for (let i = 0; i < count; i++) {
        motes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.8 + 0.5,
            a: Math.random() * 0.42 + 0.12,
            vy: Math.random() * 0.2 + 0.06,
            phase: Math.random() * Math.PI * 2,
            amp: Math.random() * 0.3 + 0.1,
            color: Math.random() > 0.3 ? "rgba(238, 206, 152," : "rgba(238, 184, 186,"
        });
    }

    const lockScreen = document.getElementById("lock-screen");
    function draw(t) {
        if (!lockScreen || lockScreen.classList.contains("hidden-immediately")) return;
        ctx.clearRect(0, 0, width, height);
        for (const m of motes) {
            m.y -= m.vy;
            m.x += Math.sin(t * 0.0005 + m.phase) * m.amp;
            if (m.y < -10) { m.y = height + 10; m.x = Math.random() * width; }
            const twinkle = 0.65 + 0.35 * Math.sin(t * 0.0014 + m.phase);
            ctx.fillStyle = `${m.color} ${m.a * twinkle})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
        }
        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initAmbientParticles();
    setupEventListeners();
    initLockScreen();
});

// Window hash change support (allows back/forward browser navigation)
window.addEventListener('hashchange', () => {
    if (isUnlocked()) {
        checkDirectRoute();
    }
});

let sealedToastTimer = null;
function showSealedToast(message = "This chapter is sealed — open Newyear Fantasy ✦") {
    const toast = document.getElementById('sealed-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    if (sealedToastTimer) clearTimeout(sealedToastTimer);
    sealedToastTimer = setTimeout(() => {
        toast.classList.remove('visible');
    }, 2800);
}

// Check if URL has a direct link to a section (e.g. #newyear)
function checkDirectRoute() {
    const hash = (window.location.hash || '').toLowerCase();
    const params = new URLSearchParams(window.location.search);
    const sectionParam = (params.get('section') || '').toLowerCase();

    const showLockedFallback = () => {
        [introScreen, galleryScreen, bookScreen, newyearScreen].forEach(s => {
            if (s) s.classList.remove('active');
        });
        if (sectionsScreen) sectionsScreen.classList.add('active');
        try {
            if (window.location.hash) {
                history.replaceState(null, '', window.location.pathname);
            }
        } catch (e) {}
        showSealedToast();
    };

    if (hash === '#cosmic' || hash === '#cosmic_love' || sectionParam === 'cosmic' || sectionParam === 'cosmic_love') {
        if (SECTIONS.cosmic_love.locked) {
            showLockedFallback();
            return;
        }
        [introScreen, sectionsScreen, galleryScreen, newyearScreen].forEach(s => {
            if (s) s.classList.remove('active');
        });
        openCosmicBook();
    } else if (hash === '#colophon' || sectionParam === 'colophon') {
        if (SECTIONS.colophon.locked) {
            showLockedFallback();
            return;
        }
        [introScreen, bookScreen, newyearScreen].forEach(s => {
            if (s) s.classList.remove('active');
        });
        openSection('colophon');
    } else if (hash === '#memories' || hash === '#important_memories' || sectionParam === 'important_memories' || sectionParam === 'memories') {
        if (SECTIONS.important_memories.locked) {
            showLockedFallback();
            return;
        }
        [introScreen, bookScreen, newyearScreen].forEach(s => {
            if (s) s.classList.remove('active');
        });
        openSection('important_memories');
    } else if (hash === '#newyear' || hash === '#newyear_fantasy' || sectionParam === 'newyear' || sectionParam === 'newyear_fantasy') {
        [introScreen, sectionsScreen, galleryScreen, bookScreen].forEach(s => {
            if (s) s.classList.remove('active');
        });
        openNewyearFantasy();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Intro wax seal -> Break open envelope, enter fullscreen & reveal collections
    btnStart.addEventListener('click', () => {
        if (isOpeningEnvelope) return;
        isOpeningEnvelope = true;
        requestFullScreen();
        playPageChime();
        introScreen.classList.add('opening');

        setTimeout(() => {
            introScreen.classList.remove('active');
            sectionsScreen.classList.add('active');
        }, 560);

        setTimeout(() => {
            introScreen.classList.remove('opening');
            isOpeningEnvelope = false;
        }, 1250);
    });

    // Back to sections button
    btnBack.addEventListener('click', () => {
        imageLoadToken++;
        isTransitioning = false;
        loadingSpinner.classList.add('hidden');
        if (galleryProgressWrap) {
            galleryProgressWrap.classList.remove('is-loading');
        }
        switchScreen(galleryScreen, sectionsScreen);
        navControls.classList.add('hidden');
        currentSectionKey = null;
    });

    // Cosmic Book Back button
    if (btnBookBack) {
        btnBookBack.addEventListener('click', () => {
            if (textAnimationTimer) {
                clearTimeout(textAnimationTimer);
                textAnimationTimer = null;
            }
            if (Array.isArray(window._inkTimers)) {
                window._inkTimers.forEach(t => clearTimeout(t));
                window._inkTimers = [];
            }
            switchScreen(bookScreen, sectionsScreen);
            currentSectionKey = null;
            try {
                if (window.location.hash) {
                    history.replaceState(null, '', window.location.pathname);
                }
            } catch (e) {}
        });
    }

    // Cosmic Book Navigation
    if (bookBtnNext) bookBtnNext.addEventListener('click', handleBookNext);
    if (bookBtnPrev) bookBtnPrev.addEventListener('click', handleBookPrev);
    if (bookTapNext) bookTapNext.addEventListener('click', handleBookNext);
    if (bookTapPrev) bookTapPrev.addEventListener('click', handleBookPrev);

    if (btnSoundToggle) {
        btnSoundToggle.addEventListener('click', () => {
            isSoundMuted = !isSoundMuted;
            btnSoundToggle.classList.toggle('muted', isSoundMuted);
            const nySoundBtn = document.getElementById('btn-ny-sound');
            if (nySoundBtn) nySoundBtn.classList.toggle('muted', isSoundMuted);
        });
    }

    // Section cards clicks
    document.querySelectorAll('.section-card').forEach(card => {
        card.addEventListener('click', () => {
            const sectionKey = card.getAttribute('data-section');
            const section = sectionKey && SECTIONS[sectionKey];
            if (!section) return;
            if (section.locked) {
                triggerShake(card);
                showSealedToast(`${section.title} is sealed — open Newyear Fantasy ✦`);
                return;
            }
            openSection(sectionKey);
        });
    });

    // Direct event listener for Newyear Fantasy button
    const btnOpenNewyear = document.getElementById('btn-open-newyear');
    if (btnOpenNewyear) {
        btnOpenNewyear.addEventListener('click', (e) => {
            e.stopPropagation();
            openSection('newyear_fantasy');
        });
    }

    // Gallery navigation
    btnNext.addEventListener('click', handleNext);
    btnPrev.addEventListener('click', handlePrev);
    if (tapZoneNext) tapZoneNext.addEventListener('click', handleNext);
    if (tapZonePrev) tapZonePrev.addEventListener('click', handlePrev);

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (!isUnlocked()) return;
        if (galleryScreen.classList.contains('active')) {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                handleNext();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                handlePrev();
            } else if (e.key === 'Escape') {
                btnBack.click();
            }
        } else if (bookScreen && bookScreen.classList.contains('active')) {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                handleBookNext();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                handleBookPrev();
            } else if (e.key === 'Escape') {
                btnBookBack.click();
            }
        } else if (newyearScreen && newyearScreen.classList.contains('active')) {
            if (e.key === 'Escape') {
                const nyBack = document.getElementById('btn-ny-back');
                if (nyBack) nyBack.click();
            }
        }
    });

    // Mobile touch gestures
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        if (!isUnlocked()) return;
        const deltaX = e.changedTouches[0].screenX - touchStartX;
        const deltaY = e.changedTouches[0].screenY - touchStartY;

        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (galleryScreen.classList.contains('active')) {
                if (deltaX < 0) {
                    handleNext();
                } else if (deltaX > 0) {
                    handlePrev();
                }
            } else if (bookScreen && bookScreen.classList.contains('active')) {
                if (deltaX < 0) {
                    handleBookNext();
                } else if (deltaX > 0) {
                    handleBookPrev();
                }
            }
        }
    }, { passive: true });
}

// Request Browser Fullscreen Mode
function requestFullScreen() {
    const docEl = document.documentElement;
    try {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            if (docEl.requestFullscreen) {
                docEl.requestFullscreen().catch(() => {});
            } else if (docEl.webkitRequestFullscreen) {
                docEl.webkitRequestFullscreen();
            } else if (docEl.msRequestFullscreen) {
                docEl.msRequestFullscreen();
            }
        }
    } catch (err) {
        console.log('Fullscreen request bypassed:', err);
    }
}

// Smooth transition between screens
function switchScreen(fromScreen, toScreen) {
    fromScreen.classList.remove('active');
    setTimeout(() => {
        toScreen.classList.add('active');
    }, 350);
}

// Open and load a specific section
async function openSection(sectionKey) {
    const section = SECTIONS[sectionKey];
    if (!section) return;

    if (section.locked) {
        showSealedToast(`${section.title} is sealed — open Newyear Fantasy ✦`);
        return;
    }

    currentSectionKey = sectionKey;

    if (section.isBook) {
        openCosmicBook();
        return;
    }

    if (section.isNewyear) {
        openNewyearFantasy();
        return;
    }

    categoryTitleEl.textContent = section.title;

    switchScreen(sectionsScreen, galleryScreen);
    navControls.classList.remove('hidden');
    loadingSpinner.classList.remove('hidden');
    if (galleryProgressWrap) {
        galleryProgressWrap.classList.add('is-loading');
        galleryProgressWrap.classList.remove('has-progress');
    }
    if (galleryProgressFill) galleryProgressFill.style.width = '0%';
    imgActive.classList.remove('active');
    imgNext.classList.remove('active');

    // Automatically fetch images from corresponding GitHub folder
    currentImages = await fetchImagesFromGitHub(section.folder, section.fallbackImages, {
        sortByMonth: Boolean(section.sortByMonth)
    });

    totalCountEl.textContent = currentImages.length;
    currentIndex = 0;

    if (currentImages.length > 0) {
        showImage(0);
    } else {
        loadingSpinner.classList.add('hidden');
        if (galleryProgressWrap) galleryProgressWrap.classList.remove('is-loading');
        currentIndexEl.textContent = "0";
        updateControls();
    }
}

const MONTH_ORDER = {
    january: 1, jan: 1,
    february: 2, feb: 2,
    march: 3, mar: 3,
    april: 4, apr: 4,
    may: 5,
    june: 6, jun: 6,
    july: 7, jul: 7,
    august: 8, aug: 8,
    september: 9, sept: 9, sep: 9,
    october: 10, oct: 10,
    november: 11, nov: 11,
    december: 12, dec: 12
};

function getMonthSortKey(fileName) {
    const match = fileName.match(/(?:^|[^a-z])(january|february|march|april|may|june|july|august|september|october|november|december|sept|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)(?:[^a-z]|$)/i);
    if (match) {
        return MONTH_ORDER[match[1].toLowerCase()] || 99;
    }
    return 99;
}

// Automatically fetch list of files from GitHub API
async function fetchImagesFromGitHub(folderName, fallbackList, options = {}) {
    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${folderName}`;
    const imageExtensions = /\.(jpe?g|png|webp|gif|svg)$/i;

    try {
        const response = await fetch(apiUrl, { cache: "no-store" });
        if (!response.ok) {
            throw new Error(`GitHub API returned status ${response.status}`);
        }
        const data = await response.json();
        
        if (Array.isArray(data)) {
            const seenShas = new Set();
            let items = data
                .filter(item => item.type === "file" && imageExtensions.test(item.name))
                .filter(item => {
                    if (!item.sha) return true;
                    if (seenShas.has(item.sha)) return false;
                    seenShas.add(item.sha);
                    return true;
                });

            if (options.sortByMonth) {
                items = items.slice().sort((a, b) => {
                    const monthDiff = getMonthSortKey(a.name) - getMonthSortKey(b.name);
                    if (monthDiff !== 0) return monthDiff;
                    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
                });
            }

            const imageUrls = items.map(item => item.download_url || encodeURI(`${folderName}/${item.name}`));
            
            if (imageUrls.length > 0) {
                return imageUrls;
            }
        }
    } catch (err) {
        console.warn(`Could not load images dynamically from GitHub for ${folderName}:`, err);
    }

    return fallbackList || [];
}

// Display image at specific index with smooth fade & loading shimmer
function showImage(newIndex) {
    if (newIndex < 0 || newIndex >= currentImages.length) return;

    const token = ++imageLoadToken;
    isTransitioning = true;
    currentIndex = newIndex;

    const incomingImg = imgActive.classList.contains('active') ? imgNext : imgActive;
    const outgoingImg = incomingImg === imgActive ? imgNext : imgActive;
    const targetSrc = currentImages[currentIndex];

    // Show shimmer while the next image loads (especially helpful for large photos on mobile)
    const shimmerTimer = setTimeout(() => {
        if (token === imageLoadToken) {
            loadingSpinner.classList.remove('hidden');
        }
    }, 120);

    const onImageReady = () => {
        clearTimeout(shimmerTimer);
        if (token !== imageLoadToken) return;
        loadingSpinner.classList.add('hidden');
        incomingImg.classList.add('active');
        outgoingImg.classList.remove('active');
        updateControls();

        setTimeout(() => {
            if (token === imageLoadToken) {
                isTransitioning = false;
            }
        }, 550);
    };

    incomingImg.onload = onImageReady;
    incomingImg.onerror = () => {
        clearTimeout(shimmerTimer);
        if (token !== imageLoadToken) return;
        loadingSpinner.classList.add('hidden');
        isTransitioning = false;
        updateControls();
    };

    incomingImg.src = targetSrc;

    if (incomingImg.complete && incomingImg.naturalWidth > 0) {
        onImageReady();
    }
}

// Next photo handler
function handleNext() {
    if (isTransitioning || currentImages.length === 0) return;

    if (currentIndex < currentImages.length - 1) {
        showImage(currentIndex + 1);
    } else {
        // Replay from first image of this collection
        showImage(0);
    }
}

// Previous photo handler
function handlePrev() {
    if (isTransitioning || currentIndex <= 0 || currentImages.length === 0) return;
    showImage(currentIndex - 1);
}

// Update UI Controls & Rose-Gold Hairline Progress Bar
function updateControls() {
    if (currentImages.length === 0) {
        currentIndexEl.textContent = "0";
        totalCountEl.textContent = "0";
        if (galleryProgressWrap) {
            galleryProgressWrap.classList.remove('has-progress', 'is-loading');
            galleryProgressWrap.setAttribute('aria-valuemax', '0');
            galleryProgressWrap.setAttribute('aria-valuenow', '0');
        }
        if (galleryProgressFill) {
            galleryProgressFill.style.width = '0%';
        }
        btnPrev.classList.add('hidden');
        iconArrow.classList.remove('hidden');
        iconReplay.classList.add('hidden');
        return;
    }

    const total = currentImages.length;
    const position = currentIndex + 1;
    const pct = Math.min(100, Math.max(0, (position / total) * 100));

    currentIndexEl.textContent = position;
    totalCountEl.textContent = total;

    if (galleryProgressWrap) {
        galleryProgressWrap.classList.remove('is-loading');
        galleryProgressWrap.classList.add('has-progress');
        galleryProgressWrap.setAttribute('aria-valuemax', String(total));
        galleryProgressWrap.setAttribute('aria-valuenow', String(position));
    }
    if (galleryProgressFill) {
        galleryProgressFill.style.width = `${pct}%`;
    }

    // Previous button visibility
    if (currentIndex > 0) {
        btnPrev.classList.remove('hidden');
    } else {
        btnPrev.classList.add('hidden');
    }

    // Next / Replay icon toggle
    if (currentIndex === currentImages.length - 1) {
        iconArrow.classList.add('hidden');
        iconReplay.classList.remove('hidden');
        btnNext.setAttribute('title', 'Replay Collection');
    } else {
        iconArrow.classList.remove('hidden');
        iconReplay.classList.add('hidden');
        btnNext.setAttribute('title', 'Next Memory');
    }
}

// Soft Ambient Heart Particle Animation
function initAmbientParticles() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = window.innerWidth < 600 ? 16 : 24;

    class HeartParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = height + Math.random() * 100;
            this.size = Math.random() * 10 + 6;
            this.speedY = Math.random() * 0.5 + 0.25;
            this.speedX = (Math.random() - 0.5) * 0.35;
            this.opacity = Math.random() * 0.35 + 0.15;
        }

        update() {
            this.y -= this.speedY;
            this.x += Math.sin(this.y * 0.01) * 0.4 + this.speedX;

            if (this.y < -30) {
                this.reset();
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.fillStyle = `rgba(180, 110, 125, ${this.opacity})`;
            ctx.beginPath();
            
            const s = this.size / 15;
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-10 * s, -10 * s, -15 * s, 5 * s, 0, 15 * s);
            ctx.bezierCurveTo(15 * s, 5 * s, 10 * s, -10 * s, 0, 0);
            ctx.fill();

            ctx.restore();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        const p = new HeartParticle();
        p.y = Math.random() * height;
        particles.push(p);
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }

    animate();
}

// ==========================================
// THE COSMIC LOVE EDITION - FANTASY BOOK SYSTEM
// ==========================================

const COSMIC_PAGES = [
    {
        chapterNum: "I",
        chapterTitle: "Two Different Worlds",
        seal: "1",
        caption: "Our story began across separate stars, where two different worlds found their way to one another.",
        paragraphs: [
            "Remember how two people from entirely different worlds, with different backgrounds, lifestyles, and ways of seeing life, somehow found their way to each other.",
            "How the very differences that could have kept us apart became the reasons we learned, grew, and came closer."
        ],
        accentQuote: "And even now, despite all that makes us different, we continue to choose each other. Perhaps our love was never about belonging to the same world, but about creating a beautiful little world of our own."
    },
    {
        chapterNum: "II",
        chapterTitle: "Sanctuary & Cosmic Energy",
        seal: "2",
        caption: "Where fingers intertwine and time pauses... Your hands speak the feelings that words cannot.",
        paragraphs: [
            "Remember how holding your hand always felt like coming home—a place where my heart could be completely at peace.",
            "Your hands speak the feelings words cannot, as if an unseen cosmic energy connects our souls and makes our bond deeper than ordinary love."
        ],
        accentQuote: "In the quiet warmth of your hand, I found an entire sanctuary where the universe makes sense."
    },
    {
        chapterNum: "III",
        chapterTitle: "When Nature Kept Us Close",
        seal: "3",
        caption: "Raindrops, laughter & delayed goodbyes... As if nature itself was trying to keep us together.",
        paragraphs: [
            "Remember those two beautiful moments when I felt like nature itself was trying to keep us together. That day at Microwave Viewpoint, when the unexpected rain turned our little walk into a carefree adventure filled with laughter and childish joy.",
            "And those other moments when rain delayed our goodbyes, giving us a little more time together even when disagreements stood between us."
        ],
        accentQuote: "Perhaps they were just coincidences, but my heart loved believing that the rain and nature had their own little ways of keeping us close."
    },
    {
        chapterNum: "IV",
        chapterTitle: "Moonlight, Fireflies & You",
        seal: "4",
        caption: "Moonlight, fireflies, and a gentle breeze... Yet nothing shone brighter than the blush on your face.",
        paragraphs: [
            "Remember how the night embraced us with moonlight, fireflies, and a gentle breeze, as if the universe had woven a little world just for us.",
            "Yet, nothing shone brighter than the blush on your face—a fleeting magic I wished time would never take away."
        ],
        accentQuote: "Holding the sun, walking beneath fireflies, and choosing you across every lifetime."
    }
];

let currentBookPage = 0;
let isBookFlipping = false;
let textAnimationTimer = null;
let isSoundMuted = false;
let isCosmicStarsInitialized = false;

function openCosmicBook() {
    if (SECTIONS.cosmic_love.locked) {
        showSealedToast("The Cosmic Love Edition is sealed — open Newyear Fantasy ✦");
        return;
    }
    if (navControls) navControls.classList.add('hidden');
    switchScreen(sectionsScreen, bookScreen);
    try {
        if (!isCosmicStarsInitialized) {
            initCosmicStars();
            isCosmicStarsInitialized = true;
        }
    } catch (err) {
        console.warn('Canvas init bypassed:', err);
    }
    currentBookPage = 0;
    renderBookFolio(0, false);
    try {
        if (window.location.hash !== '#cosmic') {
            history.replaceState(null, '', '#cosmic');
        }
    } catch (e) {}
}

function renderBookFolio(pageIndex) {
    const stack = bookPagesStack || document.getElementById('book-pages-stack');
    if (!stack) return;
    const page = COSMIC_PAGES[pageIndex];
    if (!page) return;

    // Cancel any previous word reveal timers so rapid taps stay crisp
    if (textAnimationTimer) {
        clearTimeout(textAnimationTimer);
        textAnimationTimer = null;
    }
    if (Array.isArray(window._inkTimers)) {
        window._inkTimers.forEach(t => clearTimeout(t));
    }
    window._inkTimers = [];

    isBookFlipping = true;
    playPageChime();

    // Format paragraphs with soft ink-reveal word spans
    const paragraphsHtml = page.paragraphs.map((p, pIdx) => {
        const words = p.trim().split(/\s+/);
        let wordsHtml = '';
        if (pIdx === 0 && words.length > 0) {
            const firstWord = words[0];
            const firstLetter = firstWord.charAt(0);
            const restOfFirstWord = firstWord.slice(1);
            wordsHtml += `<span class="letter-drop-cap">${firstLetter}</span><span class="ink-word">${restOfFirstWord}</span> `;
            for (let i = 1; i < words.length; i++) {
                wordsHtml += `<span class="ink-word">${words[i]}</span> `;
            }
        } else {
            wordsHtml = words.map(w => `<span class="ink-word">${w}</span>`).join(' ');
        }
        return `<p>${wordsHtml}</p>`;
    }).join('');

    const quoteWordsHtml = page.accentQuote
        .trim()
        .split(/\s+/)
        .map(w => `<span class="ink-word">${w}</span>`)
        .join(' ');

    const pageEl = document.createElement('div');
    pageEl.className = 'letter-page';
    pageEl.innerHTML = `
        <div class="letter-page-inner">
            <div class="letter-chapter-num">Chapter ${page.chapterNum}</div>
            <h2 class="letter-chapter-title">${page.chapterTitle}</h2>
            <div class="letter-divider">· ✦ ·</div>
            <div class="letter-body">
                ${paragraphsHtml}
                <div class="letter-quote">“${quoteWordsHtml}”</div>
            </div>
            <div class="letter-flourish">✦</div>
        </div>
    `;

    // Fade out existing text smoothly — background image never moves!
    const existingPages = stack.querySelectorAll('.letter-page');
    const mountNewPage = () => {
        stack.appendChild(pageEl);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                pageEl.classList.add('active');
                triggerNarrativeAnimation(pageEl);
                isBookFlipping = false;
            });
        });
    };

    if (existingPages.length > 0) {
        existingPages.forEach(oldPage => {
            oldPage.classList.remove('active');
            oldPage.classList.add('exiting');
        });
        textAnimationTimer = setTimeout(() => {
            existingPages.forEach(oldPage => oldPage.remove());
            mountNewPage();
        }, 380);
    } else {
        mountNewPage();
    }

    updateBookControls();
}

function updateBookControls() {
    if (bookCurrentPageEl) bookCurrentPageEl.textContent = COSMIC_PAGES[currentBookPage].chapterNum;
    if (bookTotalPagesEl) bookTotalPagesEl.textContent = "IV";

    if (bookBtnPrev) {
        bookBtnPrev.disabled = (currentBookPage === 0);
    }

    if (bookBtnNext) {
        if (currentBookPage === COSMIC_PAGES.length - 1) {
            bookBtnNext.innerHTML = `<span>Read Again</span> <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6"></path><path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>`;
        } else {
            bookBtnNext.innerHTML = `<span>Next Page</span> <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`;
        }
    }
}

function handleBookNext() {
    if (isBookFlipping) return;
    if (currentBookPage < COSMIC_PAGES.length - 1) {
        currentBookPage++;
        renderBookFolio(currentBookPage);
    } else {
        currentBookPage = 0;
        renderBookFolio(0);
    }
}

function handleBookPrev() {
    if (isBookFlipping || currentBookPage <= 0) return;
    currentBookPage--;
    renderBookFolio(currentBookPage);
}

function triggerNarrativeAnimation(pageEl) {
    if (!pageEl) return;
    const dropCap = pageEl.querySelector('.letter-drop-cap');
    const words = pageEl.querySelectorAll('.ink-word');
    const flourish = pageEl.querySelector('.letter-flourish');
    if (!words.length) return;

    window._inkTimers = window._inkTimers || [];

    const startDelay = 280;
    const stepMs = 46; // soft, poetic writing pace

    if (dropCap) {
        window._inkTimers.push(setTimeout(() => dropCap.classList.add('revealed'), startDelay - 60));
    }

    words.forEach((word, i) => {
        const timer = setTimeout(() => {
            word.classList.add('revealed');
        }, startDelay + i * stepMs);
        window._inkTimers.push(timer);
    });

    if (flourish) {
        const endTimer = setTimeout(() => {
            flourish.classList.add('revealed');
        }, startDelay + words.length * stepMs + 120);
        window._inkTimers.push(endTimer);
    }

    // Tap anywhere inside the letter to gently reveal all remaining words immediately
    pageEl.onclick = () => {
        window._inkTimers.forEach(t => clearTimeout(t));
        window._inkTimers = [];
        if (dropCap) dropCap.classList.add('revealed');
        words.forEach(w => w.classList.add('revealed'));
        if (flourish) flourish.classList.add('revealed');
    };
}

// Celestial audio synthesizer chime
let audioCtx = null;
function playPageChime() {
    if (isSoundMuted) return;
    try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtx) {
            audioCtx = new AudioCtor();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now);
        osc1.frequency.exponentialRampToValueAtTime(783.99, now + 0.35);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(659.25, now);
        osc2.frequency.exponentialRampToValueAtTime(1046.50, now + 0.45);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.55);
        osc2.stop(now + 0.55);
    } catch (e) {
        // Audio might be waiting for user gesture
    }
}

// Soft Golden Dust Motes drifting across the warm vintage letter
function initCosmicStars() {
    const canvas = document.getElementById('cosmic-book-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const motes = [];
    const moteCount = window.innerWidth < 600 ? 28 : 48;

    for (let i = 0; i < moteCount; i++) {
        motes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.9 + 0.6,
            alpha: Math.random() * 0.48 + 0.14,
            speedY: Math.random() * 0.22 + 0.08,
            driftPhase: Math.random() * Math.PI * 2,
            driftAmp: Math.random() * 0.35 + 0.12,
            pulseSpeed: Math.random() * 0.0018 + 0.0008,
            color: Math.random() > 0.35 ? 'rgba(248, 224, 174,' : 'rgba(255, 240, 215,'
        });
    }

    function animateDust(time) {
        if (!bookScreen || !bookScreen.classList.contains('active')) {
            requestAnimationFrame(animateDust);
            return;
        }

        ctx.clearRect(0, 0, width, height);

        motes.forEach(m => {
            m.y -= m.speedY;
            m.x += Math.sin(time * 0.0006 + m.driftPhase) * m.driftAmp;

            if (m.y < -10) {
                m.y = height + 10;
                m.x = Math.random() * width;
            }
            if (m.x < -10) m.x = width + 10;
            if (m.x > width + 10) m.x = -10;

            const twinkle = 0.65 + 0.35 * Math.sin(time * m.pulseSpeed + m.driftPhase);
            const alpha = m.alpha * twinkle;

            ctx.fillStyle = `${m.color} ${alpha})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        requestAnimationFrame(animateDust);
    }

    requestAnimationFrame(animateDust);
}


// ==========================================
// NEWYEAR FANTASY — 2027 WISHING EXPERIENCE
// ==========================================
const NY_LETTER_LINES = [
    { text: "My Dearest Love,", cls: "salutation" },
    { text: "As we stand at the edge of 2026 — remembering every color, every laugh, every quiet glance, right down to its last golden sunset —", cls: "" },
    { text: "I realize the best part of this whole year wasn't any place we went, but having you beside me through all of it.", cls: "" },
    { text: "May 2027 bring us softer mornings, louder laughter, braver dreams, and a thousand moments that feel just like home.", cls: "" },
    { text: "Thank you for being my peace, my favorite memory, and my forever.", cls: "" },
    { text: "Happy New Year, my love.", cls: "salutation" },
    { text: "— Always yours ✦", cls: "signature" }
];

const NY_TEASE_LINES = [
    "Nice try… the button is shy today 😉",
    "Are you really sure about that?",
    "Look how warmly Yes is waiting for you…",
    "Pretty please with fireworks on top? ✦",
    "Even the stars voted Yes."
];

// Target reveal instant: January 1, 2027, 12:00:00 AM local time
const NEWYEAR_UNLOCK_AT = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

let isNewyearInit = false;
let isNyEnvelopeOpened = false;
let isNyLetterDone = false;
let isNyUnlockedByClock = false;
let nyTypingTimers = [];
let nyScrollTimer = null;
let nyCountdownTimer = null;
let nyNoAttempts = 0;
let nyLastDodgeTs = 0;
let nyFireworksBurstFn = null;

function isPastNewyearMidnight() {
    return Date.now() >= NEWYEAR_UNLOCK_AT;
}

function stopNyCountdown() {
    if (nyCountdownTimer) {
        clearInterval(nyCountdownTimer);
        nyCountdownTimer = null;
    }
}

function updateNyCountdownUI(animateReveal = false) {
    const gate = document.getElementById('ny-countdown-gate');
    const nyVideo = document.getElementById('ny-video');
    const now = Date.now();
    const diff = NEWYEAR_UNLOCK_AT - now;

    if (diff <= 0) {
        stopNyCountdown();
        if (!isNyUnlockedByClock) {
            isNyUnlockedByClock = true;
            if (animateReveal && gate && newyearScreen) {
                playPageChime();
                setTimeout(() => playPageChime(), 260);
                if (nyFireworksBurstFn) {
                    nyFireworksBurstFn(5);
                    setTimeout(() => nyFireworksBurstFn(4), 900);
                }
                gate.classList.add('is-revealing');
                setTimeout(() => {
                    newyearScreen.classList.remove('ny-is-counting-down');
                    gate.classList.remove('is-revealing');
                    const scroll = document.getElementById('ny-scroll');
                    if (scroll) scroll.scrollTop = 0;
                }, 850);
            } else if (newyearScreen) {
                newyearScreen.classList.remove('ny-is-counting-down');
            }
        }
        return true;
    }

    isNyUnlockedByClock = false;
    if (newyearScreen) newyearScreen.classList.add('ny-is-counting-down');
    if (nyVideo && !nyVideo.paused) nyVideo.pause();

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    const setDigit = (id, val) => {
        const el = document.getElementById(id);
        if (!el) return;
        const formatted = String(val).padStart(2, '0');
        if (el.textContent !== formatted) {
            el.textContent = formatted;
            el.classList.remove('tick-pop');
            void el.offsetWidth;
            el.classList.add('tick-pop');
        }
    };

    setDigit('ny-cd-days', days);
    setDigit('ny-cd-hours', hours);
    setDigit('ny-cd-mins', mins);
    setDigit('ny-cd-secs', secs);

    // Smooth seconds hairline progress bar
    const secBar = document.getElementById('ny-cd-sec-bar');
    if (secBar) {
        secBar.style.width = `${(((59 - secs) / 59) * 100).toFixed(2)}%`;
    }

    // Antique pocket-watch hands synced to live current time
    const nowDate = new Date(now);
    const curS = nowDate.getSeconds();
    const curM = nowDate.getMinutes() + curS / 60;
    const curH = (nowDate.getHours() % 12) + curM / 60;
    const secHand = document.getElementById('ny-watch-sec');
    const minHand = document.getElementById('ny-watch-min');
    const hrHand = document.getElementById('ny-watch-hour');
    if (secHand) secHand.style.transform = `rotate(${curS * 6}deg)`;
    if (minHand) minHand.style.transform = `rotate(${curM * 6}deg)`;
    if (hrHand) hrHand.style.transform = `rotate(${curH * 30}deg)`;

    return false;
}

function startNyCountdownGate() {
    stopNyCountdown();
    const alreadyOpen = updateNyCountdownUI(false);
    if (alreadyOpen) return;

    nyCountdownTimer = setInterval(() => {
        if (!newyearScreen || !newyearScreen.classList.contains('active')) return;
        updateNyCountdownUI(true);
    }, 1000);
}

function openNewyearFantasy() {
    if (navControls) navControls.classList.add('hidden');
    [introScreen, sectionsScreen, galleryScreen, bookScreen].forEach(s => {
        if (s) s.classList.remove('active');
    });
    if (newyearScreen) {
        setTimeout(() => newyearScreen.classList.add('active'), 120);
    }

    if (!isNewyearInit) {
        initNewyearPage();
        isNewyearInit = true;
    }

    startNyCountdownGate();

    const scroll = document.getElementById('ny-scroll');
    if (scroll) scroll.scrollTop = 0;

    try {
        if (window.location.hash !== '#newyear') {
            history.replaceState(null, '', '#newyear');
        }
    } catch (e) {}

    if (nyFireworksBurstFn) {
        setTimeout(() => nyFireworksBurstFn(isPastNewyearMidnight() ? 2 : 1), 450);
    }
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && newyearScreen && newyearScreen.classList.contains('active')) {
        updateNyCountdownUI(true);
    }
});

function initNewyearPage() {
    const nyBack = document.getElementById('btn-ny-back');
    const nySound = document.getElementById('btn-ny-sound');
    const nyVideo = document.getElementById('ny-video');
    const envBtn = document.getElementById('ny-envelope-btn');
    const envStage = document.getElementById('ny-envelope-stage');
    const envHint = document.getElementById('ny-env-hint');
    const letterCard = document.getElementById('ny-letter-card');
    const letterLinesEl = document.getElementById('ny-letter-lines');
    const letterTapHint = document.getElementById('ny-letter-tap-hint');
    const questionCard = document.getElementById('ny-question-card');
    const yesBtn = document.getElementById('ny-btn-yes');
    const noBtn = document.getElementById('ny-btn-no');
    const arena = document.getElementById('ny-btn-arena');
    const teaseEl = document.getElementById('ny-q-tease');
    const yesResult = document.getElementById('ny-yes-result');
    const videoSection = document.getElementById('ny-video-section');

    initNewyearFireworks();

    if (nyBack) {
        nyBack.addEventListener('click', () => {
            stopNyCountdown();
            if (nyVideo) nyVideo.pause();
            if (nyScrollTimer) {
                clearTimeout(nyScrollTimer);
                nyScrollTimer = null;
            }
            switchScreen(newyearScreen, sectionsScreen);
            currentSectionKey = null;
            try {
                if (window.location.hash) {
                    history.replaceState(null, '', window.location.pathname);
                }
            } catch (e) {}
        });
    }

    if (nySound) {
        nySound.addEventListener('click', () => {
            isSoundMuted = !isSoundMuted;
            nySound.classList.toggle('muted', isSoundMuted);
            if (btnSoundToggle) btnSoundToggle.classList.toggle('muted', isSoundMuted);
        });
    }

    // Act 1 -> Open sealed envelope
    if (envBtn) {
        envBtn.addEventListener('click', () => {
            if (isNyEnvelopeOpened) return;
            isNyEnvelopeOpened = true;
            playPageChime();
            envBtn.classList.add('opened');
            if (envHint) envHint.style.opacity = '0';
            if (nyFireworksBurstFn) nyFireworksBurstFn(3);

            setTimeout(() => {
                envBtn.classList.add('collapsed');
            }, 950);

            setTimeout(() => {
                if (envStage) envStage.classList.add('hidden-section');
                if (letterCard) letterCard.classList.remove('hidden-section');
                typeNewyearLetter(letterLinesEl, letterTapHint, questionCard);
            }, 1350);
        });
    }

    // Tap letter to instantly finish typing (keep selectable once done)
    if (letterCard) {
        letterCard.addEventListener('click', () => {
            if (isNyLetterDone) return;
            finishNewyearLetter(letterLinesEl, letterTapHint, questionCard);
        });
    }

    // Act 3 -> Playful growing "Yes" / drifting "No" (strictly clamped inside arena)
    const dodgeNoButton = (e) => {
        if (e) e.preventDefault();
        if (!noBtn || !yesBtn || !arena) return;
        const now = Date.now();
        if (now - nyLastDodgeTs < 140) return;
        nyLastDodgeTs = now;
        nyNoAttempts++;

        const arenaWidth = arena.clientWidth;
        const arenaHeight = arena.clientHeight;
        const btnW = noBtn.offsetWidth || 84;
        const btnH = noBtn.offsetHeight || 40;
        const pad = 8;

        // Place absolutely on first dodge so it never clips outside #ny-btn-arena
        if (noBtn.style.position !== 'absolute') {
            noBtn.style.position = 'absolute';
            noBtn.style.margin = '0';
            noBtn.style.transform = 'none';
        }

        const shrink = Math.max(0.72, 1 - nyNoAttempts * 0.045);
        const effW = btnW * shrink;
        const effH = btnH * shrink;
        const minX = pad;
        const maxX = Math.max(pad, arenaWidth - effW - pad);
        const minY = pad;
        const maxY = Math.max(pad, arenaHeight - effH - pad);

        // Pick a spot away from the center where Yes sits when space allows
        let x = minX + Math.random() * (maxX - minX);
        let y = minY + Math.random() * (maxY - minY);
        if (maxX - minX > 80) {
            const yesRect = yesBtn.getBoundingClientRect();
            const arenaRect = arena.getBoundingClientRect();
            const yesCx = (yesRect.left - arenaRect.left) + yesRect.width / 2;
            for (let attempt = 0; attempt < 6; attempt++) {
                const candX = minX + Math.random() * (maxX - minX);
                const candY = minY + Math.random() * (maxY - minY);
                if (Math.abs((candX + effW / 2) - yesCx) > yesRect.width * 0.58) {
                    x = candX;
                    y = candY;
                    break;
                }
            }
        }

        noBtn.style.left = `${x.toFixed(1)}px`;
        noBtn.style.top = `${y.toFixed(1)}px`;
        noBtn.style.transformOrigin = 'top left';
        noBtn.style.transform = `scale(${shrink.toFixed(2)})`;

        // Grow Yes smoothly (capped nicely so it never overflows mobile screens)
        const yesScale = Math.min(1.52, 1 + nyNoAttempts * 0.1);
        yesBtn.style.transform = `scale(${yesScale.toFixed(2)})`;

        if (teaseEl) {
            teaseEl.textContent = NY_TEASE_LINES[(nyNoAttempts - 1) % NY_TEASE_LINES.length];
        }
    };

    if (noBtn) {
        noBtn.addEventListener('mouseenter', dodgeNoButton);
        noBtn.addEventListener('touchstart', dodgeNoButton, { passive: false });
        noBtn.addEventListener('click', dodgeNoButton);
    }

    if (yesBtn) {
        yesBtn.addEventListener('click', () => {
            playPageChime();
            setTimeout(() => playPageChime(), 220);
            if (nyFireworksBurstFn) {
                nyFireworksBurstFn(5);
                setTimeout(() => nyFireworksBurstFn(4), 900);
            }
            if (arena) arena.classList.add('hidden');
            if (teaseEl) teaseEl.textContent = '';
            if (yesResult) yesResult.classList.remove('hidden');

            if (nyScrollTimer) clearTimeout(nyScrollTimer);
            nyScrollTimer = setTimeout(() => {
                nyScrollTimer = null;
                if (videoSection && newyearScreen && newyearScreen.classList.contains('active')) {
                    videoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 1450);
        });
    }

    initNewyearDownloadButton();
}

function initNewyearDownloadButton() {
    const dlHint = document.getElementById('ny-download-hint');

    const videoBtn = document.getElementById('ny-download-btn');
    const videoLabel = document.getElementById('ny-download-label');
    if (videoBtn && videoLabel) {
        attachAssetDownloader(videoBtn, videoLabel, dlHint, {
            mimeType: 'video/mp4',
            shareTitle: 'Monthly Colophon 2026 & New Year 2027',
            idleLabel: 'Save Keepsake Video',
            preparingText: 'Downloading full HD keepsake (8.8 MB)…',
            savedLabel: 'Video Saved ✦',
            savedHint: 'Check your Downloads folder to watch & share',
            iosReadyLabel: 'Tap to Save to Photos',
            iosReadyHint: 'Ready — tap once more and pick "Save Video"',
            iosDoneHint: 'Saved from your Share Sheet ✦',
            fallbackHint: 'Opening video directly — tap ⋮ or Share → Save',
            defaultFile: 'Monthly_Colophon_2026_NewYear_2027.mp4'
        });
    }

    const collageBtn = document.getElementById('ny-collage-dl-btn');
    if (collageBtn) {
        attachAssetDownloader(collageBtn, null, dlHint, {
            mimeType: 'image/png',
            shareTitle: 'Our Year in Love — 2026 Story Collage (HD)',
            idleLabel: '',
            preparingText: 'Saving full-clarity Story collage (2160×3840 PNG)…',
            savedLabel: '',
            savedHint: 'Full-clarity Story collage saved to Downloads ✦',
            iosReadyLabel: '',
            iosReadyHint: 'Collage ready — tap the photo icon once more → "Save Image"',
            iosDoneHint: 'Story collage saved from Share Sheet ✦',
            fallbackHint: 'Opening full-HD collage — long-press or Save Image',
            defaultFile: 'Our_Year_2026_Story_Collage_HD.png'
        });
    }
}

function attachAssetDownloader(dlBtn, dlLabel, dlHint, opts) {
    const assetUrl = dlBtn.getAttribute('data-asset-url') || dlBtn.getAttribute('href');
    const fileName = dlBtn.getAttribute('data-filename') || dlBtn.getAttribute('download') || opts.defaultFile;
    let cachedBlob = null;
    let cachedFile = null;
    let isDownloading = false;

    const isIOSLike = () => /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const canShareFile = (file) => {
        try {
            return Boolean(file && navigator.canShare && navigator.canShare({ files: [file] }));
        } catch (e) {
            return false;
        }
    };

    const setLabel = (text) => {
        if (dlLabel && text) dlLabel.textContent = text;
    };

    const setProgress = (pct) => {
        dlBtn.style.setProperty('--dl-pct', `${pct}%`);
        dlBtn.style.setProperty('--dl-pct-num', String(pct));
    };

    const triggerBlobDownload = (blob) => {
        const blobUrl = URL.createObjectURL(blob);
        const tempLink = document.createElement('a');
        tempLink.href = blobUrl;
        tempLink.download = fileName;
        tempLink.rel = 'noopener';
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    };

    const fetchWithProgress = async () => {
        const res = await fetch(assetUrl, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const total = parseInt(res.headers.get('content-length') || '0', 10);
        if (!res.body || !res.body.getReader || !total) {
            setLabel('Preparing…');
            return await res.blob();
        }

        const reader = res.body.getReader();
        const chunks = [];
        let received = 0;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.byteLength;
            const pct = Math.min(99, Math.round((received / total) * 100));
            setProgress(pct);
            setLabel(`Saving… ${pct}%`);
            if (!dlLabel && dlHint) dlHint.textContent = `Downloading full clarity… ${pct}%`;
        }

        return new Blob(chunks, { type: opts.mimeType });
    };

    dlBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (isDownloading) return;

        if (cachedFile && isIOSLike() && canShareFile(cachedFile)) {
            try {
                await navigator.share({ files: [cachedFile], title: opts.shareTitle });
                if (dlHint) dlHint.textContent = opts.iosDoneHint;
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }

        if (cachedBlob) {
            triggerBlobDownload(cachedBlob);
            setLabel('Saved Again ✦');
            if (dlHint) dlHint.textContent = opts.savedHint;
            setTimeout(() => {
                setLabel(isIOSLike() && canShareFile(cachedFile) ? opts.iosReadyLabel : opts.idleLabel);
            }, 2200);
            return;
        }

        isDownloading = true;
        dlBtn.classList.add('is-loading');
        dlBtn.classList.remove('is-ready');
        setProgress(0);
        setLabel('Preparing…');
        if (dlHint) dlHint.textContent = opts.preparingText;

        try {
            const blob = await fetchWithProgress();
            cachedBlob = blob;
            try {
                cachedFile = new File([blob], fileName, { type: opts.mimeType });
            } catch (err) {
                cachedFile = null;
            }

            dlBtn.classList.remove('is-loading');
            dlBtn.classList.add('is-ready');
            setProgress(100);

            if (isIOSLike() && canShareFile(cachedFile)) {
                setLabel(opts.iosReadyLabel);
                if (dlHint) dlHint.textContent = opts.iosReadyHint;
            } else {
                triggerBlobDownload(blob);
                setLabel(opts.savedLabel);
                if (dlHint) dlHint.textContent = opts.savedHint;
                setTimeout(() => {
                    setLabel(opts.idleLabel);
                    dlBtn.classList.remove('is-ready');
                }, 3200);
            }
        } catch (err) {
            console.warn('Blob download fallback:', err);
            dlBtn.classList.remove('is-loading', 'is-ready');
            setLabel(opts.idleLabel);
            if (dlHint) dlHint.textContent = opts.fallbackHint;
            const fallback = document.createElement('a');
            fallback.href = assetUrl;
            fallback.download = fileName;
            fallback.target = '_blank';
            fallback.rel = 'noopener';
            document.body.appendChild(fallback);
            fallback.click();
            document.body.removeChild(fallback);
        } finally {
            isDownloading = false;
        }
    });
}

function clearNyTypingTimers() {
    nyTypingTimers.forEach(t => clearTimeout(t));
    nyTypingTimers = [];
}

function typeNewyearLetter(container, tapHint, questionCard) {
    if (!container) return;
    clearNyTypingTimers();
    container.innerHTML = '';

    const lineEls = NY_LETTER_LINES.map(item => {
        const p = document.createElement('p');
        p.className = `ny-typed-line ${item.cls}`.trim();
        container.appendChild(p);
        return { el: p, text: item.text };
    });

    const cursor = document.createElement('span');
    cursor.className = 'ny-cursor';

    let elapsed = 220;
    lineEls.forEach(({ el, text }, lineIdx) => {
        const startT = elapsed;
        nyTypingTimers.push(setTimeout(() => {
            el.classList.add('visible');
            el.appendChild(cursor);
        }, startT));

        for (let c = 1; c <= text.length; c++) {
            const sliceText = text.slice(0, c);
            const t = startT + c * 28;
            nyTypingTimers.push(setTimeout(() => {
                el.textContent = sliceText;
                el.appendChild(cursor);
            }, t));
        }

        elapsed = startT + text.length * 28 + 380;

        if (lineIdx === lineEls.length - 1) {
            nyTypingTimers.push(setTimeout(() => {
                isNyLetterDone = true;
                cursor.remove();
                if (tapHint) tapHint.style.opacity = '0';
                if (questionCard) questionCard.classList.remove('hidden-section');
            }, elapsed + 160));
        }
    });
}

function finishNewyearLetter(container, tapHint, questionCard) {
    if (!container) return;
    isNyLetterDone = true;
    clearNyTypingTimers();
    container.innerHTML = '';
    NY_LETTER_LINES.forEach(item => {
        const p = document.createElement('p');
        p.className = `ny-typed-line visible ${item.cls}`.trim();
        p.textContent = item.text;
        container.appendChild(p);
    });
    if (tapHint) tapHint.style.opacity = '0';
    if (questionCard) questionCard.classList.remove('hidden-section');
}

function initNewyearFireworks() {
    const canvas = document.getElementById('newyear-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    });

    const stars = Array.from({ length: window.innerWidth < 600 ? 34 : 58 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.5,
        a: Math.random() * 0.5 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.002 + 0.0008
    }));

    const sparks = [];
    const palettes = [
        [255, 224, 162],
        [248, 196, 186],
        [255, 238, 198],
        [232, 188, 138]
    ];

    function launchBurst(cx, cy) {
        const col = palettes[Math.floor(Math.random() * palettes.length)];
        const count = window.innerWidth < 600 ? 28 : 42;
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
            const spd = (Math.random() * 2.2 + 1.1) * (window.innerWidth < 600 ? 0.85 : 1.1);
            sparks.push({
                x: cx,
                y: cy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 1.0,
                decay: Math.random() * 0.009 + 0.008,
                size: Math.random() * 2.1 + 1.0,
                col
            });
        }
    }

    nyFireworksBurstFn = (n = 2) => {
        for (let i = 0; i < n; i++) {
            setTimeout(() => {
                launchBurst(
                    w * (0.14 + Math.random() * 0.72),
                    h * (0.12 + Math.random() * 0.36)
                );
            }, i * 320);
        }
    };

    setInterval(() => {
        if (newyearScreen && newyearScreen.classList.contains('active')) {
            launchBurst(w * (0.12 + Math.random() * 0.76), h * (0.10 + Math.random() * 0.38));
        }
    }, 2900);

    function animate(t) {
        requestAnimationFrame(animate);
        if (!newyearScreen || !newyearScreen.classList.contains('active')) return;

        ctx.clearRect(0, 0, w, h);

        // Twinkling champagne dust stars
        for (const s of stars) {
            const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
            ctx.fillStyle = `rgba(248, 224, 178, ${s.a * tw})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Fireworks sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
            const p = sparks[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.022;
            p.vx *= 0.988;
            p.vy *= 0.988;
            p.life -= p.decay;
            if (p.life <= 0) {
                sparks.splice(i, 1);
                continue;
            }
            const [r, g, b] = p.col;
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.max(0, p.life)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * p.life), 0, Math.PI * 2);
            ctx.fill();
        }
    }
    requestAnimationFrame(animate);
}
