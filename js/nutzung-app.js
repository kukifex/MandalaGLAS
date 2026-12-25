/* MandalaGLAS - usage statistics on this device (js/nutzung.js is the same file in all kukifex web apps; kept 1 year, nothing is sent).
     art 'schirm'    was = start | vorlagen | galerie          (time)
     art 'vorlage'   was = name of the pattern      aktiv while it is open; 'fertig', 'gespeichert', 'gedruckt'
     art 'zeichnen'  was = zeichnen                 aktiv; 'gespeichert', 'gedruckt'
     art 'palette'   was = name                     'gewählt' */
(function () {
    var N = window.NUTZUNG, SCHIRM = { start: 'Startbild', vorlagen: 'Auswahl der Fenster', galerie: 'Galerie', zeichnen: 'Selbst zeichnen' };
    function name(art, was) { return SCHIRM[was] || was; }
    MG.nutzung = {
        aktiv: function (art, was) { if (N) { try { N.aktiv(art, was, name(art, was)); } catch (e) { /* statistics never break the app */ } } },
        ereignis: function (art, was, ergebnis) { if (N) { try { N.ereignis(art, was, ergebnis, name(art, was)); } catch (e) { /* ignore */ } } }
    };
    if (!N) { return; }
    N.start('MandalaGLAS', { farbe: '#2a56c8', name: name, arten: { vorlage: 'Fenster', zeichnen: 'Zeichnen', palette: 'Paletten', schirm: 'Auswahl und Galerie' }, bericht: function () { return MG.bericht ? MG.bericht() : {}; } });
    var k = document.getElementById('e-nutzung'); if (k) { k.hidden = false; k.addEventListener('click', function () { document.getElementById('mehr').close(); N.ansicht(true); }); }
})();
