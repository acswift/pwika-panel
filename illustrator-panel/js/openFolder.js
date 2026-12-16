// two buttons: closed and open states

var objLabel = TRANSLATE.closedOpenFolderButton
var objWidth = TRANSLATE.closedOpenFolderButtonWidth
var objID = 'buttC1'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.getModifierState('Alt')
  if (alt) openSVGfolder()
  else openFolder()
})

var objLabel = TRANSLATE.openFolderButton
var objWidth = TRANSLATE.openFolderButtonWidth
var objID = 'butt31'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.getModifierState('Alt')
  if (alt) openSVGfolder()
  else openFolder()
})

/** Shows the folder of the last page used. */
function openFolder () {
  let path

  if (LASTPATH == '') path = MYDOCS
  else if (ISMAC) path = LASTPATH.substr(0, LASTPATH.lastIndexOf('/'))
  else path = LASTPATH.substr(0, LASTPATH.lastIndexOf('\\'))

  let res = window.cep.process.createProcess(OPENER, path)

  elapse(75, `openFolder returned: ${res}`)
}

/** Shows the folder of exported SVGs. */
function openSVGfolder (alt) {
  if (SYNCPATH == '') {
    LERT(TRANSLATE.noProject)
    return
  }

  let path = SYNCPATH + '/SYSTEM/SVG Files'
  if (!ISMAC) path = SYNCPATH + '\\SYSTEM\\SVG Files'

  let res = window.cep.process.createProcess(OPENER, path)

  elapse(90, `openSVGfolder returned: ${res}`)
}
