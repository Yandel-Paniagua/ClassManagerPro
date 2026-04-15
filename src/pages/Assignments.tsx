import { useState } from "react";
import { getStudents, getSections, getAssignments, addAssignmentsToSection, removeAssignment } from "@/lib/store";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function Assignments() {
  const [assignments, setAssignments] = useState(getAssignments());
  const students = getStudents();
  const sections = getSections();
  const [open, setOpen] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [sectionId, setSectionId] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const refresh = () => setAssignments(getAssignments());

  const resetDialog = () => {
    setSelectedStudentIds([]);
    setSectionId("");
  };

  const openDialog = () => {
    setFeedback(null);
    resetDialog();
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!sectionId) {
      setFeedback({ type: "error", message: "Debes seleccionar una sección." });
      return;
    }

    if (selectedStudentIds.length === 0) {
      setFeedback({ type: "error", message: "Debes seleccionar al menos un estudiante." });
      return;
    }

    const changed = addAssignmentsToSection(sectionId, selectedStudentIds);
    setOpen(false);
    resetDialog();
    refresh();

    if (changed === 0) {
      setFeedback({ type: "success", message: "No hubo cambios. Los estudiantes ya estaban en esa sección." });
      return;
    }

    setFeedback({ type: "success", message: `Asignaciones actualizadas correctamente (${changed}).` });
  };

  const toggleStudent = (studentId: string, checked: boolean) => {
    setSelectedStudentIds(current => {
      if (checked) {
        return current.includes(studentId) ? current : [...current, studentId];
      }
      return current.filter(id => id !== studentId);
    });
  };

  const assignmentByStudent = new Map(assignments.map(assignment => [assignment.studentId, assignment]));

  return (
    <AppLayout>
      <div id="assignments-page">
        <div className="flex items-center justify-between mb-6">
          <h2 id="assignments-title" className="text-2xl font-heading font-bold">Asignaciones a Secciones</h2>
          <Button id="btn-add-assignment" onClick={openDialog}><Plus className="h-4 w-4 mr-2" />Asignar Estudiantes</Button>
        </div>

        {feedback && (
          <p
            id="assignments-feedback"
            className={`mb-4 text-sm ${feedback.type === "success" ? "text-emerald-600" : "text-destructive"}`}
          >
            {feedback.message}
          </p>
        )}

        <Card id="assignments-table-card" className="shadow-sm">
          <CardContent className="p-0">
            <Table id="assignments-table">
              <TableHeader>
                <TableRow>
                  <TableHead id="th-assign-student">Estudiante</TableHead>
                  <TableHead id="th-assign-section">Sección</TableHead>
                  <TableHead id="th-assign-actions" className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody id="assignments-tbody">
                {assignments.length === 0 ? (
                  <TableRow><TableCell colSpan={3} id="no-assignments" className="text-center text-muted-foreground py-8">No hay asignaciones</TableCell></TableRow>
                ) : assignments.map(a => {
                  const st = students.find(s => s.id === a.studentId);
                  const sec = sections.find(s => s.id === a.sectionId);
                  return (
                    <TableRow key={a.id} id={`assignment-row-${a.id}`}>
                      <TableCell id={`assign-student-${a.id}`}>{st ? `${st.firstName} ${st.lastName}` : "Desconocido"}</TableCell>
                      <TableCell id={`assign-section-${a.id}`}>{sec?.name || "Desconocida"}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          id={`btn-remove-assignment-${a.id}`}
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            removeAssignment(a.id);
                            setFeedback({ type: "success", message: "Asignación eliminada correctamente." });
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
          <DialogContent id="assignment-dialog">
            <DialogHeader><DialogTitle id="assignment-dialog-title">Asignar Estudiantes a Sección</DialogTitle></DialogHeader>
            <form id="assignment-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="assign-student-select">Estudiante</Label>
                <div id="assign-student-checklist" className="max-h-56 overflow-auto rounded-md border p-3 space-y-3">
                  {students.length === 0 ? (
                    <p id="assign-no-students-msg" className="text-sm text-muted-foreground">No hay estudiantes disponibles.</p>
                  ) : students.map(student => {
                    const assignment = assignmentByStudent.get(student.id);
                    const currentSection = assignment ? sections.find(section => section.id === assignment.sectionId) : null;

                    return (
                      <label
                        key={student.id}
                        id={`assign-student-item-${student.id}`}
                        className="flex items-start gap-3 cursor-pointer"
                      >
                        <Checkbox
                          id={`assign-checkbox-${student.id}`}
                          checked={selectedStudentIds.includes(student.id)}
                          onCheckedChange={value => toggleStudent(student.id, value === true)}
                        />
                        <span className="flex flex-col text-sm">
                          <span id={`assign-student-name-${student.id}`}>
                            {student.firstName} {student.lastName}
                          </span>
                          <span id={`assign-student-current-${student.id}`} className="text-muted-foreground text-xs">
                            {currentSection ? `Actualmente en ${currentSection.name}` : "Sin sección asignada"}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assign-section-select">Sección</Label>
                <Select value={sectionId} onValueChange={setSectionId}>
                  <SelectTrigger id="assign-section-select"><SelectValue placeholder="Seleccionar sección" /></SelectTrigger>
                  <SelectContent>
                    {sections.map(s => (
                      <SelectItem key={s.id} id={`assign-opt-section-${s.id}`} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button id="btn-cancel-assignment" type="button" variant="outline" onClick={() => { setOpen(false); resetDialog(); }}>Cancelar</Button>
                <Button id="btn-save-assignment" type="submit">Asignar</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
