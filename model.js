// The machine learning part: Gaussian Naive Bayes written from scratch.
// Steps: split the data, train (mean and variance per crop), predict, test accuracy.
const names = ["Nitrogen (N)", "Phosphorus (P)", "Potassium (K)", "Temperature °C", "Humidity %", "Soil pH", "Rainfall mm"]; // input names
let seed = 42;                                    // fixed seed so results repeat
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // random number 0 to 1
const crops = [...new Set(DATA.map(r => r[7]))];  // the 22 crop names
const train = [], test = [];                      // two empty sets
for (const c of crops) {                          // split crop by crop (stratified)
  const rows = DATA.filter(r => r[7] === c).map(r => [rand(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]); // shuffle
  train.push(...rows.slice(0, 80));               // 80 rows to learn
  test.push(...rows.slice(80));                   // 20 rows to test
}                                                 // split done
const avg = a => a.reduce((s, v) => s + v, 0) / a.length; // mean of a list
const model = crops.map(c => {                    // TRAINING: summarise each crop
  const rows = train.filter(r => r[7] === c);     // this crop's rows
  const mean = names.map((_, i) => avg(rows.map(r => r[i]))); // average of each measure
  const vari = names.map((_, i) => avg(rows.map(r => (r[i] - mean[i]) ** 2)) + 1e-9); // spread (variance)
  return { c, mean, vari };                       // that is all the model stores
});                                               // training done
function predict(x) {                             // PREDICTION for one field
  const s = model.map(m => ({ c: m.c, v: x.reduce((t, v, i) => t - 0.5 * Math.log(2 * Math.PI * m.vari[i]) - (v - m.mean[i]) ** 2 / (2 * m.vari[i]), 0) })); // log of bell-curve likelihood
  const max = Math.max(...s.map(a => a.v));       // largest score
  const e = s.map(a => ({ c: a.c, p: Math.exp(a.v - max) })); // turn logs back to numbers
  const sum = e.reduce((t, a) => t + a.p, 0);     // total
  return e.map(a => ({ c: a.c, p: a.p / sum })).sort((a, b) => b.p - a.p); // probabilities, best first
}                                                 // function ends
const right = test.filter(r => predict(r.slice(0, 7))[0].c === r[7]).length; // TESTING: count correct
