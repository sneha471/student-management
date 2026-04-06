import db from '@adonisjs/lucid/services/db'

export default class AttendanceService {

  // ── Private Helpers ───────────────────────────────────────
  private static calculateSeconds(time: string): number {
    const [h, m, s] = time.split(':').map(Number)
    return h * 3600 + m * 60 + s
  }


  private static formatTime(seconds: number): string {
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0')
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
    const s = String(seconds % 60).padStart(2, '0')
    return `${h}:${m}:${s}`
  }

static async create({ studentId, teacherId }: { studentId?: number, teacherId?: number }) {

  // ── VALIDATION ────────────────────────────────────────────
  if (!studentId && !teacherId) {
    throw new Error('Provide studentId or teacherId')
  }

  if (studentId && teacherId) {
    throw new Error('Only one allowed (student OR teacher)')
  }

  // ── STEP 1: CHECK SHIFT ASSIGNED BEFORE ANYTHING ─────────
  let schoolId: number | null = null

  if (studentId) {
    const student = await db.from('students')
      .where('student_id', studentId)
      .first()

    if (!student) {
      throw new Error('Student not found')
    }

    if (!student.school_id) {
      throw new Error('No shift assigned to you. Please contact your administrator.')
    }

    schoolId = student.school_id

  } else if (teacherId) {
    const teacher = await db.from('teachers')
      .where('teacher_id', teacherId)
      .first()

    if (!teacher) {
      throw new Error('Teacher not found')
    }

    if (!teacher.school_id) {
      throw new Error('No shift assigned to you. Please contact your administrator.')
    }

    schoolId = teacher.school_id
  }

  // ── STEP 2: VERIFY SCHOOL/SHIFT EXISTS ───────────────────
  const school = await db.from('school')
    .where('id', schoolId!)
    .first()

  if (!school) {
    throw new Error('Shift configuration not found. Please contact your administrator.')
  }

  // ── STEP 3: GET CURRENT TIME AND DATE ────────────────────
  const now  = new Date()
  const time = now.toTimeString().split(' ')[0]   // HH:MM:SS
  const date = now.toISOString().split('T')[0]    // YYYY-MM-DD

  // ── STEP 4: FIND TODAY'S RECORD ──────────────────────────
  const todayRecord = await db
    .from('attendance')
    .where((query) => {
      if (studentId) query.where('student_id', studentId)
      if (teacherId) query.where('teacher_id', teacherId)
    })
    .whereRaw('DATE(checkin_date) = ?', [date])
    .first()

  // ── CHECK-OUT LOGIC ───────────────────────────────────────
  if (todayRecord) {

    if (todayRecord.checkout_time) {
      throw new Error('You have already checked in and checked out today')
    }

    // calculate actual worked seconds using full datetime (overnight support)
    const checkinDateTime  = new Date(`${todayRecord.checkin_date} ${todayRecord.checkin_time}`)
    const checkoutDateTime = new Date(`${date} ${time}`)

    let workedSec = (checkoutDateTime.getTime() - checkinDateTime.getTime()) / 1000
    if (workedSec < 0) workedSec += 24 * 3600

    const loggedHours = this.formatTime(workedSec)

    // ── SHIFT BOUNDARIES ─────────────────────────────────────
    const shiftInSec  = this.calculateSeconds(school.shift_time_in)
    const shiftOutSec = this.calculateSeconds(school.shift_time_out)
    const checkinSec  = this.calculateSeconds(todayRecord.checkin_time)
    const checkoutSec = this.calculateSeconds(time)

    let expectedSec = shiftOutSec - shiftInSec
    if (expectedSec < 0) expectedSec += 24 * 3600

    // ── LATE CHECK-IN (positive = arrived late) ───────────────
    const lateBy = Math.max(0, checkinSec - shiftInSec)

    // ── EARLY CHECKOUT (positive = left early) ────────────────
    const leftEarlyBy = Math.max(0, shiftOutSec - checkoutSec)

    // ── EARLY CHECK-IN (positive = arrived early) ─────────────
    const earlyBy = Math.max(0, shiftInSec - checkinSec)

    // ── LATE CHECKOUT (positive = stayed late) ────────────────
    const lateOutBy = Math.max(0, checkoutSec - shiftOutSec)

    // ── NET BALANCE ───────────────────────────────────────────
    const totalMissingSec  = lateBy + leftEarlyBy
    const totalOvertimeSec = earlyBy + lateOutBy

    // net: negative = undertime, positive = overtime, zero = ontime
    const netSec = totalOvertimeSec - totalMissingSec

    // ── DETERMINE STATUS ──────────────────────────────────────
    let status       = 'ONTIME'
    let balance_time = '00:00:00'

    if (netSec < 0) {
      status       = 'UNDERTIME'
      balance_time = this.formatTime(Math.abs(netSec))
    } else if (netSec > 0) {
      status       = 'OVERTIME'
      balance_time = this.formatTime(netSec)
    }

    // ── SAVE TO DB ────────────────────────────────────────────
    await db.from('attendance')
      .where('id', todayRecord.id)
      .update({
        checkout_time: time,
        checkout_date: date,
        logged_hours:  loggedHours,
        status,
        balance_time,
 
      })

    return {
      action:         'CHECK-OUT',
      message:        'Checked out successfully',
     
      status,
      
   
      
      shift: {
        school_name:    school.name,
        LateBy: lateBy > 0 ? this.formatTime(lateBy) : "00:00:00",
        LeftEarlyBy: leftEarlyBy > 0 ? this.formatTime(leftEarlyBy) : "00:00:00",
        EarlyBy: earlyBy > 0 ? this.formatTime(earlyBy) : "00:00:00",
        LateOutBy: lateOutBy > 0 ? this.formatTime(lateOutBy) : "00:00:00",
        shift_time_out: school.shift_time_out,  
        balance_time,
        loggedHours,
      }
    }
  }

  // ── CHECK-IN LOGIC ────────────────────────────────────────
  const insert = await db.table('attendance').insert({
    student_id:   studentId || null,
    teacher_id:   teacherId || null,
    checkin_time: time,
    checkin_date: date,
  })

  return {
    action:  'CHECK-IN',
    message: 'Checked in successfully',
    id:      insert[0],
    shift: {
      school_name:    school.name,
      shift_time_in:  school.shift_time_in,
  
    }
  }
}

  // ── GET ALL ───────────────────────────────────────────────
static async getAll(filters: any) {
  let query = db.from('attendance').select(
    
    'id',
    db.raw(`COALESCE(checkin_time, '00:00:00') AS checkin_time`),
    db.raw(`COALESCE(checkout_time, '00:00:00') AS checkout_time`),
    db.raw(`DATE_FORMAT(checkin_date, '%Y-%m-%d') AS checkin_date`),
    db.raw(`DATE_FORMAT(checkout_date, '%Y-%m-%d') AS checkout_date`),
    db.raw(`COALESCE(logged_hours, '00:00:00') AS logged_hours`),
    db.raw(`COALESCE(status, 'INCOMPLETE') AS status`),
    db.raw(`COALESCE(balance_time, '00:00:00') AS balance_time`),
    db.raw(`
      CASE
        WHEN student_id IS NOT NULL THEN student_id
        ELSE teacher_id
      END AS user_id
    `),
    db.raw(`
      CASE
        WHEN student_id IS NOT NULL THEN 'STUDENT'
        ELSE 'TEACHER'
      END AS user_type
    `)
  )

  if (filters.student_id) query = query.where('student_id', filters.student_id)
  if (filters.teacher_id) query = query.where('teacher_id', filters.teacher_id)
  if (filters.search) {
    query = query.whereRaw(
      `(student_id LIKE ? OR teacher_id LIKE ?)`,
      [`%${filters.search}%`, `%${filters.search}%`]
    )
  }
  if (filters.date_from) query = query.where('checkin_date', '>=', filters.date_from)
  if (filters.date_to) query = query.where('checkin_date', '<=', filters.date_to)
  if (filters.isPaginate === 1 && filters.page && filters.limit) {
    const offset = (filters.page - 1) * filters.limit
    query = query.limit(filters.limit).offset(offset)
  }

  return await query
}


  // ── GET BY ID ─────────────────────────────────────────────
  static async getById(id: number) {
    return await db.from('attendance').where('id', id).first()
  }

  // ── UPDATE ────────────────────────────────────────────────
static async update(id: number, data: any) {

    if (Object.keys(data).length === 0) {
      throw new Error('No fields provided to update')
    }

    // STEP 1: get current record
    const record = await db.from('attendance').where('id', id).first()

    if (!record) {
      throw new Error('Attendance record not found')
    }

    // STEP 2: merge current record with new incoming data
    const merged = { ...record, ...data }

    // STEP 3: recalculate only if both checkin and checkout exist
    if (
      merged.checkin_time  &&
      merged.checkout_time &&
      merged.checkin_date  &&
      merged.checkout_date
    ) {

      // get school_id from student or teacher
      let schoolId: number | null = null

      if (merged.student_id) {
        const student = await db.from('students')
          .where('student_id', merged.student_id)
          .first()
        schoolId = student?.school_id ?? null
      } else if (merged.teacher_id) {
        const teacher = await db.from('teachers')
          .where('teacher_id', merged.teacher_id)
          .first()
        schoolId = teacher?.school_id ?? null
      }

      // get shift
      const school = await db.from('school')
        .where('id', schoolId ?? 1)
        .first()

      if (!school) {
        throw new Error('School shift configuration not found')
      }

      // calculate actual worked seconds using full datetime for overnight support
      const checkinDateTime  = new Date(`${merged.checkin_date} ${merged.checkin_time}`)
      const checkoutDateTime = new Date(`${merged.checkout_date} ${merged.checkout_time}`)

      let diff = (checkoutDateTime.getTime() - checkinDateTime.getTime()) / 1000
      if (diff < 0) diff += 24 * 3600

      // calculate expected shift seconds
      const shiftInSec  = this.calculateSeconds(school.shift_time_in)
      const shiftOutSec = this.calculateSeconds(school.shift_time_out)

      let expectedSec = shiftOutSec - shiftInSec
      if (expectedSec < 0) expectedSec += 24 * 3600

      // determine status and balance_time
      if (diff > expectedSec) {
        data.status       = 'OVERTIME'
        data.balance_time = this.formatTime(diff - expectedSec)
      } else if (diff < expectedSec) {
        data.status       = 'UNDERTIME'
        data.balance_time = this.formatTime(expectedSec - diff)
      } else {
        data.status       = 'ONTIME'
        data.balance_time = '00:00:00'
      }

      // recalculate logged_hours
      data.logged_hours = this.formatTime(diff)
    }

    // STEP 4: save to DB
    await db.from('attendance').where('id', id).update(data)

    // STEP 5: return updated record from DB
    const updated = await db.from('attendance').where('id', id).first()

    return {
      message:      'Attendance updated successfully',
      status:       updated.status,
      balance_time: updated.balance_time,
      logged_hours: updated.logged_hours,
      data:         updated,
    }
  }
  // ── DELETE ────────────────────────────────────────────────
 static async delete(id: number, data: { student_id?: number, teacher_id?: number } = {}) {

    if (!id) {
      throw new Error('Attendance id is required')
    }

    if (data.student_id !== undefined && data.teacher_id !== undefined) {
      throw new Error('Only one allowed (student OR teacher)')
    }

    if (data.student_id !== undefined) data.student_id = Number(data.student_id)
    if (data.teacher_id !== undefined) data.teacher_id = Number(data.teacher_id)

    let query = db.from('attendance').where('id', id)

    if (data.student_id !== undefined) query = query.where('student_id', data.student_id)
    if (data.teacher_id !== undefined) query = query.where('teacher_id', data.teacher_id)

    const deleted = await query.del()

    if (!deleted) {
      throw new Error('No attendance record found or deletion conditions not met')
    }

    return {
      message: 'Attendance deleted successfully',
      deleted,
    }
  }
}