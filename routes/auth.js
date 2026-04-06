const express = require("express");
const User = require("../models/User");
const logger = require("../utils/logger");
const router = express.Router();

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    logger.warn("Auth", "Unauthorized access attempt");
    res.redirect("/auth/login");
  }
};

// Register GET
router.get("/register", (req, res) => {
  res.render("register", { error: null });
});

// Register POST
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      logger.warn("Auth", "Registration failed: Missing fields");
      return res.render("register", { error: "All fields are required" });
    }

    if (password !== confirmPassword) {
      logger.warn("Auth", "Registration failed: Passwords do not match");
      return res.render("register", { error: "Passwords do not match" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username: email });
    if (existingUser) {
      logger.warn("Auth", `Registration failed: Email already in use - ${email}`);
      return res.render("register", { error: "Email already in use" });
    }

    // Create new user
    const user = new User({ username: email, password });
    await user.save();

    // Auto-login after registration
    req.session.user = { id: user._id, username: user.username, name };
    logger.info("Auth", `New user registered: ${email}`);
    res.redirect("/todo");
  } catch (error) {
    logger.error("Auth", "Registration error:", error.message);
    console.error("Full error:", error);
    
    // Provide specific error message
    let errorMessage = "Registration failed";
    if (error.code === 11000) {
      errorMessage = "Email already exists";
    } else if (error.name === "ValidationError") {
      errorMessage = "Invalid input data";
    }
    
    res.render("register", { error: errorMessage });
  }
});

// Login GET
router.get("/login", (req, res) => {
  res.render("login", { error: null });
});

// Login POST
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      logger.warn("Auth", "Login failed: Missing email or password");
      return res.render("login", { error: "Email and password are required" });
    }

    // Find user
    const user = await User.findOne({ username: email });
    if (!user) {
      logger.warn("Auth", `Login failed: User not found - ${email}`);
      return res.render("login", { error: "Invalid email or password" });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      logger.warn("Auth", `Login failed: Incorrect password - ${email}`);
      return res.render("login", { error: "Invalid email or password" });
    }

    // Set session
    req.session.user = { id: user._id, username: user.username };
    logger.info("Auth", `User logged in: ${email}`);
    res.redirect("/todo");
  } catch (error) {
    logger.error("Auth", "Login error:", error.message);
    res.render("login", { error: "Login failed" });
  }
});

// Logout
router.get("/logout", (req, res) => {
  const email = req.session.user?.username || "unknown";
  req.session.destroy(() => {
    logger.info("Auth", `User logged out: ${email}`);
    res.redirect("/");
  });
});

module.exports = router;
