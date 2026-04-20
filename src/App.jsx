import { useState, useEffect, useCallback } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import TaskList from "./components/TaskList";

function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("theme");
    return saved
      ? saved === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });


  const [isLampOn, setIsLampOn] = useState(() => {
    const saved = localStorage.getItem("lampState");
    return saved === "true";
  });

  const [activeView, setActiveView] = useState("todo");
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem("tasks");
      const parsed = savedTasks ? JSON.parse(savedTasks) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Failed to parse tasks from localStorage", e);
      return [];
    }
  });
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("lampState", isLampOn);
  }, [isLampOn]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const saveState = useCallback((currentTasks) => {
    setUndoStack((prev) => [...prev, currentTasks]);
    setRedoStack([]);
  }, []);

  const simulateAsyncOperation = (success = true) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (success) resolve();
        else reject(new Error("Operation failed"));
      }, 500);
    });
  };

  const addTask = async (text, priority = "medium") => {
    const newTask = { 
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(36).substring(2, 9),
      text, 
      completed: false,
      priority,
      createdAt: new Date().toISOString()
    };
    const previousTasks = [...tasks];
    setTasks([...tasks, newTask]);
    saveState(previousTasks);
    try {
      await simulateAsyncOperation(true);
    } catch {
      setTasks(previousTasks);
      setUndoStack((prev) => prev.slice(0, -1));
      alert("Failed to add task.");
    }
  };

  const editTask = async (id, newText, newPriority) => {
    const previousTasks = [...tasks];
    const optimisticTasks = tasks.map((task) =>
      task.id === id ? { ...task, text: newText, priority: newPriority || task.priority } : task
    );
    setTasks(optimisticTasks);
    saveState(previousTasks);
    try {
      await simulateAsyncOperation(true);
    } catch {
      setTasks(previousTasks);
      setUndoStack((prev) => prev.slice(0, -1));
      alert("Failed to edit task.");
    }
  };

  const reorderTasks = (newTasks) => {
    const previousTasks = [...tasks];
    setTasks(newTasks);
    saveState(previousTasks);
  };

  const clearCompleted = async () => {
    const previousTasks = [...tasks];
    setTasks(tasks.filter(t => !t.completed));
    saveState(previousTasks);
  };

  const deleteTask = async (id) => {
    const previousTasks = [...tasks];
    const optimisticTasks = tasks.filter((task) => task.id !== id);
    setTasks(optimisticTasks);
    saveState(previousTasks);
    try {
      await simulateAsyncOperation(true);
    } catch {
      setTasks(previousTasks);
      setUndoStack((prev) => prev.slice(0, -1));
      alert("Failed to delete task.");
    }
  };

  const toggleTask = async (id) => {
    const previousTasks = [...tasks];
    const optimisticTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(optimisticTasks);
    saveState(previousTasks);
    try {
      await simulateAsyncOperation(true);
    } catch {
      setTasks(previousTasks);
      setUndoStack((prev) => prev.slice(0, -1));
      alert("Failed to toggle task.");
    }
  };

  const undo = useCallback(() => {
    if (undoStack.length > 0) {
      const previousState = undoStack[undoStack.length - 1];
      setRedoStack((prev) => [...prev, [...tasks]]);
      setTasks(previousState);
      setUndoStack((prev) => prev.slice(0, -1));
    }
  }, [undoStack, tasks]);

  const redo = useCallback(() => {
    if (redoStack.length > 0) {
      const nextState = redoStack[redoStack.length - 1];
      setUndoStack((prev) => [...prev, [...tasks]]);
      setTasks(nextState);
      setRedoStack((prev) => prev.slice(0, -1));
    }
  }, [redoStack, tasks]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z" && !e.shiftKey) {
          e.preventDefault();
          undo();
        } else if (e.key === "y" || (e.key === "z" && e.shiftKey)) {
          e.preventDefault();
          redo();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 relative overflow-hidden ${
        isDark ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"
      } ${isLampOn ? "lamp-on" : ""}`}
    >
      {/* Lamp UI */}
      <div className="lamp-container absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
        {/* Lamp Cord */}
        <div className="w-0.5 h-16 bg-gray-400 dark:bg-gray-600"></div>
        {/* Lamp Head */}
        <div 
          onClick={() => setIsLampOn(!isLampOn)}
          className="lamp-head w-16 h-12 bg-gray-800 dark:bg-gray-700 rounded-b-full flex items-center justify-center relative shadow-xl border-t border-gray-600"
        >
          <div className={`w-6 h-6 rounded-full transition-all duration-500 ${isLampOn ? "bg-yellow-300 shadow-[0_0_20px_rgba(252,211,77,1)]" : "bg-gray-600"}`}></div>
          {/* Lamp Switch String (Decorative) */}
          <div className="lamp-switch absolute top-full right-4 w-px h-8 bg-gray-500">
            <div className="absolute bottom-0 -left-1 w-2.5 h-2.5 rounded-full bg-gray-600 border border-gray-400"></div>
          </div>
        </div>
      </div>

      {/* Lighting Effects */}
      <div className="dark-overlay"></div>
      <div className="spotlight"></div>

      {/* Main Content */}
      <div className="dashboard-reveal relative z-40">
        <Navbar onToggleTheme={toggleTheme} isDark={isDark} />
        <div className="flex">
          <Sidebar
            activeView={activeView}
            setActiveView={setActiveView}
            isDark={isDark}
            tasks={tasks}
          />
          <main className="flex-1 p-8">
            <div className="max-w-4xl mx-auto">
              <TaskList
                view={activeView}
                tasks={tasks}
                onAddTask={addTask}
                onEditTask={editTask}
                onDeleteTask={deleteTask}
                onToggleTask={toggleTask}
                onReorderTasks={reorderTasks}
                onClearCompleted={clearCompleted}
                undo={undo}
                redo={redo}
                canUndo={undoStack.length > 0}
                canRedo={redoStack.length > 0}
                isDark={isDark}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;