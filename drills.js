// Calculation drills: every call makes a new question with fresh numbers.
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const mod = (a, n) => ((a % n) + n) % n;
const powm = (b, e, n) => { let r = 1; b = mod(b, n); while (e) { if (e & 1) r = r * b % n; b = b * b % n; e >>= 1; } return r; };
const inv = (a, n) => { a = mod(a, n); for (let x = 1; x < n; x++) if (a * x % n === 1) return x; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const hx = v => v.toString(16).toUpperCase().padStart(2, '0');
const sup = (b, e) => `${b}<sup>${e}</sup>`;
const num = v => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
const CURVE = { p: 17, a: 2, G: [5, 1], n: 19 };
function slope(P, Q) { const { p, a } = CURVE; return P[0] === Q[0] ? mod((3 * P[0] ** 2 + a) * inv(2 * P[1], p), p) : mod((Q[1] - P[1]) * inv(Q[0] - P[0], p), p); }
function add(P, Q) { if (!P) return Q; if (!Q) return P; const p = CURVE.p; if (P[0] === Q[0] && mod(P[1] + Q[1], p) === 0) return null; const l = slope(P, Q), x = mod(l * l - P[0] - Q[0], p); return [x, mod(l * (P[0] - x) - P[1], p)]; }
function mul(k) { let R = null; for (let i = 0; i < k; i++) R = add(R, CURVE.G); return R; }

// right answer, preferred wrong answers, then filler() until there are four options
function make(t, q, right, wrongs, why, filler) {
  const o = [String(right)];
  for (const w of wrongs) if (o.length < 4 && !o.includes(String(w))) o.push(String(w));
  while (o.length < 4) { const w = String(filler()); if (!o.includes(w)) o.push(w); }
  return { t, q, why, opts: o.map((h, i) => ({ h, ok: i === 0, why: '' })) };
}

const DRILLS = {
  otp: { t: 1, name: 'One-time pad: find the key', make() {
    const b = v => v.toString(2).padStart(4, '0'), m = rnd(1, 15), c = rnd(0, 15); let f; do f = rnd(0, 15); while (f === m);
    return make(1, `A one-time pad turns the message ${b(m)} into ${b(c)}. Eve claims the message was ${b(f)}. Which key fits her claim?`, b(f ^ c), [b(m ^ c), b(f ^ m), b(15 ^ f ^ c)], `Key = claimed message ⊕ ciphertext = ${b(f)} ⊕ ${b(c)} = ${b(f ^ c)}. The true message is not needed.`, () => b(rnd(0, 15))); } },
  twopad: { t: 2, name: 'Reused keystream', make() {
    const m1 = rnd(65, 90), m2 = rnd(65, 90), k = rnd(1, 255), c1 = m1 ^ k, c2 = m2 ^ k;
    return make(2, `Two messages use the same keystream. In hex: m1 = ${hx(m1)}, c1 = ${hx(c1)}, c2 = ${hx(c2)}. The byte m2 is:`, hx(m2), [hx(c1 ^ c2), hx(k), hx(m1 ^ c2)], `m2 = m1 ⊕ c1 ⊕ c2. Here c1 ⊕ c2 = ${hx(c1 ^ c2)}, and ${hx(m1)} ⊕ ${hx(c1 ^ c2)} = ${hx(m2)}.`, () => hx(rnd(1, 255))); } },
  mitm: { t: 3, name: 'Meet in the middle', make() {
    const n = pick([2, 3, 4]), k = pick([40, 56, 64, 80]), P = e => sup(2, e);
    const [r, w] = { 2: [k + 1, [2 * k, 1.5 * k, k / 2]], 3: [2 * k, [3 * k, 1.5 * k, k]], 4: [2 * k, [4 * k, 3 * k, k]] }[n];
    return make(3, `A block cipher with ${k}-bit keys is applied ${{ 2: 'twice', 3: 'three times', 4: 'four times' }[n]} with independent keys. Against meet-in-the-middle, the security is about:`, P(r), w.map(P), n === 2 ? `Tabulate 2<sup>${k}</sup> encryptions, then try 2<sup>${k}</sup> decryptions: 2 · 2<sup>${k}</sup> = 2<sup>${k + 1}</sup>.` : `Split the ${n} keys as ${n === 3 ? '1 + 2' : '2 + 2'}. The larger side needs 2<sup>${2 * k}</sup> work.`, () => P(rnd(20, 300))); } },
  blocks: { t: 4, name: 'Small blocks and data limits', make() {
    const g = pick([1, 2, 8, 16]), d = 32 / g, day = v => `about ${v} day${v === 1 ? '' : 's'}`;
    return make(4, `A link encrypts ${g} GB a day with one key and a 64-bit block cipher in CBC mode. When does a repeated ciphertext block become likely?`, day(d), [day(d * 8), day(d * 2), day(d * 64)], `After about 2<sup>32</sup> blocks of 8 bytes = 2<sup>35</sup> bytes = 32 GB. 32 / ${g} = ${d}.`, () => day(d * rnd(3, 90))); } },
  timing: { t: 5, name: 'Tag check with early exit', make() {
    const n = pick([4, 8, 10, 12, 20, 32]);
    return make(5, `A server compares tags of ${n} bytes one byte at a time and stops at the first wrong byte. With exact timing, forging a tag takes at most about:`, `${num(n * 256)} tries`, ['256 tries', `${sup(256, n)} tries`, `${sup(2, 4 * n)} tries`], `Each byte is found on its own: ${n} · 256 = ${num(n * 256)}.`, () => `${rnd(2, 99) * 256} tries`); } },
  cbcmac: { t: 5, name: 'CBC-MAC forgery', make() {
    const m = rnd(16, 255); let t; do t = rnd(16, 255); while (t === m); const o = v => `(${hx(m)}, ${hx(v)})`;
    return make(5, `A toy CBC-MAC uses 8-bit blocks. The one-block message ${hx(m)} has tag ${hx(t)}. Which two-block message has the same tag?`, o(m ^ t), [o(t), o(m), `(${hx(t)}, ${hx(m)})`], `After the first block the state is ${hx(t)}. The second block must turn it back into ${hx(m)}: ${hx(m)} ⊕ ${hx(t)} = ${hx(m ^ t)}. Then E(k, ${hx(m)}) = ${hx(t)} again.`, () => o(rnd(0, 255))); } },
  birthday: { t: 6, name: 'Truncated hash', make() {
    const n = pick([8, 10, 14, 16, 20, 24]), P = e => sup(2, e);
    return make(6, `Files are named by the first ${n} hex digits of SHA-256. To find ANY two files with one name, Eve must hash about:`, P(2 * n), [P(4 * n), P(128), P(n)], `${n} hex digits are ${4 * n} bits. The birthday bound gives 2<sup>${4 * n}/2</sup> = 2<sup>${2 * n}</sup>.`, () => P(rnd(5, 100))); } },
  dh: { t: 9, name: 'Diffie–Hellman shared key', make() {
    const [p, g] = pick([[23, 5], [19, 2], [29, 2], [17, 3]]), [a, b] = (() => { let a, b; do { a = rnd(3, 9); b = rnd(3, 9); } while (a === b || powm(g, a * b, p) === 1 || powm(g, a, p) === p - 1); return [a, b]; })();
    const A = powm(g, a, p), B = powm(g, b, p), K = powm(A, b, p);
    return make(9, `Diffie–Hellman with p = ${p}, g = ${g}. Bob’s secret is b = ${b}, and he receives A = ${A}. The shared key is:`, K, [B, A * B % p, A * b % p].filter(x => x !== K), `K = A<sup>b</sup> = ${A}<sup>${b}</sup> mod ${p} = ${K}. Squares help: ${A}<sup>2</sup> = ${A * A % p}, ${A}<sup>4</sup> = ${powm(A, 4, p)}${b > 7 ? `, ${A}<sup>8</sup> = ${powm(A, 8, p)}` : ''}.`, () => rnd(1, p - 1)); } },
  rsa: { t: 10, name: 'RSA private exponent', make() {
    let p, q, e, f; do { p = pick([5, 7, 11, 13]); q = pick([3, 11, 13, 17]); e = pick([3, 5, 7, 11]); f = (p - 1) * (q - 1); } while (p === q || gcd(e, f) !== 1 || e >= f || inv(e, f) === e);
    const d = inv(e, f), l = f / gcd(p - 1, q - 1), bad = x => x > 1 && e * x % l !== 1;
    return make(10, `Textbook RSA with p = ${p}, q = ${q} and e = ${e}. A correct private exponent d is:`, d, [gcd(e, p * q) === 1 ? inv(e, p * q) : 0, f - d, d + 2].filter(bad), `φ = ${p - 1} · ${q - 1} = ${f}. We need ${e}·d = 1 mod ${f}, and ${e} · ${d} = ${e * d} = ${(e * d - 1) / f} · ${f} + 1.`, () => { let x; do x = rnd(2, f); while (!bad(x)); return x; }); } },
  elgamal: { t: 10, name: 'ElGamal decryption', make() {
    const p = 23, g = 5, x = rnd(2, 7), k = rnd(2, 9), m = rnd(2, 20), c1 = powm(g, k, p), s = powm(c1, x, p), c2 = m * s % p;
    return make(10, `ElGamal with p = 23, g = 5 and private key x = ${x}. The ciphertext is (c1, c2) = (${c1}, ${c2}). The message is:`, m, [c2 * s % p, s, c1 * c2 % p], `c1<sup>x</sup> = ${c1}<sup>${x}</sup> = ${s} mod 23. Its inverse is ${inv(s, p)}. m = ${c2} · ${inv(s, p)} = ${m} mod 23.`, () => rnd(1, 22)); } },
  oracle: { t: 11, name: 'Padding oracle, last byte', make() {
    const r = rnd(16, 255), m = rnd(32, 122), I = r ^ m, g = I ^ 1;
    return make(11, `CBC padding oracle, hex values. The real last byte of the previous block is ${hx(r)}. With ${hx(g)} in its place the padding is valid, and the last plaintext byte is 01. The real last plaintext byte is:`, hx(m), [hx(g ^ r), hx(I), hx(g)], `I = ${hx(g)} ⊕ 01 = ${hx(I)}. Then ${hx(I)} ⊕ ${hx(r)} = ${hx(m)}.`, () => hx(rnd(0, 255))); } },
  points: { t: 13, name: 'Adding curve points', make() {
    const a = rnd(1, 6); let b; do b = rnd(1, 8); while (a === b); const A = mul(a), B = mul(b), R = add(A, B), l = slope(A, B), f = P => `(${P[0]}, ${P[1]})`;
    return make(13, `On y² = x³ + 2x + 2 (mod 17): ${a}·G = ${f(A)} and ${b}·G = ${f(B)}. Then ${a + b}·G is:`, f(R), [f([R[0], 17 - R[1]]), f([mod(A[0] + B[0], 17), mod(A[1] + B[1], 17)])], `λ = (${B[1]} − ${A[1]}) / (${B[0]} − ${A[0]}) = ${l} mod 17. x = ${l}² − ${A[0]} − ${B[0]} = ${R[0]}, y = ${l}·(${A[0]} − ${R[0]}) − ${A[1]} = ${R[1]} mod 17.`, () => f(mul(rnd(1, 18)))); } },
  nonce: { t: 13, name: 'ECDSA nonce reuse', make() {
    const n = 19; let d, k, r, h1, h2, s1, s2;
    do { d = rnd(2, 18); k = rnd(2, 18); r = mul(k)[0] % n; h1 = rnd(1, 18); h2 = rnd(1, 18); s1 = r && inv(k, n) * (h1 + r * d) % n; s2 = r && inv(k, n) * (h2 + r * d) % n; } while (!r || !s1 || !s2 || h1 === h2 || d === k);
    const ds = mod(s1 - s2, n), dh = mod(h1 - h2, n), u = mod(s1 * k - h1, n);
    return make(13, `Two ECDSA signatures share a nonce. Mod 19: (h1, r, s1) = (${h1}, ${r}, ${s1}) and (h2, r, s2) = (${h2}, ${r}, ${s2}). Inverses: ${ds}<sup>−1</sup> = ${inv(ds, n)}, ${r}<sup>−1</sup> = ${inv(r, n)}. The private key d is:`, d, [k, mod(-d, n), u], `k = (h1 − h2)/(s1 − s2) = ${dh} · ${inv(ds, n)} = ${k}. d = (s1·k − h1)/r = ${u} · ${inv(r, n)} = ${d} mod 19.`, () => rnd(1, 18)); } }
};
