//@target illustrator

/** Joins two parts of a path with / or \. */
function CONCATENATEPATH (part1, part2) {
  if (ISMAC) return part1 + '/' + part2
  else return part1 + '\\' + part2
}

/** Shows everything an object contains, for debugging. */
function DUMPKEYS (obj) {
  var str = ''

  for (var i in obj) {
    try {
      str += '\n' + i + ': ' + obj[i]
    } catch (e) {
      str += '\n' + i + ': [error]'
    }
  }
  alert(str)
}

/** @returns {boolean} is the document in front in a SYNC folder, and not in Links? */
function ISWEBPAGE () {
  var currPath = String(app.activeDocument.path)

  if (currPath.indexOf('/') == -1) return false

  if (currPath.indexOf('Links') > 0) return false

  if (!STRCONTAINSSYNC(currPath)) return false

  return true
}

/** Works with ~/Documents/myFiles and C:\Users\Main\myFiles. */
function STRCONTAINSSYNC (arg) {
  var arr

  if (arg.indexOf('/') > -1)
    arr = arg.split('/')
  else
    arr = arg.split('\\')

  for (var i = 0; i < arr.length; i++)
    if (arr[i] == 'SYNC') return true

  return false
}
