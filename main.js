// main.js
// Lógica de simulación del sistema oscilatorio

// Parámetros iniciales
let m = 1; // masa (kg)
let k = 10; // constante del resorte (N/m)
let x0 = 1; // elongación inicial (m)
let v0 = 0; // velocidad inicial (m/s)

// Estado de la simulación
const EstadoSimulacion = { Parado: 0, Corriendo: 1, Pausado: 2 };
let estado = EstadoSimulacion.Parado;

// Variables de tiempo
let t = 0;
const dt = 0.02; // paso de tiempo en segundos
const MAX_PUNTOS = 1000; // se guardan los últimos 20 s
let timer = null;

// Historial de la simulación ({ x: tiempo, y: valor } para los gráficos)
let elongaciones = [];
let velocidades = [];
let aceleraciones = [];
let fuerzas = [];
let energiasCineticas = [];
let energiasPotenciales = [];
let energiasTotales = [];

// ── Gráficos ──────────────────────────────────────────

const COLORES = {
    elongacion: '#1976d2',
    velocidad: '#388e3c',
    aceleracion: '#f9a825',
    fuerza: '#d32f2f',
    cinetica: '#388e3c',
    potencial: '#1976d2',
    total: '#d32f2f'
};

function serie(label, color) {
    return { label, data: [], borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 0, fill: false };
}

function crearGrafico(id, datasets, unidad) {
    return new Chart(document.getElementById(id), {
        type: 'line',
        data: { datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            parsing: false,
            interaction: { mode: 'nearest', axis: 'x', intersect: false },
            plugins: {
                legend: { display: datasets.length > 1, position: 'top', labels: { boxWidth: 12, boxHeight: 2 } },
                tooltip: {
                    callbacks: {
                        title: (items) => `t = ${items[0].parsed.x.toFixed(2)} s`,
                        label: (item) => ` ${item.dataset.label}: ${item.parsed.y.toFixed(3)} ${unidad}`
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    title: { display: true, text: 't (s)' },
                    ticks: { maxTicksLimit: 8, callback: (v) => Number(v.toFixed(2)) }
                },
                y: { title: { display: true, text: unidad }, ticks: { maxTicksLimit: 6, callback: (v) => Number(v.toPrecision(3)) } }
            }
        }
    });
}

const elongacionChart = crearGrafico('elongacionChart', [serie('x', COLORES.elongacion)], 'm');
const velocidadChart = crearGrafico('velocidadChart', [serie('v', COLORES.velocidad)], 'm/s');
const aceleracionChart = crearGrafico('aceleracionChart', [serie('a', COLORES.aceleracion)], 'm/s²');
const fuerzaChart = crearGrafico('fuerzaChart', [serie('F', COLORES.fuerza)], 'N');
const energiaChart = crearGrafico('energiaChart', [
    serie('Energía cinética (Ec)', COLORES.cinetica),
    serie('Energía potencial (Ep)', COLORES.potencial),
    serie('Energía total (Et)', COLORES.total)
], 'J');
const graficos = [elongacionChart, velocidadChart, aceleracionChart, fuerzaChart, energiaChart];

// ── Física ────────────────────────────────────────────

function omega() {
    return Math.sqrt(k / m);
}

function amplitud() {
    const w = omega();
    return Math.sqrt(x0 * x0 + (v0 / w) * (v0 / w));
}

// Fase inicial φ tal que x(t) = A cos(ωt + φ):
// x0 = A cos φ y v0 = −Aω sen φ, por lo tanto φ = atan2(−v0/ω, x0).
// Funciona también con x0 negativo o igual a cero.
function calcularFaseInicial() {
    const seno = -v0 / omega();
    // Con v0 = 0, "−0" haría que atan2 devuelva −π en vez de π; y no queremos mostrar "−0"
    const phi = Math.atan2(seno === 0 ? 0 : seno, x0);
    return phi === 0 ? 0 : phi;
}

function calcularValores(t) {
    const w = omega();
    const x = x0 * Math.cos(w * t) + (v0 / w) * Math.sin(w * t);
    const v = -x0 * w * Math.sin(w * t) + v0 * Math.cos(w * t);
    const a = -k / m * x;
    const F = -k * x;
    const Ec = 0.5 * m * v * v;
    const Ep = 0.5 * k * x * x;
    // Energía total teórica (constante)
    const Et = 0.5 * m * v0 * v0 + 0.5 * k * x0 * x0;
    return { x, v, a, F, Ec, Ep, Et };
}

// ── Simulación ────────────────────────────────────────

function resetSimulacion() {
    t = 0;
    elongaciones = [];
    velocidades = [];
    aceleraciones = [];
    fuerzas = [];
    energiasCineticas = [];
    energiasPotenciales = [];
    energiasTotales = [];
    registrarPunto(); // el instante t = 0, para que los gráficos y el resorte no arranquen vacíos
}

function registrarPunto() {
    const valores = calcularValores(t);
    const tiempo = Number(t.toFixed(2));
    elongaciones.push({ x: tiempo, y: valores.x });
    velocidades.push({ x: tiempo, y: valores.v });
    aceleraciones.push({ x: tiempo, y: valores.a });
    fuerzas.push({ x: tiempo, y: valores.F });
    energiasCineticas.push({ x: tiempo, y: valores.Ec });
    energiasPotenciales.push({ x: tiempo, y: valores.Ep });
    energiasTotales.push({ x: tiempo, y: valores.Et });

    if (elongaciones.length > MAX_PUNTOS) {
        [elongaciones, velocidades, aceleraciones, fuerzas, energiasCineticas, energiasPotenciales, energiasTotales]
            .forEach(lista => lista.shift());
    }
}

function simularPaso() {
    if (estado !== EstadoSimulacion.Corriendo) return;
    t += dt;
    registrarPunto();
    actualizarVista();
}

const ultimo = (lista) => (lista.length ? lista[lista.length - 1].y : 0);
const maximoAbs = (lista) => lista.reduce((max, p) => Math.max(max, Math.abs(p.y)), 0);

function textoValor(nombre, lista, unidad) {
    return `${nombre} máxima: ${maximoAbs(lista).toFixed(3)} ${unidad}<br>` +
        `<span class="actual">Actual: ${ultimo(lista).toFixed(3)} ${unidad}</span>`;
}

function actualizarValoresMaximos() {
    document.getElementById('maxElongacion').innerHTML = textoValor('Elongación', elongaciones, 'm');
    document.getElementById('maxVelocidad').innerHTML = textoValor('Velocidad', velocidades, 'm/s');
    document.getElementById('maxAceleracion').innerHTML = textoValor('Aceleración', aceleraciones, 'm/s²');
    document.getElementById('maxFuerza').innerHTML = textoValor('Fuerza', fuerzas, 'N');

    document.getElementById('energiasInfo').innerHTML =
        `<span>E<sub>c</sub> actual: <b>${ultimo(energiasCineticas).toFixed(3)} J</b></span>` +
        `<span>E<sub>p</sub> actual: <b>${ultimo(energiasPotenciales).toFixed(3)} J</b></span>` +
        `<span>E<sub>t</sub>: <b>${ultimo(energiasTotales).toFixed(3)} J</b> (se conserva)</span>`;
}

function actualizarGraficos() {
    elongacionChart.data.datasets[0].data = elongaciones;
    velocidadChart.data.datasets[0].data = velocidades;
    aceleracionChart.data.datasets[0].data = aceleraciones;
    fuerzaChart.data.datasets[0].data = fuerzas;

    // El gráfico de energía muestra solo los últimos 4 segundos, para ver bien el intercambio Ec ↔ Ep
    const n = Math.floor(4 / dt);
    energiaChart.data.datasets[0].data = energiasCineticas.slice(-n);
    energiaChart.data.datasets[1].data = energiasPotenciales.slice(-n);
    energiaChart.data.datasets[2].data = energiasTotales.slice(-n);

    // Eje y fijo según los valores extremos posibles, para que la curva no "salte" mientras se dibuja
    const A = amplitud(), w = omega(), Et = ultimo(energiasTotales);
    fijarRangoY(elongacionChart, A);
    fijarRangoY(velocidadChart, A * w);
    fijarRangoY(aceleracionChart, A * w * w);
    fijarRangoY(fuerzaChart, k * A);
    energiaChart.options.scales.y.min = 0;
    energiaChart.options.scales.y.max = Et > 0 ? Et * 1.1 : 1;

    graficos.forEach(g => g.update('none'));
}

function fijarRangoY(grafico, extremo) {
    const limite = extremo > 0 ? extremo * 1.1 : 1;
    grafico.options.scales.y.min = -limite;
    grafico.options.scales.y.max = limite;
}

function actualizarVista() {
    actualizarGraficos();
    actualizarValoresMaximos();
    dibujarResorte();
    document.getElementById('lecturaT').textContent = t.toFixed(2);
    document.getElementById('lecturaX').textContent = ultimo(elongaciones).toFixed(3);
    document.getElementById('lecturaV').textContent = ultimo(velocidades).toFixed(3);
}

function mostrarParametrosFisicos() {
    const w = omega();
    const phi = calcularFaseInicial();
    const datos = [
        ['ω', `${w.toFixed(4)} rad/s`],
        ['f', `${(w / (2 * Math.PI)).toFixed(4)} Hz`],
        ['T', `${(2 * Math.PI / w).toFixed(4)} s`],
        ['A', `${amplitud().toFixed(4)} m`],
        ['φ', `${phi.toFixed(4)} rad · ${(phi * 180 / Math.PI).toFixed(2)}°`],
        ['E<sub>t</sub>', `${(0.5 * m * v0 * v0 + 0.5 * k * x0 * x0).toFixed(4)} J`]
    ];
    document.getElementById('paramInfo').innerHTML = datos
        .map(([nombre, valor]) => `<span><i>${nombre}</i> = <b>${valor}</b></span>`)
        .join('');
}

// ── Animación del resorte ─────────────────────────────

const canvasResorte = document.getElementById('resorteCanvas');
const ctxResorte = canvasResorte.getContext('2d');

function colorTema(variable) {
    return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
}

function dibujarResorte() {
    // Ajusta la resolución del canvas a su tamaño en pantalla (nítido en pantallas de alta densidad)
    const ratio = window.devicePixelRatio || 1;
    const ancho = canvasResorte.clientWidth;
    const alto = canvasResorte.clientHeight;
    if (canvasResorte.width !== Math.round(ancho * ratio) || canvasResorte.height !== Math.round(alto * ratio)) {
        canvasResorte.width = Math.round(ancho * ratio);
        canvasResorte.height = Math.round(alto * ratio);
    }
    const c = ctxResorte;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, ancho, alto);

    const tinta = colorTema('--texto');
    const suave = colorTema('--texto-suave');
    const acento = colorTema('--acento');
    const suelo = alto * 0.5 + Math.min(64, alto * 0.38) / 2 + 6; // el conjunto queda centrado en vertical
    const ladoMasa = Math.min(64, alto * 0.38);

    // Pared y suelo
    const pared = 24;
    c.fillStyle = suave;
    c.fillRect(pared - 8, suelo - alto * 0.55, 8, alto * 0.55);
    c.strokeStyle = suave;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(pared - 8, suelo);
    c.lineTo(ancho - 12, suelo);
    c.stroke();

    // Posición de equilibrio en el centro del recorrido; la escala hace que la amplitud quepa
    const centro = pared + (ancho - pared) * 0.5;
    const recorrido = (ancho - pared - ladoMasa - 40) / 2;
    const A = amplitud();
    const escala = A > 0 ? recorrido / A : 0;
    const x = ultimo(elongaciones);
    const masaX = centro + x * escala - ladoMasa / 2;
    const yResorte = suelo - ladoMasa / 2;

    // Línea de equilibrio
    c.setLineDash([4, 4]);
    c.strokeStyle = suave;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(centro, suelo - alto * 0.62);
    c.lineTo(centro, suelo + 6);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = suave;
    c.font = '12px "Source Sans 3", sans-serif';
    c.textAlign = 'center';
    c.fillText('x = 0', centro, suelo + 20);

    // Resorte en zigzag entre la pared y la masa
    const espiras = 14;
    const inicio = pared;
    const fin = masaX;
    const largo = fin - inicio;
    const amplitudZigzag = Math.min(12, ladoMasa * 0.22);
    c.strokeStyle = tinta;
    c.lineWidth = 2;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(inicio, yResorte);
    c.lineTo(inicio + largo * 0.06, yResorte);
    for (let i = 0; i <= espiras; i++) {
        const px = inicio + largo * 0.06 + (largo * 0.88 * i) / espiras;
        const py = yResorte + (i === 0 || i === espiras ? 0 : (i % 2 ? -amplitudZigzag : amplitudZigzag));
        c.lineTo(px, py);
    }
    c.lineTo(fin, yResorte);
    c.stroke();

    // Masa
    c.fillStyle = acento;
    c.beginPath();
    c.roundRect(masaX, suelo - ladoMasa, ladoMasa, ladoMasa, 6);
    c.fill();
    c.fillStyle = '#fff';
    c.font = 'italic 600 18px "Source Serif 4", serif';
    c.textBaseline = 'middle';
    c.fillText('m', masaX + ladoMasa / 2, suelo - ladoMasa / 2);
    c.textBaseline = 'alphabetic';
}

window.addEventListener('resize', dibujarResorte);
// Las etiquetas del dibujo usan las fuentes de la página: se redibuja cuando terminan de cargar
if (document.fonts) document.fonts.ready.then(dibujarResorte);

// ── Controles ─────────────────────────────────────────

const botonIniciar = document.getElementById('startBtn');
const botonPausar = document.getElementById('pauseBtn');

function actualizarBotones() {
    botonIniciar.disabled = estado === EstadoSimulacion.Corriendo;
    botonPausar.disabled = estado !== EstadoSimulacion.Corriendo;
    botonIniciar.textContent = estado === EstadoSimulacion.Pausado ? 'Continuar' : 'Iniciar';
}

botonIniciar.addEventListener('click', () => {
    if (estado === EstadoSimulacion.Corriendo) return;
    estado = EstadoSimulacion.Corriendo;
    if (!timer) timer = setInterval(simularPaso, dt * 1000);
    actualizarBotones();
});

botonPausar.addEventListener('click', () => {
    if (estado !== EstadoSimulacion.Corriendo) return;
    estado = EstadoSimulacion.Pausado;
    clearInterval(timer);
    timer = null;
    actualizarBotones();
});

document.getElementById('resetBtn').addEventListener('click', () => {
    estado = EstadoSimulacion.Parado;
    clearInterval(timer);
    timer = null;
    resetSimulacion();
    actualizarVista();
    mostrarParametrosFisicos();
    actualizarBotones();
});

// Cada parámetro tiene un campo numérico y un deslizador sincronizados
const PARAMETROS = {
    mass: { positivo: true, nombre: 'La masa' },
    k: { positivo: true, nombre: 'La constante del resorte' },
    x0: { positivo: false, nombre: 'La elongación inicial' },
    v0: { positivo: false, nombre: 'La velocidad inicial' }
};

function leerParametro(id) {
    const campo = document.getElementById(id);
    const valor = parseFloat(campo.value);
    const error = document.getElementById(`${id}Error`);
    let mensaje = '';
    if (!Number.isFinite(valor)) mensaje = 'Escribe un número.';
    else if (PARAMETROS[id].positivo && valor <= 0) mensaje = `${PARAMETROS[id].nombre} debe ser mayor que 0.`;
    error.textContent = mensaje;
    campo.classList.toggle('invalido', Boolean(mensaje));
    return mensaje ? null : valor;
}

// Actualización de parámetros: si alguno no es válido, se conserva la simulación anterior
function actualizarParametros() {
    const valores = Object.keys(PARAMETROS).map(leerParametro);
    if (valores.includes(null)) return;
    [m, k, x0, v0] = valores;
    resetSimulacion();
    actualizarVista();
    mostrarParametrosFisicos();
}

Object.keys(PARAMETROS).forEach(id => {
    const campo = document.getElementById(id);
    const deslizador = document.getElementById(`${id}Range`);
    campo.addEventListener('change', () => {
        deslizador.value = campo.value;
        actualizarParametros();
    });
    deslizador.addEventListener('input', () => {
        campo.value = deslizador.value;
        actualizarParametros();
    });
});

// ── Tema claro / oscuro ───────────────────────────────

const modoSwitch = document.getElementById('modoSwitch');

function aplicarTemaGraficos() {
    const texto = colorTema('--texto-suave');
    const rejilla = colorTema('--rejilla');
    graficos.forEach(g => {
        Object.values(g.options.scales).forEach(eje => {
            eje.ticks.color = texto;
            eje.title.color = texto;
            eje.grid = { color: rejilla };
        });
        g.options.plugins.legend.labels.color = texto;
        g.update('none');
    });
    dibujarResorte();
}

modoSwitch.checked = document.documentElement.classList.contains('dark-mode');
modoSwitch.addEventListener('change', function () {
    document.documentElement.classList.toggle('dark-mode', this.checked);
    try { localStorage.setItem('tema', this.checked ? 'oscuro' : 'claro'); } catch (e) {}
    aplicarTemaGraficos();
});

// Inicializar valores al cargar la página
resetSimulacion();
actualizarVista();
mostrarParametrosFisicos();
aplicarTemaGraficos();
actualizarBotones();
