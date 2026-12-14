/* preguntas del cuestionario y motor de reglas.
   Aquí se agregan o cambian trámites: cada regla en RULES dice cuándo aplica (when),
   qué resume (sum), qué requisitos lista (pts) y a qué artículos enlaza (links).
   Las páginas de "Fuentes" salen de GuiaPC.SRC en comun.js. */
(function () {
    "use strict";
    var G = window.GuiaPC;

    /* ---------- Preguntas ---------- */
    G.MUNIS = ["Hermosillo", "Cajeme (Cd. Obregón)", "Nogales", "San Luis Río Colorado", "Navojoa", "Guaymas", "Caborca", "Agua Prieta", "Otro municipio de Sonora"];

    G.getSteps = function (g) {
        var rest = g === "rest";
        var s = [];

        s.push({
            id: "negocio", name: "Negocio", title: "Tu negocio", intro: "Empecemos por lo básico.", fields: [
                {
                    id: "nombre",
                    t: "text",
                    label: "Nombre del negocio (opcional)",
                    ph: rest ? "Ej. Taquería Los Arcos" : "Ej. Abarrotes La Esperanza"
                },
                {
                    id: "muni",
                    t: "select",
                    req: 1,
                    label: "Municipio",
                    opts: G.MUNIS,
                    hint: "Los ayuntamientos tienen sus propios requisitos de dictamen."
                },
                {
                    id: "situacion", t: "radio", req: 1, label: "¿En qué situación estás?", opts: [
                        ["opera", "Ya opero", "Tengo el negocio funcionando."],
                        ["abrir", "Voy a abrir o abrí hace poco", "Todavía no cumplo 60 días de operación."],
                        ["cambio", "Cambio de giro o de domicilio", "Mudanza o nueva actividad."],
                        ["remodelar", "Voy a construir o remodelar la estructura", "Obra que afecta muros, losas o columnas."]
                    ]
                }
            ]
        });

        s.push({
            id: "tamano",
            name: "Tamaño",
            title: "Tamaño y personas",
            intro: "La ley mide la afluencia masiva en personas (clientes y personal) y por el tamaño del local.",
            fields: [
                {
                    id: "m2",
                    t: "number",
                    req: 1,
                    min: 1,
                    label: "Superficie construida del local (m²)",
                    hint: rest ? "Suma comedor, cocina, bodega y áreas cerradas." : "Suma piso de venta, bodega y áreas cerradas."
                },
                {
                    id: "emp",
                    t: "number",
                    req: 1,
                    min: 0,
                    label: "Personas que trabajan en el turno más grande",
                    hint: "Incluye dueños y familiares que trabajan."
                },
                {
                    id: "cli",
                    t: "number",
                    req: 1,
                    min: 0,
                    label: rest ? "Comensales que caben al mismo tiempo" : "Clientes que caben al mismo tiempo en la tienda",
                    hint: rest ? "Cuenta mesas, barra y terraza." : "Una estimación de los que pueden estar dentro a la vez."
                },
                {t: "aforo"}
            ]
        });

        var checks = rest ? [
            ["freidoras", "Freidoras, planchas o parrillas con grasa o aceite"],
            ["carbon", "Asador de carbón o leña, o horno de leña"],
            ["campana", "Campana y ducto de extracción en la cocina"],
            ["generador", "Planta eléctrica o generador"],
            ["inflam", "Almaceno líquidos inflamables en cantidad", "Solventes, combustibles o alcohol industrial, más allá de lo mínimo para cocinar."],
            ["mercado", "Mi local está dentro de un mercado o centro comercial"]
        ] : [
            ["gasventa", "Vendo gas LP en cilindros"],
            ["pirot", "Vendo pirotecnia o cohetes"],
            ["inflam", "Vendo o almaceno solventes, thinner, gasolina o agroquímicos"],
            ["bodega", "Tengo bodega o almacén grande de mercancía"],
            ["generador", "Planta eléctrica o generador"],
            ["mercado", "Mi local está dentro de un mercado o centro comercial"]
        ];
        var f3 = [
            {
                id: "gas", t: "radio", req: 1, label: "¿Qué gas usas en el local?", opts: [
                    ["none", "No uso gas", ""], ["cil", "Cilindros portátiles", ""], ["est", "Tanque estacionario", ""], ["nat", "Gas natural por tubería", ""]
                ]
            },
            {t: "checks", label: "Marca lo que aplique", items: checks}
        ];
        if (rest) {
            f3.push({
                id: "eventos", t: "radio", req: 1, label: "¿Haces eventos, banquetes o música en vivo?", opts: [
                    ["no", "No, solo servicio normal", ""], ["si", "Sí, de vez en cuando o seguido", "Eventos distintos a tu servicio diario."]
                ]
            });
        }
        s.push({
            id: "inst",
            name: "Instalaciones",
            title: "Instalaciones y riesgos",
            intro: "Esto define si tu negocio se trata como de mayor riesgo.",
            fields: f3
        });

        s.push({
            id: "have",
            name: "Lo que ya tienes",
            title: "Lo que ya tienes en regla",
            intro: "Marca lo que ya cumples. Lo que dejes sin marcar aparecerá como pendiente en tus resultados.",
            fields: [
                {
                    t: "checks", label: "Ya cuento con", items: [
                        ["h_pi", "Programa Interno de Protección Civil vigente"],
                        ["h_dict", "Dictamen o visto bueno de Protección Civil municipal vigente"],
                        ["h_ext", "Extintores visibles, con mantenimiento vigente"],
                        ["h_bot", "Botiquín de primeros auxilios al alcance"],
                        ["h_senal", "Señalización, rutas de evacuación y salidas despejadas"],
                        ["h_cap", "Personal capacitado en el último año"],
                        ["h_sim", "Simulacro realizado en los últimos seis meses"],
                        ["h_seg", "Seguro de responsabilidad civil"],
                        ["h_uic", "Unidad Interna y brigadas designadas"]
                    ]
                }
            ]
        });
        return s;
    };

    /* ---------- Hechos derivados de las respuestas ---------- */
    G.facts = function (giro, ans) {
        var f = {g: giro, a: ans, muni: ans.muni || "tu municipio", sit: ans.situacion};
        f.m2 = +ans.m2 || 0;
        f.emp = +ans.emp || 0;
        f.cli = +ans.cli || 0;
        f.aforo = f.emp + f.cli;
        f.gas = ans.gas || "none";
        f.masiva = f.aforo >= 50 || f.m2 >= 50;
        f.alto = f.gas === "est" || !!ans.inflam || !!ans.pirot || !!ans.gasventa;
        f.bodega = !!ans.bodega || !!ans.mercado;
        f.estatal = f.masiva || f.m2 > 1500 || f.alto || f.bodega;
        f.reasons = [];
        if (f.aforo >= 50) f.reasons.push("Aforo estimado de " + f.aforo + " personas (clientes y personal): la ley considera afluencia masiva desde 50 (Ley Art. 2-I, Reglamento Art. 51).");
        else if (f.m2 >= 50) f.reasons.push("Con " + f.m2 + " m² la capacidad dimensional, a 1 persona por m², llega a 50 o más: afluencia masiva (Reglamento Art. 51).");
        if (f.m2 > 1500) f.reasons.push("Más de 1,500 m² de construcción: queda en el ámbito de inspección de la Coordinación Estatal (Ley Art. 24-XIX-q).");
        if (f.alto) f.reasons.push("Manejas gas en tanque estacionario, venta de cilindros, inflamables o pirotecnia: se considera alto riesgo (Reglamento Art. 66).");
        if (f.bodega) f.reasons.push("Bodega grande o local dentro de mercado o centro comercial: giros listados para inspección estatal (Ley Art. 24-XIX-j).");
        if (!f.estatal) f.reasons.push("Estás bajo 50 personas y 50 m², sin gas estacionario ni inflamables: el trámite principal parece ser municipal (Ley Art. 8-XI).");
        return f;
    };

    /* ---------- Reglas ---------- */
    var G_TRAM = "Trámites con la autoridad";
    var G_OBL = "Obligaciones dentro de tu negocio";
    var G_RIE = "Riesgos propios de tu negocio";
    var G_INF = "Debes saber";
    G.GROUPS = [G_TRAM, G_OBL, G_RIE, G_INF];
    G.GROUP_DESC = {};
    G.GROUP_DESC[G_TRAM] = "Gestiones ante la Coordinación Estatal o el Ayuntamiento.";
    G.GROUP_DESC[G_OBL] = "Lo que debes tener y mantener funcionando todos los días.";
    G.GROUP_DESC[G_RIE] = "Surgen de lo que contestaste sobre gas, cocina y almacenamiento.";
    G.GROUP_DESC[G_INF] = "Cómo se vigila el cumplimiento.";

    G.RULES = [
        {
            id: "pi", g: G_TRAM, tag: "Trámite", when: function (f) {
                return f.estatal;
            },
            title: "Programa Interno de Protección Civil",
            sum: function () {
                return "Es el documento que organiza cómo previene y responde tu negocio ante una emergencia. Se presenta ante la Coordinación Estatal de Protección Civil (CEPC) para su dictamen y se revalida cada año.";
            },
            pts: function () {
                return [
                    "Se compone de tres subprogramas (prevención, auxilio y recuperación) y dos planes (de contingencias y de continuidad de operaciones).",
                    "Se entrega en original y copia, impreso y en medio electrónico, con firma del representante legal o propietario y el comprobante de pago de derechos del año.",
                    "Debe seguir los Términos de Referencia vigentes de la CEPC.",
                    "La CEPC responde en 45 días hábiles. Si hay observaciones, tienes 7 días hábiles para solventarlas. Sin respuesta, o sin cumplir todos los requisitos, la resolución se entiende negativa.",
                    "Su vigencia es por año fiscal, del 1 de enero al 31 de diciembre."];
            },
            links: [{s: "reglamento", p: 11, t: "Art. 19 · contenido"}, {
                s: "reglamento",
                p: 14,
                t: "Arts. 25 y 26 · entrega y plazos"
            }, {s: "terminos", t: "Términos de Referencia"}, {
                s: "ley",
                p: 26,
                t: "Ley Art. 24-XIX · quién inspecciona"
            }]
        },

        {
            id: "muni", g: G_TRAM, tag: "Trámite", when: function () {
                return true;
            },
            title: "Dictamen de Protección Civil del Ayuntamiento",
            sum: function (f) {
                return "Los ayuntamientos inspeccionan negocios y pueden dictaminar programas internos dentro de su competencia. " + (f.muni === "Hermosillo" ? "En Hermosillo, el Ayuntamiento reporta que a muchos comercios les falta el dictamen de Protección Civil Municipal y el dictamen de seguridad de dispositivos contra incendios." : "Los requisitos, costos y formatos cambian por municipio.");
            },
            pts: function (f) {
                return [
                    "Pregunta en la Coordinación Municipal de " + f.muni + " qué piden para tu giro y si el dictamen es requisito de tu licencia de funcionamiento.",
                    "Lleva extintores, señalización y constancias de capacitación al día antes de la visita.",
                    f.estatal ? "Aunque tu Programa Interno va a la CEPC, el municipio puede verificar tu local dentro de su ámbito." : "Con los datos que diste, el trámite principal parece ser el municipal."];
            },
            links: function (f) {
                var l = [{s: "ley", p: 19, t: "Ley Art. 8 · atribuciones del Ayuntamiento"}];
                if (f.muni === "Hermosillo") l.push({s: "hermosillo", t: "Nota sobre Hermosillo"});
                return l;
            }
        },

        {
            id: "pi60", g: G_TRAM, tag: "Trámite con plazo", when: function (f) {
                return f.estatal && f.sit === "abrir";
            },
            title: "Primer Programa Interno: 60 días naturales",
            sum: function () {
                return "Los negocios nuevos que requieren Programa Interno deben presentarlo dentro de los 60 días naturales posteriores a su apertura o inicio de operaciones, con copia simple de su licencia de funcionamiento.";
            },
            pts: function () {
                return ["Cuenta los 60 días desde que abres, no desde que lo decides.", "Reúne antes la licencia de funcionamiento, el comprobante de pago y la firma del responsable."];
            },
            links: [{s: "reglamento", p: 14, t: "Art. 25"}]
        },

        {
            id: "reval", g: G_TRAM, tag: "Trámite anual", when: function (f) {
                return f.estatal && f.sit === "opera";
            },
            title: "Revalidación anual del Programa Interno",
            sum: function () {
                return "Se presenta ante la CEPC en enero y febrero del año siguiente al fin de la vigencia. Revisa que todo siga igual que cuando hiciste tu programa.";
            },
            pts: function () {
                return [
                    "Modificaciones en los numerales y anexos de los Términos de Referencia.",
                    "Acreditación de capacitaciones y calendario de actividades.",
                    "Nuevos peligros internos y externos con sus medidas de mitigación.",
                    "Seguro de responsabilidad civil, programa de mantenimiento y póliza de mantenimiento de extintores.",
                    "Acreditación de simulacros y comprobante de pago del año.",
                    "Cada tercer año el programa se presenta completo, en copia simple."];
            },
            links: [{s: "reglamento", p: 12, t: "Art. 20 · fechas"}, {
                s: "reglamento",
                p: 13,
                t: "Art. 22 · requisitos"
            }, {s: "revalida", t: "Carta compromiso (RETS)"}]
        },

        {
            id: "cambio", g: G_TRAM, tag: "Trámite", when: function (f) {
                return f.sit === "cambio";
            },
            title: "Nuevo Programa Interno por cambio de giro o domicilio",
            sum: function () {
                return "Si ya estás obligado a tener Programa Interno y cambias de giro o de domicilio, debes presentarlo de nuevo ante la CEPC. Lo mismo si tu revalidación no fue aprobada o venció, o si lo presentado no coincide con lo que encuentra la inspección.";
            },
            pts: function () {
                return ["El programa se actualiza también cuando cambia la tecnología usada o el inmueble tiene modificaciones sustanciales."];
            },
            links: [{s: "reglamento", p: 14, t: "Art. 27 · cuándo se presenta de nuevo"}, {
                s: "reglamento",
                p: 13,
                t: "Art. 22-V · actualización"
            }]
        },

        {
            id: "diag", g: G_TRAM, tag: "Trámite", when: function (f) {
                return f.sit === "remodelar";
            },
            title: "Diagnóstico de Riesgo o aviso por obra",
            sum: function () {
                return "Para construir inmuebles de los que la ley obliga a tener Programa Interno se presenta un Diagnóstico de Riesgo ante la CEPC. En remodelaciones, solo las que afectan la estructura lo requieren; las menores o interiores solo piden un aviso a la Coordinación Estatal.";
            },
            pts: function () {
                return [
                    "La CEPC responde en máximo 45 días hábiles.",
                    "Si hay observaciones, tienes 30 días hábiles para responder y hasta dos oportunidades para solventarlas.",
                    "Las cartas de corresponsabilidad se presentan en original con firma autógrafa y en digital."];
            },
            links: [{s: "reglamento", p: 17, t: "Arts. 38 a 42"}, {
                s: "reglamento",
                p: 18,
                t: "Art. 43 · remodelaciones"
            }]
        },

        {
            id: "eventos", g: G_TRAM, tag: "Trámite por evento", when: function (f) {
                return f.a.eventos === "si";
            },
            title: "Eventos distintos a los de tu Programa Interno",
            sum: function () {
                return "Si haces eventos o actividades distintas a las declaradas en tu Programa Interno (banquetes, música en vivo, eventos privados), presenta la documentación de las modificaciones al menos cinco días hábiles antes, con las características de un Programa Especial.";
            },
            pts: function () {
                return [
                    "Eventos masivos abiertos y temporales: el Programa Especial se presenta con cinco días hábiles de anticipación y pago de derechos.",
                    "Si hay templetes, pantallas, planta eléctrica o gas, se pide dictamen de un Director Responsable de Obra o una Unidad Verificadora.",
                    "El arrendador o administrador del inmueble debe pedir copia del dictamen del Programa Especial antes del evento."];
            },
            links: [{s: "reglamento", p: 15, t: "Arts. 28 y 32"}, {s: "reglamento", p: 16, t: "Arts. 33 y 34"}]
        },

        {
            id: "unidad", g: G_OBL, tag: "Obligación", when: function (f) {
                return f.estatal;
            },
            title: "Unidad Interna y brigadas",
            sum: function () {
                return "Tu negocio debe integrar una Unidad Interna de Protección Civil: el órgano que diseña, opera y actualiza el Programa Interno y organiza las brigadas de primeros auxilios, combate de incendios, evacuación y búsqueda y rescate.";
            },
            pts: function () {
                return [
                    "Identifica peligros internos y externos y hace el análisis de riesgo.",
                    "Lleva el directorio y el inventario de recursos humanos y materiales.",
                    "Organiza capacitación, difusión interna y simulacros.",
                    "Facilita a la CEPC sus labores de inspección."];
            },
            links: [{s: "reglamento", p: 20, t: "Art. 50 · funciones"}]
        },

        {
            id: "capac", g: G_OBL, tag: function (f) {
                return f.estatal ? "Obligación" : "Según el municipio";
            }, when: function () {
                return true;
            },
            title: "Capacitación anual del personal",
            sum: function () {
                return "La capacitación forma parte del Programa Interno: se da cada año y cuando entra personal nuevo.";
            },
            pts: function () {
                return [
                    "Temas mínimos: inducción a Protección Civil; primeros auxilios y RCP; prevención y combate de incendios; evacuación y señalética; búsqueda y rescate.",
                    "La puede dar una empresa o instructor registrado ante la CEPC, o instructores de tu empresa que cumplan los mismos requisitos.",
                    "Guarda las constancias: se piden en la revalidación."];
            },
            links: [{s: "reglamento", p: 33, t: "Art. 99 · temas mínimos"}, {
                s: "reglamento",
                p: 12,
                t: "Art. 22 · capacitación anual"
            }, {s: "portal", t: "Padrón de empresas especializadas"}]
        },

        {
            id: "simul", g: G_OBL, tag: function (f) {
                return f.estatal ? "Obligación" : "Según el municipio";
            }, when: function () {
                return true;
            },
            title: "Simulacros cada seis meses",
            sum: function () {
                return "Se hacen al menos dos al año, de gabinete y de campo. Sirven para probar la organización de respuesta, la capacitación y los medios con que cuentas.";
            },
            pts: function () {
                return ["Conserva la evidencia documental y los informes firmados por el responsable del Programa Interno.", "La acreditación de simulacros se presenta en la revalidación."];
            },
            links: [{s: "reglamento", p: 12, t: "Art. 22"}, {
                s: "reglamento",
                p: 13,
                t: "Art. 23 · objetivo"
            }, {s: "reglamento", p: 21, t: "Art. 50-I-i"}]
        },

        {
            id: "ext", g: G_OBL, tag: function (f) {
                return f.estatal ? "Obligación" : "Se revisa en visita";
            }, when: function () {
                return true;
            },
            title: "Extintores y mantenimiento de instalaciones",
            sum: function () {
                return "El Programa Interno incluye mantenimiento preventivo y correctivo de instalaciones y equipos de seguridad, y la revalidación pide la póliza de mantenimiento de extintores.";
            },
            pts: function () {
                return [
                    "Extintores visibles, de fácil acceso y con mantenimiento vigente.",
                    "Programa de mantenimiento de instalaciones eléctricas, de gas y de equipos de seguridad.",
                    "Equipo de primeros auxilios disponible, acorde con tu capacitación."];
            },
            links: [{s: "reglamento", p: 12, t: "Art. 22 · mantenimiento"}, {
                s: "reglamento",
                p: 13,
                t: "Art. 22-VIII · póliza de extintores"
            }]
        },

        {
            id: "senal", g: G_OBL, tag: function (f) {
                return f.estatal ? "Obligación" : "Se revisa en visita";
            }, when: function () {
                return true;
            },
            title: "Señalización, rutas y salidas de emergencia",
            sum: function () {
                return "La señalización es parte del subprograma de prevención. La ley define la salida de emergencia como la salida independiente de las de uso normal, que se usa cuando desocupar desde un puesto de trabajo tarda más de tres minutos por la puerta usual.";
            },
            pts: function () {
                return ["Rutas de evacuación y puntos de reunión visibles y despejados.", "Evacuación y señalética son parte de la capacitación mínima."];
            },
            links: [{s: "reglamento", p: 6, t: "Art. 2-LXII · salida de emergencia"}, {
                s: "reglamento",
                p: 12,
                t: "Art. 22 · señalización"
            }]
        },

        {
            id: "seguro", g: G_OBL, tag: "Obligación", when: function (f) {
                return f.estatal;
            },
            title: "Seguro de responsabilidad civil",
            sum: function () {
                return "El Programa Interno debe contar con un seguro de responsabilidad civil por daños a terceros, conforme a las regulaciones de seguros vigentes.";
            },
            pts: function () {
                return ["Se presenta en la revalidación anual."];
            },
            links: [{s: "reglamento", p: 13, t: "Art. 22-IX"}]
        },

        {
            id: "empresa", g: G_OBL, tag: "Opcional", when: function (f) {
                return f.estatal;
            },
            title: "Quién elabora tu Programa Interno",
            sum: function () {
                return "Puedes elaborarlo con tu propia Unidad Interna o con una empresa especializada registrada ante la CEPC. Cuando lo hace la empresa, el programa lleva carta de corresponsabilidad.";
            },
            pts: function () {
                return ["El registro de las empresas dura un año fiscal y la CEPC publica el padrón en su portal.", "Pide la constancia de registro vigente, que trae una clave única."];
            },
            links: [{s: "reglamento", p: 13, t: "Art. 22-VI · carta de responsabilidad"}, {
                s: "reglamento",
                p: 26,
                t: "Arts. 72 a 74 · registro"
            }, {s: "portal", t: "Portal de la CEPC"}]
        },

        {
            id: "cocina", g: G_RIE, tag: "Según tu negocio", when: function (f) {
                return f.g === "rest";
            },
            title: "Riesgo de incendio en la cocina",
            sum: function () {
                return "Para dimensionar el Programa Interno la autoridad considera la carga de fuego, la magnitud del riesgo de incendio del inmueble. En un restaurante, la cocina concentra ese riesgo.";
            },
            pts: function (f) {
                var eq = [], p = [];
                if (f.a.freidoras) eq.push("freidoras, planchas o parrillas con grasa");
                if (f.a.carbon) eq.push("asador o leña");
                if (f.a.campana) eq.push("campana y ducto de extracción");
                if (eq.length) p.push("Declara en tu identificación de peligros: " + eq.join(", ") + ".");
                p.push("Capacita al personal de cocina en prevención y combate de incendios.", "Incluye la limpieza y revisión de equipos de cocción en tu programa de mantenimiento.");
                return p;
            },
            links: [{s: "reglamento", p: 12, t: "Art. 21 · criterios del Programa Interno"}]
        },

        {
            id: "gas", g: G_RIE, tag: function (f) {
                return f.alto ? "Alto riesgo" : "Según tu negocio";
            }, when: function (f) {
                return f.gas !== "none" || !!f.a.gasventa;
            },
            title: "Instalación de gas",
            sum: function (f) {
                return f.alto ? "Almacenar o distribuir gases o líquidos inflamables clasifica una instalación como de alto riesgo. Con tanque estacionario o venta de cilindros, es probable que la CEPC trate tu negocio así." : "Con cilindros portátiles o gas natural, incluye la instalación en tu identificación de peligros y en tu programa de mantenimiento. Consulta a tu Coordinación si tu cantidad de gas lo clasifica como alto riesgo.";
            },
            pts: function (f) {
                var p = ["Mantén la instalación revisada y con mantenimiento registrado."];
                if (f.alto) p.push("Las empresas de riesgo ordinario y alto riesgo elaboran su Programa Interno con un análisis de riesgo.", "La CEPC lleva el registro e inspección del manejo y almacenamiento de materiales peligrosos y explosivos.");
                return p;
            },
            links: function (f) {
                var l = [{s: "reglamento", p: 25, t: "Art. 66 · alto riesgo"}];
                if (f.alto) l.push({s: "reglamento", p: 24, t: "Art. 64 · análisis de riesgo"}, {
                    s: "ley",
                    p: 28,
                    t: "Ley Art. 24-XXV"
                });
                return l;
            }
        },

        {
            id: "mat", g: G_RIE, tag: "Alto riesgo", when: function (f) {
                return !!f.a.inflam || !!f.a.pirot;
            },
            title: "Sustancias inflamables o pirotecnia",
            sum: function () {
                return "Los lugares donde se almacenan o distribuyen líquidos inflamables, artificios pirotécnicos o sustancias peligrosas se consideran de alto riesgo. Si usas materiales o residuos peligrosos, debes informar cada seis meses a la CEPC.";
            },
            pts: function () {
                return [
                    "El informe semestral incluye nombre del producto, estado físico, contenedor y capacidad, cantidad usada, inventario, capacitación del personal y equipo de seguridad para fugas, derrames, incendios y explosiones.",
                    "Pregunta a la CEPC si tu cantidad te obliga a presentar el informe."];
            },
            links: [{s: "reglamento", p: 24, t: "Art. 65 · informe semestral"}, {
                s: "reglamento",
                p: 25,
                t: "Art. 66 · alto riesgo"
            }]
        },

        {
            id: "insp", g: G_INF, tag: "Debes saber", when: function () {
                return true;
            },
            title: "Inspecciones y sanciones",
            sum: function () {
                return "La CEPC elabora un programa anual de inspecciones y visita establecimientos; los ayuntamientos también inspeccionan en su ámbito. El incumplimiento lleva a medidas correctivas o de seguridad y a multas.";
            },
            pts: function () {
                return [
                    "El dictamen legislativo de la Ley 282 habla de multas de 50 a 30,000 Unidades de Medida y Actualización. Revisa el texto vigente de los artículos 89, 90, 93 y 94.",
                    "Los inspectores se identifican con orden por escrito. Dales las facilidades para su labor."];
            },
            links: [{s: "ley", p: 29, t: "Ley Art. 25 · inspección"}, {
                s: "reglamento",
                p: 15,
                t: "Reglamento Art. 31 · incumplimiento"
            }, {s: "inspec", t: "Programa Anual de Inspecciones 2026"}]
        }
    ];

    /* Lo que el negocio ya tiene: [campo, texto del pendiente, regla a la que lleva, cuándo aplica] */
    G.HAVE = [
        ["h_pi", "Programa Interno vigente", "pi", function (f) {
            return f.estatal;
        }],
        ["h_dict", "Dictamen del Ayuntamiento", "muni", function () {
            return true;
        }],
        ["h_ext", "Extintores con mantenimiento", "ext", function () {
            return true;
        }],
        ["h_bot", "Botiquín de primeros auxilios", "ext", function () {
            return true;
        }],
        ["h_senal", "Señalización y rutas despejadas", "senal", function () {
            return true;
        }],
        ["h_cap", "Capacitación del personal", "capac", function () {
            return true;
        }],
        ["h_sim", "Simulacro en los últimos seis meses", "simul", function () {
            return true;
        }],
        ["h_seg", "Seguro de responsabilidad civil", "seguro", function (f) {
            return f.estatal;
        }],
        ["h_uic", "Unidad Interna y brigadas", "unidad", function (f) {
            return f.estatal;
        }]
    ];

    /* Si un valor es función, la evalúa con los hechos; si no, lo devuelve tal cual. */
    G.ev = function (v, f) {
        return typeof v === "function" ? v(f) : v;
    };
})();
