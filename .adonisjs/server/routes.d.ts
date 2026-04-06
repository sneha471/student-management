import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'profile.index': { paramsTuple?: []; params?: {} }
    'students.index': { paramsTuple?: []; params?: {} }
    'students.store': { paramsTuple?: []; params?: {} }
    'students.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'students.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.index': { paramsTuple?: []; params?: {} }
    'add_shift.store': { paramsTuple?: []; params?: {} }
    'add_shift.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'school_time_management.store': { paramsTuple?: []; params?: {} }
    'school_time_management.shift_report': { paramsTuple?: []; params?: {} }
    'school_time_management.assign_shift': { paramsTuple?: []; params?: {} }
    'school_time_management.update': { paramsTuple?: []; params?: {} }
    'school_time_management.destroy': { paramsTuple?: []; params?: {} }
    'students.get_by_class': { paramsTuple?: []; params?: {} }
    'students.search_by_teacher': { paramsTuple?: []; params?: {} }
    'students.updates': { paramsTuple?: []; params?: {} }
    'students.destroys': { paramsTuple?: []; params?: {} }
    'attendance.index': { paramsTuple?: []; params?: {} }
    'attendance.update': { paramsTuple?: []; params?: {} }
    'attendance.delete': { paramsTuple?: []; params?: {} }
    'attendance.store': { paramsTuple?: []; params?: {} }
    'profile.results': { paramsTuple?: []; params?: {} }
    'profile.filter': { paramsTuple?: []; params?: {} }
    'teachers.index': { paramsTuple?: []; params?: {} }
    'teachers.store': { paramsTuple?: []; params?: {} }
    'teachers.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teachers.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teachers.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'profile.index': { paramsTuple?: []; params?: {} }
    'students.store': { paramsTuple?: []; params?: {} }
    'add_shift.store': { paramsTuple?: []; params?: {} }
    'school_time_management.store': { paramsTuple?: []; params?: {} }
    'school_time_management.shift_report': { paramsTuple?: []; params?: {} }
    'school_time_management.assign_shift': { paramsTuple?: []; params?: {} }
    'students.get_by_class': { paramsTuple?: []; params?: {} }
    'students.search_by_teacher': { paramsTuple?: []; params?: {} }
    'students.updates': { paramsTuple?: []; params?: {} }
    'attendance.index': { paramsTuple?: []; params?: {} }
    'attendance.store': { paramsTuple?: []; params?: {} }
    'teachers.store': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'students.index': { paramsTuple?: []; params?: {} }
    'students.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.index': { paramsTuple?: []; params?: {} }
    'add_shift.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'profile.results': { paramsTuple?: []; params?: {} }
    'profile.filter': { paramsTuple?: []; params?: {} }
    'teachers.index': { paramsTuple?: []; params?: {} }
    'teachers.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'students.index': { paramsTuple?: []; params?: {} }
    'students.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.index': { paramsTuple?: []; params?: {} }
    'add_shift.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'profile.results': { paramsTuple?: []; params?: {} }
    'profile.filter': { paramsTuple?: []; params?: {} }
    'teachers.index': { paramsTuple?: []; params?: {} }
    'teachers.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'students.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'school_time_management.update': { paramsTuple?: []; params?: {} }
    'attendance.update': { paramsTuple?: []; params?: {} }
    'teachers.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'students.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'teachers.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'students.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add_shift.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'school_time_management.destroy': { paramsTuple?: []; params?: {} }
    'students.destroys': { paramsTuple?: []; params?: {} }
    'attendance.delete': { paramsTuple?: []; params?: {} }
    'teachers.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}