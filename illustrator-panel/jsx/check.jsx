//@target illustrator

/**
 * Links embedded images, and gathers placed ones in the page's Links folder.
 *
 * @returns {string} 'noProblems', or '' if an alert was shown
 */
function checkAndRepair () {
  var d = new Date()
  STARTMS = d.getTime()

  var doc = app.activeDocument

  ERRORS = [] // array of strings   errors, for user
  REPAIRS = [] // array of strings   repairs made, for user
  WARNINGS = [] // array of strings   warnings, for user

  IMAGESMODIFIED = [] // array of arrays [name, boolean warning/error, message]
  IMAGESFIXED = [] // array of arrays [name, boolean warning/error, message]
  IMAGESFAILED = [] // array of arrays [name, boolean warning/error, message]

  // store layer & pageItem states

  var stateArray = saveLayerStates(doc, [])
  var itemArray = saveItemStates(doc, [])

  // create the Links folder if necessary

  var linksFolderObj = Folder(CONCATENATEPATH(doc.path, 'Links'))
  if (!Folder(linksFolderObj).exists) {
    Folder(linksFolderObj).create()
    REPAIRS.push(TRANSLATE[LC].linksCreated)
  }

  // delete artboards created by mistake

  var msgArray = removeExtraArtboards(doc)
  if (msgArray.length > 0) REPAIRS.push(msgArray)

  // link embedded images, from the last to the first because the list gets shorter
  // it has to be done before the placed images, since they become placed images

  var len = doc.rasterItems.length
  for (var x = len - 1; x > -1; x--) {
    var img = doc.rasterItems[x]
    var msgArray = fixEmbeddedImage(doc, img)

    if (msgArray.length > 0)
      IMAGESMODIFIED.push(msgArray)
  }

  // gather placed images in the Links folder

  var len = doc.placedItems.length
  for (var x = len; x > 0; x--) {
    var img = doc.placedItems[x - 1]
    var msgArray = fixPlacedImage(doc, img)

    if (msgArray.length > 0)
      IMAGESMODIFIED.push(msgArray)
  }

  // restore layer & pageItem states

  restoreItemStates(doc, itemArray)
  restoreLayerStates(doc, stateArray)

  // sort the images into fixed and failed
  // an image that was linked, then moved, only shows the second message

  for (var x = 0; x < IMAGESMODIFIED.length; x++) {
    if (!IMAGESMODIFIED[x][1])
      IMAGESFAILED.push(IMAGESMODIFIED[x]) // repair failed
    else {
      var imageName = IMAGESMODIFIED[x][0]
      var index = nameExists(imageName, IMAGESFIXED)

      if (index < 0) IMAGESFIXED[IMAGESFIXED.length] = IMAGESMODIFIED[x]
      else IMAGESFIXED[index] = IMAGESMODIFIED[x]
    }
  }

  // alert user

  if (!alertChecked(doc)) return 'noProblems' // must be in locale/messages.properties
  else return ''
}

/**
 * Deletes the artboards created by mistake: their names contain a space, like "Artboard 1".
 *
 * @returns {string[]} a message for each one
 */
function removeExtraArtboards (doc) {
  var len = doc.artboards.length
  var res = []
  for (var x = len - 1; x > -1; x--) {
    if (doc.artboards[x].name.indexOf(' ') > 0) {
      var tmp = TRANSLATE[LC].artboardRemoved1 + ' "' + doc.artboards[x].name + '" ' + TRANSLATE[LC].artboardRemoved2
      res.push(tmp)
      doc.artboards[x].remove()
    }
  }
  return res
}

/**
 * Replaces an embedded image with a link to its original file.
 *
 * If the file can't be found, a yellow rectangle is drawn over the image.
 *
 * @returns {Array} [file name, success, message], or [] if nothing changed
 */
function fixEmbeddedImage (doc, originalImage) {
  if (!originalImage.layer.printable) return []

  var imageParent = originalImage.parent
  var imageDepth = originalImage.absoluteZOrderPosition
  var imageName
  var replacementImage

  try { imageName = filenameFromPath('' + originalImage.file) } catch (e) {
    if (originalImage.name.length > 0) imageName = originalImage.name
    else imageName = TRANSLATE[LC].missingImage
  }

  // is format supported?

  var supportedFormat = checkSupportedFormat(originalImage) // boolean

  // is original findable?

  var missingOriginal = true

  try {
    var originalPath = originalImage.file // usually contains original file, even if image is embedded
    var originalFile = new File(originalPath)
    missingOriginal = false
  } catch (e) { }

  if (originalImage.status != 'RasterLinkState.DATAFROMFILE') // this is a precaution
    missingOriginal = true // not encountered so far

  // can't fix: create new yellow square

  if (!supportedFormat || missingOriginal)
    replacementImage = yellowRectangle(originalImage)

  // can fix: create new image for fix

  if (supportedFormat && !missingOriginal) {
    replacementImage = imageParent.placedItems.add()
    replacementImage.file = originalFile

    for (var key in originalImage) {
      try { replacementImage[key] = originalImage[key] } catch (e) {}
    }

    var moveMatrix = app.getScaleMatrix(100, -100)
    replacementImage.transform(moveMatrix)
  }

  // fix the image depth

  app.redraw() // or use while loop to wait for absoluteZOrderPosition to be defined

  while (replacementImage.absoluteZOrderPosition > imageDepth + 1) // NECESSARY BUT THROWS ERROR RIGHT NOW
    replacementImage.zOrder(ZOrderMethod.SENDBACKWARD)

  // prepare response

  if (!supportedFormat) { // unsupported format = yellow triangle
    replacementImage.name = TRANSLATE[LC].badFormat
    var success = false
    var msg = TRANSLATE[LC].unsupportedFormat
  } else if (missingOriginal) { // missing original = yellow triangle
    replacementImage.name = TRANSLATE[LC].embeddedImage
    var success = false
    var msg = TRANSLATE[LC].highlighted
  } else { // image successfully relinked
    replacementImage.name = imageName
    var success = true
    var msg = TRANSLATE[LC].relinked

    originalImage.remove()
  }

  return [imageName, success, msg]
}

/**
 * Moves or copies a placed image to the page's Links folder.
 *
 * It's moved if it was next to the page, and copied if it was anywhere else.
 *
 * @returns {Array} [file name, success, message], or [] if nothing changed
 */
function fixPlacedImage (doc, image) {
  if (!image.layer.printable) return []

  // no file

  try {
    image.file.name // didn't work with typeof
  } catch (e) {
    var n
    if (image.name != '') n = image.name
    else n = TRANSLATE[LC].missingImage

    var imageDepth = image.absoluteZOrderPosition
    var replacementImage = yellowRectangle(image)
    app.redraw() // or use while loop to wait for absoluteZOrderPosition to be defined

    while (replacementImage.absoluteZOrderPosition > imageDepth + 1) // NECESSARY BUT THROWS ERROR RIGHT NOW
      replacementImage.zOrder(ZOrderMethod.SENDBACKWARD)
    replacementImage.name = TRANSLATE[LC].missingOriginal

    msg = TRANSLATE[LC].hasNoFile
    return [n, false, msg]
  }

  var imageName = image.file.name
  var imageFolder = image.file.path
  var currentImagePath = CONCATENATEPATH(imageFolder, imageName)

  var pageFolder = Folder(app.activeDocument.path)
  var linksFolder = CONCATENATEPATH(pageFolder, 'Links')
  var correctImagePath = CONCATENATEPATH(linksFolder, imageName)

  var msg // message for user

  // no need to repair

  if (currentImagePath == correctImagePath) return []

  // is it a Creative Cloud image?

  var isCloud = String(image.file).indexOf('Creative%20Cloud%20Libraries')
  if (isCloud > 0) {
    var ext = getExtension(image.file)
    imageName = image.name + '-CC' + ext
    correctImagePath = CONCATENATEPATH(linksFolder, imageName)
  }

  // is image already in correct location ?

  var replacementFile = new File(correctImagePath) // hypothetical until actually created

  if (replacementFile.exists) msg = TRANSLATE[LC].linkUpdated
  else {
    image.file.copy(replacementFile)
    msg = TRANSLATE[LC].copiedToLinks
  }

  // delete original if moved

  if (imageFolder == pageFolder) {
    image.file.remove()
    msg = TRANSLATE[LC].movedToLinks
  }

  image.file = replacementFile
  return [imageName, true, msg]
}

/**
 * Shows what was repaired, and what could not be.
 *
 * @returns {boolean} false if there was nothing to show
 */
function alertChecked (doc) {
  var title = doc.name
  var bodyParts = []

  if (WARNINGS.length > 0)
    bodyParts.push(TRANSLATE[LC].checkWarnings + '\n' + WARNINGS.join('\n'))

  if (ERRORS.length > 0)
    bodyParts.push(TRANSLATE[LC].checkErrors + '\n' + ERRORS.join('\n'))

  if (REPAIRS.length > 0)
    bodyParts.push(TRANSLATE[LC].checkRepairs + '\n' + REPAIRS.join('\n'))

  if (IMAGESFIXED.length > 0)
    bodyParts.push(TRANSLATE[LC].checkFixed + '\n' + convertArray(IMAGESFIXED))

  if (IMAGESFAILED.length > 0)
    bodyParts.push(TRANSLATE[LC].checkFailed + '\n' + convertArray(IMAGESFAILED))

  if (bodyParts.length == 0) {
    return false
  }

  var body = bodyParts.join('\n\n')
  var msg = decodeURI(title + '\n' + body)

  var d = new Date()
  var ms = (d.getTime() - STARTMS)

  if (ms > 1000) ms = ms / 1000 + ' ' + TRANSLATE[LC].seconds
  else ms += ' ms'

  msg += '\n\n' + ms
  alert(msg)
  return true
}

/** Draws a translucent rectangle over an image that has to be replaced. */
function yellowRectangle (obj) {
  var alertColor = new RGBColor()
  alertColor.red = 192; alertColor.green = 255; alertColor.blue = 0

  var r = obj.geometricBounds // coords [left -top right -bottom]

  var rLeft = r[0]
  var rNegTop = r[1]
  var rWidth = r[2] - r[0]
  var rHeight = r[1] - r[3]

  // isg81 -top, left, width, height
  var rec = obj.parent.pathItems.rectangle(rNegTop, rLeft, rWidth, rHeight)

  rec.filled = true
  rec.stroked = false
  rec.fillColor = alertColor
  rec.opacity = 50

  return rec
}

/**
 * @param {Array[]} arrayList its items start with a name
 * @returns {number} the position of the name in the list, or -1
 */
function nameExists (str, arrayList) {
  for (var x = 0; x < arrayList.length; x++)
    if (str == arrayList[x][0]) return x

  return -1
}

/**
 * @param {Array[]} arr items such as [name, success, message]
 * @returns {string} a line for each
 */
function convertArray (arr) {
  if (arr.length == 0) return ''

  var result = []
  for (var x = 0; x < arr.length; x++) {
    result.push(arr[x][0] + ' ' + arr[x][2])
  }

  return result.join('\n')
}

/** @returns {number} the position of the image, or of the group it's in */
function getAlertDepth (img) {
  if (img.parent.typename != 'GroupItem')
    return img.absoluteZOrderPosition

  var obj = img
  while (obj.parent.typename == 'GroupItem')
    obj = obj.parent

  return obj.absoluteZOrderPosition
}

/** @returns {string} the extension of a file, such as .jpg */
function getExtension (path) {
  var ending = String(path).substr(-5)
  var bits = ending.split('.')
  return '.' + bits[1]
}

/** @returns {number} the size of a document in MB, or -1 */
function getFileSize (page) {
  try {
    var ref = File(CONCATENATEPATH(page.path, page.name))
    var fileSize = Math.round(ref.length / 1000 / 1000 * 100) / 100
    return fileSize
  } catch (e) { return -1 }
}

/** Creates a file to write to. See https://extendscript.docsforadobe.dev */
function newFile (folder, name) {
  var f = new File(folder + '/' + name)

  // check access rights
  if (f.open('w')) {
    f.close()
  } else alert('File ' + f + ' could not be written')

  return f
}

/** @returns {boolean} is the image an ai, pdf, jpg, jpeg, png or gif? */
function checkSupportedFormat (img) {
  try { var parts = String(img.file).split('.') } catch (e) { return true }

  var ext = parts[parts.length - 1]

  var legalImages = /ai|pdf|jpg|jpeg|png|gif/gi

  if (ext.match(legalImages) === null)
    return false

  return true
}

/** Notes which layers are visible and locked, then shows and unlocks them all. */
function saveLayerStates (obj, stateArray) {
  var len = obj.layers.length

  for (var x = 0; x < len; x++) {
    var layer = obj.layers[x]

    var thisData = [layer.visible, layer.locked, layer.name]
    stateArray.push(thisData)
    layer.visible = true
    layer.locked = false

    if (layer.layers.length > 0) {
      stateArray = stateArray.concat(saveLayerStates(layer, stateArray))
    }
  }
  return stateArray
}

/** Puts the layers back as they were. */
function restoreLayerStates (obj, stateArray) {
  var len = obj.layers.length

  for (var x = len - 1; x > -1; x--) {
    var layer = obj.layers[x]

    if (layer.layers.length > 0) {
      stateArray = restoreLayerStates(layer, stateArray)
    }

    var thisData = stateArray.pop()
    layer.visible = thisData[0]
    layer.locked = thisData[1]
  }
  return stateArray
}

/** Notes which objects are hidden and locked, then shows and unlocks them all. */
function saveItemStates (obj, itemArray) {
  var len = obj.pageItems.length

  for (var x = 0; x < len; x++) {
    var pageItem = obj.pageItems[x]

    var tempName = pageItem.typename + ' (' + pageItem.name + ') ' + pageItem.uuid

    var thisData = [pageItem.hidden, pageItem.locked, tempName]
    itemArray.push(thisData)

    pageItem.hidden = false
    pageItem.locked = false
  }
  return itemArray
}

/** Puts the objects back as they were. */
function restoreItemStates (obj, stateArray) {
  var len = obj.pageItems.length

  for (var x = len - 1; x > -1; x--) {
    var pageItem = obj.pageItems[x]

    if (pageItem.name.slice(0, 1) == '▼') continue;

    var thisData = stateArray.pop()

    pageItem.hidden = thisData[0]
    pageItem.locked = thisData[1]
  }
  return stateArray
}

/** @returns {string} the last part of a path */
function filenameFromPath (str) {
  if (str.indexOf('/') < 0) return '<image>'

  var parts = str.split('/')
  var res = parts[parts.length - 1]
  return decodeURI(res)
}
