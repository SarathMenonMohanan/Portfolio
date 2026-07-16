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

// Genomic elements are scattered around the viewport rather than run edge-to-edge, so the
// background reads as loose specimens (a helix segment here, a chromosome there) instead of
// one continuous strand. Positions are ratios of canvas width/height so they stay put on resize.
const genomicElements = [
    { type: 'helix',      xRatio: 0.10, yRatio: 0.16, length: 240, radius: 30, pitch: 0.030, speed: 0.011, driftPhase: 0.4 },
    { type: 'chromosome', xRatio: 0.90, yRatio: 0.12, size: 68,  rotation: 0.35,  driftPhase: 1.1 },
    { type: 'helix',      xRatio: 0.90, yRatio: 0.50, length: 210, radius: 26, pitch: 0.034, speed: 0.014, driftPhase: 2.2 },
    { type: 'chromosome', xRatio: 0.08, yRatio: 0.58, size: 58,  rotation: -0.45, driftPhase: 3.0 },
    { type: 'helix',      xRatio: 0.14, yRatio: 0.86, length: 200, radius: 24, pitch: 0.032, speed: 0.012, driftPhase: 4.6 },
    { type: 'chromosome', xRatio: 0.86, yRatio: 0.82, size: 50,  rotation: 0.6,   driftPhase: 5.3 }
];

// Metallic backbone ribbon — dark/bright/dark stops fake a curved, glossy cross-section
const dnaStrandMetal = { dark: '#0F4C2E', mid: '#22C55E', bright: '#86EFAC' };

// Metallic silver/platinum tone used for the free-floating chromosome shapes
const chromosomeMetal = { dark: '#334155', mid: '#94A3B8', bright: '#F1F5F9' };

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

    // Draw the scattered genomic specimens — short helix segments and free-floating chromosomes
    genomicElements.forEach(el => {
        if (el.type === 'helix') {
            drawDNAHelixSegment(el, amplitudeMultiplier);
        } else if (el.type === 'chromosome') {
            drawChromosome(el);
        }
    });

    animationFrameId = requestAnimationFrame(animateEEGSignals);
}
animateEEGSignals();

/* --- 1b. Genomic Specimens: short floating helix segments + chromosome shapes --- */

// Smoothstep-based fade so a segment's opacity eases in/out near its own top and bottom edges,
// rather than cutting off hard — this is what makes it read as a "specimen" instead of a beam
// that happens to be clipped by the screen.
function edgeFade(t) {
    const smooth = (edge0, edge1, x) => {
        const c = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
        return c * c * (3 - 2 * c);
    };
    return smooth(0, 0.14, t) * (1 - smooth(0.86, 1, t));
}

function drawDNAHelixSegment(helix, amplitudeMultiplier) {
    const driftX = Math.sin(executionTime * 0.006 + helix.driftPhase) * 14;
    const driftY = Math.cos(executionTime * 0.004 + helix.driftPhase) * 10;
    const centerX = canvas.width * helix.xRatio + driftX;
    const yStart = canvas.height * helix.yRatio - helix.length / 2 + driftY;
    const yEnd = yStart + helix.length;
    const radius = helix.radius * (0.7 + amplitudeMultiplier * 0.25);
    const step = 6;

    const strandA = [];
    const strandB = [];
    for (let y = yStart; y <= yEnd; y += step) {
        const phase = y * helix.pitch + executionTime * helix.speed;
        const t = (y - yStart) / helix.length;
        const fade = edgeFade(t);
        strandA.push({ x: centerX + Math.sin(phase) * radius, y, fade });
        strandB.push({ x: centerX + Math.sin(phase + Math.PI) * radius, y, fade });
    }

    // Base-pair rungs, each split into two metallic-gradient halves, fading with the segment edges
    for (let i = 0; i < strandA.length; i++) {
        const gap = Math.abs(strandA[i].x - strandB[i].x);
        if (gap > radius * 0.35) {
            const [baseLeft, baseRight] = basePairPalette[i % basePairPalette.length];
            const midX = (strandA[i].x + strandB[i].x) / 2;
            const midY = (strandA[i].y + strandB[i].y) / 2;

            ctx.globalAlpha = strandA[i].fade;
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

            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.beginPath();
            ctx.arc(midX, midY, 1, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    // Backbone ribbon strands — drawn point-to-point so each tiny stroke can carry its own fade
    ctx.lineCap = 'round';
    [strandA, strandB].forEach((strand) => {
        for (let i = 1; i < strand.length; i++) {
            ctx.globalAlpha = Math.min(strand[i - 1].fade, strand[i].fade);
            ctx.beginPath();
            ctx.lineWidth = 7;
            ctx.strokeStyle = metallicGradient(strand[i - 1].x, strand[i - 1].y, strand[i].x, strand[i].y, dnaStrandMetal);
            ctx.moveTo(strand[i - 1].x, strand[i - 1].y);
            ctx.lineTo(strand[i].x, strand[i].y);
            ctx.stroke();
        }
    });
    ctx.globalAlpha = 1;
}

// A free-floating chromosome silhouette: two crossing chromatid arms pinched at a centromere,
// like a simplified karyotype icon, in brushed metallic silver/platinum.
function drawChromosome(chromo) {
    const driftX = Math.sin(executionTime * 0.005 + chromo.driftPhase) * 10;
    const driftY = Math.cos(executionTime * 0.005 + chromo.driftPhase) * 8;
    const wobble = Math.sin(executionTime * 0.006 + chromo.driftPhase) * 0.06;

    const cx = canvas.width * chromo.xRatio + driftX;
    const cy = canvas.height * chromo.yRatio + driftY;
    const armLen = chromo.size * 0.55;
    const thickness = chromo.size * 0.16;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(chromo.rotation + wobble);
    ctx.lineCap = 'round';

    [1, -1].forEach((dir) => {
        ctx.beginPath();
        ctx.lineWidth = thickness;
        ctx.strokeStyle = metallicGradient(-armLen, 0, armLen, 0, chromosomeMetal);
        ctx.moveTo(-armLen, dir * armLen * 0.85);
        ctx.quadraticCurveTo(0, dir * thickness * 0.4, armLen, -dir * armLen * 0.85);
        ctx.stroke();
    });

    // Centromere pinch at the crossing point
    ctx.beginPath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.ellipse(0, 0, thickness * 0.85, thickness * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// Short dark→bright→dark gradient along a single segment — fakes a curved, glossy cross-section
function metallicGradient(x0, y0, x1, y1, tone) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, tone.dark);
    g.addColorStop(0.55, tone.bright);
    g.addColorStop(1, tone.mid);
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