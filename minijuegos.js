const MINIJUEGOS_POR_DIA = {
    7: "memoria",
    14: "estrellitas",
    21: "rasca"
};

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
    } catch (_) {}
}

function vibrar(patron) {
    try {
        if (navigator.vibrate) navigator.vibrate(patron);
    } catch (_) {}
}

function renderMemoria(contenedor, onGanar) {
    const simbolos = ["💜", "❄️", "⭐", "🎁", "🧸", "🌙"];
    const mazo = [...simbolos, ...simbolos].sort(() => Math.random() - 0.5);
    let seleccionadas = [];
    let bloqueado = false;
    let parejas = 0;

    contenedor.innerHTML = `
        <p class="mj-instruccion">Encuentra los 6 pares para desbloquear tu sorpresa.</p>
        <div class="mj-grid-memoria"></div>
        <p class="mj-estado" id="mj-mem-estado">Pares encontrados: 0 / 6</p>
    `;

    const grid = contenedor.querySelector(".mj-grid-memoria");
    const estado = contenedor.querySelector("#mj-mem-estado");

    mazo.forEach((simbolo) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mj-carta";
        btn.dataset.simbolo = simbolo;
        btn.textContent = "✦";

        btn.addEventListener("click", () => {
            if (bloqueado || btn.classList.contains("abierta") || btn.classList.contains("resuelta")) return;
            btn.classList.add("abierta");
            btn.textContent = simbolo;
            sonar("ok");
            vibrar(15);
            seleccionadas.push(btn);

            if (seleccionadas.length === 2) {
                bloqueado = true;
                const [a, b] = seleccionadas;
                if (a.dataset.simbolo === b.dataset.simbolo) {
                    a.classList.add("resuelta");
                    b.classList.add("resuelta");
                    parejas++;
                    estado.textContent = `Pares encontrados: ${parejas} / 6`;
                    seleccionadas = [];
                    bloqueado = false;

                    if (parejas === simbolos.length) {
                        sonar("win");
                        vibrar([30, 40, 60]);
                        estado.textContent = "¡Completado! Abriendo tu sorpresa...";
                        setTimeout(onGanar, 550);
                    }
                } else {
                    sonar("error");
                    setTimeout(() => {
                        a.classList.remove("abierta");
                        b.classList.remove("abierta");
                        a.textContent = "✦";
                        b.textContent = "✦";
                        seleccionadas = [];
                        bloqueado = false;
                    }, 620);
                }
            }
        });

        grid.appendChild(btn);
    });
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
            estado.textContent = "¡Listo! Abriendo sorpresa...";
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

    if (tipo === "memoria") renderMemoria(contenedor, onCompletar);
    else if (tipo === "estrellitas") renderEstrellitas(contenedor, onCompletar);
    else if (tipo === "rasca") renderRasca(contenedor, onCompletar);

    return true;
}