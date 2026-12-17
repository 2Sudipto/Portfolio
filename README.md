# Sudipto Halder: Portfolio

A plain HTML, CSS and JavaScript site. There is no build step and nothing to install.

```
index.html                 the main page (all text lives here)
lab.html                   lab write-up page; renders a lab's Markdown from GitHub
assets/css/site.css        all styling (colors and font at the top under :root)
assets/js/config.js        email, GitHub repo and contact-form settings
assets/js/site.js          plug drawing, GitHub lab sync, contact form
assets/js/lab.js           Markdown renderer for lab.html
assets/img/                favicon
assets/resume/             the downloadable resume PDF
portfolio-content.md       source notes for every fact on the site
preview/                   earlier design rounds, kept for reference (not linked from the site)
```

## Preview it locally

```powershell
python -m http.server 5317
```

Then open http://localhost:5317.

## Common updates

**Add a new networking lab.** Push a new Markdown file to `2Sudipto/networking-labs` named like `Day 04 - Your Title.md`. It shows up in the Labs section automatically, with its first image, its overview paragraph and a "Read the write-up" link. To give it hand-written text instead, copy one of the `<article data-lab-file="...">` blocks inside `#lab-grid` in `index.html` and set `data-lab-file` to the exact file name.

**Make the contact form deliver messages.** Right now the form opens Gmail in a new tab with the message filled in. To receive messages directly:
1. Create a free form at https://formspree.io.
2. Paste its endpoint into `assets/js/config.js`, for example `formEndpoint: "https://formspree.io/f/abcdwxyz"`.

**Replace the resume.** Overwrite `assets/resume/Sudipto_Halder_Resume.pdf` and keep the same file name.

**Mark a certification as earned.** In `index.html`, remove it from the "Studying now" line and copy one of the `<div class="cert">` rows with its Credly badge image and Verify link.

**Change text.** Every word on the page is in `index.html`; search for the sentence and edit it.

**Change colors or fonts.** Edit the variables at the top of `assets/css/site.css`.

## Put it online for free with GitHub Pages

1. Create a repo named `2Sudipto.github.io` and upload everything in this folder. You can leave out `preview/`, `.claude/`, `assets/css/styles.css` and `assets/js/main.js` (those two are only used by the old previews).
2. In the repo, go to Settings → Pages and set Source to "Deploy from a branch", branch `main`, folder `/root`.
3. The site goes live at https://2sudipto.github.io within a minute or two.

## Privacy

Your phone number and home address are intentionally left off the site and the web resume. Your email is public by your choice.
