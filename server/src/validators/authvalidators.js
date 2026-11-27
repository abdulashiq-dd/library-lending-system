const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};

  // 1. Required fields validation
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required",
    });
  }

  // 2. Name validation
  if (!/^[a-zA-Z ]+$/.test(name.trim())) {
    return res.status(400).json({
      success: false,
      message: "Name must contain only letters and spaces",
    });
  }

  // 3. Email validation
 const emailRegex = /^(?=[^@\s]*[a-zA-Z])[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email.trim())) {
    return res.status(400).json({
        success: false,
        message: "Email must contain at least one letter before @",
    });
}

  // 4. Password strength validation
  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^a-zA-Z0-9\s]/.test(password)
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Password must contain at least 8 characters, uppercase, lowercase, number and special character",
    });
  }

  // 5. Password maximum byte length
  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      success: false,
      message: "Password must not exceed 72 bytes",
    });
  }

  // 6. Proceed to controller
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      success: false,
      message: "Password must not exceed 72 bytes",
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
};
