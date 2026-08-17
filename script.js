// Calculator State
let display = document.getElementById('display');
let memory = 0;
let history = [];
let isDegrees = true;
let currentExpression = '0';

// Constants
const PI = Math.PI;
const E = Math.E;

// Initialization
document.addEventListener('DOMContentLoaded', function() {
    loadHistory();
    updateMemoryDisplay();
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
    
    // Keyboard support
    document.addEventListener('keydown', handleKeyboard);
});

// Tab Switching
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

// Append Number
function appendNumber(num) {
    if (num === '.') {
        if (!currentExpression.includes('.')) {
            if (currentExpression === '0') {
                currentExpression = '0.';
            } else {
                currentExpression += '.';
            }
        }
    } else if (num === 'π') {
        currentExpression = PI.toString();
    } else if (num === 'e') {
        currentExpression = E.toString();
    } else {
        if (currentExpression === '0' && num !== '.') {
            currentExpression = num;
        } else {
            currentExpression += num;
        }
    }
    updateDisplay();
}

// Append Operator
function appendOperator(op) {
    if (currentExpression !== '' && !currentExpression.endsWith('+') && 
        !currentExpression.endsWith('-') && !currentExpression.endsWith('*') && 
        !currentExpression.endsWith('/') && !currentExpression.endsWith('^') &&
        !currentExpression.endsWith('%')) {
        currentExpression += op;
    }
    updateDisplay();
}

// Clear Display
function clearDisplay() {
    currentExpression = '0';
    updateDisplay();
}

// Delete Last Character
function deleteLast() {
    if (currentExpression.length > 1) {
        currentExpression = currentExpression.slice(0, -1);
    } else {
        currentExpression = '0';
    }
    updateDisplay();
}

// Toggle Sign
function toggleSign() {
    if (currentExpression !== '0') {
        if (currentExpression.startsWith('-')) {
            currentExpression = currentExpression.substring(1);
        } else {
            currentExpression = '-' + currentExpression;
        }
        updateDisplay();
    }
}

// Calculate Result
function calculate() {
    try {
        let expression = currentExpression;
        
        // Replace mathematical constants and operators
        expression = expression.replace(/π/g, PI);
        expression = expression.replace(/e/g, E);
        expression = expression.replace(/\^/g, '**');
        
        // Evaluate
        let result = eval(expression);
        
        // Handle floating point precision
        result = Math.round(result * 10000000000) / 10000000000;
        
        // Add to history
        addToHistory(currentExpression + ' = ' + result);
        
        currentExpression = result.toString();
        updateDisplay();
    } catch (error) {
        display.value = 'Error';
        currentExpression = '0';
    }
}

// Scientific Functions
function scientificFunction(func) {
    try {
        let value = parseFloat(currentExpression);
        let result;
        
        if (isNaN(value)) {
            display.value = 'Invalid Input';
            return;
        }
        
        switch(func) {
            case 'sin':
                result = isDegrees ? Math.sin(value * Math.PI / 180) : Math.sin(value);
                break;
            case 'cos':
                result = isDegrees ? Math.cos(value * Math.PI / 180) : Math.cos(value);
                break;
            case 'tan':
                result = isDegrees ? Math.tan(value * Math.PI / 180) : Math.tan(value);
                break;
            case 'sqrt':
                result = Math.sqrt(value);
                break;
            case 'square':
                result = value * value;
                break;
            case 'cube':
                result = value * value * value;
                break;
            case 'reciprocal':
                result = 1 / value;
                break;
            case 'log':
                result = Math.log10(value);
                break;
            case 'ln':
                result = Math.log(value);
                break;
            case 'exp':
                result = Math.exp(value);
                break;
            case 'factorial':
                result = factorial(Math.round(value));
                break;
            default:
                return;
        }
        
        // Handle floating point precision
        result = Math.round(result * 10000000000) / 10000000000;
        
        addToHistory(func + '(' + value + ') = ' + result);
        currentExpression = result.toString();
        updateDisplay();
    } catch (error) {
        display.value = 'Error';
        currentExpression = '0';
    }
}

// Factorial Function
function factorial(n) {
    if (n < 0) throw new Error('Factorial of negative number');
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

// Toggle Degrees/Radians
function toggleDegRad() {
    isDegrees = !isDegrees;
    document.getElementById('degRadBtn').textContent = isDegrees ? 'DEG' : 'RAD';
}

// Memory Functions
function clearMemory() {
    memory = 0;
    updateMemoryDisplay();
}

function recallMemory() {
    if (memory !== 0) {
        currentExpression = memory.toString();
        updateDisplay();
    }
}

function addToMemory() {
    try {
        let expression = currentExpression.replace(/π/g, PI).replace(/e/g, E).replace(/\^/g, '**');
        let value = eval(expression);
        memory += value;
        updateMemoryDisplay();
    } catch (error) {
        display.value = 'Error';
    }
}

function subtractFromMemory() {
    try {
        let expression = currentExpression.replace(/π/g, PI).replace(/e/g, E).replace(/\^/g, '**');
        let value = eval(expression);
        memory -= value;
        updateMemoryDisplay();
    } catch (error) {
        display.value = 'Error';
    }
}

function updateMemoryDisplay() {
    const memDisplay = document.getElementById('memoryDisplay');
    if (memory !== 0) {
        memDisplay.textContent = 'M: ' + memory;
    } else {
        memDisplay.textContent = '';
    }
}

// History Management
function addToHistory(entry) {
    history.unshift(entry);
    if (history.length > 20) {
        history.pop();
    }
    saveHistory();
    renderHistory();
}

function renderHistory() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    history.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = item;
        div.onclick = function() {
            currentExpression = item.split(' = ')[1] || item;
            updateDisplay();
        };
        historyList.appendChild(div);
    });
}

function clearHistory() {
    history = [];
    saveHistory();
    renderHistory();
}

function saveHistory() {
    localStorage.setItem('calcHistory', JSON.stringify(history));
}

function loadHistory() {
    const saved = localStorage.getItem('calcHistory');
    if (saved) {
        history = JSON.parse(saved);
        renderHistory();
    }
}

// Update Display
function updateDisplay() {
    // Limit display to prevent overflow
    let displayText = currentExpression;
    if (displayText.length > 30) {
        displayText = displayText.substring(displayText.length - 30);
    }
    display.value = displayText;
}

// Keyboard Support
function handleKeyboard(e) {
    const key = e.key;
    
    if (key >= '0' && key <= '9') {
        appendNumber(key);
    } else if (key === '.') {
        appendNumber('.');
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        appendOperator(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    } else if (key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    } else if (key === 'Escape') {
        clearDisplay();
    }
}

// Initial display
updateDisplay();
