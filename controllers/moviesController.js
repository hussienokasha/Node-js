import Movie from "../models/movieModel.js";
import CustomError from "../utils/CustomError.js";
import APIFeatures from "../utils/ApiFeatures.js";
import AsyncErrorHandler from "../utils/AsyncErrorHandler.js";

export const checkId = async (req, res, next, id) => {
  try {
    await Movie.findById({ _id: req.params.id });
  } catch (err) {
    return res.status(404).json({
      status: "fail",
      message: "Invalid ID",
    });
  }

  next();
};

export const getMostRated = (req, res, next) => {
  Object.defineProperty(req, "query", {
    value: { ...req.query, sort: "-rating" },
    writable: true,
    configurable: true,
    enumerable: true,
  });

  next();
};

export const getMovies = AsyncErrorHandler(async (req, res) => {
  const features = new APIFeatures(Movie.find(), req.query)
    .filter()
    .sort()
    .limitFields();
  // .paginate();

  const movies = await features.query;

  res.status(200).json({
    status: "success",
    length: movies.length,
    data: {
      movies,
    },
  });
});

export const createMovie = AsyncErrorHandler(async (req, res) => {
  const movie = await Movie.create(req.body);

  res.status(201).json({
    status: "success",
    data: {
      movie,
    },
  });
});

export const getMovie = AsyncErrorHandler(async (req, res) => {
  let reqParamId = req.params.id;

  let movie = await Movie.findById({ _id: reqParamId });

  if (!movie) {
    return res.status(404).json({
      status: "fail",
      message: "Movie not found",
    });
  }

  res.status(200).json({
    status: "success",
    movie,
  });
});

export const editMovie = AsyncErrorHandler(async (req, res) => {
  let reqParamId = req.params.id;

  let movie = await Movie.findByIdAndUpdate(reqParamId, req.body, {
    returnDocument: true,
  });
  res.status(200).json({
    status: "success",
    data: {
      movie,
    },
  });
});

export const deleteMovie = AsyncErrorHandler(async (req, res) => {
  let reqParamId = req.params.id;

  await Movie.findByIdAndDelete(reqParamId);
  res.status(204).json({
    status: "success",
    data: null,
  });
});

export const getMovieStats = AsyncErrorHandler(async (req, res) => {
  const stats = await Movie.aggregate([
    {
      $group: {
        _id: "$year",
        numMovies: { $sum: 1 },
        avgRating: { $avg: "$rating" },
        minRating: { $min: "$rating" },
      },
    },

    {
      $sort: { avgRating: -1 },
    },
  ]);
  res.status(200).json({
    status: "success",
    data: {
      stats,
    },
  });
});
