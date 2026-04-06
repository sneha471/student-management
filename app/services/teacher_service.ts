import db from '@adonisjs/lucid/services/db'

export default class TeacherService {

  static async create(data: any) {
    return db.table('teachers').insert(data)
  }

  static async getAll() {
    return db.from('teachers').select('*')
  }

  static async findById(id: number) {
    return db.from('teachers')
      .where('teacher_id', id)
      .first()
  }

  static async update(id: number, data: any) {
    return db.from('teachers')
      .where('teacher_id', id)
      .update(data)
  }

  static async delete(id: number) {
    return db.from('teachers')
      .where('teacher_id', id)
      .delete()
  }
  
}