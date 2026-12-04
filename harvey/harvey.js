/*
 * Harvey — Asistente comercial de Seguros JBrasal
 * Widget de chat autónomo (sin dependencias ni claves de API).
 * Cualifica al visitante por ramo, recoge sus datos de contacto
 * y le pasa el lead al agente por WhatsApp o email.
 *
 * Uso:  <script src="harvey/harvey.js" defer></script>
 * Configuración opcional antes de cargar el script:
 *   window.HARVEY_CONFIG = { whatsapp: "34626985295", multicompania: false };
 *
 * ramos: lista de ramos que se ofrecen, en orden. Por defecto todos:
 *   ["auto", "hogar", "vida", "salud", "decesos", "pyme"]. Quita los que no trabajes.
 *
 * Cada lead incluye su ORIGEN (utm_source/utm_medium/utm_campaign o la web de la que viene),
 * para saber qué red social o campaña trae clientes. Usa enlaces con UTM en tus publicaciones, p. ej.:
 *   https://www.segurosjbrasal.es/?utm_source=instagram&utm_medium=social&utm_campaign=navidad
 *
 * multicompania: true  -> textos de "comparamos varias compañías" (solo si eres agente vinculado).
 *                false -> textos neutros, válidos para agente exclusivo (valor por defecto, más seguro).
 */
(function () {
  "use strict";

  var CFG = Object.assign(
    {
      nombre: "Harvey",
      agencia: "Seguros JBrasal",
      titular: "Julio Brasal Fernández",
      localidad: "Bargas, Toledo",
      whatsapp: "34626985295", // formato internacional sin "+". Comprobar que este número tiene WhatsApp
      telefono: "626 985 295",
      web: "https://www.segurosjbrasal.es",
      multicompania: false, // ver comentario superior: activar solo si eres agente vinculado
      email: "julio@segurosjbrasal.es",
      abrirTrasSegundos: 0, // 0 = no se abre solo
      ramos: ["auto", "hogar", "vida", "salud", "decesos", "pyme"],
      // Promociones de temporada: se muestran al abrir el chat entre las fechas "MM-DD" indicadas
      promos: [
        { desde: "12-01", hasta: "12-31", ramo: "vida", boton: "💰 Pagar menos en la Renta (PPA)",
          texto: "🎄 Hasta el 31 de diciembre: lo que ahorres para tu jubilación en un PPA resta en tu Renta. ¿Te calculo cuánto te ahorrarías?" }
      ]
    },
    window.HARVEY_CONFIG || {}
  );

  // Devuelve el texto multicompañía (agente vinculado) o el neutro (agente exclusivo)
  function mc(multi, neutro) { return CFG.multicompania ? multi : neutro; }

  // ---------- Conocimiento comercial por ramo ----------
  var RAMOS = {
    auto: {
      etiqueta: "🚗 Coche / moto",
      gancho:
        mc("Comparamos tu seguro de coche entre varias compañías para que no pagues de más. Muchos clientes ahorran en la renovación sin perder coberturas.",
           "Revisamos tu seguro de coche para que tengas las coberturas que de verdad necesitas al mejor precio posible, con un agente cercano que te atiende en persona."),
      preguntas: [
        { id: "vehiculo", texto: "¿Qué vehículo es? (marca, modelo y año aprox.)" },
        { id: "cobertura", texto: "¿Qué cobertura buscas?", opciones: ["Terceros", "Terceros ampliado", "Todo riesgo con franquicia", "Todo riesgo", "No lo sé, aconséjame"] },
        { id: "vencimiento", texto: "¿Cuándo vence tu seguro actual?", opciones: ["Este mes", "En 1-3 meses", "Más adelante", "No tengo seguro aún"] }
      ]
    },
    hogar: {
      etiqueta: "🏠 Hogar",
      gancho:
        "Un buen seguro de hogar cubre daños por agua, robo, responsabilidad civil y asistencia 24 h. Lo ajustamos al valor real de tu vivienda y contenido.",
      preguntas: [
        { id: "vivienda", texto: "¿Qué tipo de vivienda es?", opciones: ["Piso", "Casa / chalet", "Adosado", "Local / otro"] },
        { id: "regimen", texto: "¿Eres propietario o inquilino?", opciones: ["Propietario", "Inquilino", "Propietario que alquila"] },
        { id: "hipoteca", texto: "¿Está vinculado a una hipoteca?", opciones: ["Sí", "No"] }
      ]
    },
    vida: {
      etiqueta: "❤️ Vida",
      gancho:
        "El seguro de vida protege a tu familia si a ti te pasa algo. Si lo tienes con el banco por la hipoteca, a menudo se puede cambiar y pagar bastante menos.",
      preguntas: [
        { id: "edad", texto: "¿Qué edad tienes?" },
        { id: "capital", texto: "¿Qué capital te gustaría asegurar?", opciones: ["50.000 €", "100.000 €", "150.000 € o más", "Aconséjame"] },
        { id: "motivo", texto: "¿Para qué lo necesitas?", opciones: ["Hipoteca", "Proteger a mi familia", "Ahorrar y pagar menos IRPF (PPA)", "Revisar el que tengo"] }
      ]
    },
    salud: {
      etiqueta: "🩺 Salud",
      gancho:
        "Con un seguro de salud privado evitas listas de espera y eliges especialista. Tenemos opciones con y sin copago, individuales y familiares.",
      preguntas: [
        { id: "personas", texto: "¿Para cuántas personas sería?", opciones: ["Solo para mí", "Pareja", "Familia con hijos"] },
        { id: "copago", texto: "¿Prefieres con copago (más barato) o sin copago?", opciones: ["Con copago", "Sin copago", "Aconséjame"] },
        { id: "edades", texto: "¿Edades de los asegurados? (aprox.)" }
      ]
    },
    decesos: {
      etiqueta: "🕊️ Decesos",
      gancho:
        "El seguro de decesos evita a tu familia gastos y gestiones en el peor momento: servicio funerario, trámites y, según la póliza, asistencia en viaje, testamento online u orientación jurídica. Lo tiene casi la mitad de los españoles y se puede asegurar a toda la familia en una sola póliza.",
      preguntas: [
        { id: "asegurados", texto: "¿A quién quieres asegurar?", opciones: ["Solo a mí", "Pareja", "Familia con hijos", "A mis padres"] },
        { id: "edades", texto: "¿Edades de los asegurados? (aprox.)" },
        { id: "actual", texto: "¿Tienes ya un seguro de decesos?", opciones: ["No", "Sí, quiero revisarlo", "No lo sé"] }
      ]
    },
    pyme: {
      etiqueta: "💼 PYME / Autónomo",
      gancho:
        "Para autónomos y PYMES trabajamos responsabilidad civil, multirriesgo de local, flotas, baja laboral y accidentes. Un solo interlocutor para todo tu negocio.",
      preguntas: [
        { id: "actividad", texto: "¿A qué se dedica tu negocio?" },
        { id: "necesidad", texto: "¿Qué necesitas proteger?", opciones: ["Responsabilidad civil", "Local / nave", "Vehículos de empresa", "Baja laboral / accidentes", "Varias cosas"] },
        { id: "empleados", texto: "¿Cuántas personas trabajan contigo?", opciones: ["Solo yo", "2-5", "6-20", "Más de 20"] }
      ]
    }
  };

  // Solo se ofrecen los ramos indicados en CFG.ramos (en ese orden)
  var ORDEN = (CFG.ramos || Object.keys(RAMOS)).filter(function (k) { return RAMOS[k]; });

  // ---------- Origen del visitante (qué red o campaña lo trae) ----------
  function origenVisita() {
    var o = null;
    try { o = JSON.parse(sessionStorage.getItem("harvey_origen") || "null"); } catch (e) {}
    if (o) return o;
    var q = new URLSearchParams(location.search), ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (ref === location.hostname) ref = "";
    o = {
      fuente: q.get("utm_source") || (q.get("fbclid") ? "facebook/instagram" : "") || (q.get("gclid") ? "google ads" : "") || ref || "directo",
      medio: q.get("utm_medium") || "",
      campana: q.get("utm_campaign") || "",
      entrada: location.pathname
    };
    try { sessionStorage.setItem("harvey_origen", JSON.stringify(o)); } catch (e) {}
    return o;
  }
  var ORIGEN = origenVisita();

  // ---------- Respuestas a objeciones / FAQ ----------
  var FAQ = [
    { claves: ["pension", "jubila", "ppa", "irpf", "desgrav", "la renta", "hacienda"], respuesta: "Lo que aportes antes del 31 de diciembre a un Plan de Previsión Asegurado (PPA) resta de tu base del IRPF: hasta 1.500 € al año, y bastante más si eres autónomo. Ahorras para tu jubilación y pagas menos en la Renta. Te calculamos sin compromiso cuánto te ahorrarías." },
    { claves: ["patinete", "vmp"], respuesta: "Desde 2026 el patinete eléctrico necesita seguro obligatorio de responsabilidad civil y estar registrado en la DGT. Te lo dejamos asegurado rápido y te explicamos el registro. Dime la marca y el modelo y te preparo el precio." },
    { claves: ["impago", "inquilino", "alquilado", "alquilo"], respuesta: "Si alquilas tu vivienda, el seguro de impago te cubre meses de renta, el abogado y los desperfectos. Desde la reforma de 2026 lo contrata el propietario. Te preparo un presupuesto junto con el seguro de la vivienda, sin compromiso." },
    { claves: ["caro", "precio", "cuesta", "barato", "pagar menos", "ahorrar"], respuesta: mc("Entiendo, el precio importa. Comparamos varias compañías y buscamos la mejor relación precio-cobertura para ti. El estudio es gratis y sin compromiso.",
                                                                                     "Entiendo, el precio importa. Ajustamos las coberturas a lo que necesitas para que no pagues por lo que no usas. El presupuesto es gratis y sin compromiso.") },
    { claves: ["ya tengo", "tengo seguro", "estoy con"], respuesta: "¡Perfecto! Precisamente revisar lo que ya tienes es donde más se ahorra. Revisamos tu póliza actual y te preparamos una propuesta antes de la renovación, sin compromiso." },
    { claves: ["permanencia", "compromiso", "cancelar", "baja"], respuesta: "Los seguros suelen ser anuales. Para cambiar basta con comunicarlo a tu compañía actual con al menos 1 mes de antelación al vencimiento. Nosotros te ayudamos con el trámite." },
    { claves: ["siniestro", "parte", "accidente", "golpe"], respuesta: "Si tienes un siniestro, te acompañamos en todo el proceso con la compañía. Ese es uno de los grandes valores de tener un agente cercano." },
    { claves: ["donde", "dónde", "oficina", "dirección", "bargas", "toledo"], respuesta: "Estamos en " + CFG.localidad + ". Atendemos en persona, por teléfono y por WhatsApp." },
    { claves: ["telefono", "teléfono", "llamar", "numero", "número"], respuesta: "Puedes llamarnos al " + CFG.telefono + " o escribirnos a " + CFG.email + ". Si prefieres, te preparo la solicitud aquí mismo." },
    { claves: ["horario", "hora", "abierto"], respuesta: "Puedes escribirme cuando quieras. Un agente te responderá en horario laboral, normalmente el mismo día." },
    { claves: ["pensar", "luego", "más tarde", "otro día"], respuesta: "Claro, sin prisa. Si me dejas tu contacto te enviamos el estudio y lo miras con calma. Sin llamadas insistentes, prometido." }
  ];

  // ---------- Estado ----------
  var estado = { paso: "inicio", ramo: null, idx: 0, datos: {} };
  try {
    var guardado = sessionStorage.getItem("harvey_estado");
    if (guardado) estado = JSON.parse(guardado);
  } catch (e) {}
  function guardar() {
    try { sessionStorage.setItem("harvey_estado", JSON.stringify(estado)); } catch (e) {}
  }

  // ---------- Estilos ----------
  var css =
    ".hv-btn{position:fixed;right:20px;bottom:20px;z-index:9998;width:62px;height:62px;border-radius:50%;border:none;cursor:pointer;background:#c9a227;color:#111;font:600 26px/1 Georgia,serif;box-shadow:0 6px 24px rgba(0,0,0,.25);transition:transform .2s}" +
    ".hv-btn:hover{transform:scale(1.06)}" +
    ".hv-badge{position:absolute;top:-4px;right:-4px;background:#e5484d;color:#fff;font:600 11px/18px system-ui,sans-serif;min-width:18px;height:18px;border-radius:9px;text-align:center}" +
    ".hv-win{text-align:left;position:fixed;right:20px;bottom:94px;z-index:9999;width:360px;max-width:calc(100vw - 32px);height:540px;max-height:calc(100vh - 120px);display:none;flex-direction:column;background:#fff;color:#1a1a1a;border-radius:16px;overflow:hidden;box-shadow:0 12px 48px rgba(0,0,0,.3);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}" +
    ".hv-win.hv-open{display:flex}" +
    ".hv-head{background:#111;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}" +
    ".hv-av{width:38px;height:38px;border-radius:50%;background:#c9a227;color:#111;display:flex;align-items:center;justify-content:center;font:700 18px Georgia,serif;flex:none}" +
    ".hv-head b{display:block;font:600 16px Georgia,serif;color:#e6c35c}.hv-head small{opacity:.75;font-size:12px}" +
    ".hv-x{margin-left:auto;background:none;border:none;color:#fff;font-size:22px;cursor:pointer;opacity:.8}" +
    ".hv-body{flex:1;overflow-y:auto;padding:14px;background:#f7f5ef;display:flex;flex-direction:column;gap:8px}" +
    ".hv-m{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-line;word-wrap:break-word}" +
    ".hv-bot{background:#fff;border:1px solid #ece6d4;align-self:flex-start;border-bottom-left-radius:4px}" +
    ".hv-user{background:#c9a227;color:#111;align-self:flex-end;border-bottom-right-radius:4px}" +
    ".hv-ops{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}" +
    ".hv-op{border:1px solid #c9a227;background:#fff;color:#7a5f0c;border-radius:999px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}" +
    ".hv-op:hover{background:#c9a227;color:#111}" +
    ".hv-foot{display:flex;gap:6px;padding:10px;border-top:1px solid #eee;background:#fff}" +
    ".hv-in{flex:1;border:1px solid #ddd;border-radius:999px;padding:9px 14px;font:inherit;outline:none}" +
    ".hv-in:focus{border-color:#c9a227}" +
    ".hv-send{border:none;background:#111;color:#e6c35c;border-radius:999px;padding:0 16px;font:600 14px system-ui;cursor:pointer}" +
    ".hv-legal{font-size:11px;color:#888;padding:0 12px 8px;background:#fff}" +
    ".hv-legal a{color:#888}" +
    ".hv-typing{opacity:.6;font-style:italic}" +
    "@media (max-width:480px){.hv-win{right:0;bottom:0;width:100vw;max-width:100vw;height:100vh;max-height:100vh;border-radius:0}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // ---------- DOM ----------
  var btn = el("button", "hv-btn", "H");
  btn.setAttribute("aria-label", "Hablar con " + CFG.nombre + ", asistente de " + CFG.agencia);
  var badge = el("span", "hv-badge", "1");
  btn.appendChild(badge);

  var win = el("div", "hv-win");
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-label", "Chat con " + CFG.nombre);
  win.innerHTML =
    '<div class="hv-head"><div class="hv-av">H</div><div><b>' + CFG.nombre + "</b><small>Asistente de " + CFG.agencia + ' · en línea</small></div><button class="hv-x" aria-label="Cerrar">×</button></div>' +
    '<div class="hv-body" aria-live="polite"></div>' +
    '<form class="hv-foot"><input class="hv-in" placeholder="Escribe tu mensaje…" aria-label="Mensaje" autocomplete="off"><button class="hv-send" type="submit">Enviar</button></form>' +
    '<div class="hv-legal">Tus datos solo se usan para preparar tu presupuesto (RGPD). Responsable: ' + CFG.agencia + " (" + CFG.titular + ").</div>";

  document.body.appendChild(btn);
  document.body.appendChild(win);

  var body = win.querySelector(".hv-body");
  var form = win.querySelector(".hv-foot");
  var input = win.querySelector(".hv-in");
  var iniciado = false;

  btn.addEventListener("click", function () { toggle(); });
  win.querySelector(".hv-x").addEventListener("click", function () { toggle(false); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = input.value.trim();
    if (!t) return;
    input.value = "";
    usuario(t);
    procesar(t);
  });

  if (CFG.abrirTrasSegundos > 0) {
    setTimeout(function () { if (!win.classList.contains("hv-open")) toggle(true); }, CFG.abrirTrasSegundos * 1000);
  }

  // Permite abrir Harvey desde cualquier botón de la web: <a href="#harvey" data-harvey="auto">
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-harvey]");
    if (!a) return;
    e.preventDefault();
    toggle(true);
    var r = a.getAttribute("data-harvey");
    if (RAMOS[r] && !estado.ramo) { usuario(RAMOS[r].etiqueta); elegirRamo(r); }
  });

  window.Harvey = { abrir: function () { toggle(true); }, cerrar: function () { toggle(false); }, reiniciar: reiniciar };

  // ---------- Utilidades ----------
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt) n.textContent = txt;
    return n;
  }
  function toggle(forzar) {
    var abrir = forzar === undefined ? !win.classList.contains("hv-open") : forzar;
    win.classList.toggle("hv-open", abrir);
    if (abrir) {
      badge.style.display = "none";
      if (!iniciado) { iniciado = true; arrancar(); }
      setTimeout(function () { input.focus(); }, 50);
    }
  }
  function scroll() { body.scrollTop = body.scrollHeight; }
  function usuario(t) { body.appendChild(el("div", "hv-m hv-user", t)); scroll(); }
  function limpiarOpciones() { body.querySelectorAll(".hv-ops").forEach(function (n) { n.remove(); }); }

  var cola = Promise.resolve();
  function bot(t, opciones) {
    cola = cola.then(function () {
      return new Promise(function (ok) {
        limpiarOpciones();
        var typing = el("div", "hv-m hv-bot hv-typing", CFG.nombre + " está escribiendo…");
        body.appendChild(typing); scroll();
        setTimeout(function () {
          typing.remove();
          body.appendChild(el("div", "hv-m hv-bot", t));
          if (opciones && opciones.length) mostrarOpciones(opciones);
          scroll(); ok();
        }, Math.min(400 + t.length * 8, 1400));
      });
    });
    return cola;
  }
  function mostrarOpciones(opciones) {
    var c = el("div", "hv-ops");
    opciones.forEach(function (o) {
      var etiqueta = typeof o === "string" ? o : o.etiqueta;
      var valor = typeof o === "string" ? o : o.valor;
      var b = el("button", "hv-op", etiqueta);
      b.type = "button";
      b.addEventListener("click", function () { usuario(etiqueta); procesar(valor, true); });
      c.appendChild(b);
    });
    body.appendChild(c);
  }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  // ---------- Flujo de venta ----------
  function arrancar() {
    if (estado.paso === "inicio") {
      bot("¡Hola! Soy " + CFG.nombre + ", el asistente de " + CFG.agencia + " 👋");
      var pr = promoActiva();
      if (pr) bot(pr.texto);
      bot(mc("Te ayudo a encontrar el seguro que necesitas al mejor precio, comparando varias compañías. ¿Qué te gustaría asegurar?",
             "Te ayudo a encontrar el seguro que necesitas y a preparar tu presupuesto sin compromiso. ¿Qué te gustaría asegurar?"), opcionesRamo());
      estado.paso = "ramo"; guardar();
    } else {
      bot("¡Hola de nuevo! Seguimos donde lo dejamos.");
      repetirPaso();
    }
  }
  function promoActiva() {
    var h = new Date(), md = ("0" + (h.getMonth() + 1)).slice(-2) + "-" + ("0" + h.getDate()).slice(-2);
    var ps = CFG.promos || [];
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i], dentro = p.desde <= p.hasta ? (md >= p.desde && md <= p.hasta) : (md >= p.desde || md <= p.hasta);
      if (dentro && RAMOS[p.ramo] && ORDEN.indexOf(p.ramo) !== -1) return p;
    }
    return null;
  }
  function opcionesRamo() {
    var pr = promoActiva();
    return (pr ? [{ etiqueta: pr.boton, valor: "ramo:" + pr.ramo }] : []).concat(ORDEN.map(function (k) { return { etiqueta: RAMOS[k].etiqueta, valor: "ramo:" + k }; })
      .concat([{ etiqueta: "💬 Tengo una duda", valor: "duda" }]));
  }
  function detectarRamo(t) {
    var n = norm(t);
    if (/coche|auto|moto|vehicul|furgo|carnet|patinete/.test(n)) return "auto";
    if (/hogar|casa|piso|vivienda|chalet|alquiler|comunidad/.test(n)) return "hogar";
    if (/deceso|entierro|funera|sepelio|esquela/.test(n)) return "decesos";
    if (/vida|fallec|hipoteca|pension|jubila|ppa|irpf|desgrav/.test(n)) return "vida";
    if (/salud|medic|dental|hospital|sanitas|adeslas|privado/.test(n)) return "salud";
    if (/pyme|empresa|autonom|negocio|local|comercio|responsabilidad|flota/.test(n)) return "pyme";
    return null;
  }
  function buscarFAQ(t) {
    var n = norm(t);
    for (var i = 0; i < FAQ.length; i++) {
      for (var j = 0; j < FAQ[i].claves.length; j++) {
        if (n.indexOf(norm(FAQ[i].claves[j])) !== -1) return FAQ[i].respuesta;
      }
    }
    return null;
  }

  function procesar(t, desdeBoton) {
    var n = norm(t);
    if (n === "reiniciar" || n === "empezar de nuevo") return reiniciar();
    if (/whatsapp|hablar con (un|una)? ?(agente|persona|humano)|llamad/.test(n) && estado.paso !== "contacto_tel" && estado.paso !== "hora") {
      return derivar(true);
    }

    switch (estado.paso) {
      case "ramo": {
        if (t === "duda") { estado.paso = "duda"; guardar(); return bot("Claro, cuéntame tu duda y te respondo."); }
        var r = t.indexOf("ramo:") === 0 ? t.slice(5) : detectarRamo(t);
        var f = t.indexOf("ramo:") === 0 ? null : buscarFAQ(t);
        if (r && RAMOS[r] && ORDEN.indexOf(r) !== -1) { if (f) bot(f); return elegirRamo(r); }
        if (f) bot(f);
        return bot("¿Sobre qué tipo de seguro te puedo ayudar?", opcionesRamo());
      }
      case "duda": {
        var resp = buscarFAQ(t);
        var r2 = detectarRamo(t);
        bot(resp || "Buena pregunta. Para darte una respuesta exacta lo mejor es que lo vea uno de nuestros agentes, pero antes te puedo preparar un presupuesto sin compromiso.");
        if (r2 && ORDEN.indexOf(r2) !== -1) return elegirRamo(r2);
        estado.paso = "ramo"; guardar();
        return bot("¿Qué te gustaría asegurar?", opcionesRamo());
      }
      case "preguntas": {
        var q = RAMOS[estado.ramo].preguntas[estado.idx];
        if (!desdeBoton) {
          var obj = buscarFAQ(t);
          // Si el cliente pregunta algo en vez de responder, se le contesta y se repite la pregunta
          if (obj && (q.opciones || /\?\s*$/.test(t))) { bot(obj); return bot(q.texto, q.opciones); }
          if (obj) bot(obj);
        }
        estado.datos[q.id] = t;
        estado.idx++;
        guardar();
        return siguientePregunta();
      }
      case "contacto_nombre":
        estado.datos.nombre = t.replace(/^(soy|me llamo)\s+/i, "");
        estado.paso = "contacto_tel"; guardar();
        return bot("Encantado, " + estado.datos.nombre.split(" ")[0] + ". ¿En qué teléfono o email te enviamos el presupuesto?");
      case "contacto_tel": {
        var tel = t.replace(/[\s.-]/g, "");
        var esTel = /^(\+?34)?[6789]\d{8}$/.test(tel);
        var esMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
        if (!esTel && !esMail) return bot("Mmm, no me parece un teléfono o email válido. ¿Me lo puedes repetir? (p. ej. 600 123 456)");
        estado.datos.contacto = t;
        if (esTel) return preguntarHora();
        return pedirConsentimiento();
      }
      case "hora": {
        var horas = { hora_m: "Por la mañana", hora_t: "Por la tarde", hora_x: "Me da igual" };
        estado.datos.hora = horas[t] || (/tarde/.test(n) ? "Por la tarde" : /manana/.test(n) ? "Por la mañana" : t);
        return pedirConsentimiento();
      }
      case "consentimiento":
        if (t === "acepto" || /^(si|sí|vale|ok|acepto)/.test(n)) { estado.datos.rgpd = "sí"; return ofrecerExtra(); }
        estado.paso = "fin"; guardar();
        return bot("Sin problema, no guardaremos tus datos. Si cambias de idea, escríbeme cuando quieras. ¡Gracias por tu visita!", [{ etiqueta: "Empezar de nuevo", valor: "reiniciar" }]);
      case "extra":
        if (t.indexOf("extra:") === 0 && RAMOS[t.slice(6)]) estado.datos.tambien = RAMOS[t.slice(6)].etiqueta.replace(/^\S+\s/, "");
        else if (!/^(no|nada)/.test(n) && t !== "extra_no") { var rx = detectarRamo(t); if (rx && RAMOS[rx]) estado.datos.tambien = RAMOS[rx].etiqueta.replace(/^\S+\s/, ""); }
        return cerrarVenta();
      case "fin":
        if (t === "enviar_wa") return derivar(false);
        if (t === "enviar_mail") return enviarMail();
        var ff = buscarFAQ(t);
        return bot(ff || "¡Gracias! Un agente revisará tu solicitud y te contactará en breve. ¿Algo más?", [
          { etiqueta: "Otro seguro", valor: "reiniciar" }
        ]);
      default:
        return reiniciar();
    }
  }

  function elegirRamo(r) {
    estado.ramo = r; estado.idx = 0; estado.datos = {}; estado.paso = "preguntas"; guardar();
    bot(RAMOS[r].gancho);
    bot("Te hago " + RAMOS[r].preguntas.length + " preguntas rápidas para preparar tu presupuesto 👇");
    return siguientePregunta();
  }
  function siguientePregunta() {
    var ps = RAMOS[estado.ramo].preguntas;
    if (estado.idx < ps.length) return bot(ps[estado.idx].texto, ps[estado.idx].opciones);
    estado.paso = "contacto_nombre"; guardar();
    bot(mc("¡Genial, ya casi está! Con esto podemos buscarte las mejores opciones del mercado.",
           "¡Genial, ya casi está! Con esto podemos prepararte una propuesta a tu medida."));
    return bot("¿Cómo te llamas?");
  }
  // Pregunta la franja preferida para llamar: el agente acierta a la primera y se pierden menos leads
  function preguntarHora() {
    estado.paso = "hora"; guardar();
    return bot("¿Cuándo te viene mejor que te llamemos?", [
      { etiqueta: "🌅 Por la mañana", valor: "hora_m" },
      { etiqueta: "🌇 Por la tarde", valor: "hora_t" },
      { etiqueta: "Me da igual", valor: "hora_x" }
    ]);
  }
  function pedirConsentimiento() {
    estado.paso = "consentimiento"; guardar();
    return bot("Último paso: ¿aceptas que " + CFG.agencia + " use estos datos únicamente para contactarte con tu presupuesto?", [
      { etiqueta: "Sí, acepto", valor: "acepto" },
      { etiqueta: "No", valor: "no_acepto" }
    ]);
  }
  function repetirPaso() {
    if (estado.paso === "hora") return preguntarHora();
    if (estado.paso === "ramo") return bot("¿Qué te gustaría asegurar?", opcionesRamo());
    if (estado.paso === "preguntas") return siguientePregunta();
    if (estado.paso === "contacto_nombre") return bot("¿Cómo te llamas?");
    if (estado.paso === "contacto_tel") return bot("¿En qué teléfono o email te enviamos el presupuesto?");
    if (estado.paso === "extra") return ofrecerExtra();
    if (estado.paso === "consentimiento") return bot("¿Aceptas que " + CFG.agencia + " use tus datos únicamente para contactarte con tu presupuesto?", [{ etiqueta: "Sí, acepto", valor: "acepto" }, { etiqueta: "No", valor: "no_acepto" }]);
    return bot("¿En qué más te puedo ayudar?", [{ etiqueta: "Nuevo presupuesto", valor: "reiniciar" }]);
  }
  function resumen() {
    var d = estado.datos, r = estado.ramo ? RAMOS[estado.ramo] : null;
    var lineas = ["Nuevo lead desde la web (asistente " + CFG.nombre + ")"];
    if (r) lineas.push("Ramo: " + r.etiqueta.replace(/^\S+\s/, ""));
    if (r) r.preguntas.forEach(function (q) { if (d[q.id]) lineas.push("• " + q.texto.replace(/\?.*$/, "?").replace(/^¿/, "") + " " + d[q.id]); });
    if (d.nombre) lineas.push("Nombre: " + d.nombre);
    if (d.contacto) lineas.push("Contacto: " + d.contacto);
    if (d.hora) lineas.push("Mejor hora para llamar: " + d.hora);
    if (d.tambien) lineas.push("También quiere revisar: " + d.tambien);
    if (d.rgpd) lineas.push("Consentimiento RGPD: " + d.rgpd);
    lineas.push("Origen: " + [ORIGEN.fuente, ORIGEN.medio, ORIGEN.campana].filter(Boolean).join(" / "));
    return lineas.join("\n");
  }
  // Venta cruzada: antes de cerrar, ofrece revisar un segundo seguro relacionado
  var CRUZADA = { auto: "hogar", hogar: "vida", vida: "decesos", salud: "vida", decesos: "hogar", pyme: "salud" };
  function ofrecerExtra() {
    var s = CRUZADA[estado.ramo];
    if (!s || !RAMOS[s] || ORDEN.indexOf(s) === -1) return cerrarVenta();
    estado.paso = "extra"; guardar();
    return bot("Una cosa más: muchos clientes ahorran juntando seguros en la misma agencia. ¿Quieres que te revisemos también el de " + RAMOS[s].etiqueta.replace(/^\S+\s/, "").toLowerCase() + "?", [
      { etiqueta: "Sí, revísalo también", valor: "extra:" + s },
      { etiqueta: "No, gracias", valor: "extra_no" }
    ]);
  }
  function cerrarVenta() {
    estado.paso = "fin"; guardar();
    guardarLead();
    bot("¡Perfecto, " + (estado.datos.nombre || "").split(" ")[0] + "! ✅ Ya tengo todo lo necesario.");
    var ops = [];
    if (CFG.whatsapp) ops.push({ etiqueta: "📲 Enviar por WhatsApp", valor: "enviar_wa" });
    if (CFG.email) ops.push({ etiqueta: "✉️ Enviar por email", valor: "enviar_mail" });
    return bot("Envíanos tu solicitud con un clic y un agente te preparará " + mc("el estudio comparativo", "tu presupuesto") + ", normalmente el mismo día laborable.", ops);
  }
  function derivar(directo) {
    var txt = directo ? "Hola, me gustaría hablar con un agente de " + CFG.agencia + "." : resumen();
    if (!CFG.whatsapp) {
      bot("Ahora mismo te paso con un agente por email.");
      return enviarMail(txt);
    }
    window.open("https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(txt), "_blank", "noopener");
    return bot("Te he abierto WhatsApp con tu solicitud. ¡Hablamos enseguida! 🙌");
  }
  function enviarMail(txt) {
    var asunto = "Solicitud de presupuesto" + (estado.ramo ? " - " + RAMOS[estado.ramo].etiqueta.replace(/^\S+\s/, "") : "");
    window.location.href = "mailto:" + CFG.email + "?subject=" + encodeURIComponent(asunto) + "&body=" + encodeURIComponent(txt || resumen());
    return bot("Te he abierto el correo con tu solicitud ya redactada. Solo tienes que darle a Enviar.");
  }
  function guardarLead() {
    // Gancho para integrar con un CRM o formulario (HubSpot, Google Sheets, Formspree…)
    var lead = { fecha: new Date().toISOString(), ramo: estado.ramo, datos: estado.datos, pagina: location.href, origen: ORIGEN };
    try { document.dispatchEvent(new CustomEvent("harvey:lead", { detail: lead })); } catch (e) {}
    if (CFG.webhook) {
      try { fetch(CFG.webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) }); } catch (e) {}
    }
  }
  function reiniciar() {
    estado = { paso: "ramo", ramo: null, idx: 0, datos: {} }; guardar();
    return bot("¡Vamos con ello! ¿Qué te gustaría asegurar?", opcionesRamo());
  }
})();
