/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  profile: {
    index: typeof routes['profile.index']
    results: typeof routes['profile.results']
    filter: typeof routes['profile.filter']
  }
  students: {
    index: typeof routes['students.index']
    store: typeof routes['students.store']
    show: typeof routes['students.show']
    update: typeof routes['students.update']
    destroy: typeof routes['students.destroy']
    getByClass: typeof routes['students.get_by_class']
    searchByTeacher: typeof routes['students.search_by_teacher']
    updates: typeof routes['students.updates']
    destroys: typeof routes['students.destroys']
  }
  addShift: {
    index: typeof routes['add_shift.index']
    store: typeof routes['add_shift.store']
    show: typeof routes['add_shift.show']
    update: typeof routes['add_shift.update']
    destroy: typeof routes['add_shift.destroy']
  }
  schoolTimeManagement: {
    store: typeof routes['school_time_management.store']
    shiftReport: typeof routes['school_time_management.shift_report']
    assignShift: typeof routes['school_time_management.assign_shift']
    update: typeof routes['school_time_management.update']
    destroy: typeof routes['school_time_management.destroy']
  }
  attendance: {
    index: typeof routes['attendance.index']
    update: typeof routes['attendance.update']
    delete: typeof routes['attendance.delete']
    store: typeof routes['attendance.store']
  }
  teachers: {
    index: typeof routes['teachers.index']
    store: typeof routes['teachers.store']
    show: typeof routes['teachers.show']
    update: typeof routes['teachers.update']
    destroy: typeof routes['teachers.destroy']
  }
}
