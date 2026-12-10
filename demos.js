const $ = (id) => document.getElementById(id);
function el(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

// Quiz: [question, correct answer, three wrong answers]
const bank = [
  ["Which nerve is at risk in a fracture of the surgical neck of the humerus?", "Axillary", "Radial", "Ulnar", "Median"],
  ["Which nerve is at risk in a mid-shaft humeral fracture?", "Radial", "Axillary", "Median", "Musculocutaneous"],
  ["Which nerve passes behind the medial epicondyle?", "Ulnar", "Median", "Radial", "Axillary"],
  ["Which nerve is compressed in carpal tunnel syndrome?", "Median", "Ulnar", "Radial", "Anterior interosseous"],
  ["Which nerve winds around the neck of the fibula?", "Common fibular", "Tibial", "Sural", "Saphenous"],
  ["Which rotator cuff tendon is most often torn?", "Supraspinatus", "Infraspinatus", "Teres minor", "Subscapularis"],
  ["Which artery passes through the foramen spinosum?", "Middle meningeal", "Internal carotid", "Vertebral", "Maxillary"]
];
let queue = [...bank], current;
function ask() {
  if (!queue.length) queue = [...bank];
  current = queue.shift();
  $("q").textContent = current[0];
  $("opts").textContent = "";
  $("fb").textContent = "";
  $("next").hidden = true;
  current.slice(1).sort(() => Math.random() - 0.5).forEach((choice) => {
    el("button", choice, $("opts")).onclick = () => {
      const right = choice === current[1];
      $("fb").textContent = right ? "Correct." : "Not quite. Answer: " + current[1] + ". This one will come back.";
      if (!right) queue.push(current);
      $("opts").querySelectorAll("button").forEach((b) => (b.disabled = true));
      $("next").hidden = false;
    };
  });
}
$("next").onclick = ask;
ask();

// Scorecard
const criteria = ["Instruction following", "Visual quality", "Audio-video sync", "Anatomical accuracy"];
const scores = [];
const selects = criteria.map((c) => {
  const label = el("label", c + " ", $("criteria"));
  const select = el("select", "", label);
  [1, 2, 3, 4, 5].forEach((n) => el("option", n, select));
  select.value = 3;
  return select;
});
$("add").onclick = () => {
  const name = $("name").value.trim() || "Output " + (scores.length + 1);
  const values = selects.map((s) => Number(s.value));
  const average = (values.reduce((x, y) => x + y) / values.length).toFixed(2);
  scores.push([name, ...values, average]);
  el("li", name + ": average " + average + " out of 5", $("rows"));
};
$("csv").onclick = () => {
  const safe = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  const text = [["Output", ...criteria, "Average"], ...scores].map((r) => r.map(safe).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  link.download = "scores.csv";
  link.click();
};

// Checker: percent agreement and Cohen's kappa
$("check").onclick = () => {
  const lines = (id) => $(id).value.trim().split("\n").map((x) => x.trim().toLowerCase());
  const a = lines("a"), b = lines("b");
  $("diffs").textContent = "";
  if (a.length !== b.length || a.includes("") || b.includes("")) {
    $("result").textContent = "Both lists need the same number of labels, with no blank lines.";
    return;
  }
  const n = a.length;
  const observed = a.filter((x, i) => x === b[i]).length / n;
  const share = (list, v) => list.filter((x) => x === v).length / n;
  const expected = [...new Set([...a, ...b])].reduce((sum, v) => sum + share(a, v) * share(b, v), 0);
  const kappa = expected === 1 ? "not defined (only one label used)" : ((observed - expected) / (1 - expected)).toFixed(2);
  $("result").textContent = "Agreement: " + (observed * 100).toFixed(0) + "%. Cohen's kappa: " + kappa + ".";
  a.forEach((x, i) => {
    if (x !== b[i]) el("li", "Item " + (i + 1) + ": " + x + " vs " + b[i], $("diffs"));
  });
};
