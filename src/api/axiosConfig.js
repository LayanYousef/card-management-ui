import axios from 'axios';

//creating an axios to communicate with the api
const api = axios.create({
    //creating a base url, so I dont need to write the whole url if i want to navigate, just write the path without the port number
    // NO NEED for all of this : https://localhost:7153/api/cardrequest
    //THIS IS ENOUGH /api/cardrequest
    baseURL: 'https://localhost:7153'//7153 port(.net api that is created in VS)
});

//attaching the token with every request and use of the api
// the interceptors.request code will be executed with every request
//it will add the token auto instead of adding it manually with every request
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');//the token is saved in "token" variable
    if (token) {//if it exists take the value
        config.headers.Authorization = `Bearer ${token}`
    }
    return config;
});

//interceptor.response it will execute with every response 
api.interceptors.response.use(
    response => response, //in case there is a valid response use it and assign the whole response to the response var
    error => {//in case there is error with the response 
        if(error.response?.status === 401){//401(Unauthorized) when the session is ending
            localStorage.clear(); //then clear the data in the session
            window.location.href = '/login';//then redirect
        }
        return Promise.reject(error);
    }
);

export default api;