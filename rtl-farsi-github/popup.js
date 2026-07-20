document.addEventListener('DOMContentLoaded', function() {
  var toggle = document.getElementById('toggleRTL');
  var statusText = document.getElementById('statusText');
  var statusDot = document.querySelector('.dot');
  var domainEl = document.getElementById('currentDomain');
  var whitelistInput = document.getElementById('whitelistInput');
  var addBtn = document.getElementById('addWhitelist');
  var whitelistList = document.getElementById('whitelistList');

  // Get current tab
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (!tabs[0]) return;
    var tab = tabs[0];
    var host = '';
    try { host = new URL(tab.url).hostname; } catch(e) {}
    domainEl.textContent = host;

    // Check global enabled state
    chrome.storage.sync.get(['enabled', 'whitelist'], function(data) {
      var enabled = data.enabled !== undefined ? data.enabled : true;
      var wl = data.whitelist || [];
      toggle.checked = enabled;

      var isOff = wl.some(function(d) { return host.includes(d); });
      updateStatus(enabled && !isOff);
      renderWhitelist(wl);
    });

    toggle.addEventListener('change', function() {
      var enabled = toggle.checked;
      chrome.storage.sync.set({ enabled: enabled });

      chrome.tabs.sendMessage(tab.id, { action: 'toggleRTL', enabled: enabled }, function(resp) {
        if (resp) updateStatus(resp.rtlActive);
      });
    });
  });

  function updateStatus(active) {
    if (active) {
      statusText.textContent = 'فعال — راست‌چین';
      statusDot.className = 'dot active';
    } else {
      statusText.textContent = 'غیرفعال';
      statusDot.className = 'dot inactive';
    }
  }

  function renderWhitelist(list) {
    whitelistList.innerHTML = '';
    list.forEach(function(domain) {
      var li = document.createElement('li');
      li.textContent = domain;
      var btn = document.createElement('button');
      btn.textContent = 'حذف';
      btn.className = 'btn btn-remove';
      btn.addEventListener('click', function() {
        chrome.storage.sync.get(['whitelist'], function(data) {
          var wl = (data.whitelist || []).filter(function(d) { return d !== domain; });
          chrome.storage.sync.set({ whitelist: wl });
          renderWhitelist(wl);
          // Re-check current page
          chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
            if (tabs[0]) {
              var host = '';
              try { host = new URL(tabs[0].url).hostname; } catch(e) {}
              chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleRTL', enabled: toggle.checked }, function(resp) {
                if (resp) updateStatus(resp.rtlActive);
              });
            }
          });
        });
      });
      li.appendChild(btn);
      whitelistList.appendChild(li);
    });
  }

  addBtn.addEventListener('click', function() {
    var domain = whitelistInput.value.trim().replace(/^(https?:\/\/)/, '').replace(/\/.*$/, '');
    if (!domain) return;
    chrome.storage.sync.get(['whitelist'], function(data) {
      var wl = data.whitelist || [];
      if (!wl.includes(domain)) {
        wl.push(domain);
        chrome.storage.sync.set({ whitelist: wl });
        renderWhitelist(wl);
        whitelistInput.value = '';

        // Update current page
        chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
          if (tabs[0]) {
            var host = '';
            try { host = new URL(tabs[0].url).hostname; } catch(e) {}
            if (host.includes(domain)) {
              chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleRTL', enabled: false }, function(resp) {
                updateStatus(false);
              });
            }
          }
        });
      }
    });
  });

  whitelistInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') addBtn.click();
  });
});
