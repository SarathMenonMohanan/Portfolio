/* --- 1. Mathematical EEG Wave Simulation Core --- */
const canvas = document.getElementById('eegCanvas');
const ctx = canvas.getContext('2d');
let animationFrameId;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Store tracking targets for mouse interaction
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

// Smooth easing variables to prevent abrupt jagged wave snaps
let smoothMouseX = window.innerWidth / 2;
let smoothMouseY = window.innerHeight / 2;

// Interactive Click Spike State Matrices
let clickSpikeAmplitude = 0;
let clickSpikeX = 0;

// Track the cursor movements globally
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Reset positioning if the user moves mouse off the viewport
document.addEventListener('mouseleave', () => {
    mouseX = window.innerWidth / 2;
    mouseY = window.innerHeight / 2;
});

// Capture global click matrix to inject high-frequency simulation spikes
document.addEventListener('click', (e) => {
    clickSpikeX = e.clientX;
    clickSpikeAmplitude = 120; // Set starting voltage intensity peak for the pulse spike
});

// Mathematical wave presets mimicking multi-channel neural streams (Electric Aqua & Metallic Silver)
const eegChannels = [
    { yBaseOffset: 0.25, baseAmp: 25, freq: 0.008, baseSpeed: 0.04, color: '#00E5C8', noiseFreq: 0.04, noiseAmp: 6 },  // Channel 1: Electric Aqua/Teal
    { yBaseOffset: 0.50, baseAmp: 15, freq: 0.018, baseSpeed: 0.07, color: '#CBD5E1', noiseFreq: 0.08, noiseAmp: 4 },  // Channel 2: Bright Metallic Silver
    { yBaseOffset: 0.75, baseAmp: 8,  freq: 0.035, baseSpeed: 0.12, color: '#94A3B8', noiseFreq: 0.15, noiseAmp: 3 }   // Channel 3: Muted Titanium Steel
];

// Genomic double-helix presets — thick ribbon backbones in metallic green, like a textbook model kit
const dnaHelices = [
    { xBaseOffset: 0.14, radius: 34, pitch: 0.028, speed: 0.010 },
    { xBaseOffset: 0.88, radius: 26, pitch: 0.034, speed: 0.014 }
];

// Metallic backbone ribbon — dark/bright/dark stops fake a curved, glossy cross-section
const dnaStrandMetal = { dark: '#0F4C2E', mid: '#22C55E', bright: '#86EFAC' };

// Classic four-base colour coding (A–T red/yellow, G–C blue/orange), each rendered as a
// metallic gradient so it reads as a polished, faceted bead rather than a flat tint.
const basePairPalette = [
    [ { dark: '#7F1D1D', mid: '#EF4444', bright: '#FCA5A5' }, { dark: '#854D0E', mid: '#FACC15', bright: '#FEF08A' } ], // red / yellow
    [ { dark: '#854D0E', mid: '#FACC15', bright: '#FEF08A' }, { dark: '#7F1D1D', mid: '#EF4444', bright: '#FCA5A5' } ], // yellow / red
    [ { dark: '#1E3A8A', mid: '#3B82F6', bright: '#93C5FD' }, { dark: '#7C2D12', mid: '#F97316', bright: '#FDBA74' } ], // blue / orange
    [ { dark: '#7C2D12', mid: '#F97316', bright: '#FDBA74' }, { dark: '#1E3A8A', mid: '#3B82F6', bright: '#93C5FD' } ]  // orange / blue
];

let executionTime = 0;

function animateEEGSignals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply linear interpolation (lerp) for smooth wave fluid physics
    smoothMouseX += (mouseX - smoothMouseX) * 0.08;
    smoothMouseY += (mouseY - smoothMouseY) * 0.08;

    // Gradual exponential decay logic to settle spike anomalies back to base rhythm
    if (clickSpikeAmplitude > 0) {
        clickSpikeAmplitude *= 0.94; // Controls decay duration velocity
        if (clickSpikeAmplitude < 0.1) clickSpikeAmplitude = 0;
    }

    // Calculate structural modifiers based on cursor ratios
    const amplitudeMultiplier = 0.3 + ((1 - (smoothMouseY / canvas.height)) * 2.2);
    const speedMultiplier = 0.2 + ((smoothMouseX / canvas.width) * 2.8);

    // Progress time based on dynamic cursor calculations
    executionTime += 0.5 * speedMultiplier;

    eegChannels.forEach(channel => {
        ctx.beginPath();
        
        /* GLOBAL WAVE THICKNESS SET HERE */
        ctx.lineWidth = 3.0; 
        
        ctx.strokeStyle = channel.color;

        const midY = canvas.height * channel.yBaseOffset;

        for (let xPosition = 0; xPosition < canvas.width; xPosition++) {
            // Core calculations modulated by interactive multi-channel tracking scales
            const structuralSine = Math.sin(xPosition * channel.freq + executionTime);
            const randomNeuralNoise = Math.sin(xPosition * channel.noiseFreq - executionTime * 2.5) * 
                                      Math.cos(xPosition * (channel.noiseFreq * 0.4) + executionTime * 0.01);
            
            // Adjust calculations with the interactive modifiers
            const currentAmp = channel.baseAmp * amplitudeMultiplier;
            const currentNoiseAmp = channel.noiseAmp * amplitudeMultiplier;

            // Generate Mathematical Gaussian Spike distribution envelope around click index x-coordinate
            let localizedSpikeOffset = 0;
            if (clickSpikeAmplitude > 0) {
                const distanceToClick = Math.abs(xPosition - clickSpikeX);
                // Gaussian Bell Curve Equation modeling impulse distribution spread range across viewport width
                const gaussianSpreadRange = 45; 
                const shockwaveModulatedSine = Math.sin((xPosition * 0.2) - (executionTime * 2)); // Dynamic ripple wave phase
                
                localizedSpikeOffset = Math.exp(-Math.pow(distanceToClick / gaussianSpreadRange, 2)) * 
                                       clickSpikeAmplitude * shockwaveModulatedSine;
            }

            const finalCalculatedY = midY + 
                (structuralSine * currentAmp) + 
                (randomNeuralNoise * currentNoiseAmp) + 
                localizedSpikeOffset; // Append click voltage spike injection offset

            if (xPosition === 0) {
                ctx.moveTo(xPosition, finalCalculatedY);
            } else {
                ctx.lineTo(xPosition, finalCalculatedY);
            }
        }
        ctx.stroke();
    });

    // Draw the genomic double-helix strands, vertically climbing each side of the viewport
    dnaHelices.forEach(helix => drawDNAHelix(helix, amplitudeMultiplier));

    animationFrameId = requestAnimationFrame(animateEEGSignals);
}
animateEEGSignals();

/* --- 1b. Genomic Double-Helix Rendering (Metallic Green Ribbon + Red/Yellow/Blue/Orange Bases) --- */
function drawDNAHelix(helix, amplitudeMultiplier) {
    const centerX = canvas.width * helix.xBaseOffset;
    const radius = helix.radius * (0.6 + amplitudeMultiplier * 0.35); // subtly reactive to cursor height
    const step = 6; // vertical resolution between rungs, in pixels

    // Two sine-based strands, phase-shifted by PI to form the classic double-helix twist
    const strandA = [];
    const strandB = [];

    for (let y = -20; y < canvas.height + 20; y += step) {
        const phase = y * helix.pitch + executionTime * helix.speed;
        const xA = centerX + Math.sin(phase) * radius;
        const xB = centerX + Math.sin(phase + Math.PI) * radius;
        strandA.push({ x: xA, y });
        strandB.push({ x: xB, y });
    }

    // Base-pair rungs: each one split into two halves (like the reference model), every half
    // rendered as its own dark→bright→dark metallic gradient so it reads as a glossy bead.
    for (let i = 0; i < strandA.length; i++) {
        const gap = Math.abs(strandA[i].x - strandB[i].x);
        if (gap > radius * 0.35) {
            const [baseLeft, baseRight] = basePairPalette[i % basePairPalette.length];
            const midX = (strandA[i].x + strandB[i].x) / 2;
            const midY = (strandA[i].y + strandB[i].y) / 2;

            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';

            ctx.beginPath();
            ctx.strokeStyle = metallicGradient(strandA[i].x, strandA[i].y, midX, midY, baseLeft);
            ctx.moveTo(strandA[i].x, strandA[i].y);
            ctx.lineTo(midX, midY);
            ctx.stroke();

            ctx.beginPath();
            ctx.strokeStyle = metallicGradient(midX, midY, strandB[i].x, strandB[i].y, baseRight);
            ctx.moveTo(midX, midY);
            ctx.lineTo(strandB[i].x, strandB[i].y);
            ctx.stroke();

            // Bright glossy highlight dot at the seam where the two bases meet
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.beginPath();
            ctx.arc(midX, midY, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // The two backbone ribbon strands, each a metallic green with a repeating dark/bright
    // sheen down their length so the twist reads as a curved, glossy ribbon
    ctx.lineCap = 'round';
    [strandA, strandB].forEach((strand) => {
        ctx.beginPath();
        ctx.lineWidth = 7;
        ctx.strokeStyle = metallicRibbonGradient(0, canvas.height, dnaStrandMetal);
        strand.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();
    });
}

// Short dark→bright→dark gradient along a single segment — fakes a curved, glossy cross-section
function metallicGradient(x0, y0, x1, y1, tone) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, tone.dark);
    g.addColorStop(0.55, tone.bright);
    g.addColorStop(1, tone.mid);
    return g;
}

// Repeating dark/mid/bright bands down the full ribbon length — fakes a twisting metallic sheen
function metallicRibbonGradient(y0, y1, tone) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    const cycles = 7;
    const stopsPerCycle = 3;
    const totalStops = cycles * stopsPerCycle;
    for (let i = 0; i <= totalStops; i++) {
        const t = i / totalStops;
        const cyclePos = i % stopsPerCycle;
        const color = cyclePos === 0 ? tone.dark : cyclePos === 1 ? tone.bright : tone.mid;
        g.addColorStop(Math.min(t, 1), color);
    }
    return g;
}


/* --- 2. Asynchronous Auto-Typewriter Processing Logic --- */
const TypewriterComponent = function(el, toRotate, period) {
    this.toRotate = toRotate;
    this.el = el;
    this.loopNum = 0;
    this.period = parseInt(period, 10) || 2000;
    this.txt = "";
    this.tick();
    this.isDeleting = false;
};

TypewriterComponent.prototype.tick = function() {
    const currentStringIndex = this.loopNum % this.toRotate.length;
    const fullTargetText = this.toRotate[currentStringIndex];

    if (this.isDeleting) {
        this.txt = fullTargetText.substring(0, this.txt.length - 1);
    } else {
        this.txt = fullTargetText.substring(0, this.txt.length + 1);
    }

    this.el.innerHTML = '<span class="wrap-cursor">' + this.txt + '</span>';

    const instance = this;
    let executionDelay = 120 - Math.random() * 60;

    if (this.isDeleting) { executionDelay /= 2.5; }

    if (!this.isDeleting && this.txt === fullTargetText) {
        executionDelay = this.period;
        this.isDeleting = true;
    } else if (this.isDeleting && this.txt === "") {
        this.isDeleting = false;
        this.loopNum++;
        executionDelay = 400;
    }

    setTimeout(function() { instance.tick(); }, executionDelay);
};

window.addEventListener('DOMContentLoaded', () => {
    const targets = document.getElementsByClassName("text-switcher");
    for (let i = 0; i < targets.length; i++) {
        const rotationContent = targets[i].getAttribute("data-switch-content");
        const pauseTime = targets[i].getAttribute("data-hold-time");
        if (rotationContent) {
            new TypewriterComponent(targets[i], JSON.parse(rotationContent), pauseTime);
        }
    }
});

/* --- 3. Scroll-Triggered Reveal: content converges from the edges to the middle --- */
window.addEventListener('DOMContentLoaded', () => {
    const revealEls = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target); // Reveal once, keep it settled afterwards
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -60px 0px'
    });

    revealEls.forEach(el => revealObserver.observe(el));
});