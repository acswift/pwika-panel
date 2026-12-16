// Gets a message from msg.pwika.com, such as the announcement of a new version.

var host = 'https://msg.pwika.com/panel'
var path = `${host}/${VERSION}/${LC}.html`

GETREMOTEFILE(1, path, updateNews)

/** Shows the message in the panel. */
function updateNews (rien, arg, path) {
  elapse(21, `Got result from ${path}\n${arg}`)
  newsDiv.innerHTML = arg
}
