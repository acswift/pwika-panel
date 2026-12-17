//@target illustrator

/**
 * Exports the pages as SVG, then saves them.
 *
 * @param {boolean} saveAll every open page, or only the one in front
 * @returns {string} the name of a message for the panel, or '' if an alert was shown
 */
function savePages (saveAll) {
  var d = new Date()
  var startMs = d.getTime() // elapsed time for user
  var filesSaved = 0 // # of files saved, for user
  ERRORS = [] // error messages for user
  WARNINGS = [] // warnings for user

  var docsOpen = app.documents.length // number of open documents
  var activeDocState = app.activeDocument // active document, to restore state

  for (var index = 0; index < docsOpen; index++) {
    app.activeDocument = app.documents[index]

    if (!ISWEBPAGE()) continue;

    var doc = app.activeDocument
    var originalPath = getDocPath(doc)

    // export SVG then save as

    prepareLayers(doc) // unlock & make visible all layers, delete template layers

    if (isValid(doc)) {
      var exported
      if (doc.artboards.length == 1) exported = exportSvgFile(doc)
      else exported = exportSvgFiles(doc)

      app.undo()

      if (exported) {
        filesSaved += 1
        var aiFile = new File(originalPath)
        doc.saveAs(aiFile, aiSaveOptions())
      } else ERRORS.push(doc.name + ' ' + TRANSLATE[LC].svgIncomplete)
    } else app.undo()

    if (!saveAll) break
  }

  // restore state

  app.activeDocument = activeDocState

  // alert if problems

  if (ERRORS.length > 0 || WARNINGS.length > 0) {
    issueListAlert(filesSaved, startMs)
    return ''
  }

  // these are the names of messages in locale/messages.properties
  if (filesSaved > 1) return 'pagesSaved'
  else if (filesSaved == 1) return 'pageSaved'
  else return 'noPagesSaved'
}

/**
 * Exports a page that has a single artboard.
 *
 * @returns {boolean} false if the SVG wasn't finished in time
 */
function exportSvgFile (doc) {
  var svgFolder = getFolderPath(doc) // string
  var svgFilePath = CONCATENATEPATH(svgFolder, makeSvgName(doc, 0))
  var svgFile = File(svgFilePath)
  var svgOpts = svgOptions(doc)

  if (svgFile.exists) svgFile.remove() // tested OK

  // save SVG

  addViewboxReference()

  doc.exportFile(svgFile, ExportType.WOSVG, svgOpts)
  return repairViewbox(doc, svgFile)
}

/** Exports a page that has several artboards, as one SVG for each. */
function exportSvgFiles (doc) {
  var svgFolder = getFolderPath(doc) // string
  var artboardIndex = doc.artboards.getActiveArtboardIndex()
  var svgOpts = svgOptions(doc)

  // delete existing SVGs

  for (var x = 0; x < doc.artboards.length; x++) {
    var path = CONCATENATEPATH(svgFolder, makeSvgName(doc, x))
    var svgFile = File(path)
    if (svgFile.exists) svgFile.remove()
  }

  // export SVG files

  doc.exportFile(Folder(svgFolder), ExportType.WOSVG, svgOpts)

  // restore state

  doc.artboards.setActiveArtboardIndex(artboardIndex)

  return true
}

/** Shows the errors (files not saved) and the warnings (files saved). */
function issueListAlert (count, startMs) {
  var d = new Date()
  var ms = d.getTime() - startMs

  if (ms > 1000)
    ms = ' (' + ms / 1000 + ' ' + TRANSLATE[LC].seconds + ')'
  else
    ms = ' (' + ms + ' ms)'

  var title
  switch (count) {
    case 0: title = TRANSLATE[LC].filesNotSaved; break;
    case 1: title = TRANSLATE[LC].fileSaved + ms; break;
    default: title = count + ' ' + TRANSLATE[LC].filesSaved + ms
  }

  var body = ''

  if (ERRORS.length > 0)
    body += '\n' + ERRORS.join('\n')

  if (WARNINGS.length > 0)
    body += '\n' + WARNINGS.join('\n')

  // Check & Repair can't help with an export that failed
  if (WARNINGS.length > 0)
    body += '\n' + TRANSLATE[LC].pleaseCheckRepair

  alert(title + body)
  return true
}

/**
 * Corrects the viewBox with the position of the COORDS00 rectangle:
 *
 * <rect id="COORDS00" class="cls-1" x="63" y="50.431" width="100" height="100"/>
 *
 * There's no x or y if nothing is above the artboard or to its left.
 */
function replaceViewboxCoords (svgSource, viewBox) {
  // get x & y offset

  var parts = svgSource.split('COORDS00" ')
  var piece = parts[1].split(' width=', 1)[0]

  var x = 0
  var y = 0

  var regx = /x="([0-9.]*)"/g
  var regy = /y="([0-9.]*)"/g

  var resx = regx.exec(piece)
  var resy = regy.exec(piece)

  if (resx != null) x = resx[1]
  if (resy != null) y = resy[1]

  // make final viewbox string

  viewBox = 'viewBox="' + x + ' ' + y + ' ' + viewBox

  // replace viewbox in SVG source

  var parts = svgSource.split('viewBox="')
  var dims = parts[1].split('"', 1)[0]

  parts[1] = parts[1].substr(dims.length, parts[1].length - 1)
  svgSource = parts[0] + viewBox + parts[1]

  return svgSource
}

/**
 * Reads an exported file once it's complete.
 *
 * exportFile() returns before Illustrator has finished writing the SVG, so the
 * file can be missing or cut short at first.
 *
 * @returns {string} the SVG, or '' if it's still incomplete after 30 seconds
 */
function readFinishedSvg (svgFile) {
  var deadline = new Date().getTime() + 30000

  while (new Date().getTime() < deadline) {
    if (svgFile.open('r')) {
      var svgSource = svgFile.read()
      svgFile.close()

      if (svgSource.indexOf('COORDS00" ') > -1 && svgSource.indexOf('</svg>') > -1)
        return svgSource
    }

    $.sleep(100)
  }

  return ''
}

/**
 * Rewrites the viewBox of an exported file, so that it matches the artboard.
 *
 * @returns {boolean} false if the SVG wasn't finished in time
 */
function repairViewbox (doc, svgFile) {
  var viewBox = artboardDimensions(doc, 0)

  var svgSource = readFinishedSvg(svgFile)
  if (svgSource == '') return false

  svgSource = replaceViewboxCoords(svgSource, viewBox)

  svgFile.open('w')
  svgFile.write(svgSource)
  svgFile.close()

  return true
}

/** Adds a warning for each problem found. The page is saved anyway. */
function isValid (doc) {
  var err

  err = linksFolderExists(doc) // is there a Links folder?
  if (err != '')
    WARNINGS.push(err)

  err = nonNativeItems(doc) // are there non-native items?
  if (err != '')
    WARNINGS.push(err)

  err = embeddedImages(doc) // are there embedded images?
  if (err != '')
    WARNINGS.push(err)

  err = externalImages(doc) // are there placed images not in Links?
  if (err != '')
    WARNINGS.push(err)

  return true
}

/** @returns {string} an error if the file isn't a .ai, or '' */
function isAi (doc) {
  var fileExt = doc.name.slice(-3)

  if (fileExt != '.ai')
    return 'File ' + doc.name + ' is not a .ai file and was not saved'

  return ''
}

/** @returns {string} an error if the SYNC or SVG Files folder is missing, or '' */
function hasFolders (doc) {
  if (SYNCPATH == '')
    return doc.name + ' is not inside a "SYNC" folder'

  if (getFolderPath(doc) == '')
    return '"SYNC/SYSTEM/SVG Files" not found'

  return ''
}

/** @returns {string} a warning if the page has no Links folder, or '' */
function linksFolderExists (doc) {
  var path = getLinksPath(doc)
  if (!Folder(path).exists)
    return doc.name + TRANSLATE[LC].noLinksFolder

  return ''
}

/** @returns {string} a warning if the page contains non-native items, or '' */
function nonNativeItems (doc) {
  if (doc.nonNativeItems.length > 0)
    return doc.name + ' ' + TRANSLATE[LC].hasNonNative

  return ''
}

/** @returns {string} a warning if the page contains embedded images, or '' */
function embeddedImages (doc) {
  if (doc.rasterItems.length > 0)
    return doc.name + ' ' + TRANSLATE[LC].containsEmbedded

  return ''
}

/** @returns {string} a warning if an image isn't in the Links folder, or '' */
function externalImages (doc) {
  if (doc.placedItems.length == 0) return ''

  var linksPath = getLinksPath(doc) // ~/Desktop/svija.dev/SYNC/Links/

  for (var x = 0; x < doc.placedItems.length; x++) {
    var img = doc.placedItems[x]

    // no file associated with image
    try {
      var imgPath = String(img.file.fsName) // didn't work with typeof
    } catch (e) {
      return doc.name + ' ' + TRANSLATE[LC].imageSansSource
    }

    imgPath += 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'

    var splitIndex = linksPath.length // 50
    var linksPart = imgPath.slice(0, splitIndex) // /Users/Main/Captures
    var imagePart = imgPath.slice(splitIndex + 1) // capture.jpgxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

    // image path doesn't match doc path
    if (linksPart != linksPath)
      return doc.name + ' ' + TRANSLATE[LC].containsExternal

    // image path contains too many /
    if (imagePart.indexOf('/') > 0 || imagePart.indexOf('\\') > 0)
      return doc.name + ' ' + TRANSLATE[LC].containsExternal
  }

  return ''
}

/** The settings for exporting an SVG. */
function svgOptions (doc) {
  var options = new ExportOptionsWebOptimizedSVG()

  options.artboardRange = '' // or '1-3'
  options.coordinatePrecision = 3
  options.cssProperties = SVGCSSPropertyLocation.STYLEELEMENTS
  options.fontSubsetting = SVGFontSubsetting.None // probably not supported
  options.fontType = SVGFontType.SVGFONT
  options.rasterImageLocation = RasterImageLocation.PRESERVE
  options.saveMultipleArtboards = true // Deletes all artwork outside active artboard
  options.svgId = SVGIdType.SVGIDREGULAR
  options.svgMinify = false // should use in future
  options.svgResponsive = true

  if (doc.artboards.length == 1)
    options.saveMultipleArtboards = false // Preserves all artwork outside active artboard

  return options
}

/** The settings for saving the Illustrator file: the fastest ones. */
function aiSaveOptions () {
  var options = new IllustratorSaveOptions()

  options.pdfCompatible = false // much faster
  options.compressed = false // a bit faster

  return options
}

/** Draws an invisible rectangle at 0,0, used to find the artboard in the exported SVG. */
function addViewboxReference () {
  var doc = app.activeDocument

  doc.rulerOrigin = [0, doc.height]
  doc.layers.add()

  var recName = 'COORDS00'
  var alertColor = new RGBColor()
  alertColor.red = 192; alertColor.green = 255; alertColor.blue = 0

  var rLeft = 0
  var rNegTop = 0
  var rWidth = 100
  var rHeight = 100

  // isg81 -top, left, width, height
  var rec = doc.pathItems.rectangle(rNegTop, rLeft, rWidth, rHeight)

  rec.filled = true
  rec.stroked = false
  rec.fillColor = alertColor
  rec.opacity = 0
  rec.name = recName

  return
}

/** Adds an error. */
function dontSave (err) {
  ERRORS.push(err)
  return false
}

/** @returns {string} the path of the Links folder */
function getLinksPath (doc) {
  var path = doc.path.fsName

  return CONCATENATEPATH(path, 'Links')
}

/** @returns {string} the width and height of an artboard, as "1200 800" */
function artboardDimensions (doc, artboardNumber) {
  var ab = doc.artboards[artboardNumber].artboardRect // left, top, right, bottom

  var w = ab[2] - ab[0] // right - left
  var l = ab[1] - ab[3] // top - bottom

  return w + ' ' + l
}

/** @returns {string} the full path of the document */
function getDocPath (doc) {
  if (ISMAC) return doc.path.fsName + '/' + doc.name
  else return doc.path.fsName + '\\' + doc.name
}

/** @returns {string} the path of the folder for exported SVGs, or '' */
function getFolderPath (doc) {
  if (SYNCPATH == '') return ''

  if (ISMAC) return SYNCPATH + '/SYSTEM/SVG Files'
  else return SYNCPATH + '\\SYSTEM\\SVG Files'
}

/** @returns {string} a number of bytes in KB or MB */
function makeMB (x) {
  var ext = ' MB'
  var div = 1000

  if (x < 1000000) {
    ext = ' KB'
    div = 1
  }

  x = Math.round(x / div / 1000 * 100) / 100
  return x + ext
}

/** @returns {string} the name of an exported file, such as contact_mb.svg */
function makeSvgName (doc, artboardNumber) {
  var name = doc.name.slice(0, -3) // remove .ai
  var artboardName = doc.artboards[artboardNumber].name
  return name + '_' + artboardName + '.svg'
}

/**
 * Unlocks all the layers, and deletes the ones that don't print.
 *
 * The changes are cancelled by app.undo(), so there has to be at least one:
 * otherwise, it would cancel the user's last change.
 */
function prepareLayers (obj) {
  // ensure that there will be at least one action to undo

  if (obj.typename == 'Document') {
    obj.layers[0].locked = !obj.layers[0].locked
    obj.layers[0].locked = !obj.layers[0].locked

    // delete erroneous artboards: Plan de travail 81 or Artboard 80
    var len = obj.artboards.length
    for (var x = len - 1; x > -1; x--)
      if (obj.artboards[x].name.indexOf(' ') > 0)
        obj.artboards[x].remove()
  }

  // remove/unlock layers

  var len = obj.layers.length

  for (var x = len - 1; x > -1; x--) {
    var layer = obj.layers[x]
    layer.locked = false

    if (!layer.printable) {
      layer.visible = true // can't delete hidden layer
      layer.remove()
    } else if (layer.layers.length > 0)
      prepareLayers(layer)
  }
  return
}
