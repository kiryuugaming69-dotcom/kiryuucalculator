/* =========================================================
   INTEREST MODULE — LEARNING SYSTEM VERSION (FIXED)
========================================================= */

console.log("✔ Interest Learning Module Loaded");

/* ================= STEP ENGINE ================= */

let stepQueue = [];

function step(text) {
    stepQueue.push(text);
}

function M(expr) {
    return `\\[ ${expr} \\]`;
}

/* ================= FIXED UTIL ================= */

function show(v) {
    return (v === null || v === undefined || isNaN(v)) ? "?" : v;
}

/* ================= RUNNER ================= */

function runSteps() {

    const container = document.getElementById("stepsContainer");
    container.innerHTML = "";

    let i = 0;

    function next() {

        if (i >= stepQueue.length) {
            stepQueue = [];
            return;
        }

        const div = document.createElement("div");
        div.className = "step";
        div.innerHTML = stepQueue[i];

        container.appendChild(div);

        if (window.MathJax) {
            MathJax.typesetPromise([div]);
        }

        i++;
        setTimeout(next, 650);
    }

    next();
}

/* ================= UTIL ================= */

function num(x) {
    if (x === "" || x == null) return null;
    let v = parseFloat(x);
    return isNaN(v) ? null : v;
}

function rate(x) {
    if (x == null) return null;
    return x > 1 ? x / 100 : x;
}

function format(n) {
    return Number(n).toLocaleString(undefined, {
        maximumFractionDigits: 8
    });
}

/* ================= INIT ================= */

function initInterestModule() {

    document.getElementById("calcTitle").innerText =
        "Interest Learning System";

    document.getElementById("inputs").innerHTML = `

    <select id="interestType">
        <option value="simple">Simple Interest</option>
        <option value="compound">Compound Interest</option>
    </select>

    <input id="P" placeholder="Principal (P)">
    <input id="R" placeholder="Rate (R %)">
    <input id="T" placeholder="Time (T years)">
    <input id="A" placeholder="Amount (A)">
    <input id="n" placeholder="Compounds per year (n)">

    <button id="solveBtn">Solve</button>
    `;

    document.getElementById("solveBtn").onclick = solve;
}

/* ================= SOLVER ================= */

function solve() {

    stepQueue = [];

    let type = document.getElementById("interestType").value;

    let P = num(document.getElementById("P").value);
    let R = rate(num(document.getElementById("R").value));
    let T = num(document.getElementById("T").value);
    let A = num(document.getElementById("A").value);
    let n = num(document.getElementById("n").value);

    /* =====================================================
       SIMPLE INTEREST
    ===================================================== */

    if (type === "simple") {

        step("GIVEN");
        step(M(`P = ${show(P)}, R = ${show(R)}, T = ${show(T)}, A = ${show(A)}`));

        step("METHOD");
        step("We use Simple Interest because growth is linear over time.");

        step("FORMULA");
        step(M(`SI = PRT`));

        if (P != null && R != null && T != null && A == null) {

            let SI = P * R * T;
            let total = P + SI;

            step("SUBSTITUTION");
            step(M(`SI = ${P} \\times ${R} \\times ${T}`));

            step("COMPUTATION");
            step(M(`SI = ${SI}`));
            step(M(`A = ${total}`));

            step("FINAL ANSWER");
            step(M(`A = ${format(total)}`));

            return runSteps();
        }

        if (P == null && A != null && R != null && T != null) {

            let SI = A - (A / (1 + R * T));
            let Pval = A - SI;

            step("REARRANGED FORMULA");
            step(M(`P = A - SI`));

            step("COMPUTATION");
            step(M(`P = ${format(Pval)}`));

            step("FINAL ANSWER");
            step(M(`P = ${format(Pval)}`));

            return runSteps();
        }

        if (R == null && P != null && T != null && A != null) {

            let SI = A - P;
            let Rval = SI / (P * T);

            step("FORMULA");
            step(M(`R = \\frac{SI}{PT}`));

            step("COMPUTATION");
            step(M(`R = ${format(Rval)}`));

            step("FINAL ANSWER");
            step(M(`R = ${format(Rval)}`));

            return runSteps();
        }

        if (T == null && P != null && R != null && A != null) {

            let SI = A - P;
            let Tval = SI / (P * R);

            step("FORMULA");
            step(M(`T = \\frac{SI}{PR}`));

            step("COMPUTATION");
            step(M(`T = ${format(Tval)}`));

            step("FINAL ANSWER");
            step(M(`T = ${format(Tval)}`));

            return runSteps();
        }
    }

    /* =====================================================
       COMPOUND INTEREST
    ===================================================== */

    if (type === "compound") {

        step("GIVEN");
        step(M(`P = ${show(P)}, R = ${show(R)}, T = ${show(T)}, n = ${show(n)}, A = ${show(A)}`));

        step("METHOD");
        step("We use Compound Interest because growth is exponential.");

        step("FORMULA");
        step(M(`A = P(1 + \\frac{r}{n})^{nT}`));

        let r = R;

        if (A == null) {

            let base = 1 + (r / n);
            let exp = n * T;
            let result = P * Math.pow(base, exp);

            step("SUBSTITUTION");
            step(M(`A = ${P} \\times ${base}^{${exp}}`));

            step("COMPUTATION");
            step(M(`A = ${format(result)}`));

            step("FINAL ANSWER");
            step(M(`A = ${format(result)}`));

            return runSteps();
        }

        if (P == null) {

            let base = 1 + (r / n);
            let exp = n * T;
            let Pval = A / Math.pow(base, exp);

            step("REARRANGED FORMULA");
            step(M(`P = \\frac{A}{(1+r/n)^{nT}}`));

            step("COMPUTATION");
            step(M(`P = ${format(Pval)}`));

            step("FINAL ANSWER");
            step(M(`P = ${format(Pval)}`));

            return runSteps();
        }

        if (T == null) {

            let base = 1 + (r / n);
            let Tval = Math.log(A / P) / (n * Math.log(base));

            step("FORMULA");
            step(M(`T = \\frac{\\ln(A/P)}{n\\ln(1+r/n)}`));

            step("COMPUTATION");
            step(M(`T = ${format(Tval)}`));

            step("FINAL ANSWER");
            step(M(`T = ${format(Tval)}`));

            return runSteps();
        }
    }

    step("Not enough valid inputs.");
    runSteps();
}