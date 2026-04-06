import vine from '@vinejs/vine'

export const createStudentValidator = vine.compile(
  vine.object({
    student_name: vine.string().minLength(2),
    class: vine.number(),
    mobile_number: vine
      .string()
      .minLength(10)
      .maxLength(10)
      .regex(/^[0-9]+$/),
    joining_date: vine.string().optional(),
    teacher_id: vine.number().optional()
  })
)
// ✅ Get / Show
export const getStudentValidator = vine.compile(
  vine.object({
    id: vine.number()
  })
)
// ✅ Update
export const updateStudentValidator = vine.compile(
  vine.object({
    student_name: vine.string().minLength(3).optional(),
    class: vine.number().optional(),
    mobile_number: vine.string().minLength(10).maxLength(10).optional(),
    joining_date: vine.date().optional(),
    teacher_id : vine.number().optional()
  })
)
// validators/delete_student_validator.ts


export const deleteStudentValidator = vine.compile(
  vine.object({
    id: vine.number().positive().withoutDecimals(),
  })
)
