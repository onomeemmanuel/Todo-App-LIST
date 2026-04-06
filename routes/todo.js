const express = require("express");
const Todo = require("../models/Todo");
const logger = require("../utils/logger");
const router = express.Router();

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    logger.warn("Todo", "Unauthorized access attempt");
    res.redirect("/auth/login");
  }
};

// Get all todos for the logged-in user
router.get("/", isAuthenticated, async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.session.user.id }).sort({
      createdAt: -1,
    });
    res.render("todos", { todos, user: req.session.user });
  } catch (error) {
    console.error("Error fetching todos:", error);
    res.render("todos", { todos: [], user: req.session.user, error: "Failed to load todos" });
  }
});

// Add a new todo
router.post("/add", isAuthenticated, async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || title.trim() === "") {
      logger.warn("Todo", "Add failed: Empty title");
      return res.redirect("/todo");
    }

    const todo = new Todo({ user: req.session.user.id, title });
    await todo.save();
    logger.info("Todo", `Todo added by ${req.session.user.username}: ${title}`);

    res.redirect("/todo");
  } catch (error) {
    logger.error("Todo", "Error adding todo:", error.message);
    res.redirect("/todo");
  }
});

// Toggle todo completion
router.post("/toggle/:id", isAuthenticated, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo || todo.user.toString() !== req.session.user.id) {
      logger.warn("Todo", `Toggle failed: Unauthorized access to todo ${req.params.id}`);
      return res.redirect("/todo");
    }

    todo.completed = !todo.completed;
    await todo.save();
    logger.info("Todo", `Todo toggled by ${req.session.user.username}: ${todo.title} -> ${todo.completed}`);

    res.redirect("/todo");
  } catch (error) {
    logger.error("Todo", "Error toggling todo:", error.message);
    res.redirect("/todo");
  }
});

// Delete a todo
router.post("/delete/:id", isAuthenticated, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo || todo.user.toString() !== req.session.user.id) {
      logger.warn("Todo", `Delete failed: Unauthorized access to todo ${req.params.id}`);
      return res.redirect("/todo");
    }

    await Todo.deleteOne({ _id: req.params.id });
    logger.info("Todo", `Todo deleted by ${req.session.user.username}: ${todo.title}`);

    res.redirect("/todo");
  } catch (error) {
    logger.error("Todo", "Error deleting todo:", error.message);
    res.redirect("/todo");
  }
});

module.exports = router;
