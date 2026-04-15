import { useState } from "react";
import { getSections, addSection, updateSection, deleteSection, getAssignments, getStudents, Section, Student } from "@/lib/store";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, Users } from "lucide-react";

export default function Sections() {
  const [sections, setSections] = useState(getSections());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Section | null>(null);
  const [viewingSection, setViewingSection] = useState<Section | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const refresh = () => setSections(getSections());

  const openNew = () => { setEditing(null); setForm({ name: "", description: "" }); setOpen(true); };
  const openEdit = (s: Section) => { setEditing(s); setForm({ name: s.name, description: s.description }); setOpen(true); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (editing) {
      const updated = updateSection(editing.id, form);
      if (!updated) {
        setFeedback({ type: "error", message: "No se pudo actualizar. El nombre de la sección debe ser único." });
        return;
      }
      setFeedback({ type: "success", message: "Sección actualizada correctamente." });
    } else {
      const created = addSection(form);
      if (!created) {
        setFeedback({ type: "error", message: "No se pudo crear. El nombre de la sección es obligatorio y único." });
        return;
      }
      setFeedback({ type: "success", message: "Sección creada correctamente." });
    }

    setOpen(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteSection(id);
    setFeedback({ type: "success", message: "Sección eliminada correctamente." });
    refresh();
  };

  const getSectionStudents = (sectionId: string): Student[] => {
    const studentsById = new Map(getStudents().map(student => [student.id, student]));
    return getAssignments()
      .filter(assignment => assignment.sectionId === sectionId)
      .map(assignment => studentsById.get(assignment.studentId))
      .filter((student): student is Student => Boolean(student));
  };

  const viewingStudents = viewingSection ? getSectionStudents(viewingSection.id) : [];

  return (
    <AppLayout>
      <div id="sections-page">
        <div className="flex items-center justify-between mb-6">
          <h2 id="sections-title" className="text-2xl font-heading font-bold">Secciones</h2>
          <Button id="btn-add-section" onClick={openNew}><Plus className="h-4 w-4 mr-2" />Agregar Sección</Button>
        </div>

        {feedback && (
          <p
            id="sections-feedback"
            className={`mb-4 text-sm ${feedback.type === "success" ? "text-emerald-600" : "text-destructive"}`}
          >
            {feedback.message}
          </p>
        )}

        <Card id="sections-table-card" className="shadow-sm">
          <CardContent className="p-0">
            <Table id="sections-table">
              <TableHeader>
                <TableRow>
                  <TableHead id="th-section-name">Nombre</TableHead>
                  <TableHead id="th-section-desc">Descripción</TableHead>
                  <TableHead id="th-section-actions" className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody id="sections-tbody">
                {sections.length === 0 ? (
                  <TableRow><TableCell colSpan={3} id="no-sections" className="text-center text-muted-foreground py-8">No hay secciones</TableCell></TableRow>
                ) : sections.map(s => (
                  <TableRow key={s.id} id={`section-row-${s.id}`}>
                    <TableCell id={`section-name-${s.id}`}>{s.name}</TableCell>
                    <TableCell id={`section-desc-${s.id}`}>{s.description}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button id={`btn-view-section-students-${s.id}`} variant="ghost" size="icon" onClick={() => setViewingSection(s)}><Users className="h-4 w-4" /></Button>
                      <Button id={`btn-edit-section-${s.id}`} variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                      <Button id={`btn-delete-section-${s.id}`} variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent id="section-dialog">
            <DialogHeader><DialogTitle id="section-dialog-title">{editing ? "Editar Sección" : "Agregar Sección"}</DialogTitle></DialogHeader>
            <form id="section-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="section-name">Nombre</Label>
                <Input id="section-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="section-description">Descripción</Label>
                <Textarea id="section-description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <DialogFooter>
                <Button id="btn-cancel-section" type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button id="btn-save-section" type="submit">{editing ? "Guardar" : "Agregar"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={Boolean(viewingSection)} onOpenChange={isOpen => { if (!isOpen) setViewingSection(null); }}>
          <DialogContent id="section-students-dialog">
            <DialogHeader>
              <DialogTitle id="section-students-title">
                Estudiantes de la sección {viewingSection?.name}
              </DialogTitle>
            </DialogHeader>

            {viewingStudents.length === 0 ? (
              <p id="section-no-students-msg" className="text-sm text-muted-foreground">
                Esta sección no tiene estudiantes asignados.
              </p>
            ) : (
              <Table id="section-students-table">
                <TableHeader>
                  <TableRow>
                    <TableHead id="th-section-student-name">Nombre</TableHead>
                    <TableHead id="th-section-student-lastname">Apellido</TableHead>
                    <TableHead id="th-section-student-matricula">Matrícula</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody id="section-students-tbody">
                  {viewingStudents.map(student => (
                    <TableRow key={student.id} id={`section-student-row-${student.id}`}>
                      <TableCell id={`section-student-firstname-${student.id}`}>{student.firstName}</TableCell>
                      <TableCell id={`section-student-lastname-${student.id}`}>{student.lastName}</TableCell>
                      <TableCell id={`section-student-matricula-${student.id}`}>{student.matricula}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}

            <DialogFooter>
              <Button id="btn-close-section-students" type="button" variant="outline" onClick={() => setViewingSection(null)}>
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
