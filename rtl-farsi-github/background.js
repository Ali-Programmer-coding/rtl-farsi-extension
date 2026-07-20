chrome.runtime.onInstalled.addListener(function() {
  chrome.storage.sync.set({ enabled: true, whitelist: [] });
});

chrome.tabs.onActivated.addListener(function(info) {
  chrome.tabs.get(info.tabId, function(tab) {
    if (tab && tab.url) {
      try {
        var url = new URL(tab.url);
        chrome.storage.sync.get(['whitelist'], function(data) {
          var wl = data.whitelist || [];
          var off = wl.some(function(d) { return url.hostname.includes(d); });
          chrome.action.setBadgeText({ text: off ? 'OFF' : 'RTL', tabId: info.tabId });
          chrome.action.setBadgeBackgroundColor({ color: off ? '#666' : '#00897B', tabId: info.tabId });
        });
      } catch(e) {}
    }
  });
});

chrome.runtime.onMessage.addListener(function(msg, sender) {
  if (msg.action === 'tabInfo' && sender.tab) {
    chrome.action.setBadgeText({ text: msg.rtlActive ? 'RTL' : 'OFF', tabId: sender.tab.id });
    chrome.action.setBadgeBackgroundColor({ color: msg.rtlActive ? '#00897B' : '#666', tabId: sender.tab.id });
  }
});
