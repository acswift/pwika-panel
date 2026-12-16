var objId = 'linkInfo'
var objLabel = TRANSLATE.infoLink

var obj = document.getElementById(objId)
if (obj === null) LERT(objId + ' is null')

obj.text = objLabel
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var extensionPath = CEP.getSystemPath(SystemPath.EXTENSION)
  var cmd = 'infoDialog("' + extensionPath + '")'
  elapse(50, `calling ${cmd}`)
  CEP.evalScript(cmd, infoDialogCallback)
})

function infoDialogCallback (source) {
  if (source == 'true')
    elapse(41, `infoDialogCallback:user clicked "OK"`)
  else
    elapse(43, `infoDialogCallback:user typed escape`)
  return
}
