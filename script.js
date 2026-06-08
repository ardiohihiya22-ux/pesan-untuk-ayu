const container = document.getElementById('heartContainer');
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

const words = ["I", "LOVE", "YOU", "NYONG"];
const totalLayers = 12;       
const pointsPerLayer = 120;   
const baseScale = 16;        
let particles = [];

const messageString = "Sejak pertama kali mengenalmu, banyak hal indah yang terjadi di hidupku. Terima kasih sudah menjadi alasan di balik senyumku setiap hari. satu kejutan kecil buat kamu...";

// 1. Navigasi Halaman
function goToPage(pageNumber) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    const targetPage = document.getElementById(`page${pageNumber}`);
    targetPage.classList.add('active');

    if(pageNumber === 2) {
        setTimeout(typeWriter, 300);
    }
}

// Efek Mengetik
let textIndex = 0;
function typeWriter() {
    const textElement = document.getElementById("typingText");
    if (textIndex < messageString.length) {
        textElement.innerHTML += messageString.charAt(textIndex);
        textIndex++;
        setTimeout(typeWriter, 40);
    } else {
        document.getElementById("btnToPage3").style.display = "inline-block";
    }
}

function startHeartSurprise() {
    goToPage(3);
    setTimeout(animateHeart, 600);
}

// 2. Partikel Latar Belakang (Hati Terbang Merah & Pink Berdampingan)
function createAmbientHearts() {
    const heartIcons = ['❤️', '💖', '💗', '💕'];
    setInterval(() => {
        if(!document.getElementById('page1').classList.contains('active')) {
            const h = document.createElement('div');
            h.classList.add('floating-heart');
            h.innerText = heartIcons[Math.floor(Math.random() * heartIcons.length)];
            h.style.left = Math.random() * 100 + 'vw';
            h.style.setProperty('--d', (Math.random() * 5 + 5) + 's');
            h.style.fontSize = (Math.random() * 20 + 10) + 'px';
            document.body.appendChild(h);
            
            setTimeout(() => h.remove(), 10000);
        }
    }, 600);
}

/* ==========================================================================
   3. MATEMATIKA FORMULASI HATI & EFFEK OMBAK PUSARAN (WORTEX WAVE)
   ========================================================================== */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function getHeartCoordinate(t, scale) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    return { x: x * scale, y: -y * scale };
}

function createFullHeart() {
    const existingPieces = container.querySelectorAll('.text-piece');
    existingPieces.forEach(piece => piece.remove());
    container.classList.remove('pulse');
    container.querySelector('.center-text').classList.remove('animate');

    let globalIndex = 0;

    for (let layer = 0; layer < totalLayers; layer++) {
        const currentScale = baseScale - (layer * 1.1); 
        const points = Math.max(30, pointsPerLayer - (layer * 6)); 

        for (let i = 0; i < points; i++) {
            const t = (i / points) * 2 * Math.PI;
            const { x, y } = getHeartCoordinate(t, currentScale);

            const span = document.createElement('span');
            span.classList.add('text-piece');
            span.innerText = words[globalIndex % words.length];
            
            span.style.left = `calc(50% + ${x}px)`;
            span.style.top = `calc(50% + ${y}px)`;
            
            const sizeVariation = 11 - (layer * 0.4);
            span.style.fontSize = `${Math.max(8, sizeVariation)}px`;
            span.setAttribute('data-index', globalIndex);
            span.setAttribute('data-layer', layer); 

            container.appendChild(span);
            globalIndex++;
        }
    }
}

function animateHeart() {
    createFullHeart();
    const pieces = container.querySelectorAll('.text-piece');
    const centerText = container.querySelector('.center-text');
    
    pieces.forEach((piece) => {
        const layer = parseInt(piece.getAttribute('data-layer'));
        const index = parseInt(piece.getAttribute('data-index'));
        
        // Formasi ombak mengalir masuk serentak dari layer luar ke dalam
        const waveDelay = (index % pointsPerLayer) * 1.5 + (layer * 80);

        setTimeout(() => {
            piece.classList.add('show');
            if(index === pieces.length - 1) {
                setTimeout(() => { 
                    container.classList.add('pulse'); 
                    centerText.classList.add('animate');
                }, 450);
            }
        }, waveDelay);
    });
}

// 4. Sistem Partikel Ledakan Klik Bentuk Hati Dua Warna (Merah / Pink bergantian)
class Particle {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.size = Math.random() * 15 + 10;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.01 + 0.01;
        this.rotation = Math.random() * 360;
        // Pilih acak antara Merah Tua (#ff003c) dan Pink Terang (#ff5e97)
        this.color = Math.random() > 0.5 ? "#ff003c" : "#ff5e97";
    }
    update() { 
        this.x += this.speedX; 
        this.y += this.speedY; 
        this.speedY += 0.08; 
        this.alpha -= this.decay; 
        this.rotation += 2; 
    }
    draw() {
        ctx.save(); 
        ctx.globalAlpha = this.alpha; 
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.fillStyle = this.color;
        ctx.font = `${this.size}px serif`;
        ctx.fillText('❤', 0, 0); 
        ctx.restore();
    }
}

window.addEventListener('click', (e) => {
    if (e.target.closest('.btn-replay') || e.target.closest('.btn-next') || e.target.closest('.envelope-wrapper')) return;
    for (let i = 0; i < 20; i++) { particles.push(new Particle(e.clientX, e.clientY)); }
});

function handleParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].update(); particles[i].draw();
        if (particles[i].alpha <= 0) { particles.splice(i, 1); i--; }
    }
    requestAnimationFrame(handleParticles);
}

window.onload = () => {
    createAmbientHearts();
    handleParticles();
};