import express from "express";
import morgan from "morgan";
import movieRoutes from "./routes/movieRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import globalErrorHandler from "./controllers/errorController.js";
import CustomError from "./utils/CustomError.js";

const app = express();
app.set("query parser", "extended");
app.use(express.json());
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use("/movies", movieRoutes);
app.use("/auth", authRoutes);

app.use((req, res, next) => {
  const err = new CustomError(
    `Can't find ${req.originalUrl} on this server!`,
    404,
  );
  next(err);
});

app.use(globalErrorHandler);

export default app;
