export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  matricula: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface Section {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface SectionAssignment {
  id: string;
  studentId: string;
  sectionId: string;
}

export interface Schedule {
  id: string;
  sectionId: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  room: string;
}

export interface Task {
  id: string;
  sectionId: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
}

export type AssignmentChange = "added" | "updated" | "unchanged" | "invalid";

const STORE_EVENT = "cm:data-changed";

function generateId(): string {
  return crypto.randomUUID();
}

function load<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch { return []; }
}

function save<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function normalizeText(value: string) {
  return value.trim().toLowerCase();
}

function sanitizeStudent(input: Omit<Student, "id" | "createdAt">): Omit<Student, "id" | "createdAt"> {
  return {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    matricula: input.matricula.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
  };
}

function sanitizeSection(input: Omit<Section, "id" | "createdAt">): Omit<Section, "id" | "createdAt"> {
  return {
    name: input.name.trim(),
    description: input.description.trim(),
  };
}

function sanitizeTask(input: Omit<Task, "id" | "createdAt">): Omit<Task, "id" | "createdAt"> {
  return {
    sectionId: input.sectionId.trim(),
    title: input.title.trim(),
    description: input.description.trim(),
    dueDate: input.dueDate.trim(),
  };
}

function isValidStudent(input: Omit<Student, "id" | "createdAt">) {
  return Boolean(input.firstName && input.lastName && input.matricula && input.email);
}

function toStudent(raw: Partial<Student>): Student {
  return {
    id: raw.id ?? generateId(),
    firstName: raw.firstName ?? "",
    lastName: raw.lastName ?? "",
    matricula: (raw as Student).matricula ?? "",
    email: raw.email ?? "",
    phone: raw.phone ?? "",
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

export const subscribeStore = (listener: () => void) => {
  if (typeof window === "undefined") {
    return () => { };
  }

  window.addEventListener(STORE_EVENT, listener);
  window.addEventListener("storage", listener);

  return () => {
    window.removeEventListener(STORE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
};

// Students
export const getStudents = () => load<Partial<Student>>("cm_students").map(toStudent);
export const addStudent = (s: Omit<Student, "id" | "createdAt">) => {
  const payload = sanitizeStudent(s);
  if (!isValidStudent(payload)) {
    return null;
  }

  const list = getStudents();
  if (list.some(student => normalizeText(student.matricula) === normalizeText(payload.matricula))) {
    return null;
  }

  const item: Student = { ...payload, id: generateId(), createdAt: new Date().toISOString() };
  list.push(item);
  save("cm_students", list);
  return item;
};
export const updateStudent = (id: string, s: Partial<Student>) => {
  const list = getStudents();
  const current = list.find(item => item.id === id);
  if (!current) {
    return false;
  }

  const next = sanitizeStudent({
    firstName: s.firstName ?? current.firstName,
    lastName: s.lastName ?? current.lastName,
    matricula: s.matricula ?? current.matricula,
    email: s.email ?? current.email,
    phone: s.phone ?? current.phone,
  });

  if (!isValidStudent(next)) {
    return false;
  }

  if (list.some(item => item.id !== id && normalizeText(item.matricula) === normalizeText(next.matricula))) {
    return false;
  }

  const updatedList = list.map(item => item.id === id ? { ...item, ...next } : item);
  save("cm_students", updatedList);
  return true;
};
export const deleteStudent = (id: string) => {
  save("cm_students", getStudents().filter(i => i.id !== id));
  save("cm_assignments", getAssignments().filter(a => a.studentId !== id));
};

// Sections
export const getSections = () => load<Section>("cm_sections");
export const addSection = (s: Omit<Section, "id" | "createdAt">) => {
  const payload = sanitizeSection(s);
  if (!payload.name) {
    return null;
  }

  const list = getSections();
  if (list.some(section => normalizeText(section.name) === normalizeText(payload.name))) {
    return null;
  }

  const item: Section = { ...payload, id: generateId(), createdAt: new Date().toISOString() };
  list.push(item);
  save("cm_sections", list);
  return item;
};
export const updateSection = (id: string, s: Partial<Section>) => {
  const list = getSections();
  const current = list.find(item => item.id === id);
  if (!current) {
    return false;
  }

  const next = sanitizeSection({
    name: s.name ?? current.name,
    description: s.description ?? current.description,
  });

  if (!next.name) {
    return false;
  }

  if (list.some(item => item.id !== id && normalizeText(item.name) === normalizeText(next.name))) {
    return false;
  }

  const updatedList = list.map(item => item.id === id ? { ...item, ...next } : item);
  save("cm_sections", updatedList);
  return true;
};
export const deleteSection = (id: string) => {
  save("cm_sections", getSections().filter(i => i.id !== id));
  save("cm_assignments", getAssignments().filter(a => a.sectionId !== id));
  save("cm_schedules", getSchedules().filter(s => s.sectionId !== id));
  save("cm_tasks", getTasks().filter(t => t.sectionId !== id));
};

// Assignments
export const getAssignments = () => {
  const list = load<SectionAssignment>("cm_assignments");
  const uniqueByStudent = new Map<string, SectionAssignment>();

  list.forEach(item => {
    if (!item.studentId || !item.sectionId) {
      return;
    }
    uniqueByStudent.set(item.studentId, item);
  });

  return Array.from(uniqueByStudent.values());
};
export const addAssignment = (studentId: string, sectionId: string): AssignmentChange => {
  const cleanStudentId = studentId.trim();
  const cleanSectionId = sectionId.trim();

  if (!cleanStudentId || !cleanSectionId) {
    return "invalid";
  }

  const list = getAssignments();
  const current = list.find(item => item.studentId === cleanStudentId);

  if (current && current.sectionId === cleanSectionId) {
    return "unchanged";
  }

  const remaining = list.filter(item => item.studentId !== cleanStudentId);

  remaining.push({
    id: current?.id ?? generateId(),
    studentId: cleanStudentId,
    sectionId: cleanSectionId,
  });

  save("cm_assignments", remaining);
  return current ? "updated" : "added";
};
export const addAssignmentsToSection = (sectionId: string, studentIds: string[]) => {
  const uniqueStudentIds = Array.from(new Set(studentIds.map(value => value.trim()).filter(Boolean)));
  let changed = 0;

  uniqueStudentIds.forEach(studentId => {
    const outcome = addAssignment(studentId, sectionId);
    if (outcome === "added" || outcome === "updated") {
      changed += 1;
    }
  });

  return changed;
};
export const removeAssignment = (id: string) => {
  save("cm_assignments", getAssignments().filter(a => a.id !== id));
};

// Schedules
export const getSchedules = () => load<Schedule>("cm_schedules");
export const addSchedule = (s: Omit<Schedule, "id">) => {
  const list = getSchedules();
  const item: Schedule = { ...s, id: generateId() };
  list.push(item);
  save("cm_schedules", list);
  return item;
};
export const updateSchedule = (id: string, s: Partial<Schedule>) => {
  const list = getSchedules().map(i => i.id === id ? { ...i, ...s } : i);
  save("cm_schedules", list);
};
export const deleteSchedule = (id: string) => {
  save("cm_schedules", getSchedules().filter(i => i.id !== id));
};

// Tasks
export const getTasks = () => load<Task>("cm_tasks");
export const addTask = (t: Omit<Task, "id" | "createdAt">) => {
  const payload = sanitizeTask(t);
  if (!payload.sectionId || !payload.title || !payload.dueDate) {
    return null;
  }

  const list = getTasks();
  const item: Task = { ...payload, id: generateId(), createdAt: new Date().toISOString() };
  list.push(item);
  save("cm_tasks", list);
  return item;
};
export const updateTask = (id: string, t: Partial<Task>) => {
  const list = getTasks();
  const current = list.find(item => item.id === id);
  if (!current) {
    return false;
  }

  const next = sanitizeTask({
    sectionId: t.sectionId ?? current.sectionId,
    title: t.title ?? current.title,
    description: t.description ?? current.description,
    dueDate: t.dueDate ?? current.dueDate,
  });

  if (!next.sectionId || !next.title || !next.dueDate) {
    return false;
  }

  const updatedList = list.map(item => item.id === id ? { ...item, ...next } : item);
  save("cm_tasks", updatedList);
  return true;
};
export const deleteTask = (id: string) => {
  save("cm_tasks", getTasks().filter(i => i.id !== id));
};

// Auth
export const login = (user: string, pass: string): boolean => {
  if (user === "admin" && pass === "admin123") {
    localStorage.setItem("cm_auth", "true");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(STORE_EVENT));
    }
    return true;
  }
  return false;
};
export const logout = () => {
  localStorage.removeItem("cm_auth");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
};
export const isAuthenticated = () => localStorage.getItem("cm_auth") === "true";
