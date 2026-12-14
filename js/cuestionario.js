/* cuestionario.html
   Muestra un paso a la vez, valida los campos obligatorios y guarda cada respuesta
   para que resultados.html las lea. */
(function () {
    "use strict";
    var G = window.GuiaPC, esc = G.esc, $ = G.$;
    var st = G.load();

    /* Sin giro elegido no hay cuestionario: vuelve al inicio. */
    if (!st.giro) {
        window.location.replace("inicio.html");
        return;
    }
    var ans = st.ans;

    function aforoText() {
        var m2 = +ans.m2 || 0, emp = +ans.emp || 0, cli = +ans.cli || 0, tot = emp + cli;
        var msg = "Aforo estimado: <b>" + tot + "</b> personas.";
        if (tot >= 50) msg += " Con 50 o más la ley lo considera afluencia masiva.";
        else if (m2 >= 50) msg += " Aunque estés bajo 50, la ley también mide capacidad a razón de 1 persona por m²; con " + m2 + " m² podrías quedar como afluencia masiva.";
        else msg += " Estás por debajo del umbral de 50 personas y de 50 m².";
        return msg;
    }

    function render() {
        var steps = G.getSteps(st.giro);
        if (st.step >= steps.length) st.step = steps.length - 1;
        if (st.step < 0) st.step = 0;
        var step = st.step, cur = steps[step];

        var h = '<div class="quiz"><ol class="steps" aria-label="Avance">';
        steps.forEach(function (s, i) {
            h += '<li class="' + (i === step ? "on" : i < step ? "done" : "") + '"' + (i === step ? ' aria-current="step"' : "") + ">" + (i + 1) + ". " + esc(s.name) + "</li>";
        });
        h += '</ol><form class="card" id="qform" novalidate><p class="eyebrow">' + esc(G.NAMES[st.giro]) + "</p><h2>" + esc(cur.title) + '</h2><p class="lead">' + esc(cur.intro) + '</p><div class="fields">';

        cur.fields.forEach(function (f, fi) {
            var id = "f" + step + "_" + fi;
            if (f.t === "aforo") {
                h += '<div class="aforo" id="aforo">' + aforoText() + "</div>";
            } else if (f.t === "text") {
                h += '<div class="field"><label for="' + id + '">' + esc(f.label) + '</label><input type="text" id="' + id + '" data-k="' + f.id + '" placeholder="' + esc(f.ph || "") + '" maxlength="80" autocomplete="off" value="' + esc(ans[f.id] || "") + '"></div>';
            } else if (f.t === "select") {
                h += '<div class="field"><label for="' + id + '">' + esc(f.label) + '</label><select id="' + id + '" data-k="' + f.id + '"><option value="">Elige tu municipio</option>' +
                    f.opts.map(function (o) {
                        return '<option value="' + esc(o) + '"' + (ans[f.id] === o ? " selected" : "") + ">" + esc(o) + "</option>";
                    }).join("") +
                    "</select>" + (f.hint ? '<span class="hint">' + esc(f.hint) + "</span>" : "") + '<span class="err" data-e="' + f.id + '" role="alert"></span></div>';
            } else if (f.t === "number") {
                h += '<div class="field"><label for="' + id + '">' + esc(f.label) + '</label><input type="number" inputmode="numeric" min="' + f.min + '" step="1" id="' + id + '" data-k="' + f.id + '" value="' + (ans[f.id] !== undefined ? esc(ans[f.id]) : "") + '">' +
                    (f.hint ? '<span class="hint">' + esc(f.hint) + "</span>" : "") + '<span class="err" data-e="' + f.id + '" role="alert"></span></div>';
            } else if (f.t === "radio") {
                h += '<fieldset class="field"><legend>' + esc(f.label) + '</legend><div class="opts">' +
                    f.opts.map(function (o) {
                        return '<label class="opt"><input type="radio" name="' + f.id + '" value="' + o[0] + '"' + (ans[f.id] === o[0] ? " checked" : "") + "><span>" + esc(o[1]) + (o[2] ? "<small>" + esc(o[2]) + "</small>" : "") + "</span></label>";
                    }).join("") + '</div><span class="err" data-e="' + f.id + '" role="alert"></span></fieldset>';
            } else if (f.t === "checks") {
                h += '<fieldset class="field"><legend>' + esc(f.label) + '</legend><div class="opts">' +
                    f.items.map(function (it) {
                        return '<label class="opt"><input type="checkbox" data-c="' + it[0] + '"' + (ans[it[0]] ? " checked" : "") + "><span>" + esc(it[1]) + (it[2] ? "<small>" + esc(it[2]) + "</small>" : "") + "</span></label>";
                    }).join("") + "</div></fieldset>";
            }
        });

        h += '</div><div class="nav"><button type="button" class="btn" id="back">' + (step === 0 ? "Cambiar de giro" : "Atrás") + '</button>' +
            '<button type="submit" class="btn solid">' + (step === steps.length - 1 ? "Ver mis requisitos" : "Siguiente") + "</button></div></form></div>";
        $("#quiz").innerHTML = h;

        var form = $("#qform");

        form.addEventListener("input", function (e) {
            var t = e.target, k = t.getAttribute("data-k");
            if (!k) return;
            ans[k] = t.value;
            G.save();
            var a = $("#aforo");
            if (a) a.innerHTML = aforoText();
        });

        form.addEventListener("change", function (e) {
            var t = e.target;
            if (t.type === "radio") ans[t.name] = t.value;
            else if (t.type === "checkbox") ans[t.getAttribute("data-c")] = t.checked;
            else if (t.tagName === "SELECT") ans[t.getAttribute("data-k")] = t.value;
            G.save();
        });

        $("#back").addEventListener("click", function () {
            if (step === 0) {
                window.location.href = "inicio.html";
                return;
            }
            st.step--;
            G.save();
            render();
            window.scrollTo(0, 0);
        });

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var ok = true, first = null;
            cur.fields.forEach(function (f) {
                if (!f.req) return;
                var v = ans[f.id], bad = false, msg = "";
                if (f.t === "number") {
                    bad = (v === undefined || v === "" || isNaN(+v) || +v < f.min);
                    msg = f.min > 0 ? "Escribe un número mayor a cero." : "Escribe un número (puede ser 0).";
                } else {
                    bad = !v;
                    msg = f.t === "select" ? "Elige tu municipio." : "Elige una opción.";
                }
                var el = form.querySelector('[data-e="' + f.id + '"]');
                if (el) el.textContent = bad ? msg : "";
                if (bad) {
                    ok = false;
                    if (!first) first = el;
                }
            });
            if (!ok) {
                if (first) first.scrollIntoView({block: "center"});
                return;
            }
            if (step < steps.length - 1) {
                st.step++;
                G.save();
                render();
                window.scrollTo(0, 0);
            } else {
                G.save();
                window.location.href = "resultados.html";
            }
        });
    }

    render();
})();
