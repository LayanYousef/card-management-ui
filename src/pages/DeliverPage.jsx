import {useState, useEffect} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import api from '../api/axiosConfig';
import './DeliverPage.css';

function DeliverOTPPage(){
    const {id} = useParams(); // id for the request
    const navigate = useNavigate();

    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [otpCode, setOtpCode] = useState('');
    const [attempts, setAttempts] = useState(0);// counter of number of enterning the otp code
    const [resendCount, setResendCount] = useState(0);// counter of resending the otp code
    const [otpGenerated, setOtpGenerated] = useState(false);// have the otp been generated or not?
    const [otpDelivered, setOtpDelivered] = useState(false);// have the otp been delivered or not?
    const[error, setErrorMsg] = useState(null);
    const [sucessMsg, setSucessMsg] = useState(null);
    //submit state is used to prevent the sending of two requests to the API
    //when submiting a request, this state will be used to disable the submit button
    const [submit, setSubmit] = useState(null);

    const AllowedAttempts= 3;//number of allowed limit of attempting entering otp code
    const AllowedResend = 3;// numer of allowed resending code

    async function fetchRequest() {
        try{
            setLoading(true);
            const response = await api.get(`/api/CardRequest/${id}`);
            setRequest(response.data);
        }catch (err){
            setErrorMsg('يوجد مشكلة في جلب الطلب');
        }finally{
            //when done successfully
            setLoading(false);
        }
    }

    //when loading page, bring the data
    useEffect(() => {
        fetchRequest();
    }, [id]);

    //OTP generation done by Communication Manager and sent the employee
    async function handleGenerationOTP(){
        try{
            setErrorMsg(null);//reinitilize
            setSucessMsg(null);//reintit too 
            await api.post(`/api/CardRequest/${id}/generate-otp`);//sending the otp request with the id
            setOtpGenerated(true);
            setSucessMsg('تم توليد OTP');
        }catch(err){
            setErrorMsg('يوجد مشكلة في توليد OTP');
        }
    }

    //Resending OTP, done (by the CommMAnager) when it expires or when it did not reach the employee
    async function handleResendingOtp(){
        if(resendCount>=AllowedResend) {
            setErrorMsg('تجاوزت العدد المسموح لإعادة الارسال (3 مرات)');
            return;
        }
        try{
            setErrorMsg(null);
            setSucessMsg(null);
            await api.post(`/api/CardRequest/${id}/resend-otp `);// Resend API
            setResendCount(resendCount + 1);//increase resend
            setAttempts(0);//reintilize for a new resend,b/c the CommManager has resend a new one
            setOtpCode('');//clearing the old otp, b/c the CommManager has resend a new one
            setSucessMsg('تم اعادة ارسال OTP');
        }catch(err){
            setErrorMsg('يوجد مشكلة في إعادة ارسال OTP');
        }
    }

    //Checking the OTP when Delivering, the employee gives the otp to CommManager 
    async function handleDelivering(){
        if(!otpCode){//when there are no entered otp
            setErrorMsg('يرجى ادخال رمز OTP');
            return;
        }
        if(attempts>=AllowedAttempts){
            setErrorMsg('تجاوزت العدد المسموح للإدخال');
            return;
        }
        setSubmit(true);
        setErrorMsg(null);
        setSucessMsg(null);
        try{
            await api.post(`/api/CardRequest/${id}/deliver`, {otpCode: otpCode});//sending the otp to the api, b/c checking the validity of it is done in .net
            setOtpDelivered(true);
            setSucessMsg('تم التسليم ');// بعدها حالة تسليم العهدة
        }catch(err){
            //when wrong attempt:
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            if (newAttempts >= AllowedAttempts){
                setErrorMsg('OTP غير صحيح, تجاوزت العدد المسموح للمحاولات');
            }else{
                setErrorMsg('OTP غير صحيح, حاول مجددا')
            }
        }finally{
            setSubmit(false);
        }
    }

    //After delivering, handle the custody
    async function handleCustody() {
        try{
            setErrorMsg(null);
            await api.post(`/api/cardrequest/${id}/custody`, {reason : 'تسليم عهدة'});
            setSucessMsg('تم تسليم العهدة');
            setTimeout(() => navigate('/requests?type=incoming'), 2000)//after 2 sec, it will redirect the user
        }catch(err){
            setErrorMsg('يوجد مشكلة في تسليم العهدة');
        }
    }

    if(loading) return <div className='loading'>جاري تحميل الصفحة</div>;
    if(!request) return null;

    return(
        <div className='deliver-page'>
            <div className='deliver-navbar'>
                <img src='/Qassim-Man-Logo-01.jpg' className='navbar-logo'/>
                <h2 className='navbar-title'>تسليم البطاقة</h2>
                <button onClick={() => navigate(`/requests/${id}`)} className='back-button'>رجوع</button>
            </div>

            <div className='deliver-container'>
                {/*OTP*/}
                <div className='deliver-card'>
                    <h3>التسليم عن طريق OTP</h3>
                    {sucessMsg && <div className='success-msg'>{sucessMsg}</div>}
                    {error && <div className='error-msg'>{error}</div>}

                    {/*First generate the OTP*/}
                    {!otpGenerated && (
                        <div className='step-section'>
                            <button className='generate-button' onClick={handleGenerationOTP}>توليد OTP</button>
                        </div>
                    )}

                    {/*Second use and enter the otp*/}
                    {otpGenerated && !otpDelivered && (
                        <div className='step-section'>
                            <div className='otp-section'>
                                <label>رمز OTP :</label>
                                <input type='text' value={otpCode} onChange={(e) => setOtpCode(e.target.value)}
                                maxLength={6} disabled={attempts >= AllowedAttempts}/>
                            </div>
                            <div className='otp-button'>
                                {/*Delivery button*/}
                                <button className='deliver-button' onClick={handleDelivering} disabled={submit}>
                                    {submit ? 'يتم التسليم' : 'تسليم'}
                                </button>
                                {/*Resend button*/}
                                <button className='resend-button' onClick={handleResendingOtp} disabled={resendCount >= AllowedResend}>اعادة ارسال OTP</button>
                            </div>
                        </div>
                    )}

                    {/*finally, after delivering, custody*/}
                    {/*} طريقة تسليم العهدة القديمة
                    {otpDelivered && (
                        <div className='delivered-section'>
                            <p className='delivered-text'>تم التسليم</p>
                            <button className='custody-button' onClick={handleCustody}>تسليم العهدة</button>
                        </div>
                    )}*/}
                </div>
            </div>
        </div>
    )
}
export default DeliverOTPPage;