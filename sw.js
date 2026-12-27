/* MandalaGLAS - sw.js: offline. Program files are stored at installation, a new version replaces them. Pictures, models and libraries (GROSS)
   have a checksum: they come after the start and stay until exactly that file changes.
   VERSION, STAND and the list are written by tools\Update-Dateilisten.ps1 - do not edit by hand. */
var VERSION = '1.3.0';
var STAND = '2b6a8688e3';
var KERN = 'mandalaglas-' + VERSION + '-' + STAND;
var LAGER = 'mandalaglas-gross';
var GROSS = {
    /* GROSS-ANFANG */
    'img/app-180.png': 'f9ae06e5',
    'img/app-192.png': '1059d7e0',
    'img/app-512.png': 'cee39227',
    'img/app-maske-512.png': 'c2f2cc54',
    'img/glas-gewellt.webp': '3ddb00f3',
    'img/glas-hammer.webp': '48c756cf',
    'img/glas-iris.webp': 'e44d2763',
    'img/glas-klar.webp': 'f20ae5ea',
    'img/glas-opal.webp': 'f5c94320'
    /* GROSS-ENDE */
};
var LISTE = [
    /* LISTE-ANFANG */
    './',
    'css/app.css',
    'js/atelier.js',
    'js/bilder.js',
    'js/farbraum.js',
    'js/figur.js',
    'js/formen.js',
    'js/frisch.js',
    'js/glas.js',
    'js/kern.js',
    'js/klang.js',
    'js/muster.js',
    'js/nutzung-app.js',
    'js/nutzung.js',
    'js/paletten.js',
    'js/speicher.js',
    'js/start.js',
    'js/unendlich.js',
    'js/vorlagen.js',
    'js/zauber.js',
    'js/zeichnung.js',
    'kukifex.json',
    'manifest.webmanifest'
    /* LISTE-ENDE */
];

self.addEventListener('install', function (ev) {
    ev.waitUntil(caches.open(KERN).then(function (c) { return c.addAll(LISTE.map(function (u) { return new Request(u, { cache: 'reload' }); }));   // past the browser cache: never mix files of two versions
    }).then(function () { return self.skipWaiting(); }));
});
// after the start: fetch the big files that are missing, drop those that no longer belong to this version
function adresse(n) { return new URL(n + '?h=' + GROSS[n], self.registration.scope).href; }
// The page asks for one missing file at a time (js/start.js) and stops as soon as a new version is announced: the browser puts a new
// worker off while the old one is busy, and all big files in one go would keep it busy for a long time.
self.addEventListener('message', function (ev) {
    if (ev.data === 'nachladen') { ev.waitUntil(aufraeumen()); }
    if (ev.data === 'eine') { ev.waitUntil(eineHolen().catch(function () { return -1; }).then(function (rest) { if (ev.ports[0]) { ev.ports[0].postMessage(rest); } })); }
});
function aufraeumen() {
    var soll = Object.keys(GROSS).map(adresse);
    return caches.open(LAGER).then(function (c) { return c.keys().then(function (da) { return Promise.all(da.filter(function (r) { return soll.indexOf(r.url) < 0; }).map(function (r) { return c.delete(r); })); }); }).catch(function () { /* next time */ });
}
function eineHolen() {      // -> number of files still missing
    return caches.open(LAGER).then(function (c) { return c.keys().then(function (da) {
        var hat = da.map(function (r) { return r.url; }), fehlt = Object.keys(GROSS).map(adresse).filter(function (u) { return hat.indexOf(u) < 0; });
        return fehlt.length ? c.add(fehlt[0]).then(function () { return fehlt.length - 1; }) : 0;
    }); });
}
self.addEventListener('activate', function (ev) {
    var gabAlte = false;
    ev.waitUntil(caches.keys().then(function (namen) {
        return Promise.all(namen.map(function (n) {
            if (n !== KERN && n !== LAGER && n.indexOf('mandalaglas-') === 0) { gabAlte = true; return caches.delete(n); }
        }));
    }).then(function () { return self.clients.claim(); }).then(function () { return gabAlte ? alteSeiten() : null; }));
});
// Pages of versions before frisch.js do not know how to renew themselves: whoever does not answer is loaded again, once.
function alteSeiten() {
    return self.clients.matchAll({ type: 'window' }).then(function (l) {
        return Promise.all(l.map(function (s) {
            return new Promise(function (ok) {
                var k = new MessageChannel(), uhr = setTimeout(function () { try { if (s.navigate) { s.navigate(s.url).catch(function () { /* next start */ }); } } catch (e) { /* next start */ } ok(); }, 1500);
                k.port1.onmessage = function () { clearTimeout(uhr); ok(); };
                s.postMessage({ frisch: 'neu' }, [k.port2]);
            });
        }));
    });
}
self.addEventListener('fetch', function (ev) {
    var anfrage = ev.request;
    if (anfrage.method !== 'GET') { return; }
    var url = new URL(anfrage.url);
    if (url.origin !== self.location.origin || /\/sw\.js$/.test(url.pathname)) { return; }      // sw.js = the question for a new version
    var name = decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length));
    if (GROSS[name]) {
        var u = adresse(name);
        ev.respondWith(caches.open(LAGER).then(function (c) { return c.match(u).then(function (t) { return t || fetch(u).then(function (a) { if (a.status === 200) { c.put(u, a.clone()); } return a; }); }); }));
        return;
    }
    ev.respondWith(caches.match(anfrage, { ignoreSearch: true }).then(function (treffer) {
        if (treffer) { return treffer; }
        return fetch(anfrage).then(function (antwort) {
            if (antwort && antwort.status === 200 && antwort.type === 'basic') {
                var kopie = antwort.clone();
                caches.open(KERN).then(function (c) { c.put(anfrage, kopie); });
            }
            return antwort;
        });
    }));
});
