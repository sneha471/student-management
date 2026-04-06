import type { HttpContext } from '@adonisjs/core/http'
import TeacherService 
 from '#services/teacher_service'
import {
  createTeacherValidator,
  updateTeacherValidator,
  teacherIdValidator
} from '#validators/teacher'

function toAppError(error: unknown): { code?: string; message: string; messages?: unknown } {
  if (error instanceof Error) {
    return {
      message: error.message,
      code: (error as any).code,
      messages: (error as any).messages,
    }
  }
  return { message: 'Unknown error occurred' }}

export default class TeachersController {

  // ✅ GET ALL
  async index() {
    return await TeacherService.getAll()
  }

  // ✅ CREATE
  async store({ request, response }: HttpContext) {
    try {
      const payload = await request.validateUsing(createTeacherValidator)

      await TeacherService.create(payload)

      return response.status(201).json({
        message: 'Teacher created successfully'
      })
    } catch (error) {
      console.log(error)
      const err = toAppError(error)
      return response.badRequest({
        message: err.message || 'Validation failed'
      })
    }
  }

  // ✅ GET ONE
  async show({ params, response }: HttpContext) {
    try {
      const { id } = await teacherIdValidator.validate(params)

      const teacher = await TeacherService.findById(id)

      if (!teacher) {
        return response.status(404).json({ message: 'Teacher not found' })
      }

      return teacher
    } catch (error) {
      return response.badRequest({
        
        message: error || 'Invalid request'
      })
    }
  }

  // ✅ UPDATE
  async update({ params, request, response }: HttpContext) {
    try {
      const { id } = await teacherIdValidator.validate(params)
      const payload = await request.validateUsing(updateTeacherValidator)

      if (Object.keys(payload).length === 0) {
        return response.badRequest({
          message: 'At least one field is required'
        })
      }

      const updated = await TeacherService.update(id, payload)

      if (!updated) {
        return response.status(404).json({ message: 'Teacher not found' })
      }

      return response.json({ message: 'Teacher updated successfully' })
    } catch (error) {
      const err = toAppError(error)
      return response.badRequest({
        message: err.messages || 'Update failed'
      })
    }
  }

  // ✅ DELETE
  async destroy({ params, response }: HttpContext) {
    try {
      const { id } = await teacherIdValidator.validate(params)

      const deleted = await TeacherService.delete(id)

      if (!deleted) {
        return response.status(404).json({ message: 'Teacher not found' })
      }

      return response.json({ message: 'Teacher deleted successfully' })
    } catch (error) {
      const err = toAppError(error)
      return response.badRequest({
        message: err.messages || 'Delete failed'
      })
    }
  }

  
}
