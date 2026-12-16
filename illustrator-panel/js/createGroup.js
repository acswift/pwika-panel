var objLabel = TRANSLATE.createGroupButton
var objWidth = TRANSLATE.createGroupButtonWidth
var objID = 'butt21'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  CEP.evalScript('createGroup()')
})
