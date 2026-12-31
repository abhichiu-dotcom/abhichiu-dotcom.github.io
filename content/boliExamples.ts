/** Programs in the BOLI playground. The first one is there when the page opens. */
export const boliExamples: { name: string; code: string }[] = [
  {
    name: "Factorial",
    code: `kaam factorial(n) {
  agar n == 0 toh 1
  nahi_toh n * factorial(n - 1) khatam
}
factorial(5)`,
  },
  {
    name: "Loop",
    code: `# add up 1 to 100
ghumao (i = 1, total = 0) {
  agar i > 100 toh total
  nahi_toh dobara(i + 1, total + i) khatam
}`,
  },
  {
    name: "Lists",
    code: `kaam double(xs) {
  agar khaliHai(xs) toh khali
  nahi_toh
    jodo(pehla(xs) * 2, double(baaki(xs)))
  khatam
}
double([1, 2, 3])`,
  },
  {
    name: "Square root",
    code: `# binary search, no built-in square root
kaam integerSqrt(x) {
  ghumao (lo = 0, hi = x, answer = 0) {
    agar lo > hi toh answer nahi_toh
      maanlo mid = lo + (hi - lo) // 2 mein
        agar mid * mid <= x toh
          dobara(mid + 1, hi, mid)
        nahi_toh
          dobara(lo, mid - 1, answer)
        khatam
      khatam
    khatam
  }
}
integerSqrt(2147395599)`,
  },
  {
    name: "A mistake",
    code: `# agar needs a yes or a no
agar 7 toh 1 nahi_toh 2 khatam`,
  },
];
