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
- `script.js`: scroll fade-ins, settling on one project at a time, the side menu in Projects, and the contact form checks and sending (Formspree)
- `assets/`: profile photo, link preview picture (`social-preview.jpg`, 1200x630), app icons, project pictures (`assets/projects/`), tool icons (`assets/icons/`) and fonts (`assets/fonts/`, Syne and Outfit, SIL Open Font License)
- `tools/social-preview.html`: the page the link preview picture is made from

## Updating the link preview

The picture people see when the site is shared takes its colours and fonts from `styles.css`. After changing either, or the wording in `tools/social-preview.html`, save it again from the project folder:

```
npx playwright screenshot --viewport-size=1200,630 --wait-for-timeout=500 "file://$PWD/tools/social-preview.html" assets/social-preview.jpg
```

LinkedIn keeps old previews for about a week. Paste the site address into its [Post Inspector](https://www.linkedin.com/post-inspector/) to refresh it straight away.

## Adding a project

Copy one `<div class="slide">` block (it holds one `<article class="project">`) in `index.html` and fill in the problem, what you did and the result. Each slide is one stop when scrolling. Give the slide its own `id` and add a matching circle to the side menu (`<nav class="side-menu">`, same order as the slides). Add `flip` to the article's class to put the picture on the right. Save the picture in `assets/projects/` as WebP, 1200px and 800px wide, with a transparent background and little empty space around it, because it sits straight on the white card.
