import db from '@adonisjs/lucid/services/db'

export default class SchoolTimeService {

  // CREATE
  static async create(data: any) {
  const result = await db.table('school').insert(data)

  const id = result[0] || result // handle both cases

  const record = await db.from('school').where('id', id).first()

  return record 
}

static async search(filters: any) {
  let query = db.from('school').select('*')

  // 🔍 Filter by ID
  if (filters.id) {
    query = query.where('id', filters.id)
  }

  // 🔍 Filter by Name (partial search)
  if (filters.name) {
    query = query.where('name', 'like', `%${filters.name}%`)
  }

  return await query
}
// app/services/school_time_service.ts

static async getAttendanceWithShift(filters: any = {}) {
  const {
    student_id,
    teacher_id,
    search,
    status,
    date_from,
    date_to,
    isPaginate,
    page = 1,
    limit = 5,
  } = filters

  const conditions: string[] = []
  const bindings: any[] = []

  if (student_id) {
    conditions.push('a.student_id = ?')
    bindings.push(student_id)
  }

  if (teacher_id) {
    conditions.push('a.teacher_id = ?')
    bindings.push(teacher_id)
  }

  if (date_from) {
    conditions.push('a.checkin_date >= ?')
    bindings.push(date_from)
  }

  if (date_to) {
    conditions.push('a.checkin_date <= ?')
    bindings.push(date_to)
  }

 if (search) {
  // check if search is a number (could be an ID)
  const isNumber = !isNaN(Number(search))

  if (isNumber) {
    // search by student_id or teacher_id
    conditions.push('(a.student_id = ? OR a.teacher_id = ?)')
    bindings.push(Number(search), Number(search))
  } else if (search.match(/^\d{4}-\d{2}-\d{2}$/)) {
    // search is a date (e.g. 2024-01-15)
    conditions.push('a.checkin_date = ?')
    bindings.push(search)
  } else if (search.includes('to')) {
    // search is a date range (e.g. "2024-01-01 to 2024-01-31")
    const [from, to] = search.split('to').map((d: string) => d.trim())
    conditions.push('a.checkin_date >= ? AND a.checkin_date <= ?')
    bindings.push(from, to)
  } else {
    // search by name
    conditions.push('(s.student_name LIKE ? OR t.teacher_name LIKE ?)')
    bindings.push(`%${search}%`, `%${search}%`)
  }
}

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const coreSql = `
    SELECT 
      a.id,
      COALESCE(a.checkin_time, '00:00:00')        AS checkin_time,
      COALESCE(a.checkout_time, '00:00:00')        AS checkout_time,
      COALESCE(a.checkin_date, '0000-00-00')       AS checkin_date,
      COALESCE(a.checkout_date, '0000-00-00')      AS checkout_date,
      COALESCE(a.logged_hours, '00:00:00')         AS logged_hours,

      CASE WHEN a.student_id IS NOT NULL THEN 'STUDENT' ELSE 'TEACHER' END AS user_type,

      COALESCE(
        CASE WHEN a.student_id IS NOT NULL THEN s.student_name ELSE t.teacher_name END,
        'Unknown'
      ) AS user_name,

      COALESCE(
        CASE WHEN a.student_id IS NOT NULL THEN a.student_id ELSE a.teacher_id END,
        0
      ) AS user_id,

      COALESCE(sc.id,              sc_default.id,           0)            AS school_id,
      COALESCE(sc.name,            sc_default.name,         'No Shift')   AS shift_name,
      COALESCE(sc.shift_time_in,   sc_default.shift_time_in,  '00:00:00') AS shift_time_in,
      COALESCE(sc.shift_time_out,  sc_default.shift_time_out, '00:00:00') AS shift_time_out,

      -- expected hours (null if shift not found)
      COALESCE(
        TIMEDIFF(
          COALESCE(sc.shift_time_out, sc_default.shift_time_out),
          COALESCE(sc.shift_time_in,  sc_default.shift_time_in)
        ),
        '00:00:00'
      ) AS expected_hours,

      -- actual hours (null if checkout_time is missing)
      COALESCE(
        TIMEDIFF(
          CONCAT(a.checkout_date, ' ', a.checkout_time),
          CONCAT(a.checkin_date,  ' ', a.checkin_time)
        ),
        '00:00:00'
      ) AS actual_hours,

      CASE 
        WHEN a.checkout_time IS NULL THEN 'INCOMPLETE'
        WHEN TIMEDIFF(CONCAT(a.checkout_date,' ',a.checkout_time), CONCAT(a.checkin_date,' ',a.checkin_time))
           > TIMEDIFF(COALESCE(sc.shift_time_out, sc_default.shift_time_out), COALESCE(sc.shift_time_in, sc_default.shift_time_in))
        THEN 'OVERTIME'
        WHEN TIMEDIFF(CONCAT(a.checkout_date,' ',a.checkout_time), CONCAT(a.checkin_date,' ',a.checkin_time))
           < TIMEDIFF(COALESCE(sc.shift_time_out, sc_default.shift_time_out), COALESCE(sc.shift_time_in, sc_default.shift_time_in))
        THEN 'UNDERTIME'
        ELSE 'ONTIME'
      END AS status,

      -- overtime_duration (null if no overtime)
      COALESCE(
        CASE 
          WHEN a.checkout_time IS NOT NULL
            AND TIMEDIFF(CONCAT(a.checkout_date,' ',a.checkout_time), CONCAT(a.checkin_date,' ',a.checkin_time))
              > TIMEDIFF(COALESCE(sc.shift_time_out, sc_default.shift_time_out), COALESCE(sc.shift_time_in, sc_default.shift_time_in))
          THEN TIMEDIFF(
            TIMEDIFF(CONCAT(a.checkout_date,' ',a.checkout_time), CONCAT(a.checkin_date,' ',a.checkin_time)),
            TIMEDIFF(COALESCE(sc.shift_time_out, sc_default.shift_time_out), COALESCE(sc.shift_time_in, sc_default.shift_time_in))
          )
          ELSE '00:00:00'
        END,
        '00:00:00'
      ) AS overtime_duration,

      -- undertime_duration (null if no undertime)
      COALESCE(
        CASE 
          WHEN a.checkout_time IS NOT NULL
            AND TIMEDIFF(CONCAT(a.checkout_date,' ',a.checkout_time), CONCAT(a.checkin_date,' ',a.checkin_time))
              < TIMEDIFF(COALESCE(sc.shift_time_out, sc_default.shift_time_out), COALESCE(sc.shift_time_in, sc_default.shift_time_in))
          THEN TIMEDIFF(
            TIMEDIFF(COALESCE(sc.shift_time_out, sc_default.shift_time_out), COALESCE(sc.shift_time_in, sc_default.shift_time_in)),
            TIMEDIFF(CONCAT(a.checkout_date,' ',a.checkout_time), CONCAT(a.checkin_date,' ',a.checkin_time))
          )
          ELSE '00:00:00'
        END,
        '00:00:00'
      ) AS undertime_duration

    FROM attendance a
    LEFT JOIN students s        ON a.student_id = s.student_id
    LEFT JOIN teachers t        ON a.teacher_id = t.teacher_id
    LEFT JOIN school sc         ON sc.id = COALESCE(s.school_id, t.school_id)
    LEFT JOIN school sc_default ON sc_default.id = 1
    ${whereClause}
  `

  let finalSql = `SELECT * FROM (${coreSql}) AS shift_report`
  const finalBindings = [...bindings]

  if (status) {
    finalSql += ` WHERE status = ?`
    finalBindings.push(status)
  }

  if (isPaginate === 1) {
    const offset = (page - 1) * limit

    const countResult = await db.rawQuery(
      `SELECT COUNT(*) as total FROM (${finalSql}) AS counted`,
      finalBindings
    )
    const total = countResult[0][0].total

    const dataResult = await db.rawQuery(
      `${finalSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...finalBindings, limit, offset]
    )

    return {
      total,
      data: dataResult[0],
    }
  }

  const dataResult = await db.rawQuery(
    `${finalSql} ORDER BY id DESC`,
    finalBindings
  )

  return { data: dataResult[0] }
}

// Get all
static async getAll() {
  return await db.from('school').select('*')
}
// assign shift to user
static async assignShift(data: any) {
  const { student_id, teacher_id, school_id } = data

  // ✅ Check if school_id exists first
  const school = await db.from('school').where('id', school_id).first()

  if (!school) {
    throw new Error(`Shift with id ${school_id} does not exist`)
  }

  let updated = false

  if (student_id) {
    // ✅ Check if student exists
    const student = await db.from('students').where('student_id', student_id).first()
    if (!student) {
      throw new Error(`Student with id ${student_id} does not exist`)
    }

    await db.from('students')
      .where('student_id', student_id)
      .update({ school_id })

    updated = true
  }

  if (teacher_id) {
    // ✅ Check if teacher exists
    const teacher = await db.from('teachers').where('teacher_id', teacher_id).first()
    if (!teacher) {
      throw new Error(`Teacher with id ${teacher_id} does not exist`)
    }

    await db.from('teachers')
      .where('teacher_id', teacher_id)
      .update({ school_id })

    updated = true
  }

  if (!updated) {
    throw new Error('No student_id or teacher_id provided')
  }

  return { message: 'Shift assigned successfully' }
}
  // UPDATE
 // ── UPDATE ────────────────────────────────────────────────
 static async update(id: number, data: {
  name?: string
  shift_time_in?: string
  shift_time_out?: string
}) {
  // check school exists
  const school = await db.from('school').where('id', id).first()

  if (!school) {
    throw new Error('School not found')
  }

  // nothing to update
  if (Object.keys(data).length === 0) {
    throw new Error('No fields provided to update')
  }

  // if shift times are being updated, check if shift is already assigned
  const isUpdatingShift = data.shift_time_in !== undefined || data.shift_time_out !== undefined

  if (isUpdatingShift) {
    const assignedTeacher = await db.from('teachers').where('school_id', id).first()
    const assignedStudent = await db.from('students').where('school_id', id).first()

    if (assignedTeacher || assignedStudent) {
      throw new Error('Shift times cannot be updated because this shift is already assigned to teachers or students')
    }
  }

  // merge current with new to validate time logic
  const merged = {
    shift_time_in:  data.shift_time_in  ?? school.shift_time_in,
    shift_time_out: data.shift_time_out ?? school.shift_time_out,
  }

  // validate shift_time_out is after shift_time_in
  if (merged.shift_time_in >= merged.shift_time_out) {
    throw new Error('shift_time_in must be smaller than shift_time_out')
  }

  // check duplicate name if name is being updated
  if (data.name) {
    const existing = await db.from('school')
      .whereRaw('LOWER(name) = ?', [data.name.toLowerCase()])
      .whereNot('id', id)
      .first()

    if (existing) {
      throw new Error(`School with name '${data.name}' already exists`)
    }
  }

  await db.from('school').where('id', id).update(data)

  const updated = await db.from('school').where('id', id).first()

  return {
    message: 'School updated successfully',
    data: updated,
  }
}

  // DELETE
static async delete(id: number) {
  return await db.transaction(async (trx) => {
    // 1. Find school
    const school = await trx.from('school').where('id', id).first()
    

    if (!school) {
      throw new Error('School not found')
    }

    // 2. Block deletion if any teachers are assigned
    const teacherCount = await trx
      .from('teachers')
      .where('school_id', id)
      .count('teacher_id as total')
      .first()

    if (Number(teacherCount?.total) > 0) {
      throw new Error(
        'Cannot delete school: teachers are assigned to this school.'
      )
    }

    // 3. Block deletion if any students are assigned
    const studentCount = await trx
      .from('students')
      .where('school_id', id)
      .count('student_id as total')
      .first()

    if (Number(studentCount?.total) > 0) {
      throw new Error(
        'Cannot delete school: students are assigned to this school.'
      )
    }

    // 4. Delete the school (safe — no dependencies)
    await trx.from('school').where('id', id).delete()

    return {
      message: 'School deleted successfully',
      deleted: school,
    }
  })
}} 