import  User  from "../models/userModel.js";

export const signUp = async (req, res) => {
  const user = await User.create(req.body);
  if (!user) {
    throw new CustomError("User not created", 400);
  }
  res.status(201).json({
    status: "success",
    data: {
      user,
    },
  });
};
