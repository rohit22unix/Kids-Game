import json
import random
from pathlib import Path

from flask import Flask, jsonify, render_template, request

app = Flask(__name__, template_folder=".", static_folder=".", static_url_path="/static")
PUZZLES_FILE = Path(__file__).parent / "data" / "puzzles.json"


def load_puzzles():
    with PUZZLES_FILE.open("r", encoding="utf-8") as f:
        raw_puzzles = json.load(f)

    puzzles = []
    for puzzle in raw_puzzles:
        word = str(puzzle.get("word", "")).strip().upper()
        clue = str(puzzle.get("clue", "")).strip()
        difficulty = str(puzzle.get("difficulty", "easy")).strip().lower()

        if word and clue:
            puzzles.append({"word": word, "clue": clue, "difficulty": difficulty})

    return puzzles


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/rock-paper-scissors")
def rock_paper_scissors_page():
    return render_template("rock-paper-scissors.html")


@app.route("/guess-word")
def guess_word_page():
    return render_template("guess-word.html")


@app.route("/api/puzzle")
def random_puzzle():
    difficulty = request.args.get("difficulty", "all").strip().lower()
    puzzles = load_puzzles()

    if difficulty != "all":
        puzzles = [p for p in puzzles if p["difficulty"] == difficulty]

    if not puzzles:
        return jsonify({"error": "No puzzles available for this difficulty."}), 404

    return jsonify(random.choice(puzzles))


@app.route("/api/difficulties")
def list_difficulties():
    puzzles = load_puzzles()
    difficulties = sorted(set(p["difficulty"] for p in puzzles))
    return jsonify({"difficulties": difficulties})


if __name__ == "__main__":
    app.run(debug=True)
