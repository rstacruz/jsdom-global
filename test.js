var test = require('tape')
var jsdom
var nativeBtoa = global.btoa
var nativeAtob = global.atob

test('jsdom', function (t) {
  jsdom = require('./index')()
  t.end()
})

test('dom', function (t) {
  var div = document.createElement('div')
  div.innerHTML = 'hello'
  document.body.appendChild(div)
  t.equal(document.querySelector('body').innerHTML, '<div>hello</div>', 'dom works')
  t.end()
})

test('cleanup', function (t) {
  jsdom()
  t.ok(typeof global.document === 'undefined', 'cleaned document')
  t.ok(typeof global.alert === 'undefined', 'cleaned alert')
  t.end()
})

test('native atob and btoa survive a window that wraps the globals', function (t) {
  // jsdom >= 23 defines window.btoa/atob as wrappers that call the *global*
  // btoa/atob. If those globals are replaced by the window's own copies, the
  // wrapper calls itself until the stack overflows.
  var cleanup = require('./index')('', {
    beforeParse: function (window) {
      window.btoa = function (str) {
        try {
          return nativeBtoa(str)
        } catch (e) {
          throw new Error('InvalidCharacterError')
        }
      }
      window.atob = function (str) {
        try {
          return nativeAtob(str)
        } catch (e) {
          throw new Error('InvalidCharacterError')
        }
      }
    }
  })
  t.equal(global.btoa, nativeBtoa, 'btoa stays native')
  t.equal(global.atob, nativeAtob, 'atob stays native')
  t.equal(global.btoa('abc'), 'YWJj', 'btoa works')
  t.equal(global.atob('YWJj'), 'abc', 'atob works')
  cleanup()
  t.equal(global.btoa, nativeBtoa, 'btoa still native after cleanup')
  t.equal(global.atob, nativeAtob, 'atob still native after cleanup')
  t.end()
})
