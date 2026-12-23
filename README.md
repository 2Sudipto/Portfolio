# Sudipto Halder: Portfolio

My portfolio site: https://2sudipto.github.io/Portfolio/

It's built around a 3D equipment rack. As you scroll, the camera moves through the rack and slides out the gear for each section. The site is plain HTML, CSS and JavaScript with [three.js](https://threejs.org), and there's no build step.

## Files

```
index.html              main page, including all of its text
lab.html                lab page, which loads a write-up from GitHub
assets/css/site.css     styles for both pages
assets/js/rack.js       the 3D rack and its scroll animation
assets/js/scene.js      shared 3D helpers
assets/js/lab.js        turns a lab's Markdown into a page
assets/js/config.js     which GitHub repo the labs come from
```

## Run it locally

```
python -m http.server 5317
```

Then open http://localhost:5317.

## Update it

- **Text:** edit `index.html`.
- **Page colors:** change the variables at the top of `assets/css/site.css`. The rack's colors are in `assets/js/rack.js`.
- **Labs:** add the Markdown file to [networking-labs](https://github.com/2Sudipto/networking-labs), then link to it from the labs section as `lab.html?file=File%20Name.md`.
- **Resume:** replace `assets/resume/Sudipto_Halder_Resume.pdf` and keep the same file name.

If 3D graphics aren't available, the page still shows all of its text.
