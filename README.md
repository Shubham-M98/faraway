# Faraway

Short animated stories about geography, history and cultures. Swipe up for the next one.

`docs/` is the finished web app, served by GitHub Pages. It is built from `web/`:

    cd web && npm install && mkdir -p dist && node build.cjs

Cards are in `web/src/content.js`. `check.cjs` and `check-web.cjs` test the result (they need Playwright).

Map data: Natural Earth (public domain). Fonts: Young Serif and Hanken Grotesk (SIL Open Font License).
