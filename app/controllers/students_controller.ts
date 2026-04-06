import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import StudentService from '#services/student_service'
import {
  createStudentValidator,
  getStudentValidator,
  updateStudentValidator,
  deleteStudentValidator,
} from '#validators/student'


function toAppError(error: unknown): { code?: string; message: string; messages?: unknown } {
  if (error instanceof Error) {
    return {
      message: error.message,
      code: (error as any).code,
      messages: (error as any).messages,
    }
  }
  return { message: 'Unknown error occurred' }}

export default class StudentsController {


  // ✅ Get all students
  async index() {
    return await db.from('students').select('*')
  }

 async store({ request, response }: HttpContext) {
  try {
    const allowedKeys = ['student_name', 'class', 'mobile_number',  'joining_date']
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

    const payload = await request.validateUsing(createStudentValidator)
    const { joining_date } = request.body()

if (!joining_date) {
  return response.badRequest({
    success: false,
    message: 'Joining date is required'
  })
}

    await StudentService.create(payload)
    
    return response.status(201).json({
      success: true,
      message: 'Student created successfully',
    })
  } catch (error) {
    console.log(error)
    const err = toAppError(error) 

    // 🔥 Validation error handling
    if (err.messages) {
      const formattedErrors = Object.keys(err.messages).map((key) => {
        return {
          field: key,
          errors: err.messages ? (err.messages as any)[key] : [],
        }
      })

      return response.badRequest({
        success: false,
        message: 'Validation failed',
        errors: formattedErrors,
      })
    }

    // 🔥 fallback error
    return response.internalServerError({
      success: false,
      message: 'Something went wrong',
    })
  }
}
  // ✅ Get single student
  async show({ params, response }: HttpContext) {
    try {
      // ✅ validate params
      const payload = await getStudentValidator.validate(params)

      // ✅ call service
      const student = await StudentService.findById(payload.id)

      // ✅ handle not found
      if (!student) {
        return response.status(404).json({
          message: 'Student not found',
        })
      }

      return response.status(200).json(student)
    } catch (error) {
      const err = toAppError(error) 
      return response.badRequest({
        message: err.messages || 'Invalid request',
      })
    }
  }

  // ✅ Update (partial/full both work)
 async updates({ request, response }: HttpContext) {
  try {
    const allowedKeys = ['id','student_name', 'class', 'mobile_number',  'joining_date']
    const receivedKeys = Object.keys(request.body())
    const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

    if (invalidKeys.length > 0) {
     const suggestions = invalidKeys.map((wrongKey) => {
  const closest = allowedKeys.find(allowed =>
    allowed.startsWith(wrongKey.slice(0, 3)) ||  // first 3 chars match
    wrongKey.startsWith(allowed.slice(0, 3))     // or reverse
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
    // ✅ get id from body instead of params
    const { id, ...updateFields } = request.body()

    // ✅ id is required
    if (!id) {
      return response.badRequest({
        success: false,
        message: 'id is required',
      })
    }

    // ✅ at least one field to update
    if (Object.keys(updateFields).length === 0) {
      return response.badRequest({
        success: false,
        message: 'At least one field is required to update',
      })
    }

    // ✅ validate update fields
    const payload = await request.validateUsing(updateStudentValidator)

    // ✅ check student exists
    const student = await StudentService.findById(id)

    if (!student) {
      return response.notFound({
        success: false,
        message: 'Student not found',
      })
    }

    // ✅ update via service
    await StudentService.update(id, updateFields)

    return response.ok({
      success: true,
      message: 'Student updated successfully',
    })

  } catch (error: unknown) {
    const err = toAppError(error)

    // ✅ validation error
    if (err.code === 'E_VALIDATION_ERROR') {
      return response.unprocessableEntity({
        success: false,
        message: 'Validation failed',
        errors: err.messages,
      })
    }

    // ✅ fallback
    return response.internalServerError({
      success: false,
      message: err.message ?? 'Something went wrong',
    })
  }
}

async destroys({ request, response }: HttpContext) {
  try {
    const allowedKeys = ['id', 'student_name', 'class', 'mobile_number', 'joining_date']
    const body = request.body() // ✅ define body here

    const receivedKeys = Object.keys(body).filter(key =>
      body[key] !== null && body[key] !== undefined && body[key] !== ''
    )
    const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

    if (invalidKeys.length > 0) {
      const suggestions = invalidKeys.map((wrongKey) => {
        const closest = allowedKeys.find(allowed =>
          allowed.startsWith(wrongKey.slice(0, 3)) ||
          wrongKey.startsWith(allowed.slice(0, 3))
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

    // ✅ validate body (now body is defined)
    const payload = await deleteStudentValidator.validate(body)
    const id = payload.id

    // ✅ Check existence
    const student = await StudentService.findById(id)

    // ✅ Delete
    await StudentService.delete(id)

    return response.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: {
        ...student,
        teacher_id: student.teacher_id ?? 0,
        school_id: student.school_id ?? 0,
      },
    })

  } catch (error) {

    if ((error as any)?.code === 'E_VALIDATION_ERROR') {
      return response.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: (error as any)?.messages,
      })
    }

    const err = toAppError(error)
    if (err.messages) {
      return response.status(400).json({
        success: false,
        message: err.messages,
      })
    }

    return response.status(500).json({
      success: false,
      debug: (error as any)?.message,
      code: (error as any)?.code,
      message: 'An unexpected error occurred. Please try again later.',
    })
  }
}//🔍 Search by name
  

  // 📚 Filter by class
async getByClass({ request, response }: HttpContext) {
  const allowedKeys = ['class', 'name', 'isPaginate', 'page', 'limit']
  const body = request.body() // ✅ define body

  // ✅ ignore null/empty/undefined keys
  const receivedKeys = Object.keys(body).filter(key =>
    body[key] !== null && body[key] !== undefined && body[key] !== ''
  )

  const invalidKeys = receivedKeys.filter(key => !allowedKeys.includes(key))

  if (invalidKeys.length > 0) {
    const suggestions = invalidKeys.map((wrongKey) => {
      const closest = allowedKeys.find(allowed =>
        allowed.startsWith(wrongKey.slice(0, 3)) ||
        wrongKey.startsWith(allowed.slice(0, 3))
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

  const classValue = request.input('class')
  const nameValue  = request.input('name')
  const isPaginate = Number(request.input('isPaginate', 0))
  const page       = Number(request.input('page', 1))
  const limit      = Number(request.input('limit', 5))

  if (!classValue && !nameValue) {
    return response.badRequest({
      success: false,
      message: 'At least one of class or name is required',
    })
  }

  if (isPaginate === 0 && (request.input('page') || request.input('limit'))) {
    return response.badRequest({
      success: false,
      message: 'Pagination is OFF. page and limit are not allowed.',
    })
  }

  if (isPaginate === 1 && (page < 1 || limit < 1)) {
    return response.badRequest({
      success: false,
      message: 'page and limit must be greater than 0',
    })
  }

  const buildQuery = () => {
    const query = db.from('students')

    if (classValue && nameValue) {
      query
        .where('class', classValue)
        .where('student_name', 'like', `%${nameValue}%`)
    } else if (classValue) {
      query.where('class', classValue)
    } else if (nameValue) {
      query.where('student_name', 'like', `%${nameValue}%`)
    }

    return query
  }

  const formatData = (students: any[]) =>
    students.map((student: any) => ({
      ...student,
      teacher_id: student.teacher_id ?? 0,
      school_id:  student.school_id  ?? 0,
       joining_date: student.joining_date ?? '0000-00-00',
    }))

  if (isPaginate === 1) {
    const offset = (page - 1) * limit

    const countResult = await buildQuery().count('* as total').first()
    const total       = Number(countResult?.total ?? 0)

    if (total === 0) {
      return response.notFound({
        success: false,
        message: 'No students found',
      })
    }

    const students = await buildQuery()
      .select('*')
      .orderBy('student_id', 'desc')
      .limit(limit)
      .offset(offset)

    return response.ok({
      success: true,
      total,
      data: formatData(students),
      
    })
  }

  const students = await buildQuery()
    .select('*')
    .orderBy('student_id', 'desc')

  if (students.length === 0) {
    return response.notFound({
      success: false,
      message: 'No students found',
    })
  }

  return response.ok({
    success: true,
    data: formatData(students),
  })
}
  // connected student 
  // get student and the teacher 
 
  
async searchByTeacher({ request }: HttpContext) {
  const teacherId = request.input('teacher_id')

  if (!teacherId) {
    return {
      message: 'teacher_id is required',
    }
  }

  const isPaginate = Number(request.input('isPaginate', 0))

  const filters: any = {
    teacher_id: Number(teacherId),
    search: request.input('search'),
    isPaginate,
  }

  // 🚨 strict rule: only allow page/limit if pagination ON
  if (isPaginate === 1) {
    filters.page = Number(request.input('page', 1))
    filters.limit = Number(request.input('limit', 5))
  }

  return await StudentService.searchByTeacher(filters)
}
}
