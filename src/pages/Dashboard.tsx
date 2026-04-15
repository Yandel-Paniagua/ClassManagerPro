import { useEffect, useState } from "react";
import { getStudents, getSections, getTasks, getSchedules, subscribeStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, LayoutGrid, ClipboardList, Clock } from "lucide-react";
import AppLayout from "@/components/AppLayout";

export default function Dashboard() {
  const getSnapshot = () => ({
    students: getStudents(),
    sections: getSections(),
    tasks: getTasks(),
    schedules: getSchedules(),
  });

  const [snapshot, setSnapshot] = useState(getSnapshot);

  useEffect(() => {
    const refresh = () => {
      setSnapshot(getSnapshot());
    };

    refresh();
    return subscribeStore(refresh);
  }, []);

  const { students, sections, tasks, schedules } = snapshot;

  const stats = [
    { label: "Estudiantes", value: students.length, icon: Users, id: "stat-students", valueId: "stat-students-value" },
    { label: "Secciones", value: sections.length, icon: LayoutGrid, id: "stat-sections", valueId: "stat-sections-value" },
    { label: "Tareas", value: tasks.length, icon: ClipboardList, id: "stat-tasks", valueId: "stat-tasks-value" },
    { label: "Horarios", value: schedules.length, icon: Clock, id: "stat-schedules", valueId: "stat-schedules-value" },
  ];

  return (
    <AppLayout>
      <div id="dashboard-page">
        <h2 id="dashboard-title" className="text-2xl font-heading font-bold mb-6">Panel de Control</h2>
        <div id="dashboard-stats" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(s => (
            <Card key={s.id} id={s.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
                <s.icon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div id={s.valueId} className="text-3xl font-heading font-bold">{s.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div id="dashboard-recent" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card id="recent-students" className="shadow-sm">
            <CardHeader><CardTitle className="text-lg font-heading">Estudiantes Recientes</CardTitle></CardHeader>
            <CardContent>
              {students.length === 0 ? (
                <p id="no-students-msg" className="text-muted-foreground text-sm">No hay estudiantes registrados.</p>
              ) : (
                <ul id="recent-students-list" className="space-y-2">
                  {students.slice(-5).reverse().map(s => (
                    <li key={s.id} id={`recent-student-${s.id}`} className="flex justify-between text-sm py-1 border-b border-border last:border-0">
                      <span>{s.firstName} {s.lastName}</span>
                      <span className="text-muted-foreground">{s.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card id="recent-tasks" className="shadow-sm">
            <CardHeader><CardTitle className="text-lg font-heading">Tareas Recientes</CardTitle></CardHeader>
            <CardContent>
              {tasks.length === 0 ? (
                <p id="no-tasks-msg" className="text-muted-foreground text-sm">No hay tareas creadas.</p>
              ) : (
                <ul id="recent-tasks-list" className="space-y-2">
                  {tasks.slice(-5).reverse().map(t => {
                    const sec = sections.find(s => s.id === t.sectionId);
                    return (
                      <li key={t.id} id={`recent-task-${t.id}`} className="flex justify-between text-sm py-1 border-b border-border last:border-0">
                        <span>{t.title}</span>
                        <span className="text-muted-foreground">{sec?.name || "Sin sección"}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
