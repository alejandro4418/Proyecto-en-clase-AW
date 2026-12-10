import { create } from 'zustand'
import axios from 'axios'

const getAuthHeadres = () => {
    const storedUser = JSON.parse(localStorage.getItem("auth-token"))
    return {
        headers: {
            "Content_Type": "application/json",
            Authorization: `Bearer ${storedUser?.state?.token}`,
        }
    }
}

const storeProfile = create(    
    (set) => ({
        user: null,
        clearUser: () => set( { user: null}),
        profile: async() => {
            try {
                const url = `${import.meta.env.VITE_BACKEND_URL}/perfil`
                const respuesta = await axios.get(url, getAuthHeadres())
                set({ user: respuesta.data })
            } catch(error){
                console.log(error)
            }
        }
    })
)

export default storeProfile