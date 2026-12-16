var helpURL = 'tech.pwika.com/frompanel'
var objId = 'linkHelp'
var objLabel = TRANSLATE.help

var obj = document.getElementById(objId)
if (obj === null) LERT(objId + ' is null')

obj.text = objLabel
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var alt = evn.getModifierState('Alt')

  if (!alt) {
    var url = 'https://' + helpURL
    CEP.openURLInDefaultBrowser(url)
    return true
  }
})
