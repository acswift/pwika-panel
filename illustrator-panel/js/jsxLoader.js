// Loads Illustrator's scripts, the files in jsx/.
//
// The first time, Illustrator is asked for the list of files (cmd, then directoryListFilter),
// each file is read, sent to Illustrator and saved in localStorage (jsxToCep).
// After that, they come straight from localStorage, which is faster.

var dirPath = `${PANELPATH}/jsx`

var cmd = `(function(){
  var folder = new Folder("${dirPath}")

  if (!folder.exists)
    return "⚠️ JSX folder doesn't exist"

  var files = folder.getFiles()
  var fileNames = []

  for (var i = 0; i < files.length; i++)
    if (files[i] instanceof File)
      fileNames.push(decodeURI(files[i].name))

  return fileNames.join('|')
})()`

// after an update of the panel, the scripts and colors in LS are the old ones
if (localStorage.jsxVersion !== VERSION) {
  localStorage.removeItem('jsxList')
  localStorage.removeItem('cssVarJson')
  localStorage.jsxVersion = VERSION
}

if (typeof localStorage.jsxList != 'undefined') {
  var jsxList = localStorage.jsxList.split('|')
  elapse(51, `loading JSX from localStorage (${jsxList.length} files)`)

  for (var x = 0; x < jsxList.length; x++) {
    CEP.evalScript(localStorage[jsxList[x]])
    elapse(53, `${x}: ${jsxList[x]} loaded from localStorage`)
  }
} else {
  elapse(60, 'getting fresh JSX list')
  CEP.evalScript(cmd, directoryListFilter)
}

/**
 * Keeps the .jsx files from the list, and asks for each one.
 *
 * Node.js could list them too, but it adds about a second to the startup.
 */
function directoryListFilter (result) {
  elapse(10, `received jsx directory listing from CEP`)

  var jsxList = result.split('|')

  for (var x = 0; x < jsxList.length; x++) {
    if (jsxList[x].slice(-4) != '.jsx') {
      jsxList.splice(x, 1)
      x -= 1
      if (x > jsxList.length - 1) break
    }
  }

  if (jsxList.length == 0) {
    elapse(80, `⚠️ jsxList.length is zero, aborting`)
    return
  }

  localStorage.jsxList = jsxList.join('|')
  elapse(85, `jsxList stored in localStorage.jsxList`)

  elapseGroupEnd()
  elapseGroup(87, `requesting JSX content (${jsxList.length} files)...`)

  for (var x = 0; x < jsxList.length; x++) {
    var path = `jsx/${jsxList[x]}`
    elapse(18, `   requested ${path}`)
    GETLOCALFILE(jsxList[x], path, jsxToCep)
  }

  elapseGroupEnd()
}

/** Sends a script to Illustrator, and saves it in localStorage. */
function jsxToCep (fileName, contents, path) {
  if (ELAPSEDEPTH == 0) {
    elapseGroup(37, 'importing JSX into CEP')
  }

  if (contents == '') {
    elapse(108, `   ${fileName} returned empty file`)
    return
  }

  localStorage[fileName] = contents
  CEP.evalScript(contents)
  elapse(111, `   ${fileName} imported`)

  setTimeout(elapseGroupCheck, 1000)
}

function elapseGroupCheck () {
  if (ELAPSEDEPTH == 0) {
    elapseGroupEnd()
  }
}
