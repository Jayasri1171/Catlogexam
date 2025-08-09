const fs = require('fs');
const data = JSON.parse(fs.readFileSync('data.json', 'utf8'));

const n = data.keys.n; 
const k = data.keys.k;
const m = k - 1; 

const points = Object.keys(data)
    .filter(key => key !== "keys")
    .map(xStr => {
        const x = BigInt(xStr);
        const base = parseInt(data[xStr].base, 10);
        const y = BigInt(parseInt(data[xStr].value, base));
        return { x, y };
    });

// Step 3: Use only first k points
const chosenPoints = points.slice(0, k);

// Step 4: Build matrix A (BigInt) and vector B (BigInt)
let A = [];
let B = [];

chosenPoints.forEach(p => {
    let row = [];
    for (let power = m; power >= 0; power--) {
        row.push(p.x ** BigInt(power));
    }
    A.push(row);
    B.push(p.y);
});

// Step 5: Gaussian elimination for BigInt
function gaussianEliminationBigInt(a, b) {
    const n = a.length;
    for (let i = 0; i < n; i++) {
        // Find pivot
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (a[k][i] > a[maxRow][i]) {
                maxRow = k;
            }
        }
        [a[i], a[maxRow]] = [a[maxRow], a[i]];
        [b[i], b[maxRow]] = [b[maxRow], b[i]];

        let div = a[i][i]; // BigInt
        for (let j = i; j < n; j++) {
            a[i][j] = a[i][j] / div;
        }
        b[i] = b[i] / div;

        for (let k = 0; k < n; k++) {
            if (k !== i) {
                let factor = a[k][i];
                for (let j = i; j < n; j++) {
                    a[k][j] -= factor * a[i][j];
                }
                b[k] -= factor * b[i];
            }
        }
    }
    return b;
}

// Step 6: Solve
const coefficients = gaussianEliminationBigInt(A, B);


console.log("Secret (c) =", coefficients[coefficients.length - 1].toString());
