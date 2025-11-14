# BrainWave Quiz App

A lightweight, responsive, single-page quiz application built with plain HTML, CSS and JavaScript. Designed for quick knowledge checks with a timer per question, performance charts and a review screen.


## Features

- Multiple categories (Technology, Science, History)
- Per-question timer (15s default)
- Tracks time spent per question and calculates average, fastest and slowest times
- Visual result dashboard with charts (Chart.js)
- Question review with clear correct/wrong indicators
- Mobile-first responsive layout


## Project structure

```
quiz_app/
├─ Images/                # screenshots used in this README
├─ index.html
├─ style.css
├─ script.js
├─ questions.js
├─ README.md
└─ selenium/              # optional automated tests folder
```


## Screenshots

Landing page

![Landing Page](Images/Landing_Page.png)

Question screens

![Question 1](Images/Questions1.png)

![Question 2](Images/Questions2.png)

Result page examples

![Result page 1](Images/Resultpage1.png)

![Result page 2](Images/Resultpage2.png)


## How to run locally

There is no backend. You can open `index.html` directly in a browser, but for best results serve the folder using a simple static server.

Using Python 3 built-in HTTP server (recommended):

```bash
# from the project root
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

Or open `index.html` directly (double-click or `open index.html` on macOS):

```bash
open index.html
```


## How to upload this repository to GitHub

Option A — Quick manual push (you must have Git installed and a remote repo URL):

```bash
# from project root
git init
git add .
git commit -m "Initial commit: BrainWave Quiz App"
# create remote on GitHub first, then:
git remote add origin <YOUR_GIT_REMOTE_URL>
git branch -M main
git push -u origin main
```

Option B — Using GitHub CLI (recommended if installed and authenticated):

```bash
# requires `gh` and that you're logged in: `gh auth login`
gh repo create my-username/brainwave-quiz --public --source=. --remote=origin --push
```

I also added a helper script `push_to_github.sh` (see below) you can run locally to add a remote and push.


## push_to_github.sh helper

Make it executable and run with the remote repository URL as the only argument. Example:

```bash
chmod +x push_to_github.sh
./push_to_github.sh git@github.com:my-username/brainwave-quiz.git
```

The script will:
- initialize a git repo if none exists
- add files and make an initial commit (if needed)
- add the provided remote and push to `main`


## Accessibility & Responsiveness notes

- Layout adapts to viewport width: options switch between stacked and grid layouts, and the result charts become two-column on larger screens.
- Consider adding more ARIA attributes (I can add these in a follow-up): roles for answer buttons, aria-live for the timer, and focus outline improvements.


## Testing

A simple Selenium test folder exists under `selenium/` with `test_quiz.py` and a `requirements.txt` for browser automation. Run tests after setting up the environment and a webdriver.


## Troubleshooting

- If charts don't render, ensure `Chart.js` is reachable — it's loaded from CDN in `index.html`.
- If images don't show in the README on GitHub, ensure you committed the `Images/` folder (Git is case-sensitive on some systems).


## License

MIT


## Credits

Created and styled with standard web technologies. If you want, I can add a GitHub Actions workflow to deploy this app to GitHub Pages automatically.
