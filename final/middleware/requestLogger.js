function requestLogger(req, res, next) {
  const start = performance.now();

  // Wait until Express finishes sending the response to get the final status.
  res.once("finish", function () {
    const time = (performance.now() - start).toFixed(2);
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${time} ms`);
  });

  next();
}

module.exports = requestLogger;
