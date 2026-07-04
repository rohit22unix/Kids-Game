function playClickTone(baseFrequency, durationMs) {
	const AudioContextClass = window.AudioContext || window.webkitAudioContext;
	if (!AudioContextClass) {
		return;
	}

	const context = new AudioContextClass();
	const oscillator = context.createOscillator();
	const gainNode = context.createGain();

	oscillator.type = "triangle";
	oscillator.frequency.value = baseFrequency;
	gainNode.gain.setValueAtTime(0.0001, context.currentTime);
	gainNode.gain.exponentialRampToValueAtTime(0.25, context.currentTime + 0.02);
	gainNode.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + durationMs / 1000);

	oscillator.connect(gainNode);
	gainNode.connect(context.destination);

	oscillator.start();
	oscillator.stop(context.currentTime + durationMs / 1000 + 0.03);
}

function playResultTone(resultType) {
	if (resultType === "win") {
		playClickTone(740, 180);
		setTimeout(() => playClickTone(988, 220), 90);
		return;
	}

	if (resultType === "lose") {
		playClickTone(220, 220);
		setTimeout(() => playClickTone(175, 240), 100);
		return;
	}

	playClickTone(440, 150);
}

function playRPS(playerChoice) {
	const choices = ["Rock", "Paper", "Scissors"];
	const computerChoice = choices[Math.floor(Math.random() * choices.length)];

	let result = "";
	let resultType = "tie";

	if (playerChoice === computerChoice) {
		result = "It is a tie!";
		resultType = "tie";
	} else if (
		(playerChoice === "Rock" && computerChoice === "Scissors") ||
		(playerChoice === "Paper" && computerChoice === "Rock") ||
		(playerChoice === "Scissors" && computerChoice === "Paper")
	) {
		result = "You win!";
		resultType = "win";
	} else {
		result = "Computer wins! Try again.";
		resultType = "lose";
	}

	document.getElementById("rpsResult").innerHTML =
		"You chose: " + playerChoice + "<br>" +
		"Computer chose: " + computerChoice + "<br>" +
		result;

	playResultTone(resultType);
}

document.addEventListener("DOMContentLoaded", () => {
	document.getElementById("rpsRock").addEventListener("click", () => {
		playClickTone(392, 120);
		playRPS("Rock");
	});
	document.getElementById("rpsPaper").addEventListener("click", () => {
		playClickTone(440, 120);
		playRPS("Paper");
	});
	document.getElementById("rpsScissors").addEventListener("click", () => {
		playClickTone(494, 120);
		playRPS("Scissors");
	});
});
