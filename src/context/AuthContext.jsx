import { createContext, useContext, useState } from "react";

//create the context that will hold the user data, token and role and provide the data to all of the pages
const AuthContext = createContext();

//using provider so it can provide the context(user data) with all pages
export function AuthProvider({children}){// children b/c it contains more than one element, <App/> is a child, <Navbar/> is a child
    const [user, setUser] = useState(() => {// user = current value, setUser = to change the value
        //the useState(() => {..}) means this function will be executed only once when uploading the page
        //get the data from the local storage when uploading the page
        const token = localStorage.getItem('token');
        const employeeNo = localStorage.getItem('employeeNo');
        const role = localStorage.getItem('role');
        const fullNameAr = localStorage.getItem('fullNameAr');

        if(token)//when the user is logged in
            return {token, employeeNo, role, fullNameAr};
        return null;
    });

    //Login function
    function login(data) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('employeeNo', data.employeeNo);
        localStorage.setItem('role', data.roles[0]);
        localStorage.setItem('fullNameAr', data.fullNameAr);
        setUser({
        token:      data.token,
        employeeNo: data.employeeNo,
        role:       data.roles[0],
        fullNameAr: data.fullNameAr
    });
    }

    //logout function
    function logout(){
        localStorage.clear();
        setUser(null);
    }

    return(
        //the AuthContext.Provider is a react component
        //means it will provide all the following values to all
        //Provider saves the data
        //children contains all the pages inside it
        //value is the data that will be used by all pages
        <AuthContext.Provider value={{user, login, logout}}>
            {children}
        </AuthContext.Provider>
    );

}

//now I will deal with the by typing : useAuth()
//instead of typing useContext(AuthContext)
export function useAuth(){
    return useContext(AuthContext);
    //means returning the {user(employeeNo, role..etc), login, logout}
}