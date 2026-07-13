# Snake Pro

A modern and stylish Snake game built with pure HTML, CSS, and JavaScript.

## Preview

Snake Pro is a polished browser-based Snake game with a neon visual style, smooth gameplay loop, particle effects, score tracking, and a clean Persian-friendly UI.

## Features

- Smooth game loop using `requestAnimationFrame`
- Organic snake rendering with tapered body
- Glowing food and neon-style visuals
- Particle explosion effect when food is eaten
- Dynamic speed increase based on score
- Game over overlay with restart button
- High score saved with `localStorage`
- Responsive and clean UI
- Built with no frameworks or external game engines

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas API

## Project Structure
```bash
.
├── index.html
├── style.css
├── game.js
└── README.md
How To Run
Just open index.html in your browser.

If you want to run it with a local server, you can use:

bash
# Python
python -m http.server
Then open:

bash
http://localhost:8000
Controls
Arrow Up -> Move up
Arrow Down -> Move down
Arrow Left -> Move left
Arrow Right -> Move right
Gameplay
Eat food to grow the snake
Each food increases your score
Every few points, the game becomes faster
Avoid hitting the wall
Avoid hitting your own body
Try to beat your high score
Visual Highlights
Dark futuristic background
Glassmorphism-inspired card layout
Neon red snake glow
Bright glowing food
Overlay screen for start and restart
Soft particles for extra game feel
High Score System
The game stores the best score in the browser using localStorage.

That means:

your record stays saved after refresh
the score is local to the current browser/device
Customization
You can easily customize the game by editing these parts:

style.css

colors
layout
glow effects
typography
game.js

snake speed
grid size
particle count
food behavior
difficulty scaling
Future Ideas
Pause system
Touch controls for mobile
Sound effects
Multiple levels
Obstacles
Skin selection
Start menu
Difficulty selector
Screenshot
Add your project screenshot here:

md
![Snake Pro Screenshot](./screenshot.png)
If your screenshot has another name, replace the file path.

Author
Built by Ali Ghi

License
This project is open-source and free to use.
