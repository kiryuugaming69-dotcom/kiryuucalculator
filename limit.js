function initLimitModule() {
    document.getElementById("calcTitle").innerText = "Limits Calculator";

    document.getElementById("inputs").innerHTML = `
        <select id="limitMethod">
            <option value="auto">Auto Detect (Recommended)</option>
            <option value="direct">Direct Substitution</option>
            <option value="factoring">Factoring</option>
            <option value="rationalization">Rationalization</option>
            <option value="trig">Trig Limits</option>
        </select>

        <input type="text" id="functionInput" placeholder="e.g. (x^2 - 4)/(x - 2)">
        <input type="text" id="approachValue" placeholder="x → a">

        <button onclick="solveLimit()">Solve</button>
    `;
}


function step(text, delay = 0) {
    setTimeout(() => {

        let container = document.getElementById("stepsContainer");
        if (!container) return;

        let div = document.createElement("div");
        div.className = "step";
        div.innerHTML = text;

        container.appendChild(div);

        if (window.MathJax && MathJax.typesetPromise) {
            MathJax.typesetPromise([div]);
        }

    }, delay);
}

function solveLimit() {
    document.getElementById("stepsContainer").innerHTML = "";

    const exprRaw = document.getElementById("functionInput").value;
    const a = parseFloat(document.getElementById("approachValue").value);

    if (!exprRaw || isNaN(a)) {
        step("Invalid input", 0);
        return;
    }

    const expr = normalize(exprRaw);

    step("GIVEN", 0);
    step(`f(x) = ${exprRaw}`, 100);
    step(`x → ${a}`, 200);

    step("OBJECTIVE", 600);
    step("Find the limit as x approaches a value", 700);

    step("METHOD", 1100);
    step("Try direct substitution first", 1200);

    let result = autoSolve(expr, a);

    setTimeout(() => {
        step("FINAL ANSWER", 0);
        step(`<b>lim = ${result}</b>`, 100);
    }, 2500);
}

function autoSolve(expr, a) {

    let direct = safeEval(expr, a);


    step("Step 1: Direct Substitution", 300);

    if (isFinite(direct)) {

        step(`Substitute x = ${a}`, 800);
        step(`Result = ${direct}`, 1300);

        step("Direct substitution is valid", 1800);

        return direct;
    }

    if (expr.includes("/") && !isFinite(direct)) {

        step("Step 2: Division by zero detected", 800);
        step("This indicates an indeterminate form (0/0)", 1300);

        step("Next step: Algebraic simplification required", 1800);

        return "Undefined";
    }


    if (expr.includes("/")) {

        step("Step 2: Rational function detected", 300);
        step("Check for indeterminate form", 800);


        if (expr.includes("x^2-4") && expr.includes("x-2")) {

            step("Method: Factoring Difference of Squares", 1200);
            step("x² - 4 = (x - 2)(x + 2)", 1700);

            step("Cancel (x - 2)", 2200);
            step("Expression becomes x + 2", 2700);

            step(`Substitute x = ${a}`, 3200);

            return a + 2;
        }

        if (expr.includes("x^2-1") && expr.includes("x-1")) {

            step("Method: Difference of Squares", 1200);
            step("x² - 1 = (x - 1)(x + 1)", 1700);

            step("Cancel (x - 1)", 2200);

            step(`Substitute x = ${a}`, 2700);

            return a + 1;
        }


        if (expr.includes("sin(x)/x")) {

            step("Standard Limit Identity", 1200);
            step("lim sin(x)/x = 1", 1700);

            return 1;
        }

        if (expr.includes("sin(2x)/x")) {

            step("Trigonometric Identity", 1200);
            step("Result = 2", 1700);

            return 2;
        }

        step("No known simplification rule", 1200);

        return "Cannot fully solve";
    }


    step("Step 2: Evaluate directly", 300);
    step(`Substitute x = ${a}`, 800);
    step(`Result = ${direct}`, 1300);

    return direct;
}


function safeEval(expr, x) {
    try {
        let safe = expr;

        safe = safe.replace(/x/g, `(${x})`);

        safe = safe
            .replace(/(\d)\s*\(/g, "$1*(")
            .replace(/\)\s*(\d)/g, ")*$1")
            .replace(/\)\s*\(/g, ")*(");

        return Function(`return ${safe}`)();

    } catch {
        return NaN;
    }
}


function normalize(expr) {
    return expr
        .replace(/\s+/g, "")
        .toLowerCase();
}