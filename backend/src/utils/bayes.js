const DEFAULT_M = 20;
const DEFAULT_C = 3.8;

function calculateBayesRating({ v, R, m = DEFAULT_M, C = DEFAULT_C }) {
  if (v <= 0) {
    return 0;
  }
  return (v / (v + m)) * R + (m / (v + m)) * C;
}

module.exports = {
  calculateBayesRating,
  DEFAULT_M,
  DEFAULT_C
};
