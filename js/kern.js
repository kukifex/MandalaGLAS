/* kern.js - version and small helpers */
window.MG = {
    VERSION: '1.3.0',
    frage: new URLSearchParams(location.search),
    lies: function (k, sonst) { try { var v = JSON.parse(localStorage.getItem('mandalaglas-' + k)); return v === null ? sonst : v; } catch (e) { return sonst; } },
    merke: function (k, v) { try { localStorage.setItem('mandalaglas-' + k, JSON.stringify(v)); } catch (e) { /* private mode: nothing is kept */ } },
    fehler: []
};
window.addEventListener('error', function (e) { MG.fehler.push(String(e.message || e.type)); });
window.addEventListener('unhandledrejection', function (e) { MG.fehler.push(String(e.reason && e.reason.message || e.reason)); });
