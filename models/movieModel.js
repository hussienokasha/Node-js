import mongoose from "mongoose";
import fs from "fs";
const movieSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Movie name is required"],
      unique: true,
    },
    description: {
      type: String,
      required: [true, "Movie description is required"],
    },
    year: {
      type: Number,
      required: [true, "Movie release year is required"],
    },
    rating: {
      type: Number,

      validate: {
        validator: function (value) {
          return value >= 0 && value <= 10;
        },
        message: "Rating must be between 0 and 10",
      },
      default: 1.0,
    },
    createdAt: {
      type: Date,
      default: Date.now(),
    },
    slug: String,
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

movieSchema
  .pre(/^find/, function () {
    this.start = Date.now();
    this.find({ isDeleted: { $ne: true } });
  })
  .post(/^find/, function () {
    const content = `Query took ${Date.now() - this.start} milliseconds! => date: ${new Date().toISOString()}\n`;

    fs.appendFileSync("./Log/log.txt", content, (err) => {
      if (err) {
        console.error("Error writing to log file:", err);
      }
    });
  });

movieSchema.pre("aggregate", function () {
  this.pipeline().push(
    { $match: { isDeleted: { $ne: true } } },
    { $set: { year: "$_id" } },
    { $project: { _id: 0 } },
  );
});

movieSchema.post("save", function (doc) {
  this.slug = this.name.toLowerCase().split(" ").join("-");
  console.log("Document is being saved:", doc);
});

movieSchema.virtual("age").get(function () {
  const currentYear = new Date().getFullYear();
  return currentYear - this.year;
});

const movieModel = mongoose.model("Movie", movieSchema);

export default movieModel;
