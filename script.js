let db = JSON.parse(localStorage.getItem('glowLabDB')) || {};
let goals = [], progressImg = "", currentMood = "", viewDate = new Date();
const pinkPalette = ['#ff758f', '#ff8fab', '#ffb3c1', '#ffc2d1', '#ffe5ec'];
const affirmations = ["I am blooming.", "I am worthy.", "I am enough.", "I radiate grace.", "I choose joy today."];
const prompts = ["Hypothesis: What will go right?", "Observation: What made you powerful?", "Conclusion: How are you different?"];

// NAVIGATION
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    if (id === 'journalPage') setupJournal();
    if (id === 'progressPage') renderCalendar();
}

function generateAffirmation() {
    const day = new Date().getDate();
    document.getElementById('dailyAffirmation').textContent = `"${affirmations[day % affirmations.length]}"`;
}

// HEARTS
function createHeart() {
    const container = document.getElementById('heartContainer');
    if(!container) return;
    const heart = document.createElement('div');
    heart.innerHTML = ['🎀','🌸','✨','💖'][Math.floor(Math.random()*4)];
    heart.className = 'floating-heart';
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.animationDuration = (Math.random() * 3 + 4) + 's';
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 6000);
}
setInterval(createHeart, 1500);

// JOURNAL
function setupJournal() {
    const today = new Date().toLocaleDateString('en-CA');
    document.getElementById('journalDateTitle').textContent = `Lab Entry: ${today}`;
    document.getElementById('dailyPrompt').textContent = prompts[new Date().getDate() % prompts.length];
    if (db[today]) {
        goals = db[today].goals || [];
        document.getElementById('diaryInput').value = db[today].note || "";
        progressImg = db[today].img || "";
        currentMood = db[today].mood || "";
    } else {
        goals = []; document.getElementById('diaryInput').value = ""; progressImg = ""; currentMood = "";
    }
    renderGoals(); renderPreview();
}

function addGoal() {
    const input = document.getElementById('goalInput');
    if (input.value.trim()) { goals.push({ text: input.value, done: false }); input.value = ''; renderGoals(); }
}

function renderGoals() {
    document.getElementById('goalList').innerHTML = goals.map((g, i) => `
        <li style="display:flex; align-items:center; margin-bottom:8px; background:#fff; padding:10px; border-radius:15px; border:1px solid #ffe5ec;">
            <input type="checkbox" ${g.done ? 'checked' : ''} onchange="goals[${i}].done=!goals[${i}].done; renderGoals();">
            <span style="flex:1; padding-left:12px; font-size:0.8rem; ${g.done ? 'text-decoration:line-through; color:#ffb3c1' : ''}">${g.text}</span>
            <button onclick="goals.splice(${i},1); renderGoals();" style="background:none; border:none; color:#ff758f;">✕</button>
        </li>`).join('');
}

function setMood(mood, btn) {
    currentMood = mood;
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function handleImage(e) {
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 400;
            canvas.width = MAX_WIDTH;
            canvas.height = img.height * (MAX_WIDTH / img.width);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            progressImg = canvas.toDataURL('image/jpeg', 0.6);
            renderPreview();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(e.target.files[0]);
}

function renderPreview() {
    document.getElementById('photoPreviewJournal').innerHTML = progressImg ? `<img src="${progressImg}" style="width:80px; border-radius:10px;">` : '';
}

function saveDay() {
    const today = new Date().toLocaleDateString('en-CA');
    db[today] = { goals: [...goals], note: document.getElementById('diaryInput').value, img: progressImg, mood: currentMood };
    localStorage.setItem('glowLabDB', JSON.stringify(db));
    updateStreak();
    alert("🧪 Saved to Lab! ✨");
    showScreen('homePage');
}

function updateStreak() {
    let streak = 0, checkDate = new Date();
    while (db[checkDate.toLocaleDateString('en-CA')]) { streak++; checkDate.setDate(checkDate.getDate() - 1); }
    document.getElementById('streakCount').textContent = streak;
}

// CALENDAR & EXTRAS
function renderCalendar() {
    const cal = document.getElementById('calendar'); cal.innerHTML = "";
    const year = viewDate.getFullYear(), month = viewDate.getMonth();
    document.getElementById('currentMonthYear').textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(viewDate);
    const firstDay = new Date(year, month, 1).getDay(), totalDays = new Date(year, month + 1, 0).getDate();
    for (let x = 0; x < firstDay; x++) cal.appendChild(document.createElement('div'));
    for (let i = 1; i <= totalDays; i++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const dayDiv = document.createElement('div');
        dayDiv.className = `calendar-day ${db[dateStr] ? 'has-data' : ''}`;
        dayDiv.textContent = i;
        dayDiv.onclick = () => viewSpecificDate(dateStr);
        cal.appendChild(dayDiv);
    }
}

function changeMonth(dir) { viewDate.setMonth(viewDate.getMonth() + dir); renderCalendar(); }

function viewSpecificDate(dateStr) {
    const data = db[dateStr];
    document.getElementById('viewDate').textContent = dateStr;
    const graph = document.getElementById('circleGraph'), legend = document.getElementById('legend');
    if (!data) { 
        graph.style.background = "#eee"; graph.innerHTML = ""; 
        legend.innerHTML = "No experiment logged."; return; 
    }
    const total = data.goals.length, completed = data.goals.filter(g => g.done).length;
    const percent = total ? Math.round((completed/total)*100) : 0;
    graph.style.background = `conic-gradient(var(--hot-pink) ${percent}%, #eee 0%)`;
    graph.innerHTML = `<div id="donutText">${percent}%</div>`;
    legend.innerHTML = `<p>${data.note || ''}</p>`;
    document.getElementById('photoPreview').innerHTML = data.img ? `<img src="${data.img}" style="width:100%; border-radius:15px; margin-top:10px;">` : "";
}

function toggleYearInPixels() {
    const grid = document.getElementById('yearInPixels'); grid.classList.toggle('hidden');
    if (!grid.classList.contains('hidden')) {
        grid.innerHTML = "";
        for (let i = 0; i < 31; i++) {
            const cell = document.createElement('div'); cell.className = 'pixel-cell';
            grid.appendChild(cell);
        }
    }
}

function downloadBackup() {
    const a = document.createElement('a');
    a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db));
    a.download = "glowlab_data.json"; a.click();
}

function importBackup(e) {
    const reader = new FileReader();
    reader.onload = (event) => { 
        db = JSON.parse(event.target.result); 
        localStorage.setItem('glowLabDB', JSON.stringify(db)); 
        location.reload(); 
    };
    reader.readAsText(e.target.files[0]);
}

function shareToInstagram() {
    const canvas = document.getElementById('shareCanvas'), ctx = canvas.getContext('2d');
    ctx.fillStyle = "#ffccd5"; ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = "white"; ctx.font = "bold 80px Arial"; ctx.textAlign = "center";
    ctx.fillText("GLOW LAB PROGRESS", 540, 500);
    ctx.fillText(`STREAK: ${document.getElementById('streakCount').textContent}`, 540, 700);
    const link = document.createElement('a'); link.download = 'glow_story.png';
    link.href = canvas.toDataURL(); link.click();
}

window.onload = () => { generateAffirmation(); updateStreak(); };
