/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'profile.index': {
    methods: ["POST"],
    pattern: '/',
    tokens: [{"old":"/","type":0,"val":"/","end":""}],
    types: placeholder as Registry['profile.index']['types'],
  },
  'students.index': {
    methods: ["GET","HEAD"],
    pattern: '/students',
    tokens: [{"old":"/students","type":0,"val":"students","end":""}],
    types: placeholder as Registry['students.index']['types'],
  },
  'students.store': {
    methods: ["POST"],
    pattern: '/students',
    tokens: [{"old":"/students","type":0,"val":"students","end":""}],
    types: placeholder as Registry['students.store']['types'],
  },
  'students.show': {
    methods: ["GET","HEAD"],
    pattern: '/students/:id',
    tokens: [{"old":"/students/:id","type":0,"val":"students","end":""},{"old":"/students/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['students.show']['types'],
  },
  'students.update': {
    methods: ["PUT","PATCH"],
    pattern: '/students/:id',
    tokens: [{"old":"/students/:id","type":0,"val":"students","end":""},{"old":"/students/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['students.update']['types'],
  },
  'students.destroy': {
    methods: ["DELETE"],
    pattern: '/students/:id',
    tokens: [{"old":"/students/:id","type":0,"val":"students","end":""},{"old":"/students/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['students.destroy']['types'],
  },
  'add_shift.index': {
    methods: ["GET","HEAD"],
    pattern: '/addShift',
    tokens: [{"old":"/addShift","type":0,"val":"addShift","end":""}],
    types: placeholder as Registry['add_shift.index']['types'],
  },
  'add_shift.store': {
    methods: ["POST"],
    pattern: '/addShift',
    tokens: [{"old":"/addShift","type":0,"val":"addShift","end":""}],
    types: placeholder as Registry['add_shift.store']['types'],
  },
  'add_shift.show': {
    methods: ["GET","HEAD"],
    pattern: '/addShift/:id',
    tokens: [{"old":"/addShift/:id","type":0,"val":"addShift","end":""},{"old":"/addShift/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['add_shift.show']['types'],
  },
  'add_shift.update': {
    methods: ["PUT","PATCH"],
    pattern: '/addShift/:id',
    tokens: [{"old":"/addShift/:id","type":0,"val":"addShift","end":""},{"old":"/addShift/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['add_shift.update']['types'],
  },
  'add_shift.destroy': {
    methods: ["DELETE"],
    pattern: '/addShift/:id',
    tokens: [{"old":"/addShift/:id","type":0,"val":"addShift","end":""},{"old":"/addShift/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['add_shift.destroy']['types'],
  },
  'school_time_management.store': {
    methods: ["POST"],
    pattern: '/addSchoolShift',
    tokens: [{"old":"/addSchoolShift","type":0,"val":"addSchoolShift","end":""}],
    types: placeholder as Registry['school_time_management.store']['types'],
  },
  'school_time_management.shift_report': {
    methods: ["POST"],
    pattern: '/assigned_shift_list',
    tokens: [{"old":"/assigned_shift_list","type":0,"val":"assigned_shift_list","end":""}],
    types: placeholder as Registry['school_time_management.shift_report']['types'],
  },
  'school_time_management.assign_shift': {
    methods: ["POST"],
    pattern: '/assign_shift_user',
    tokens: [{"old":"/assign_shift_user","type":0,"val":"assign_shift_user","end":""}],
    types: placeholder as Registry['school_time_management.assign_shift']['types'],
  },
  'school_time_management.update': {
    methods: ["PUT"],
    pattern: '/update_school_shift',
    tokens: [{"old":"/update_school_shift","type":0,"val":"update_school_shift","end":""}],
    types: placeholder as Registry['school_time_management.update']['types'],
  },
  'school_time_management.destroy': {
    methods: ["DELETE"],
    pattern: '/delete_school_shift',
    tokens: [{"old":"/delete_school_shift","type":0,"val":"delete_school_shift","end":""}],
    types: placeholder as Registry['school_time_management.destroy']['types'],
  },
  'students.get_by_class': {
    methods: ["POST"],
    pattern: '/students/class',
    tokens: [{"old":"/students/class","type":0,"val":"students","end":""},{"old":"/students/class","type":0,"val":"class","end":""}],
    types: placeholder as Registry['students.get_by_class']['types'],
  },
  'students.search_by_teacher': {
    methods: ["POST"],
    pattern: '/students/search-by-teacher',
    tokens: [{"old":"/students/search-by-teacher","type":0,"val":"students","end":""},{"old":"/students/search-by-teacher","type":0,"val":"search-by-teacher","end":""}],
    types: placeholder as Registry['students.search_by_teacher']['types'],
  },
  'students.updates': {
    methods: ["POST"],
    pattern: '/student/update',
    tokens: [{"old":"/student/update","type":0,"val":"student","end":""},{"old":"/student/update","type":0,"val":"update","end":""}],
    types: placeholder as Registry['students.updates']['types'],
  },
  'students.destroys': {
    methods: ["DELETE"],
    pattern: '/student/delete',
    tokens: [{"old":"/student/delete","type":0,"val":"student","end":""},{"old":"/student/delete","type":0,"val":"delete","end":""}],
    types: placeholder as Registry['students.destroys']['types'],
  },
  'attendance.index': {
    methods: ["POST"],
    pattern: '/attendances/search',
    tokens: [{"old":"/attendances/search","type":0,"val":"attendances","end":""},{"old":"/attendances/search","type":0,"val":"search","end":""}],
    types: placeholder as Registry['attendance.index']['types'],
  },
  'attendance.update': {
    methods: ["PUT"],
    pattern: '/attendances/update',
    tokens: [{"old":"/attendances/update","type":0,"val":"attendances","end":""},{"old":"/attendances/update","type":0,"val":"update","end":""}],
    types: placeholder as Registry['attendance.update']['types'],
  },
  'attendance.delete': {
    methods: ["DELETE"],
    pattern: '/attendances/delete',
    tokens: [{"old":"/attendances/delete","type":0,"val":"attendances","end":""},{"old":"/attendances/delete","type":0,"val":"delete","end":""}],
    types: placeholder as Registry['attendance.delete']['types'],
  },
  'attendance.store': {
    methods: ["POST"],
    pattern: '/attendances/checkin-checkout',
    tokens: [{"old":"/attendances/checkin-checkout","type":0,"val":"attendances","end":""},{"old":"/attendances/checkin-checkout","type":0,"val":"checkin-checkout","end":""}],
    types: placeholder as Registry['attendance.store']['types'],
  },
  'profile.results': {
    methods: ["GET","HEAD"],
    pattern: '/students/results',
    tokens: [{"old":"/students/results","type":0,"val":"students","end":""},{"old":"/students/results","type":0,"val":"results","end":""}],
    types: placeholder as Registry['profile.results']['types'],
  },
  'profile.filter': {
    methods: ["GET","HEAD"],
    pattern: '/students/search',
    tokens: [{"old":"/students/search","type":0,"val":"students","end":""},{"old":"/students/search","type":0,"val":"search","end":""}],
    types: placeholder as Registry['profile.filter']['types'],
  },
  'teachers.index': {
    methods: ["GET","HEAD"],
    pattern: '/teachers',
    tokens: [{"old":"/teachers","type":0,"val":"teachers","end":""}],
    types: placeholder as Registry['teachers.index']['types'],
  },
  'teachers.store': {
    methods: ["POST"],
    pattern: '/teachers',
    tokens: [{"old":"/teachers","type":0,"val":"teachers","end":""}],
    types: placeholder as Registry['teachers.store']['types'],
  },
  'teachers.show': {
    methods: ["GET","HEAD"],
    pattern: '/teachers/:id',
    tokens: [{"old":"/teachers/:id","type":0,"val":"teachers","end":""},{"old":"/teachers/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['teachers.show']['types'],
  },
  'teachers.update': {
    methods: ["PUT","PATCH"],
    pattern: '/teachers/:id',
    tokens: [{"old":"/teachers/:id","type":0,"val":"teachers","end":""},{"old":"/teachers/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['teachers.update']['types'],
  },
  'teachers.destroy': {
    methods: ["DELETE"],
    pattern: '/teachers/:id',
    tokens: [{"old":"/teachers/:id","type":0,"val":"teachers","end":""},{"old":"/teachers/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['teachers.destroy']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
