// Manages the panel's size, colors and contents.
//
// CEP is documented at
// https://github.com/Adobe-CEP/CEP-Resources/blob/master/CEP_10.x/Documentation/CEP%2010.0%20HTML%20Extension%20Cookbook.md

var panelContentInterval = setInterval(setPanelContent, INTMS)

setPanelColor()
CEP.addEventListener(CSInterface.THEME_COLOR_CHANGED_EVENT, setPanelColor)

/** Shows one of the panel's three states: closed, less or more. */
function setPanelContent () {
  document.body.style.backgroundImage = 'none'

  if (!ISPAGE) {
    showClosed()
    return
  }

  if (typeof localStorage.more == 'undefined')
    showLess()
  else if (localStorage.more == 'false')
    showLess()
  else
    showMore()
}

/**
 * Follows the theme of Illustrator: the id of <body> chooses the colors in the CSS.
 *
 * See https://fenomas.com/2014/09/cep-5-events-en/
 */
function setPanelColor () {
  var hostEnv = window.__adobe_cep__.getHostEnvironment()
  var skinInfo = JSON.parse(hostEnv).appSkinInfo
  var color = skinInfo.panelBackgroundColor.color

  switch (color.red) {
    case 50: INTERFACE = 0; break
    case 184: INTERFACE = 2; break
    case 240: INTERFACE = 3; break
    default: INTERFACE = 1; break // case 83
  }

  document.body.id = `if_${INTERFACE}`
  VARTOCEP('INTERFACE', INTERFACE)

  SETDIMACCENT() // because dark accent depends on panel background
}

/** Shows all the buttons. Also used in moreLess.js. */
function showMore () {
  closedDiv.style.display = 'none'
  linkMore.style.display = 'none'

  moreDiv.style.display = 'block'
  mainDiv.style.display = 'block'
  bottomDiv.style.display = 'block'

  linkLess.style.display = 'inline'
  setPanelSize('bottomDiv')
  localStorage.more = 'true'
}

/** Shows the main buttons. Also used in moreLess.js. */
function showLess () {
  closedDiv.style.display = 'none'
  moreDiv.style.display = 'none'
  linkLess.style.display = 'none'

  mainDiv.style.display = 'block'
  bottomDiv.style.display = 'block'

  linkMore.style.display = 'inline'
  setPanelSize('bottomDiv')
  localStorage.more = 'false'
}

/** Shows the three buttons used when the document isn't a Pwika page. */
function showClosed () {
  moreDiv.style.display = 'none'
  mainDiv.style.display = 'none'
  bottomDiv.style.display = 'none'

  closedDiv.style.display = 'block'

  setPanelSize('closedDiv')
}

let DANGER = false // is the panel docked to a much wider one?

/** Lines up the bottom of the panel with the bottom of this object. */
function setPanelSize (referenceObj) {
  let referenceObject = document.getElementById(referenceObj)

  // don't log because it happens every 1/2 second
  if (referenceObject === null) return true

  // max width in manifest.csxs
  const winDefaultWidth = 230 // width of transform, paragraph
  const macDefaultWidth = 240 // and other fixed-width panels

  let w, h

  if (ISMAC) w = macDefaultWidth
  else w = winDefaultWidth

  h = referenceObject.getBoundingClientRect().bottom

  if (ISMAC) {
    let f = CEP.getScaleFactor()
    w = w / f
    h = h / f
  }

  CEP.resizeContent(Math.round(w), Math.round(h) - 1)

  // window went from extra wide to normal; on macOS this causes interface distortion
  if (ISMAC && window.innerWidth == Math.round(w) && DANGER == true)
    location.reload()

  if (window.innerWidth > Math.round(w)) DANGER = true
  else DANGER = false
}

/** @returns {number} the theme of Illustrator, from 0 (dark) to 3 (light) */
function getInterface () {
  var hostEnv = window.__adobe_cep__.getHostEnvironment()
  var skinInfo = JSON.parse(hostEnv).appSkinInfo
  var color = skinInfo.panelBackgroundColor.color

  switch (color.red) {
    case 50: return 0
    case 184: return 2
    case 240: return 3
    default: return 1
  }
}
