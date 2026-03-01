// --- Typewriter Effect ---
const words = [
    "أهلاً.. أنا مصطفى جبار",
    "أنا لا أبرمج الأكواد.. أنا أصمم الشخصيات.",
    "مطور تطبيقات ويب بروح الذكاء الاصطناعي."
];
let i = 0;
let j = 0;
let isDeleting = false;
let currentWord = "";
let currentText = "";

const typewriterElement = document.getElementById('typewriter');

function type() {
    currentWord = words[i];

    if (isDeleting) {
        currentText = currentWord.substring(0, j - 1);
        j--;
    } else {
        currentText = currentWord.substring(0, j + 1);
        j++;
        if (typeof playStrokeSound === 'function') {
            playStrokeSound();
        }
    }

    if (typewriterElement) {
        typewriterElement.textContent = currentText;
    }

    let typeSpeed = isDeleting ? 30 : 100;

    if (!isDeleting && j === currentWord.length) {
        typeSpeed = 3000; // Pause at end of sentence
        isDeleting = true;
    } else if (isDeleting && j === 0) {
        isDeleting = false;
        i++;
        if (i === words.length) {
            i = 0;
        }
        typeSpeed = 500; // Pause before typing new sentence
    }

    setTimeout(type, typeSpeed);
}

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(type, 1500); // Initial delay
});


// --- Intersection Observer for Scroll Animations ---
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.remove('opacity-0', 'translate-y-20');
            entry.target.classList.add('opacity-100', 'translate-y-0', 'transition-all', 'duration-[1200ms]', 'ease-out');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal-element').forEach(element => {
    observer.observe(element);
});


// --- Canvas Particle Data Visualization Background ---
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray;

// Get mouse position
let mouse = {
    x: null,
    y: null,
    radius: 120 // Radius for mouse interaction
};

window.addEventListener('mousemove', function (event) {
    mouse.x = event.x;
    mouse.y = event.y;
});

window.addEventListener('mouseout', function () {
    mouse.x = undefined;
    mouse.y = undefined;
});

// Create Particle
class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
    }

    // Method to draw individual particle
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset
    }

    // Check particle position, mouse position, move the particle, draw the particle
    update() {
        // Bounce off edges
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }

        // Mouse collision interaction (push effect)
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        // Interaction logic
        if (distance < mouse.radius) {
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;
            let force = (mouse.radius - distance) / mouse.radius;
            let directionX = forceDirectionX * force * this.density * 0.6;
            let directionY = forceDirectionY * force * this.density * 0.6;

            // Push away from mouse
            this.x -= directionX;
            this.y -= directionY;
        }

        // Pull back to original position slowly
        else {
            if (this.x !== this.baseX) {
                let dx = this.x - this.baseX;
                this.x -= dx / 50;
            }
            if (this.y !== this.baseY) {
                let dy = this.y - this.baseY;
                this.y -= dy / 50;
            }
        }

        // Constant floating movement
        this.baseX += this.directionX * 0.5;
        this.baseY += this.directionY * 0.5;

        // Wrap around borders for base position
        if (this.baseX > canvas.width) this.baseX = 0;
        if (this.baseX < 0) this.baseX = canvas.width;
        if (this.baseY > canvas.height) this.baseY = 0;
        if (this.baseY < 0) this.baseY = canvas.height;

        this.draw();
    }
}

// Create particle array
function init() {
    particlesArray = [];
    // Adjust density based on screen size
    let numberOfParticles = (canvas.height * canvas.width) / 12000;

    // Cap at 150 particles for performance
    if (numberOfParticles > 150) numberOfParticles = 150;

    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 2) - 1;
        let directionY = (Math.random() * 2) - 1;
        // Randomly pick neon blue or neon purple
        let color = Math.random() > 0.5 ? '#00f3ff' : '#b026ff';

        particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
}

// Check if particles are close enough to draw line between them
function connect() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) +
                ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));

            let maxDistance = 15000; // Pixel distance squared

            if (distance < maxDistance) {
                opacityValue = 1 - (distance / maxDistance);

                // Color gradients based on distance
                ctx.beginPath();
                ctx.strokeStyle = `rgba(100, 150, 255, ${opacityValue * 0.25})`;
                ctx.lineWidth = 1;
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

// Connect points to mouse specifically for the hacker vibe
function connectToMouse() {
    if (!mouse.x || !mouse.y) return;

    for (let i = 0; i < particlesArray.length; i++) {
        let dx = particlesArray[i].x - mouse.x;
        let dy = particlesArray[i].y - mouse.y;
        let distanceSq = (dx * dx) + (dy * dy);

        let mouseConnectDist = 40000;

        if (distanceSq < mouseConnectDist) {
            let opacity = (1 - (distanceSq / mouseConnectDist)) * 0.4;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(176, 38, 255, ${opacity})`;
            ctx.lineWidth = 1.5;
            ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
        }
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connect();
    connectToMouse();
}

// Resize event
window.addEventListener('resize', function () {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    init();
});

// Start animation
init();
animate();

// === SOUND EFFECTS & WEB AUDIO API ===
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function playTone(freq, duration, type = 'sine', volume = 0.1) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    // Envelope for punchy sound
    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

// 1. Hover Sound Effect
function playHoverSound() {
    playTone(900, 0.05, 'sine', 0.03); 
}

// 2. Click Sound Effect 
function playClickSound() {
    playTone(400, 0.1, 'square', 0.04);
    setTimeout(() => playTone(200, 0.15, 'sine', 0.04), 20);
}

// 3. Typewriter Keystroke Sound
function playStrokeSound() {
    // Only play if audio context is active (requires first user interaction)
    if (audioCtx.state === 'running') {
        playTone(1200, 0.03, 'triangle', 0.015);
    }
}

// Attach SFX to all interactable elements
document.addEventListener("DOMContentLoaded", () => {
    const interactables = document.querySelectorAll('a, button, .glass-card');
    
    interactables.forEach(el => {
        el.addEventListener('mouseenter', playHoverSound);
        el.addEventListener('click', () => {
             // Resume audio context on first click if needed
             if(audioCtx.state === 'suspended') audioCtx.resume();
             playClickSound();
        });
    });
});

// === BACKGROUND MUSIC LOGIC ===
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
const musicIconPlay = document.getElementById('musicIconPlay');
const musicIconWaves = document.getElementById('musicIconWaves');
const musicStatus = document.getElementById('musicStatus');
const musicTrackName = document.getElementById('musicTrackName');
let isMusicPlaying = false;
let analyser;
let dataArray;
let source;
let animationId;

if (bgMusic) {
    bgMusic.volume = 0.4;
}

function startVisualizer() {
    if (!analyser) {
        analyser = audioCtx.createAnalyser();
        source = audioCtx.createMediaElementSource(bgMusic);
        source.connect(analyser);
        analyser.connect(audioCtx.destination);
        analyser.fftSize = 32;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
    }

    const waveBars = document.querySelectorAll('.wave-bar');
    
    function draw() {
        animationId = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        waveBars.forEach((bar, index) => {
            // Map frequency data to height (approximate)
            const value = dataArray[index % dataArray.length];
            const height = (value / 255) * 20 + 4; // Min height 4px, Max ~24px
            bar.style.height = `${height}px`;
            // Remove CSS animation when real-time visualization is active
            bar.style.animation = 'none';
        });
    }
    draw();
}

function stopVisualizer() {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    // Reset bars to default state or animated state
    const waveBars = document.querySelectorAll('.wave-bar');
    waveBars.forEach(bar => {
        bar.style.animation = ''; // Restore CSS animation
    });
}

if (musicToggle) {
    musicToggle.addEventListener('click', () => {
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (isMusicPlaying) {
            bgMusic.pause();
            stopVisualizer();
            musicIconPlay.style.opacity = '1';
            musicIconWaves.style.opacity = '0';
            musicStatus.textContent = 'الموسيقى: متوقفة';
            musicStatus.classList.replace('text-neon-blue', 'text-neon-purple');
        } else {
            bgMusic.play().then(() => {
                startVisualizer();
                musicIconPlay.style.opacity = '0';
                musicIconWaves.style.opacity = '1';
                musicStatus.textContent = 'تستمع الآن إلى:';
                musicTrackName.textContent = 'ملا باسم الكربلائي';
                musicStatus.classList.replace('text-neon-purple', 'text-neon-blue');
            }).catch(e => {
                console.warn('Audio play failed:', e);
                musicStatus.textContent = 'الملف غير موجود!';
                musicTrackName.textContent = 'يرجى وضع bg_music.mp3';
                musicStatus.classList.replace('text-neon-purple', 'text-red-500');
                setTimeout(() => {
                    musicStatus.textContent = 'تشغيل الموسيقى';
                    musicStatus.classList.replace('text-red-500', 'text-neon-purple');
                }, 4000);
            });
        }
        isMusicPlaying = !isMusicPlaying;
    });
}

