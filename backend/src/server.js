//Requerir módulos
import express from "express"
import dotenv from "dotenv"
import cors from 'cors'

import { v2 as cloudinary } from 'cloudinary'
import fileUpload from 'express-fileupload'

import routerVeterinarios from "./routers/veterinario_routes.js"
import routerPacientes from "./routers/paciente_routers.js"


// Inicializaciones
const app = express()

// Configuraciones
dotenv.config()

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
});

app.use(fileUpload({
    useTempFiles : true,
    tempFileDir : './uploads'
}));

//Middlewares
app.use(express.json())
app.use(cors())




// Variables globales
console.log(process.env.PORT)
app.set("port", process.env.PORT || 5000)





// Rutas
app.get("/",(req,res)=>res.status(200).json({msg:"Bienvenido a la API de veterinarios"}))
    
app.use("/api",routerVeterinarios)

app.use("/api", routerPacientes)




// Exportar la instancia de express por medio de app
export default app
