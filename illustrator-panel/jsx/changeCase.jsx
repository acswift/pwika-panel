//@target illustrator

/**
 * Changes the selected text to uppercase, or to lowercase if its first letter is a capital.
 *
 * The selection can be characters, a block of text, several objects or a group.
 *
 * @param {boolean} alt capitalizes each word instead
 */
function changeCase (alt) {
  // guards

  // no open documents
  if (app.documents.length < 1) return

  // no selection
  if (app.activeDocument.selection.length < 1) return // triggered by 1-element group where only sub-element is selected

  // extract text from selection

  var selection = app.activeDocument.selection

  var allChars = selectionText(selection)

  // is first letter upper or lower?

  var isLower

  for (var x = 0; x < allChars.length; x++) {
    var thisChar = allChars.substr(x, 1)
    if (thisChar >= 'a' && thisChar <= 'z') {
      isLower = true
      break
    } else if (thisChar >= 'A' && thisChar <= 'Z') {
      isLower = false
      break
    }
  }

  if (typeof isLower == 'undefined') return

  // execute appropriate menu command

  if (alt)
    app.executeMenuCommand('Title Case Change Case Item')
  else if (isLower)
    app.executeMenuCommand('UpperCase Change Case Item')
  else
    app.executeMenuCommand('LowerCase Change Case Item')

  return
}

/** @returns {string} all the text in the selection, including in groups */
function selectionText (selection) {
  var res = ''

  // selected characters
  if (selection.typename === 'TextRange') {
    return selection.contents
  } else if (selection instanceof Array) {
    // multiple selected objects
    for (var i = 0; i < selection.length; i++) {
      res += selectionText(selection[i]) // Recursive call
    }
  } else if (selection.typename === 'TextFrame') {
    // single object
    res += selection.contents
  } else if (selection.typename === 'GroupItem') {
    // group
    for (var i = 0; i < selection.pageItems.length; i++) {
      res += selectionText(selection.pageItems[i]) // Dive into group
    }
  }

  return res
}

/** @returns {boolean} is the selection a group? It must not be empty. */
function isGroup (selection) {
  if (selection[0].typename === 'GroupItem') return true
  return false
}

/** @returns {number} how many items are in the group. The selection must not be empty. */
function groupLength (sel) {
  if (!isGroup(sel)) return 0
  return sel[0].pageItems.length
}
