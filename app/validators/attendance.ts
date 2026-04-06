import vine from '@vinejs/vine'

export const attendanceValidator = vine.compile(
  vine.object({
    checkinTime: vine.string(),
    checkinDate: vine.string(),

    checkoutTime: vine.string().optional(),
    checkoutDate: vine.string().optional()
  })
)