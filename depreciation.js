
/* ================= UTIL ================= */

function clean(n, dp = 2) {
    if (!isFinite(n)) return 0;
    return Math.round(n * Math.pow(10, dp)) / Math.pow(10, dp);
}

function format(n) {
    return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function step(text, delay) {
    setTimeout(() => {
        let div = document.createElement("div");
        div.className = "step";
        div.innerHTML = text;
        document.getElementById("stepsContainer").appendChild(div);
        if (window.MathJax) MathJax.typeset();
    }, delay);
}

/* ================= INIT ================= */

function initDepreciationModule() {
    document.getElementById("calcTitle").innerText = "Depreciation Calculator";

    document.getElementById("inputs").innerHTML = `
        <select id="depMethod" onchange="toggleDepFields()">
            <option value="slm">Straight Line Method</option>
            <option value="sfm">Sinking Fund Method</option>
            <option value="dbm">Declining Balance Method</option>
            <option value="ddb">Double Declining Balance</option>
        </select>

        <input type="text" id="Co" placeholder="First Cost (Co)">
        <input type="text" id="Cl" placeholder="Salvage Value (Cl or %)">
        <input type="number" id="n_dep" placeholder="Economic Life (n)">
        <input type="number" id="depInt" placeholder="Interest Rate (i)" class="hidden">
        <input type="text" id="d_dep" placeholder="Annual Depreciation (d)">
        <button onclick="solveDepreciation()">Solve</button>
    `;
}

function toggleDepFields() {
    const method = document.getElementById("depMethod").value;
    document.getElementById("depInt").className = (method === "sfm") ? "" : "hidden";
}

/* ================= HELPER ================= */

function parsePercent(raw) {
    return parseFloat(raw.replace("%", "")) / 100;
}

/* ================= SOLVER ================= */

function solveDepreciation() {
    document.getElementById("stepsContainer").innerHTML = "";

    const method = document.getElementById("depMethod").value;

    let CoRaw = document.getElementById("Co").value.trim();
    let ClRaw = document.getElementById("Cl").value.trim();
    let nRaw = document.getElementById("n_dep").value.trim();
    let dRaw = document.getElementById("d_dep").value.trim();
    let iRaw = document.getElementById("depInt").value.trim();

    let missingCount = [CoRaw, ClRaw, nRaw, dRaw].filter(v => v === "").length;
    if (missingCount !== 1) return step("❌ Error: Leave exactly 1 field blank.", 0);

    let missing =
        !CoRaw ? "Co" :
        !ClRaw ? "Cl" :
        !nRaw ? "n" :
        "d";

    let Co = parseFloat(CoRaw);
    let n = parseFloat(nRaw);
    let d = parseFloat(dRaw);

    /* ================= FIXED INTEREST PARSING ================= */
    let i = iRaw
        ? (iRaw.includes("%")
            ? parseFloat(iRaw.replace("%", "")) / 100
            : (parseFloat(iRaw) > 1 ? parseFloat(iRaw) / 100 : parseFloat(iRaw)))
        : 0;

    /* ================= SALVAGE ================= */

    let ClIsPercent = ClRaw.includes("%");
    let pct = ClIsPercent ? parsePercent(ClRaw) : null;

    let Cl = null;

    if (missing !== "Cl") {
        if (ClIsPercent) {
            Cl = (missing === "Co") ? null : Co * pct;
        } else {
            Cl = parseFloat(ClRaw);
        }
    }

    let result = NaN;
    let formula = "";
    let sub = "";

    /* ================= SLM (UNCHANGED EXACTLY) ================= */

    if (method === "slm") {

        if (missing === "Co" && ClIsPercent) {

            let factor = 1 - pct;

            formula = "C_o = \\frac{d \\cdot n}{1 - Cl\\%}";
            sub = `C_o = \\frac{${d} \\times ${n}}{${factor}}`;

            result = (d * n) / factor;

        } else if (missing === "d") {

            formula = "d = \\frac{C_o - C_L}{n}";
            sub = `d = \\frac{${Co} - ${Cl}}{${n}}`;
            result = (Co - Cl) / n;

        } else if (missing === "Co") {

            formula = "C_o = dn + C_L";
            sub = `C_o = ${d} × ${n} + ${Cl}`;
            result = (d * n) + Cl;

        } else if (missing === "Cl") {

            formula = "C_L = C_o - dn";
            sub = `C_L = ${Co} - (${d} × ${n})`;
            result = Co - (d * n);

        } else if (missing === "n") {

            formula = "n = \\frac{C_o - C_L}{d}";
            sub = `n = \\frac{${Co} - ${Cl}}{${d}}`;
            result = (Co - Cl) / d;
        }
    }

    /* ================= SFM (FIXED) ================= */

    else if (method === "sfm") {

        let sfFactor = i / (Math.pow(1 + i, n) - 1);

        formula = "d = (C_o - C_L) \\cdot \\frac{i}{(1+i)^n - 1}";
        sub = `d = (${Co} - ${Cl}) × ${sfFactor}`;

        result = (Co - Cl) * sfFactor;
    }

    /* ================= DBM ================= */

    else if (method === "dbm") {

        formula = "k = 1 - \\sqrt[n]{\\frac{C_L}{C_o}}";
        sub = `k = 1 - \\sqrt[${n}]{\\frac{${Cl}}{${Co}}}`;

        result = 1 - Math.pow(Cl / Co, 1 / n);
    }

    /* ================= DDB ================= */

    else if (method === "ddb") {

        formula = "d = BV \\times \\frac{2}{n}";
        sub = `d = BV × ${2 / n}`;

        result = 2 / n;
    }

    if (isNaN(result)) return step("❌ Error: Invalid inputs or calculation.", 0);

    /* ================= OUTPUT ================= */

    step(`<b>Step 1: Given</b><br>
        Co: ${CoRaw || "—"} | Cl: ${ClRaw || "—"} | n: ${nRaw || "—"} | d: ${dRaw || "—"}`, 0);

    step(`<b>Step 2: Formula</b><br>$$${formula}$$`, 500);

    step(`<b>Step 3: Substitution</b><br>$$${sub}$$`, 1000);

    step(`<b>Step 4: Result</b><br><b>${format(result)}</b>`, 1500);

    setTimeout(() => {
        generateDepreciationTable(Co, result, n, method, i);
    }, 2000);
}

/* ================= TABLE ================= */

function generateDepreciationTable(Co, val, n, method, i) {

    if (!Co || !n || !isFinite(val)) return;

    let bv = Co;

    let table = `<div class="step"><b>Depreciation Schedule</b>
    <table class="dep-table">
    <tr><th>Year</th><th>Depreciation</th><th>Book Value</th></tr>`;

    for (let y = 0; y <= Math.round(n); y++) {

        let dep = 0;

        if (y === 0) {
            table += `<tr><td>0</td><td>-</td><td>${format(bv)}</td></tr>`;
            continue;
        }

        if (method === "slm") dep = val;
        else if (method === "sfm") dep = val;
        else if (method === "dbm") dep = bv * val;
        else if (method === "ddb") dep = bv * (2 / n);

        bv -= dep;

        table += `<tr><td>${y}</td><td>${format(dep)}</td><td>${format(bv)}</td></tr>`;
    }

    table += `</table></div>`;
    document.getElementById("stepsContainer").innerHTML += table;
}