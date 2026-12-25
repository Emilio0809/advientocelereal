const MINIJUEGOS_POR_DIA = {
    4: "quiz_bts",
    5: "cinco_cosas",
    7: "memoria",
    10: "blockblast",
    11: "piano_tiles",
    14: "tic_tac_toe",
    21: "sopa_letras",
    24: "diferencias"
};
const VALE_BLOCK_BLAST_DIA_10 = "Vale por un solo permiso para una salida con tus amigas";
const VALE_SOPA_DIA_21 = "Vale por comprarte el juego que tú quieras 🎮💜";
const VALE_TIKTOK_DIA_24 = "Vale por cambiar tu foto de perfil de TikTok por la que yo diga (sin quejarse bb) 😂💜";

function renderDiferenciasDia24(contenedor, onCompletar) {
    const diferencias = [
        { id: "estrella", nombre: "La estrella del árbol", x: 17,   yTop: 20,   yBot: 62,   r: 8 },
        { id: "botas",    nombre: "Las botas de la chimenea", x: 90, yTop: 31.5, yBot: 73.5, r: 9.5 },
        { id: "taza",     nombre: "La taza de la mesa",    x: 57.5, yTop: 47,   yBot: 89,   r: 7.5 },
        { id: "gorro",    nombre: "El gorro de JK",        x: 70.5, yTop: 35,   yBot: 77,   r: 8 },
        { id: "regalo",   nombre: "El regalo de la esquina", x: 84.5, yTop: 50.5, yBot: 92.5, r: 9 }
    ];

    const encontradas = new Set();
    let terminado = false;

    contenedor.innerHTML = `
        <div style="
            width: 100%;
            max-width: 390px;
            margin: 0 auto;
            padding: 12px;
            background: linear-gradient(180deg, #1b0b34 0%, #2e1065 100%);
            border: 2px solid #c084fc;
            border-radius: 18px;
            box-shadow: 0 0 22px rgba(192, 132, 252, 0.4);
            user-select: none;
            text-align: center;
            color: #f3e8ff;
            box-sizing: border-box;
        ">
            <div style="font-weight: 800; font-size: 15px; margin-bottom: 4px; color: #fef08a;">
                🎄 Día 24 · Encuentra las 5 diferencias 💜
            </div>
            <div style="font-size: 12px; opacity: 0.9; margin-bottom: 8px;">
                Toca las 5 diferencias directamente sobre la imagen
            </div>

            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
                padding: 6px 10px;
                border-radius: 10px;
                background: rgba(255, 255, 255, 0.08);
                font-size: 12px;
                font-weight: 700;
            ">
                <span id="d24-contador">Encontradas: 0 / ${diferencias.length}</span>
                <button type="button" id="d24-pista" style="
                    border: 1px solid #fef08a;
                    background: rgba(254, 240, 138, 0.15);
                    color: #fef08a;
                    border-radius: 999px;
                    padding: 3px 10px;
                    font-size: 11px;
                    font-weight: 700;
                    cursor: pointer;
                ">💡 Pista</button>
            </div>

            <div id="d24-marco" style="
                position: relative;
                width: 100%;
                border-radius: 12px;
                overflow: hidden;
                border: 2px solid rgba(216, 180, 254, 0.5);
                cursor: crosshair;
                touch-action: manipulation;
            ">
                <img id="d24-img" src="./conbts.jpeg" alt="Encuentra las 5 diferencias" style="
                    display: block;
                    width: 100%;
                    height: auto;
                    pointer-events: none;
                " />
                <div id="d24-capa" style="
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                "></div>
            </div>

            <div id="d24-estado" style="
                margin-top: 10px;
                font-size: 13px;
                font-weight: 700;
                min-height: 20px;
                color: #e9d5ff;
            ">¡Busca bien, amor! 👀💜</div>

            <div id="d24-final" class="hidden" style="
                margin-top: 12px;
                padding: 12px;
                border-radius: 14px;
                background: rgba(168, 85, 247, 0.25);
                border: 1px solid #fef08a;
            ">
                <div style="font-size: 16px; font-weight: 800; color: #fef08a; margin-bottom: 6px;">
                    🎄 Feliz Navidad mi cele pechocha 💜
                </div>
                <div style="font-size: 12px; color: #f3e8ff; margin-bottom: 10px;">
                    Encontraste las 5 diferencias y desbloqueaste tu último vale del calendario ✨
                </div>
                <button type="button" id="d24-reclamar" class="mj-btn-accion" style="width: 100%;">
                    Reclamar vale de Navidad 💜
                </button>
            </div>
        </div>
    `;

    const marcoEl = contenedor.querySelector("#d24-marco");
    const capaEl = contenedor.querySelector("#d24-capa");
    const contadorEl = contenedor.querySelector("#d24-contador");
    const estadoEl = contenedor.querySelector("#d24-estado");
    const btnPista = contenedor.querySelector("#d24-pista");
    const finalEl = contenedor.querySelector("#d24-final");
    const btnReclamar = contenedor.querySelector("#d24-reclamar");

    function marcarCirculo(xPct, yPct, color = "#fef08a", temporal = false) {
        const anillo = document.createElement("div");
        anillo.style.cssText = `
            position: absolute;
            left: ${xPct}%;
            top: ${yPct}%;
            width: 13%;
            aspect-ratio: 1 / 1;
            transform: translate(-50%, -50%);
            border: 3px solid ${color};
            border-radius: 50%;
            box-shadow: 0 0 10px ${color}, inset 0 0 6px ${color};
            box-sizing: border-box;
            pointer-events: none;
        `;
        capaEl.appendChild(anillo);
        if (temporal) {
            setTimeout(() => anillo.remove(), 900);
        }
    }

    function marcarError(xPct, yPct) {
        const cruz = document.createElement("div");
        cruz.textContent = "✕";
        cruz.style.cssText = `
            position: absolute;
            left: ${xPct}%;
            top: ${yPct}%;
            transform: translate(-50%, -50%);
            color: #fb7185;
            font-size: 20px;
            font-weight: 900;
            text-shadow: 0 0 6px #000;
            pointer-events: none;
        `;
        capaEl.appendChild(cruz);
        setTimeout(() => cruz.remove(), 450);
    }

    marcoEl.addEventListener("click", (e) => {
        if (terminado) return;
        const rect = marcoEl.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;

        let hallada = null;
        for (const d of diferencias) {
            if (encontradas.has(d.id)) continue;
            const distBot = Math.hypot(xPct - d.x, yPct - d.yBot);
            const distTop = Math.hypot(xPct - d.x, yPct - d.yTop);
            if (distBot <= d.r || distTop <= d.r) {
                hallada = d;
                break;
            }
        }

        if (hallada) {
            encontradas.add(hallada.id);
            marcarCirculo(hallada.x, hallada.yTop, "#4ade80", false);
            marcarCirculo(hallada.x, hallada.yBot, "#fef08a", false);
            sonar("ok");
            vibrar(18);
            contadorEl.textContent = `Encontradas: ${encontradas.size} / ${diferencias.length}`;
            estadoEl.textContent = `¡Encontraste: ${hallada.nombre}! 💜`;

            if (encontradas.size === diferencias.length) {
                terminado = true;
                btnPista.disabled = true;
                btnPista.style.opacity = "0.4";
                estadoEl.style.color = "#fef08a";
                estadoEl.textContent = "✨ ¡Las encontraste todas! ✨";
                finalEl.classList.remove("hidden");
                sonar("win");
                vibrar([30, 40, 60]);
            }
        } else {
            marcarError(xPct, yPct);
            sonar("error");
            vibrar(20);
            estadoEl.textContent = "Ahí no hay diferencia, sigue buscando 👀";
        }
    });

    btnPista.addEventListener("click", () => {
        if (terminado) return;
        const pendiente = diferencias.find((d) => !encontradas.has(d.id));
        if (!pendiente) return;
        sonar("ok");
        marcarCirculo(pendiente.x, pendiente.yBot, "#38bdf8", true);
        estadoEl.textContent = `Pista: revisa ${pendiente.nombre.toLowerCase()} 💡`;
    });

    btnReclamar.addEventListener("click", () => {
        if (contenedor.isConnected && typeof onCompletar === "function") {
            onCompletar({
                ganoVale: true,
                valeTexto: VALE_TIKTOK_DIA_24
            });
        }
    });
}

function iniciarMinijuegoDia21(contenedor, onCompletar) {
    const tamaño = 11;

    const colocaciones = [
        { palabra: "BRAWLERITO", r: 0,  c: 0,  dr: 0, dc: 1 },
        { palabra: "TAEHYUNG",   r: 0,  c: 8,  dr: 1, dc: 0 },
        { palabra: "JUNGKOOK",   r: 10, c: 1,  dr: 0, dc: 1 },
        { palabra: "WILSON",     r: 0,  c: 3,  dr: 1, dc: 0 },
        { palabra: "JHOPE",      r: 2,  c: 4,  dr: 0, dc: 1 },
        { palabra: "JIMIN",      r: 2,  c: 0,  dr: 1, dc: 0 },
        { palabra: "JOKER",      r: 8,  c: 0,  dr: 0, dc: 1 },
        { palabra: "ROCKY",      r: 1,  c: 10, dr: 1, dc: 0 },
        { palabra: "SUGA",       r: 6,  c: 1,  dr: 0, dc: 1 },
        { palabra: "CELE",       r: 1,  c: 1,  dr: 1, dc: 0 },
        { palabra: "JIN",        r: 5,  c: 5,  dr: 1, dc: 1 },
        { palabra: "EMI",        r: 9,  c: 5,  dr: 0, dc: 1 },
        { palabra: "RM",         r: 7,  c: 10, dr: 1, dc: 0 }
    ];

    const palabras = colocaciones.map(item => item.palabra);
    const grid = Array.from({ length: tamaño }, () => Array(tamaño).fill(""));

    for (const { palabra, r, c, dr, dc } of colocaciones) {
        for (let i = 0; i < palabra.length; i++) {
            grid[r + i * dr][c + i * dc] = palabra[i];
        }
    }

    const letrasRelleno = "ABCDEFGHIKLMNOPQRSTUVXYZ";
    for (let r = 0; r < tamaño; r++) {
        for (let c = 0; c < tamaño; c++) {
            if (!grid[r][c]) {
                grid[r][c] = letrasRelleno[Math.floor(Math.random() * letrasRelleno.length)];
            }
        }
    }

    const encontradas = new Set();
    let inicio = null;

    contenedor.innerHTML = `
        <div style="
            width: 100%;
            max-width: 370px;
            margin: 0 auto;
            padding: 12px;
            background: linear-gradient(180deg, #1b0b34 0%, #2e1065 100%);
            border: 2px solid #c084fc;
            border-radius: 18px;
            box-shadow: 0 0 20px rgba(192, 132, 252, 0.35);
            user-select: none;
            text-align: center;
            color: #f3e8ff;
            box-sizing: border-box;
        ">
            <div style="font-weight: 800; font-size: 15px; margin-bottom: 4px; color: #fef08a;">
                💜 Sopa de letras — Día 21
            </div>
            <div style="font-size: 12px; opacity: 0.9; margin-bottom: 10px;">
                Toca la <b>primera</b> y la <b>última</b> letra de cada palabra
            </div>

            <div id="lista-palabras-d21" style="
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                gap: 5px;
                margin-bottom: 10px;
            ">
                ${palabras.map(p => `
                    <span data-word="${p}" style="
                        font-size: 11px;
                        font-weight: 700;
                        padding: 3px 7px;
                        border-radius: 999px;
                        background: rgba(192, 132, 252, 0.2);
                        border: 1px solid rgba(192, 132, 252, 0.5);
                    ">${p}</span>
                `).join("")}
            </div>

            <div id="tablero-d21" style="
                display: grid;
                grid-template-columns: repeat(${tamaño}, 1fr);
                gap: 3px;
            "></div>

            <div id="estado-d21" style="
                margin-top: 10px;
                font-size: 13px;
                font-weight: 700;
                min-height: 18px;
                color: #e9d5ff;
            ">Encontradas: 0 / ${palabras.length}</div>
        </div>
    `;

    const tablero = contenedor.querySelector("#tablero-d21");
    const estado = contenedor.querySelector("#estado-d21");
    const celdas = [];

    for (let r = 0; r < tamaño; r++) {
        celdas[r] = [];
        for (let c = 0; c < tamaño; c++) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = grid[r][c];
            btn.style.cssText = `
                aspect-ratio: 1 / 1;
                border: 1px solid rgba(216, 180, 254, 0.35);
                border-radius: 6px;
                background: rgba(255, 255, 255, 0.08);
                color: #ffffff;
                font-weight: 800;
                font-size: 12px;
                cursor: pointer;
                transition: all 0.12s ease;
                padding: 0;
                line-height: 1;
            `;
            btn.addEventListener("click", () => manejarToque(r, c));
            tablero.appendChild(btn);
            celdas[r][c] = btn;
        }
    }

    function pintarCelda(r, c, modo) {
        const el = celdas[r][c];
        if (modo === "seleccion") {
            el.style.background = "#facc15";
            el.style.color = "#1b0b34";
            el.style.borderColor = "#fef08a";
        } else if (el.dataset.found === "1") {
            el.style.background = "#a855f7";
            el.style.color = "#fef08a";
            el.style.borderColor = "#fef08a";
        } else {
            el.style.background = "rgba(255, 255, 255, 0.08)";
            el.style.color = "#ffffff";
            el.style.borderColor = "rgba(216, 180, 254, 0.35)";
        }
    }

    function obtenerLinea(r1, c1, r2, c2) {
        const dr = r2 - r1;
        const dc = c2 - c1;
        const pasos = Math.max(Math.abs(dr), Math.abs(dc));
        if (pasos === 0) return null;
        if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;

        const stepR = Math.sign(dr);
        const stepC = Math.sign(dc);
        const coords = [];
        for (let i = 0; i <= pasos; i++) {
            coords.push([r1 + i * stepR, c1 + i * stepC]);
        }
        return coords;
    }

    function manejarToque(r, c) {
        if (!inicio) {
            inicio = [r, c];
            pintarCelda(r, c, "seleccion");
            return;
        }

        const [r1, c1] = inicio;
        pintarCelda(r1, c1, "normal");
        inicio = null;

        if (r1 === r && c1 === c) return;

        const linea = obtenerLinea(r1, c1, r, c);
        if (!linea) {
            sonar("error");
            estado.textContent = `Intenta en línea recta o diagonal (${encontradas.size} / ${palabras.length})`;
            return;
        }

        const texto = linea.map(([lr, lc]) => grid[lr][lc]).join("");
        const reverso = texto.split("").reverse().join("");
        let palabraHallada = null;

        if (palabras.includes(texto) && !encontradas.has(texto)) {
            palabraHallada = texto;
        } else if (palabras.includes(reverso) && !encontradas.has(reverso)) {
            palabraHallada = reverso;
        }

        if (palabraHallada) {
            encontradas.add(palabraHallada);
            sonar("ok");
            vibrar(15);

            for (const [lr, lc] of linea) {
                celdas[lr][lc].dataset.found = "1";
                pintarCelda(lr, lc, "normal");
            }

            const badge = contenedor.querySelector(`[data-word="${palabraHallada}"]`);
            if (badge) {
                badge.style.background = "#a855f7";
                badge.style.color = "#fef08a";
                badge.style.textDecoration = "line-through";
            }

            estado.textContent = `¡Encontraste ${palabraHallada}! (${encontradas.size} / ${palabras.length}) 💜`;

            if (encontradas.size === palabras.length) {
                estado.style.color = "#fef08a";
                estado.textContent = "✨ ¡Las encontraste todas, Cele! ✨";
                sonar("win");
                vibrar([30, 40, 60]);
                setTimeout(() => {
                    if (contenedor.isConnected && typeof onCompletar === "function") {
                        onCompletar({ ganoVale: true, valeTexto: VALE_SOPA_DIA_21 });
                    }
                }, 900);
            }
        } else {
            sonar("error");
            estado.textContent = `Esa no es, intenta otra (${encontradas.size} / ${palabras.length})`;
        }
    }
}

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
        }
    }

    function pulsarVibracion(patron) {
        try {
            if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
                navigator.vibrate(patron);
            }
        } catch {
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

function renderPianoTiles(contenedor, onCompletar) {
    const AUDIO_SRC = "./house_of_cards.mp3";
    const META_PUNTOS = 2500;
    const TIEMPO_CAIDA_BASE = 1.35;
    const VENTANA_PERFECTO = 0.11;
    const VENTANA_BIEN = 0.24;
    const MAX_VIDAS = 5;
    const TECLAS_PC = ["d", "f", "j", "k"];

    function generarMapaNotas(duracionTotal = 226) {
        const notas = [];
        const patronBase = [0, 2, 1, 3, 2, 0, 3, 1, 1, 2, 0, 3, 2, 1, 3, 0];
        let paso = 0;
        let ultimo = -1;

        function agregar(t, carril) {
            if (t >= duracionTotal - 1.5) return;
            notas.push({ t, carril, estado: "pendiente", el: null });
        }

        function sigCarril(evitar = -1) {
            let c = patronBase[paso % patronBase.length];
            if (c === evitar) c = (c + 1) % 4;
            paso++;
            return c;
        }

        for (let t = 2.4; t < 15.6; t += 1.64) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
        }

        for (let t = 16.0; t < 29.0; t += 0.82) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
        }

        let iV1 = 0;
        for (let t = 29.4; t < 54.0; t += 0.62) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iV1 % 6 === 4 && t + 0.31 < 54.0) {
                ultimo = sigCarril(ultimo);
                agregar(t + 0.31, ultimo);
            }
            iV1++;
        }

        let iPre1 = 0;
        for (let t = 54.4; t < 75.0; t += 0.48) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iPre1 % 8 === 7) agregar(t, (ultimo + 2) % 4);
            iPre1++;
        }

        let iCoro1 = 0;
        for (let t = 75.4; t < 101.0; t += 0.42) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iCoro1 % 10 === 0) agregar(t, (ultimo + 2) % 4);
            iCoro1++;
        }

        for (let t = 103.0; t < 116.0; t += 1.15) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
        }

        let iV2 = 0;
        for (let t = 116.5; t < 139.0; t += 0.58) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iV2 % 6 === 3 && t + 0.29 < 139.0) {
                ultimo = sigCarril(ultimo);
                agregar(t + 0.29, ultimo);
            }
            iV2++;
        }

        let iPre2 = 0;
        for (let t = 139.5; t < 158.0; t += 0.46) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iPre2 % 8 === 7) agregar(t, (ultimo + 2) % 4);
            iPre2++;
        }

        let iCoro2 = 0;
        for (let t = 158.5; t < 183.0; t += 0.40) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iCoro2 % 8 === 0) agregar(t, (ultimo + 2) % 4);
            iCoro2++;
        }

        for (let t = 183.8; t < 198.0; t += 0.95) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
        }

        let iFin = 0;
        const finCoro = Math.min(215.0, duracionTotal - 6);
        for (let t = 198.5; t < finCoro; t += 0.42) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
            if (iFin % 9 === 0) agregar(t, (ultimo + 2) % 4);
            iFin++;
        }
        for (let t = finCoro + 0.8; t < duracionTotal - 2.0; t += 1.05) {
            ultimo = sigCarril(ultimo);
            agregar(t, ultimo);
        }

        return notas.sort((a, b) => a.t - b.t);
    }

    const audio = new Audio(AUDIO_SRC);
    audio.preload = "auto";
    audio.className = "pt-audio-oculto";

    let notas = [];
    let jugando = false;
    let reiniciandoBucle = false;
    let logroAlcanzado = false;
    let limpiado = false;
    let vuelta = 1;
    let rafId = null;
    let puntos = 0;
    let combo = 0;
    let maxCombo = 0;
    let vidas = MAX_VIDAS;
    let feedbackTimer = null;

    contenedor.innerHTML = `
        <div class="pt-contenedor">
            <p class="mj-instruccion">Toca las teclas al ritmo de <strong>House Of Cards</strong> (meta: ${META_PUNTOS} pts) 💜</p>
            <div class="pt-hud">
                <span>Pts: <strong id="pt-puntos">0</strong></span>
                <span>Combo: <strong id="pt-combo">x0</strong></span>
                <span id="pt-vuelta">V1</span>
                <span id="pt-vidas">${"❤️".repeat(MAX_VIDAS)}</span>
            </div>
            <div class="pt-barra-wrap">
                <div class="pt-barra-fill" id="pt-progreso"></div>
            </div>
            <p class="pt-logro-banner hidden" id="pt-logro-banner">¡Muy bien amor! 🥰 Sigue jugando o ve tu sorpresa</p>

            <div class="pt-escenario" id="pt-escenario">
                <div class="pt-carriles" id="pt-carriles">
                    <div class="pt-carril" data-carril="0"><span class="pt-tecla-hint">D</span></div>
                    <div class="pt-carril" data-carril="1"><span class="pt-tecla-hint">F</span></div>
                    <div class="pt-carril" data-carril="2"><span class="pt-tecla-hint">J</span></div>
                    <div class="pt-carril" data-carril="3"><span class="pt-tecla-hint">K</span></div>
                </div>
                <div class="pt-linea-hit"></div>
                <div class="pt-capa-notas" id="pt-capa-notas"></div>
                <div class="pt-feedback hidden" id="pt-feedback"></div>

                <div class="pt-overlay" id="pt-overlay">
                    <p class="pt-overlay-titulo" id="pt-overlay-titulo">🎹 House Of Cards</p>
                    <p class="pt-overlay-sub" id="pt-overlay-sub">Sube el volumen y toca cada tecla en la línea brillante. Si terminas la canción entra en bucle 🔥</p>
                    <div class="pt-overlay-botones">
                        <button type="button" class="pt-btn-jugar" id="pt-btn-iniciar">Empezar canción</button>
                        <button type="button" class="pt-btn-terminar hidden" id="pt-btn-ver-overlay">Ver sorpresa del Día 11</button>
                    </div>
                </div>
            </div>

            <button type="button" class="pt-btn-terminar hidden" id="pt-btn-ver-sorpresa">Ver sorpresa del Día 11 💜</button>
        </div>
    `;

    contenedor.appendChild(audio);

    const escenarioEl = contenedor.querySelector("#pt-escenario");
    const capaNotasEl = contenedor.querySelector("#pt-capa-notas");
    const carrilesEls = Array.from(contenedor.querySelectorAll(".pt-carril"));
    const puntosEl = contenedor.querySelector("#pt-puntos");
    const comboEl = contenedor.querySelector("#pt-combo");
    const vueltaEl = contenedor.querySelector("#pt-vuelta");
    const vidasEl = contenedor.querySelector("#pt-vidas");
    const progresoEl = contenedor.querySelector("#pt-progreso");
    const logroBannerEl = contenedor.querySelector("#pt-logro-banner");
    const feedbackEl = contenedor.querySelector("#pt-feedback");
    const overlayEl = contenedor.querySelector("#pt-overlay");
    const overlayTituloEl = contenedor.querySelector("#pt-overlay-titulo");
    const overlaySubEl = contenedor.querySelector("#pt-overlay-sub");
    const btnIniciar = contenedor.querySelector("#pt-btn-iniciar");
    const btnVerOverlay = contenedor.querySelector("#pt-btn-ver-overlay");
    const btnVerSorpresa = contenedor.querySelector("#pt-btn-ver-sorpresa");

    function obtenerDuracion() {
        return Number.isFinite(audio.duration) && audio.duration > 10 ? audio.duration : 226;
    }

    function pausarMusicaFondoWeb() {
        const bgm = document.getElementById("bgm-player");
        if (bgm && !bgm.paused) bgm.pause();
    }

    function mostrarFeedback(texto, clase) {
        feedbackEl.textContent = texto;
        feedbackEl.className = `pt-feedback ${clase}`;
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => {
            feedbackEl.classList.add("hidden");
        }, 450);
    }

    function actualizarHUD() {
        puntosEl.textContent = puntos;
        comboEl.textContent = `x${combo}`;
        vueltaEl.textContent = `V${vuelta}`;
        vidasEl.textContent = "❤️".repeat(Math.max(0, vidas)) + "🖤".repeat(Math.max(0, MAX_VIDAS - vidas));
    }

    function detenerJuego(descargarAudio = false) {
        jugando = false;
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        clearTimeout(feedbackTimer);
        try {
            audio.pause();
            if (descargarAudio) {
                audio.currentTime = 0;
                audio.removeAttribute("src");
                audio.load();
            }
        } catch (_) { }
    }

    function limpiarTodo() {
        if (limpiado) return;
        limpiado = true;
        detenerJuego(true);
        window.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        observer.disconnect();
    }

    function onVisibilityChange() {
        if (document.hidden && jugando) {
            detenerJuego(false);
            overlayTituloEl.textContent = "Pausa ⏸️";
            overlaySubEl.textContent = "Saliste de la pantalla. Toca continuar para seguir al ritmo.";
            btnIniciar.textContent = "Continuar";
            overlayEl.classList.remove("hidden");
        }
    }

    function finalizarYMostrarSorpresa() {
        limpiarTodo();
        if (contenedor.isConnected && typeof onCompletar === "function") {
            onCompletar({
                ganoVale: false,
                cierreDia11: "Muy bien amor 🥰",
                puntos,
                maxCombo,
                vuelta
            });
        }
    }

    function revisarLogro() {
        if (!logroAlcanzado && puntos >= META_PUNTOS) {
            logroAlcanzado = true;
            logroBannerEl.classList.remove("hidden");
            btnVerSorpresa.classList.remove("hidden");
            mostrarFeedback("¡MUY BIEN AMOR! 🥰", "perfecto");
            if (typeof vibrar === "function") vibrar([30, 40, 60]);
        }
    }

    function perderVida(motivo = "FALLO 💔") {
        if (!jugando) return;
        vidas--;
        combo = 0;
        actualizarHUD();
        mostrarFeedback(motivo, "mal");
        if (typeof vibrar === "function") vibrar(35);

        if (vidas <= 0) {
            detenerJuego(false);
            if (logroAlcanzado) {
                overlayTituloEl.textContent = "¡Muy bien amor! 🥰";
                overlaySubEl.textContent = `Hiciste ${puntos} pts · Combo máx: x${maxCombo} · Vuelta ${vuelta}`;
                btnIniciar.textContent = "Volver a jugar";
                btnVerOverlay.classList.remove("hidden");
            } else {
                overlayTituloEl.textContent = "¡Se cayó la casa de cartas! 🃏";
                overlaySubEl.textContent = `Hiciste ${puntos} / ${META_PUNTOS} pts (combo x${maxCombo}). ¡Inténtalo otra vez amor!`;
                btnIniciar.textContent = "Reintentar";
                btnVerOverlay.classList.add("hidden");
            }
            overlayEl.classList.remove("hidden");
        }
    }

    async function pasarSiguienteVuelta() {
        if (!jugando || reiniciandoBucle) return;
        reiniciandoBucle = true;
        vuelta++;
        capaNotasEl.innerHTML = "";
        notas = generarMapaNotas(obtenerDuracion());
        actualizarHUD();
        mostrarFeedback(`¡VUELTA ${vuelta}! 🔥`, "perfecto");

        try {
            audio.currentTime = 0;
            await audio.play();
        } catch (err) {
            console.error("Error al reiniciar bucle:", err);
        } finally {
            reiniciandoBucle = false;
        }
    }

    function tocarCarril(carril) {
        if (!jugando) return;

        const carrilEl = carrilesEls[carril];
        if (carrilEl) {
            carrilEl.classList.add("activo");
            setTimeout(() => carrilEl.classList.remove("activo"), 110);
        }

        const tActual = audio.currentTime;
        let mejorNota = null;
        let menorDiff = Infinity;

        for (const n of notas) {
            if (n.estado !== "pendiente" || n.carril !== carril) continue;
            const diff = Math.abs(n.t - tActual);
            if (diff < menorDiff) {
                menorDiff = diff;
                mejorNota = n;
            }
        }

        if (mejorNota && menorDiff <= VENTANA_BIEN) {
            mejorNota.estado = "acertada";
            if (mejorNota.el) {
                mejorNota.el.classList.add("acertada");
                const elBorrar = mejorNota.el;
                setTimeout(() => elBorrar.remove(), 140);
                mejorNota.el = null;
            }

            combo++;
            if (combo > maxCombo) maxCombo = combo;

            if (menorDiff <= VENTANA_PERFECTO) {
                puntos += 100 + Math.min(combo * 5, 100);
                mostrarFeedback("PERFECTO ✨", "perfecto");
            } else {
                puntos += 60 + Math.min(combo * 3, 60);
                mostrarFeedback("BIEN 💜", "bien");
            }

            if (typeof vibrar === "function") vibrar(12);
            actualizarHUD();
            revisarLogro();
        } else if (tActual > 1.8) {
            if (carrilEl) {
                carrilEl.classList.add("error");
                setTimeout(() => carrilEl.classList.remove("error"), 180);
            }
            perderVida("UPS 💔");
        }
    }

    function bucle() {
        if (!jugando || !contenedor.isConnected || limpiado) {
            limpiarTodo();
            return;
        }

        const duracion = obtenerDuracion();
        const tActual = audio.currentTime;
        const pct = Math.min((tActual / duracion) * 100, 100);
        progresoEl.style.width = `${pct}%`;

        if ((audio.ended || tActual >= duracion - 0.15) && !reiniciandoBucle) {
            pasarSiguienteVuelta();
            rafId = requestAnimationFrame(bucle);
            return;
        }

        const tiempoCaida = Math.max(0.92, TIEMPO_CAIDA_BASE - (vuelta - 1) * 0.08);
        const altoEscenario = escenarioEl.clientHeight || 380;
        const hitY = altoEscenario * 0.82;
        const altoTecla = 74;

        for (const n of notas) {
            if (n.estado !== "pendiente") continue;

            const falta = n.t - tActual;

            if (!n.el && falta <= tiempoCaida && falta > -VENTANA_BIEN) {
                const el = document.createElement("div");
                el.className = `pt-tecla carril-${n.carril}`;
                el.style.left = `${n.carril * 25}%`;
                capaNotasEl.appendChild(el);
                n.el = el;
            }

            if (n.el) {
                const progresoCaida = 1 - falta / tiempoCaida;
                const y = progresoCaida * hitY - altoTecla * 0.5;
                n.el.style.transform = `translate3d(0, ${y}px, 0)`;
            }

            if (falta < -VENTANA_BIEN) {
                n.estado = "fallada";
                if (n.el) {
                    n.el.remove();
                    n.el = null;
                }
                perderVida("SE ESCAPÓ 💔");
                if (!jugando) return;
            }
        }

        rafId = requestAnimationFrame(bucle);
    }

    async function iniciarPartida() {
        pausarMusicaFondoWeb();
        if (!audio.getAttribute("src")) {
            audio.src = AUDIO_SRC;
            audio.load();
        }

        const esReanudar = vidas > 0 && audio.currentTime > 0 && !audio.ended && btnIniciar.textContent === "Continuar";
        if (!esReanudar) {
            vuelta = 1;
            reiniciandoBucle = false;
            capaNotasEl.innerHTML = "";
            puntos = 0;
            combo = 0;
            maxCombo = 0;
            vidas = MAX_VIDAS;
            actualizarHUD();
            progresoEl.style.width = "0%";
            audio.currentTime = 0;
        }

        try {
            await audio.play();
            if (!esReanudar || notas.length === 0) {
                notas = generarMapaNotas(obtenerDuracion());
            }
            overlayEl.classList.add("hidden");
            jugando = true;
            rafId = requestAnimationFrame(bucle);
        } catch (err) {
            console.error("Error al cargar house_of_cards.mp3:", err);
            overlaySubEl.textContent = "No se pudo reproducir house_of_cards.mp3.";
        }
    }

    audio.addEventListener("ended", () => {
        if (jugando) pasarSiguienteVuelta();
    });

    carrilesEls.forEach((el) => {
        el.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            tocarCarril(Number(el.dataset.carril));
        });
    });

    function onKeyDown(e) {
        if (!jugando || e.repeat) return;
        const idx = TECLAS_PC.indexOf(e.key.toLowerCase());
        if (idx !== -1) {
            e.preventDefault();
            tocarCarril(idx);
        }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);

    btnIniciar.addEventListener("click", iniciarPartida);
    btnVerOverlay.addEventListener("click", finalizarYMostrarSorpresa);
    btnVerSorpresa.addEventListener("click", finalizarYMostrarSorpresa);

    const observer = new MutationObserver(() => {
        if (!contenedor.isConnected) {
            limpiarTodo();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}

function renderTicTacToe(contenedor, onCompletar) {
    const JUGADOR = "💜";
    const BOT = "💩";
    const LINEAS_GANADORAS = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const NIVELES = [
        { id: "facil", nombre: "bot" },
        { id: "medio", nombre: "nivel Emilio" },
        { id: "dificil", nombre: "nunca ganaras bb" }
    ];

    let nivelActual = "facil";
    let tablero = Array(9).fill("");
    let turnoBot = false;
    let terminada = false;
    let botTimer = null;
    let sorpresaDesbloqueada = false;
    let marcador = { jugador: 0, empates: 0, bot: 0 };

    contenedor.innerHTML = `
        <div class="ttt-contenedor">
            <p class="mj-instruccion">Tú eres <strong>${JUGADOR}</strong> y el rival es <strong>${BOT}</strong>. Juega para ver la sorpresa mi amor</p>

            <div class="ttt-niveles" id="ttt-niveles">
                ${NIVELES.map((n) => `
                    <button type="button" class="ttt-nivel-btn ${n.id === nivelActual ? "activo" : ""}" data-nivel="${n.id}">
                        ${n.nombre}
                    </button>
                `).join("")}
            </div>

            <div class="ttt-hud">
                <span>${JUGADOR} Tú: <strong id="ttt-pts-j">0</strong></span>
                <span>Empate: <strong id="ttt-pts-e">0</strong></span>
                <span>${BOT} Bot: <strong id="ttt-pts-b">0</strong></span>
            </div>

            <div class="ttt-tablero" id="ttt-tablero"></div>

            <p class="ttt-estado" id="ttt-estado">Tu turno amor ${JUGADOR}</p>

            <div class="ttt-acciones">
                <button type="button" class="ttt-btn-sec" id="ttt-reiniciar">↻ Nueva partida</button>
                <button type="button" class="mj-btn-accion hidden" id="ttt-ver-sorpresa">Ver sorpresa del Día 14 💜</button>
            </div>
        </div>
    `;

    const nivelesEl = contenedor.querySelector("#ttt-niveles");
    const tableroEl = contenedor.querySelector("#ttt-tablero");
    const estadoEl = contenedor.querySelector("#ttt-estado");
    const ptsJEl = contenedor.querySelector("#ttt-pts-j");
    const ptsEEl = contenedor.querySelector("#ttt-pts-e");
    const ptsBEl = contenedor.querySelector("#ttt-pts-b");
    const btnReiniciar = contenedor.querySelector("#ttt-reiniciar");
    const btnSorpresa = contenedor.querySelector("#ttt-ver-sorpresa");

    function obtenerGanador(board) {
        for (const linea of LINEAS_GANADORAS) {
            const [a, b, c] = linea;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return { ganador: board[a], linea };
            }
        }
        if (board.every((celda) => celda !== "")) {
            return { ganador: "empate", linea: [] };
        }
        return null;
    }

    function celdasLibres(board) {
        const libres = [];
        for (let i = 0; i < 9; i++) {
            if (!board[i]) libres.push(i);
        }
        return libres;
    }

    function buscarJugadaInmediata(board, simbolo) {
        for (const i of celdasLibres(board)) {
            board[i] = simbolo;
            const res = obtenerGanador(board);
            board[i] = "";
            if (res && res.ganador === simbolo) return i;
        }
        return -1;
    }

    function minimax(board, profundidad, esMax) {
        const res = obtenerGanador(board);
        if (res) {
            if (res.ganador === BOT) return 10 - profundidad;
            if (res.ganador === JUGADOR) return profundidad - 10;
            return 0;
        }

        if (esMax) {
            let mejor = -Infinity;
            for (const i of celdasLibres(board)) {
                board[i] = BOT;
                mejor = Math.max(mejor, minimax(board, profundidad + 1, false));
                board[i] = "";
            }
            return mejor;
        } else {
            let mejor = Infinity;
            for (const i of celdasLibres(board)) {
                board[i] = JUGADOR;
                mejor = Math.min(mejor, minimax(board, profundidad + 1, true));
                board[i] = "";
            }
            return mejor;
        }
    }

    function elegirMovimientoBot() {
        const libres = celdasLibres(tablero);
        if (!libres.length) return -1;

        if (nivelActual === "facil") {
            if (Math.random() < 0.2) {
                const ganar = buscarJugadaInmediata(tablero, BOT);
                if (ganar !== -1) return ganar;
            }
            return libres[Math.floor(Math.random() * libres.length)];
        }

        if (nivelActual === "medio") {
            if (Math.random() < 0.72) {
                const ganar = buscarJugadaInmediata(tablero, BOT);
                if (ganar !== -1) return ganar;
            }
            if (Math.random() < 0.65) {
                const bloquear = buscarJugadaInmediata(tablero, JUGADOR);
                if (bloquear !== -1) return bloquear;
            }
            if (!tablero[4] && Math.random() < 0.6) return 4;
            return libres[Math.floor(Math.random() * libres.length)];
        }

        let mejorPuntaje = -Infinity;
        let mejoresMovs = [];
        for (const i of libres) {
            tablero[i] = BOT;
            const puntaje = minimax(tablero, 0, false);
            tablero[i] = "";
            if (puntaje > mejorPuntaje) {
                mejorPuntaje = puntaje;
                mejoresMovs = [i];
            } else if (puntaje === mejorPuntaje) {
                mejoresMovs.push(i);
            }
        }
        return mejoresMovs[Math.floor(Math.random() * mejoresMovs.length)];
    }

    function actualizarMarcador() {
        ptsJEl.textContent = marcador.jugador;
        ptsEEl.textContent = marcador.empates;
        ptsBEl.textContent = marcador.bot;
    }

    function habilitarSorpresa() {
        if (!sorpresaDesbloqueada) {
            sorpresaDesbloqueada = true;
            btnSorpresa.classList.remove("hidden");
        }
    }

    function dibujarTablero(lineaGanadora = []) {
        tableroEl.innerHTML = "";
        tablero.forEach((val, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ttt-celda";
            if (val === JUGADOR) btn.classList.add("jugador");
            if (val === BOT) btn.classList.add("bot");
            if (lineaGanadora.includes(idx)) btn.classList.add("ganadora");
            btn.textContent = val;
            btn.disabled = terminada || turnoBot || Boolean(val);
            btn.addEventListener("click", () => jugarCelda(idx));
            tableroEl.appendChild(btn);
        });
    }

    function cerrarPartida(resultado) {
        terminada = true;
        turnoBot = false;

        if (resultado.ganador === JUGADOR) {
            marcador.jugador++;
            actualizarMarcador();
            sonar("win");
            vibrar([30, 40, 60]);
            habilitarSorpresa();
            estadoEl.textContent =
                nivelActual === "medio"
                    ? "¡Asooo le ganaste al nivel Emilio! 🥰💜"
                    : "¡Bien amor, le ganaste al bot! 💜";
        } else if (resultado.ganador === BOT) {
            marcador.bot++;
            actualizarMarcador();
            sonar("error");
            vibrar([40, 30, 40]);
            estadoEl.textContent =
                nivelActual === "dificil"
                    ? "Te dije que nunca ganarás bb 💩😂"
                    : nivelActual === "medio"
                        ? "Te ganó Emilio en forma de caca 💩🤣"
                        : "¿Te ganó una caca en fácil amor? 💩😂";
        } else {
            marcador.empates++;
            actualizarMarcador();
            sonar("ok");
            vibrar(20);
            if (nivelActual === "dificil") {
                habilitarSorpresa();
                estadoEl.textContent = "¡Empate! Aguantaste bien amor, pero ganarme jamás 😏💜";
            } else {
                estadoEl.textContent = "Empate 🤝 ¡Échate otra amor!";
            }
        }

        dibujarTablero(resultado.linea);
    }

    function jugarCelda(idx) {
        if (terminada || turnoBot || tablero[idx]) return;

        tablero[idx] = JUGADOR;
        sonar("ok");
        vibrar(14);

        const resJugador = obtenerGanador(tablero);
        if (resJugador) {
            cerrarPartida(resJugador);
            return;
        }

        turnoBot = true;
        estadoEl.textContent = `Pensando jugada ${BOT}...`;
        dibujarTablero();

        botTimer = setTimeout(() => {
            if (!contenedor.isConnected || terminada) return;
            const mov = elegirMovimientoBot();
            if (mov !== -1) {
                tablero[mov] = BOT;
                sonar("ok");
            }
            const resBot = obtenerGanador(tablero);
            if (resBot) {
                cerrarPartida(resBot);
                return;
            }
            turnoBot = false;
            estadoEl.textContent = `Tu turno amor ${JUGADOR}`;
            dibujarTablero();
        }, 380);
    }

    function nuevaPartida() {
        clearTimeout(botTimer);
        tablero = Array(9).fill("");
        turnoBot = false;
        terminada = false;
        estadoEl.textContent = `Tu turno amor ${JUGADOR}`;
        dibujarTablero();
    }

    nivelesEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".ttt-nivel-btn");
        if (!btn) return;
        nivelActual = btn.dataset.nivel;
        nivelesEl.querySelectorAll(".ttt-nivel-btn").forEach((b) => {
            b.classList.toggle("activo", b === btn);
        });
        sonar("ok");
        nuevaPartida();
    });

    btnReiniciar.addEventListener("click", () => {
        sonar("ok");
        nuevaPartida();
    });

    btnSorpresa.addEventListener("click", () => {
        clearTimeout(botTimer);
        if (contenedor.isConnected && typeof onCompletar === "function") {
            onCompletar({ ganoVale: false });
        }
    });

    nuevaPartida();

    const observer = new MutationObserver(() => {
        if (!contenedor.isConnected) {
            clearTimeout(botTimer);
            observer.disconnect();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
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
    else if (tipo === "piano_tiles") renderPianoTiles(contenedor, onCompletar);
    else if (tipo === "tic_tac_toe") renderTicTacToe(contenedor, onCompletar);
    else if (tipo === "estrellitas") renderEstrellitas(contenedor, onCompletar);
    else if (tipo === "rasca") renderRasca(contenedor, onCompletar);
    else if (tipo === "sopa_letras") iniciarMinijuegoDia21(contenedor, onCompletar);
    else if (tipo === "diferencias") renderDiferenciasDia24(contenedor, onCompletar);
    else return false;

    return true;
}