var objLabel = TRANSLATE.launchSiteButton
var objWidth = TRANSLATE.launchSiteButtonWidth
var objID = 'butt11'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  var url = 'https://' + SITEURL + '/'
  CEP.openURLInDefaultBrowser(url)
})
