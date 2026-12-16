//@target illustrator

/**
 * Shows the color picker.
 *
 * @returns {string} the color, as "red:green:blue"
 */
function pwikaLogo () {
  var color = $.colorPicker()

  var r = Math.floor(color / 65536); color -= r * 65536
  var g = Math.floor(color / 256); color -= g * 256
  var b = color

  return r + ':' + g + ':' + b
}
