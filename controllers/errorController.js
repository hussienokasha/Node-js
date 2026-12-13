import CustomError from "../utils/CustomError.js";
const errorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    status: err.status || "error",
    statusCode: err.statusCode,
    message: err.message,
    stack: err.stack,
  });
};
const errorProd = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      statusCode: err.statusCode,
      message: err.message,
    });
  }

  res.status(500).json({
    status: "error",
    message: "Something went wrong!",
  });
};

export default (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  console.log(err);
  if (process.env.NODE_ENV === "development") {
    errorDev(err, res);
  } else {
    if (err.type == "entity.parse.failed") {
      err = new CustomError("Invalid JSON format", 400);
    }
    if(err.name === "ValidationError"){
      err = new CustomError(err.message, 400);
    }
    if(err.name === "CastError"){

      err = new CustomError(`Invalid ID ${err.value} for ${err.path}`, 400);
    }
    if(err.code === 11000){
      err = new CustomError(`Duplicate field value entered ${JSON.stringify(err.keyValue)}`, 400);
    }

    errorProd(err, res);
  }
};
