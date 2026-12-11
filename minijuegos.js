const MINIJUEGOS_POR_DIA = {
    4: "quiz_bts",
    5: "cinco_cosas",
    7: "memoria",
    10: "blockblast",
    14: "estrellitas",
    21: "rasca"
};
const VALE_BLOCK_BLAST_DIA_10 = "Vale por un solo permiso para una salida con tus amigas";

const CINCO_COSAS_DIA_5 = [
    {
        etiqueta: "1.- Tu risa",
        titulo: "El como te ries",
        texto: "Esto ya te lo he dicho varias veces amor pero de vdd me encanta escuchar tu risa, me hace tan feliz y es que de vdd te ves tan tierna amor ay como te amo jijiji."
    },
    {
        etiqueta: "2.- Tu humor",
        titulo: "Tus chistes",
        texto: "De vdd que es bien chistoso que tengamos un humor tan similar amor y es tan lindo porque nos entedemos y hacemos muchos chistes, te amo mucho corazon"
    },
    {
        etiqueta: "03.- Tu forma de ser",
        titulo: "Me siento amado",
        texto: "Me enamora mucho tu forma de ser, eres la mejor mujer del mundo amor todo de ti me encanta de vdd, excepto las veces en las que te enojas porque luego te pones de infiel"
    },
    {
        etiqueta: "04.- Tu cuerpo",
        titulo: "Eres muy sexy 😍",
        texto: "Obvio no podía faltar esto amor, claro que me encanta el como eres pero obvio tu cuerpo no se queda atras y nunca lo hara, me encantas mucho amor"
    },
    {
        etiqueta: "5.- Tu y yo",
        titulo: "Cele y Emi",
        texto: "Y por ultimo lo que mas me gusta que somos tu y yo porque no hay nada mejor que nosotros juntos, por eso nos vamos a casar y vamos a tener una familia va mi amor 🥰"
    }
];

const PREGUNTAS_BTS = [
    {
        pregunta: "¿En qué fecha debutó BTS?",
        opciones: [
            "13 de junio de 2013",
            "9 de julio de 2013",
            "1 de septiembre de 2014"
        ],
        correcta: 0
    },
    {
        pregunta: "¿Qué personaje de BT21 fue creado por V?",
        opciones: [
            "Cooky",
            "Tata",
            "Chimmy"
        ],
        correcta: 1
    },
    {
        pregunta: "¿Qué canción le dio a BTS su primer #1 en el Billboard Hot 100(injustamente obvio amor)?",
        opciones: [
            "Butter",
            "Boy With Luv",
            "Dynamite"
        ],
        correcta: 2
    },
    {
        pregunta: "¿Qué significan las siglas ARMY?",
        opciones: [
            "Adorable Representative M.C. for Youth",
            "Always Ready Music Youth",
            "Amazing Rhythm Makers of Youth"
        ],
        correcta: 0
    },
    {
        pregunta: "Pregunta definitiva: ¿Quién es más guapo, Emilio o el inutil de jk?",
        opciones: [
            "JK",
            "Emilio",
            "No puedo decidir porque soy una falsa"
        ],
        correcta: 1
    }
];

function renderBlockBlast(contenedor, onCompletar) {
    const TAM = 8;
    const META_PUNTOS = 2500;

    const FORMAS = [
        { shape: [[1]], color: "#fde68a" },
        { shape: [[1, 1]], color: "#38bdf8" },
        { shape: [[1], [1]], color: "#38bdf8" },
        { shape: [[1, 1, 1]], color: "#a855f7" },
        { shape: [[1], [1], [1]], color: "#a855f7" },
        { shape: [[1, 1, 1, 1]], color: "#818cf8" },
        { shape: [[1], [1], [1], [1]], color: "#818cf8" },
        { shape: [[1, 1], [1, 1]], color: "#34d399" },
        { shape: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], color: "#f472b6" },
        { shape: [[1, 1, 0], [0, 1, 1]], color: "#fb7185" },
        { shape: [[0, 1, 1], [1, 1, 0]], color: "#60a5fa" },
        { shape: [[1, 1, 1], [0, 1, 0]], color: "#c084fc" },
        { shape: [[1, 0, 0], [1, 1, 1]], color: "#fb923c" },
        { shape: [[0, 0, 1], [1, 1, 1]], color: "#38bdf8" },
        { shape: [[1, 1], [1, 0], [1, 0]], color: "#a855f7" },
        { shape: [[1, 1], [0, 1], [0, 1]], color: "#7dd3fc" }
    ];

    let audioCtx = null;
    function reproducirSonido(tipo) {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            if (!audioCtx) audioCtx = new AudioContextClass();
            if (audioCtx.state === "suspended") audioCtx.resume();

            const ahora = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            if (tipo === "select") {
                osc.type = "sine";
                osc.frequency.setValueAtTime(520, ahora);
                osc.frequency.exponentialRampToValueAtTime(680, ahora + 0.06);
                gain.gain.setValueAtTime(0.08, ahora);
                gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.065);
                osc.start(ahora);
                osc.stop(ahora + 0.07);
            } else if (tipo === "place") {
                osc.type = "triangle";
                osc.frequency.setValueAtTime(300, ahora);
                osc.frequency.exponentialRampToValueAtTime(450, ahora + 0.08);
                gain.gain.setValueAtTime(0.12, ahora);
                gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.085);
                osc.start(ahora);
                osc.stop(ahora + 0.09);
            } else if (tipo === "clear") {
                osc.type = "triangle";
                osc.frequency.setValueAtTime(523.25, ahora);
                osc.frequency.setValueAtTime(659.25, ahora + 0.07);
                osc.frequency.setValueAtTime(783.99, ahora + 0.14);
                gain.gain.setValueAtTime(0.14, ahora);
                gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.24);
                osc.start(ahora);
                osc.stop(ahora + 0.25);
            } else if (tipo === "error") {
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(190, ahora);
                osc.frequency.linearRampToValueAtTime(135, ahora + 0.12);
                gain.gain.setValueAtTime(0.09, ahora);
                gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.13);
                osc.start(ahora);
                osc.stop(ahora + 0.14);
            } else if (tipo === "win") {
                const notas = [523.25, 659.25, 783.99, 1046.5];
                notas.forEach((freq, idx) => {
                    const o = audioCtx.createOscillator();
                    const g = audioCtx.createGain();
                    o.type = "triangle";
                    o.frequency.setValueAtTime(freq, ahora + idx * 0.09);
                    g.gain.setValueAtTime(0.14, ahora + idx * 0.09);
                    g.gain.exponentialRampToValueAtTime(0.001, ahora + idx * 0.09 + 0.22);
                    o.connect(g);
                    g.connect(audioCtx.destination);
                    o.start(ahora + idx * 0.09);
                    o.stop(ahora + idx * 0.09 + 0.23);
                });
            }
        } catch {
            // Ignora errores si el navegador bloquea el audio
        }
    }

    function pulsarVibracion(patron) {
        try {
            if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
                navigator.vibrate(patron);
            }
        } catch {
            // Ignora si el dispositivo no soporta vibración
        }
    }

    let tablero = Array.from({ length: TAM }, () => Array(TAM).fill(null));
    let bandeja = [null, null, null];
    let seleccionada = 0;
    let puntos = 0;
    let valeGanado = false;
    let notificado = false;
    let bloqueadoPorCierre = false;

    contenedor.innerHTML = `
        <div class="bb-contenedor">
            <p class="mj-instruccion">Llega a <strong>${META_PUNTOS} puntos</strong> para ganar tu sorpresa 💜</p>
            <div class="bb-hud">
                <span>Meta: <strong>${META_PUNTOS} pts</strong></span>
                <span>Puntos: <strong id="bb-puntos">0</strong></span>
            </div>
            <p class="bb-estado-vale hidden" id="bb-estado-vale">¡Vale desbloqueado! Puedes seguir jugando cuando quieras 🥰</p>
            <div class="bb-escenario">
                <div class="bb-tablero" id="bb-tablero"></div>
                <div class="bb-overlay hidden" id="bb-sin-mov">
                    <p>¡Ya no caben más piezas bb!</p>
                    <button type="button" class="bb-btn-reiniciar" id="bb-reintentar">Volver a jugar</button>
                </div>
            </div>
            <div class="bb-bandeja" id="bb-bandeja"></div>
            <div class="bb-acciones-extra">
                <button type="button" class="bb-btn-secundario" id="bb-jugar-otra-vez">↻ Jugar de nuevo</button>
                <button type="button" class="bb-btn-descargar" id="bb-descargar-foto">⬇ Descargar foto</button>
            </div>
        </div>
    `;

    const tableroEl = contenedor.querySelector("#bb-tablero");
    const bandejaEl = contenedor.querySelector("#bb-bandeja");
    const puntosEl = contenedor.querySelector("#bb-puntos");
    const estadoValeEl = contenedor.querySelector("#bb-estado-vale");
    const overlayEl = contenedor.querySelector("#bb-sin-mov");
    const btnReintentar = contenedor.querySelector("#bb-reintentar");
    const btnJugarOtraVez = contenedor.querySelector("#bb-jugar-otra-vez");
    const btnDescargar = contenedor.querySelector("#bb-descargar-foto");

    function piezaAleatoria() {
        const base = FORMAS[Math.floor(Math.random() * FORMAS.length)];
        return {
            shape: base.shape.map((fila) => [...fila]),
            color: base.color
        };
    }

    function rellenarBandejaSiVacia() {
        if (bandeja.every((p) => p === null)) {
            bandeja = [piezaAleatoria(), piezaAleatoria(), piezaAleatoria()];
            seleccionada = 0;
        } else if (bandeja[seleccionada] === null) {
            const idxLibre = bandeja.findIndex((p) => p !== null);
            seleccionada = idxLibre !== -1 ? idxLibre : 0;
        }
    }

    function puedeColocar(pieza, filaInicio, colInicio) {
        if (!pieza) return false;
        const alto = pieza.shape.length;
        const ancho = pieza.shape[0].length;
        if (filaInicio < 0 || colInicio < 0 || filaInicio + alto > TAM || colInicio + ancho > TAM) {
            return false;
        }
        for (let r = 0; r < alto; r++) {
            for (let c = 0; c < ancho; c++) {
                if (pieza.shape[r][c] && tablero[filaInicio + r][colInicio + c] !== null) {
                    return false;
                }
            }
        }
        return true;
    }

    function hayAlgunMovimiento() {
        for (const pieza of bandeja) {
            if (!pieza) continue;
            for (let r = 0; r < TAM; r++) {
                for (let c = 0; c < TAM; c++) {
                    if (puedeColocar(pieza, r, c)) return true;
                }
            }
        }
        return false;
    }

    function limpiarLineasCompletas() {
        const filasLlenas = [];
        const colsLlenas = [];

        for (let r = 0; r < TAM; r++) {
            if (tablero[r].every((celda) => celda !== null)) filasLlenas.push(r);
        }
        for (let c = 0; c < TAM; c++) {
            let llena = true;
            for (let r = 0; r < TAM; r++) {
                if (tablero[r][c] === null) {
                    llena = false;
                    break;
                }
            }
            if (llena) colsLlenas.push(c);
        }

        const totalLimpiadas = filasLlenas.length + colsLlenas.length;
        if (totalLimpiadas === 0) return 0;

        for (const r of filasLlenas) {
            for (let c = 0; c < TAM; c++) tablero[r][c] = null;
        }
        for (const c of colsLlenas) {
            for (let r = 0; r < TAM; r++) tablero[r][c] = null;
        }

        const bonoCombo = totalLimpiadas >= 2 ? (totalLimpiadas - 1) * 80 : 0;
        puntos += totalLimpiadas * 120 + bonoCombo;
        return totalLimpiadas;
    }

    function revisarMetaPuntos() {
        puntosEl.textContent = puntos;

        if (puntos >= META_PUNTOS && !valeGanado) {
            valeGanado = true;
            estadoValeEl.classList.remove("hidden");
            reproducirSonido("win");
            pulsarVibracion([45, 50, 80]);

            if (!notificado && typeof onCompletar === "function") {
                notificado = true;
                setTimeout(() => {
                    if (contenedor.isConnected && !bloqueadoPorCierre) {
                        onCompletar({ ganoVale: true, valeTexto: VALE_BLOCK_BLAST_DIA_10 });
                    }
                }, 700);
            }
        }
    }

    function colocarEn(fila, col) {
        if (bloqueadoPorCierre) return;
        const pieza = bandeja[seleccionada];
        if (!puedeColocar(pieza, fila, col)) {
            reproducirSonido("error");
            pulsarVibracion(30);
            return;
        }

        let celdasPuestas = 0;
        for (let r = 0; r < pieza.shape.length; r++) {
            for (let c = 0; c < pieza.shape[r].length; c++) {
                if (pieza.shape[r][c]) {
                    tablero[fila + r][col + c] = pieza.color;
                    celdasPuestas++;
                }
            }
        }

        puntos += celdasPuestas * 10;
        const limpiadas = limpiarLineasCompletas();
        if (limpiadas > 0) {
            reproducirSonido("clear");
            pulsarVibracion(40);
        } else {
            reproducirSonido("place");
            pulsarVibracion(15);
        }

        revisarMetaPuntos();

        bandeja[seleccionada] = null;
        rellenarBandejaSiVacia();
        dibujar();

        if (!hayAlgunMovimiento()) {
            reproducirSonido("error");
            overlayEl.classList.remove("hidden");
        }
    }

    function dibujar() {
        tableroEl.innerHTML = "";
        for (let r = 0; r < TAM; r++) {
            for (let c = 0; c < TAM; c++) {
                const celda = document.createElement("button");
                celda.type = "button";
                celda.className = "bb-celda";
                celda.style.setProperty("--row", r);
                celda.style.setProperty("--col", c);

                const color = tablero[r][c];
                if (color) {
                    celda.classList.add("ocupada");
                    celda.style.setProperty("--bloque-color", color);
                }

                celda.addEventListener("click", () => colocarEn(r, c));
                tableroEl.appendChild(celda);
            }
        }

        bandejaEl.innerHTML = "";
        bandeja.forEach((pieza, idx) => {
            const slot = document.createElement("button");
            slot.type = "button";
            slot.className = "bb-slot";
            if (!pieza) {
                slot.classList.add("vacio");
                slot.disabled = true;
            } else {
                if (idx === seleccionada) slot.classList.add("activa");
                const mini = document.createElement("div");
                mini.className = "bb-mini-grid";
                mini.style.gridTemplateColumns = `repeat(${pieza.shape[0].length}, 14px)`;
                pieza.shape.forEach((fila) => {
                    fila.forEach((val) => {
                        const bloque = document.createElement("span");
                        bloque.className = val ? "bb-mini-bloque lleno" : "bb-mini-bloque";
                        if (val) bloque.style.backgroundColor = pieza.color;
                        mini.appendChild(bloque);
                    });
                });
                slot.appendChild(mini);
                slot.addEventListener("click", () => {
                    seleccionada = idx;
                    reproducirSonido("select");
                    dibujar();
                });
            }
            bandejaEl.appendChild(slot);
        });
    }

    function reiniciarPartida() {
        tablero = Array.from({ length: TAM }, () => Array(TAM).fill(null));
        bandeja = [piezaAleatoria(), piezaAleatoria(), piezaAleatoria()];
        seleccionada = 0;
        puntos = 0;
        puntosEl.textContent = "0";
        overlayEl.classList.add("hidden");
        dibujar();
    }

    if (btnDescargar) {
        btnDescargar.addEventListener("click", async () => {
            reproducirSonido("select");
            try {
                const resp = await fetch("./jungkook_bg.jpg");
                const blob = await resp.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "celeste-y-jk-dia10.jpg";
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            } catch {
                const a = document.createElement("a");
                a.href = "./jungkook_bg.jpg";
                a.download = "celeste-y-jk-dia10.jpg";
                a.target = "_blank";
                a.click();
            }
        });
    }

    btnReintentar.addEventListener("click", reiniciarPartida);
    if (btnJugarOtraVez) {
        btnJugarOtraVez.addEventListener("click", reiniciarPartida);
    }

    reiniciarPartida();

    const observer = new MutationObserver(() => {
        if (!contenedor.isConnected) {
            bloqueadoPorCierre = true;
            if (audioCtx && audioCtx.state !== "closed") {
                audioCtx.close().catch(() => {});
            }
            observer.disconnect();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}

const MENSAJES_PUNTAJE = {
    0: "no eres army de corazon infiel falsa",
    1: "me decepcionas amor",
    2: "se supone que eras mejor bb",
    3: "puedes mejorar corazon de melon",
    4: "asooo tu muy bien amor si eres army de vdd",
    5: "yeeeeiiiii mi mujer si es una army de corazon vivaaaa"
};

const MENSAJES_ERROR_JK = [
    "neta?",
    "amor de vdd?",
    "escoje bien",
    "me estoy enojando",
    "amor vamos a terminar",
    "ya celeste de vdd"
];

const VALE_QUIZ_BTS = "Comprar pase pro de bodrio stars";
const MAX_INTENTOS_QUIZ = 3;
const VALE_MEMORIA_DIA_7 = "hoy haremos lo que tu quieras bb";

let audioCtx = null;

function sonar(tipo) {
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume();

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const ahora = audioCtx.currentTime;

        if (tipo === "ok") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(587.33, ahora);
            osc.frequency.exponentialRampToValueAtTime(880, ahora + 0.14);
            gain.gain.setValueAtTime(0.08, ahora);
            gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.18);
            osc.connect(gain).connect(audioCtx.destination);
            osc.start(ahora);
            osc.stop(ahora + 0.19);
        } else if (tipo === "win") {
            const notas = [523.25, 659.25, 783.99, 1046.5];
            notas.forEach((freq, idx) => {
                const o = audioCtx.createOscillator();
                const g = audioCtx.createGain();
                const t0 = ahora + idx * 0.08;
                o.type = "triangle";
                o.frequency.setValueAtTime(freq, t0);
                g.gain.setValueAtTime(0.09, t0);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
                o.connect(g).connect(audioCtx.destination);
                o.start(t0);
                o.stop(t0 + 0.25);
            });
        } else {
            osc.type = "sine";
            osc.frequency.setValueAtTime(260, ahora);
            osc.frequency.exponentialRampToValueAtTime(190, ahora + 0.12);
            gain.gain.setValueAtTime(0.05, ahora);
            gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.14);
            osc.connect(gain).connect(audioCtx.destination);
            osc.start(ahora);
            osc.stop(ahora + 0.15);
        }
    } catch (_) { }
}

function vibrar(patron) {
    try {
        if (navigator.vibrate) navigator.vibrate(patron);
    } catch (_) { }
}

function renderCincoCosas(contenedor, onCompletar) {
    let indice = 0;
    let revelada = false;

    function render() {
        if (!contenedor.isConnected) return;
        const item = CINCO_COSAS_DIA_5[indice];
        const esUltima = indice === CINCO_COSAS_DIA_5.length - 1;

        contenedor.innerHTML = `
            <div class="d5-wrap">
                <div class="d5-progreso">
                    ${CINCO_COSAS_DIA_5.map((_, i) => `
                        <span class="d5-dot ${i < indice ? "vista" : i === indice ? "activa" : ""}"></span>
                    `).join("")}
                </div>
                <p class="d5-contador">${indice + 1} de ${CINCO_COSAS_DIA_5.length}</p>

                <button type="button" id="d5-card" class="d5-card ${revelada ? "revelada" : ""}">
                    <span class="d5-chip">${item.etiqueta}</span>
                    ${revelada
                ? `<h4 class="d5-titulo">${item.titulo}</h4>
                               <p class="d5-texto">${item.texto}</p>`
                : `<div class="d5-sello">✦</div>
                               <p class="d5-tap">Toca para descubrir</p>`
            }
                </button>

                <button type="button" id="d5-next" class="mj-btn-accion ${revelada ? "" : "hidden"}">
                    ${esUltima ? "Ver sorpresa del Día 5" : "Siguiente"}
                </button>
            </div>
        `;

        const cardBtn = contenedor.querySelector("#d5-card");
        const nextBtn = contenedor.querySelector("#d5-next");

        cardBtn.addEventListener("click", () => {
            if (revelada) return;
            revelada = true;
            sonar("ok");
            vibrar(18);
            render();
        });

        nextBtn.addEventListener("click", () => {
            if (!revelada) return;
            if (!esUltima) {
                indice++;
                revelada = false;
                render();
            } else {
                sonar("win");
                vibrar([30, 40, 60]);
                onCompletar({
                    cierreDia5: "ahora dime tu que es lo que mas te gusta de mi amor"
                });
            }
        });
    }

    render();
}

function renderQuizBTS(contenedor, onGanar) {
    let intento = 1;
    let indice = 0;
    let aciertos = 0;
    let bloqueado = false;
    let falloUltima = false;
    let erroresUltima = 0;

    function iniciarIntento() {
        if (!contenedor.isConnected) return;
        indice = 0;
        aciertos = 0;
        bloqueado = false;
        falloUltima = false;
        erroresUltima = 0;

        contenedor.innerHTML = `
            <p class="mj-instruccion">Si consigues las 5 buenas te toca regalo (tienes ${MAX_INTENTOS_QUIZ} oportunidades va) </p>
            <div class="mj-quiz-box">
                <div class="mj-quiz-progreso" id="mj-quiz-progreso"></div>
                <p class="mj-quiz-pregunta" id="mj-quiz-pregunta"></p>
                <div class="mj-quiz-opciones" id="mj-quiz-opciones"></div>
                <p class="mj-quiz-aviso hidden" id="mj-quiz-aviso"></p>
            </div>
            <p class="mj-estado" id="mj-quiz-estado">Aciertos: 0 / ${PREGUNTAS_BTS.length}</p>
        `;

        mostrarPregunta();
    }

    function mostrarPregunta() {
        if (!contenedor.isConnected) return;
        bloqueado = false;

        const progresoEl = contenedor.querySelector("#mj-quiz-progreso");
        const preguntaEl = contenedor.querySelector("#mj-quiz-pregunta");
        const opcionesEl = contenedor.querySelector("#mj-quiz-opciones");
        const avisoEl = contenedor.querySelector("#mj-quiz-aviso");
        const estadoEl = contenedor.querySelector("#mj-quiz-estado");

        const actual = PREGUNTAS_BTS[indice];
        const esUltima = indice === PREGUNTAS_BTS.length - 1;

        progresoEl.textContent = `Intento ${intento} de ${MAX_INTENTOS_QUIZ} · Pregunta ${indice + 1} de ${PREGUNTAS_BTS.length}`;
        preguntaEl.textContent = actual.pregunta;
        opcionesEl.innerHTML = "";
        avisoEl.classList.add("hidden");
        avisoEl.textContent = "";

        actual.opciones.forEach((texto, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mj-opcion";
            btn.textContent = texto;

            btn.addEventListener("click", () => {
                if (bloqueado) return;
                bloqueado = true;

                // En la ultima pregunta no avanza hasta que seleccione Emilio
                if (esUltima && idx !== actual.correcta) {
                    falloUltima = true;
                    btn.classList.add("incorrecta");
                    sonar("error");
                    vibrar([40, 30, 40]);

                    const msgEnojo = MENSAJES_ERROR_JK[erroresUltima % MENSAJES_ERROR_JK.length];
                    erroresUltima++;
                    avisoEl.textContent = msgEnojo;
                    avisoEl.classList.remove("hidden");

                    setTimeout(() => {
                        if (!contenedor.isConnected) return;
                        btn.classList.remove("incorrecta");
                        bloqueado = false;
                    }, 600);
                    return;
                }

                if (idx === actual.correcta) {
                    if (!esUltima || !falloUltima) {
                        aciertos++;
                    }
                    btn.classList.add("correcta");
                    sonar("ok");
                    vibrar(20);
                    if (esUltima) {
                        avisoEl.textContent = falloUltima ? "hasta que por fin escojes bien 🙄" : "asi me gusta amor";
                        avisoEl.classList.remove("hidden");
                    }
                } else {
                    btn.classList.add("incorrecta");
                    const correctaBtn = opcionesEl.children[actual.correcta];
                    if (correctaBtn) correctaBtn.classList.add("correcta");
                    sonar("error");
                }

                estadoEl.textContent = `Aciertos: ${aciertos} / ${PREGUNTAS_BTS.length}`;

                setTimeout(() => {
                    if (!contenedor.isConnected) return;
                    indice++;
                    if (indice < PREGUNTAS_BTS.length) {
                        mostrarPregunta();
                    } else {
                        mostrarResultado();
                    }
                }, 1200);
            });

            opcionesEl.appendChild(btn);
        });
    }

    function mostrarResultado() {
        if (!contenedor.isConnected) return;

        const ganoPerfecto = aciertos === PREGUNTAS_BTS.length;
        const quedanIntentos = intento < MAX_INTENTOS_QUIZ;
        const mensajeFinal = MENSAJES_PUNTAJE[aciertos] || "";

        if (ganoPerfecto) {
            sonar("win");
            vibrar([30, 40, 60]);
            contenedor.innerHTML = `
                <div class="mj-resultado-box">
                    <p class="mj-resultado-score">Resultado: ${aciertos} / ${PREGUNTAS_BTS.length}</p>
                    <p class="mj-resultado-msg">${mensajeFinal}</p>
                    <div class="mj-vale-ganado">
                        <span>Desbloqueaste un vale amor</span>
                    </div>
                    <button type="button" id="mj-btn-continuar" class="mj-btn-accion">Reclamar vale y mandame mensaje para tu sorpresa extra</button>
                </div>
            `;

            contenedor.querySelector("#mj-btn-continuar").addEventListener("click", () => {
                onGanar({ ganoVale: true, aciertos, valeTexto: VALE_QUIZ_BTS });
            });
            return;
        }

        sonar("error");

        if (quedanIntentos) {
            const restantes = MAX_INTENTOS_QUIZ - intento;
            contenedor.innerHTML = `
                <div class="mj-resultado-box">
                    <p class="mj-resultado-score">Resultado: ${aciertos} / ${PREGUNTAS_BTS.length}</p>
                    <p class="mj-resultado-msg">${mensajeFinal}</p>
                    <p class="mj-instruccion">Te ${restantes === 1 ? "queda 1 oportunidad" : `quedan ${restantes} oportunidades`} para sacar 5/5 y ganar tu vale.</p>
                    <button type="button" id="mj-btn-reintentar" class="mj-btn-accion">Volver a intentar (${intento + 1}/${MAX_INTENTOS_QUIZ})</button>
                </div>
            `;

            contenedor.querySelector("#mj-btn-reintentar").addEventListener("click", () => {
                intento++;
                iniciarIntento();
            });
        } else {
            contenedor.innerHTML = `
                <div class="mj-resultado-box">
                    <p class="mj-resultado-score">Resultado: ${aciertos} / ${PREGUNTAS_BTS.length}</p>
                    <p class="mj-resultado-msg">${mensajeFinal}</p>
                    <p class="mj-instruccion">Se acabaron tus ${MAX_INTENTOS_QUIZ} oportunidades para el vale de bodrio stars 😢</p>
                    <button type="button" id="mj-btn-continuar" class="mj-btn-accion">Ver sorpresa del día</button>
                </div>
            `;

            contenedor.querySelector("#mj-btn-continuar").addEventListener("click", () => {
                onGanar({ ganoVale: false, aciertos });
            });
        }
    }

    iniciarIntento();
}

function renderMemoria(contenedor, onGanar) {
    const simbolos = ["❤️", "🐕", "🐈", "💩", "🧑🏻‍❤️‍💋‍👩🏻", "🌙"];
    const MAX_ERRORES = 3;

    let mazo = [];
    let seleccionadas = [];
    let bloqueado = false;
    let completado = false;
    let parejas = 0;
    let intentos = 0;
    let errores = 0;

    contenedor.innerHTML = `
        <p class="mj-instruccion">Encuentra todos los pares bb o eres bot?</p>
        <div class="mj-grid-memoria"></div>
        <p class="mj-estado" id="mj-mem-estado"></p>
    `;

    const grid = contenedor.querySelector(".mj-grid-memoria");
    const estado = contenedor.querySelector("#mj-mem-estado");

    function actualizarEstado(textoExtra = "") {
        if (textoExtra) {
            estado.textContent = `${textoExtra} (${intentos} intentos · Fallos: ${errores}/${MAX_ERRORES})`;
        } else {
            estado.textContent = `Pares: ${parejas} / ${simbolos.length} · Intentos: ${intentos} · Fallos: ${errores}/${MAX_ERRORES}`;
        }
    }

    function crearTablero() {
        mazo = [...simbolos, ...simbolos].sort(() => Math.random() - 0.5);
        seleccionadas = [];
        bloqueado = false;
        completado = false;
        parejas = 0;
        intentos = 0;
        errores = 0;
        grid.innerHTML = "";
        actualizarEstado();

        mazo.forEach((simbolo) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "mj-carta";
            btn.dataset.simbolo = simbolo;
            btn.textContent = "✦";

            btn.addEventListener("click", () => {
                if (
                    completado ||
                    bloqueado ||
                    btn.classList.contains("abierta") ||
                    btn.classList.contains("resuelta")
                ) {
                    return;
                }

                btn.classList.add("abierta");
                btn.textContent = simbolo;
                sonar("ok");
                vibrar(15);
                seleccionadas.push(btn);

                if (seleccionadas.length === 2) {
                    bloqueado = true;
                    intentos++;
                    const [a, b] = seleccionadas;

                    if (a.dataset.simbolo === b.dataset.simbolo) {
                        a.classList.remove("abierta");
                        b.classList.remove("abierta");
                        a.classList.add("resuelta");
                        b.classList.add("resuelta");
                        parejas++;
                        seleccionadas = [];
                        bloqueado = false;

                        if (parejas === simbolos.length) {
                            completado = true;
                            sonar("win");
                            vibrar([30, 40, 60]);
                            actualizarEstado("Muy bien amor, ten tu sorpresa 🥰");
                            setTimeout(() => {
                                if (contenedor.isConnected) {
                                    onGanar({ ganoVale: true, valeTexto: VALE_MEMORIA_DIA_7 });
                                }
                            }, 650);
                        } else {
                            actualizarEstado();
                        }
                    } else {
                        errores++;
                        sonar("error");

                        if (errores >= MAX_ERRORES) {
                            bloqueado = true;
                            vibrar([40, 30, 40]);
                            estado.textContent = "3 fallos amor 🙄 se reinicia y cambian las posiciones";
                            setTimeout(() => {
                                if (!contenedor.isConnected) return;
                                crearTablero();
                            }, 850);
                        } else {
                            actualizarEstado("Muy mal bb");
                            setTimeout(() => {
                                if (!contenedor.isConnected) return;
                                a.classList.remove("abierta");
                                b.classList.remove("abierta");
                                a.textContent = "✦";
                                b.textContent = "✦";
                                seleccionadas = [];
                                bloqueado = false;
                                actualizarEstado();
                            }, 620);
                        }
                    }
                }
            });

            grid.appendChild(btn);
        });
    }

    crearTablero();
}

function renderEstrellitas(contenedor, onGanar) {
    const meta = 8;
    let atrapadas = 0;
    let terminado = false;
    let spawnTimer = null;

    contenedor.innerHTML = `
        <p class="mj-instruccion">Toca ${meta} estrellitas antes de que se apaguen.</p>
        <div class="mj-arena" id="mj-arena"></div>
        <p class="mj-estado" id="mj-est-estado">Estrellas: 0 / ${meta}</p>
    `;

    const arena = contenedor.querySelector("#mj-arena");
    const estado = contenedor.querySelector("#mj-est-estado");

    function limpiar() {
        if (spawnTimer) {
            clearInterval(spawnTimer);
            spawnTimer = null;
        }
    }

    function crearEstrella() {
        if (terminado || !arena.isConnected) {
            limpiar();
            return;
        }

        const est = document.createElement("button");
        est.type = "button";
        est.className = "mj-estrella";
        est.textContent = "⭐";
        est.style.left = `${12 + Math.random() * 76}%`;
        est.style.top = `${14 + Math.random() * 70}%`;

        const expira = setTimeout(() => {
            if (est.parentNode) est.remove();
        }, 1750);

        est.addEventListener("click", () => {
            if (terminado) return;
            clearTimeout(expira);
            est.remove();
            atrapadas++;
            sonar("ok");
            vibrar(15);
            estado.textContent = `Estrellas: ${atrapadas} / ${meta}`;

            if (atrapadas >= meta) {
                terminado = true;
                limpiar();
                sonar("win");
                vibrar([30, 40, 60]);
                estado.textContent = "¡Lo lograste! Mostrando sorpresa...";
                setTimeout(onGanar, 450);
            }
        });

        arena.appendChild(est);
    }

    crearEstrella();
    spawnTimer = setInterval(crearEstrella, 680);
}

function renderRasca(contenedor, onGanar) {
    let ganado = false;

    contenedor.innerHTML = `
        <p class="mj-instruccion">Rasca sobre la tarjeta para descubrir tu sorpresa.</p>
        <div class="mj-rasca-wrap">
            <div class="mj-rasca-premio">💜 Sorpresa desbloqueada 💜</div>
            <canvas id="mj-rasca-canvas" class="mj-rasca-canvas" width="320" height="145"></canvas>
        </div>
        <p class="mj-estado" id="mj-rasca-estado">Progreso: 0%</p>
    `;

    const canvas = contenedor.querySelector("#mj-rasca-canvas");
    const ctx = canvas.getContext("2d");
    const estado = contenedor.querySelector("#mj-rasca-estado");

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#7dd3fc");
    grad.addColorStop(0.5, "#c084fc");
    grad.addColorStop(1, "#38bdf8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#062540";
    ctx.font = "700 18px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦ Rasca aquí con el dedo o mouse ✦", canvas.width / 2, canvas.height / 2);

    let rascando = false;

    function posCanvas(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: ((clientX - rect.left) / rect.width) * canvas.width,
            y: ((clientY - rect.top) / rect.height) * canvas.height
        };
    }

    function calcularPorcentaje() {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let transparentes = 0;
        for (let i = 3; i < data.length; i += 16) {
            if (data[i] < 128) transparentes++;
        }
        return Math.round((transparentes / (data.length / 16)) * 100);
    }

    function rascarEn(e) {
        if (ganado) return;
        const { x, y } = posCanvas(e);
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";

        const pct = calcularPorcentaje();
        estado.textContent = `Progreso: ${Math.min(pct, 100)}%`;

        if (pct >= 52) {
            ganado = true;
            canvas.style.opacity = "0";
            estado.textContent = "¡Listo! Abriendo sorpresa";
            sonar("win");
            vibrar([30, 40, 60]);
            setTimeout(onGanar, 450);
        }
    }

    canvas.addEventListener("pointerdown", (e) => {
        rascando = true;
        sonar("ok");
        rascarEn(e);
    });
    canvas.addEventListener("pointermove", (e) => {
        if (rascando) rascarEn(e);
    });
    window.addEventListener("pointerup", () => {
        rascando = false;
    });
}

export function montarMinijuegoSiCorresponde(dia, contenedor, onCompletar) {
    const tipo = MINIJUEGOS_POR_DIA[dia];
    if (!tipo || !contenedor) return false;

    contenedor.classList.remove("hidden");
    contenedor.innerHTML = "";

    if (tipo === "quiz_bts") renderQuizBTS(contenedor, onCompletar);
    else if (tipo === "cinco_cosas") renderCincoCosas(contenedor, onCompletar);
    else if (tipo === "memoria") renderMemoria(contenedor, onCompletar);
    else if (tipo === "blockblast") renderBlockBlast(contenedor, onCompletar);
    else if (tipo === "estrellitas") renderEstrellitas(contenedor, onCompletar);
    else if (tipo === "rasca") renderRasca(contenedor, onCompletar);
    else return false;

    return true;
}