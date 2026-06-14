# 🤖 NexusAI – Intelligent Rule-Based Chatbot

NexusAI is a modern, responsive, rule-based chatbot designed with an elegant dark theme. It features a conversational interface that matches patterns, answers questions, solves math problems, cracks jokes, and maintains context over the conversation session.

---

## 🎨 Features & Capabilities

- **💬 Natural Conversation Flow:** Engaging rule-based pattern matching and conversational responses.
- **🧠 Pattern Matching Engine:** Utilizes advanced regular expressions and keyword parsing to identify user intent.
- **🔢 Built-in Math Solver:** Parses and solves basic arithmetic expressions (e.g., `12 * 8 + 5`).
- **⏰ Real-time Information:** Returns current system date and time.
- **😄 Fun & Interactive:** Embedded library of science facts and jokes.
- **📱 Responsive UI:** Built with sleek CSS (glassmorphism, ambient glow effects, responsive sidebar, and typing indicators).

---

## 🛠️ Tech Stack

- **HTML5:** Semantic layout structure.
- **Vanilla CSS3:** Modern dark mode aesthetic featuring HSL color schemes, custom animations, ambient glow orbs, and glassmorphism.
- **Vanilla JavaScript (ES6+):** Light-weight, zero-dependency, modular client-side scripting.

---

## 🏗️ Architecture

The chatbot is built around a modular architecture contained in [chatbot.js](file:///C:/Users/Purna/OneDrive/Desktop/PROJECTS1/Ai%20chatbot/chatbot.js):

1. **Knowledge Base (`KB`):** A structured data repository storing pre-configured responses, jokes, facts, and conversation templates.
2. **Rule Engine:** Analyzes user input using regular expressions to map keywords to logical routes.
3. **Context Manager:** Monitors conversation state (e.g., greeting status, follow-up topics) to deliver contextual responses.
4. **Math Solver:** Safely sanitizes, parses, and evaluates simple mathematical formulas.
5. **UI Controller:** Manages DOM updates, scrolling animations, sidebar toggles, and simulates organic typing delays.

---

## 🚀 How to Run

Since NexusAI is fully client-side and serverless, you do not need to install any dependencies:

1. Clone or download the repository.
2. Navigate to the `Ai chatbot` directory:
   ```bash
   cd "Ai chatbot"
   ```
3. Open `index.html` directly in any modern web browser (Chrome, Firefox, Edge, Safari):
   ```bash
   # Or run via terminal on Windows
   start index.html
   ```

---

## 📂 Project Structure

```text
Ai chatbot/
├── index.html   # Main app interface structure & layout
├── style.css    # Modern ambient-glow and glassmorphic styles
└── chatbot.js   # Chatbot engine, rules, math solver, and UI handlers
```
