function getCurrentDateGMT7() {
  const now = new Date();
  const gmt7Date = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return gmt7Date.toISOString().split('T')[0];
}

module.exports = { getCurrentDateGMT7 };
