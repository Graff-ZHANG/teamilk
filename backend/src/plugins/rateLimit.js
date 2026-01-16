const WINDOW_MS = 30 * 1000;
const reviewRateMap = new Map();

function checkReviewRateLimit(userId, productId) {
  const key = `${userId}:${productId}`;
  const now = Date.now();
  const last = reviewRateMap.get(key);
  if (last && now - last < WINDOW_MS) {
    return false;
  }
  reviewRateMap.set(key, now);
  return true;
}

module.exports = {
  checkReviewRateLimit
};
