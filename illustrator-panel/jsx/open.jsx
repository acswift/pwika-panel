//@target illustrator

/** Shows the Open dialog, in the folder of the last page used. */
function openFile () {
  if (ISMAC) var slashPos = LASTPATH.lastIndexOf('/')
  else var slashPos = LASTPATH.lastIndexOf('\\')

  var newPath = LASTPATH.substr(0, slashPos)
  var localFolder = Folder(newPath)
  var promptTitle = SITEURL

  try {
    var myFolder = File(localFolder)
    var fileRef = myFolder.openDlg(promptTitle, '', true)
    if (fileRef == null) return true

    if (fileRef.length == 1) {
      var actualFile = File(fileRef)
      app.open(actualFile)
    } else {
      for (var x = 0; x < fileRef.length; x++) {
        var actualFile = File(fileRef[x])
        app.open(actualFile)
      }
    }
  } catch (e) {
    alert(e)
    app.executeMenuCommand('open')
  }
}
