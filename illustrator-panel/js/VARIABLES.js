// VERSION, CEP, TRANSLATE, ISMAC, PANELPATH, MYDOCS, LC and AIVERSION are set in shell.html

const PANELVERSION = VERSION // string shown in info panel · set in shell.html
const INTMS = 500 // interval for the updating panel
const STANDBYMS = 1500 // how long is standby message shown

let OPENER
if (ISMAC) OPENER = '/usr/bin/open'
else OPENER = 'C:\\Windows\\explorer.exe'

const LCDEFAULT = 'en' // string - two letter language code
if (LC != 'fr') LC = LCDEFAULT // only affects JSX — regular JS is handled by Adobe's system

VARTOCEP('LC', LC)
VARTOCEP('ISMAC', ISMAC)
VARTOCEP('PANELVERSION', PANELVERSION)
VARTOCEP('AIVERSION', AIVERSION)

// set in panelManager

let INTERFACE // number     0-3 dark to light

// set in projectManager

let ISPAGE // boolean    if frontmost doc is a pwika page (in a SYNC folder)
let LASTPATH // string     last file path for a pwika page
let SITEURL // string     url of most recent pwika site
let SYNCPATH // string     absolute path to SYNC folder

// set in logo.js

let STYLE = getComputedStyle(document.body) // object, managed in logo.js

// Illustrator's colors, from its four themes: see layout/Illustrator colors.ai

if (typeof localStorage.cssVarJson != 'undefined') {
  installColors(localStorage.cssVarJson)
  elapse(60, `CSS JSON installed from localStorage`)
} else {
  var filePath = 'json/illustratorColorDefs.json'
  GETLOCALFILE ('illustratorColorDefs.json', filePath, retrieveColors)
  elapse(60, `  requested ${filePath}`)
}

/** Saves the colors in localStorage, to start faster the next time. */
function retrieveColors (name, cssVarJson, path) {
  if (cssVarJson == '' || !cssVarJson.includes(':')) {
    elapse(63, `⚠️ cssVarJson is empty or contains no colons`)
    return
  }

  localStorage.cssVarJson = cssVarJson
  installColors(cssVarJson)
}

/** Creates the colors' CSS variables, and sends them to Illustrator's scripts. */
function installColors (cssVarJson) {
  if (cssVarJson == '' || !cssVarJson.includes(':')) {
    elapse(77, `⚠️ cssVarJson is empty or contains no colons`)
    return
  }

  var cssVars = JSON.parse(cssVarJson)
  const root = document.documentElement

  cssVars.forEach(({ name, hsl }) => {
    root.style.setProperty(`--${name}`, `hsl(${hsl})`)
    CSSVARTOCEP(name)
  })
}

elapse(70, `variables initialized`)
