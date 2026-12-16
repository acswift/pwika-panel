var objLabel = TRANSLATE.saveButton
var objWidth = TRANSLATE.saveButtonWidth
var objID = 'butt43'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.altKey
  if (alt) {
    openSvgFolder()
    return
  }

  standbyBanner.innerHTML = TRANSLATE.saving
  standbyDiv.style.display = 'flex'

  // false = don't save all open files
  setTimeout(() => {
    elapse(25, `calling savePages(false)`)
    CEP.evalScript('savePages(false)', STANDBYCALLBACK)
  }, 200)
})

var objLabel = TRANSLATE.saveAllButton
var objWidth = TRANSLATE.saveAllButtonWidth
var objID = 'butt42'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  standbyBanner.innerHTML = TRANSLATE.saving
  standbyDiv.style.display = 'flex'

  // true = save all open files
  setTimeout(() => {
    elapse(25, `calling savePages(true)`)
    CEP.evalScript('savePages(true)', STANDBYCALLBACK)
  }, 200)
})

/** Shows the folder of exported SVGs, with option-click. */
function openSvgFolder (alt) {
  if (SYNCPATH == '') return

  let path
  if (ISMAC) path = '/SYSTEM/SVG Files'
  else path = '\\SYSTEM\\SVG Files'

  path = SYNCPATH + path
  let res = window.cep.process.createProcess(OPENER, path)

  elapse(89, `openSvgFolder returned: ${res}`)
}
