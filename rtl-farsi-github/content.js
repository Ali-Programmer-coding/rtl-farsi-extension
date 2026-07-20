(function() {
  'use strict';
  var C = 'rtl-forced';

  function on() { document.documentElement.classList.add(C); }
  function off() { document.documentElement.classList.remove(C); }

  chrome.storage.sync.get(['enabled', 'whitelist'], function(d) {
    var enabled = d.enabled !== undefined ? d.enabled : true;
    var wl = d.whitelist || [];
    var host = location.hostname;
    var blocked = wl.some(function(x) { return host.includes(x); });
    if (enabled && !blocked) on();
    chrome.runtime.sendMessage({ action: 'tabInfo', host: host, rtlActive: enabled && !blocked });
  });

  chrome.runtime.onMessage.addListener(function(msg, s, reply) {
    if (msg.action === 'toggleRTL') {
      msg.enabled ? on() : off();
      reply({ success: true, rtlActive: msg.enabled });
    } else if (msg.action === 'getStatus') {
      reply({ rtlActive: document.documentElement.classList.contains(C), host: location.hostname });
    }
  });
})();
