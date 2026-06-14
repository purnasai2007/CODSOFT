# ❌⭕ Tic-Tac-Toe AI (Unbeatable)

A beautiful, interactive Tic-Tac-Toe web application featuring an intelligent AI opponent built using the Minimax search algorithm with Alpha-Beta pruning.

---

## 🤖 AI Logic & Difficulty Levels

The game features an adjustable AI bot with three difficulty settings:

- **🟢 Easy Mode:** The AI makes random moves 75% of the time, and plays optimally 25% of the time.
- **🟡 Medium Mode:** The AI makes random moves 25% of the time, and plays optimally 75% of the time.
- **🔴 Hard / Unbeatable Mode:** The AI plays with 100% optimal moves. It leverages the full Minimax tree traversal to evaluate all possible moves and select the best path, making it impossible to defeat.

### 📐 How Minimax works here:
- **Maximizer (AI):** Aims to get the highest possible score (+10 minus depth).
- **Minimizer (Human):** Aims to get the lowest possible score (depth minus 10).
- **Alpha-Beta Pruning:** Cuts off evaluation branches that are guaranteed to yield worse outcomes than already explored moves, improving execution speed and efficiency.

---

## 🎨 Design & Features

- **Dynamic Ambient Theme:** Vibrant gradient styles, dark mode interface, and clean modern layout.
- **Micro-Animations:** Interactive grid buttons with hover effects, active turn indicators, and match highlight lines.
- **Fluid Gameplay:** Smooth move transitions, automatic board reset, and clear game-status announcements.

---

## 🛠️ Tech Stack

- **HTML5:** Semantic game board layout.
- **CSS3:** Flexbox and Grid layouts, dark-mode gradients, keyframe animations.
- **Vanilla JavaScript:** Game loop state management, score tracking, win/draw condition evaluations, and Minimax recursion logic.

---

## 🚀 How to Run

No installations or local servers are required to play:

1. Clone or download the repository.
2. Navigate to the `TIC-TAC-TOE AI` directory:
   ```bash
   cd "TIC-TAC-TOE AI"
   ```
3. Open `index.html` in any web browser:
   ```bash
   # Or run via terminal on Windows
   start index.html
   ```

---

## 📂 Project Structure

```text
TIC-TAC-TOE AI/
├── index.html   # Entire application (HTML markup, styles, and Minimax AI engine script)
└── README.md    # Project-level documentation (this file)
```
