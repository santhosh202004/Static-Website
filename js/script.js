window.addEventListener("scroll", function () {
    let navbar = document.querySelector(".custom-navbar");
    navbar.classList.toggle("bg-dark", window.scrollY > 50);
});


const scrollBtn = document.getElementById("scrollTopBtn");

// Show button after scrolling 300px
window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        scrollBtn.style.display = "flex";
    } else {
        scrollBtn.style.display = "none";
    }
});

// Scroll to top smoothly
scrollBtn.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});



// ===== COUNTER ANIMATION =====
const counters = document.querySelectorAll('.counter');

const startCounter = (entry) => {
    const target = +entry.getAttribute('data-target');
    let count = 0;
    const speed = 50;

    const updateCount = () => {
        const increment = target / speed;
        if (count < target) {
            count += increment;
            entry.innerText = Math.ceil(count) + "+";
            setTimeout(updateCount, 30);
        } else {
            entry.innerText = target + "+";
        }
    };

    updateCount();
};

// Trigger animation when section enters view
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            startCounter(entry.target);
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.6 });

counters.forEach(counter => {
    observer.observe(counter);
});


// ===== TESTIMONIALS CAROUSEL =====
(function () {
    const track = document.getElementById('tmTrack');
    const prevBtn = document.getElementById('tmPrev');
    const nextBtn = document.getElementById('tmNext');
    const dots = document.querySelectorAll('.tm-dot');
    const cards = document.querySelectorAll('.tm-card');
    const total = cards.length;

    let current = 0;
    let autoTimer = null;
    let startX = 0;

    // How many cards visible at one time, based on viewport
    function visibleCount() {
        if (window.innerWidth < 576) return 1;
        if (window.innerWidth < 992) return 2;
        return 3;
    }

    // Max slide index so we never over-scroll
    function maxIndex() {
        return Math.max(0, total - visibleCount());
    }

    // Calculate the pixel offset for the current slide
    function getOffset() {
        const wrapper = track.parentElement;
        const gap = 28; // must match CSS gap
        const cardWidth = (wrapper.offsetWidth - gap * (visibleCount() - 1)) / visibleCount();
        return current * (cardWidth + gap);
    }

    function goTo(index) {
        current = Math.min(Math.max(index, 0), maxIndex());
        track.style.transform = `translateX(-${getOffset()}px)`;
        // Update dots
        dots.forEach((d, i) => {
            d.classList.toggle('tm-dot--active', i === current);
        });
    }

    // Arrow clicks
    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    // Dot clicks
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            goTo(parseInt(dot.dataset.index));
            resetAuto();
        });
    });

    // Auto-play
    function startAuto() {
        autoTimer = setInterval(() => {
            goTo(current >= maxIndex() ? 0 : current + 1);
        }, 5000);
    }
    function resetAuto() {
        clearInterval(autoTimer);
        startAuto();
    }

    // Pause on hover
    const section = document.querySelector('.testimonials-section');
    section.addEventListener('mouseenter', () => clearInterval(autoTimer));
    section.addEventListener('mouseleave', startAuto);

    // Touch swipe support
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) diff > 0 ? goTo(current + 1) : goTo(current - 1);
        resetAuto();
    });

    // Re-calculate on resize
    window.addEventListener('resize', () => goTo(current));

    // Kick off
    goTo(0);
    startAuto();
})();