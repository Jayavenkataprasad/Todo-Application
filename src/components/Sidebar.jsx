import { ListTodo, CheckCircle2, BarChart3, TrendingUp } from "lucide-react";

const Sidebar = ({ activeView, setActiveView, isDark, tasks }) => {
  const menuItems = [
    { id: "todo", label: "Todo List", icon: ListTodo },
    { id: "status", label: "Task Status", icon: BarChart3 },
    { id: "completed", label: "Completed Tasks", icon: CheckCircle2 },
  ];

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const efficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <aside
      className={`w-72 min-h-[calc(100vh-64px)] p-6 border-r transition-colors duration-300 sticky top-16 ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"
      }`}
    >
      <div className="space-y-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-300 group ${
                isActive
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-500/30 -translate-y-0.5"
                  : isDark
                  ? "text-gray-400 hover:bg-gray-700/50 hover:text-gray-200"
                  : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
              }`}
            >
              <div className="flex items-center gap-4">
                <Icon
                  size={22}
                  className={isActive ? "text-white" : "group-hover:scale-110 transition-transform duration-300"}
                />
                <span className="font-bold tracking-tight">{item.label}</span>
              </div>
              {item.id === "todo" && totalTasks > 0 && (
                <span className={`text-[10px] font-black px-2 py-1 rounded-md ${isActive ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-500"}`}>
                  {totalTasks}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-12">
        <div
          className={`p-6 rounded-3xl border transition-all duration-500 ${
            isDark 
              ? "bg-gray-900/50 border-gray-700 shadow-inner" 
              : "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100 shadow-sm"
          }`}
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-blue-500" />
            <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? "text-gray-500" : "text-blue-600"}`}>
              Productivity
            </p>
          </div>
          
          <div className="flex items-end justify-between mb-2">
            <span className={`text-3xl font-black tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}>
              {efficiency}%
            </span>
            <span className={`text-xs font-bold mb-1 ${isDark ? "text-gray-500" : "text-gray-400"}`}>
              {completedTasks}/{totalTasks} Done
            </span>
          </div>

          <div className="relative h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
              style={{ width: `${efficiency}%` }}
            />
          </div>

          <p className={`mt-4 text-[10px] leading-relaxed font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            {efficiency === 100 
              ? "Incredible work! You've cleared your schedule." 
              : efficiency > 50 
              ? "You're doing great! Keep the momentum going." 
              : totalTasks > 0 
              ? "Small steps lead to big results. You can do it!" 
              : "Start your day by adding your first task."}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
