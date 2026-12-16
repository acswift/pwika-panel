var objLabel = TRANSLATE.changeCaseButton
var objWidth = TRANSLATE.changeCaseButtonWidth
var objId = 'butt22'

var obj = document.getElementById(objId)
if (obj === null) LERT(objId + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.altKey
  var str

  if (alt) str = 'changeCase(true)'
  else str = 'changeCase(false)'

  CEP.evalScript(str)
})
