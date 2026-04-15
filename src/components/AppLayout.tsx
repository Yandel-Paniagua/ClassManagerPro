import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Users, LayoutGrid, BookOpen, Clock, ClipboardList, LayoutDashboard, LogOut } from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, id: "nav-dashboard" },
  { to: "/students", label: "Estudiantes", icon: Users, id: "nav-students" },
  { to: "/sections", label: "Secciones", icon: LayoutGrid, id: "nav-sections" },
  { to: "/assignments", label: "Asignaciones", icon: BookOpen, id: "nav-assignments" },
  { to: "/schedules", label: "Horarios", icon: Clock, id: "nav-schedules" },
  { to: "/tasks", label: "Tareas", icon: ClipboardList, id: "nav-tasks" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div id="app-layout" className="flex min-h-screen">
      <aside id="sidebar" className="w-64 bg-sidebar text-sidebar-foreground flex flex-col shrink-0">
        <div id="sidebar-header" className="p-6 border-b border-sidebar-border">
          <h1 className="font-heading text-lg font-bold text-sidebar-primary">ClassManager Pro</h1>
          <p className="text-xs text-sidebar-foreground/60 mt-1">Gestión Académica</p>
        </div>
        <nav id="sidebar-nav" className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              id={item.id}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div id="sidebar-footer" className="p-4 border-t border-sidebar-border">
          <Button
            id="btn-logout"
            variant="ghost"
            className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Button>
        </div>
      </aside>
      <main id="main-content" className="flex-1 overflow-auto">
        <div className="p-8 animate-fade-in">{children}</div>
      </main>
    </div>
  );
}
