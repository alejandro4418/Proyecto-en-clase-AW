import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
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

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword
}