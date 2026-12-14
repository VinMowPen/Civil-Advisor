/* resultados.html
   Lee las respuestas guardadas, aplica las reglas de reglas.js y dibuja el veredicto,
   los pendientes y las tarjetas de trámites con sus botones a los artículos. */
(function () {
    "use strict";
    var G = window.GuiaPC, esc = G.esc, $ = G.$;
    var st = G.load();

    /* Guardas: sin giro vuelve al inicio; sin respuestas básicas vuelve al cuestionario. */
    if (!st.giro) {
        window.location.replace("inicio.html");
        return;
    }
    var ans = st.ans;
    if (!ans.muni || !ans.situacion || ans.m2 === undefined || ans.m2 === "") {
        window.location.replace("cuestionario.html");
        return;
    }

    var giro = st.giro;
    var f = G.facts(giro, ans);
    var list = G.RULES.filter(function (r) {
        return r.when(f);
    });
    var pend = G.HAVE.filter(function (p) {
        return !ans[p[0]] && p[3](f);
    });
    var count = function (g) {
        return list.filter(function (r) {
            return r.g === g;
        }).length;
    };

    var h = '<div class="results">';

    /* Veredicto */
    h += '<section class="verdict" aria-labelledby="h-res"><p class="eyebrow" id="ey"></p>';
    h += '<h2 id="h-res">' + (f.estatal ? "Tu negocio probablemente debe presentar Programa Interno ante la Coordinación Estatal" : "Tu negocio se atiende principalmente con el Ayuntamiento") + "</h2>";
    h += "<ul>" + f.reasons.map(function (r) {
        return "<li>" + esc(r) + "</li>";
    }).join("") + "</ul>";
    h += '<div class="counts"><span><b>' + count(G.GROUPS[0]) + "</b> trámites</span><span><b>" + count(G.GROUPS[1]) + "</b> obligaciones</span><span><b>" + count(G.GROUPS[2]) + "</b> riesgos propios</span><span><b>" + pend.length + "</b> pendientes</span></div>";
    h += '<div class="acts"><a class="btn small" href="cuestionario.html" id="edit">Editar respuestas</a><button class="btn small" id="copy" type="button">Copiar resumen</button><a class="btn small" href="inicio.html">Cambiar de giro</a></div>';
    h += '<textarea class="copybox" id="cb" hidden readonly aria-label="Resumen para copiar"></textarea>';
    h += '<p class="small">Es una estimación con los datos que diste. La autoridad es quien clasifica tu negocio y confirma requisitos, plazos y pagos.</p></section>';

    /* Pendientes */
    h += '<section class="pend" aria-labelledby="h-pend"><h3 id="h-pend">Para ponerte al corriente</h3>';
    if (pend.length) {
        h += '<p class="hint">Lo que dejaste sin marcar como cumplido:</p><ul>' +
            pend.map(function (p) {
                return "<li><span>" + esc(p[1]) + '</span><button class="btn small" type="button" data-go="' + p[2] + '">Ver requisito</button></li>';
            }).join("") + "</ul>";
    } else {
        h += '<p class="good">Marcaste todo como cumplido. Confirma que sigue vigente.</p>';
    }
    h += "</section>";

    /* Tarjetas por grupo */
    G.GROUPS.forEach(function (g) {
        var rs = list.filter(function (r) {
            return r.g === g;
        });
        if (!rs.length) return;
        h += '<section class="group"><header><h2>' + esc(g) + "</h2><p>" + esc(G.GROUP_DESC[g]) + "</p></header>";
        rs.forEach(function (r) {
            var tag = G.ev(r.tag, f);
            var cls = tag === "Alto riesgo" ? " risk" : (tag === "Opcional" || tag === "Debes saber" || tag === "Según tu negocio") ? " info" : "";
            var links = G.ev(r.links, f);
            h += '<article class="rule" id="r-' + r.id + '"><span class="tag' + cls + '">' + esc(tag) + "</span><h3>" + esc(r.title) + "</h3><p>" + esc(r.sum(f)) + "</p>";
            h += "<details><summary>Requisitos y plazos</summary><ul>" + r.pts(f).map(function (p) {
                return "<li>" + esc(p) + "</li>";
            }).join("") + "</ul></details>";
            h += '<div class="links">' + links.map(function (l) {
                return '<a class="btn small" href="' + esc(G.href(l)) + '" target="_blank" rel="noopener noreferrer">' + esc(l.t) + ' <span aria-hidden="true">↗</span></a>';
            }).join("") + "</div></article>";
        });
        h += "</section>";
    });
    h += "</div>";

    $("#resultados").innerHTML = h;
    $("#ey").textContent = (ans.nombre ? ans.nombre + " · " : "") + G.NAMES[giro] + " · " + ans.muni;

    /* "Editar respuestas" vuelve al primer paso */
    $("#edit").addEventListener("click", function () {
        st.step = 0;
        G.save();
    });

    /* Copiar resumen (si el navegador no deja, muestra el texto para copiarlo a mano) */
    $("#copy").addEventListener("click", function () {
        var t = "Guía PC Sonora · " + G.NAMES[giro] + " · " + ans.muni + "\n" +
            (f.estatal ? "Probable: Programa Interno ante la CEPC." : "Probable: trámite municipal.") +
            "\n\nPor atender:\n" + list.map(function (r) {
                return "- " + r.title;
            }).join("\n") +
            (pend.length ? "\n\nPendientes:\n" + pend.map(function (p) {
                return "- " + p[1];
            }).join("\n") : "") +
            "\n\nConfirma con la CEPC (cepc@sonora.gob.mx) o tu Coordinación Municipal.";
        var btn = $("#copy"), cb = $("#cb");

        function fallback() {
            cb.hidden = false;
            cb.value = t;
            cb.focus();
            cb.select();
            btn.textContent = "Selecciona y copia";
        }

        try {
            navigator.clipboard.writeText(t).then(function () {
                btn.textContent = "Copiado";
                setTimeout(function () {
                    btn.textContent = "Copiar resumen";
                }, 2000);
            }, fallback);
        } catch (e) {
            fallback();
        }
    });

    /* Botones "Ver requisito": llevan a la tarjeta y la abren */
    document.querySelectorAll("[data-go]").forEach(function (b) {
        b.addEventListener("click", function () {
            var el = document.getElementById("r-" + b.getAttribute("data-go"));
            if (!el) return;
            el.scrollIntoView({behavior: "smooth", block: "start"});
            var d = el.querySelector("details");
            if (d) d.open = true;
            el.classList.add("flash");
            setTimeout(function () {
                el.classList.remove("flash");
            }, 1600);
        });
    });
})();
