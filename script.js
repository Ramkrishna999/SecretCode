const slotsContainer = document.getElementById("input-slots");
const submitBtn = document.getElementById("submit-btn");
const attemptsDiv = document.getElementById("attempts");
const message = document.getElementById("message");
const attemptsLeftDisplay = document.getElementById("attempts-left");

let secretCode = generateCode();
let attemptsLeft = 15;

// Create input slots
for (let i = 0; i < 6; i++) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = 0;
  input.max = 9;
  input.classList.add("slot");
  slotsContainer.appendChild(input);
}

function generateCode() {
  let digits = Array.from({ length: 10 }, (_, i) => i); // 0-9
  let code = [];
  for (let i = 0; i < 6; i++) {
    let rand = Math.floor(Math.random() * digits.length);
    code.push(digits[rand]);
    digits.splice(rand, 1);
  }
  return code;
}

submitBtn.addEventListener("click", () => {
  if (attemptsLeft <= 0) return;

  let inputs = Array.from(document.querySelectorAll(".slot")).map(input => 
    input.value === "" ? null : parseInt(input.value)
  );

  let guess = inputs.map(val => (val !== null ? val : "-"));
  let feedback = checkGuess(inputs);

  // Create attempt row
  const attemptRow = document.createElement("div");
  attemptRow.classList.add("attempt");

  // Show guess
  const guessDiv = document.createElement("div");
  guessDiv.classList.add("guess");
  guess.forEach(num => {
    const span = document.createElement("span");
    span.textContent = num;
    guessDiv.appendChild(span);
  });

  // Show hints
  const hintDiv = document.createElement("div");
  hintDiv.classList.add("hints");
  feedback.forEach(color => {
    const dot = document.createElement("span");
    dot.classList.add(color);
    hintDiv.appendChild(dot);
  });

  attemptRow.appendChild(guessDiv);
  attemptRow.appendChild(hintDiv);
  attemptsDiv.appendChild(attemptRow);

  attemptsLeft--;
  attemptsLeftDisplay.textContent = `Attempts Left: ${attemptsLeft}`;

  if (feedback.every(c => c === "green") && feedback.length === 6) {
    message.textContent = "🎉 You cracked the code!";
    submitBtn.disabled = true;
  } else if (attemptsLeft === 0) {
    message.textContent = `❌ Out of attempts! Code was: ${secretCode.join("")}`;
    submitBtn.disabled = true;
  }
});

function checkGuess(inputs) {
  let greens = 0, oranges = 0;
  let codeCopy = [...secretCode];
  let usedGuessIdx = [];

  // First pass: count greens
  inputs.forEach((val, idx) => {
    if (val !== null && val === secretCode[idx]) {
      greens++;
      codeCopy[idx] = null;
      usedGuessIdx.push(idx);
    }
  });

  // Second pass: count oranges
  inputs.forEach((val, idx) => {
    if (val !== null && !usedGuessIdx.includes(idx) && codeCopy.includes(val)) {
      oranges++;
      codeCopy[codeCopy.indexOf(val)] = null;
    }
  });

  let greys = inputs.filter(val => val !== null).length - (greens + oranges);

  // Build feedback sorted: greens → oranges → greys
  return [
    ...Array(greens).fill("green"),
    ...Array(oranges).fill("orange"),
    ...Array(greys).fill("grey")
  ];
}
