// GSK | CASINO
let balance = 0;
let betAmount = 1;
const symbols = ['💎', '7️⃣', '🍒', '⭐', '🔔', '🍋'];
const MAX_BET = 100;
const MIN_BET = 1;

// Загрузка баланса из Telegram WebApp
if (window.Telegram && window.Telegram.WebApp) {
    const tg = window.Telegram.WebApp;
    tg.expand();
    tg.ready();
    
    // Получаем данные пользователя
    const user = tg.initDataUnsafe?.user;
    if (user) {
        loadBalance(user.id);
    }
}

function loadBalance(userId) {
    // Здесь будет запрос к боту через API
    // Пока тестовый баланс
    balance = 100;
    updateDisplay();
}

function updateDisplay() {
    document.getElementById('balance').textContent = balance.toFixed(2);
    document.getElementById('betAmount').textContent = betAmount;
}

function spin() {
    if (balance < betAmount) {
        showResult('Недостаточно средств!', false);
        return;
    }
    
    balance -= betAmount;
    updateDisplay();
    
    const button = document.getElementById('spinButton');
    button.disabled = true;
    button.textContent = 'КРУТИМ...';
    
    const reels = [
        document.getElementById('reel0'),
        document.getElementById('reel1'),
        document.getElementById('reel2'),
        document.getElementById('reel3'),
        document.getElementById('reel4')
    ];
    
    // Анимация вращения
    reels.forEach(reel => {
        reel.style.animation = 'spin 0.5s linear infinite';
    });
    
    setTimeout(() => {
        const results = [];
        
        reels.forEach(reel => {
            const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
            reel.textContent = randomSymbol;
            reel.style.animation = 'none';
            results.push(randomSymbol);
        });
        
        // Проверка выигрыша
        const unique = new Set(results).size;
        let winAmount = 0;
        
        if (unique === 1) {
            // Все 5 одинаковые
            winAmount = betAmount * 50;
            balance += winAmount;
            showResult('ДЖЕКПОТ! Выигрыш: ' + winAmount + ' USDT! 🎉', true);
        } else if (unique === 2) {
            // 4+1
            const counts = {};
            results.forEach(s => counts[s] = (counts[s] || 0) + 1);
            const maxCount = Math.max(...Object.values(counts));
            
            if (maxCount === 4) {
                winAmount = betAmount * 10;
                balance += winAmount;
                showResult('4 одинаковых! Выигрыш: ' + winAmount + ' USDT! 🔥', true);
            } else if (maxCount === 3) {
                winAmount = betAmount * 5;
                balance += winAmount;
                showResult('3 одинаковых! Выигрыш: ' + winAmount + ' USDT! 💰', true);
            } else {
                showResult('Почти! Попробуй ещё!', false);
            }
        } else if (unique === 3) {
            // 3+1+1
            const counts = {};
            results.forEach(s => counts[s] = (counts[s] || 0) + 1);
            const maxCount = Math.max(...Object.values(counts));
            
            if (maxCount === 3) {
                winAmount = betAmount * 5;
                balance += winAmount;
                showResult('3 одинаковых! Выигрыш: ' + winAmount + ' USDT! 💰', true);
            } else {
                showResult('Не повезло! Попробуй ещё!', false);
            }
        } else if (unique === 4) {
            // 2+1+1+1
            showResult('Почти! Ещё раз!', false);
        } else {
            showResult('Не повезло! Попробуй ещё!', false);
        }
        
        addHistory(results, winAmount);
        updateDisplay();
        button.disabled = false;
        button.textContent = 'КРУТИТЬ';
    }, 1000);
}

function showResult(text, isWin) {
    const resultElement = document.getElementById('result');
    resultElement.textContent = text;
    resultElement.className = isWin ? 'result win' : 'result lose';
}

function addHistory(results, winAmount) {
    const historyElement = document.getElementById('history');
    const item = document.createElement('div');
    item.className = 'history-item';
    item.textContent = results.join(' ') + ' — ' + (winAmount > 0 ? '+' + winAmount + ' USDT' : 'Проигрыш');
    historyElement.prepend(item);
    
    // Ограничиваем историю
    while (historyElement.children.length > 20) {
        historyElement.removeChild(historyElement.lastChild);
    }
}

function changeBet(delta) {
    betAmount = Math.max(MIN_BET, Math.min(MAX_BET, betAmount + delta));
    updateDisplay();
}

function setMaxBet() {
    betAmount = Math.min(balance, MAX_BET);
    updateDisplay();
}

// Обработчики событий
document.getElementById('spinButton').addEventListener('click', spin);
document.getElementById('betMinus').addEventListener('click', () => changeBet(-1));
document.getElementById('betPlus').addEventListener('click', () => changeBet(1));
document.getElementById('maxBetButton').addEventListener('click', setMaxBet);

// Инициализация
updateDisplay();
