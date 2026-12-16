// functions showMore() and showLess() are in panelManager

var objId = 'linkMore'
var objLabel = TRANSLATE.more

var obj = document.getElementById(objId)
if (obj === null) LERT(objId + ' is null')

obj.text = objLabel

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.getModifierState('Alt')
  if (!alt) showMore()
})

var objId = 'linkLess'
var objLabel = TRANSLATE.less

var obj = document.getElementById(objId)
if (obj === null) LERT(objId + ' is null')

obj.text = objLabel

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.getModifierState('Alt')
  if (!alt) showLess()
})
