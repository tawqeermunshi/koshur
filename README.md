# Koshur

An open introduction to Kashmiri culture, in one page: twelve chapters with full-screen photographs, and something to try in each: change the valley's season, serve a wazwan, pick saffron, embroider a pheran, blow on a kangri, play the santoor.

Kashmir gave the world cashmere and paisley. Most people know nothing else about it. This project tries to fix that: food, crafts, saffron, dress, winter, poetry, music, architecture, and the neighbourhood life that holds it together.

**Read it:** https://tawqeermunshi.github.io/koshur/

## What's covered

1. The land
2. The chinar
3. The table: wazwan and everyday food
4. Saffron and orchards
5. The crafts: pashmina, kani, carpets, tweed, sozni, tilla, aari, crewel, namda, gabba, wagguv, papier-mâché, walnut carving, khatamband, shikara, copper, silver, willow and leather
6. What people wear
7. Winter: kangri, hamam, Chillai Kalan
8. Words: the Kashmiri language and its poets
9. Music: Sufiana, the santoor, chakri, wanwun, ladishah, and radio
10. Buildings
11. The neighbourhood
12. A year in Kashmir, month by month

## Contribute

This is not finished and one person can't finish it.

- **Something wrong?** Open an issue.
- **Something missing?** Send a pull request. Recipes, proverbs, songs, village traditions and regional differences are all welcome.
- **Photographs.** The current photos are from Wikimedia Commons and load from there by link. Each is credited beside the image with its licence. If you have photos you own and are happy to share, add them.

Keep the writing plain. Short sentences, no brochure language. Explain every Kashmiri word the first time it appears.

## How it's built

The site opens on a scroll-driven film: one pinned stage where each chapter gets a scene, a few lines that light up as you scroll, and a live prop. Each scene comes from the `film` setting in its chapter file (wall and floor colours, the lines, and which interactive piece to put on stage); the opening and closing scenes are in `src/film.json`. Behind the film, the full text is one story, read a step at a time. Each chapter is cut into short parts at its sub-headings, and every part ends with a Continue link to the next. The last part of a chapter carries a one-line bridge (the chapter's `bridge` setting) into the chapter after it. The Chapters button lists everything for anyone who wants to jump. It is made of small files, so a new chapter or a new interactive piece doesn't touch the rest.

```
chapters/        one file per chapter, numbered by file name
assets/koshur.css
assets/core.js   the registry, menu, scroll effects
assets/fx.js     ambient effects: snow, leaves, petals, steam, embers...
assets/film.js   the scroll-driven opening
assets/modules/  one file per interactive piece
src/shell.html   the page frame: top bar, hero, footer
build.py         joins it all into index.html
```

After any change, run `python3 build.py` and commit the new `index.html`. It needs only Python 3.

**Add a chapter.** Copy a file in `chapters/`, name it with the next number, and edit it. The first line is a comment holding the settings: `id`, `title`, the Kashmiri `term` and its `gloss`, an `accent` colour, the ambient `fx`, the opening `image`, and the `try` link. Then one `<h2>` headline, then the body. Use `<h3 class="sub">` for sub-headings. The build numbers the chapter, adds it to the menu and builds its side list. The word cards in the Words chapter pick it up too.

**Add photos.** Put `<figure>`s with an `<img>` and a `<figcaption>` inside `<div class="gallery rv" data-module="gallery">`. The strip, arrows and full-screen viewer come with it.

**Add an interactive piece.** Write `assets/modules/yourname.js` that calls `Koshur.register('yourname', el => { ... })`, then place `<div class="mod" data-module="yourname">` in a chapter. The build picks up the new file.

**Add an ambient effect.** Register it in `assets/fx.js` with `Koshur.registerFx`, then set `"fx"` in a chapter's settings, or put `<canvas class="fx" data-fx="name">` anywhere.

## Publish with GitHub Pages

1. Push this folder to a public repository.
2. In the repository, go to Settings → Pages.
3. Under "Build and deployment", choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. The site goes live at `https://<username>.github.io/<repo>/` in a minute or two.

## Sound

The santoor plays three notes cut from [a santur recording by Mohammad R Azadehfar](https://commons.wikimedia.org/wiki/File:Santur_by_Mohammad_R_Azadehfar.wav) (CC BY-SA 4.0), retuned to each string. They load from Wikimedia Commons. The drum pads are synthesized. Recordings of a Kashmiri santoor, tumbaknaer or noot that you own and can share would be very welcome.

## Licence

Text is free to share and adapt with credit.
