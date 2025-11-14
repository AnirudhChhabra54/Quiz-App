/* Fixed script.js — Robust quiz flow + result page consistent with earlier design
   - Handles timers cleanly
   - Ensures all charts render/destroy correctly
   - Keeps result layout and breakdown consistent
*/

let currentQuestionIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 15;
let userAnswers = [];
let timeSpentPerQuestion = [];
let startTime = 0;
let currentCategory = [];

const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const timerDisplay = document.getElementById('time-left');
const currentQDisplay = document.getElementById('current-q');
const totalQDisplay = document.getElementById('total-q');

document.getElementById('start-btn').addEventListener('click', startQuiz);
nextBtn.addEventListener('click', handleNextButton);
document.getElementById('toggle-review').addEventListener('click', toggleReview);

// Charts stored globally so we can destroy them before re-creating
window.myResultChart = null;
window.myTimeChart = null;

function startQuiz() {
    const category = document.getElementById('category-select').value;
    // Defensive: ensure category exists
    if (!questionBank[category] || questionBank[category].length === 0) {
        alert('No questions available for this category.');
        return;
    }

    // Clone so original question bank remains intact
    currentCategory = JSON.parse(JSON.stringify(questionBank[category]));

    // Reset state
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = Array(currentCategory.length).fill(undefined);
    timeSpentPerQuestion = Array(currentCategory.length).fill(0);

    // UI switch
    hideElement(startScreen);
    showElement(quizScreen);

    totalQDisplay.innerText = currentCategory.length;
    loadQuestion(0);
}

function loadQuestion(index) {
    clearIntervalSafe();
    currentQuestionIndex = index;
    const q = currentCategory[index];

    currentQDisplay.innerText = index + 1;
    questionText.innerText = q.q;
    optionsContainer.innerHTML = '';
    nextBtn.disabled = true;

    // render options
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.className = 'option-btn';
        btn.id = `opt-${idx}`; // stable id for automation
        btn.onclick = () => {
            selectOption(idx, btn);
        };
        optionsContainer.appendChild(btn);
    });

    // start timer for this question
    startTime = Date.now();
    startTimer();
}

function selectOption(selectedIndex, btnElement) {
    const allOptions = document.querySelectorAll('.option-btn');
    allOptions.forEach(b => b.classList.remove('selected'));
    btnElement.classList.add('selected');

    userAnswers[currentQuestionIndex] = selectedIndex;
    nextBtn.disabled = false;
}

function handleNextButton() {
    // record time spent for this question
    const timeTaken = Number(((Date.now() - startTime) / 1000).toFixed(1));
    timeSpentPerQuestion[currentQuestionIndex] = Math.min(timeTaken, 15);

    // scoring
    const correctAns = currentCategory[currentQuestionIndex].answer;
    if (userAnswers[currentQuestionIndex] !== undefined && userAnswers[currentQuestionIndex] !== -1) {
        if (userAnswers[currentQuestionIndex] === correctAns) score++;
    }

    // move on
    clearIntervalSafe();
    currentQuestionIndex++;
    if (currentQuestionIndex < currentCategory.length) {
        loadQuestion(currentQuestionIndex);
    } else {
        // ensure all unanswered questions have time recorded
        for (let i = 0; i < timeSpentPerQuestion.length; i++) {
            if (timeSpentPerQuestion[i] === undefined || isNaN(timeSpentPerQuestion[i])) timeSpentPerQuestion[i] = 0;
        }
        showResults();
    }
}

function startTimer() {
    timeLeft = 15;
    timerDisplay.innerText = timeLeft;
    clearIntervalSafe();
    timer = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;
        if (timeLeft <= 0) {
            // time's up for this question
            clearIntervalSafe();
            // mark unanswered as -1
            if (userAnswers[currentQuestionIndex] === undefined) {
                userAnswers[currentQuestionIndex] = -1;
                // record full 15s for this question
                timeSpentPerQuestion[currentQuestionIndex] = 15;
            } else {
                // if user answered exactly when timer expired, we still record actual time
                const actual = Number(((Date.now() - startTime) / 1000).toFixed(1));
                timeSpentPerQuestion[currentQuestionIndex] = Math.min(actual, 15);
            }
            // auto advance
            handleNextButton();
        }
    }, 1000);
}

function resetTimer() {
    clearIntervalSafe();
    timerDisplay.innerText = '0';
}

function clearIntervalSafe() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

function showResults() {
    // Hide quiz, show result (restore earlier simple result look)
    hideElement(quizScreen);
    showElement(resultScreen);

    const total = currentCategory.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    // ensure timeSpent array length matches total
    const times = timeSpentPerQuestion.slice(0, total).map(t => Number(t) || 0);

    const avgTimeVal = times.reduce((a,b) => a + b, 0) / (total || 1);
    const avgTime = avgTimeVal.toFixed(1);
    const totalTime = times.reduce((a,b) => a + b, 0).toFixed(1);
    const fastestTime = times.length ? Math.min(...times).toFixed(1) : '0';
    const slowestTime = times.length ? Math.max(...times).toFixed(1) : '0';

    // Populate dashboard fields (IDs exist in index.html)
    document.getElementById('final-score').innerText = percentage;
    document.getElementById('total-questions').innerText = total;
    document.getElementById('total-correct').innerText = score;
    document.getElementById('total-wrong').innerText = total - score;
    document.getElementById('avg-time').innerText = avgTime + 's';

    document.getElementById('accuracy').innerText = percentage + '%';
    document.getElementById('total-time').innerText = totalTime + 's';
    document.getElementById('fastest-time').innerText = fastestTime + 's';
    document.getElementById('slowest-time').innerText = slowestTime + 's';

    // category label
    const category = document.getElementById('category-select').value;
    const categoryNames = { tech: 'Technology', science: 'Science', history: 'History' };
    document.getElementById('result-category').innerText = `Category: ${categoryNames[category] || category}`;

    document.getElementById('performance-msg').innerText = getPerformanceMessage(percentage);

    // charts
    renderChart(score, total - score);
    renderTimeChart(times);

    // review
    setupQuestionReview();

    // share button behaviour
    document.getElementById('share-btn').onclick = shareResults;
    // ensure toggle button label is consistent
    const revBtn = document.getElementById('toggle-review');
    revBtn.textContent = 'Show Review';
    const revContainer = document.getElementById('review-container');
    if (!revContainer.classList.contains('hidden')) revContainer.classList.add('hidden');
}

function renderChart(correct, wrong) {
    const ctx = document.getElementById('resultChart').getContext('2d');
    if (window.myResultChart) {
        try { window.myResultChart.destroy(); } catch(e) {}
    }
    window.myResultChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Correct', 'Wrong'],
            datasets: [{
                data: [correct, wrong],
                backgroundColor: ['#4CAF50', '#FF5252']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

function renderTimeChart(timeData) {
    const ctx = document.getElementById('timeChart').getContext('2d');
    if (window.myTimeChart) {
        try { window.myTimeChart.destroy(); } catch(e) {}
    }
    const labels = timeData.map((_, i) => `Q${i+1}`);
    window.myTimeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Time (s)',
                data: timeData,
                backgroundColor: 'rgba(108,99,255,0.7)',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            },
            plugins: { legend: { display: false } }
        }
    });
}

function getPerformanceMessage(p) {
    if (p >= 90) return "🏆 Outstanding! You're a quiz master!";
    if (p >= 80) return "🎉 Excellent work! Keep it up!";
    if (p >= 70) return "👍 Good job! Well done!";
    if (p >= 60) return "📚 Not bad! Room for improvement.";
    if (p >= 50) return "💪 Keep practicing! You're getting there.";
    return "📖 Don't give up! Try again to improve.";
}

function setupQuestionReview() {
    const reviewList = document.getElementById('review-list');
    reviewList.innerHTML = '';
    currentCategory.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const correctAnswer = question.answer;

        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${userAnswer === correctAnswer ? 'correct' : 'wrong'}`;

        const qDiv = document.createElement('div');
        qDiv.className = 'review-question';
        qDiv.textContent = `${index + 1}. ${question.q}`;

        const aDiv = document.createElement('div');
        aDiv.className = 'review-answer';
        const userAnsText = (userAnswer !== undefined && userAnswer !== -1) ? question.options[userAnswer] : 'No answer';
        aDiv.innerHTML = `Your answer: ${userAnsText}<br>Correct answer: ${question.options[correctAnswer]}`;

        reviewItem.appendChild(qDiv);
        reviewItem.appendChild(aDiv);
        reviewList.appendChild(reviewItem);
    });
}

function toggleReview() {
    const reviewContainer = document.getElementById('review-container');
    const toggleBtn = document.getElementById('toggle-review');
    if (reviewContainer.classList.contains('hidden')) {
        reviewContainer.classList.remove('hidden');
        toggleBtn.textContent = 'Hide Review';
    } else {
        reviewContainer.classList.add('hidden');
        toggleBtn.textContent = 'Show Review';
    }
}

function shareResults() {
    const percentage = document.getElementById('final-score').innerText;
    const category = document.getElementById('result-category').innerText;
    const total = document.getElementById('total-questions').innerText;
    const correct = document.getElementById('total-correct').innerText;
    const shareText = `I scored ${percentage}% (${correct}/${total}) on the ${category} quiz!`;
    // copy to clipboard when possible
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => {
            alert('Result copied to clipboard: ' + shareText);
        }).catch(() => alert('Result: ' + shareText));
    } else {
        alert('Result: ' + shareText);
    }
}

/* small helpers */
function hideElement(el) {
    if (!el) return;
    el.classList.add('hidden');
    el.style.display = 'none';
}
function showElement(el) {
    if (!el) return;
    el.classList.remove('hidden');
    el.style.display = 'flex';
}