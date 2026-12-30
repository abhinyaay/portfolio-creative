# Abhinay Kumar — Portfolio

Dark + amber portfolio with a liquid-glass cursor and an illustrated 3D
character of me whose head follows your cursor. Built with Vite + React,
three.js, GSAP ScrollTrigger and Lenis smooth scroll.

Live: _add your Vercel URL here once deployed_

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Content

Everything on the page — name, roles, projects, education, timeline, tech
stack, social links — lives in [src/data/content.js](src/data/content.js).
Edit that one file to update the site.

## The 3D character

`character` in `src/data/content.js` picks who is in the hero:

- `"me"` — modelled in code in [buildMe.js](src/three/buildMe.js), no model
  files. Colours are in `look` in `content.js`; hair, beard, clothes and the
  2D-drawn face are in `buildMe.js`. He waves on arrival and when clicked.
- `"robot"` — the original Spline robot, described below.

### The robot

The robot is a Spline scene served from Spline's CDN:

```
https://prod.spline.design/Ng3zv3sWjWqG3EvH/scene.splinecode
```

To swap it, publish a new scene in Spline (Export → Code → React) and change
`splineScene` in `src/data/content.js`.

[SplineCharacter.jsx](src/components/SplineCharacter.jsx) keeps the robot in frame:

- the scene's orbit controls are switched off, so a fast trackpad scroll, drag
  or touch can't pan the camera away
- the robot root and camera positions are re-applied every frame, so no baked
  animation walks him around

The scene's `Head` object is left free so the look-at-cursor still works.

## The cursor

A glass droplet with real liquid physics in [Cursor.jsx](src/components/Cursor.jsx):

- surface tension (damped spring, overshoots and wobbles back)
- volume preservation (`scaleY = 1/scaleX`)
- a trailing teardrop tip that sharpens with speed
- satellite beads shed off the tail at high speed
- wets to the hovered element's border radius
- a chromatic rim that splits warm/cool as it deforms
- a ripple on click

Falls back to the native cursor on touch and under `prefers-reduced-motion`.

## Deploy

Static Vite output — push to GitHub and import into Vercel. Vercel detects
Vite automatically; no config needed.

## Still outstanding

- `public/resume.pdf` — drop a PDF here and the Resume button starts working
