import db from '@adonisjs/lucid/services/db'

export default class StudentService {
  static async create(data: any) {
   
    return await db.table('students').insert(data)
  }
 
  static async findById(id: number) {
    return await db.from('students')
      .where('student_id', id)
      .first()
  }
  static async update(id: number, data: any) {
    return await db.from('students')
      .where('student_id', id)
      .update(data)
      
  }

  static async delete(id: number) {
    await db.from('attendance').where('student_id', id).delete()
    
    return await db.from('students')
      .where('student_id', id)
      .delete()
  }

static async searchByTeacher(filters: any) {
  const query = db
    .from('students')
    .where('teacher_id', filters.teacher_id)

  // 🔍 OPTIONAL SEARCH
  if (filters.search) {
    query.whereRaw(
      'LOWER(student_name) LIKE LOWER(?)',
      [`%${filters.search}%`]
    )
  }

  // 📄 pagination (optional)
   if (filters.isPaginate === 1) {
    const page = filters.page ?? 1
    const limit = filters.limit ?? 5

    const result = await query.paginate(page, limit)

    return result.all() // or result.toJSON().data
  }
  if(filters.isPaginate === 0 || filters.isPaginate === null){
    const page = filters.page ?? null
    const limit = filters.limit ?? null

    if(page !== null|| limit! == null){
      return (`pagination is of no need of 
        ${page} and ${limit}`)
    }
  }
  // 👉 if NO pagination → return all students
  return await query.select('*')
}
}