// index.js
const SPEED = 5;
const NUM_TICKS = 100;

const dialEl = document.querySelector(".dial");
for (let i = 0; i < NUM_TICKS; i++) {
    const tickEl = document.createElement("div");
    tickEl.classList.add("tick");
    tickEl.style.setProperty("--i", i);
    if (i % 10 === 0) {
        tickEl.setAttribute("data-label", i);
    }
    dialEl.appendChild(tickEl);
}

let position = NUM_TICKS / 2; // 50
dialEl.style.setProperty("--val", position);

const goBtn = document.querySelector(".control > button");
const backBtn = document.querySelector(".back");
const forwardBtn = document.querySelector(".forward");
const stepEl = document.querySelector(".step");
const resultEl = document.querySelector(".result");
const textarea = document.querySelector("textarea");

let rows = [];
let positions = []; // positions[0] = start, positions[1] after first command, ...
let pointer = 0; // current index in positions (0..positions.length-1)

function buildPositions(parsedRows, start = position) {
    const dirs = { L: -1, R: 1 };
    let pos = start;
    const arr = [pos];
    for (const cmd of parsedRows) {
        const dir = dirs[cmd[0]];
        const amount = Number(cmd.slice(1));
        pos = pos + dir * amount;
        arr.push(pos);
    }
    return arr;
}

function animateTo(target) {
    const delta = Math.abs(target - position);
    const transitionDuration = (SPEED / NUM_TICKS) * delta;
    dialEl.style.setProperty("--duration", transitionDuration);
    position = target;
    dialEl.style.setProperty("--val", position);
    return delta;
}

function updateButtonsAndStep() {
    stepEl.textContent = pointer;
    backBtn.disabled = pointer === 0;
    forwardBtn.disabled = pointer >= positions.length - 1;
}

backBtn.addEventListener("click", () => {
    if (pointer <= 0) return;
    pointer--;
    const target = positions[pointer];
    const delta = animateTo(target);
    if (delta > 0) {
        dialEl.addEventListener(
            "transitionend",
            () => {
                updateButtonsAndStep();
            },
            { once: true }
        );
    } else {
        updateButtonsAndStep();
    }
});

forwardBtn.addEventListener("click", () => {
    if (pointer >= positions.length - 1) return;
    pointer++;
    const target = positions[pointer];
    const delta = animateTo(target);
    if (delta > 0) {
        dialEl.addEventListener(
            "transitionend",
            () => {
                updateButtonsAndStep();
            },
            { once: true }
        );
    } else {
        updateButtonsAndStep();
    }
});

function parseRows(text) {
    return text
        .split("\n")
        .map((x) => x.trim())
        .filter((x) => x !== "");
}

function runSequence() {
    rows = parseRows(textarea.value);
    positions = buildPositions(rows, NUM_TICKS / 2);
    // reset dial and state
    position = positions[0];
    dialEl.style.setProperty("--val", position);
    pointer = 0;
    updateButtonsAndStep();

    let zeroCount = 0;
    let idx = 0;

    function step() {
        const currentChange = rows[idx];
        resultEl.textContent = `Виконуємо ${currentChange}`;
        const target = positions[idx + 1];
        if (target % NUM_TICKS === 0) zeroCount += 1;
        const delta = animateTo(target);
        pointer = idx + 1;

        if (delta > 0) {
            dialEl.addEventListener(
                "transitionend",
                () => {
                    updateButtonsAndStep();
                    idx++;
                    if (idx < rows.length) {
                        step();
                    } else {
                        resultEl.textContent += ` ----> ${zeroCount}`;
                    }
                },
                { once: true }
            );
        } else {
            updateButtonsAndStep();
            idx++;
            if (idx < rows.length) {
                setTimeout(step, 1000);
            } else {
                resultEl.textContent += ` ----> ${zeroCount}`;
            }
        }
    }

    if (rows.length > 0) step();
}

goBtn.addEventListener("click", () => {
    // reset and run
    position = NUM_TICKS / 2;
    dialEl.style.setProperty("--val", position);
    runSequence();
});
