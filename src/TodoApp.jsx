import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, X, Moon, Sun, PlusCircle } from "lucide-react";

export default function TodoApp() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState("");
  const [category, setCategory] = useState("Personal");
  const [showAddTask, setShowAddTask] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const firstRender = useRef(true);

  // 🧠 Load data from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");
    const savedTheme = localStorage.getItem("darkMode");
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTheme) setDarkMode(JSON.parse(savedTheme));
  }, []);

  // 💾 Save tasks & theme
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // ➕ Add / Edit Task
  const addTask = () => {
    if (!title.trim()) return;

    const newTask = {
      title,
      desc,
      deadline,
      category,
      completed: false,
      createdAt: new Date().toLocaleString(),
    };

    if (editIndex !== null) {
      const updated = [...tasks];
      updated[editIndex] = newTask;
      setTasks(updated);
      setEditIndex(null);
    } else {
      setTasks([...tasks, newTask]);
    }

    setTitle("");
    setDesc("");
    setDeadline("");
    setCategory("Personal");
    setShowAddTask(false);
  };

  // 🗑️ Delete task
  const deleteTask = (index) => {
    setTasks(tasks.filter((_, i) => i !== index));
    setShowDeleteConfirm(null);
  };

  // ✅ Toggle complete
  const toggleComplete = (index) => {
    const updated = [...tasks];
    updated[index].completed = !updated[index].completed;
    setTasks(updated);
  };

  // ✏️ Edit task
  const editTask = (index) => {
    const t = tasks[index];
    setTitle(t.title);
    setDesc(t.desc);
    setDeadline(t.deadline);
    setCategory(t.category);
    setEditIndex(index);
    setShowAddTask(true);
  };

  // 🔍 Search + Sort
  const filteredTasks = tasks
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div
      className={`min-h-screen flex justify-center items-center py-8 px-3 transition-colors ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-800"
      }`}
    >
      {/* Container */}
      <div
        className={`${
          darkMode ? "bg-gray-800" : "bg-white"
        } shadow-lg rounded-2xl w-full max-w-md p-6 relative transition-all`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <h1 className="text-2xl font-bold">To-Do List</h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {/* Progress Bar */}
        {totalCount > 0 && (
          <div className="mb-4">
            <div className="text-sm mb-1">
              Progress: <span className="font-medium">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
              <div
                className="h-2 bg-green-500 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Search & Add */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`flex-1 border rounded-md p-2 text-sm ${
              darkMode ? "bg-gray-700 border-gray-600 text-white" : "border-gray-300"
            }`}
          />
          <button
            onClick={() => setShowAddTask(true)}
            className="bg-black text-white px-3 py-2 rounded-md hover:bg-gray-800 transition flex items-center gap-1"
          >
            <PlusCircle size={16} /> Add
          </button>
        </div>

        {/* Task List */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {filteredTasks.length === 0 ? (
            <p className="text-gray-400 italic text-center py-8">No tasks found</p>
          ) : (
            filteredTasks.map((task, index) => (
              <motion.div
                key={index}
                className={`border rounded-lg p-4 flex justify-between items-start transition ${
                  darkMode
                    ? "border-gray-700 hover:bg-gray-700"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(index)}
                    className="w-5 h-5 accent-green-500 mt-1"
                  />
                  <div>
                    <p
                      className={`font-semibold ${
                        task.completed
                          ? "line-through text-gray-400"
                          : darkMode
                          ? "text-white"
                          : "text-gray-800"
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.desc && (
                      <p className="text-sm text-gray-400">{task.desc}</p>
                    )}
                    {task.deadline && (
                      <p className="text-xs text-red-400 mt-1">
                        ⏰ Due {task.deadline}
                      </p>
                    )}
                    <span
                      className={`text-xs px-2 py-1 rounded-md mt-2 inline-block ${
                        task.category === "Work"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-white"
                          : "bg-pink-100 text-pink-800 dark:bg-pink-700 dark:text-white"
                      }`}
                    >
                      {task.category}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => editTask(index)}
                    className="text-gray-500 hover:text-yellow-500"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(index)}
                    className="text-gray-500 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* 🟣 Add/Edit Modal */}
      <AnimatePresence>
        {showAddTask && (
          <motion.div
            className="fixed inset-0 bg-black/40 flex justify-center items-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`${
                darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"
              } rounded-2xl w-full max-w-sm p-6 relative`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              <button
                onClick={() => {
                  setShowAddTask(false);
                  setEditIndex(null);
                  setTitle("");
                  setDesc("");
                  setDeadline("");
                }}
                className="absolute top-3 right-3 text-gray-500 hover:text-black dark:hover:text-white"
              >
                <X size={20} />
              </button>

              <h2 className="text-lg font-semibold mb-4">
                {editIndex !== null ? "Edit Task" : "Add Task"}
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={`w-full border rounded-md p-2 mt-1 text-sm ${
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "border-gray-300"
                    }`}
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    className={`w-full border rounded-md p-2 mt-1 text-sm ${
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "border-gray-300"
                    }`}
                    placeholder="Enter description"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Deadline *</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className={`w-full border rounded-md p-2 mt-1 text-sm ${
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "border-gray-300"
                    }`}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`w-full border rounded-md p-2 mt-1 text-sm ${
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    <option>Personal</option>
                    <option>Work</option>
                    <option>Study</option>
                    <option>Health</option>
                  </select>
                </div>

                <button
                  onClick={addTask}
                  className="w-full bg-black text-white py-2 rounded-md hover:bg-gray-800 transition"
                >
                  {editIndex !== null ? "Update Task" : "Add Task"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🟥 Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm !== null && (
          <motion.div
            className="fixed inset-0 bg-black/40 flex justify-center items-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`${
                darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"
              } rounded-2xl w-full max-w-sm p-6 text-center`}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              <h3 className="text-lg font-semibold mb-3">Delete Task?</h3>
              <p className="text-sm text-gray-400 mb-5">
                Are you sure you want to delete this task? This action cannot be
                undone.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 rounded-md border hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteTask(showDeleteConfirm)}
                  className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
