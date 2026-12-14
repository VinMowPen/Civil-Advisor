/* inicio.html
   Dibuja los dos botones grandes (restaurante y abarrotes) y lleva al cuestionario. */
(function () {
    "use strict";
    var G = window.GuiaPC;

    var box = G.$("#picks");
    box.innerHTML = ["rest", "abar"].map(function (g) {
        return '<button type="button" class="pick" data-g="' + g + '">' +
            '<span class="art">' + G.ART[g] + "</span>" +
            '<span class="txt"><span class="name">' + G.NAMES[g] + "</span>" +
            '<span class="sub">' + G.SUBS[g] + "</span>" +
            '<span class="go">Empezar el cuestionario <span aria-hidden="true">→</span></span></span></button>';
    }).join("");

    G.load();
    box.addEventListener("click", function (e) {
        var b = e.target.closest(".pick");
        if (!b) return;
        G.setGiro(b.getAttribute("data-g"));
        window.location.href = "cuestionario.html";
    });
})();
