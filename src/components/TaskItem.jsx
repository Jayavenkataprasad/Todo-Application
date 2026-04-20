import { useState } from "react";
import { Pencil, Trash2, Check, X, Save, GripVertical, Flag } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const TaskItem = ({ task, onEdit, onDelete, onToggle }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [editPriority, setEditPriority] = useState(task.priority || "medium");

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    opacity: isDragging ? 0.5 : 1,
  };

  const handleEdit = () => {
    if (isEditing && editText.trim()) {
      onEdit(task.id, editText.trim(), editPriority);
    }
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    setEditText(task.text);
    setEditPriority(task.priority);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleEdit();
    else if (e.key === "Escape") handleCancel();
  };

  const priorityColors = {
    high: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-500/10 border-red-100 dark:border-red-500/20 shadow-sm shadow-red-500/5",
    medium: "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20 shadow-sm shadow-amber-500/5",
    low: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20 shadow-sm shadow-blue-500/5",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-4 p-4 rounded-xl transition-all duration-300 border task-enter ${
        isDragging 
          ? "shadow-2xl scale-[1.02] border-blue-500 bg-blue-50/50 dark:bg-blue-900/30 backdrop-blur-md" 
          : task.completed
          ? "bg-gray-50/50 dark:bg-gray-800/20 border-gray-100 dark:border-gray-800/50"
          : "bg-white dark:bg-gray-800/40 hover:bg-gray-50 dark:hover:bg-gray-800 border-gray-100 dark:border-gray-700/50 hover:border-blue-200 dark:hover:border-blue-900/30 hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-none"
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 text-gray-300 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
      >
        <GripVertical size={20} />
      </button>

      <div className="relative flex items-center justify-center">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          className="peer appearance-none w-6 h-6 border-2 border-gray-300 dark:border-gray-600 rounded-lg checked:bg-blue-600 checked:border-blue-600 cursor-pointer transition-all focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        />
        <Check className="absolute w-4 h-4 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity duration-300" />
      </div>

      <div className="flex-1 flex flex-col gap-1 min-w-0">
        {isEditing ? (
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={handleKeyDown}
              className="px-4 py-2 bg-white dark:bg-gray-700 border-2 border-blue-500/30 rounded-xl focus:outline-none focus:border-blue-500 dark:text-white transition-all shadow-inner font-medium"
              autoFocus
            />
            <div className="flex gap-2">
              {["low", "medium", "high"].map((p) => (
                <button
                  key={p}
                  onClick={() => setEditPriority(p)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-[0.15em] border transition-all ${
                    editPriority === p 
                      ? priorityColors[p] 
                      : "text-gray-400 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            <span
              className={`text-lg transition-all duration-500 font-semibold truncate ${
                task.completed
                  ? "line-through text-gray-400/80 dark:text-gray-500/80"
                  : "text-gray-800 dark:text-gray-100"
              }`}
            >
              {task.text}
            </span>
            <div className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border ${priorityColors[task.priority || "medium"]}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${
                  task.priority === "high" ? "bg-red-500" : task.priority === "low" ? "bg-blue-500" : "bg-amber-500"
                }`} />
                <span>{task.priority || "medium"}</span>
              </div>
              {task.completed && (
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-500/20 shadow-sm shadow-green-500/5">
                  <Check size={10} strokeWidth={4} />
                  <span>Done</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {isEditing ? (
          <>
            <button
              onClick={handleEdit}
              title="Save changes"
              className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
            >
              <Save size={18} />
            </button>
            <button
              onClick={handleCancel}
              title="Cancel"
              className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              <X size={18} />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              title="Edit task"
              className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
            >
              <Pencil size={18} />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              title="Delete task"
              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskItem;

