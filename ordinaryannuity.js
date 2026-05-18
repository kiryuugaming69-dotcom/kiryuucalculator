console.log("✔ Ordinary Annuity Module Loaded");

let annuitySteps = [];

function annuityStep(text) {
    annuitySteps.push(text);
}

function runAnnuitySteps() {

    const container = document.getElementById("stepsContainer");
    container.innerHTML = "";

    let i = 0;

    function next() {

        if (i >= annuitySteps.length) {
            annuitySteps = [];
            return;
        }

        const div = document.createElement("div");
        div.className = "step";
        div.innerHTML = annuitySteps[i];

        container.appendChild(div);

        if (window.MathJax) {
            MathJax.typesetPromise([div]);
        }

        i++;
        setTimeout(next, 650);
    }

    next();
}

function M(expr) {
    return `\\[ ${expr} \\]`;
}

/* FIXED: clean display for missing values */
function show(v) {
    return (v === null || v === undefined || isNaN(v)) ? "?" : v;
}

function safeParse(x) {
    if (x === "" || x == null) return null;
    let v = parseFloat(String(x).replace("%", ""));
    return isNaN(v) ? null : v;
}

function toRate(x) {
    if (x == null) return null;
    return x > 1 ? x / 100 : x;
}

function format(n) {
    return Number(n).toLocaleString(undefined, {
        maximumFractionDigits: 8
    });
}

function isValid(n) {
    return isFinite(n) && !isNaN(n);
}

function initAnnuityModule() {

    document.getElementById("calcTitle").innerText =
        "Ordinary Annuity Learning System";

    document.getElementById("inputs").innerHTML = `

    <select id="annuityType" onchange="toggleAnnuityInputs()">
        <option value="fv">Future Value (FV)</option>
        <option value="pv">Present Value (PV)</option>
    </select>

    <input id="A_ann" placeholder="Payment (A)">
    <input id="F_ann" placeholder="Future Value (F)">
    <input id="P_ann" placeholder="Present Value (P)">
    <input id="i_ann" placeholder="Interest Rate (i %)">
    <input id="n_ann" placeholder="Periods (n)">

    <button id="solveBtn">Solve</button>
    `;

    setTimeout(toggleAnnuityInputs, 0);

    setTimeout(() => {
        document.getElementById("solveBtn").onclick = solveAnnuity;
    }, 50);
}


function toggleAnnuityInputs() {

    let type = document.getElementById("annuityType").value;

    let F = document.getElementById("F_ann");
    let P = document.getElementById("P_ann");

    if (!F || !P) return;

    if (type === "fv") {
        F.style.display = "block";
        P.style.display = "none";
        P.value = "";
    } else {
        P.style.display = "block";
        F.style.display = "none";
        F.value = "";
    }
}


function solveAnnuity() {

    annuitySteps = [];

    let type = document.getElementById("annuityType").value;

    let A = safeParse(document.getElementById("A_ann").value);
    let F = safeParse(document.getElementById("F_ann").value);
    let P = safeParse(document.getElementById("P_ann").value);
    let i = toRate(safeParse(document.getElementById("i_ann").value));
    let n = safeParse(document.getElementById("n_ann").value);

    let inputs = (type === "fv") ? [
        { name: "A", val: A },
        { name: "F", val: F },
        { name: "i", val: i },
        { name: "n", val: n }
    ] : [
        { name: "A", val: A },
        { name: "P", val: P },
        { name: "i", val: i },
        { name: "n", val: n }
    ];

    if (inputs.filter(v => v.val === null).length !== 1) {
        annuityStep("Leave exactly one field blank.");
        return runAnnuitySteps();
    }

    let missing = inputs.find(v => v.val === null).name;
    let result = 0;

    /*-----------------------------Future Value-------------------------------------------*/

    if (type === "fv") {

        annuityStep("Given");
        annuityStep(M(`A = ${show(A)},\\; i = ${show(i)},\\; n = ${show(n)},\\; F = ${show(F)}`));

        annuityStep("Formula");
        annuityStep(M(`F = A\\frac{(1+i)^n - 1}{i}`));

        if (missing === "F") {

            let pow = Math.pow(1 + i, n);
            let num = pow - 1;

            annuityStep("Substitute");
            annuityStep(M(`F = ${A} \\times \\frac{${num}}{${i}}`));

            result = (A * num) / i;
        }

        else if (missing === "A") {

            let pow = Math.pow(1 + i, n);
            let denom = pow - 1;

            annuityStep("Substitute");
            annuityStep(M(`A = \\frac{${F} \\cdot ${i}}{${denom}}`));

            result = (F * i) / denom;
        }

        else if (missing === "n") {

            let inside = (F * i / A) + 1;

            annuityStep("Substitute");
            annuityStep(M(`n = \\frac{\\ln(${inside})}{\\ln(1+${i})}`));

            result = Math.log(inside) / Math.log(1 + i);
        }
    }

    /*-----------------------------Present Value-----------------------------------------*/

    else {

        annuityStep("Given");
        annuityStep(M(`A = ${show(A)},\\; i = ${show(i)},\\; n = ${show(n)},\\; P = ${show(P)}`));

        annuityStep("Formula");
        annuityStep(M(`P = A\\frac{1-(1+i)^{-n}}{i}`));

        if (missing === "P") {

            annuityStep("Substitute");

            result = A * ((1 - Math.pow(1 + i, -n)) / i);
        }

        else if (missing === "A") {

            annuityStep("Substitute");
            annuityStep(M(`A = \\frac{${P} \\cdot ${i}}{1-(1+${i})^{-${n}}}`));

            result = (P * i) / (1 - Math.pow(1 + i, -n));
        }

        else if (missing === "n") {

            let inside = 1 - (P * i / A);

            annuityStep("Substitute");
            annuityStep(M(`n = \\frac{-\\ln(${inside})}{\\ln(1+${i})}`));

            result = -Math.log(inside) / Math.log(1 + i);
        }
    }

    if (!isValid(result)) {
        annuityStep("No valid solution found.");
        return runAnnuitySteps();
    }

    annuityStep("Answer");
    annuityStep(M(`${missing} = ${format(result)}`));

    runAnnuitySteps();
}