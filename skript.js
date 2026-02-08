// Firebase Конфигурациясы
const firebaseConfig = {
    apiKey: "AIzaSyCRHivUyg6XFUZvRZziLW7OHibPaViTYoM",
    authDomain: "oilon-31eca.firebaseapp.com",
    databaseURL: "https://oilon-31eca-default-rtdb.firebaseio.com",
    projectId: "oilon-31eca",
    storageBucket: "oilon-31eca.firebasestorage.app",
    messagingSenderId: "649734263962",
    appId: "1:649734263962:web:325ae8278e6fa0b847fb23"
};

// Firebaseти иштетүү
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const gameRef = db.ref('online_duel');

let myRole = 1;
const questions = [
    { q: "Асманда эмне бар, жерде жок?", a: ["А тамгасы", "Булут", "Күн"], ok: 0 },
    { q: "Суудан чыгат, бирок суудан коркот?", a: ["Балык", "Туз", "Таш"], ok: 1 },
    { q: "Эң таттуу эмне?", a: ["Шекер", "Уйку", "Бал"], ok: 1 },
    { q: "Буту жок басат, оозу жок сүйлөйт?", a: ["Саат", "Кат", "Жел"], ok: 1 }
];

function pick(n) {
    myRole = n;
    document.getElementById('c1').classList.toggle('selected', n === 1);
    document.getElementById('c2').classList.toggle('selected', n === 2);
}

function ready() {
    document.getElementById('lobby').style.display = 'none';
    document.getElementById('game-stage').style.display = 'block';
    document.getElementById('my-emoji').innerText = (myRole === 1 ? '♂️' : '♀️');
    document.getElementById('player-label').innerText = "Сиз: Оюнчу " + myRole;
    
    // Эгер оюнчу 1 болсо, арканды баштапкы абалга келтирет
    if (myRole === 1) gameRef.update({ ropePos: 0 }); 
    
    sync();
    ask();
}

function sync() {
    gameRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            let p = data.ropePos || 0;
            // Арканды жылдыруу (backticks колдонулду)
            document.getElementById('rope-container').style.transform = translateX(${p}px);
            
            if (p <= -200) finish("Оюнчу 1 (♂️) ЖЕҢДИ!");
            if (p >= 200) finish("Оюнчу 2 (♀️) ЖЕҢДИ!");
        }
    });
}

function ask() {
    let q = questions[Math.floor(Math.random() * questions.length)];
    document.getElementById('q-text').innerText = q.q;
    let box = document.getElementById('opt-box');
    box.innerHTML = '';
    
    q.a.forEach((txt, i) => {
        let b = document.createElement('button');
        b.className = 'btn';
        b.innerText = txt;
        b.onclick = () => {
            if (i === q.ok) {
                // Туура жооп болсо арканды жылдырат
                gameRef.child('ropePos').transaction((currentPos) => {
                    return (currentPos || 0) + (myRole === 1 ? -40 : 40);
                });
                ask();
            } else {
                b.style.background = "#ff7675";
                setTimeout(() => b.style.background = "#f8f9fa", 300);
            }
        };
        box.appendChild(b);
    });
}

function finish(msg) {
    alert(msg);
    gameRef.set({ ropePos: 0 });
    location.reload();
}