const genres = [
    {
        id: "blues",
        name: "Blues",
        era: "1900s",
        color: "#3498db",
        x: 15,
        y: 70,
        connections: ["rock"]
    },

    {
        id: "jazz",
        name: "Jazz",
        era: "1910s",
        color: "#9b59b6",
        x: 30,
        y: 60,
        connections: ["blues"]
    },

    {
        id: "rock",
        name: "Rock",
        era: "1950s",
        color: "#e74c3c",
        x: 40,
        y: 40,
        connections: ["blues", "metal"]
    },

    {
        id: "metal",
        name: "Metal",
        era: "1970s",
        color: "#f39c12",
        x: 75,
        y: 30,
        connections: ["rock"]
    },

    {
        id: "indie",
        name: "Indie",
        era: "1980s",
        color: "#2ecc71",
        x: 60,
        y: 50,
        connections: ["rock"]
    }
];

function openPanel(genre) {
    alert(genre.name);
}

const mapEl = document.getElementById("genre-map");
const svgEl = document.getElementById("connections-svg");

const mapH = 520;
const PAD = 50;
const AXIS_Y = mapH - 50;

function toMapPx(pctX, pctY) {

    const rect = mapEl.getBoundingClientRect();

    return {
        x: PAD + (pctX / 100) * (rect.width - PAD * 2),
        y: 20 + (pctY / 100) * (AXIS_Y - 60)
    };
}

const dotPositions = {};

genres.forEach(g => {

    const dot = document.createElement("div");

    dot.className = "genre-dot";
    dot.dataset.id = g.id;

    const px = toMapPx(g.x, g.y);

    dot.style.left = px.x + "px";
    dot.style.top = px.y + "px";
    dot.style.transform = "translate(-50%, -50%)";

    dotPositions[g.id] = {
        x: px.x,
        y: px.y
    };

    dot.innerHTML = `
        <div class="dot-label">${g.name}</div>

        <div
            class="dot-circle"
            style="
                width:18px;
                height:18px;
                background:${g.color};
            ">
        </div>

        <div class="dot-year">${g.era}</div>
    `;

    dot.addEventListener("click", () => {
    window.location.href = `${g.id}.html`;
});

    mapEl.appendChild(dot);
});

/* Draw connection lines */

genres.forEach(g => {

    g.connections.forEach(cid => {

        const a = dotPositions[g.id];
        const b = dotPositions[cid];

        if (!a || !b) return;

        const cx = (a.x + b.x) / 2;
        const cy = Math.min(a.y, b.y) - 30;

        const path = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path"
        );

        path.setAttribute(
            "d",
            `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`
        );

        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "hsla(19, 78%, 51%, 0.84)");
        path.setAttribute("stroke-width", "2");
        path.setAttribute("stroke-dasharray", "4 4");

        svgEl.appendChild(path);
    });
     

        

});
