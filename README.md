![Pwika: SVG-based websites built in Adobe Illustrator](images/github_banner.png)

# The Pwika Illustrator Panel

[![lint](https://github.com/acswift/pwika-panel/actions/workflows/lint.yml/badge.svg?branch=main)](https://github.com/acswift/pwika-panel/actions/workflows/lint.yml)

The Illustrator panel is the heart of [Pwika](https://github.com/acswift/pwika). It allows you to build incredible websites in Adobe Illustrator, published to the web almost instantly.

You simply draw a page, click **Save**, and the panel exports an SVG — uploaded immediately to your site.

![The panel in its three states: no page open, a page open, and all its buttons showing](images/pwika-panel.png)

## What It Does

The panel recognizes any document saved inside a Pwika site's `SYNC` folder, and shows the address of the site it belongs to. With any other document, it shrinks to three buttons, to get back to the site's pages.

| button | what it does |
|---|---|
| **Save** | exports each artboard as an SVG page, then saves the Illustrator file |
| **Save All** | the same, for every open page |
| **Check & Repair** | links embedded images, and gathers placed ones in the page's `Links` folder |
| **Open**, **Reopen** | opens one of the site's pages, or the last one used |
| **Open Folder** | shows the page's folder — with **option**, the folder of exported SVGs |
| **Launch Site** | opens the site in the browser |
| **Pwika Cloud** | opens the site's admin — with **option**, clears the site's cache |
| **Create Group** | puts the selection in a group, even a single object |
| **Change Case** | changes the case of the selected text |

The panel is in English and French, and follows Illustrator's light and dark themes. Clicking the logo changes its color.

## How It Works

An Illustrator panel is two programs that can't see each other's variables:

- **the interface** (`js/`) is a web page, run by the copy of Chromium built into Illustrator
- **the scripts** (`jsx/`) run inside Illustrator, in ExtendScript, a JavaScript from 1999 with no `let`, no `JSON` and no template strings

They only exchange text. Twice a second, the interface asks Illustrator which document is in front; the answer comes back as JSON, and the panel updates its title and buttons.

Pages are named after their file and artboard: the artboard `mb` of `contact.ai` becomes `contact_mb.svg`, the page's mobile version.

## Installing

The panel needs Illustrator 2023 or later. It was last tested in Illustrator 2027, on a Mac.

It isn't signed, so Illustrator only loads it in debug mode. `12` is the version of CEP, Adobe's system for panels, in recent versions of Illustrator:

```bash
defaults write com.adobe.CSXS.12 PlayerDebugMode 1
```

Then clone the repo, and link the panel to Adobe's extensions folder:

```bash
git clone https://github.com/acswift/pwika-panel.git
cd pwika-panel
sudo ln -s "$PWD/illustrator-panel" "/Library/Application Support/Adobe/CEP/extensions/illustrator-panel"
```

Restart Illustrator: the panel is in the menu **Window › Extensions › Pwika**.

## Debugging

While the panel is open, its console is at [localhost:8080](http://localhost:8080) in Chrome or Chromium. The port is set in `illustrator-panel/.debug`.

Illustrator's scripts are copied to `localStorage` the first time, to start faster. The small square in the panel's top right corner deletes that copy and reloads the panel: click it after changing a `.jsx` file.

For a release, change two lines in `shell.html`: the version number, so that everyone gets the new scripts, and `DEV = false`, which hides the square. The version is also in `CSXS/manifest.xml`.

Three traps to know about:

- after a syntax error in a `.jsx` file, Illustrator may keep running the last version that worked, without saying so
- while one of the panel's dialogs is open, such as the info screen, the whole panel is frozen, console included
- after changing a text in `locale/`, quit Illustrator completely (**cmd-Q**) and open it again: reloading the panel isn't enough

## Linting

[ESLint](https://eslint.org) checks the code at each push. To run it on your computer, with [Node.js](https://nodejs.org):

```bash
npm install
npm run lint
```

## What's Inside

```text
illustrator-panel/        the panel itself
├── CSXS/                 its manifest, and Adobe's library for talking to Illustrator
├── shell.html            the interface
├── css/
├── js/                   one file per button, plus the code that watches documents
├── jsx/                  the scripts that run inside Illustrator
└── locale/               English and French
documents/                notes on panel icons and CEP versions
fonts/                    Source Sans Pro, used by the interface
layout/                   Illustrator files for the interface and icons
```

## Questions and Bugs

Found a bug? Please [open an issue](https://github.com/acswift/pwika-panel/issues).

## License

[MIT](LICENSE), except the illustration, the fonts and the Adobe file listed in [CREDITS.md](CREDITS.md).

## Author

Made by [Andrew Swift](https://github.com/acswift), a full-stack developer in Toulouse — [LinkedIn](https://www.linkedin.com/in/andrew-swift-89415014b/)
