import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, update } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { montarMinijuegoSiCorresponde } from "./minijuegos.js?v=24";

// Cambia a 4, 5, 7, 14, 21 o 24 para probar; dejalo en null antes de subirlo para ella
const DIA_PRUEBA = null;

const firebaseConfig = {
    apiKey: "AIzaSyDIXGz1fl0_FahQfI1_JhNieUonIxQKc8A",
    authDomain: "adviento-a0f35.firebaseapp.com",
    databaseURL: "https://adviento-a0f35-default-rtdb.firebaseio.com",
    projectId: "adviento-a0f35",
    storageBucket: "adviento-a0f35.firebasestorage.app",
    messagingSenderId: "333748134886",
    appId: "1:333748134886:web:7b58549a0780435350ec27",
    measurementId: "G-KKG735R8VT"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const btnVista3D = document.getElementById("btn-vista-3d");
const btnVistaBento = document.getElementById("btn-vista-bento");
const vista3D = document.getElementById("vista-3d");
const vistaBento = document.getElementById("vista-bento");
const canvas3DWrap = document.getElementById("canvas-3d");
const gridEl = document.getElementById("grid-dias");
const progresoTxt = document.getElementById("progreso-txt");
const toastEl = document.getElementById("toast");
const contadorBox = document.getElementById("contador-box");

const modalEl = document.getElementById("modal");
const modalCardEl = document.getElementById("modal-card");
const cerrarModalBtn = document.getElementById("cerrar-modal");
const badgeEl = document.getElementById("modal-badge");
const tituloEl = document.getElementById("modal-titulo");
const mensajeEl = document.getElementById("modal-mensaje");
const fotoEl = document.getElementById("modal-foto");
const linkEl = document.getElementById("modal-link");
const zonaMinijuegoEl = document.getElementById("zona-minijuego");
const zonaValeEl = document.getElementById("zona-vale");
const valeTextoEl = document.getElementById("vale-texto");
const btnCanjearEl = document.getElementById("btn-canjear");

const DIAS_CON_MINIJUEGO = [4, 5, 7, 10, 11, 14, 21, 24];

const ESTILOS = {
    carta: { icono: "✉️", etiqueta: "Carta del día" },
    vale: { icono: "🎁", etiqueta: "Vale canjeable" },
    musica: { icono: "🎵", etiqueta: "Canción especial" },
    foto: { icono: "❄️", etiqueta: "Recuerdo" },
    especial: { icono: "🎉", etiqueta: "Sorpresa mi amor" },
    amor: { icono: "🥰", etiqueta: "Te amo mucho" }
};

// Mantiene 1 y 2 como estan y fechas importantes (7, 14, 21 y 24) en especial; varia el resto
const ESTILOS_POR_DIA = {
    1: "carta",
    2: "carta",
    3: "foto",
    4: "especial",
    5: "amor",
    6: "carta",
    7: "especial",
    8: "carta",
    9: "foto",
    10: "especial",
    11: "musica",
    12: "vale",
    13: "carta",
    14: "especial",
    15: "carta",
    16: "vale",
    17: "foto",
    18: "vale",
    19: "carta",
    20: "foto",
    21: "especial",
    22: "vale",
    23: "musica",
    24: "especial"
};

let datosDias = {};
let diaSeleccionado = null;
let toastTimer = null;
const minijuegosCompletados = new Set();
const resultadosMinijuegos = new Map();
let diaMinijuegoMontado = null;
let forzarMinijuegoDia = null;

function actualizarContador() {
    if (!contadorBox) return;

    if (DIA_PRUEBA === 0) {
        contadorBox.textContent = "❄ Muy pronto se desbloquea tu primera sorpresa 💙";
        return;
    }

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const diaPermitido = obtenerDiaPermitido();

    // Si estamos en diciembre y aún no llega el día 24
    if (ahora.getMonth() === 11 && diaPermitido < 24) {
        const proximoDia = diaPermitido + 1;
        const objetivo = new Date(anio, 11, proximoDia, 0, 0, 0);
        const diff = objetivo - ahora;

        const horas = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0");
        const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
        const segs = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");

        contadorBox.textContent = ` Faltan ${horas}h ${mins}m ${segs}s para el Día ${proximoDia} 💙`;
    } else if (ahora.getMonth() < 11) {
        const inicioDic = new Date(anio, 11, 1, 0, 0, 0);
        const diasFaltan = Math.ceil((inicioDic - ahora) / (1000 * 60 * 60 * 24));
        contadorBox.textContent = `❄ Faltan ${diasFaltan} días para abrir el calendario ❄`;
    } else if (ahora.getMonth() === 11 && ahora.getDate() === 24) {
        contadorBox.textContent = "Hoy toca la estrellita yeeeeeiiii";
    } else {
        contadorBox.textContent = "Feliz navidad mi cele hermosa ❤️";
    }
}

actualizarContador();
setInterval(actualizarContador, 1000);

function obtenerDiaPermitido() {
    if (typeof DIA_PRUEBA === "number") return DIA_PRUEBA;
    const hoy = new Date();
    const mes = hoy.getMonth();
    const dia = hoy.getDate();
    if (mes < 11) return 0;
    if (mes > 11) return 24;
    return Math.min(dia, 24);
}

function obtenerEstilo(dia, info) {
    if (info.estilo && ESTILOS[info.estilo]) return info.estilo;
    if (dia === 24 || dia % 7 === 0) return "especial";
    if (info.valeTexto) return "vale";
    if (info.urlExtra) return "musica";
    if (info.fotoUrl) return "foto";
    return ESTILOS_POR_DIA[dia] || "carta";
}

function mostrarToast(texto) {
    toastEl.textContent = texto;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2300);
}

/* ===== NIEVE Y CONFETI CELESTE (CANVAS 2D) ===== */
const fxCanvas = document.getElementById("fx-canvas");
const fxCtx = fxCanvas.getContext("2d");
let copos = [];
let confeti = [];

function redimensionarFX() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
}
redimensionarFX();
window.addEventListener("resize", redimensionarFX);

for (let i = 0; i < 45; i++) {
    copos.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2.2 + 0.8,
        vy: Math.random() * 0.65 + 0.25,
        vx: (Math.random() - 0.5) * 0.35,
        a: Math.random() * 0.55 + 0.2
    });
}

function lanzarConfeti() {
    const colores = ["#e0f2fe", "#7dd3fc", "#38bdf8", "#ffffff", "#bae6fd"];
    for (let i = 0; i < 48; i++) {
        const ang = Math.random() * Math.PI * 2;
        const vel = Math.random() * 6 + 2.5;
        confeti.push({
            x: window.innerWidth / 2,
            y: window.innerHeight * 0.45,
            vx: Math.cos(ang) * vel,
            vy: Math.sin(ang) * vel - 2.5,
            size: Math.random() * 6 + 4,
            color: colores[i % colores.length],
            vida: 1
        });
    }
}

function animarFX() {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    for (const c of copos) {
        c.y += c.vy;
        c.x += c.vx;
        if (c.y > fxCanvas.height) { c.y = -4; c.x = Math.random() * fxCanvas.width; }
        if (c.x < 0) c.x = fxCanvas.width;
        if (c.x > fxCanvas.width) c.x = 0;
        fxCtx.beginPath();
        fxCtx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(224, 242, 254, ${c.a})`;
        fxCtx.fill();
    }

    confeti = confeti.filter((p) => p.vida > 0.02);
    for (const p of confeti) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.vida -= 0.018;
        fxCtx.globalAlpha = p.vida;
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(p.x, p.y, p.size, p.size * 0.6);
    }
    fxCtx.globalAlpha = 1;
    requestAnimationFrame(animarFX);
}
animarFX();

/* ===== MODAL, MINIJUEGOS Y FIREBASE ===== */
function limpiarZonaMinijuego() {
    diaMinijuegoMontado = null;
    if (zonaMinijuegoEl) {
        zonaMinijuegoEl.querySelectorAll("audio").forEach((el) => {
            try {
                el.pause();
                el.currentTime = 0;
                el.src = "";
            } catch (_) { }
        });
        zonaMinijuegoEl.classList.add("hidden");
        zonaMinijuegoEl.innerHTML = "";
    }
}

function revelarContenidoDia(dia, info, estilo, extra = {}) {
    limpiarZonaMinijuego();

    const cierre =
        extra?.cierreDia5 ||
        extra?.cierreDia11 ||
        (dia === 5
            ? "ahora dime tu que es lo que mas te gusta de mi amor"
            : dia === 11
                ? "Muy bien amor 🥰"
                : dia === 24
                    ? "🎄 Feliz Navidad mi cele pechocha 💜"
                    : "");

    if (cierre && zonaMinijuegoEl) {
        const cierreEl = document.createElement("p");
        cierreEl.className = "d5-cierre-msg";
        cierreEl.textContent = cierre;
        zonaMinijuegoEl.classList.remove("hidden");
        zonaMinijuegoEl.appendChild(cierreEl);
    }

    if (info.mensaje) {
        mensajeEl.textContent = info.mensaje;
        mensajeEl.classList.remove("hidden");
    } else {
        mensajeEl.textContent = "";
        mensajeEl.classList.add("hidden");
    }

    if (info.fotoUrl) {
        fotoEl.src = info.fotoUrl;
        fotoEl.classList.remove("hidden");
    } else {
        fotoEl.classList.add("hidden");
    }

    if (info.urlExtra) {
        linkEl.href = info.urlExtra;
        linkEl.textContent = estilo === "musica" ? "Escuchar canción" : "Abrir enlace especial";
        linkEl.classList.remove("hidden");
    } else {
        linkEl.classList.add("hidden");
    }

    if (info.valeTexto) {
        valeTextoEl.textContent = info.valeTexto;
        zonaValeEl.classList.remove("hidden");
        btnCanjearEl.disabled = Boolean(info.valeCanjeado);
        btnCanjearEl.textContent = info.valeCanjeado ? "Vale canjeado ✓" : "Canjear vale";
    } else {
        zonaValeEl.classList.add("hidden");
    }

    if ((dia === 10 || dia === 11) && zonaMinijuegoEl) {
        const btnRejugar = document.createElement("button");
        btnRejugar.type = "button";
        btnRejugar.className = "mj-btn-accion";
        btnRejugar.textContent = dia === 10 ? "🎮 Volver a jugar Block Blast" : "🎹 Volver a jugar Piano Tiles";
        btnRejugar.addEventListener("click", () => {
            forzarMinijuegoDia = dia;
            pintarModal(dia);
        });
        zonaMinijuegoEl.classList.remove("hidden");
        zonaMinijuegoEl.appendChild(btnRejugar);
    }
}

function pintarModal(dia) {
    const info = datosDias[dia] || {
        titulo: `Día ${dia}`,
        mensaje: "Aún estoy preparando esta sorpresa para ti."
    };

    const estilo = obtenerEstilo(dia, info);
    const { icono, etiqueta } = ESTILOS[estilo];

    modalCardEl.className = `modal-card tema-${estilo}`;
    badgeEl.textContent = `${icono} ${etiqueta}`;
    tituloEl.textContent = info.titulo || `Día ${dia}`;

    const yaCompletadoConRejugar =
        (dia === 10 && Boolean(info.valeTexto)) ||
        (dia === 11 && Boolean(info.abierto));
    const requiereMinijuego =
        forzarMinijuegoDia === dia ||
        (DIAS_CON_MINIJUEGO.includes(dia) && !minijuegosCompletados.has(dia) && !yaCompletadoConRejugar);

    if (requiereMinijuego && zonaMinijuegoEl) {
        mensajeEl.classList.add("hidden");
        fotoEl.classList.add("hidden");
        linkEl.classList.add("hidden");
        zonaValeEl.classList.add("hidden");

        // Evita reiniciar el minijuego si llega una actualizacion de Firebase mientras juega
        if (diaMinijuegoMontado === dia) return;
        diaMinijuegoMontado = dia;

        montarMinijuegoSiCorresponde(dia, zonaMinijuegoEl, (resultado = {}) => {
            forzarMinijuegoDia = null;
            minijuegosCompletados.add(dia);
            const res = resultado || {};
            resultadosMinijuegos.set(dia, res);

            const cambios = {};
            const infoActual = { ...(datosDias[dia] || info) };

            if (!infoActual.abierto) {
                cambios.abierto = true;
                infoActual.abierto = true;
            }
            if (res.ganoVale && res.valeTexto) {
                cambios.valeTexto = res.valeTexto;
                infoActual.valeTexto = res.valeTexto;
            }

            if (Object.keys(cambios).length) {
                update(ref(db, `adviento/dias/${dia}`), cambios);
            }

            const estiloActual = obtenerEstilo(dia, infoActual);
            modalCardEl.className = `modal-card tema-${estiloActual}`;
            badgeEl.textContent = `${ESTILOS[estiloActual].icono} ${ESTILOS[estiloActual].etiqueta}`;
            revelarContenidoDia(dia, infoActual, estiloActual, res);
            lanzarConfeti();
        });
        return;
    }

    revelarContenidoDia(dia, info, estilo, resultadosMinijuegos.get(dia));
}

function abrirDia(dia) {
    diaSeleccionado = dia;
    pintarModal(dia);
    modalEl.classList.remove("hidden");
    lanzarConfeti();

    const esDiaMinijuego = DIAS_CON_MINIJUEGO.includes(dia) && !minijuegosCompletados.has(dia);
    const info = datosDias[dia] || {};
    if (!esDiaMinijuego && !info.abierto) {
        update(ref(db, `adviento/dias/${dia}`), { abierto: true });
    }
}

function cerrarModal() {
    forzarMinijuegoDia = null;
    limpiarZonaMinijuego();
    modalEl.classList.add("hidden");
    diaSeleccionado = null;
}

btnCanjearEl.addEventListener("click", () => {
    if (!diaSeleccionado) return;
    update(ref(db, `adviento/dias/${diaSeleccionado}`), {
        valeCanjeado: true,
        fechaCanje: new Date().toISOString()
    });
    lanzarConfeti();
});

cerrarModalBtn.addEventListener("click", cerrarModal);
modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) cerrarModal();
});

/* ===== OPCIÓN 2: BENTO 3D CON PUERTAS ===== */
function renderizarBento() {
    const limiteDia = obtenerDiaPermitido();
    gridEl.innerHTML = "";

    for (let d = 1; d <= 24; d++) {
        const info = datosDias[d] || {};
        const desbloqueado = d <= limiteDia;
        const abierta = Boolean(info.abierto);
        const estilo = obtenerEstilo(d, info);
        const { icono } = ESTILOS[estilo];

        const wrap = document.createElement("div");
        wrap.className = `puerta-wrap bento-d${d} estilo-${estilo} ${!desbloqueado ? "bloqueada" : abierta ? "abierta" : ""}`;
        wrap.innerHTML = `
      <div class="puerta-interior">
        <span>${icono}</span>
        <div>¡Sorpresa!</div>
      </div>
      <div class="puerta-hoja">
        <span class="puerta-icono">${desbloqueado ? icono : "❄"}</span>
        <span class="puerta-num">${d}</span>
        <span class="puerta-tag">${!desbloqueado ? "Dic " + d : abierta ? "Abierto" : "Abrir"}</span>
      </div>
    `;

        wrap.addEventListener("click", () => {
            if (!desbloqueado) {
                mostrarToast(`El día ${d} se desbloquea el ${d} de diciembre ❄`);
                return;
            }
            wrap.classList.add("abriendo");
            setTimeout(() => {
                abrirDia(d);
                setTimeout(() => wrap.classList.remove("abriendo"), 400);
            }, 380);
        });

        gridEl.appendChild(wrap);
    }
}

/* ===== OPCIÓN 1: ÁRBOL 3D EN THREE.JS ===== */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
camera.position.set(0, 2.35, 9.4);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
canvas3DWrap.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.panSpeed = 0.75;
controls.screenSpacePanning = true;
controls.minDistance = 2.6;
controls.maxDistance = 13.5;
controls.maxPolarAngle = Math.PI * 0.62;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.55;
controls.target.set(0, 0.35, 0);

// Iluminación invernal celeste + acento Borahae
scene.add(new THREE.AmbientLight(0xdbeafe, 1.1));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(4, 8, 5);
scene.add(dirLight);

const skyGlow = new THREE.PointLight(0x38bdf8, 5.2, 16);
skyGlow.position.set(-3.2, 2.5, 3.2);
scene.add(skyGlow);

const purpleGlow = new THREE.PointLight(0xa855f7, 4.2, 15);
purpleGlow.position.set(3.2, 1.2, -2.8);
scene.add(purpleGlow);

const coreGlow = new THREE.PointLight(0xbae6fd, 2.5, 8);
coreGlow.position.set(0, 0.4, 0);
scene.add(coreGlow);

// Base nevada + tronco + árbol de cristal tallado en 6 niveles
const grupoArbol = new THREE.Group();
scene.add(grupoArbol);

const baseMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.95, 0.28, 48),
    new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.28,
        metalness: 0.08,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2
    })
);
baseMesh.position.y = -2.35;
grupoArbol.add(baseMesh);

const aroBase = new THREE.Mesh(
    new THREE.TorusGeometry(2.68, 0.032, 12, 64),
    new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.6
    })
);
aroBase.rotation.x = Math.PI / 2;
aroBase.position.y = -2.21;
grupoArbol.add(aroBase);

// Montículos suaves de nieve alrededor del tronco
const monticulos = [
    { x: -0.55, z: 0.45, r: 0.42 },
    { x: 0.52, z: 0.35, r: 0.36 },
    { x: 0.08, z: -0.55, r: 0.46 },
    { x: -0.35, z: -0.38, r: 0.32 }
];
const matNieveSuelo = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.45, metalness: 0.05 });
monticulos.forEach((m) => {
    const bola = new THREE.Mesh(new THREE.SphereGeometry(m.r, 16, 12), matNieveSuelo);
    bola.scale.set(1.25, 0.38, 1.25);
    bola.position.set(m.x, -2.19, m.z);
    grupoArbol.add(bola);
});

const tronco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.4, 0.95, 16),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.1 })
);
tronco.position.y = -1.84;
grupoArbol.add(tronco);

// 6 capas escalonadas con efecto cristal tallado y aristas de hielo
const capas = [
    { r: 2.08, h: 1.32, y: -1.16, color: 0x0b3b60, rot: 0.0 },
    { r: 1.78, h: 1.24, y: -0.42, color: 0x0c4a6e, rot: 0.35 },
    { r: 1.46, h: 1.16, y: 0.26, color: 0x0369a1, rot: 0.7 },
    { r: 1.14, h: 1.06, y: 0.9, color: 0x0284c7, rot: 1.05 },
    { r: 0.82, h: 0.94, y: 1.48, color: 0x38bdf8, rot: 1.4 },
    { r: 0.5, h: 0.82, y: 2.0, color: 0x7dd3fc, rot: 1.75 }
];

const edgeMat = new THREE.LineBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.38
});

capas.forEach((c) => {
    const coneGeo = new THREE.ConeGeometry(c.r, c.h, 9);
    const coneMat = new THREE.MeshPhysicalMaterial({
        color: c.color,
        emissive: 0x082f49,
        emissiveIntensity: 0.25,
        roughness: 0.2,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        flatShading: true,
        transparent: true,
        opacity: 0.92
    });

    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = c.y;
    cone.rotation.y = c.rot;

    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(coneGeo, 18), edgeMat);
    cone.add(edges);

    // Borde sutil de escarcha en la base de cada capa
    const escarcha = new THREE.Mesh(
        new THREE.TorusGeometry(c.r * 0.96, 0.028, 8, 9),
        new THREE.MeshStandardMaterial({
            color: 0xf0f9ff,
            emissive: 0xbae6fd,
            emissiveIntensity: 0.3,
            roughness: 0.35,
            flatShading: true
        })
    );
    escarcha.rotation.x = Math.PI / 2;
    escarcha.rotation.z = Math.PI / 9;
    escarcha.position.y = -c.h / 2 + 0.02;
    cone.add(escarcha);

    grupoArbol.add(cone);
});

// Guirnalda espiral luminosa abrazando el árbol
const puntosGuirnalda = [];
const vueltas = 4.5;
const totalPuntos = 120;
for (let i = 0; i <= totalPuntos; i++) {
    const u = i / totalPuntos;
    const y = -1.68 + u * 3.92;
    const radio = (1 - u) * 1.9 + 0.16;
    const ang = u * Math.PI * 2 * vueltas;
    puntosGuirnalda.push(new THREE.Vector3(Math.cos(ang) * radio, y, Math.sin(ang) * radio));
}

const curvaGuirnalda = new THREE.CatmullRomCurve3(puntosGuirnalda);
const guirnaldaMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curvaGuirnalda, 120, 0.02, 6, false),
    new THREE.MeshStandardMaterial({
        color: 0xe9d5ff,
        emissive: 0xc084fc,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.5
    })
);
grupoArbol.add(guirnaldaMesh);

// Micro-luces de hadas (3 grupos para parpadeo ligero y fluido en celular)
const gruposLucesHada = [
    { color: 0xfef08a, puntos: [], fase: 0 },
    { color: 0x7dd3fc, puntos: [], fase: 2.1 },
    { color: 0xd8b4fe, puntos: [], fase: 4.2 }
];

for (let i = 0; i < 84; i++) {
    const u = i / 83;
    const p = curvaGuirnalda.getPointAt(u);
    const offset = 1.03;
    gruposLucesHada[i % 3].puntos.push(new THREE.Vector3(p.x * offset, p.y + 0.03, p.z * offset));
}

const lucesHadaAnimadas = gruposLucesHada.map((g) => {
    const geo = new THREE.BufferGeometry().setFromPoints(g.puntos);
    const mat = new THREE.PointsMaterial({
        color: g.color,
        size: 0.11,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    grupoArbol.add(pts);
    return { mat, fase: g.fase };
});

// Nieve 3D dentro de la escena
const snowCount = 300;
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 11;
    snowPos[i * 3 + 1] = Math.random() * 8 - 2.5;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 11;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.06, transparent: true, opacity: 0.85 })
);
scene.add(snowPoints);

// Textura de número para cada esfera/regalo con indicador de abierto
function crearSpriteNumero(num, desbloqueado, abierta) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");

    ctx.beginPath();
    ctx.arc(64, 64, 46, 0, Math.PI * 2);

    if (!desbloqueado) {
        ctx.fillStyle = "rgba(15, 41, 71, 0.75)";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(186, 230, 253, 0.32)";
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
    } else if (abierta) {
        ctx.fillStyle = "rgba(15, 36, 64, 0.9)";
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#fcd34d";
        ctx.stroke();
        ctx.fillStyle = "#fef3c7";
    } else {
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "rgba(240, 249, 255, 0.98)";
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#c084fc";
        ctx.stroke();
        ctx.fillStyle = "#062540";
    }

    ctx.font = "bold 48px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(num), 64, 67);

    // Mini insignia con palomita cuando el dia ya fue abierto
    if (desbloqueado && abierta) {
        ctx.beginPath();
        ctx.arc(98, 30, 20, 0, Math.PI * 2);
        ctx.fillStyle = "#10b981";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ecfdf5";
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px -apple-system, sans-serif";
        ctx.fillText("✓", 98, 32);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    spr.scale.set(0.4, 0.4, 1);
    return spr;
}

function dibujarPill(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

const nodos3D = [];
const interactivos3D = [];
const grupoNodos = new THREE.Group();
scene.add(grupoNodos);

/* ===== REGALOS / DETALLITOS DE ABAJO (WILSON, ROCKY Y JOKER) ===== */
const MASCOTAS_3D = [
    {
        id: "wilson",
        nombre: "Wilson",
        badgeTexto: "🎁 Wilson",
        subtituloModal: "🐾 Wilson",
        foto: "./wilson.jpeg",
        mensaje: "Siempre estará a tu lado",
        pos: { x: 2.35, y: -1.85, z: -0.35 },
        color: 0xe0f2fe
    },
    {
        id: "rocky",
        nombre: "Rocky",
        badgeTexto: "🎁 Rocky",
        subtituloModal: "🐾 Tilino",
        foto: "./rocky.jpg",
        mensaje: "Tu bizco favorito siempre te mirara",
        pos: { x: 2.05, y: -1.85, z: -1.25 },
        color: 0x7dd3fc
    },
    {
        id: "joker",
        nombre: "Joker",
        badgeTexto: "🎁 Joker",
        subtituloModal: "🐾 Tilino",
        foto: "./joker.jpg",
        mensaje: "Haciendo mimi como siempre",
        pos: { x: 1.35, y: -1.85, z: -1.95 },
        color: 0x38bdf8
    }
];

function crearCajaRegalo(colorBase) {
    const caja = new THREE.Group();

    const cuerpo = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.32, 0.34),
        new THREE.MeshStandardMaterial({
            color: colorBase,
            emissive: 0x38bdf8,
            emissiveIntensity: 0.45,
            roughness: 0.25,
            metalness: 0.3
        })
    );
    caja.add(cuerpo);

    const listonMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x7dd3fc,
        emissiveIntensity: 0.35,
        roughness: 0.2
    });

    const listonV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.33, 0.35), listonMat);
    const listonH = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.33, 0.06), listonMat);
    caja.add(listonV, listonH);

    return caja;
}

const grupoMascotas = new THREE.Group();
scene.add(grupoMascotas);
const mascotasAnimadas = [];

function abrirDetallitoMascota(mascota) {
    diaSeleccionado = null;
    limpiarZonaMinijuego();
    modalCardEl.className = "modal-card tema-foto modo-wilson-full";
    badgeEl.textContent = mascota.subtituloModal;
    tituloEl.textContent = mascota.nombre;
    mensajeEl.textContent = mascota.mensaje;
    mensajeEl.classList.remove("hidden");

    fotoEl.src = mascota.foto;
    fotoEl.classList.remove("hidden");

    linkEl.classList.add("hidden");
    zonaValeEl.classList.add("hidden");

    modalEl.classList.remove("hidden");
    lanzarConfeti();
}

MASCOTAS_3D.forEach((m, idx) => {
    const regalo = crearCajaRegalo(m.color);
    regalo.position.set(m.pos.x, m.pos.y, m.pos.z);

    const hitArea = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.4, 0.42),
        new THREE.MeshBasicMaterial({ visible: false })
    );
    hitArea.userData = { mascotaData: m };
    regalo.add(hitArea);

    const badge = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: (() => {
                const c = document.createElement("canvas");
                c.width = 240;
                c.height = 68;
                const ctx = c.getContext("2d");
                dibujarPill(ctx, 8, 8, 224, 52, 26);
                ctx.fillStyle = "rgba(15, 41, 71, 0.94)";
                ctx.fill();
                ctx.lineWidth = 3;
                ctx.strokeStyle = "#7dd3fc";
                ctx.stroke();
                ctx.fillStyle = "#f0f9ff";
                ctx.font = "700 24px -apple-system, sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(m.badgeTexto, 120, 35);
                const t = new THREE.CanvasTexture(c);
                t.colorSpace = THREE.SRGBColorSpace;
                return t;
            })(),
            transparent: true,
            depthWrite: false
        })
    );
    badge.scale.set(0.88, 0.25, 1);
    badge.position.set(m.pos.x, m.pos.y + 0.44, m.pos.z);
    badge.userData = { mascotaData: m };

    grupoMascotas.add(regalo, badge);
    mascotasAnimadas.push({ regalo, hitArea, badge, baseY: m.pos.y, fase: idx * 1.1 });
});

/* ===== JOYAS DE CRISTAL / CÁPSULAS GALÁCTICAS BTS + ARMY BOMBS + ESTRELLA 3D ===== */
function crearEstrella3D(desbloqueado, abierta) {
    const shape = new THREE.Shape();
    const puntas = 5;
    const radioExt = 0.38;
    const radioInt = 0.17;

    for (let i = 0; i < puntas * 2; i++) {
        const r = i % 2 === 0 ? radioExt : radioInt;
        const ang = (i * Math.PI) / puntas - Math.PI / 2;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3
    });
    geo.center();

    const mat = new THREE.MeshPhysicalMaterial({
        color: !desbloqueado ? 0x64748b : abierta ? 0xfde68a : 0xfef08a,
        emissive: !desbloqueado ? 0x0c2440 : abierta ? 0xd97706 : 0xc084fc,
        emissiveIntensity: !desbloqueado ? 0.15 : abierta ? 0.38 : 1.05,
        roughness: 0.15,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        transparent: !desbloqueado,
        opacity: desbloqueado ? 1 : 0.62
    });

    return new THREE.Mesh(geo, mat);
}

function crearCapsulaGalactica(desbloqueado, abierta, esVioleta) {
    const grupo = new THREE.Group();

    const colorCristal = !desbloqueado
        ? 0x64748b
        : abierta
            ? 0xfef3c7
            : esVioleta
                ? 0xd8b4fe
                : 0xbae6fd;

    const colorNucleo = !desbloqueado
        ? 0x1e293b
        : abierta
            ? 0xf59e0b
            : esVioleta
                ? 0xa855f7
                : 0x38bdf8;

    const colorAro = !desbloqueado
        ? 0x475569
        : abierta
            ? 0xfcd34d
            : esVioleta
                ? 0x7dd3fc
                : 0xe9d5ff;

    const capsula = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 24, 24),
        new THREE.MeshPhysicalMaterial({
            color: colorCristal,
            roughness: abierta ? 0.22 : 0.1,
            metalness: 0.12,
            transmission: desbloqueado ? (abierta ? 0.35 : 0.58) : 0,
            thickness: 0.4,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
            transparent: true,
            opacity: !desbloqueado ? 0.52 : abierta ? 0.76 : 0.92
        })
    );

    const nucleo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.105, 0),
        new THREE.MeshStandardMaterial({
            color: abierta ? 0xfef3c7 : 0xffffff,
            emissive: colorNucleo,
            emissiveIntensity: !desbloqueado ? 0.1 : abierta ? 0.35 : 1.5,
            roughness: 0.2
        })
    );

    const aro = new THREE.Mesh(
        new THREE.TorusGeometry(0.29, 0.018, 10, 32),
        new THREE.MeshStandardMaterial({
            color: colorAro,
            emissive: desbloqueado ? (abierta ? 0xd97706 : esVioleta ? 0x38bdf8 : 0xc084fc) : 0x000000,
            emissiveIntensity: !desbloqueado ? 0 : abierta ? 0.25 : 0.85,
            roughness: 0.2,
            metalness: 0.75
        })
    );
    aro.rotation.x = Math.PI * 0.36;
    aro.rotation.y = esVioleta ? 0.4 : -0.4;

    const casquillo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.07, 12),
        new THREE.MeshStandardMaterial({
            color: abierta ? 0xfde68a : 0xe2e8f0,
            metalness: 0.85,
            roughness: 0.2
        })
    );
    casquillo.position.y = 0.24;

    grupo.add(capsula, nucleo, aro, casquillo);
    return { grupo, hitbox: capsula };
}

function crearMiniArmyBomb(desbloqueado, abierta) {
    const grupoBomba = new THREE.Group();

    const domo = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 24, 24),
        new THREE.MeshPhysicalMaterial({
            color: !desbloqueado ? 0x64748b : abierta ? 0xfef3c7 : 0xf3e8ff,
            emissive: !desbloqueado ? 0x0f172a : abierta ? 0xb45309 : 0xa855f7,
            emissiveIntensity: !desbloqueado ? 0.15 : abierta ? 0.32 : 1.15,
            roughness: 0.16,
            metalness: 0.15,
            clearcoat: 1.0,
            transparent: true,
            opacity: !desbloqueado ? 0.58 : abierta ? 0.8 : 0.94
        })
    );

    const aro = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.028, 12, 32),
        new THREE.MeshStandardMaterial({
            color: !desbloqueado ? 0x475569 : abierta ? 0xfcd34d : 0x38bdf8,
            emissive: !desbloqueado ? 0x000000 : abierta ? 0xd97706 : 0x38bdf8,
            emissiveIntensity: !desbloqueado ? 0 : abierta ? 0.3 : 0.85,
            roughness: 0.22,
            metalness: 0.75
        })
    );
    aro.rotation.x = Math.PI / 2;

    const nucleo = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: !desbloqueado ? 0x334155 : abierta ? 0xfde68a : 0xf3e8ff,
            emissiveIntensity: !desbloqueado ? 0.1 : abierta ? 0.45 : 1.4
        })
    );

    const mango = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.038, 0.18, 14),
        new THREE.MeshStandardMaterial({
            color: abierta ? 0xfde68a : 0xcbd5e1,
            metalness: 0.85,
            roughness: 0.25
        })
    );
    mango.position.y = -0.27;

    grupoBomba.add(domo, aro, nucleo, mango);
    return { grupoBomba, hitbox: domo };
}

function construirAdornos3D() {
    while (grupoNodos.children.length) grupoNodos.remove(grupoNodos.children[0]);
    nodos3D.length = 0;
    interactivos3D.length = 0;
    mascotasAnimadas.forEach((m) => interactivos3D.push(m.hitArea, m.badge));

    const limiteDia = obtenerDiaPermitido();

    for (let d = 1; d <= 24; d++) {
        const info = datosDias[d] || {};
        const desbloqueado = d <= limiteDia;
        const abierta = Boolean(info.abierto);
        const esArmyBomb = d === 7 || d === 14 || d === 21;

        let mesh;
        let targetHit;

        if (d === 24) {
            mesh = crearEstrella3D(desbloqueado, abierta);
            targetHit = mesh;
        } else if (esArmyBomb) {
            const { grupoBomba, hitbox } = crearMiniArmyBomb(desbloqueado, abierta);
            mesh = grupoBomba;
            targetHit = hitbox;
        } else {
            const esVioleta = d % 2 === 0;
            const { grupo, hitbox } = crearCapsulaGalactica(desbloqueado, abierta, esVioleta);
            mesh = grupo;
            targetHit = hitbox;
        }

        if (d === 24) {
            mesh.position.set(0, 2.72, 0);
        } else {
            const t = (d - 1) / 22;
            const y = -1.45 + t * 3.55;
            const radio = (1 - t) * 1.85 + 0.45;
            const ang = d * 1.18;
            mesh.position.set(Math.cos(ang) * radio, y, Math.sin(ang) * radio);
        }

        mesh.userData = { dia: d, desbloqueado, baseY: mesh.position.y, fase: d * 0.6 };
        targetHit.userData = { dia: d, desbloqueado };

        const label = crearSpriteNumero(d, desbloqueado, abierta);
        label.position.set(mesh.position.x * 1.14, mesh.position.y + 0.28, mesh.position.z * 1.14);
        if (d === 24) label.position.set(0, 3.24, 0);
        label.userData = { dia: d, desbloqueado };

        grupoNodos.add(mesh);
        grupoNodos.add(label);
        nodos3D.push({ mesh, label, desbloqueado, abierta });
        interactivos3D.push(targetHit, label);
    }
}

function ajustarTamano3D() {
    const w = canvas3DWrap.clientWidth || window.innerWidth;
    const h = canvas3DWrap.clientHeight || 500;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
}
window.addEventListener("resize", ajustarTamano3D);
ajustarTamano3D();

/* ===== NOMBRES EN EL ÁRBOL 3D ===== */
const NOMBRES_ARBOL = [
    { texto: "Celeste", tipo: "pareja", y: 3.68, r: 0.92, ang: 2.35, mensaje: "Celeste — mi estrellita hermosa 💙" },
    { texto: "Emilio", tipo: "pareja", y: 3.68, r: 0.92, ang: 0.78, mensaje: "Emilio — te amo muto mi tilina linda 💙" },
    { texto: "💜 RM", tipo: "bts", mensaje: "RM — BTS 💜" },
    { texto: "💜 Jin", tipo: "bts", mensaje: "Jin — BTS 💜" },
    { texto: "💜 SUGA", tipo: "bts", mensaje: "SUGA — BTS 💜" },
    { texto: "💜 j-hope", tipo: "bts", mensaje: "j-hope — BTS 💜" },
    { texto: "💜 Jimin", tipo: "bts", mensaje: "Jimin — BTS 💜" },
    { texto: "💜 V", tipo: "bts", mensaje: "V — BTS 💜" },
    { texto: "💜 Jungkook", tipo: "bts", mensaje: "Jungkook — BTS 💜" }
];

function crearSpriteNombre(texto, tipo) {
    const c = document.createElement("canvas");
    c.width = 360;
    c.height = 104;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 360, 104);
    if (tipo === "pareja") {
        grad.addColorStop(0, "rgba(224, 242, 254, 0.96)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.95)");
    } else if (tipo === "bts") {
        grad.addColorStop(0, "rgba(192, 132, 252, 0.92)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.92)");
    } else {
        grad.addColorStop(0, "rgba(18, 52, 92, 0.92)");
        grad.addColorStop(1, "rgba(2, 132, 199, 0.92)");
    }

    dibujarPill(ctx, 14, 16, 332, 72, 36);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = tipo === "bts" ? "rgba(243, 232, 255, 0.9)" : "rgba(255, 255, 255, 0.85)";
    ctx.stroke();

    ctx.fillStyle = tipo === "pareja" ? "#062540" : "#ffffff";
    ctx.font = "700 34px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texto, 180, 54);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false
    }));
    spr.scale.set(1.12, 0.32, 1);
    return spr;
}

const grupoNombres = new THREE.Group();
scene.add(grupoNombres);
const nombresAnimados = [];
const nombresInteractivos = [];

let idxBts = 0;
NOMBRES_ARBOL.forEach((item, i) => {
    let y = item.y;
    let r = item.r;
    let ang = item.ang;

    if (item.tipo === "bts") {
        const t = idxBts / 6;
        y = -1.35 + t * 2.15;
        r = (1 - t) * 0.72 + 1.43;
        ang = idxBts * 2.399 + 0.5;
        idxBts++;
    }

    const x = Math.cos(ang) * r;
    const z = Math.sin(ang) * r;

    const sprite = crearSpriteNombre(item.texto, item.tipo);
    sprite.position.set(x, y, z);
    sprite.userData = { mensajeNombre: item.mensaje };

    const colorLuz = item.tipo === "bts" ? 0xc084fc : item.tipo === "pareja" ? 0xe0f2fe : 0x38bdf8;
    const punto = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 12, 12),
        new THREE.MeshStandardMaterial({
            color: colorLuz,
            emissive: colorLuz,
            emissiveIntensity: 1.1,
            roughness: 0.2
        })
    );
    punto.position.set(x * 0.84, y - 0.16, z * 0.84);

    grupoNombres.add(sprite, punto);
    nombresAnimados.push({ sprite, baseY: y, fase: i * 0.75 });
    nombresInteractivos.push(sprite);
});

// Detección de toque/clic limpio sin chocar con el arrastre de cámara
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener("pointerdown", (e) => {
    downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointerup", (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 8) return;

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactivos3D, false);
    if (!hits.length) {
        const hitNombre = raycaster.intersectObjects(nombresInteractivos, false);
        if (hitNombre.length) mostrarToast(hitNombre[0].object.userData.mensajeNombre);
        return;
    }

    const dataHit = hits[0].object.userData;
    if (dataHit.mascotaData) {
        abrirDetallitoMascota(dataHit.mascotaData);
        return;
    }

    const { dia, desbloqueado } = dataHit;
    if (!desbloqueado) {
        mostrarToast(`El día ${dia} se desbloquea el ${dia} de diciembre ❄`);
        return;
    }
    abrirDia(dia);
});

const reloj = new THREE.Clock();
function animar3D() {
    requestAnimationFrame(animar3D);
    if (!vista3D.classList.contains("active")) return;

    const t = reloj.getElapsedTime();

    for (const lh of lucesHadaAnimadas) {
        lh.mat.opacity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.8 + lh.fase));
    }

    for (const m of mascotasAnimadas) {
        m.regalo.rotation.y += 0.015;
        m.regalo.position.y = m.baseY + Math.sin(t * 2.2 + m.fase) * 0.045;
        m.badge.position.y = m.regalo.position.y + 0.44;
    }

    for (const n of nodos3D) {
        if (n.desbloqueado) {
            n.mesh.rotation.y += n.abierta ? 0.006 : 0.018;
            if (!n.abierta) {
                const s = 1 + Math.sin(t * 3.2 + n.mesh.userData.fase) * 0.11;
                n.mesh.scale.setScalar(s);
            } else {
                n.mesh.scale.setScalar(1);
            }
        }
    }

    for (const nb of nombresAnimados) {
        nb.sprite.position.y = nb.baseY + Math.sin(t * 1.8 + nb.fase) * 0.045;
    }

    const pos = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
        pos[i * 3 + 1] -= 0.012;
        if (pos[i * 3 + 1] < -2.5) pos[i * 3 + 1] = 5.5;
    }
    snowGeo.attributes.position.needsUpdate = true;

    controls.update();
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -1.5, 1.5);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, -1.8, 2.2);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -1.5, 1.5);
    renderer.render(scene, camera);
}
animar3D();

/* ===== CAMBIO DE VISTA (1 <-> 2) ===== */
btnVista3D.addEventListener("click", () => {
    btnVista3D.classList.add("active");
    btnVistaBento.classList.remove("active");
    vista3D.classList.add("active");
    vistaBento.classList.remove("active");
    ajustarTamano3D();
});

btnVistaBento.addEventListener("click", () => {
    btnVistaBento.classList.add("active");
    btnVista3D.classList.remove("active");
    vistaBento.classList.add("active");
    vista3D.classList.remove("active");
});

/* ===== SINCRONIZACIÓN EN TIEMPO REAL ===== */
function actualizarProgreso() {
    let abiertos = 0;
    for (let d = 1; d <= 24; d++) {
        if (datosDias[d]?.abierto) abiertos++;
    }
    progresoTxt.textContent = `${abiertos} de 24 sorpresas descubiertas`;
}

onValue(ref(db, "adviento/dias"), (snapshot) => {
    datosDias = snapshot.val() || {};
    actualizarProgreso();
    renderizarBento();
    construirAdornos3D();
    if (diaSeleccionado !== null) {
        pintarModal(diaSeleccionado);
    }
});

const bgmWidgetEl = document.getElementById("bgm-widget");
const bgmPlayerEl = document.getElementById("bgm-player");
const bgmToggleEl = document.getElementById("bgm-toggle");
const bgmStatusEl = document.getElementById("bgm-status");

function actualizarEstadoBgm() {
    if (!bgmPlayerEl || !bgmToggleEl || !bgmWidgetEl) return;
    const sonando = !bgmPlayerEl.paused && !bgmPlayerEl.ended;
    bgmWidgetEl.classList.toggle("is-playing", sonando);
    bgmToggleEl.setAttribute("aria-pressed", String(sonando));
    if (bgmStatusEl) {
        bgmStatusEl.textContent = sonando ? "Sonando" : "V";
    }
}

if (bgmPlayerEl && bgmToggleEl) {
    bgmPlayerEl.volume = 0.45;

    bgmToggleEl.addEventListener("click", async () => {
        if (bgmPlayerEl.paused) {
            try {
                await bgmPlayerEl.play();
                actualizarEstadoBgm();
            } catch (err) {
                console.error("Error al reproducir Snow Flower:", err);
                mostrarToast("No se pudo cargar el archivo de audio");
            }
        } else {
            bgmPlayerEl.pause();
            actualizarEstadoBgm();
        }
    });

    bgmPlayerEl.addEventListener("play", actualizarEstadoBgm);
    bgmPlayerEl.addEventListener("pause", actualizarEstadoBgm);
    actualizarEstadoBgm();
}