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

// Mathematical wave presets mimicking multi-channel neural streams (Updated to Emerald Greens)
const eegChannels = [
    { yBaseOffset: 0.25, baseAmp: 25, freq: 0.008, baseSpeed: 0.04, color: '#10B981', noiseFreq: 0.04, noiseAmp: 6 },  // Emerald baseline
    { yBaseOffset: 0.50, baseAmp: 15, freq: 0.018, baseSpeed: 0.07, color: '#34D399', noiseFreq: 0.08, noiseAmp: 4 },  // Medium emerald green
    { yBaseOffset: 0.75, baseAmp: 8,  freq: 0.035, baseSpeed: 0.12, color: '#059669', noiseFreq: 0.15, noiseAmp: 3 }   // Dark emerald green
];

let executionTime = 0;

function animateEEGSignals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply linear interpolation (lerp) for smooth wave fluid physics
    smoothMouseX += (mouseX - smoothMouseX) * 0.08;
    smoothMouseY += (mouseY - smoothMouseY) * 0.08;

    // Calculate structural modifiers based on cursor ratios
    // Vertical movement changes amplitude scale (0.3x to 2.5x)
    const amplitudeMultiplier = 0.3 + ((1 - (smoothMouseY / canvas.height)) * 2.2);
    // Horizontal movement modifies time travel speed (0.2x to 3.0x)
    const speedMultiplier = 0.2 + ((smoothMouseX / canvas.width) * 2.8);

    // Progress time based on dynamic cursor calculations
    executionTime += 0.5 * speedMultiplier;

    eegChannels.forEach(channel => {
        ctx.beginPath();
        
        /* WAVE THICKNESS SET HERE */
        ctx.lineWidth = 3.0; // Increased to 3.0px for clearer signal clarity
        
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

            const finalCalculatedY = midY + 
                (structuralSine * currentAmp) + 
                (randomNeuralNoise * currentNoiseAmp);

            if (xPosition === 0) {
                ctx.moveTo(xPosition, finalCalculatedY);
            } else {
                ctx.lineTo(xPosition, finalCalculatedY);
            }
        }
        ctx.stroke();
    });

    animationFrameId = requestAnimationFrame(animateEEGSignals);
}
animateEEGSignals();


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

    this.el.innerHTML = '<span class="wrap">' + this.txt + '</span>';

    const instance = this;
    let executionDelay = 120 - Math.random() * 60; // Natural uneven keystroke simulation

    if (this.isDeleting) { executionDelay /= 2.5; }

    if (!this.isDeleting && this.txt === fullTargetText) {
        executionDelay = this.period; // Pause at completion point
        this.isDeleting = true;
    } else if (this.isDeleting && this.txt === "") {
        this.isDeleting = false;
        this.loopNum++;
        executionDelay = 400; // Recalibration break before string changes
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
