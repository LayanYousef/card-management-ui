import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

//I must protect all pages from unauthorized login
//user can NOT access any page unless they are logged in

function ProtectedRoute({children, allowedRoles}){//"children" are the pages,allowedRoles are the roles that are permitted to enter the page
    const {user} = useAuth();
    //no logged in user, redirect to login page
    if(!user){
        return <Navigate to="/login"/>
    }
    //if the role that is logged in is not allowed to enter the page
    if(allowedRoles?.includes(user.role) === false){
        return <Navigate to="/home"/>;
    }

    //there is a logged in user? return all pages(they can access them now)
    return children;
}

export default ProtectedRoute;
