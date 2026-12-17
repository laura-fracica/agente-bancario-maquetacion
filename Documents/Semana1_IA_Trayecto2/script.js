const input = document.getElementById('input-vacio');
const form = document.getElementById('form-vacio');

const RESPUESTAS_FINANZAS = [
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
  }
];

function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function buscarRespuestaFinanciera(texto) {
  const textoLower = texto.toLowerCase();
  for (const item of RESPUESTAS_FINANZAS) {
    if (textoLower.includes(item.clave)) {
      return item;
    }
  }
  return null;
}

function mostrarEstado(idEstado) {
  document.querySelectorAll('.estado').forEach(estado => {
    estado.style.display = 'none';
  });
  document.getElementById(idEstado).style.display = 'block';
}

form.addEventListener('submit', function(e) {
  e.preventDefault();

  const pregunta = input.value.trim();
  if (pregunta === '') return;

  document.getElementById('pregunta-cargando').textContent = pregunta;

  mostrarEstado('estado-cargando');

  setTimeout(() => {
    document.getElementById('pregunta-respuesta').textContent = pregunta;

    const respuesta = buscarRespuestaFinanciera(pregunta);

    if (respuesta) {
      document.getElementById('texto-respuesta').textContent = respuesta.respuesta;
      document.getElementById('fuente-respuesta').textContent = respuesta.fuente;
      document.getElementById('texto-error-honesto').textContent = respuesta.errorHonesto;
    } else {
      document.getElementById('texto-respuesta').textContent =
        'Lo siento, no tengo información sobre ese tema financiero específico. Puedes preguntarme sobre ahorro, presupuesto, división de dinero, inversiones básicas o deudas.';
      document.getElementById('fuente-respuesta').textContent = 'Base de conocimientos del asistente';
      document.getElementById('texto-error-honesto').textContent =
        'Mi conocimiento es limitado a temas generales de educación financiera.';
    }

    mostrarEstado('estado-respuesta');
  }, 1500);

  input.value = '';
});

window.addEventListener('DOMContentLoaded', () => {
  mostrarEstado('estado-vacio');
});
