/*
 * enables jsdom globally.
 */

var KEYS = require('./keys')

var defaultHtml = '<!doctype html><html><head><meta charset="utf-8">' +
  '</head><body></body></html>'

module.exports = function globalJsdom (html, options) {
  if (html === undefined) {
    html = defaultHtml
  }

  if (options === undefined) {
    options = {}
  }

  // Idempotency
  if (global.navigator &&
    global.navigator.userAgent &&
    global.navigator.userAgent.indexOf('Node.js') > -1 &&
    global.document &&
    typeof global.document.destroy === 'function') {
    return global.document.destroy
  }

  var jsdom = require('jsdom')
  var document = new jsdom.JSDOM(html, options)
  var window = document.window

  // Keep Node's own atob/btoa. jsdom >= 23 defines window.atob/btoa as
  // wrappers that call the global ones, so copying them onto the global makes
  // them call themselves until the stack overflows.
  var keys = KEYS.filter(function (key) {
    return !((key === 'atob' || key === 'btoa') && typeof global[key] === 'function')
  })

  keys.forEach(function (key) {
    global[key] = window[key]
  })

  global.document = window.document
  global.window = window
  window.console = global.console
  document.destroy = cleanup

  function cleanup () {
    keys.forEach(function (key) { delete global[key] })
  }

  return cleanup
}
