import mongoose from "mongoose"
import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import Veterinario from "../models/Veterinario.js"

const registro = async (req,res)=>{
    try {
        // PASO 1 
        const {email,password} = req.body
        // PASO 2 
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})
        const verificarEmailBDD = await Veterinario.findOne({email})
        if(verificarEmailBDD) return res.status(400).json({msg:"Lo sentimos, el email ya se encuentra registrado"})
        // PASO 3 
        const nuevoVeterinario = new Veterinario(req.body)
        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)
        const token = nuevoVeterinario.createToken()
        await sendMailToRegister(email, token)
        await nuevoVeterinario.save()
        // PASO 4
        res.status(201).json({msg:"Revise su correo electronico para confirmar tu cuenta"})

    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const confirmarMail = async (req,res) =>{
    try {
        //Paso 1
        const {token} = req.params
        //Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if (!veterinarioBDD) return res.status(404).json({msg: "Token invalido o cuenta ya confirmada"})
        
        //Paso 3 
        veterinarioBDD.token = null
        veterinarioBDD.confirmEmail = true
        await veterinarioBDD.save()

        //Paso 4
        res.status(200).json({msg: "Cuenta confirmada correctamente"})
    } catch(error){
        console.log(error)
    }
}

const recuperarPassword = async(req, res)=>{
    try{
        //Paso 1
        const { email } = req.body

        //Paso 2
        if (!email) return res.status(404).json({msg: "Debes ingresar un correo electronico"})

        const veterinarioBDD = await Veterinario.findOne({email})
        if (!veterinarioBDD) return res.status(400).json({msg: "El usuario no se encuentra registrado"})

        //Paso 3
        const token = veterinarioBDD.createToken()
        veterinarioBDD.token = token
        await sendMailToRecoveryPassword(email, token)
        await veterinarioBDD.save()

        //Paso 4
        res.status(200).json({msg: "Revisa tu correo electronico para restablecer tu cuenta"})
    } catch (error){
        console.log(error)
    }
}

const comprobarTokenPassword = async(req, res)=>{
    try{
        //Paso 1
        const { token } = req.params

        //Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD?.token !== token) return res.status(404).json({msg: "Lo sentimos, no se puede validar la cuenta"})
        
        //Paso 3
        //Paso 4
        res.status(200).json({msg:"Token confirmado, ya puedes crear tu nuevo password"})
    } catch(error){
        console.log(error)
    }
}

const crearNuevoPassword = async(req, res)=>{
    try{
        //password, confirmarpassword y token
        const {password, confirmpassword} = req.body
        const {token} = req.params
        //Validar
        //    campos vacios
        //    password y confirpassword iguales
        //    token en BDD

        if (Object.values(req.body).includes("")) return res.status(404).json({msg: "Debes llenar todos los campos"})
        if (!token) return res.status(404).json({msg: "Token invalido"})

        if (password !== confirmpassword) return res.status(404).json({msg: "Confirm Password debe ser igual al password"})
        
        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD?.token !== token) return res.status(404).json({msg: "Lo sentimos, no se puede validar la cuenta"})

        //token null
        //encriptar nuevo password
        veterinarioBDD.token = null
        veterinarioBDD.password = await veterinarioBDD.encryptPassword(password)
        await veterinarioBDD.save()
        res.status(200).json({msg: "Nueva contraseña guardada"})
    } catch(error){
        console.log(error)
    }
}

const login = async(req, res) => {
    try {
        //Paso 1
        const {email, password} = req.body
        //Paso 2
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})

        const veterinarioBDD = await Veterinario.findOne({email})
        //Otro metodo 
        // const veterinarioBDD = await Veterinario.findOne({email}).select("-status -__v ")
        if (!veterinarioBDD) return res.status(404).json({msg: "El usuario no se encuentra registrado"})

        if(!veterinarioBDD.confirmEmail) return res.status(403).json({msg: "Debes verificar tu cuenta antes de iniciar sesion"})

        const verificarPassword = await veterinarioBDD.matchPassword(password)
        if(!verificarPassword) return res.status(401).json({msg: "El password no es correcto"})
        //Paso 3
        const {nombre, apellido, direccion, telefono, _id, rol} = veterinarioBDD
        const token = crearTokenJWT(veterinarioBDD._id, veterinarioBDD.rol)
        //Paso 4
        res.status(200).json({
            token,
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email:veterinarioBDD.email
        })

    } catch (error) {
        res.status(500).json({msg: `❌ Error en el servidor - ${error}`})
    }
}

const perfil = (req, res) => {
    try {
        // Paso 1 Obtener
        // Paso 2 Validar
        // Paso 3 Logica
        const {token, confirmEmail, createdAT, updatedAt, __v, ...datosPerfil} = req.veterinarioHeader
    
        // Paso 4 Respuesta
        res.status(200).json(datosPerfil)
    } catch(error){
        res.status(500).json({msg: `❌ Error en el servidor - ${error}`})
    }
}

const actualizarPerfil = async(req, res) => {
    try{
        // Paso 1
        const {id} = req.params
        const {nombre,apellido,direccion,celular,email} = req.body

        // Paso 2
        if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({msg:`ID invalido: ${id}`})
        const veterinarioBDD = await Veterinario.findById(id)
        if (!veterinarioBDD) return res.status(404).json({msg:`No existe el veterinario con ID ${id}`})
        if (Object.values(req.body).includes(" ")) return res.status(400).json({msg:"Debes llenar todos los campos"})

        if(veterinarioBDD.email !== email) {
            const emailExistente = await Veterinario.findOne({email})
            if (emailExistente){
                return res.status(400).json({msg:"El email ya se encuentra registrado"})
            }
        }
    
        // Paso 3
        veterinarioBDD.nombre = nombre ?? veterinarioBDD.nombre
        veterinarioBDD.apellido = apellido ?? veterinarioBDD.apellido
        veterinarioBDD.direccion = direccion ?? veterinarioBDD.direccion
        veterinarioBDD.celular = celular ?? veterinarioBDD.celular
        veterinarioBDD.email = email ?? veterinarioBDD.email
        await veterinarioBDD.save()
        // paso 4
        res.status(200).json(veterinarioBDD)
    }catch(error){
        res.status(500).json({msg: `❌ Error en el servidor - ${error}`})
    }
}

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword,
    login,
    perfil,
    actualizarPerfil
}