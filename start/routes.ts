import router from '@adonisjs/core/services/router'
import StudentsController from '#controllers/students_controller'
import { controllers } from '#generated/controllers'
import TeachersController from '#controllers/teachers_controller'
import SchoolTimeManagementController from '#controllers/schools_controller'
import AttendanceController from '#controllers/attendances_controller'
import ProfileController from '#controllers/profile_controller'

router.post('/',[controllers.Profile,'index'])
router.resource('students', StudentsController).apiOnly()

// school time management routes
router.resource('addShift', SchoolTimeManagementController).apiOnly()
router.post('/addSchoolShift', [SchoolTimeManagementController, 'store'])

// start/routes.ts
router.post('/assigned_shift_list', [SchoolTimeManagementController, 'shiftReport'])
router.post('/assign_shift_user', [SchoolTimeManagementController, 'assignShift'])
router.put('/update_school_shift', [SchoolTimeManagementController, 'update'])
router.delete('/delete_school_shift', [SchoolTimeManagementController, 'destroy'])

router.post('/students/class', [controllers.Students, 'getByClass'])
router.post('/students/search-by-teacher', [StudentsController, 'searchByTeacher'])
router.post('/student/update', [StudentsController, 'updates'])
router.delete('/student/delete', [StudentsController, 'destroys'])

//attendance routes
router.post('/attendances/search', [AttendanceController, 'index'])
router.put('/attendances/update', [AttendanceController, 'update'])
router.delete('/attendances/delete', [AttendanceController, 'delete'])
router.post('/attendances/checkin-checkout', [AttendanceController, 'store'])

//checking 
router.get('/students/results', [ProfileController, 'results'])
router.get('/students/search', [ProfileController, 'filter'])


router.resource('teachers', TeachersController).apiOnly()