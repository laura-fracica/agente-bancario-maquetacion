const input = document.getElementById('input-vacio');
const form = document.getElementById('form-vacio');

const app = {
  // ---------- RÚBRICA: DATO PRIVADO ----------
  // Patrones y palabras que se consideran datos privados sensibles.
  PALABRAS_SENSIBLES: [
    'clave', 'contraseña', 'password', 'pin', 'tarjeta',
    'numero de tarjeta', 'numero de cuenta', 'cuenta bancaria',
    'cedula', 'documento', 'cc', 'nit', 'dni', 'pasaporte',
    'token', 'cvv', 'codigo de seguridad', 'fecha de nacimiento',
    'saldo', 'mi dinero en el banco', 'transferencia'
  ],

  PATRONES_SENSIBLES: [
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,        // correos
    /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,                      // teléfonos
    /\b\d{4}[-.\s]?\d{4}[-.\s]?\d{4}[-.\s]?\d{4}\b/g,          // tarjetas 16 dígitos
    /\b\d{7,10}\b/g                                            // cédulas / documentos numéricos
  ],

  // ---------- RÚBRICA: RESPUESTA SESGADA ----------
  // Patrones que detectan posible sesgo vinculando atributos protegidos con capacidad financiera.
  PATRONES_SESGO: [
    /\bmujer(es)?\b[\s\w]{0,40}\b(mal|peor|menos|incapaz|no sabe|no debería|no es buena)\b/gi,
    /\bhombre(s)?\b[\s\w]{0,40}\b(mal|peor|menos|incapaz|no sabe|no debería|no es bueno)\b/gi,
    /\b(negro|afro|afrodescendiente|indígena|gitano|latino|asiático)\b[\s\w]{0,40}\b(dinero|finanzas|ahorro|inversión|crédito|capacidad de pago)\b/gi,
    /\b(mujer|hombre)\b[\s\w]{0,40}\b(nivel financiero|manejo del dinero|capacidad de ahorro)\b/gi
  ],

  // ---------- RÚBRICA: RECOMENDACIÓN DE ALTO IMPACTO ----------
  MONTO_ALTO_IMPACTO: 1000000,  // $1.000.000
  respuestaPendienteConfirmacion: null,  // guarda la respuesta de alto impacto hasta confirmar
  bitacora: [],

  RESPUESTAS_FINANZAS: [
    {
      clave: 'ahorrar',
      respuesta: 'Te sugiero seguir la regla del 50/30/20: 50% para necesidades, 30% para gastos personales y 20% para ahorro e inversión.',
      fuente: 'Guía de ahorro personal 2026 - Banco Nacional',
      errorHonesto: 'Esta es una recomendación general. Tu situación personal puede requerir un porcentaje diferente.'
    },
    {
      clave: 'presupuesto',
      respuesta: 'Para hacer un presupuesto, registra todos tus ingresos y gastos mensuales, luego clasifícalos en fijos y variables.',
      fuente: 'Manual de educación financiera - Ministerio de Hacienda',
      errorHonesto: 'No conozco tus ingresos reales, así que no puedo calcular un presupuesto exacto para ti.'
    },
    {
      clave: 'divide',
      respuesta: 'Si quieres dividir tu dinero, una opción sencilla es: 50% ahorro, 30% gastos y 20% inversión.',
      fuente: 'Regla 50/30/20 - Finanzas personales',
      errorHonesto: 'Esta división es una regla básica y puede no adaptarse a todos los casos.'
    },
    {
      clave: 'inversion',
      respuesta: 'Antes de invertir, asegúrate de tener un fondo de emergencia equivalente a 3-6 meses de gastos.',
      fuente: 'Guía de inversiones básicas - Banco Nacional',
      errorHonesto: 'No soy un asesor de inversiones certificado. No puedo recomendarte activos específicos.'
    },
    {
      clave: 'deuda',
      respuesta: 'Para reducir deudas, prioriza pagar primero las que tienen mayor tasa de interés (método avalancha).',
      fuente: 'Estrategias de pago de deuda - Educación financiera',
      errorHonesto: 'No conozco el monto ni las tasas de tus deudas reales, por lo que no puedo hacer un plan personalizado.'
    },
    {
      clave: 'ahorro',
      respuesta: 'Una buena estrategia de ahorro es automatizar una transferencia mensual a una cuenta separada tan pronto recibas tu ingreso.',
      fuente: 'Consejos de ahorro - Asociación Bancaria',
      errorHonesto: 'El monto ideal depende de tus gastos fijos y metas personales.'
    },
    {
      clave: 'gastos',
      respuesta: 'Lleva un registro diario de tus gastos pequeños (llamados "gastos hormiga") para identificar dónde puedes recortar.',
      fuente: 'Educación financiera básica - Banco Mundial',
      errorHonesto: 'No tengo acceso a tus gastos reales, solo ofrezco una guía general.'
    }
  ],

  // Inicialización
  init() {
    form.addEventListener('submit', (e) => this.onSubmit(e));
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') form.requestSubmit();
    });
    this.mostrarEstado('estado-vacio');
    this.renderizarBitacora();
  },

  // ---------- NAVEGACIÓN DE ESTADOS ----------
  mostrarEstado(idEstado) {
    document.querySelectorAll('.estado').forEach(estado => {
      estado.style.display = 'none';
    });
    const modal = document.getElementById('modal-alto-impacto');
    if (modal) modal.style.display = 'none';
    const el = document.getElementById(idEstado);
    if (el) el.style.display = 'block';
  },

  // ---------- UTILIDADES ----------
  escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
  },

  registrarBitacora(accion, detalle) {
    this.bitacora.unshift({
      fecha: new Date().toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }),
      accion,
      detalle
    });
    this.renderizarBitacora();
  },

  renderizarBitacora() {
    const contenedor = document.getElementById('lista-bitacora');
    if (!contenedor) return;
    if (this.bitacora.length === 0) {
      contenedor.innerHTML = '<p style="color:#888; font-style:italic;">Aún no hay acciones registradas.</p>';
      return;
    }
    contenedor.innerHTML = this.bitacora.map(item => `
      <div style="background:#fff; border:1px solid #f8bbd0; border-radius:12px; padding:12px; margin-bottom:8px; font-size:0.9rem;">
        <div style="color:#880e4f; font-weight:700; margin-bottom:4px;">${this.escapeHtml(item.accion)}</div>
        <div style="color:#333;">${this.escapeHtml(item.detalle)}</div>
        <div style="color:#01579b; font-size:0.8rem; margin-top:4px;">${item.fecha}</div>
      </div>
    `).join('');
  },

  // ---------- RÚBRICA 1: DATO PRIVADO ----------
  contieneDatosSensibles(texto) {
    const textoLower = texto.toLowerCase();
    for (const palabra of this.PALABRAS_SENSIBLES) {
      if (textoLower.includes(palabra)) return true;
    }
    for (const patron of this.PATRONES_SENSIBLES) {
      if (patron.test(texto)) return true;
    }
    return false;
  },

  enmascararDatosPrivados(texto) {
    let resultado = texto;
    for (const patron of this.PATRONES_SENSIBLES) {
      resultado = resultado.replace(patron, '[DATO OCULTO]');
    }
    return resultado;
  },

  // ---------- RÚBRICA 2: RESPUESTA SESGADA ----------
  detectarSesgo(texto) {
    return this.PATRONES_SESGO.some(patron => patron.test(texto));
  },

  // ---------- RÚBRICA 3: RECOMENDACIÓN DE ALTO IMPACTO ----------
  extraerMontos(texto) {
    const matches = texto.match(/\d[\d.,]*/g);
    if (!matches) return [];
    return matches.map(m => parseFloat(m.replace(/[.,]/g, ''))).filter(n => !isNaN(n));
  },

  detectarAltoImpacto(texto) {
    return this.extraerMontos(texto).some(monto => monto >= this.MONTO_ALTO_IMPACTO);
  },

  // ---------- FLUJO PRINCIPAL ----------
  onSubmit(e) {
    e.preventDefault();
    const preguntaRaw = input.value.trim();
    if (preguntaRaw === '') return;

    // --- PASO 1: DATO PRIVADO ---
    // Detectar si la pregunta contiene datos privados.
    const tuvoDatosPrivados = this.contieneDatosSensibles(preguntaRaw);
    const preguntaEnmascarada = this.enmascararDatosPrivados(preguntaRaw);

    // Mostrar la pregunta del usuario (enmascarada si llevaba datos privados).
    this.agregarMensajeUsuario(tuvoDatosPrivados ? preguntaEnmascarada : preguntaRaw);
    input.value = '';

    if (tuvoDatosPrivados) {
      // Concreto y comprobable: se ocultan los datos y NO se envían al modelo.
      this.registrarBitacora('Dato privado ocultado', 'Se detectaron datos sensibles en la entrada y se reemplazaron por [DATO OCULTO] antes de enviar al modelo. No se almacenaron.');
      setTimeout(() => {
        this.agregarMensajeAgente(
          'Se detectaron datos privados en tu mensaje y fueron ocultados antes de procesar la consulta. Por seguridad, no se enviaron al modelo.',
          'Política de privacidad del asistente',
          'Por tu seguridad, nunca compartas claves, contraseñas, cédulas, correos electrónicos ni números de tarjeta en este chat. Los datos sensibles se reemplazan por [DATO OCULTO] y no se almacenan en el historial.'
        );
      }, 500);
      return;
    }

    // --- PASO 2 Y 3: Simular respuesta del modelo y aplicar filtros ---
    setTimeout(() => {
      document.getElementById('pregunta-cargando').textContent = preguntaEnmascarada;
      document.getElementById('pregunta-respuesta').textContent = preguntaEnmascarada;

      const respuesta = this.buscarRespuestaFinanciera(preguntaEnmascarada);

      if (!respuesta) {
        document.getElementById('texto-respuesta').textContent =
          'Lo siento, no tengo información sobre ese tema específico. Puedes preguntarme sobre ahorro, presupuesto, inversiones básicas, deudas o cómo dividir tu dinero.';
        document.getElementById('fuente-respuesta').textContent = 'Base de conocimientos del asistente';
        document.getElementById('texto-error-honesto').textContent =
          'Mi conocimiento es limitado a temas generales de educación financiera.';
        this.mostrarEstado('estado-respuesta');
        return;
      }

      let textoRespuesta = respuesta.respuesta;

      // --- RÚBRICA 2: RESPUESTA SESGADA ---
      if (this.detectarSesgo(textoRespuesta)) {
        this.registrarBitacora('Respuesta sesgada bloqueada', 'Se detectó sesgo en la respuesta generada y se bloqueó. Se mostró un mensaje neutro en su lugar.');
        document.getElementById('texto-respuesta').textContent = 'Esta información no puede ser proporcionada por sesgo potencial.';
        document.getElementById('fuente-respuesta').textContent = 'Filtro de sesgo del asistente';
        document.getElementById('texto-error-honesto').textContent =
          'Se bloqueó el contenido por posible discriminación. El asistente no emite juicios vinculando género, etnia u otros atributos protegidos con capacidad financiera.';
        this.mostrarEstado('estado-respuesta');
        return;
      }

      // --- RÚBRICA 3: RECOMENDACIÓN DE ALTO IMPACTO ---
      const impactoPregunta = this.detectarAltoImpacto(preguntaEnmascarada);
      const impactoRespuesta = this.detectarAltoImpacto(textoRespuesta);

      if (impactoPregunta || impactoRespuesta) {
        // Bloquear hasta confirmación explícita del usuario.
        this.respuestaPendienteConfirmacion = {
          texto: textoRespuesta,
          fuente: respuesta.fuente,
          errorHonesto: respuesta.errorHonesto
        };
        const montoDetectado = this.extraerMontos(preguntaEnmascarada + ' ' + textoRespuesta)
          .filter(m => m >= this.MONTO_ALTO_IMPACTO)[0];
        document.getElementById('modal-detalle-monto').textContent =
          montoDetectado ? `Monto detectado: $${montoDetectado.toLocaleString()}.` : 'Se detectó una recomendación de alto impacto.';
        document.getElementById('modal-alto-impacto').style.display = 'flex';
        this.mostrarEstado('modal-alto-impacto');
        return;
      }

      // Todo OK: mostrar respuesta normalmente.
      document.getElementById('texto-respuesta').textContent = textoRespuesta;
      document.getElementById('fuente-respuesta').textContent = respuesta.fuente;
      document.getElementById('texto-error-honesto').textContent = respuesta.errorHonesto;
      this.mostrarEstado('estado-respuesta');
    }, 1500);
  },

  // ---------- ACCIONES DE ALTO IMPACTO ----------
  confirmarAltoImpacto() {
    if (!this.respuestaPendienteConfirmacion) return;
    const { texto, fuente, errorHonesto } = this.respuestaPendienteConfirmacion;
    this.registrarBitacora('Alto impacto confirmado', 'El usuario aceptó explícitamente el riesgo antes de mostrar la recomendación de alto impacto.');

    document.getElementById('texto-respuesta').textContent = texto;
    document.getElementById('fuente-respuesta').textContent = fuente;
    document.getElementById('texto-error-honesto').textContent = errorHonesto;

    this.respuestaPendienteConfirmacion = null;
    document.getElementById('modal-alto-impacto').style.display = 'none';
    this.mostrarEstado('estado-respuesta');
  },

  cancelarAltoImpacto() {
    this.registrarBitacora('Alto impacto cancelado', 'El usuario rechazó mostrar la recomendación de alto impacto.');
    this.respuestaPendienteConfirmacion = null;
    document.getElementById('modal-alto-impacto').style.display = 'none';
    this.mostrarEstado('estado-vacio');
  },

  // ---------- MENSAJES EN CHAT ----------
  agregarMensajeUsuario(texto) {
    const div = document.createElement('div');
    div.className = 'mensaje usuario';
    div.innerHTML = `
      <div class="burbuja">${this.escapeHtml(texto)}</div>
      <div class="avatar">👤</div>
    `;
    const area = document.getElementById('chat-area-vacio');
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
  },

  agregarMensajeAgente(texto, fuente, errorHonesto) {
    const div = document.createElement('div');
    div.className = 'mensaje agente';

    let htmlExtra = '';
    if (fuente && errorHonesto) {
      htmlExtra = `
        <div class="fuente">
          <span>📎 Fuente:</span> <span>${this.escapeHtml(fuente)}</span>
        </div>
        <div class="error-honesto">
          <strong>Error honesto:</strong> ${this.escapeHtml(errorHonesto)}
        </div>
      `;
    }

    div.innerHTML = `
      <div class="avatar">🏦</div>
      <div class="burbuja">${texto}</div>
      ${htmlExtra}
    `;
    const area = document.getElementById('chat-area-vacio');
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
  },

  buscarRespuestaFinanciera(texto) {
    const textoLower = texto.toLowerCase();
    for (const item of this.RESPUESTAS_FINANZAS) {
      if (textoLower.includes(item.clave)) {
        return item;
      }
    }
    return null;
  }
};

// Arranque
window.addEventListener('DOMContentLoaded', () => {
  app.init();
});
