const WORDS = [
  "apple",
  "beach",
  "crown",
  "drake",
  "flame",
  "grape",
  "honey",
  "ivory",
  "jelly",
  "knock",
  "lunar",
  "mango",
  "ocean",
  "pearl",
  "quilt",
  "rhyme",
  "shard",
  "tiger",
  "ultra",
  "vivid",
  "whisk",
  "xenon",
  "yacht",
  "zebra"
];

const boardEl = document.getElementById("board");
const messageEl = document.getElementById("message");
const keyboardEl = document.getElementById("keyboard");
const resetBtn = document.getElementById("resetBtn");

const ROWS = 6;
const COLS = 5;
const keyboardRows = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["enter", "z", "x", "c", "v", "b", "n", "m", "backspace"]
];

let board = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
let tileStates = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
let keyboardState = {};
let currentRow = 0;
let currentCol = 0;
let solution = "";
let gameOver = false;

function startNewGame() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
  tileStates = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
  keyboardState = {};
  currentRow = 0;
  currentCol = 0;
  solution = WORDS[Math.floor(Math.random() * WORDS.length)].toLowerCase();
  gameOver = false;
  messageEl.textContent = "Enter a word to start.";
  renderBoard();
  renderKeyboard();
}

function renderBoard() {
  boardEl.innerHTML = "";
  board.forEach((row, rowIndex) => {
    row.forEach((letter, colIndex) => {
      const tile = document.createElement("div");
      tile.className = "tile";
      if (letter) tile.classList.add("filled");
      if (tileStates[rowIndex][colIndex]) {
        tile.classList.add(tileStates[rowIndex][colIndex]);
      }
      tile.textContent = letter;
      boardEl.appendChild(tile);
    });
  });
}

function renderKeyboard() {
  keyboardEl.innerHTML = "";
  keyboardRows.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";

    row.forEach((key) => {
      const button = document.createElement("button");
      button.className = "key";
      const label = key === "backspace" ? "⌫" : key === "enter" ? "Enter" : key.toUpperCase();
      button.textContent = label;
      if (key.length > 1) button.classList.add("wide");
      if (keyboardState[key]) button.classList.add(keyboardState[key]);
      button.addEventListener("click", () => handleKeyPress(key));
      rowEl.appendChild(button);
    });

    keyboardEl.appendChild(rowEl);
  });
}

function handleKeyPress(key) {
  if (gameOver) return;

  if (key === "enter") {
    submitGuess();
    return;
  }

  if (key === "backspace") {
    removeLetter();
    return;
  }

  addLetter(key);
}

function addLetter(letter) {
  if (currentCol >= COLS) return;
  board[currentRow][currentCol] = letter.toLowerCase();
  currentCol += 1;
  renderBoard();
}

function removeLetter() {
  if (currentCol === 0) return;
  currentCol -= 1;
  board[currentRow][currentCol] = "";
  renderBoard();
}

function submitGuess() {
  if (currentCol < COLS) {
    messageEl.textContent = "Not enough letters.";
    return;
  }

  const guess = board[currentRow].join("");
  if (!WORDS.includes(guess)) {
    messageEl.textContent = "That word is not in the list.";
    return;
  }

  const result = evaluateGuess(guess);
  tileStates[currentRow] = result;
  result.forEach((state, index) => {
    const letter = guess[index];
    const existing = keyboardState[letter];
    if (!existing || state === "correct" || (state === "present" && existing === "absent")) {
      keyboardState[letter] = state;
    }
  });

  renderBoard();
  renderKeyboard();

  if (guess === solution) {
    gameOver = true;
    messageEl.textContent = `Correct! The word was ${solution.toUpperCase()}.`;
    return;
  }

  if (currentRow === ROWS - 1) {
    gameOver = true;
    messageEl.textContent = `Game over. The word was ${solution.toUpperCase()}.`;
    return;
  }

  currentRow += 1;
  currentCol = 0;
  messageEl.textContent = "Keep going!";
}

function evaluateGuess(guess) {
  const result = Array(COLS).fill("absent");
  const solutionLetters = solution.split("");
  const guessLetters = guess.split("");
  const letterCount = {};

  solutionLetters.forEach((char) => {
    letterCount[char] = (letterCount[char] || 0) + 1;
  });

  for (let i = 0; i < COLS; i += 1) {
    if (guessLetters[i] === solutionLetters[i]) {
      result[i] = "correct";
      letterCount[guessLetters[i]] -= 1;
    }
  }

  for (let i = 0; i < COLS; i += 1) {
    if (result[i] === "correct") continue;
    const letter = guessLetters[i];
    if (letterCount[letter] > 0) {
      result[i] = "present";
      letterCount[letter] -= 1;
    }
  }

  return result;
}

function handlePhysicalKey(event) {
  const key = event.key;
  if (/^[a-zA-Z]$/.test(key)) {
    event.preventDefault();
    handleKeyPress(key);
  } else if (key === "Backspace") {
    event.preventDefault();
    handleKeyPress("backspace");
  } else if (key === "Enter") {
    event.preventDefault();
    handleKeyPress("enter");
  }
}

resetBtn.addEventListener("click", startNewGame);
document.addEventListener("keydown", handlePhysicalKey);

startNewGame();
