// ========================================
//  ТИ ВІДКРИВ ЦЕЙ ФАЙЛ
//  ВІН ТОЖЕ ВІДКРИВ ТЕБЕ
// ========================================


// масив поля (9 клітинок)
// 3x3 як класика… але тут без класики
let board = ["","","","","","","","",""];

// поточний гравець
// X — це ти (ну типу)
// O — це воно
let currentPlayer = "X";

// чи гра ще триває
// якщо false → все… фінал
let gameActive = true;

// складність
// easy = дурний
// medium = підозрілий
// hard = він читає тебе
let difficulty = "easy";


// випадкові повідомлення
// (шепіт з темряви)
const whispers = [
    "He sees your moves",     // він бачить
    "you cannot win",         // ти не виграєш
    "the board remembers",    // поле пам’ятає
    "repent",                 // покайся
    "it plays back"           // воно грає у відповідь
];


// всі можливі перемоги
// класика… але тепер з наслідками
const wins = [
    [0,1,2], // верхній ряд
    [3,4,5], // середній
    [6,7,8], // нижній

    [0,3,6], // ліва колонка
    [1,4,7], // центр
    [2,5,8], // права

    [0,4,8], // діагональ 1
    [2,4,6]  // діагональ 2
];


// беремо div поля
const boardDiv = document.getElementById("board");


// ========================================
//  СТВОРЕННЯ ПОЛЯ
// ========================================
function createBoard() {

    // очищаємо все
    // як пам’ять після травми
    boardDiv.innerHTML = "";

    // створюємо 9 клітинок
    for (let i = 0; i < 9; i++) {

        // новий div
        const cell = document.createElement("div");

        // додаємо клас
        cell.classList.add("cell");

        // при кліку → ти робиш вибір
        cell.onclick = () => makeMove(i);

        // додаємо на поле
        boardDiv.appendChild(cell);
    }
}


// ========================================
//  ХІД ГРАВЦЯ
// ========================================
function makeMove(i) {

    // якщо клітинка зайнята або гра закінчена → нічого
    if (board[i] !== "" || !gameActive) return;

    // записуємо X
    // ти залишаєш слід
    board[i] = "X";

    // оновлюємо UI
    updateBoard();

    // перевірка перемоги
    if (checkWin("X")) return endGame("You win... for now");

    // тепер його черга
    aiMove();
}


// ========================================
//  AI ХІД
// ========================================
function aiMove() {

    // якщо гра вже мертва → не рухаємось
    if (!gameActive) return;

    let move; // вибір клітинки

    // залежно від складності
    if (difficulty === "easy") {

        // випадковий хід (хаос)
        move = randomMove();

    } else if (difficulty === "medium") {

        // іноді тупий, іноді геній
        move = Math.random() < 0.5 ? bestMove() : randomMove();

    } else {

        // тут ти програв ще до початку
        move = bestMove();
    }

    // ставимо O
    board[move] = "O";

    // оновлюємо поле
    updateBoard();

    // перевірка перемоги
    if (checkWin("O")) return endGame("It wins.");

    // нічия
    if (!board.includes("")) {
        endGame("Draw.");
    }
}


// ========================================
//  ВИПАДКОВИЙ ХІД
// ========================================
function randomMove() {

    // всі пусті клітинки
    const empty = board
        .map((v,i)=>v===""?i:null)
        .filter(v=>v!==null);

    // вибір випадкової
    return empty[Math.floor(Math.random()*empty.length)];
}


// ========================================
//  НАЙКРАЩИЙ ХІД (MINIMAX)
// ========================================
function bestMove() {

    // найкращий результат
    let bestScore = -Infinity;

    // майбутній хід
    let move;

    // перебір всіх клітинок
    for (let i=0;i<9;i++) {

        // якщо пусто
        if (board[i]==="") {

            // пробуємо хід
            board[i]="O";

            // оцінюємо
            let score = minimax(board,0,false);

            // повертаємо назад (ніби нічого не було)
            board[i]="";

            // якщо краще → беремо
            if (score>bestScore) {
                bestScore=score;
                move=i;
            }
        }
    }

    return move;
}


// ========================================
//  MINIMAX — МОЗОК ДЕМОНА
// ========================================
function minimax(board,depth,isMax) {

    // якщо O виграв
    if (checkWin("O")) return 10-depth;

    // якщо X виграв
    if (checkWin("X")) return depth-10;

    // якщо нічия
    if (!board.includes("")) return 0;

    // максимізатор (AI)
    if (isMax) {

        let best=-Infinity;

        for (let i=0;i<9;i++) {
            if (board[i]==="") {

                board[i]="O";

                best=Math.max(best,minimax(board,depth+1,false));

                board[i]="";
            }
        }

        return best;

    } else {

        // мінімізатор (ти)
        let best=Infinity;

        for (let i=0;i<9;i++) {
            if (board[i]==="") {

                board[i]="X";

                best=Math.min(best,minimax(board,depth+1,true));

                board[i]="";
            }
        }

        return best;
    }
}


// ========================================
//  ОНОВЛЕННЯ UI
// ========================================
function updateBoard() {

    const cells = document.querySelectorAll(".cell");

    cells.forEach((cell,i)=>{

        // очищаємо класи
        cell.classList.remove("X","O");

        // додаємо нові
        if (board[i]==="X") cell.classList.add("X");
        if (board[i]==="O") cell.classList.add("O");
    });

    // іноді він говорить
    if (Math.random()<0.2) whisper();
}


// ========================================
//  ПЕРЕВІРКА ПЕРЕМОГИ
// ========================================
function checkWin(p) {

    // перевіряємо всі комбінації
    return wins.some(c=>c.every(i=>board[i]===p));
}


// ========================================
//  КІНЕЦЬ ГРИ
// ========================================
function endGame(text) {

    // стоп гра
    gameActive=false;

    // показуємо текст
    document.getElementById("status").innerText=text;

    // шепіт
    whisper();
}


// ========================================
//  RESET
// ========================================
function resetGame() {

    // очищення
    board=["","","","","","","","",""];

    gameActive=true;

    document.getElementById("status").innerText="Again...";

    // створюємо поле заново
    createBoard();
}


// ========================================
//  СКЛАДНІСТЬ
// ========================================
function setDifficulty(d) {

    // міняємо рівень
    difficulty=d;

    // повідомлення
    document.getElementById("status").innerText="Difficulty: "+d;
}


// ========================================
//  ШЕПІТ
// ========================================
function whisper() {

    // випадковий текст
    const t = whispers[Math.floor(Math.random()*whispers.length)];

    // вставка
    document.getElementById("whisper").innerText = t;
}


// ========================================
//  ЗАБОРОНЕНА КНОПКА
// ========================================
function doNotPress() {

    // ти реально це зробив?
    alert("You were warned...");

    // мем але з прокляттям
    console.log("never gonna give you up...");
    console.log("never gonna let you down...");
    console.log("this button blinks until the second coming...");

    // портал
    window.location.href="https://www.youtube.com/watch?v=dQw4w9WgXcQ";
}


// ========================================
//  ЗАПУСК
// ========================================

// все починається тут
createBoard();