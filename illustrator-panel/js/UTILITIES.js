/** Shows an alert in Illustrator, not in the panel. */
function LERT (msg) {
  msg = JSON.stringify(String(msg))
  msg = msg.substr(1, msg.length - 2)

  console.log(msg)
  CEP.evalScript('alert("' + msg + '")')
}

// objects are only sent once an hour: there are 3600000 / 500 calls in an hour
var JSONCOUNT = 3600000 / 500

/** Copies a variable to Illustrator's scripts, with the same type. Doesn't handle arrays. */
function VARTOCEP (varName, val) {
  var cepVal

  // boolean

  if (typeof val == 'boolean') {
    if (val == true) cepVal = 'true'
    if (val == false) cepVal = 'false'
  } else if (val !== '' && !isNaN(val)) {
    // number
    // isNaN('') is false, but an empty string has to be sent as a string
    cepVal = val.toString()
  } else if (typeof val == 'object') {
    // JSON
    if (varName == 'MANIFEST') return true

    JSONCOUNT += 1

    if (JSONCOUNT < 3600000 / 500) return true // 1 per hour, it's only the dictionary

    JSONCOUNT = 0
    var str = JSON.stringify(val)
    cepVal = 'decodeJSON("' + encodeURI(str) + '")'
  } else {
    // string
    cepVal = 'decodeURI("' + encodeURI(val) + '")'
  }

  if (typeof cepVal == 'undefined') {
    elapse(75, `impossible to create value from varName ${varName}`)
    return true
  }

  var cepString = 'var ' + varName + '=' + cepVal
  CEP.evalScript(cepString)
  elapse(83, `CEP: ${cepString}`)
}

/**
 * Gets a file from a server, then calls callback(passthrough, contents, path).
 *
 * @param {*} passthrough handed to the callback, usually the name of the file
 */
function GETREMOTEFILE (passthrough, path, callback) {
  if (path.slice(0, 4) != 'http') {
    elapse(97, `     fetch file got local path: ${path}`)
    return
  }

  path = path + '?' + Math.random()

  fetch(path)
    .then(
      function (result) {
        if (!result.ok) throw new Error(`#614 - 404 error: ${path}`)
        else return result.text()
      }
    ).then(
      function (text) {
        if (text == '') throw new Error(`#615 - empty file: ${path}`)
        else {
          callback(passthrough, text, path)
        }
      }
    ).catch(
      function (err) {
        elapse(636, `     GETREMOTEFILE() ⚠️: ${err}`)
        return
      }
    )
}

/**
 * Gets one of the panel's own files, then calls callback(passthrough, contents, path).
 *
 * @param {*} passthrough handed to the callback, usually the name of the file
 */
function GETLOCALFILE (passthrough, path, callback) {
  path = path + '?' + Math.random()

  var myPromise = FETCHLOCAL(path)

  myPromise.then(onFulfilled, onRejected)

  function onFulfilled (contents) {
    if (contents != '') callback(passthrough, contents, path)
    else elapse(42, `GETLOCALFILE() - empty file: ${path}`)
  }

  // attention: this catches errors anywhere in the previous callback chain
  function onRejected (txt) {
    elapse(47, `GETLOCALFILE() - file not found: ${path}\n\n    ${txt}\n `)
  }
}

/**
 * Does the work of fetch(), which can't read local files.
 *
 * @returns {Promise<string>} the contents of the file
 */
function FETCHLOCAL (file) {
  return new Promise(function (resolve, reject) {
    var localRequest = new XMLHttpRequest()

    localRequest.open('GET', file, false)
    localRequest.onerror = reject

    localRequest.onreadystatechange = function () {
      if (localRequest.readyState != 4) reject
      if (localRequest.status != 200 && localRequest.status != 0) reject
      resolve(localRequest.responseText)
    }

    localRequest.send()
  })
}

/**
 * colors:
 * background: labelText
 *       text: panelBg
 *
 * CSSVARTOCEP isin colorUtilites.js
 */
function ALERTPALETTE (arg) {
  var cmd = 'ALERTPALETTE("' + TRANSLATE[arg] + '")'
  CEP.evalScript(cmd, ALERTPALETTECALLBACK)
}

function ALERTPALETTECALLBACK (arg) {
  var alertSeconds = 1.5 // how long alert will show

  var cmd = arg + '.hide()'
  setTimeout(function () { CEP.evalScript(cmd) }, alertSeconds * 1000)
}

/** Turns a button back on after it was disabled, while saving for example. */
function ENABLEOBJECT (objId) {
  window[objId].disabled = false
}

/**
 * Shows the result of a script in the panel for a moment, or nothing if it's empty.
 *
 * @param {string} arg the name of a message in locale/messages.properties
 */
function STANDBYCALLBACK (arg) {
  if (arg == '') {
    standbyDiv.style.display = 'none'
    return
  }

  try {
    standbyBanner.innerHTML = eval('TRANSLATE.' + arg)
  } catch (e) { alert(e + '\nreceived: ' + arg) }

  setTimeout(function () {
    standbyDiv.style.display = 'none'
  }, STANDBYMS)
}

/** Copies a CSS color to a variable of the same name in Illustrator's scripts. */
function CSSVARTOCEP (varName) {
  var hslString = STYLE.getPropertyValue(`--${varName}`)

  if (hslString == '') {
    elapse(65, `missing CSS color: ${varName}`)
    return
  }

  var hslArray = STRTOHSLARRAY(hslString)

  var rgbArray = HSLTORGBARRAY(hslArray)
  var rgbString = '[' + rgbArray.join(',') + ']'
  var cepString = `${varName}=${rgbString}`

  CEP.evalScript(cepString)
}

/** Makes a dim version of the accent color, the one the user picks by clicking the logo. */
function SETDIMACCENT () {
  var hslString = localStorage.accentBright

  elapse (115, `hslString=${hslString}`)
  var hslArray = STRTOHSLARRAY(hslString)
  elapse (115, `hslArray=${hslArray.join(':')}`)

  var h = hslArray[0]
  var s = hslArray[1]
  var l = hslArray[2]

  elapse(230, `h=${h}, s=${s}`)

  if (s < 5 || l < 5 || l > 95) s = 0
  else s = 20

  var interfaceLuminosityl = [10, 25, 80, 90]
  var l = interfaceLuminosityl[INTERFACE]

  hslString = `hsl(${h}, ${s}%, ${l}%)`
  elapse (237, `setting accentDim to ${hslString}`)

  // if no color, match other buttons
  if (s < 5)
    hslString = STYLE.getPropertyValue(`--inputField`)

  document.documentElement.style.setProperty('--accentDim', hslString)
  STYLE = getComputedStyle(document.body)

  localStorage.accentDim = hslString
  elapse(142, `wrote to LS: accentDim=${hslString}`)
}

/**
 * Reads a color such as 'hsl(120, 50%, 50%)', with or without commas.
 *
 * @returns {number[]} [0-360, 0-100, 0-100]
 */
function STRTOHSLARRAY (str) {
  str = str.slice(4, -1) // remove hsl( & )
  str = str.replace(/,/g, '') // remove commas

  str = str.replace(/\s+/g, ' ').trim()

  // \s matches any whitespace character
  // + means "one or more"

  var hsl = str.split(' ') // ['80 100', '50']

  var h = parseFloat(hsl[0]) // 80
  var s = parseFloat(hsl[1]) // 100
  var l = parseFloat(hsl[2]) // 50

  return [h, s, l]
}

/**
 * See https://axonflux.com/handy-rgb-to-hsl-and-rgb-to-hsv-color-model-c
 * and https://stackoverflow.com/a/9493060
 *
 * @param {number[]} hslArr [0-360, 0-100, 0-100]
 * @returns {number[]} three values from 0 to 1
 */
function HSLTORGBARRAY (hslArr) {
  var h = hslArr[0] / 360
  var s = hslArr[1] / 100
  var l = hslArr[2] / 100

  var r, g, b

  if (s === 0) {
    r = g = b = l // achromatic
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q

    r = RGBSEPARATOR(p, q, h + 1 / 3)
    g = RGBSEPARATOR(p, q, h)
    b = RGBSEPARATOR(p, q, h - 1 / 3)
  }

  return [r, g, b]
}

/** Part of HSLTORGBARRAY: calculates one of the three colors, from 0 to 1. */
function RGBSEPARATOR (m1, m2, h) {
  if (h < 0) h += 1
  if (h > 1) h -= 1

  if (h * 6 < 1) return m1 + (m2 - m1) * h * 6
  if (h * 2 < 1) return m2
  if (h * 3 < 2) return m1 + (m2 - m1) * (2 / 3 - h) * 6

  return m1
}
