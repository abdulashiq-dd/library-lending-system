const express = require("express");

const { register, login } = require("../controllers/authcontrollers");

const {
  validateRegister,
  validateLogin,
} = require("../validators/authvalidators");

const authenticate = require("../middlewares/authmiddleware");

const router = express.Router();

router.post("/register", validateRegister, register);

router.post("/login", validateLogin, login);

router.get("/me", authenticate, (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive,
    },
  });
});

module.exports = router;
