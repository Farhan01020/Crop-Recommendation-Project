// The page logic: sliders, top-3 result, comparison chart and accuracy text.
const el = id => document.getElementById(id);     // find page elements
const bar = (label, v, max, text) => `<div class="row"><span>${label}</span><div class="bar" style="width:${100 * v / max}%"></div><span>${text}</span></div>`; // one chart line
const start = [90, 42, 43, 21, 82, 6.5, 203];     // starting values (a rice field)
el("sliders").innerHTML = names.map((n, i) => {   // build the 7 sliders
  const col = DATA.map(r => r[i]);                // all values of this measure
  return `<label>${n}: <b id="v${i}"></b><input type="range" id="s${i}" min="${Math.floor(Math.min(...col))}" max="${Math.ceil(Math.max(...col))}" step="0.1" value="${start[i]}"></label>`; // slider within data range
}).join("");                                      // put them on the page
function update() {                               // runs when a slider moves
  const x = names.map((n, i) => { const v = +el("s" + i).value; el("v" + i).textContent = v; return v; }); // read sliders
  const r = predict(x);                           // ask the model
  el("best").textContent = "Best match: " + r[0].c; // show winner
  el("top3").innerHTML = r.slice(0, 3).map(a => bar(a.c, a.p, 1, (a.p * 100).toFixed(1) + "%")).join(""); // top three
}                                                 // function ends
el("sliders").oninput = update;                   // listen to sliders
el("pick").innerHTML = names.map((n, i) => `<option value="${i}">${n}</option>`).join(""); // fill dropdown
function chart() {                                // draw the comparison
  const i = +el("pick").value;                    // chosen measure
  const list = model.map(m => [m.c, m.mean[i]]).sort((a, b) => b[1] - a[1]); // highest first
  el("chart").innerHTML = list.map(([c, v]) => bar(c, v, list[0][1], v.toFixed(1))).join(""); // draw bars
}                                                 // function ends
el("pick").onchange = chart;                      // redraw on change
el("acc").textContent = `Model accuracy on ${test.length} unseen rows: ${(100 * right / test.length).toFixed(1)}%`; // show it
update(); chart();                                // first draw
