const asyncHandler = require("express-async-handler");
const User = require("../model/User");
const axios = require("axios");
const registerUser = asyncHandler(async (req, res) => {
  const { name, email,dob, password } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
        return res.status(400).json({ message: "User already exists" });

  }

  if (password < 6) {
      return res.status(400).json({ message: "Password must be greater than 6" });

  }
  const user = await User.create({
    name,
    email,
    dob,
    password,
  });
  await axios.post("https://syam2004.app.n8n.cloud/webhook/abf65ff1-2e58-439d-8033-219e45b56443", {
      name: user.name,
      email: user.email,
      signupDate: new Date(),
    },
    {
    headers: { "Content-Type": "application/json" }
  }
  );
  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      dob: user.dob,
      token: user.getSignedJwtToken(),
    });
    console.log(user);
  } else {
    res.status(400);
    throw new Error("Invalid User data");
  }
});
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    res.status(401).json({ message: "Invalid credentials" });
    throw new Error("Invalid credentials");
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    res.status(401);
    throw new Error("Invalid credentials");
  }
  const token = user.getSignedJwtToken();
  // console.log("Generated Token:", token);
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    dob: user.dob,
    token,
  });
  console.log(user._id, user.name, user.email, token);
});
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      dob: user.dob,
      email: user.email
    });
    console.log(user.name);
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});
module.exports = { registerUser, loginUser, getUserProfile };
