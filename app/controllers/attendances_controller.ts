import AttendanceService from '#services/attendance_service'

import { HttpContext } from '@adonisjs/core/http'

export default class AttendanceController {
  // POST /attendances
  async index({ request, response }: HttpContext) {
    try {
      const allowedKeys = [ 'search',  'time_in','time_out','status', 'isPaginate', 'limit', 'page',"name"]
const body = request.body()

const receivedKeys = Object.keys(body).filter(key =>
  body[key] !== null && body[key] !== undefined && body[key] !== ''
)

const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

if (invalidKeys.length > 0) {
  const suggestions = invalidKeys.map((wrongKey) => {
    // find closest allowed key by checking common characters
    const closest = allowedKeys.reduce((best, allowed) => {
      const commonChars = [...wrongKey.toLowerCase()].filter(c =>
        allowed.toLowerCase().includes(c)
      ).length
      const score = commonChars / Math.max(wrongKey.length, allowed.length)
      return score > best.score ? { key: allowed, score } : best
    }, { key: '', score: 0 })

    return closest.score > 0.4
      ? `${wrongKey} did you mean ${closest.key}`
      : `${wrongKey} is not an allowed field`
  })

  return response.badRequest({
    message: 'Invalid field(s) found',
    errors: suggestions
  })
}
      // Get filters from POST body
      const { student_id, teacher_id, search, date_from, date_to } = request.body()

      // Validate at least one ID exists

      const isPaginate = Number(request.input('isPaginate', 0))
      const filters: any = {
        student_id,
        teacher_id,
        search,
        isPaginate,
      }

      if (isPaginate === 1) {
        filters.page = Number(request.input('page', 1))
        filters.limit = Number(request.input('limit', 5))
      } else {
        // optional: block misuse
        if (request.input('page') || request.input('limit')) {
          return {
            message: 'Pagination is OFF. page and limit are not allowed.',
          }
        }
      }
      // Optional: date filters
      if (date_from) filters.date_from = date_from
      if (date_to) filters.date_to = date_to

      const data = await AttendanceService.getAll(filters)
      return response.ok(data)
    } catch (error) {
      console.error(error)
      return response.internalServerError({ message: 'Error fetching attendance', error })
    }
  }

  async store({ request, response }: HttpContext) {
    try {
      const { studentId, teacherId } = request.body()

      const data = await AttendanceService.create({ studentId, teacherId })

      return response.ok(data)
    }catch (error) {
      const err = error as Error
    return response.badRequest({ 
      message: err.message  // ✅ this will return the exact validation message
    })
  }
  }

  async show({ params, response }: HttpContext) {
    const data = await AttendanceService.getById(params.id)
    return response.ok(data)
  }

  async update({ request, response }: HttpContext) {
  try {
    const {
      id,
      student_id,
      teacher_id,
      checkin_time,
      checkout_time,
      checkin_date,
      checkout_date,
      logged_hours,
    } = request.body()

    // STEP 1: validate id
    if (!id) {
      console.log(request.all())
      return response.badRequest({ message: 'Attendance id is required' })
    }

    // STEP 2: enforce only one of student_id or teacher_id
    if (student_id !== undefined && teacher_id !== undefined) {
      return response.badRequest({ message: 'Only one allowed (student OR teacher)' })
    }

    const updateData: any = {}

    // STEP 3: safely convert IDs — empty string becomes null, number stays number
    if (student_id !== undefined) {
      updateData.student_id = student_id !== '' ? Number(student_id) : null
      updateData.teacher_id = null  // ✅ clear opposite
    }

    if (teacher_id !== undefined) {
      updateData.teacher_id = teacher_id !== '' ? Number(teacher_id) : null
      updateData.student_id = null  // ✅ clear opposite
    }

    // STEP 4: add time fields if provided
    if (checkin_time)  updateData.checkin_time  = checkin_time
    if (checkout_time) updateData.checkout_time = checkout_time
    if (checkin_date)  updateData.checkin_date  = checkin_date
    if (checkout_date) updateData.checkout_date = checkout_date
    if (logged_hours)  updateData.logged_hours  = logged_hours

    // STEP 5: prevent empty update
    if (Object.keys(updateData).length === 0) {
      return response.badRequest({ message: 'No fields provided to update' })
    }

    const updated = await AttendanceService.update(id, updateData)

    return response.ok({
      message: 'Attendance updated successfully',
      updated,
    })

  } catch (error) {
    console.error(error)
    return response.internalServerError({ message: 'Error updating attendance', error })
  }
}
  async delete({ request, response }: HttpContext) {
    try {
      const { id, student_id, teacher_id } = request.body()

      if (!id) {
        return response.badRequest({ message: 'Attendance id is required' })
      }
      if (student_id !== undefined && teacher_id !== undefined) {
        return response.badRequest({ message: 'student_id and teacher_id are not allowed in delete' })
      }

      const deleted = await AttendanceService.delete(id, { student_id, teacher_id })

      return response.ok({
        message: 'Attendance deleted successfully',
        deleted,
      })
    }catch (error: any) {
    // Log full error for debugging
    console.error('Delete Attendance Error:', error)

    return response.internalServerError({
      message: 'Error deleting attendance',
      error: error.message || error,
    })
  }
  }
}
