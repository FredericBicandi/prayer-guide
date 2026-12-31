# Prayer Guide

A simple guided rosary for your phone. Tap the cross, a bead or a decade, and a line leads to a small card telling you what to pray there.

**Open it:** https://fredericbicandi.github.io/prayer-guide/

It fits on one screen with no scrolling, and the colours are dim and warm so it is easy on the eyes at bedtime or in a quiet church.

## How to pray it

Start at the cross and follow the beads up, then around the ring from left to right.

| Part | Prayer |
| --- | --- |
| The cross | 5 minutes of silence, then the Abana (Our Father) |
| First bead | One Hail Mary |
| Three small beads | "Lord Jesus Christ, have mercy on me", once on each bead |
| Decade 1 | 10 Hail Marys for my special one |
| Decade 2 | 10 Hail Marys for those who hurt me, and strangers |
| Decade 3 | 10 Hail Marys for my family |
| Decade 4 | 10 Hail Marys for my loved ones |
| Decade 5 | 10 Hail Marys for myself |

- **Silence timer:** press Start on the cross card and the time appears in the middle of the ring. The screen stays on while it runs, on browsers that support it.
- **Five keys to prayer:** on a phone they appear inside the ring when nothing is selected. Tap an empty area to bring them back. On a computer the full list is beside the rosary.
- **Keyboard:** the left and right arrows move between parts, and Escape closes the card.

## Run it on your computer

Download the project and open `index.html` in a browser. There is nothing to install or build.

## Change it

| To change | Edit |
| --- | --- |
| The prayers and the people you pray for | `sections`, near the top of `assets/js/script.js` |
| The length of the silence | `MINUTES`, at the top of `assets/js/script.js` |
| The five keys to prayer | The list in `index.html` |
| The colours | The first lines of `assets/css/style.css` |
| The tab icon | `assets/images/icon.png` |

## Publishing

Every push to `main` checks the HTML, CSS, JavaScript and linked files, then publishes the site to GitHub Pages. If a check fails, the live site stays as it was. Pull requests are checked but not published.

The steps are in `.github/workflows/deploy.yml` and the rules for the checks are in `.github/checks/`.

To publish your own copy, open **Settings → Pages** in your repository and set **Source** to **GitHub Actions**.

## License

[MIT](LICENSE)
