const express = require("express");
const Todo = require("../models/Todo");
const router = express.Router();

// Create a new todo
router.post("/", async (req, res) => {
  try {
    const { user, task } = req.body;
    const todo = new Todo({ user, task });
    await todo.save();
    res.json(todo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all todos for a user
router.get("/:userId", async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.params.userId });
    res.json(todos);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a todo
router.put("/:id", async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(todo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a todo
router.delete("/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ message: "Todo deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
