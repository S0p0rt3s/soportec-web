/**
 * ============================================================================
 * ECOTRAZA INDUSTRIAL — Lógica Principal ES6
 * Funcionalidades:
 *  1. Navbar dinámico y cierre automático en móviles
 *  2. Contadores animados de métricas ambientales (IntersectionObserver)
 *  3. Filtro interactivo + búsqueda del Catálogo de Residuos Industriales
 *  4. Soporte táctil/clic para Flip Cards en iOS/Android
 *  5. Modal de Ficha Técnica dinámica y pre-llenado hacia el Cotizador
 *  6. Calculadora logística B2B en tiempo real + Validación y SweetAlert2
 * ============================================================================
 */

"use strict";

/* --------------------------------------------------------------------------
   Base de datos técnica para Fichas Modales y Estimador B2B
   -------------------------------------------------------------------------- */
const WASTE_SHEETS = {
  "aceites-usados": {
    title: "Aceites Lubricantes Usados y Borras",
    category: "Residuo Peligroso (RESPEL) — Hidrocarburos",
    code: "Basilea A3020 / NTP 900.058 (Marrón)",
    packaging: "Cilindros metálicos herméticos de 200 L con tapa zuncho o tanques IBC de 1,000 L sobre bandeja antiderrame.",
    transport: "Camión cisterna o furgón MATPEL con autorización MTC, kit de contención de hidrocarburos y GPS 24/7.",
    treatment: "Refinación por destilación al vacío para obtención de aceite base regenerado o formulación de combustible alternativo (CDR).",
    docs: "Manifiesto de Manejo de Residuos Peligrosos (SIGERSOL) + Certificado de Valorización Energética/Material.",
    selectValue: "RESPEL - Aceites lubricantes usados, borras y lodos"
  },
  "solventes-quimicos": {
    title: "Solventes, Envases y Lodos Industriales",
    category: "Residuo Peligroso (RESPEL) — Químico / Inflamable",
    code: "Basilea A3140 / A4130 — Clase NFPA / SGA",
    packaging: "Envases HDPE o tambores certificados UN con rotulado SGA/NFPA, hoja MSDS vigente y segregación por compatibilidad.",
    transport: "Unidad cerrada habilitada para mercancías peligrosas con piso estanco, puesta a tierra y extintores PQS.",
    treatment: "Recuperación de solventes por destilación fraccionada, neutralización físico-química o confinamiento en relleno de seguridad.",
    docs: "Manifiesto RESPEL firmado + Cadena de Custodia + Certificado de Tratamiento / Disposición Final.",
    selectValue: "RESPEL - Solventes, envases contaminados y baterías"
  },
  "biocontaminados": {
    title: "Residuos Hospitalarios y Biocontaminados",
    category: "Residuo Peligroso (RESPEL) — Riesgo Biológico",
    code: "NTS N.° 144-MINSA / Clase A y B",
    packaging: "Bolsas rojas de polietileno ≥ 50.8 micras y recipientes rígidos punzocortantes debidamente sellados.",
    transport: "Furgón refrigerado o isotérmico exclusivo para carga biocontaminada con desinfección post-servicio.",
    treatment: "Esterilización por autoclave industrial de vapor saturado o incineración controlada con lavado de gases.",
    docs: "Manifiesto de Residuos Biocontaminados + Certificado de Esterilización y Disposición Final.",
    selectValue: "RESPEL - Residuos hospitalarios y biocontaminados"
  },
  "chatarra-metales": {
    title: "Chatarra Ferrosa y Metales No Ferrosos",
    category: "No Peligroso Reaprovechable — Economía Circular",
    code: "NTP 900.058 (Amarillo) — Acero, Cobre, Aluminio, Bronce",
    packaging: "Contenedores Roll-Off de 12 a 30 m³, tolvas abiertas o parihuelas flejadas según granulometría.",
    transport: "Camión porta-contenedor Roll-Off o plataforma con grúa pluma articulada y pesaje en balanza certificada.",
    treatment: "Clasificación espectrométrica, corte/prensado hidráulico y fundición en horno eléctrico para lingotes y aleaciones.",
    docs: "Guía de Remisión Electrónica + Ticket de Balanza Calibrada + Certificado de Valorización Metalúrgica.",
    selectValue: "No Peligroso - Chatarra ferrosa y no ferrosa"
  },
  "plasticos-carton": {
    title: "Plásticos Industriales, Cartón, Madera y Vidrio",
    category: "No Peligroso Reaprovechable — Polímeros y Celulosa",
    code: "NTP 900.058 (Blanco / Azul / Plomo)",
    packaging: "Pacas compactadas, Big Bags de rafia o pallets zunchados protegidos de humedad y contaminación cruzada.",
    transport: "Furgón de gran volumen o camión compactador limpio con cobertura de lona impermeable.",
    treatment: "Segregación por resina (HDPE, PET, PP, Film), lavado, molienda y peletizado; reciclaje de pulpa y reparación de pallets.",
    docs: "Constancia de Trazabilidad Circular + Certificado de Reaprovechamiento (válido para reportes ESG e ISO 14001).",
    selectValue: "No Peligroso - Plásticos industriales, cartón, madera y vidrio"
  },
  "raee-equipos": {
    title: "RAEE — Aparatos Eléctricos y Electrónicos",
    category: "Régimen Especial RAEE — Decreto Supremo N.° 009-2019-MINAM",
    code: "Categorías 3, 4 y 6 (TI, Telecomunicaciones, Luminarias)",
    packaging: "Cajas palletizadas con film antiestático, contenedores cerrados para luminarias y resguardo para transformadores.",
    transport: "Furgón cerrado con inventario serializado (activos de baja) y precinto de seguridad desde planta.",
    treatment: "Desmantelamiento manual seguro, extracción de tarjetas PCB/metales preciosos (Au, Ag, Cu) y neutralización de fósforo/mercurio.",
    docs: "Acta de Baja y Destrucción Segura + Certificado de Valorización RAEE para auditoría patrimonial y ambiental.",
    selectValue: "RAEE - Servidores, cableado, luminarias y transformadores"
  },
  "liquidos-efluentes": {
    title: "Residuos Líquidos y Efluentes Industriales",
    category: "Líquidos y Emulsiones — Tratamiento Físico-Químico",
    code: "Emulsiones O/W, Aguas de Lavado y Lodos Líquidos",
    packaging: "Tanques de almacenamiento temporal, cisternas estacionarias o contenedores IBC sellados herméticamente.",
    transport: "Camión cisterna de vacío (Vacuum Truck) con bomba autocebante de alta succión y mangueras antiestáticas.",
    treatment: "Desemulsificación térmica/química, flotación por aire disuelto (DAF), ultrafiltración y control de DBO/DQO.",
    docs: "Informe de Ensayo Acreditado + Manifiesto de Efluentes + Certificado de Tratamiento en PTARI.",
    selectValue: "Líquidos - Aguas residuales industriales y emulsiones"
  },
  "rcd-construccion": {
    title: "Residuos de Construcción y Demolición (RCD)",
    category: "RCD Industrial — Obras Civiles y Ampliaciones",
    code: "D.S. 002-2022-VIVIENDA — Concreto, Escombros, Estructuras",
    packaging: "Cajas estacionarias de acero de 6 a 15 m³ en frentes de obra o acopio segregado de acero estructural.",
    transport: "Camión volquete de 15–20 m³ con malla cobertora o unidad Roll-Off para zonas de acceso restringido.",
    treatment: "Chancado y cribado para obtención de áridos reciclados de subbase; recuperación integral de acero estructural.",
    docs: "Certificado de Disposición/Valorización en Escombrera Autorizada + Manifiesto de Obra.",
    selectValue: "RCD - Escombros, concreto y restos metálicos"
  }
};

/* --------------------------------------------------------------------------
   Inicialización del DOM
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initNavbarScroll();
  initCounters();
  initWasteCatalogFilter();
  initFlipCardsAccessibility();
  initTechnicalSheetModal();
  initQuoteCalculatorAndForm();
  setCurrentYear();
});

/* --------------------------------------------------------------------------
   1. Efecto Scroll en Navbar y cierre móvil
   -------------------------------------------------------------------------- */
function initNavbarScroll() {
  const navbar = document.querySelector(".navbar-corporate");
  if (!navbar) return;

  const toggleScrolled = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  };

  toggleScrolled();
  window.addEventListener("scroll", toggleScrolled, { passive: true });

  // Cerrar el menú colapsable en móvil al pulsar un enlace (excepto toggles dropdown)
  const navCollapse = document.getElementById("navbarMain");
  if (navCollapse && typeof bootstrap !== "undefined") {
    const navLinks = navCollapse.querySelectorAll("a.nav-link:not(.dropdown-toggle), a.dropdown-item, a.btn-amber");
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth < 992 && navCollapse.classList.contains("show")) {
          const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapse);
          bsCollapse.hide();
        }
      });
    });
  }
}

/* --------------------------------------------------------------------------
   2. Contadores Animados en Estadísticas de Impacto
   -------------------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll("[data-counter]");
  if (!counters.length) return;

  const animateValue = (el) => {
    const target = Number(el.dataset.counter || 0);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1200;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current.toLocaleString("es-PE")}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateValue(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((el) => observer.observe(el));
  } else {
    counters.forEach((el) => animateValue(el));
  }
}

/* --------------------------------------------------------------------------
   3. Filtro Interactivo + Búsqueda del Catálogo de Residuos
   -------------------------------------------------------------------------- */
function initWasteCatalogFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const wasteItems = document.querySelectorAll(".waste-item");
  const searchInput = document.getElementById("wasteSearchInput");
  const visibleBadge = document.getElementById("wasteVisibleCount");
  const emptyState = document.getElementById("wasteEmptyState");

  if (!filterBtns.length || !wasteItems.length) return;

  let activeCategory = "all";

  const applyFilter = () => {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    wasteItems.forEach((item) => {
      const category = item.dataset.category || "";
      const keywords = (item.dataset.keywords || item.textContent || "").toLowerCase();

      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesQuery = !query || keywords.includes(query);

      if (matchesCategory && matchesQuery) {
        item.classList.remove("is-hidden");
        visibleCount++;
      } else {
        item.classList.add("is-hidden");
      }
    });

    if (visibleBadge) {
      visibleBadge.textContent = `${visibleCount} ${visibleCount === 1 ? "categoría visible" : "categorías visibles"}`;
    }

    if (emptyState) {
      emptyState.classList.toggle("d-none", visibleCount > 0);
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      activeCategory = btn.dataset.filter || "all";
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }

  // Botón de reinicio si la búsqueda no arroja resultados
  const resetBtn = document.getElementById("resetWasteFilterBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) allBtn.click();
    });
  }

  applyFilter();
}

/* --------------------------------------------------------------------------
   4. Flip Cards: Soporte Táctil (iOS/Android) y Accesibilidad por Teclado
   -------------------------------------------------------------------------- */
function initFlipCardsAccessibility() {
  const cards = document.querySelectorAll(".flip-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    // Alternar giro al hacer clic (útil en dispositivos táctiles sin hover)
    card.addEventListener("click", (event) => {
      if (event.target.closest("button, a")) return;
      card.classList.toggle("is-flipped");
    });

    // Accesibilidad con teclado (Enter / Espacio)
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        if (event.target.closest("button, a")) return;
        event.preventDefault();
        card.classList.toggle("is-flipped");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. Modal Informativo de Ficha Técnica del Residuo
   -------------------------------------------------------------------------- */
function initTechnicalSheetModal() {
  const modalEl = document.getElementById("wasteDetailModal");
  if (!modalEl || typeof bootstrap === "undefined") return;

  const modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
  const quoteBtn = document.getElementById("modalQuoteWasteBtn");
  let selectedWasteForQuote = "";

  document.querySelectorAll("[data-waste-id]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = trigger.dataset.wasteId;
      const sheet = WASTE_SHEETS[id];
      if (!sheet) return;

      document.getElementById("modalWasteTitle").textContent = sheet.title;
      document.getElementById("modalWasteCategory").textContent = sheet.category;
      document.getElementById("modalWasteCode").textContent = sheet.code;
      document.getElementById("modalWastePackaging").textContent = sheet.packaging;
      document.getElementById("modalWasteTransport").textContent = sheet.transport;
      document.getElementById("modalWasteTreatment").textContent = sheet.treatment;
      document.getElementById("modalWasteDocs").textContent = sheet.docs;

      selectedWasteForQuote = sheet.selectValue;
      modalInstance.show();
    });
  });

  if (quoteBtn) {
    quoteBtn.addEventListener("click", () => {
      modalInstance.hide();
      const wasteSelect = document.getElementById("wasteType");
      if (wasteSelect && selectedWasteForQuote) {
        wasteSelect.value = selectedWasteForQuote;
        wasteSelect.dispatchEvent(new Event("change"));
      }
      const quoteSection = document.getElementById("cotizador");
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }
}

/* --------------------------------------------------------------------------
   6. Calculadora Logística Rápida + Validación B2B con SweetAlert2
   -------------------------------------------------------------------------- */
function initQuoteCalculatorAndForm() {
  const form = document.getElementById("b2bQuoteForm");
  if (!form) return;

  const wasteTypeEl = document.getElementById("wasteType");
  const volumeEl = document.getElementById("wasteVolume");
  const unitEl = document.getElementById("wasteUnit");
  const frequencyEl = document.getElementById("pickupFrequency");

  const estClassificationEl = document.getElementById("estClassification");
  const estEquivalentEl = document.getElementById("estEquivalent");
  const estFleetEl = document.getElementById("estFleet");
  const estDocumentEl = document.getElementById("estDocument");

  /**
   * Calcula en tiempo real la equivalencia en toneladas, unidad vehicular
   * sugerida y documentación legal exigida según el residuo y volumen.
   */
  const updateEstimator = () => {
    const wasteText = wasteTypeEl.value || "";
    const volume = Math.max(0, parseFloat(volumeEl.value) || 0);
    const unit = unitEl.value;

    // Conversión aproximada a toneladas métricas para dimensionamiento de flota
    let tons = 0;
    if (unit === "tn") tons = volume;
    else if (unit === "kg") tons = volume / 1000;
    else if (unit === "cilindros") tons = volume * 0.18; // ~180 kg promedio por cilindro de 200 L
    else if (unit === "m3") tons = volume * 0.85;

    const isRespel = wasteText.startsWith("RESPEL") || wasteText.startsWith("Líquidos");
    const isRaee = wasteText.startsWith("RAEE");

    if (estClassificationEl) {
      if (!wasteText) estClassificationEl.textContent = "Seleccione tipo de residuo";
      else if (isRespel) estClassificationEl.textContent = "Peligroso / Control Especial";
      else if (isRaee) estClassificationEl.textContent = "Régimen Especial RAEE";
      else estClassificationEl.textContent = "No Peligroso / Circular";
    }

    if (estEquivalentEl) {
      estEquivalentEl.textContent = volume > 0 ? `${tons.toFixed(2)} Tn aprox.` : "0.00 Tn";
    }

    if (estFleetEl) {
      if (wasteText.startsWith("Líquidos")) {
        estFleetEl.textContent = "Cisterna Vacuum + Bomba";
      } else if (isRespel) {
        estFleetEl.textContent = tons > 5 ? "Semirremolque MATPEL" : "Furgón Estanco MATPEL";
      } else if (wasteText.startsWith("RCD")) {
        estFleetEl.textContent = "Volquete / Tolva Roll-Off";
      } else {
        estFleetEl.textContent = tons > 6 ? "Contenedor Roll-Off 20 m³" : "Furgón / Plataforma GPS";
      }
    }

    if (estDocumentEl) {
      estDocumentEl.textContent = isRespel
        ? "Manifiesto RESPEL + SIGERSOL"
        : isRaee
        ? "Acta de Baja + Cert. RAEE"
        : "Certificado de Valorización";
    }
  };

  [wasteTypeEl, volumeEl, unitEl, frequencyEl].forEach((el) => {
    if (el) {
      el.addEventListener("input", updateEstimator);
      el.addEventListener("change", updateEstimator);
    }
  });
  updateEstimator();

  // Envío del formulario con validación estricta y alerta SweetAlert2
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const company = document.getElementById("companyName").value.trim();
    const taxId = document.getElementById("companyRuc").value.trim();
    const contactName = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const phone = document.getElementById("contactPhone").value.trim();
    const city = document.getElementById("plantLocation").value.trim();
    const wasteType = wasteTypeEl.value;
    const volume = parseFloat(volumeEl.value);
    const unitLabel = unitEl.options[unitEl.selectedIndex].text;
    const frequency = frequencyEl.value;
    const notes = document.getElementById("technicalNotes").value.trim();
    const acceptPolicy = document.getElementById("acceptPolicy").checked;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errors = [];

    if (!wasteType) errors.push("Seleccione el tipo de residuo industrial.");
    if (isNaN(volume) || volume <= 0) errors.push("Ingrese un volumen estimado mayor a cero.");
    if (!frequency) errors.push("Seleccione la frecuencia de recolección.");
    if (company.length < 3) errors.push("Ingrese la Razón Social de su empresa.");
    if (!/^[0-9A-Za-z-]{8,15}$/.test(taxId)) errors.push("Ingrese un RUC o ID Fiscal válido (8 a 15 caracteres).");
    if (contactName.length < 3) errors.push("Ingrese el nombre del responsable de planta / SSOMA.");
    if (!emailRegex.test(email)) errors.push("Ingrese un correo corporativo válido.");
    if (phone.length < 7) errors.push("Ingrese un número telefónico o WhatsApp de contacto.");
    if (!acceptPolicy) errors.push("Debe aceptar el tratamiento de datos para emitir la cotización.");

    if (errors.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Verifique los datos técnicos",
        html: `<ul class="text-start small mb-0">${errors.map((err) => `<li>${escapeHtml(err)}</li>`).join("")}</ul>`,
        confirmButtonText: "Corregir campos",
        confirmButtonColor: "#F59E0B"
      });
      return;
    }

    const ticketCode = `COT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fleetSuggested = estFleetEl ? estFleetEl.textContent : "Unidad Autorizada EO-RS";
    const docSuggested = estDocumentEl ? estDocumentEl.textContent : "Certificado Ambiental";

    Swal.fire({
      icon: "success",
      title: "Solicitud de Cotización Registrada",
      width: 620,
      html: `
        <div class="text-start" style="font-size: 0.92rem;">
          <p class="mb-2">
            Código de seguimiento: <strong class="text-success">${escapeHtml(ticketCode)}</strong>
          </p>
          <div class="p-3 rounded-3 mb-3" style="background:#F4F6F9; border:1px solid #DDE3EC;">
            <div><strong>Empresa:</strong> ${escapeHtml(company)} (ID: ${escapeHtml(taxId)})</div>
            <div><strong>Responsable:</strong> ${escapeHtml(contactName)} — ${escapeHtml(phone)}</div>
            <div><strong>Ubicación de Planta:</strong> ${escapeHtml(city || "Por confirmar en llamada técnica")}</div>
            <hr class="my-2">
            <div><strong>Corriente de Residuo:</strong> ${escapeHtml(wasteType)}</div>
            <div><strong>Volumen / Frecuencia:</strong> ${escapeHtml(String(volume))} ${escapeHtml(unitLabel)} · ${escapeHtml(frequency)}</div>
            <div><strong>Unidad Sugerida:</strong> ${escapeHtml(fleetSuggested)}</div>
            <div><strong>Trazabilidad Incluida:</strong> ${escapeHtml(docSuggested)}</div>
            ${notes ? `<div class="mt-2"><strong>Notas técnicas:</strong> ${escapeHtml(notes)}</div>` : ""}
          </div>
          <p class="small text-muted mb-0">
            Un ingeniero ambiental especialista EO-RS enviará la propuesta técnico-económica a
            <strong>${escapeHtml(email)}</strong> en menos de 4 horas hábiles.
          </p>
        </div>
      `,
      confirmButtonText: "Entendido",
      confirmButtonColor: "#0F5132",
      showDenyButton: true,
      denyButtonText: '<i class="fa-brands fa-whatsapp me-1"></i> Enviar por WhatsApp',
      denyButtonColor: "#128C7E"
    }).then((result) => {
      if (result.isDenied) {
        const waText = encodeURIComponent(
          `Hola EcoTraza Industrial, generé la solicitud ${ticketCode} para ${company} (${taxId}). Residuo: ${wasteType}, Volumen: ${volume} ${unitLabel}, Frecuencia: ${frequency}.`
        );
        window.open(`https://wa.me/51999888777?text=${waText}`, "_blank", "noopener,noreferrer");
      }
      form.reset();
      updateEstimator();
    });
  });
}

/* --------------------------------------------------------------------------
   Utilidades
   -------------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function setCurrentYear() {
  const yearEls = document.querySelectorAll("[data-current-year]");
  const year = new Date().getFullYear();
  yearEls.forEach((el) => {
    el.textContent = year;
  });
}
