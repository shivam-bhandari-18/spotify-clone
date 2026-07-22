const audio = document.getElementById('audio-player');
const btn = document.getElementById('btn');
const bar = document.getElementById('bar');
const statusEl = document.getElementById('time-display');
const titleEl = document.getElementById('song-title');
const artistEl = document.getElementById('song-artist');

let activeCard = null;



// Attach click handler to every card
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => {
        const src = card.dataset.src;
        const title = card.dataset.title || 'Unknown';
        const artist = card.dataset.artist || '—';

        if (!src) return;

        // If same card clicked again → toggle play/pause
        if (activeCard === card) {
            togglePlay();
            return;
        }

        // Remove active highlight from previous card
        if (activeCard) activeCard.classList.remove('active-card');

        // Set new active card
        activeCard = card;
        card.classList.add('active-card');

        // Update player info
        titleEl.textContent = title;
        artistEl.textContent = artist;

        // Load and play new audio
        audio.src = src;
        audio.load();
        audio.play().catch(() => {
            // autoplay blocked or file missing — update UI gracefully
            btn.textContent = 'Play';
        });

        btn.textContent = 'Pause';
    });
});

// Play / Pause toggle (bottom bar button)
function togglePlay() {
    if (!audio.src) return;
    if (audio.paused) {
        audio.play();
        btn.textContent = 'Pause';
    } else {
        audio.pause();
        btn.textContent = 'Play';
    }
}

// Progress bar — updates every 250ms
audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    bar.style.width = pct + '%';
    statusEl.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
});

// Reset when song ends
audio.addEventListener('ended', () => {
    btn.textContent = 'Play';
    bar.style.width = '0%';
    if (activeCard) activeCard.classList.remove('active-card');
    activeCard = null;
});

// Seek on progress bar click
function seekAudio(e) {
    if (!audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * audio.duration;
}

// Format seconds → m:ss
function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return m + ':' + String(sec).padStart(2, '0');
}


const searchInput = document.querySelector('.search');
const searchBtn = document.querySelector('.search-btn');

searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) return;

    // Look through all cards for a title or artist match
    const cards = document.querySelectorAll('.card');
    let matchedCard = null;

    cards.forEach(card => {
        const title = (card.dataset.title || '').trim().toLowerCase();
        const artist = (card.dataset.artist || '').trim().toLowerCase();

        if (!matchedCard && (title.includes(query) || artist.includes(query))) {
            matchedCard = card;
        }
    });

    if (!matchedCard) {
        alert(`No search found for : ${query}`);
        return;
    }

    // Scroll smoothly to the matched card
    matchedCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Optional: briefly highlight it so the user notices where it landed
    matchedCard.classList.add('search-highlight');
    setTimeout(() => matchedCard.classList.remove('search-highlight'), 1500);

    // Optional: auto-click it to start playing
    // matchedCard.click();
});

// Bonus: let Enter key trigger the same search
searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});