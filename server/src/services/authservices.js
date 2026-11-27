const bcrypt = require("bcrypt");
const User = require("../models/usermodels");
const generateToken = require("../utils/generatetoken");

const registerUser = async (userData) => {
  const { name, email, password } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    // findOne => get  the first matching document
    email: normalizedEmail, // search conditon
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  //User.create() is a Mongoose method that creates and saves a new document in MongoDB.

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: "member",
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

const loginUser = async (userData) => {
    const { email, password } = userData;

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
        email: normalizedEmail
    }).select("+password");

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    const token = generateToken(user._id);

    return {
        token,
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        }
    };
};

module.exports = {
  registerUser,
  loginUser
}
