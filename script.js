let secretWord = "";
let guessedLetters = [];
let lives = 6;
let currentClue = "";

function playRPS(playerChoice) {
	const choices = ["Rock", "Paper", "Scissors"];
	const computerChoice = choices[Math.floor(Math.random() * choices.length)];

	let result = "";

	if (playerChoice === computerChoice) {
		result = "It is a tie! 😄";
	} else if (
		(playerChoice === "Rock" && computerChoice === "Scissors") ||
		(playerChoice === "Paper" && computerChoice === "Rock") ||
		(playerChoice === "Scissors" && computerChoice === "Paper")
	) {
		result = "You win! 🎉";
	} else {
		result = "Computer wins! Try again 😊";
	}

	document.getElementById("rpsResult").innerHTML =
		"You chose: " + playerChoice + "<br>" +
		"Computer chose: " + computerChoice + "<br>" +
		result;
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
		document.getElementById("messageDisplay").innerText = "You guessed it! Great job! 🎉";
		disableKeyboard();
		document.getElementById("hintButton").disabled = true;
	}
}

function updateLivesDisplay() {
	const hearts = lives > 0 ? "❤️".repeat(lives) : "0";
	document.getElementById("livesDisplay").innerText = "Lives: " + hearts;

	if (lives <= 0) {
		document.getElementById("messageDisplay").innerText = "Game over! The word was " + secretWord + " 😊";
		disableKeyboard();
		document.getElementById("hintButton").disabled = true;
	}
}

function guessLetter(letter, button) {
	guessedLetters.push(letter);
	button.disabled = true;
	button.style.background = "#aaa";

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

document.addEventListener("DOMContentLoaded", () => {
	document.getElementById("rpsRock").addEventListener("click", () => playRPS("Rock"));
	document.getElementById("rpsPaper").addEventListener("click", () => playRPS("Paper"));
	document.getElementById("rpsScissors").addEventListener("click", () => playRPS("Scissors"));
	document.getElementById("newWordButton").addEventListener("click", () => {
		void resetWordGame();
	});
	document.getElementById("difficultySelect").addEventListener("change", () => {
		void resetWordGame();
	});
	document.getElementById("hintButton").addEventListener("click", revealHintLetter);

	void resetWordGame();
});
