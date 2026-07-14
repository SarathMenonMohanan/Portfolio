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

// Mathematical wave presets mimicking multi-channel neural streams (Alpha, Beta, Gamma)
const eegChannels = [
    { yBaseOffset: 0.25, baseAmp: 25, freq: 0.008, speed: 0.04, color: '#38BDF8', noiseFreq: 0.04, noiseAmp: 6 },  // Alpha wave baseline
    { yBaseOffset: 0.50, baseAmp: 15, freq: 0.018, speed: 0.07, color: '#0EA5E9', noiseFreq: 0.08, noiseAmp: 4 },  // Beta wave signature 
    { yBaseOffset: 0.75, baseAmp: 8,  freq: 0.035, speed: 0.12, color: '#0284C7', noiseFreq: 0.15, noiseAmp: 3 }   // High freq Gamma wave
];

let executionTime = 0;

function animateEEGSignals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    executionTime += 0.5;

    eegChannels.forEach(channel => {
        ctx.beginPath();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = channel.color;

        const midY = canvas.height * channel.yBaseOffset;

        for (let xPosition = 0; xPosition < canvas.width; xPosition++) {
            // Core oscillatory calculation combining primary trigonometric frequency with dynamic noise matrices
            const structuralSine = Math.sin(xPosition * channel.freq + executionTime * channel.speed);
            const randomNeuralNoise = Math.sin(xPosition * channel.noiseFreq - executionTime * channel.speed * 2.5) * 
                                      Math.cos(xPosition * (channel.noiseFreq * 0.4) + executionTime * 0.01);
            
            const finalCalculatedY = midY + 
                (structuralSine * channel.baseAmp) + 
                (randomNeuralNoise * channel.noiseAmp);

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
    let executionDelay = 120 - Math.random() * 60; // Natural uneven keystroke velocity simulation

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
