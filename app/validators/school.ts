import vine from '@vinejs/vine'

export const SchoolTimeValidator = vine.compile(
  vine.object({
    name : vine.string(),
    time_in: vine.string().regex(/^([0-1]\d|2[0-3])[:\-]([0-5]\d)[:\-]([0-5]\d)$/),
    time_out: vine.string().regex(/^([0-1]\d|2[0-3])[:\-]([0-5]\d)[:\-]([0-5]\d)$/)
  })
)
// app/validators/school_validator.ts


export const SchoolUpdateValidator = vine.compile(
  vine.object({
    id: vine.number(),
    name: vine.string().trim().optional(),
    shift_time_in: vine.string()
      .regex(/^([0-1]\d|2[0-3])[:\-]([0-5]\d)[:\-]([0-5]\d)$/)
      .optional(),
    shift_time_out: vine.string()
      .regex(/^([0-1]\d|2[0-3])[:\-]([0-5]\d)[:\-]([0-5]\d)$/)
      .optional(),
  })
)

export const SchoolDeleteValidator = vine.compile(
  vine.object({
    id: vine.number(),
  })
)

export const AssignShiftValidator = vine.compile(
  vine.object({
    user_id: vine.number().optional(),
    Shift_id: vine.number()
  })
)