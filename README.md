# Frederico Orion: portfolio

[![Site checks](https://github.com/fredericoorion/fredericoorion.github.io/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/fredericoorion/fredericoorion.github.io/actions/workflows/checks.yml)

Personal portfolio site. Plain HTML, CSS and a little JavaScript, served by GitHub Pages with no build step.

**Live site:** [fredericoorion.github.io](https://fredericoorion.github.io)

## Links

- Portfolio: [fredericoorion.github.io](https://fredericoorion.github.io)
- LinkedIn: [linkedin.com/in/fredericoorion](https://www.linkedin.com/in/fredericoorion/)
- GitHub: [github.com/fredericoorion](https://github.com/fredericoorion)

### Projects

- [SA Road Safety Analysis](https://sa-road-data.vercel.app/): public dashboard of SA Government crash data, 2020 to 2024
- [Student Email Engagement Analysis](https://drive.google.com/file/d/1uHXTQBNQZl7uFmBQIGbvP7iYDbg4I2Xp/view?usp=sharing): Power BI project slides from my Kaplan Business School internship
- [Login and register app](https://login-screen-ruddy.vercel.app/): React app with form validation
- [Friday Split](https://fredericoorion.github.io/friday-split/): weekly payday budgeting web app (works offline)
- Café management REST API: code available on request

## Files

- `index.html`: all page content, including the project write-ups
- `styles.css`: layout, colours and the scroll fade-ins, with one project per screen
- `script.js`: scroll fade-ins, settling on one project at a time, and the contact form checks and sending (Formspree)
- `assets/`: profile photo, social preview image (`og-image.png`, 1200x630), app icons, project pictures (`assets/projects/`), tool icons (`assets/icons/`) and fonts (`assets/fonts/`, Syne and Outfit, SIL Open Font License)
- `tests/`: automatic checks, see below

## Automatic checks

GitHub Actions checks every pull request and every change to `main`, plus once a week in case a linked site goes down.

- **Links:** menu links, pictures and files all exist, and links to other sites open
- **Layout:** nothing is cut off or too wide on six screen sizes, from a 320px phone to a large monitor, and the contact form works (sending is faked)
- **Speed:** Lighthouse on a simulated phone, with a performance score of at least 90
- **Accessibility:** axe finds no WCAG 2.2 A or AA problems, such as weak contrast or missing labels

To run them on a computer with Node.js 22.19 or later:

```sh
cd tests
npm ci
npx playwright install chromium
npm test
npm run links
```

## Adding a project

Copy one `<div class="slide">` block (it holds one `<article class="project">`) in `index.html` and fill in the problem, what you did and the result. Each slide is one stop when scrolling. Add `flip` to the article's class to put the picture on the right. Save the picture in `assets/projects/` as WebP, 1400px and 800px wide, with a transparent background so it sits well on the page.
