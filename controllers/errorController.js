export default (err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    status: err.status || "error",
    statusCode: err.statusCode ,
    message: err.message,
  });
}