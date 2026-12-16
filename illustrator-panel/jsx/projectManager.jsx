//@target illustrator

var ISPAGE = false // is current file part of a Pwika project?
var ISMACALERTED = false // has the user been told that ISMAC is missing?

/**
 * Says whether the document in front is a Pwika page, and of which site.
 *
 * The interface calls it twice a second.
 *
 * @returns {string} JSON with isPwika, syncPath, siteURL and lastPath
 */
function projectManager () {
  if (app.documents.length == 0) return 'app.documents.length=0'

  ISPAGE = ISWEBPAGE()

  if (ISPAGE) {
    SYNCPATH = getSyncPath()
    SITEURL = getSiteURL()
    LASTPATH = getLastPath()
  }

  var resArray = []

  // ExtendScript has no template strings
  resArray.push('"isPwika":"' + ISPAGE + '"')
  resArray.push('"syncPath":"' + escapeSlashes(SYNCPATH) + '"')
  resArray.push('"siteURL":"' + SITEURL + '"')
  resArray.push('"lastPath":"' + escapeSlashes(LASTPATH) + '"')

  return '{' + resArray.join(',') + '}'
}

/** @returns {string} the path of the document's SYNC folder, or '' */
function getSyncPath () {
  var res = app.activeDocument.path.fsName

  if (!STRCONTAINSSYNC(res)) return ''

  var i = res.indexOf('SYNC')
  res = res.substr(0, i + 4)

  return res
}

/** @returns {string} the site's address, from SYNC/SYSTEM/Synchronization/URL.txt, or '' */
function getSiteURL () {
  var destPath

  if (ISMAC) destPath = getSyncPath() + '/SYSTEM/Synchronization/URL.txt'
  else destPath = getSyncPath() + '\\SYSTEM\\Synchronization\\URL.txt'

  // https://community.adobe.com/t5/indesign-discussions/file-read-returns-nothing-for-txt-file/td-p/9335635

  var fileObj = new File(destPath)
  fileObj.encoding = 'UTF8' // set to 'UTF8' or 'UTF-8'

  if (!fileObj.open('r')) return ''

  var res = fileObj.read()
  if (res.length < 5) return ''

  fileObj.close()

  // get rid of invisible line feed at end
  if (res.charCodeAt(res.length - 1) == 10)
    res = res.slice(0, -1)

  return res
}

/** @returns {string} the path of the document in front */
function getLastPath () {
  if (typeof ISMAC == 'undefined') {
    if (!ISMACALERTED) {
      alert('⚠️ ISMAC not set\nprojectManager.jsx')
      ISMACALERTED = true
    }
    return ''
  }

  var res

  if (ISMAC)
    res = app.activeDocument.path.fsName + '/'
  else
    res = app.activeDocument.path.fsName + '\\'

  return res + app.activeDocument.name
}

/** Doubles the backslashes in Windows paths, for JSON. */
function escapeSlashes (arg) {
  return arg.replace(/\\/g, '\\\\')
}
