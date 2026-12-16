{
  let objLabel = TRANSLATE.closedReopenButton
  let objWidth = TRANSLATE.closedReopenButtonWidth
  let objID = 'buttC3'

  let obj = document.getElementById(objID)
  if (obj === null) LERT(objID + ' is null')

  obj.value = objLabel
  obj.style.width = objWidth + 'px'
  obj.style.display = 'inline'

  obj.addEventListener('mouseup', (evn) => {
    if (LASTPATH == '') {
      let cmd = 'app.executeMenuCommand("open")'
      CEP.evalScript(cmd)
      return
    }

    let cmd = `app.open(File(LASTPATH))`
    CEP.evalScript(cmd)
  })
}
