import { useState } from "react";
import { getStudents, addStudent, updateStudent, deleteStudent, Student } from "@/lib/store";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function Students() {
  const [students, setStudents] = useState(getStudents());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Student | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", matricula: "", email: "", phone: "" });

  const refresh = () => setStudents(getStudents());

  const openNew = () => {
    setEditing(null);
    setForm({ firstName: "", lastName: "", matricula: "", email: "", phone: "" });
    setOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({ firstName: s.firstName, lastName: s.lastName, matricula: s.matricula, email: s.email, phone: s.phone });
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (editing) {
      const updated = updateStudent(editing.id, form);
      if (!updated) {
        setFeedback({ type: "error", message: "No se pudo actualizar. Verifica que la matrícula no esté duplicada." });
        return;
      }
      setFeedback({ type: "success", message: "Estudiante actualizado correctamente." });
    } else {
      const created = addStudent(form);
      if (!created) {
        setFeedback({ type: "error", message: "No se pudo registrar. La matrícula debe ser única y los campos obligatorios deben estar completos." });
        return;
      }
      setFeedback({ type: "success", message: "Estudiante registrado correctamente." });
    }

    setOpen(false);
    refresh();
  };

  const handleDelete = () => {
    if (!pendingDelete) {
      return;
    }

    deleteStudent(pendingDelete.id);
    setPendingDelete(null);
    setFeedback({ type: "success", message: "Estudiante eliminado correctamente." });
    refresh();
  };

  return (
    <AppLayout>
      <div id="students-page">
        <div className="flex items-center justify-between mb-6">
          <h2 id="students-title" className="text-2xl font-heading font-bold">Estudiantes</h2>
          <Button id="btn-add-student" onClick={openNew}><Plus className="h-4 w-4 mr-2" />Agregar Estudiante</Button>
        </div>

        {feedback && (
          <p
            id="students-feedback"
            className={`mb-4 text-sm ${feedback.type === "success" ? "text-emerald-600" : "text-destructive"}`}
          >
            {feedback.message}
          </p>
        )}

        <Card id="students-table-card" className="shadow-sm">
          <CardContent className="p-0">
            <Table id="students-table">
              <TableHeader>
                <TableRow>
                  <TableHead id="th-firstname">Nombre</TableHead>
                  <TableHead id="th-lastname">Apellido</TableHead>
                  <TableHead id="th-matricula">Matrícula</TableHead>
                  <TableHead id="th-email">Email</TableHead>
                  <TableHead id="th-phone">Teléfono</TableHead>
                  <TableHead id="th-actions" className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody id="students-tbody">
                {students.length === 0 ? (
                  <TableRow><TableCell colSpan={6} id="no-students" className="text-center text-muted-foreground py-8">No hay estudiantes</TableCell></TableRow>
                ) : students.map(s => (
                  <TableRow key={s.id} id={`student-row-${s.id}`}>
                    <TableCell id={`student-fn-${s.id}`}>{s.firstName}</TableCell>
                    <TableCell id={`student-ln-${s.id}`}>{s.lastName}</TableCell>
                    <TableCell id={`student-matricula-${s.id}`}>{s.matricula}</TableCell>
                    <TableCell id={`student-email-${s.id}`}>{s.email}</TableCell>
                    <TableCell id={`student-phone-${s.id}`}>{s.phone}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button id={`btn-edit-student-${s.id}`} variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                      <Button id={`btn-delete-student-${s.id}`} variant="ghost" size="icon" className="text-destructive" onClick={() => setPendingDelete(s)}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent id="student-dialog">
            <DialogHeader>
              <DialogTitle id="student-dialog-title">{editing ? "Editar Estudiante" : "Agregar Estudiante"}</DialogTitle>
            </DialogHeader>
            <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-firstName">Nombre</Label>
                <Input id="student-firstName" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-lastName">Apellido</Label>
                <Input id="student-lastName" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-matricula">Matrícula</Label>
                <Input id="student-matricula" value={form.matricula} onChange={e => setForm(f => ({ ...f, matricula: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-email">Email</Label>
                <Input id="student-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-phone">Teléfono</Label>
                <Input id="student-phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <DialogFooter>
                <Button id="btn-cancel-student" type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button id="btn-save-student" type="submit">{editing ? "Guardar" : "Agregar"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={Boolean(pendingDelete)} onOpenChange={isOpen => { if (!isOpen) setPendingDelete(null); }}>
          <AlertDialogContent id="student-delete-dialog">
            <AlertDialogHeader>
              <AlertDialogTitle id="student-delete-title">Confirmar eliminación</AlertDialogTitle>
              <AlertDialogDescription id="student-delete-description">
                Esta acción eliminará al estudiante de forma permanente y lo quitará de todas las listas.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel id="btn-cancel-delete-student">Cancelar</AlertDialogCancel>
              <AlertDialogAction id="btn-confirm-delete-student" onClick={handleDelete}>Eliminar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
