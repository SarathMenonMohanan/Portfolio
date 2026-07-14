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

// Mathematical wave presets mimicking multi-channel neural streams (Metallic Gold & Silver)
const eegChannels = [
    { yBaseOffset: 0.25, baseAmp: 25, freq: 0.008, baseSpeed: 0.04, color: '#FBBF24', noiseFreq: 0.04, noiseAmp: 6 },  // Channel 1: Electric Amber Gold
    { yBaseOffset: 0.50, baseAmp: 15, freq: 0.018, baseSpeed: 0.07, color: '#CBD5E1', noiseFreq: 0.08, noiseAmp: 4 },  // Channel 2: Bright Metallic Silver
    { yBaseOffset: 0.75, baseAmp: 8,  freq: 0.035, baseSpeed: 0.12, color: '#94A3B8', noiseFreq: 0.15, noiseAmp: 3 }   // Channel 3: Muted Titanium Steel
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
