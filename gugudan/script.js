const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const startBtn = document.getElementById('start-btn');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const scoreEl = document.getElementById('score');
const comboEl = document.getElementById('combo');
const appEl = document.getElementById('app');

let score = 0;
let combo = 0;
let currentAnswer = 0;
let isAnimating = false;

function playSound(type) {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        
        if (type === 'correct') {
            // 도(C5) -> 미(E5) 상승음
            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
            gain1.gain.setValueAtTime(0.1, ctx.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            osc1.start(ctx.currentTime);
            osc1.stop(ctx.currentTime + 0.1);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
            gain2.gain.setValueAtTime(0.1, ctx.currentTime + 0.1);
            gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc2.start(ctx.currentTime + 0.1);
            osc2.stop(ctx.currentTime + 0.3);
        } else if (type === 'wrong') {
            // 낮고 둔탁한 하강음
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.3);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.3);
        }
    } catch(e) {
        console.log("Audio play error", e);
    }
}

function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function startGame() {
    score = 0;
    combo = 0;
    updateDisplay();
    // 브라우저 오디오 정책 우회를 위한 첫 사운드 재생
    playSound('correct');
    showScreen(gameScreen);
    generateTurn();
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateTurn() {
    isAnimating = false;
    questionEl.classList.remove('correct-anim', 'wrong-anim');
    
    // 2단~9단 생성
    const num1 = getRandomInt(2, 9);
    const num2 = getRandomInt(1, 9);
    currentAnswer = num1 * num2;
    
    questionEl.innerText = `${num1} x ${num2} = ?`;
    
    let answers = [currentAnswer];
    while(answers.length < 4) {
        let wrongAnswer;
        // 50% 확률로 헷갈리는 오답, 50% 무작위 구구단 값
        if (Math.random() > 0.5) {
            wrongAnswer = currentAnswer + getRandomInt(-2, 2) * num1;
            if (wrongAnswer === currentAnswer) wrongAnswer += num1;
            if (wrongAnswer <= 0) wrongAnswer = currentAnswer + num1;
        } else {
            let n1 = getRandomInt(2, 9);
            let n2 = getRandomInt(1, 9);
            wrongAnswer = n1 * n2;
        }
        
        if (!answers.includes(wrongAnswer)) {
            answers.push(wrongAnswer);
        }
    }
    
    // 배열 섞기
    answers.sort(() => Math.random() - 0.5);
    
    // 버튼 렌더링
    optionsEl.innerHTML = '';
    answers.forEach((ans, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = ans;
        
        // 각 버튼이 약간 시차를 두고 통통 튀도록
        btn.style.animation = `pulse 2s infinite`;
        btn.style.animationDelay = `${index * 0.2}s`;
        
        btn.onclick = () => handleAnswer(ans, btn);
        optionsEl.appendChild(btn);
    });
}

function updateDisplay() {
    scoreEl.innerText = score;
    comboEl.innerText = `${combo} 🔥`;
}

function handleAnswer(selectedAns, btnHtml) {
    if (isAnimating) return;
    isAnimating = true;
    
    if (selectedAns === currentAnswer) {
        playSound('correct');
        combo++;
        score += 10 + (combo * 2); // 콤보 타면 점수 팡팡
        
        // 정답 시 폭죽!
        if (typeof confetti !== 'undefined') {
            confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 },
                colors: ['#ff6b6b', '#4ecdc4', '#ffe66d', '#2ecc71', '#9b59b6']
            });
        }
        
        questionEl.classList.add('correct-anim');
        questionEl.innerText = '정답!! 🤩';
        updateDisplay();
        
        setTimeout(() => generateTurn(), 1200);
    } else {
        playSound('wrong');
        combo = 0;
        score = Math.max(0, score - 5);
        
        appEl.classList.add('shake');
        questionEl.classList.add('wrong-anim');
        questionEl.innerText = `땡! 정답은 ${currentAnswer} 🤪`;
        
        // 오답 버튼 스타일 축소
        btnHtml.style.opacity = '0.5';
        btnHtml.style.transform = 'scale(0.9)';
        btnHtml.style.boxShadow = 'none';
        
        updateDisplay();
        
        setTimeout(() => {
            appEl.classList.remove('shake');
            generateTurn();
        }, 1500);
    }
}

// 이벤트 리스너
startBtn.addEventListener('click', startGame);
