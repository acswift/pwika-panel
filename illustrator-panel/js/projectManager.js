ISPAGE = false // boolean    if frontmost doc is a pwika page (in a SYNC folder)
LASTPATH = '' // string     last file path for a pwika page
SITEURL = '' // string     url of most recent pwika site
SYNCPATH = '' // string     absolute path to SYNC folder

// from the last session

if (typeof localStorage.LASTPATH != 'undefined')
  LASTPATH = localStorage.LASTPATH

if (typeof localStorage.SITEURL != 'undefined')
  SITEURL = localStorage.SITEURL

if (typeof localStorage.SYNCPATH != 'undefined')
  SYNCPATH = localStorage.SYNCPATH

VARTOCEP('LASTPATH', LASTPATH)
VARTOCEP('SITEURL', SITEURL)
VARTOCEP('SYNCPATH', SYNCPATH)

// ask Illustrator which document is in front, twice a second

var projectManagerInterval = setInterval(function () {
  CEP.evalScript('projectManager()', projectManagerCallback)
}, INTMS)

let lastBadAnswer = '' // to log each error once, not twice a second

/** Receives the answer of jsx/projectManager.jsx: is the document in front a Pwika page, and of which site? */
function projectManagerCallback (arg) {
  // set panel title

  if (typeof SITEURL != 'undefined')
    if (SITEURL != '') {
      var panelTitle = SITEURL

      if (panelTitle.length > 22)
        panelTitle = SITEURL.slice(0, 20) + '...'

      CEP.setWindowTitle(panelTitle)
    } else
      CEP.setWindowTitle('Pwika')

  // guard no file open

  if (arg == '' || !arg.includes(':')) {
    ISPAGE = false
    elapse(65, 'no file open (argument was empty or did not include a colon)')
    return true
  }

  // parse JSON

  try {
    var results = JSON.parse(arg)
  } catch (e) {
    // keep asking: the next answer may be fine
    ISPAGE = false
    if (arg != lastBadAnswer) elapse(75, `⚠️ projectManagerCallback received "${arg}"`)
    lastBadAnswer = arg
    return true
  }

  // guards

  if (typeof results.isPwika == 'undefined') {
    elapse(38, '⚠️ projectManagerCallback did not receive isPwika')
    return true
  }

  if (typeof results.syncPath == 'undefined') {
    elapse(43, '⚠️ projectManagerCallback did not receive syncPath')
    return true
  }

  if (typeof results.siteURL == 'undefined') {
    elapse(48, '⚠️ projectManagerCallback did not receive siteURL')
    return true
  }

  if (typeof results.lastPath == 'undefined') {
    elapse(53, '⚠️ projectManagerCallback did not receive lastPath')
    return true
  }

  // not pwika site

  if (results.isPwika == 'false') {
    ISPAGE = false
    elapse(106, 'ISPAGE = false')
    return
  }

  // is pwika site

  SYNCPATH = results.syncPath
  localStorage.SYNCPATH = SYNCPATH

  SITEURL = results.siteURL
  localStorage.SITEURL = SITEURL

  if (SITEURL == '') siteUrlAlert()

  LASTPATH = results.lastPath
  localStorage.LASTPATH = LASTPATH

  ISPAGE = true
}

let urlWasWarned = false

function siteUrlAlert () {
  if (urlWasWarned) return

  urlWasWarned = true
}
