// 1. ИНИЦИАЛИЗАЦИЯ ЗВУКА
const sounds = {
    bgMusic: new Howl({ src: ['assets/metallica.mp3'], volume: 0.7 }),
    click: new Howl({ src: ['assets/click.mp3'], volume: 0.8 }),
    whoosh: new Howl({ src: ['assets/whoosh.mp3'], volume: 0.6 })
};

// 2. ЭЛЕМЕНТЫ СЦЕН
const sceneUnlock = document.getElementById('scene-unlock');
const sceneIntro = document.getElementById('scene-intro');
const sceneMain = document.getElementById('scene-main');
const sceneOutro = document.getElementById('scene-outro');

let isEngineRunning = false;

// 3. ДВИЖОК СИНХРОНИЗАЦИИ (Тайминги для Интро)
// НАПОМИНАНИЕ: Настрой секунды под свой трек!
const cues = [
    { time: 6.5, triggered: false, action: () => showText("#text-1") },
    { time: 13.0, triggered: false, action: () => showText("#text-2") },
    { time: 19.5, triggered: false, action: () => showText("#text-3") },
    { time: 26.0, triggered: false, action: () => showText("#text-4") },
    { time: 32.5, triggered: false, action: () => showEpicName("#text-5") },
    { time: 42.0, triggered: false, action: () => transitionToMain() }
];

function syncEngine() {
    if (!isEngineRunning) return;
    let currentTime = sounds.bgMusic.seek();
    cues.forEach(cue => {
        if (currentTime >= cue.time && !cue.triggered) {
            cue.triggered = true;
            cue.action();
        }
    });
    requestAnimationFrame(syncEngine);
}

// 4. АНИМАЦИИ ИНТРО
function triggerFlash() {
    gsap.fromTo("#flash",
        { opacity: 0.8, scale: 1 },
        { opacity: 0, scale: 1.5, duration: 1.5, ease: "power4.out" }
    );
}

function showText(elementId) {
    triggerFlash();
    const tl = gsap.timeline();
    tl.fromTo(elementId,
        { opacity: 0, scale: 0.9, filter: "blur(10px)" },
        { opacity: 1, scale: 1, filter: "blur(0px)", duration: 2, ease: "power2.out" }
    )
        .to(elementId, { opacity: 0, scale: 1.1, filter: "blur(5px)", duration: 2, delay: 1.5 });
}

function showEpicName(elementId) {
    triggerFlash();
    sounds.whoosh.play();
    gsap.fromTo(elementId,
        { opacity: 0, scale: 0.5, letterSpacing: "50px", filter: "blur(20px)" },
        { opacity: 1, scale: 1, letterSpacing: "20px", filter: "blur(0px)", duration: 4, ease: "power3.out" }
    );
    gsap.to(elementId, { opacity: 0, scale: 1.2, duration: 3, delay: 5 });
}

// 5. ПЕРЕХОД К ОСНОВНОЙ СЦЕНЕ (С 3D ЭФФЕКТОМ)
function transitionToMain() {
    sounds.whoosh.play();
    gsap.to(sceneIntro, {
        opacity: 0, duration: 2, onComplete: () => {
            sceneIntro.classList.remove('active');
            sceneMain.classList.add('active');
            gsap.to(sceneMain, { opacity: 1, duration: 2 });

            // Эпичный вылет карточек из 3D пространства (из глубины экрана)
            gsap.from(".main-title", { opacity: 0, y: -50, duration: 2, ease: "power3.out" });
            gsap.from(".main-desc", { opacity: 0, duration: 2, delay: 0.5 });

            gsap.from(".card", {
                z: -1500, // Вылетают издалека
                rotationX: 90, // Переворачиваются
                rotationY: 45,
                opacity: 0,
                duration: 2.5,
                stagger: 0.3, // По очереди
                ease: "expo.out",
                delay: 1
            });
        }
    });
}

// 6. ЛОГИКА КАРТОЧЕК (Интерактив)
let cardsClicked = 0;
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', function () {
        if (!this.classList.contains('opened')) {
            sounds.click.play();
            triggerFlash(); // Легкая вспышка при клике
            this.classList.add('opened');

            // Анимация раскрытия карточки
            const textEl = this.querySelector('.card-text');
            const titleEl = this.querySelector('h3');

            gsap.to(this, {
                borderColor: "#ff0000",
                backgroundColor: "rgba(50, 0, 0, 0.8)",
                scale: 1.05,
                duration: 0.5
            });

            gsap.to(titleEl, { y: -10, color: "#ff3333", duration: 0.5 });
            gsap.to(textEl, { opacity: 1, height: "auto", marginTop: "15px", duration: 0.8, ease: "power2.out" });

            cardsClicked++;

            // Если открыты все 3 карточки, показываем кнопку перехода к Эпилогу
            if (cardsClicked === 3) {
                const btnNext = document.getElementById('btn-next');
                btnNext.classList.remove('hidden');
                gsap.fromTo(btnNext, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.5, delay: 1, ease: "back.out(1.5)" });
            }
        }
    });
});

// 7. ПАРАЛЛАКС ЭФФЕКТ ДЛЯ МЫШИ (3D Вращение сцены)
document.addEventListener('mousemove', (e) => {
    if (sceneMain.classList.contains('active')) {
        // Вычисляем позицию мыши относительно центра экрана
        const xAxis = (window.innerWidth / 2 - e.pageX) / 40;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 40;

        // Вращаем контейнер с карточками
        gsap.to("#cards-container", {
            rotationY: xAxis,
            rotationX: -yAxis,
            ease: "power1.out",
            duration: 0.5
        });
    }
});

// 8. ПЕРЕХОД К ЭПИЛОГУ И ТИТРАМ
document.getElementById('btn-next').addEventListener('click', () => {
    sounds.whoosh.play();
    triggerFlash();

    // МАГИЯ: Меняем цвет всех частиц на кроваво-красный
    particlesColor = 'rgba(200, 0, 0, 0.6)';

    gsap.to(sceneMain, {
        opacity: 0, scale: 1.2, duration: 2, onComplete: () => {
            sceneMain.classList.remove('active');
            sceneOutro.classList.add('active');
            gsap.to(sceneOutro, { opacity: 1, duration: 1 });

            playEpilogue(); // Запускаем финальную сцену
        }
    });
});

// Режиссура Эпилога и Титров
function playEpilogue() {
    const tl = gsap.timeline();

    tl.to("#epi-1", { opacity: 1, y: -20, duration: 3, ease: "power2.out" })
        .to("#epi-1", { opacity: 0, y: -40, duration: 2, delay: 2 })

        .to("#epi-2", { opacity: 1, y: -20, duration: 3, ease: "power2.out" })
        .to("#epi-2", { opacity: 0, y: -40, duration: 2, delay: 1.5 })

        .to("#epi-3", { opacity: 1, scale: 1.1, color: "#ff3333", duration: 4, ease: "power2.out" })
        .to("#epi-3", { opacity: 0, scale: 1.2, duration: 2, delay: 2 })

        .to("#credits-container", { opacity: 1, duration: 2 })

        // Титры ползут вверх
        .to("#credits-container", {
            y: () => -(window.innerHeight + document.getElementById('credits-container').offsetHeight),
            duration: 80, // Время прокрутки
            ease: "linear"
        })

        // КОГДА ТИТРЫ УЕХАЛИ: Показываем кнопку "Закрыть"
        .call(() => {
            const btnClose = document.getElementById('btn-close');
            btnClose.classList.remove('hidden');
            // Плавное появление кнопки из темноты
            gsap.fromTo(btnClose, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 3 });
        });
}

// ЛОГИКА ФИНАЛЬНОЙ КНОПКИ "ЗАКРЫТЬ"
document.getElementById('btn-close').addEventListener('click', () => {
    sounds.click.play();

    // Плавно уводим весь экран в черный цвет
    gsap.to("body", { opacity: 0, duration: 3, ease: "power2.inOut" });

    // Плавно затухаем музыку (от текущей громкости до 0 за 3 секунды)
    sounds.bgMusic.fade(sounds.bgMusic.volume(), 0, 3000);

    // Через 3 секунды, когда всё погасло
    setTimeout(() => {
        sounds.bgMusic.stop(); // Полностью останавливаем трек
        try {
            window.close(); // Пытаемся закрыть вкладку
        } catch (e) {
            console.log("Браузер заблокировал авто-закрытие, оставляем черный экран.");
        }
    }, 3000);
});

// 9. СТАРТ ПРОЕКТА (Остается без изменений)
document.getElementById('btn-play').addEventListener('click', () => {
    sounds.click.play();
    gsap.to(sceneUnlock, {
        opacity: 0, duration: 1, onComplete: () => {
            sceneUnlock.classList.remove('active');
            sceneIntro.classList.add('active');
            gsap.set(sceneIntro, { opacity: 1 });

            sounds.bgMusic.play();
            isEngineRunning = true;
            syncEngine();
        }
    });
});

// 10. ГЕНЕРАТОР ЧАСТИЦ (Обновлен для смены цвета)
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray = [];
let particlesColor = 'rgba(255, 255, 255, 0.4)'; // Изначально белые

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2;
        this.speedY = Math.random() * 0.5 + 0.1;
        this.speedX = (Math.random() - 0.5) * 0.5;
    }
    update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        if (this.y < 0) {
            this.y = canvas.height;
            this.x = Math.random() * canvas.width;
        }
    }
    draw() {
        ctx.fillStyle = particlesColor; // Цвет берется из глобальной переменной
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particlesArray = [];
    for (let i = 0; i < 150; i++) {
        particlesArray.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
    }
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});