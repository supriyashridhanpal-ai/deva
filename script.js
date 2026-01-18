let currentScene = 1;
const totalScenes = 8;
let poppedBalloons = 0;
const totalBalloons = 4;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    showScene(1);
    setupPhotoSwipe();
});

// Scene navigation
function showScene(sceneNumber) {
    // Hide all scenes
    document.querySelectorAll('.scene').forEach(scene => {
        scene.classList.remove('active');
    });
    
    // Show current scene
    const scene = document.getElementById(`scene${sceneNumber}`);
    if (scene) {
        scene.classList.add('active');
        currentScene = sceneNumber;
        
        // Special initialization for specific scenes
        if (sceneNumber === 3) {
            resetBalloons();
        } else if (sceneNumber === 5) {
            resetPhotoStack();
            setupPhotoSwipe();
        } else if (sceneNumber === 7) {
            createConfetti();
        } else if (sceneNumber === 6) {
            openGreetingCard();
        }
    }
}

function nextScene() {
    if (currentScene < totalScenes) {
        showScene(currentScene + 1);
    } else {
        // Loop back to scene 1
        showScene(1);
    }
}

function prevScene() {
    if (currentScene > 1) {
        showScene(currentScene - 1);
    }
}

// Balloon popping functionality
function resetBalloons() {
    poppedBalloons = 0;
    const balloons = document.querySelectorAll('.balloon');
    balloons.forEach(balloon => {
        balloon.style.display = 'block';
        balloon.style.opacity = '1';
        balloon.style.transform = 'scale(1)';
    });
    document.getElementById('balloon-message').classList.remove('show');
}

function popBalloon(element, message, color) {
    if (element.style.opacity === '0') return; // Already popped
    
    // Hide balloon
    element.style.opacity = '0';
    element.style.transform = 'scale(0)';
    element.style.transition = 'all 0.3s ease';
    
    // Create confetti
    createConfettiEffect(element, color);
    
    // Show message
    const messageEl = document.getElementById('balloon-message');
    messageEl.textContent = message;
    messageEl.classList.remove('show');
    setTimeout(() => {
        messageEl.classList.add('show');
    }, 10);
    
    poppedBalloons++;
    
    // Check if all balloons are popped
    if (poppedBalloons >= totalBalloons) {
        setTimeout(() => {
            nextScene();
        }, 2000);
    }
}

function createConfettiEffect(element, color) {
    const rect = element.getBoundingClientRect();
    const container = document.getElementById('confetti-container');
    if (!container) return;
    
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        const startX = rect.left + rect.width / 2;
        const startY = rect.top + rect.height / 2;
        confetti.style.left = startX + 'px';
        confetti.style.top = startY + 'px';
        confetti.style.backgroundColor = color;
        confetti.style.width = Math.random() * 8 + 6 + 'px';
        confetti.style.height = Math.random() * 8 + 6 + 'px';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
        
        const angle = (Math.PI * 2 * i) / 30;
        const velocity = 100 + Math.random() * 50;
        const x = Math.cos(angle) * velocity;
        const y = Math.sin(angle) * velocity + 200; // Add downward motion
        
        confetti.style.setProperty('--x', x + 'px');
        confetti.style.setProperty('--y', y + 'px');
        
        container.appendChild(confetti);
        
        setTimeout(() => {
            if (confetti.parentNode) {
                confetti.remove();
            }
        }, 2500);
    }
}

// Photo swipe functionality
function setupPhotoSwipe() {
    const stack = document.getElementById('photo-stack');
    if (!stack) return;
    
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let isDragging = false;
    let currentIndex = 0;
    const cards = stack.querySelectorAll('.photo-card');
    
    function handleStart(e) {
        isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        startX = clientX;
        startY = clientY;
        stack.style.cursor = 'grabbing';
    }
    
    function handleMove(e) {
        if (!isDragging) return;
        e.preventDefault();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        currentX = clientX - startX;
        currentY = clientY - startY;
        
        if (cards[currentIndex]) {
            cards[currentIndex].style.transform = `translate(${currentX}px, ${currentY}px) rotate(${currentX * 0.1}deg)`;
            cards[currentIndex].style.opacity = 1 - Math.abs(currentX) / 300;
        }
    }
    
    function handleEnd() {
        if (!isDragging) return;
        isDragging = false;
        stack.style.cursor = 'grab';
        
        if (Math.abs(currentX) > 100) {
            // Swipe completed
            if (cards[currentIndex]) {
                cards[currentIndex].style.transition = 'all 0.3s ease';
                cards[currentIndex].style.transform = `translate(${currentX > 0 ? 500 : -500}px, ${currentY}px) rotate(${currentX * 0.2}deg)`;
                cards[currentIndex].style.opacity = '0';
                
                setTimeout(() => {
                    cards[currentIndex].style.display = 'none';
                }, 300);
            }
            
            currentIndex++;
            if (currentIndex >= cards.length) {
                currentIndex = 0;
                // Reset all cards
                cards.forEach((card, index) => {
                    card.style.display = 'block';
                    card.style.transition = 'none';
                    card.style.opacity = '1';
                    card.style.transform = index === 0 ? 'rotate(-2deg)' :
                                          index === 1 ? 'rotate(2deg) translate(5px, 5px)' :
                                          index === 2 ? 'rotate(-1deg) translate(-5px, 10px)' :
                                          'rotate(1deg) translate(10px, 15px)';
                });
                currentIndex = 0;
            }
        } else {
            // Return to original position
            if (cards[currentIndex]) {
                cards[currentIndex].style.transition = 'all 0.3s ease';
                cards[currentIndex].style.transform = cards[currentIndex].dataset.original || '';
                cards[currentIndex].style.opacity = '1';
            }
        }
        
        currentX = 0;
        currentY = 0;
    }
    
    // Store original transforms
    cards.forEach(card => {
        card.dataset.original = card.style.transform || getComputedStyle(card).transform;
    });
    
    // Mouse events
    stack.addEventListener('mousedown', handleStart);
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    
    // Touch events
    stack.addEventListener('touchstart', handleStart);
    document.addEventListener('touchmove', handleMove);
    document.addEventListener('touchend', handleEnd);
}

// Confetti for scene 7
function createConfetti() {
    const container = document.getElementById('confetti-strings');
    if (!container) return;
    
    // Clear existing confetti
    container.innerHTML = '';
    
    const colors = ['#ff1493', '#ff69b4', '#ffd700', '#32cd32', '#4169e1'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = Math.random() * 10 + 5 + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        
        const angle = (Math.PI * 2 * Math.random());
        const velocity = 50 + Math.random() * 100;
        const x = Math.cos(angle) * velocity;
        const y = 300 + Math.random() * 200;
        
        confetti.style.setProperty('--x', x + 'px');
        confetti.style.setProperty('--y', y + 'px');
        confetti.style.animation = 'confettiFall ' + (Math.random() * 2 + 2) + 's ease-out infinite';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(confetti);
    }
}

// Greeting card opening animation
function openGreetingCard() {
    const card = document.querySelector('.greeting-card');
    if (card) {
        setTimeout(() => {
            card.classList.add('rotated');
        }, 500);
    }
}

// Reset photo stack
function resetPhotoStack() {
    const stack = document.getElementById('photo-stack');
    if (!stack) return;
    
    const cards = stack.querySelectorAll('.photo-card');
    cards.forEach((card, index) => {
        card.style.display = 'block';
        card.style.transition = 'none';
        card.style.opacity = '1';
        card.style.transform = index === 0 ? 'rotate(-2deg)' :
                              index === 1 ? 'rotate(2deg) translate(5px, 5px)' :
                              index === 2 ? 'rotate(-1deg) translate(-5px, 10px)' :
                              'rotate(1deg) translate(10px, 15px)';
    });
}

// Keyboard navigation (optional)
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextScene();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        prevScene();
    }
});

