import vine from '@vinejs/vine'

// ✅ Create
export const createTeacherValidator = vine.compile(
  vine.object({
    teacher_name: vine.string().minLength(2),
    subject: vine.string(),
    mobile_number: vine.string().minLength(10).maxLength(15),
    email: vine.string().email(),
    salary: vine.number().optional(),
    joining_date: vine.string().optional()
  })
)

// ✅ Update
export const updateTeacherValidator = vine.compile(
  vine.object({
    teacher_name: vine.string().minLength(2).optional(),
    subject: vine.string().optional(),
    mobile_number: vine.string().minLength(10).maxLength(15).optional(),
    email: vine.string().email().optional(),
    salary: vine.number().optional(),
    joining_date: vine.string().optional()
  })
)

// ✅ ID validator
export const teacherIdValidator = vine.compile(
  vine.object({
    id: vine.number()
  })
)