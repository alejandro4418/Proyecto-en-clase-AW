import {Router} from 'express'

import { actualizarPerfil, comprobarTokenPassword, confirmarMail, crearNuevoPassword, login, perfil, recuperarPassword, registro } from '../controllers/veterinario_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

// Rutas publicas
router.post('/registro', registro)
router.get("/confirmar/:token", confirmarMail)
router.post("/recuperarpassword",recuperarPassword)
router.get("/recuperarpassword/:token", comprobarTokenPassword)
router.post("/nuevopassword/:token", crearNuevoPassword)

router.post('/veterinario/login', login)
// Rutas privadas
router.get('/perfil', verificarTokenJWT, perfil)
router.put('/actualizarperfil/:id', verificarTokenJWT, actualizarPerfil)


export default router