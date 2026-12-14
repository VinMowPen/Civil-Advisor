/* utilidades compartidas por las tres páginas.
   Expone todo en window.GuiaPC: fuentes oficiales, ilustraciones, textos y el estado
   del cuestionario, que viaja entre páginas con sessionStorage. */
(function () {
    "use strict";
    var G = (window.GuiaPC = window.GuiaPC || {});

    /* ---------- Fuentes oficiales (cada regla apunta a una de estas) ---------- */
    G.SRC = {
        reglamento: {
            u: "https://ism.sonora.gob.mx/images/2020CCV44I-1-41.pdf",
            n: "Reglamento de la Ley de Protección Civil para el Estado de Sonora"
        },
        ley: {
            u: "https://proteccioncivil.sonora.gob.mx/images/123/LEY%20DE%20PROTECCION%20CIVIL%20PARA%20EL%20ESTADO%20DE%20SONORA.pdf",
            n: "Ley 282 de Protección Civil para el Estado de Sonora"
        },
        terminos: {
            u: "https://proteccioncivil.sonora.gob.mx/images/123/PIPC---Programa-Interno-de-Proteccin-Civil------Parte-I.pdf",
            n: "Términos de Referencia del Programa Interno"
        },
        portal: {
            u: "https://proteccioncivil.sonora.gob.mx",
            n: "Portal de la Coordinación Estatal de Protección Civil"
        },
        revalida: {
            u: "https://rets.sonora.gob.mx/ArchivosTramitesServicios/SON-CEPC-88-0280-AC/CartaCompromiso/20230126114003-%20carta-compromiso-.pdf",
            n: "Carta compromiso de revalidación"
        },
        inspec: {
            u: "https://boletinoficial.sonora.gob.mx/boletin.php?id=336",
            n: "Programa Anual de Inspecciones 2026"
        },
        hermosillo: {
            u: "https://www.elimparcial.com/son/hermosillo/2025/10/20/opera-90-de-comercios-en-hermosillo-de-forma-irregular-ayuntamiento/",
            n: "Nota sobre trámites de comercios en Hermosillo"
        }
    };

    /* Enlace a un artículo: PDF + número de página (l = {s: fuente, p: página}) */
    G.href = function (l) {
        var s = G.SRC[l.s];
        return s.u + (l.p ? "#page=" + l.p : "");
    };

    G.esc = function (s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c];
        });
    };
    G.$ = function (s) {
        return document.querySelector(s);
    };

    /* ---------- Giros ---------- */
    G.NAMES = {rest: "Restaurante", abar: "Tienda de abarrotes"};
    G.SUBS = {
        rest: "Restaurantes, fondas, taquerías, cafeterías y cocinas con servicio de comedor.",
        abar: "Tiendas de abarrotes, misceláneas y tiendas de barrio, con o sin bodega."
    };

    /* ---------- Ilustraciones (los colores salen de las variables de css/styles.css) ---------- */
    function awning(x, y, w, n, h, a, b) {
        var sw = w / n, out = "", i, j;
        for (i = 0; i < n; i++) {
            out += '<rect class="' + (i % 2 ? b : a) + '" x="' + (x + i * sw) + '" y="' + y + '" width="' + (sw + 0.5) + '" height="' + h + '"/>';
        }
        for (j = 0; j < n; j++) {
            out += '<circle class="' + (j % 2 ? b : a) + '" cx="' + (x + sw / 2 + j * sw) + '" cy="' + (y + h) + '" r="' + (sw / 2) + '"/>';
        }
        return out;
    }

    G.ART = {
        rest:
            '<svg viewBox="0 0 360 220" role="img" aria-label="Fachada de un restaurante con toldo a rayas">' +
            '<rect class="s-ground" x="0" y="198" width="360" height="22"/>' +
            '<rect class="s-wall" x="48" y="64" width="264" height="136"/>' +
            '<rect class="s-deep" x="118" y="20" width="124" height="36" rx="4"/>' +
            '<circle class="s-cream" cx="150" cy="38" r="10"/><circle class="s-deep" cx="150" cy="38" r="6"/>' +
            '<rect class="s-cream" x="170" y="31" width="58" height="4" rx="2"/><rect class="s-cream" x="170" y="41" width="40" height="4" rx="2"/>' +
            awning(48, 64, 264, 8, 32, "s-red", "s-cream") +
            '<rect class="s-glass" x="66" y="124" width="112" height="66"/>' +
            '<line class="s-line" x1="122" y1="124" x2="122" y2="136"/><path class="s-deep" d="M112 136h20l5 10h-30z"/>' +
            '<rect class="s-deep" x="88" y="164" width="68" height="5"/><rect class="s-deep" x="119" y="169" width="6" height="21"/>' +
            '<ellipse class="s-tan" cx="104" cy="161" rx="10" ry="3"/><ellipse class="s-tan" cx="140" cy="161" rx="10" ry="3"/>' +
            '<rect class="s-red" x="76" y="166" width="8" height="24"/><rect class="s-red" x="160" y="166" width="8" height="24"/>' +
            '<rect class="s-deep" x="204" y="124" width="68" height="76"/><rect class="s-glass" x="214" y="134" width="48" height="38"/>' +
            '<circle class="s-tan" cx="262" cy="170" r="3"/>' +
            '<ellipse class="s-deep" cx="296" cy="192" rx="12" ry="6"/><circle class="s-ok" cx="296" cy="176" r="13"/>' +
            "</svg>",
        abar:
            '<svg viewBox="0 0 360 220" role="img" aria-label="Fachada de una tienda de abarrotes con toldo y estantes">' +
            '<rect class="s-ground" x="0" y="198" width="360" height="22"/>' +
            '<rect class="s-wall" x="40" y="64" width="280" height="136"/>' +
            '<rect class="s-deep" x="108" y="16" width="144" height="38" rx="4"/>' +
            '<text x="180" y="41" text-anchor="middle" class="s-txt" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="16" letter-spacing="2">ABARROTES</text>' +
            awning(40, 64, 280, 8, 30, "s-red", "s-cream") +
            '<rect class="s-glass" x="58" y="122" width="150" height="70"/>' +
            '<rect class="s-deep" x="58" y="144" width="150" height="3"/><rect class="s-deep" x="58" y="168" width="150" height="3"/>' +
            '<rect class="s-red" x="64" y="128" width="16" height="16"/><rect class="s-tan" x="84" y="130" width="14" height="14"/><rect class="s-deep" x="102" y="126" width="12" height="18"/><rect class="s-red" x="118" y="132" width="20" height="12"/><rect class="s-tan" x="142" y="128" width="16" height="16"/><rect class="s-red" x="164" y="130" width="14" height="14"/><rect class="s-deep" x="182" y="134" width="20" height="10"/>' +
            '<rect class="s-tan" x="64" y="152" width="22" height="16"/><rect class="s-red" x="92" y="150" width="14" height="18"/><rect class="s-deep" x="112" y="154" width="22" height="14"/><rect class="s-tan" x="140" y="150" width="16" height="18"/><rect class="s-red" x="162" y="152" width="26" height="16"/>' +
            '<rect class="s-red" x="64" y="176" width="26" height="14"/><rect class="s-tan" x="96" y="174" width="18" height="16"/><rect class="s-deep" x="120" y="178" width="22" height="12"/><rect class="s-red" x="148" y="174" width="20" height="16"/><rect class="s-tan" x="174" y="176" width="26" height="14"/>' +
            '<rect class="s-deep" x="228" y="122" width="62" height="78"/><rect class="s-glass" x="238" y="132" width="42" height="34"/>' +
            '<rect class="s-cream" x="244" y="174" width="30" height="12" rx="2"/><circle class="s-tan" cx="282" cy="184" r="3"/>' +
            '<rect class="s-tan" x="296" y="170" width="38" height="28"/><circle class="s-red" cx="306" cy="168" r="6"/><circle class="s-ok" cx="320" cy="168" r="6"/><circle class="s-red" cx="313" cy="162" r="6"/>' +
            "</svg>"
    };

    /* ---------- Estado del cuestionario (viaja entre páginas) ---------- */
    var KEY = "guiaPcSonora.v1";
    G.state = {giro: null, ans: {}, step: 0};

    G.load = function () {
        try {
            var raw = sessionStorage.getItem(KEY);
            if (raw) {
                var s = JSON.parse(raw);
                if (s && typeof s === "object") {
                    G.state.giro = s.giro === "rest" || s.giro === "abar" ? s.giro : null;
                    G.state.ans = s.ans && typeof s.ans === "object" ? s.ans : {};
                    G.state.step = +s.step || 0;
                }
            }
        } catch (e) { /* sin almacenamiento: el estado solo vive en esta página */
        }
        return G.state;
    };

    G.save = function () {
        try {
            sessionStorage.setItem(KEY, JSON.stringify(G.state));
        } catch (e) { /* igual */
        }
    };

    /* Cambia el giro; si es otro distinto al anterior, borra las respuestas. */
    G.setGiro = function (g) {
        if (G.state.giro !== g) {
            G.state.giro = g;
            G.state.ans = {};
        }
        G.state.step = 0;
        G.save();
    };
})();
