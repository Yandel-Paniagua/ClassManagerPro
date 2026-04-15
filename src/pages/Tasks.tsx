import { useState } from "react";
import { getSections, getTasks, addTask, updateTask, deleteTask, Task } from "@/lib/store";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function Tasks() {
  const sections = getSections();
  const [tasks, setTasks] = useState(getTasks());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ sectionId: "", title: "", description: "", dueDate: "" });
  const refresh = () => setTasks(getTasks());

  const openNew = () => { setEditing(null); setForm({ sectionId: "", title: "", description: "", dueDate: "" }); setOpen(true); };
  const openEdit = (t: Task) => { setEditing(t); setForm({ sectionId: t.sectionId, title: t.title, description: t.description, dueDate: t.dueDate }); setOpen(true); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!form.sectionId) {
      setFeedback({ type: "error", message: "Debes seleccionar una sección." });
      return;
    }

    if (editing) {
      const updated = updateTask(editing.id, form);
      if (!updated) {
        setFeedback({ type: "error", message: "No se pudo actualizar la tarea. Verifica que tenga título, sección y fecha de entrega." });
        return;
      }
      setFeedback({ type: "success", message: "Tarea actualizada correctamente." });
    } else {
      const created = addTask(form);
      if (!created) {
        setFeedback({ type: "error", message: "No se pudo crear la tarea. La fecha de entrega es obligatoria." });
        return;
      }
      setFeedback({ type: "success", message: "Tarea creada correctamente." });
    }

    setOpen(false);
    refresh();
  };

  return (
    <AppLayout>
      <div id="tasks-page">
        <div className="flex items-center justify-between mb-6">
          <h2 id="tasks-title" className="text-2xl font-heading font-bold">Tareas</h2>
          <Button id="btn-add-task" onClick={openNew}><Plus className="h-4 w-4 mr-2" />Agregar Tarea</Button>
        </div>

        {feedback && (
          <p
            id="tasks-feedback"
            className={`mb-4 text-sm ${feedback.type === "success" ? "text-emerald-600" : "text-destructive"}`}
          >
            {feedback.message}
          </p>
        )}

        <Card id="tasks-table-card" className="shadow-sm">
          <CardContent className="p-0">
            <Table id="tasks-table">
              <TableHeader>
                <TableRow>
                  <TableHead id="th-task-title">Título</TableHead>
                  <TableHead id="th-task-section">Sección</TableHead>
                  <TableHead id="th-task-due">Fecha Entrega</TableHead>
                  <TableHead id="th-task-actions" className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody id="tasks-tbody">
                {tasks.length === 0 ? (
                  <TableRow><TableCell colSpan={4} id="no-tasks" className="text-center text-muted-foreground py-8">No hay tareas</TableCell></TableRow>
                ) : tasks.map(t => {
                  const sec = sections.find(s => s.id === t.sectionId);
                  return (
                    <TableRow key={t.id} id={`task-row-${t.id}`}>
                      <TableCell id={`task-title-${t.id}`}>{t.title}</TableCell>
                      <TableCell id={`task-section-${t.id}`}>{sec?.name || "—"}</TableCell>
                      <TableCell id={`task-due-${t.id}`}>{t.dueDate || "—"}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button id={`btn-edit-task-${t.id}`} variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="h-4 w-4" /></Button>
                        <Button
                          id={`btn-delete-task-${t.id}`}
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            deleteTask(t.id);
                            setFeedback({ type: "success", message: "Tarea eliminada correctamente." });
                            refresh();
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent id="task-dialog">
            <DialogHeader><DialogTitle id="task-dialog-title">{editing ? "Editar Tarea" : "Agregar Tarea"}</DialogTitle></DialogHeader>
            <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="task-section-select">Sección</Label>
                <Select value={form.sectionId} onValueChange={v => setForm(f => ({ ...f, sectionId: v }))}>
                  <SelectTrigger id="task-section-select"><SelectValue placeholder="Seleccionar sección" /></SelectTrigger>
                  <SelectContent>{sections.map(s => <SelectItem key={s.id} id={`task-opt-section-${s.id}`} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-title-input">Título</Label>
                <Input id="task-title-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-description">Descripción</Label>
                <Textarea id="task-description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-duedate">Fecha de Entrega</Label>
                <Input id="task-duedate" type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} required />
              </div>
              <DialogFooter>
                <Button id="btn-cancel-task" type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button id="btn-save-task" type="submit">{editing ? "Guardar" : "Agregar"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
