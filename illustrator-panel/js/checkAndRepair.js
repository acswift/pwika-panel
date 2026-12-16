var objLabel = TRANSLATE.checkAndRepairButton
var objWidth = TRANSLATE.checkAndRepairButtonWidth
var objID = 'butt41'

var obj = document.getElementById(objID)
if (obj === null) LERT(objID + ' is null')

obj.value = objLabel
obj.style.width = objWidth + 'px'
obj.style.display = 'inline'

obj.addEventListener('mouseup', (evn) => {
  standbyBanner.innerHTML = TRANSLATE.verifying
  standbyDiv.style.display = 'flex'

  setTimeout(() => {
    elapse(25, `calling checkAndRepair()`)
    CEP.evalScript('checkAndRepair()', STANDBYCALLBACK)
  }, 200)
})
