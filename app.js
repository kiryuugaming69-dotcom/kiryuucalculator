let currentModule = "";

function step(text, delay = 0) {

    setTimeout(() => {

        const container = document.getElementById("stepsContainer");
        if (!container) return;

        const div = document.createElement("div");
        div.className = "step";
        div.innerHTML = text;

        container.appendChild(div);

        if (window.MathJax) {
            MathJax.typesetPromise([div]);
        }

    }, delay);
}

function showSection(sectionId) {

    document.querySelectorAll('.section').forEach(s =>
        s.classList.add('hidden')
    );

    const target = document.getElementById(sectionId + '-section');
    if (target) target.classList.remove('hidden');

    if (sectionId === 'calculators') {
        goBack();
    }
}

function openCalc(type) {

    currentModule = type;

    document.getElementById("menu").classList.add("hidden");
    document.getElementById("calculatorView").classList.remove("hidden");

    document.getElementById("stepsContainer").innerHTML = "";
    document.getElementById("inputs").innerHTML = "";

    if (type === "depreciation") initDepreciationModule();
    else if (type === "limits") initLimitModule();
    else if (type === "annuity") initAnnuityModule();
    else if (type === "interest") initInterestModule();
    else {
        document.getElementById("calcTitle").innerText = type.toUpperCase();
        document.getElementById("inputs").innerHTML =
            "<h3>Module coming soon...</h3>";
    }
}

function goBack() {

    currentModule = "";

    document.getElementById("calculatorView").classList.add("hidden");
    document.getElementById("menu").classList.remove("hidden");

    document.getElementById("stepsContainer").innerHTML = "";
}