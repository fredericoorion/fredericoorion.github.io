# Frederico Orion: portfolio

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

## Adding a project

Copy one `<div class="slide">` block (it holds one `<article class="project">`) in `index.html` and fill in the problem, what you did and the result. Each slide is one stop when scrolling. Add `flip` to the article's class to put the picture on the right. Save the picture in `assets/projects/` as WebP, 1400px and 800px wide, with a transparent background so it sits well on the page.
