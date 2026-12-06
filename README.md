# Flashcard Quiz App

A simple and clean flashcard quiz web app built with **HTML, CSS, and Vanilla JavaScript** for studying.

## Features

- **Question & Answer Flip Card**: Question on the front, answer on the back, toggled with the **Show Answer** / **Show Question** button (or by clicking the card).
- **Card Navigation**: Move through your deck using the **Previous** and **Next** buttons, with a live card counter and progress bar.
- **Customize Flashcards**: **Add**, **Edit**, and **Delete** flashcards at any time.
- **Auto-Save**: Changes are saved automatically in your browser's `localStorage` (with starter sample flashcards loaded on first launch).
- **Keyboard Shortcuts**:
  - `Space` — Flip the current card
  - `←` — Previous card
  - `→` — Next card
  - `Esc` — Close open dialogs

## Project Structure

```text
Flashcard-Quiz-App/
├── index.html   # Page markup and Add/Edit/Delete modals
├── styles.css   # Styling, responsive layout, and 3D flip animation
├── app.js       # Flashcard quiz state, CRUD actions, and localStorage
└── README.md    # Setup and usage instructions
```

## How to Open and Run

No dependencies or build tools are required.

### Option 1: Open Directly in Browser
1. Open the `Flashcard-Quiz-App` folder.
2. Double-click `index.html` (or right-click → **Open with** → your web browser).

### Option 2: Open in VS Code (Recommended for Editing)
1. Open **VS Code** → **File → Open Folder...** → select `Flashcard-Quiz-App` (or run `code .` inside the folder).
2. To preview:
   - If you use the **Live Server** extension, right-click `index.html` and select **Open with Live Server**.
   - Or run a quick local server from the VS Code terminal (`Ctrl + ` `):
     ```powershell
     python -m http.server 8000
     ```
     Then open `http://localhost:8000` in your browser.
