// Compatible quiz loader for both schemas:
//   A) { id, question, options:[...], answer:'A' }
//   B) { id, question, choices:[...], answerIndex:int, explanation?:string }
const el = (id) => document.getElementById(id);

const state = {
  student: "",
  questions: [],     // normalized: {id, question, options, answer, explanation?}
  answers: {},       // {qid: "A"/"B"/"...}
  idx: 0
};

function show(viewId) {
  for (const id of ["setup","loading","quiz","result","error"]) {
    el(id).style.display = (id === viewId) ? "block" : "none";
  }
}

async function loadQuestions() {
  show("loading");
  try {
    const res = await fetch("questions.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status + " while fetching questions.json");
    const raw = await res.json();
    if (!Array.isArray(raw)) throw new Error("questions.json must be an array");

    // Normalize to single internal shape expected by the renderer
    state.questions = raw.map((q, i) => {
      const options = Array.isArray(q.options) ? q.options
                      : Array.isArray(q.choices) ? q.choices
                      : [];
      let answer = null;
      if (typeof q.answer === "string") {
        // Expect 'A' | 'B' | 'C' | 'D'...
        answer = q.answer.trim().toUpperCase();
      } else if (typeof q.answerIndex === "number" && q.answerIndex >= 0) {
        // Convert 0-based index to A/B/C...
        answer = String.fromCharCode(65 + q.answerIndex);
      }
      return {
        id: q.id || `Q${i+1}`,
        question: q.question || "",
        options,
        answer,
        explanation: q.explanation || ""
      };
    });

    state.idx = 0;
    show("quiz");
    render();
  } catch (e) {
    show("error");
    el("errorText").textContent = String(e.stack || e);
  }
}

function render() {
  const q = state.questions[state.idx];
  el("questionText").innerHTML = `<h3>${state.idx+1}. ${q.question}</h3>`;

  const saved = state.answers[q.id] || null;
  const optionsDiv = el("options");
  optionsDiv.innerHTML = "";
  (q.options || []).forEach((opt, i) => {
    const letter = String.fromCharCode(65+i); // A,B,C...
    const wrapper = document.createElement("label");
    wrapper.className = "option";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "opt";
    input.value = letter;
    input.checked = saved === letter;
    input.addEventListener("change", () => {
      state.answers[q.id] = letter;
    });
    const txt = document.createTextNode(" " + letter + ") " + opt);
    wrapper.appendChild(input);
    wrapper.appendChild(txt);
    optionsDiv.appendChild(wrapper);
  });

  el("prevBtn").disabled = state.idx === 0;
  el("nextBtn").disabled = state.idx === state.questions.length - 1;
  el("progress").textContent = `Question ${state.idx+1} of ${state.questions.length}`;
}

function calcScore() {
  let correct = 0;
  for (const q of state.questions) {
    if (q.answer && state.answers[q.id] === q.answer) correct++;
  }
  return { correct, total: state.questions.length };
}

function showExplanations() {
  const box = el("explanations");
  box.innerHTML = "";
  state.questions.forEach((q, i) => {
    if (q.explanation) {
      const div = document.createElement("div");
      div.className = "expl";
      div.textContent = `${i+1}. ${q.explanation}`;
      box.appendChild(div);
    }
  });
}

function downloadCSV() {
  const rows = [];
  const now = new Date().toISOString();
  for (const q of state.questions) {
    const chosen = state.answers[q.id] || "";
    const correct = q.answer || "";
    rows.push([now, state.student, q.id, q.question.replaceAll('"','""'), chosen, correct]);
  }
  const header = ["timestamp","student","qid","question","chosen","correct"];
  const csv = [header, ...rows].map(r => r.map(v => `"${String(v)}"`).join(",")).join("\\n");
  const blob = new Blob([csv], {type: "text/csv"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "responses.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function resetAll() {
  state.answers = {};
  state.idx = 0;
  show("setup");
}

document.addEventListener("DOMContentLoaded", () => {
  el("startBtn").addEventListener("click", () => {
    const name = el("studentName").value.trim();
    if (!name) { alert("Please enter your name."); return; }
    state.student = name;
    loadQuestions();
  });
  el("prevBtn").addEventListener("click", () => { if (state.idx>0){ state.idx--; render(); } });
  el("nextBtn").addEventListener("click", () => { if (state.idx < state.questions.length-1){ state.idx++; render(); } });

  el("submitBtn").addEventListener("click", () => {
    const {correct, total} = calcScore();
    el("scoreLine").textContent = `You scored ${correct} / ${total}.`;
    show("result");
    showExplanations();
  });

  el("downloadCsvBtn").addEventListener("click", downloadCSV);
  el("restartBtn").addEventListener("click", resetAll);
});
