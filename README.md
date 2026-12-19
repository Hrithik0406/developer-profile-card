# Developer profile and portfolio

Two responsive static pages for Hrithik Sarkar. GitHub Pages serves the files directly without a build step.

- `index.html` contains the portfolio, interactive stack diagram, selected projects, experience and CV download.
- `assignment.html` is a self-contained profile card with three core skills, a theme switch and email copying.
- `styles.css` and `portfolio.js` provide the portfolio presentation and interactions.
- `assets/` contains the project screenshots and CV.

## Run locally

From this directory, run `python -m http.server 8000`. Open http://localhost:8000/ for the portfolio or http://localhost:8000/assignment.html for the card.

## Checks

Run `python check_site.py` to check local references, IDs, accessibility labels, image descriptions and JavaScript syntax. The JavaScript syntax check runs when Node.js is installed.

For a browser check, switch themes, select each stack layer, copy the email, expand project details and download the CV. Resize the page to a narrow viewport and use the keyboard to navigate the controls.

## Publish

Commit changes to the repository's `main` branch. GitHub Pages publishes from the branch root. Check the Pages deployment in the Actions tab after each update.
