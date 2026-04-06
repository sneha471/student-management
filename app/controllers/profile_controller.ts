import UserTransformer from '#transformers/user_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }
  async index({response,request}:HttpContext){
    const lang = request.language(['en', 'fr', 'es'])
    console.log(lang)

    const chrs = request.charsets()
    console.log(chrs)

     const language = request.language(['en', 'fr', 'es']) || 'en'
  
  const messages = {
    en: 'Welcome',
    fr: 'Bienvenue',
    es: 'Bienvenido'
  }
  
  const acceptedTypes = request.types()
  console.log(acceptedTypes) 

    const posts = await request.all()
    
    /**
     * Explicitly sets content-type to application/json
     * and serializes the posts array
     */
    response.json(posts)
  }
    //return response.json({"user":"welcome it's working fine"})

      async filter({ request, response }: HttpContext) {
    // Example URL: /students/search?name=rahul&course=bca

    return response.redirect().withQs().toPath('/students/results')
  }
   // STEP 2: Results API (receives query params)
  async results({ request, response }: HttpContext) {
    const name = request.input('name')
    const course = request.input('course')

    return response.json({
      message: 'Filtered Results',
      filters: {
        name,
        course
      }
    })
  }
    
  
  }
   

