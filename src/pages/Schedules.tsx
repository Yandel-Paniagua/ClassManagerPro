import { useState } from "react";
import { getSections, getSchedules, addSchedule, updateSchedule, deleteSchedule, Schedule } from "@/lib/store";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default function Schedules() {
  const sections = getSections();
  const [schedules, setSchedules] = useState(getSchedules());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [form, setForm] = useState({ sectionId: "", day: "", startTime: "", endTime: "", subject: "", room: "" });
  const refresh = () => setSchedules(getSchedules());

  const openNew = () => { setEditing(null); setForm({ sectionId: "", day: "", startTime: "", endTime: "", subject: "", room: "" }); setOpen(true); };
  const openEdit = (s: Schedule) => { setEditing(s); setForm({ sectionId: s.sectionId, day: s.day, startTime: s.startTime, endTime: s.endTime, subject: s.subject, room: s.room }); setOpen(true); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    editing ? updateSchedule(editing.id, form) : addSchedule(form);
    setOpen(false);
    refresh();
  };

  return (
    <AppLayout>
      <div id="schedules-page">
        <div className="flex items-center justify-between mb-6">
          <h2 id="schedules-title" className="text-2xl font-heading font-bold">Horarios</h2>
          <Button id="btn-add-schedule" onClick={openNew}><Plus className="h-4 w-4 mr-2" />Agregar Horario</Button>
        </div>
        <Card id="schedules-table-card" className="shadow-sm">
          <CardContent className="p-0">
            <Table id="schedules-table">
              <TableHeader>
                <TableRow>
                  <TableHead id="th-sched-section">Sección</TableHead>
                  <TableHead id="th-sched-day">Día</TableHead>
                  <TableHead id="th-sched-time">Horario</TableHead>
                  <TableHead id="th-sched-subject">Materia</TableHead>
                  <TableHead id="th-sched-room">Aula</TableHead>
                  <TableHead id="th-sched-actions" className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody id="schedules-tbody">
                {schedules.length === 0 ? (
                  <TableRow><TableCell colSpan={6} id="no-schedules" className="text-center text-muted-foreground py-8">No hay horarios</TableCell></TableRow>
                ) : schedules.map(s => {
                  const sec = sections.find(sc => sc.id === s.sectionId);
                  return (
                    <TableRow key={s.id} id={`schedule-row-${s.id}`}>
                      <TableCell id={`sched-section-${s.id}`}>{sec?.name || "—"}</TableCell>
                      <TableCell id={`sched-day-${s.id}`}>{s.day}</TableCell>
                      <TableCell id={`sched-time-${s.id}`}>{s.startTime} - {s.endTime}</TableCell>
                      <TableCell id={`sched-subject-${s.id}`}>{s.subject}</TableCell>
                      <TableCell id={`sched-room-${s.id}`}>{s.room}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button id={`btn-edit-schedule-${s.id}`} variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                        <Button id={`btn-delete-schedule-${s.id}`} variant="ghost" size="icon" className="text-destructive" onClick={() => { deleteSchedule(s.id); refresh(); }}><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent id="schedule-dialog">
            <DialogHeader><DialogTitle id="schedule-dialog-title">{editing ? "Editar Horario" : "Agregar Horario"}</DialogTitle></DialogHeader>
            <form id="schedule-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sched-section-select">Sección</Label>
                <Select value={form.sectionId} onValueChange={v => setForm(f => ({ ...f, sectionId: v }))}>
                  <SelectTrigger id="sched-section-select"><SelectValue placeholder="Seleccionar sección" /></SelectTrigger>
                  <SelectContent>{sections.map(s => <SelectItem key={s.id} id={`sched-opt-section-${s.id}`} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sched-day-select">Día</Label>
                <Select value={form.day} onValueChange={v => setForm(f => ({ ...f, day: v }))}>
                  <SelectTrigger id="sched-day-select"><SelectValue placeholder="Seleccionar día" /></SelectTrigger>
                  <SelectContent>{DAYS.map(d => <SelectItem key={d} id={`sched-opt-day-${d}`} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sched-start">Hora Inicio</Label>
                  <Input id="sched-start" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sched-end">Hora Fin</Label>
                  <Input id="sched-end" type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sched-subject">Materia</Label>
                <Input id="sched-subject" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sched-room">Aula</Label>
                <Input id="sched-room" value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} required />
              </div>
              <DialogFooter>
                <Button id="btn-cancel-schedule" type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button id="btn-save-schedule" type="submit">{editing ? "Guardar" : "Agregar"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
}
