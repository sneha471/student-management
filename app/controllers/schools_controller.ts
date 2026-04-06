import SchoolTimeService from '#services/school_service'
import  {SchoolTimeValidator,AssignShiftValidator,SchoolDeleteValidator,SchoolUpdateValidator}  from '#validators/school'
import type { HttpContext } from '@adonisjs/core/http'

export default class SchoolTimeManagementController {

 async index({ response }: HttpContext) {
  try {
    const data = await SchoolTimeService.getAll()
    return response.ok(data)
  } catch (error) {
    return response.internalServerError({
      message: 'Error fetching school times',
      error
    })
  }
}

async store({ request, response }: HttpContext) {
  try {
    const allowedKeys = ['name', 'time_in', 'time_out']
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

    const payload = await request.validateUsing(SchoolTimeValidator)

    // 🔁 Map API fields → DB fields
    const mappedData = {
      name: payload.name,
      shift_time_in: payload.time_in,
      shift_time_out: payload.time_out,
    }

    const data = await SchoolTimeService.create(mappedData)

    return response.created(data)
  } catch (error) {
    console.error(error)
    return response.internalServerError({
      message: 'Error creating school time',
      error,
    })
  }
}


// app/controllers/shift_controller.ts

async shiftReport({ response, request }: HttpContext) {
  try {
const allowedKeys = [ 'search',  'status', 'isPaginate', 'limit', 'page']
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
    const { student_id, teacher_id, search, date_from, date_to, status } = request.body()
    const isPaginate = Number(request.input('isPaginate', 0))

    const filters: any = {
      student_id,
      teacher_id,
      search,
      status,
      date_from,
      date_to,
      isPaginate,
    }

    if (isPaginate === 1) {
      filters.page = Number(request.input('page', 1))
      filters.limit = Number(request.input('limit', 5))

      if (filters.limit < 1 || filters.page < 1) {
        return response.badRequest({ message: 'limit and page must be numbers greater than 0' })
      }
    } 
    const data = await SchoolTimeService.getAttendanceWithShift(filters)
    return response.ok({ success: true, ...data })

  } catch (error: unknown) {
    const err = error as { code?: string; message?: string; messages?: unknown }

    console.error('Shift report error:', err)

    return response.internalServerError({
      success: false,
      message: 'Error fetching shift report',
      error: err.message ?? 'Unknown error occurred',
    })
  }
}

async assignShift({ request, response }: HttpContext) {
  try {
      const allowedKeys = ['Shift_id', 'user_id']
    const receivedKeys = Object.keys(request.body())
    const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

    if (invalidKeys.length > 0) {
      const suggestions = invalidKeys.map((wrongKey, index) => {
        const meant = allowedKeys[index]
        return `${wrongKey} did you mean ${meant}`
      })

      return response.badRequest({
        message: 'Invalid field(s) found',
        errors: suggestions
      })
    }
    const payload = await request.validateUsing(AssignShiftValidator)

    const mappedData = {
      school_id: payload.Shift_id,
      student_id: payload.user_id,
    }

    const data = await SchoolTimeService.assignShift(mappedData)

    return response.ok(data)

  } catch (error: unknown) {
    const err = error as { code?: string; message?: string; messages?: unknown }

    console.error(err)
    

    if (err.code === 'E_VALIDATION_ERROR') {
      return response.unprocessableEntity({
        message: 'Validation failed',
        errors: err.messages,
      })
    }

    return response.internalServerError({
      message: 'Error assigning shift',
      error: err.message ?? 'Unknown error occurred',
    })
  }
}


async update({ request, response }: HttpContext) {
  try {
    const allowedKeys = ['id', 'name', 'shift_time_in', 'shift_time_out']
    const body = request.body()
    const receivedKeys = Object.keys(body).filter(key =>
      body[key] !== null && body[key] !== undefined && body[key] !== ''
    )
    const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

    if (invalidKeys.length > 0) {
      const suggestions = invalidKeys.map((wrongKey) => {
        const closest = allowedKeys.find(allowed =>
          allowed.startsWith(wrongKey.slice(0, 2)) ||
          wrongKey.startsWith(allowed.slice(0, 2))
        )
        return closest
          ? `${wrongKey} did you mean ${closest}`
          : `${wrongKey} is not an allowed field. Allowed: ${allowedKeys.join(', ')}`
      })

      return response.badRequest({
        message: 'Invalid field(s) found',
        errors: suggestions
      })
    }

    const payload = await request.validateUsing(SchoolUpdateValidator)
    const { id, ...updateFields } = payload

    if (Object.keys(updateFields).length === 0) {
      return response.badRequest({ message: 'No fields provided to update' })
    }

    const data = await SchoolTimeService.update(id, updateFields)
    return response.ok(data)

  } catch (error: unknown) {
    const err = error as { code?: string; message?: string; messages?: unknown }

    if (err.code === 'E_VALIDATION_ERROR') {
      return response.unprocessableEntity({
        message: 'Validation failed',
        errors: err.messages,
      })
    }

    if (err.message === 'School not found') {
      return response.notFound({ message: err.message })
    }

    if (err.message?.startsWith('Shift times cannot be updated')) {
      return response.conflict({ message: err.message })
    }

    return response.badRequest({ message: err.message ?? 'Something went wrong' })
  }
}

async destroy({ request, response }: HttpContext) {
    try {
     
        const allowedKeys = ['id']
    const receivedKeys = Object.keys(request.body()) // ✅ use request.body() not body

    const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

    if (invalidKeys.length > 0) {
      return response.badRequest({
        message: `Invalid field(s): ${invalidKeys.join(', ')}. Did you mean: ${allowedKeys.join(', ')}?`
      })
    }
     const payload = await request.validateUsing(SchoolDeleteValidator)

      const data = await SchoolTimeService.delete(payload.id)

      return response.ok(data)

    } catch (error: unknown) {
      // Cast to Error to access properties safely
      const err = error as { code?: string; message?: string; messages?: unknown }

      // Validation error
      if (err.code === 'E_VALIDATION_ERROR') {
        return response.unprocessableEntity({
          message: 'Validation failed',
          errors: err.messages,
        })
      }

      // Not found
      if (err.message === 'School not found') {
        return response.notFound({
          message: err.message,
        })
      }

      // FK or other DB errors
      return response.badRequest({
        message: err.message ?? 'Something went wrong',
      })
    }
  }

}