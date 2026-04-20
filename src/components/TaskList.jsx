import { useState, useMemo } from "react";
import TaskItem from "./TaskItem";
import { 
  Plus, Undo2, Redo2, ListTodo, CheckCircle2, 
  BarChart3, Clock, Search, Trash, Filter, ArrowUpDown
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

const TaskList = ({
  view,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
  onReorderTasks,
  onClearCompleted,
  undo,
  redo,
  canUndo,
  canRedo,
  isDark,
}) => {
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("medium");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("manual"); // manual, priority, alphabetical

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      // Only allow reordering in manual sort mode and when not searching to avoid confusion
      if (sortBy !== "manual" || searchQuery.trim() !== "") return;

      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        onReorderTasks(arrayMove(tasks, oldIndex, newIndex));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask(newTaskText.trim(), newTaskPriority);
      setNewTaskText("");
    }
  };

  const filteredAndSortedTasks = useMemo(() => {
    let result = tasks.filter((task) => {
      const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
      if (view === "completed") return task.completed && matchesSearch;
      return matchesSearch;
    });

    if (sortBy === "priority") {
      const weight = { high: 3, medium: 2, low: 1 };
      result = [...result].sort((a, b) => weight[b.priority] - weight[a.priority]);
    } else if (sortBy === "alphabetical") {
      result = [...result].sort((a, b) => a.text.localeCompare(b.text));
    }

    return result;
  }, [tasks, view, searchQuery, sortBy]);

  const renderViewHeader = () => {
    switch (view) {
      case "completed":
        return { title: "Completed Tasks", icon: <CheckCircle2 size={24} />, color: "bg-green-500" };
      case "status":
        return { title: "Task Status", icon: <BarChart3 size={24} />, color: "bg-purple-500" };
      default:
        return { title: "Task Management", icon: <ListTodo size={24} />, color: "bg-blue-500" };
    }
  };

  const header = renderViewHeader();

  if (view === "status") {
    const stats = [
      { label: "Total Tasks", value: tasks.length, icon: ListTodo, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
      { label: "Completed", value: tasks.filter((t) => t.completed).length, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20" },
      { label: "Pending", value: tasks.filter((t) => !t.completed).length, icon: Clock, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
    ];

    return (
      <div className={`w-full p-8 rounded-2xl shadow-2xl border transition-colors duration-300 ${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"}`}>
        <div className="flex items-center gap-3 mb-8">
          <div className={`p-2 ${header.color} rounded-lg text-white`}>{header.icon}</div>
          <h2 className={`text-3xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>{header.title}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`p-6 rounded-2xl ${stat.bg} border border-transparent hover:border-current transition-all duration-300`}>
                <div className="flex items-center justify-between mb-4">
                  <Icon className={stat.color} size={24} />
                  <span className={`text-2xl font-black ${isDark ? "text-white" : "text-gray-900"}`}>{stat.value}</span>
                </div>
                <p className={`text-sm font-bold uppercase tracking-wider ${isDark ? "text-gray-400" : "text-gray-500"}`}>{stat.label}</p>
              </div>
            );
          })}
        </div>
        <div className="space-y-4">
          <h3 className={`text-lg font-bold ${isDark ? "text-gray-200" : "text-gray-700"}`}>Current Status Breakdown</h3>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? "bg-gray-700/30 border-gray-600" : "bg-gray-50 border-gray-200"}`}>
                <span className={`font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}>{task.text}</span>
                <span className={`px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border transition-all duration-300 ${
                  task.completed 
                    ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-500/20 shadow-sm shadow-green-500/5" 
                    : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20 shadow-sm shadow-amber-500/5"
                }`}>
                  {task.completed ? "Completed" : "In Progress"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full p-8 rounded-2xl shadow-2xl border transition-colors duration-300 ${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${header.color} rounded-lg text-white`}>{header.icon}</div>
          <h2 className={`text-3xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>{header.title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {view === "todo" && (
            <>
              <button onClick={undo} disabled={!canUndo} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all" title="Undo"><Undo2 size={20} /></button>
              <button onClick={redo} disabled={!canRedo} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all" title="Redo"><Redo2 size={20} /></button>
              <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mx-1" />
              <button onClick={onClearCompleted} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold text-xs uppercase tracking-widest hover:bg-red-100 dark:hover:bg-red-900/40 transition-all" title="Clear Completed"><Trash size={16} /><span>Clear</span></button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-none rounded-xl focus:ring-2 focus:ring-blue-500 dark:text-white transition-all placeholder:text-gray-400"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-none rounded-xl focus:ring-2 focus:ring-blue-500 dark:text-white transition-all appearance-none cursor-pointer font-medium"
            >
              <option value="manual">Manual Order</option>
              <option value="priority">Sort by Priority</option>
              <option value="alphabetical">Sort Alphabetically</option>
            </select>
            <ArrowUpDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {view === "todo" && (
        <form onSubmit={handleSubmit} className="mb-10 p-6 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/30">
          <div className="flex flex-col gap-4">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-5 py-4 bg-white dark:bg-gray-700 border-none rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 dark:text-white transition-all placeholder:text-gray-400 text-lg font-medium"
            />
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Priority:</span>
                <div className="flex bg-white dark:bg-gray-800 p-1 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                  {["low", "medium", "high"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewTaskPriority(p)}
                      className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-tighter transition-all ${
                        newTaskPriority === p 
                          ? p === "high" ? "bg-red-500 text-white" : p === "medium" ? "bg-amber-500 text-white" : "bg-blue-500 text-white"
                          : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all flex items-center gap-2 font-bold shadow-lg shadow-blue-500/30"
              >
                <Plus size={22} />
                <span>Add Task</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
        <SortableContext items={filteredAndSortedTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {filteredAndSortedTasks.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className={`mb-6 ${isDark ? "text-gray-700" : "text-gray-100"} flex justify-center`}>
                  {view === "completed" ? <CheckCircle2 size={80} /> : <ListTodo size={80} />}
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-2xl font-bold tracking-tight">
                  {view === "completed" ? "No completed tasks found" : searchQuery ? "No matches found" : "Your list is looking empty"}
                </p>
                <p className="text-gray-400 dark:text-gray-500 mt-2">
                  {searchQuery ? "Try adjusting your search query" : "Add some tasks to stay productive!"}
                </p>
              </div>
            ) : (
              filteredAndSortedTasks.map((task) => (
                <TaskItem key={task.id} task={task} onEdit={onEditTask} onDelete={onDeleteTask} onToggle={onToggleTask} />
              ))
            )}
          </div>
        </SortableContext>
      </DndContext>

      {filteredAndSortedTasks.length > 0 && (
        <div className="mt-10 pt-8 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
          <div className="flex gap-6">
            <span>{filteredAndSortedTasks.length} Visible</span>
            <span>{tasks.length} Total</span>
          </div>
          {view === "todo" && (
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-1000" 
                  style={{ width: `${(tasks.filter(t => t.completed).length / (tasks.length || 1)) * 100}%` }} 
                />
              </div>
              <span>{Math.round((tasks.filter(t => t.completed).length / (tasks.length || 1)) * 100)}% Done</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskList;
