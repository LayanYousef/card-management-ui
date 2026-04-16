import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from '../api/axiosConfig';
import './LoginPage.css';

function LoginPage(){
    const [employeeNo, setEmployeeNo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();//to allow navigation to other pages
    const {login} = useAuth();// take the 'login' function only from the useAuth()

    async function handleSubmit(e) {//e is the event
        e.preventDefault();//when submetting the form, the page will reload auto, so I need to prevent the reloading
        setError(null);// no error b/c the user is submetting now
        setLoading(true);// enable loading b/c the user is submetting now

        try{
            const response = await api.post('/api/Auth/login', {//await يعني لازم ينتظر حتى يرجع الرد من الapi
                employeeNo,//it will send the employee number and password
                password
            });
            login(response.data);//the login function will ba called and it will save the data in local storage
            //the response.data is the data coming from the API call (name, role ..etc)
            navigate('/home');
        }catch(err){//if there is error in the request
            if(err.response?.status === 401){//401 means unathorized, empNo or Pass is wrong
                setError('رقم الموظف أو كلمة المرور غير صحيحة');
            }else {//any other kind of error 
                setError('حدث خطأ, حاول مجددا');
            }
        } finally {//finally will always be executed, wether there is an error or it succeded
            setLoading(false);// the process is done stop the loading
        }
    }

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="logo-img"></div>
                
                <form onSubmit={handleSubmit}>{/*it will execute the handleSub,it function when pressing submit*/}
                    <div className="form-group">
                        <label>الرقم الوظيفي</label>
                        <input
                            type="text"
                            value={employeeNo}/*this value is linked with the state*/
                            onChange={(e) => setEmployeeNo(e.target.value)}
                            /*onChange: when writing, e.target.value: assign the written value from the user to the event*/
                            /*then the value will be stored in the state (setEmployeeNo)*/
                            placeholder="EMP-XXX"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>كلمة المرور</label>
                        <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="كلمة المرور"
                        required
                        />
                    </div>

                    {/*if there is an error display the error message*/}
                    {error && <p className="error-message">{error}</p>}


                    <button type="submit" className="login-button" disabled={loading}>{/*stop the loading when submetting, it has finished*/}
                        {loading ? 'جاري الدخول' : 'دخول'}
                    </button>

                </form>
            </div>
        </div>
    );

}

export default LoginPage;