import { Navigate, Outlet} from "react-router"
import storeAuth from "../context/storeAuth.jsx"

const ProtectedRoute = () => {
    const { token } = storeAuth()

    return token ? <Outlet/> : <Navigate to="/login" replace/>
}

export default ProtectedRoute