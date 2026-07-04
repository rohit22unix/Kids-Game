let secretWord = "";
let guessedLetters = [];
let lives = 6;
let currentClue = "";

function playClickTone(baseFrequency, durationMs) {
	const AudioContextClass = window.AudioContext || window.webkitAudioContext;
	if (!AudioContextClass) {
		return;
	}

	const context = new AudioContextClass();
	const oscillator = context.createOscillator();
	const gainNode = context.createGain();

	oscillator.type = "sine";
	oscillator.frequency.value = baseFrequency;
	gainNode.gain.setValueAtTime(0.0001, context.currentTime);
	gainNode.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
	gainNode.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + durationMs / 1000);

	oscillator.connect(gainNode);
	gainNode.connect(context.destination);

	oscillator.start();
	oscillator.stop(context.currentTime + durationMs / 1000 + 0.03);
}

function playLetterTone(letter) {
	const offset = letter.charCodeAt(0) - 65;
	const frequency = 280 + offset * 12;
	playClickTone(frequency, 130);
}

async function loadPuzzle(difficulty) {
	const response = await fetch(`/api/puzzle?difficulty=${encodeURIComponent(difficulty)}`);

	if (!response.ok) {
		throw new Error("Could not load puzzle");
	}

	return response.json();
}

async function resetWordGame() {
	const difficulty = document.getElementById("difficultySelect").value;

	try {
		const selectedPuzzle = await loadPuzzle(difficulty);
		secretWord = selectedPuzzle.word;
		currentClue = selectedPuzzle.clue;
	} catch (error) {
		document.getElementById("messageDisplay").innerText = "Could not load a new word. Please try again.";
		return;
	}

	guessedLetters = [];
	lives = 6;

	document.getElementById("clueDisplay").innerText = "Clue: " + currentClue;
	document.getElementById("messageDisplay").innerText = "";
	document.getElementById("hintButton").disabled = false;
	createKeyboard();
	updateWordDisplay();
	updateLivesDisplay();
}

function updateWordDisplay() {
	let display = "";

	for (const letter of secretWord) {
		if (guessedLetters.includes(letter)) {
			display += letter + " ";
		} else {
			display += "_ ";
		}
	}

	document.getElementById("wordDisplay").innerText = display;

	if (!display.includes("_")) {
		document.getElementById("messageDisplay").innerText = "You guessed it! Great job!";
		disableKeyboard();
		document.getElementById("hintButton").disabled = true;
		playClickTone(988, 180);
	}
}

function updateLivesDisplay() {
	const hearts = lives > 0 ? "*".repeat(lives) : "0";
	document.getElementById("livesDisplay").innerText = "Lives: " + hearts;

	if (lives <= 0) {
		document.getElementById("messageDisplay").innerText = "Game over! The word was " + secretWord;
		disableKeyboard();
		document.getElementById("hintButton").disabled = true;
		playClickTone(180, 240);
	}
}

function guessLetter(letter, button) {
	if (button.disabled) {
		return;
	}

	guessedLetters.push(letter);
	button.disabled = true;
	button.style.background = "#aaa";
	playLetterTone(letter);

	if (!secretWord.includes(letter)) {
		lives--;
	}

	updateWordDisplay();
	updateLivesDisplay();
}

function createKeyboard() {
	const keyboard = document.getElementById("keyboard");
	keyboard.innerHTML = "";

	const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

	for (const letter of letters) {
		const button = document.createElement("button");
		button.innerText = letter;
		button.addEventListener("click", () => {
			guessLetter(letter, button);
		});
		keyboard.appendChild(button);
	}
}

function revealHintLetter() {
	if (!secretWord || lives <= 0) {
		return;
	}

	const hiddenLetters = [...new Set(secretWord.split("").filter((letter) => !guessedLetters.includes(letter)))];

	if (hiddenLetters.length === 0) {
		return;
	}

	const revealedLetter = hiddenLetters[Math.floor(Math.random() * hiddenLetters.length)];
	const letterButton = [...document.querySelectorAll(".keyboard button")].find(
		(button) => button.innerText === revealedLetter
	);

	playClickTone(640, 160);
	lives--;

	if (letterButton) {
		guessLetter(revealedLetter, letterButton);
	} else {
		guessedLetters.push(revealedLetter);
		updateWordDisplay();
		updateLivesDisplay();
	}
}

function disableKeyboard() {
	const buttons = document.querySelectorAll(".keyboard button");
	buttons.forEach((button) => {
		button.disabled = true;
	});
}

function handlePhysicalKeyboardInput(event) {
	const targetTag = event.target && event.target.tagName ? event.target.tagName.toUpperCase() : "";
	if (targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT") {
		return;
	}

	const key = event.key.toUpperCase();
	if (!/^[A-Z]$/.test(key)) {
		return;
	}

	const button = [...document.querySelectorAll(".keyboard button")].find(
		(candidate) => candidate.innerText === key
	);

	if (!button || button.disabled) {
		return;
	}

	event.preventDefault();
	button.click();
}

document.addEventListener("DOMContentLoaded", () => {
	document.getElementById("newWordButton").addEventListener("click", () => {
		void resetWordGame();
	});
	document.getElementById("difficultySelect").addEventListener("change", () => {
		void resetWordGame();
	});
	document.getElementById("hintButton").addEventListener("click", revealHintLetter);
	document.addEventListener("keydown", handlePhysicalKeyboardInput);

	void resetWordGame();
});
