const fs = require("fs");

function decodeY(base, value) {
  return BigInt(parseInt(value, parseInt(base)));
}

function gcd(a, b) {
  if (b === 0n) return a < 0n ? -a : a;
  return gcd(b, a % b);
}

function makeFraction(num, den = 1n) {
  if (den < 0n) { num = -num; den = -den; }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function addFractions(a, b) {
  return makeFraction(a.num * b.den + b.num * a.den, a.den * b.den);
}

function mulFractions(a, b) {
  return makeFraction(a.num * b.num, a.den * b.den);
}

function lagrangeInterpolation(points, target) {
  let result = makeFraction(0n, 1n);
  let n = points.length;

  for (let i = 0; i < n; i++) {
    let xi = BigInt(points[i].x);
    let yi = BigInt(points[i].y);

    let term = makeFraction(yi, 1n);

    for (let j = 0; j < n; j++) {
      if (j !== i) {
        let xj = BigInt(points[j].x);
        term = mulFractions(term, makeFraction(BigInt(target) - xj, xi - xj));
      }
    }

    result = addFractions(result, term);
  }

  if (result.den !== 1n) {
    throw new Error("Result is not an integer: " + result.num + "/" + result.den);
  }
  return result.num;
}

function main(fileName) {
  const rawData = fs.readFileSync(fileName);
  const data = JSON.parse(rawData);

  const k = data.keys.k;

  let points = [];
  let count = 0;

  for (let key in data) {
    if (key === "keys") continue;
    if (count >= k) break;

    let x = parseInt(key);
    let y = decodeY(data[key].base, data[key].value);
    points.push({ x, y });
    count++;
  }

  let c = lagrangeInterpolation(points, 0);
  console.log("Secret c:", c.toString());
}

if (process.argv.length < 3) {
  console.log("Usage: node solve.js <inputfile.json>");
} else {
  main(process.argv[2]);
}