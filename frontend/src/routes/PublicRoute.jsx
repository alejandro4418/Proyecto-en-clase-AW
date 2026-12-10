import { Navigate, Outlet} from "react-router"
import storeAuth from "../context/storeAuth.jsx"

const PublicRoute = () => {
    const { token } = storeAuth()

    return token ? <Navigate to="/dashboard"/> :  <Outlet/>
}

export default PublicRoute