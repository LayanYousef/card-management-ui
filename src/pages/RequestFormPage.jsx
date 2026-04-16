import { useState, useEffect } from "react";
import {useNavigate} from 'react-router-dom';
import api from '../api/axiosConfig';
import './RequestFormPage.css';

function RequestFormPage(){
    const navigate = useNavigate();

    const [formData, setFormData] = useState({//dont forget :) formData is the current value, set is for the new value
        fullNameAr: '',
        fullNameEn: '',
        nationalID: '',
        phoneNumber: '',
        nationality: '',
        department: '',
        rank: '',
        jobTitle: '',
        gender: '',
        requestTypeID: '',
        consentAccepted: false
    });

    const [photo, setPhoto] = useState(null);
    const [idAttachment, setIdAttachment] = useState(null);
    const [errors, setErrors] = useState({});//for the validation errors
    const [loading, setLoading] = useState(false);//loading the sending of the form
    const [loadingUser, setLoadingUser] = useState(true);//loading the getting of the user info., intially is true, b/c getting the user info. will be done using 'useEffect' meaning at page loading
    const [successMsg, setSuccessMsg] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    const role = localStorage.getItem('role');

    //getting the user info. at page loading
    useEffect(() => {
        async function fetchUserData() {
            try{
                const response = await api.get('/api/Auth/me');//getting data from API
                const user = response.data;
                //console.log('photoData:', data.photoData);
                //console.log('photoMimeType:', data.photoMimeType);

                setFormData(prev => ({//update the data with new value. prev=> {reciving old value and can change specefic field}
                    ...prev,//copying the old value
                    fullNameAr: user.fullNameAr,//change fullNameAr with the value from the API
                    fullNameEn: user.fullNameEn,
                    nationalID: user.nationalID,
                    phoneNumber: user.phoneNumber,
                    nationality: user.nationality,
                    department: user.department,
                    rank: user.rank,
                    jobTitle: user.jobTitle,
                    gender: user.gender.toString()

                }));
            } catch(err){
                setErrorMsg("تعذر جلب بيانات الموظف");
            }finally{
                setLoadingUser(false);//wether the data is retrieved or not and the loading is done
            }
        }
        fetchUserData();//calling the function
    }, []);// empty [] meaning will be executed only once

    //chaning specefic fields value
    function handleChange(e){//the event are the fields that are changing
        const {name, value, type, checked} = e.target;//this is the field that is changing
        //'name' is the name of the field (ex: fullNameAr), 'value' is its value, 'type' is the type of the field, 'check' is the status of the checkbox T or F
        setFormData(prev => ({
            ...prev,//old value that are not changing remain the same
            [name]: type === 'checkbox' ? checked : value// if the field is checkbox take its status, other than that. take the value(could be text)
        }));
    }

    //handling the PHOTO
    function handlePhotoChange(e){
        const file = e.target.files[0];//getting only the first file in case there are multiple files
        if(!file) return;// if there is no file selected by the user

        //validationg the TYPE of the file (must be photo)
        if(!file.type.startsWith('image/')){
            setErrors(prev => ({
                ...prev, //not changing any error value for the other fields, only in photo error value
                photo: 'لابد من رفع صورة فقط'
            }));
            return;
        }
        //validating the SIZE of the photo
        if(file.size > 2 * 1024 * 1024){
            setErrors(prev => ({
                ...prev,
                photo: 'لابد أن يكون حجم الصورة أقل من 2 ميقابايت'
            }));
            return;
        }

        setErrors(prev => ({
            ...prev,
            photo: null//no errors
        }));
        setPhoto(file);
    }

    //uploading the ID card
    function handleIdAttachmentChange(e){
        const file = e.target.files[0];//getting the first file in case the user has uploaded multiple files
        if(!file) return;
        //validating the file TYPE
        if(file.type !== 'application/pdf'){
            setErrors(prev => ({
                ...prev,
                idAttachment: 'لابد ان يكون ملف PDF'
            }));
            return;
        }
        //validating the file SIZE
        if(file.size > 5 * 1024 * 1024){
            setErrors(prev => ({
                ...prev,
                idAttachment: 'لابد ان يكون حدم الملف أقل من 5 ميقابايت'
            }));
            return;
        }
        //when there are NO errors :)
        setErrors(prev => ({
            ...prev,
            idAttachment: null
        }));
        setIdAttachment(file);
    }
    //Validating all the data input
    function validate(){
        const newErrors = {};

        if(!formData.fullNameAr.trim()){//without spaces
            newErrors.fullNameAr = 'الاسم العربي مطلوب';
        }
        if(!formData.fullNameEn.trim()){
            newErrors.fullNameEn= 'الاسم الإنجليزي مطلوب';
        }
        if(!formData.nationalID){
            newErrors.nationalID = 'رقم الهوية مطلوب';
        } else if (!/^\d{10}$/.test(formData.nationalID)){//validating 10 digits
            // ^ : from the start
            // \d : a digit number
            // {10} : 10 digits
            // $ : end
            newErrors.nationalID = 'رقم الهوية يجب أن يكون 10 أرقام';
        }
        if (!formData.phoneNumber){
            newErrors.phoneNumber = 'رقم الجوال مطلوب';
        }else if (!/^05\d{8}$/.test(formData.phoneNumber)){//validating phone number syntax
            // ^05 : start with 05
            newErrors.phoneNumber = 'رقم الجوال يجب أن يبدأ 05 ويكون 10 أرقام';
        }
        if (!formData.nationality.trim()){
            newErrors.nationality = 'الجنسية مطلوبة';
        }
        if (!formData.requestTypeID){
            newErrors.requestTypeID = 'سبب الإصدار مطلوب';
        }
        if (!idAttachment){
            newErrors.idAttachment = 'إرفاق الهوية مطلوب';
        }
        if (!formData.consentAccepted){
            newErrors.consentAccepted = 'يجب الموافقة على الإقرار';
        }

        setErrors(newErrors);
        //returning the keys (fields name) that contain errors, if there are
        return Object.keys(newErrors).length ===0;
    }

    //convert the file to Base64(text)
    function toBase64(file){
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject('يوجد مشكلة في قراءة الملف');
            reader.readAsDataURL(file);// convering to Base64
        });
    }

    //Submit form handling function
    async function handleSubmit(e) {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);

        if(!validate()) return;

        setLoading(true);

        try{
            let photoData = null;
            let photoMimeType = null;

            if(photo) {
                const base64 = await toBase64(photo);
                photoData = base64.split(',')[1];//split using ',' and then take the second part [1] . the API expect that not the whole base64
                //"data:image/jpeg;base64 , /9j/4AAQSkZJRgAB..."
                photoMimeType = photo.type;
            }
            let idAttachmentData = null;
            if(idAttachment){
                const base64 = await toBase64(idAttachment);
                idAttachmentData = base64.split(',')[1];
            }
            //the final data that will be sent to the API
            const dataForm = {
                ...formData,// all the already existing data
                gender: parseInt(formData.gender),//parsing(chaneging to int) b/c the API is expecting a number not a string
                requestTypeID: parseInt(formData.requestTypeID),
                photoData,
                photoMimeType,
                idAttachment: idAttachmentData,//name in api : file to send
                idAttachmentName: idAttachment?.name
            };

            await api.post('/api/CardRequest', dataForm);
            setSuccessMsg("تم تقديم الطلب بنجاح :)");
            setTimeout(() => navigate('/requests?type=my'), 3000);//setTime is a function that executes after specefic time ,after 3 sec navigate the user
        } catch(err){
            if(err.response?.status === 400){
                setErrorMsg(err.response.data || 'لم يتم تقديم الطلب');
            }else{
                setErrorMsg('يوجد خطأ, حاول مرةأخرى');
            }
        } finally{
            setLoading(false);
        }

    } 
    //if the data is still being uploaded, only render the loading message,dont render the page
    if(loadingUser){
        return <div className="loading">جاري تحميل البيانات</div>
    }

    //HTML
    return(
        <div className="form-page">
            {/*navigation bar at the top*/}
            <div className="form-navbar">
               <img src="/Qassim-Man-Logo-01.jpg" alt="logo" className="navbar-logo" />
                <h2 className="navbar-title">طلب إصدار بطاقة</h2>
                <button onClick={() => navigate('/home')} className="back-button">رجوع</button>
            </div>
            
            <div className="form-container">
                <form onSubmit={handleSubmit}>

                    {/*ARABIC name*/}
                    <div className="form-group">
                        <lable>الاسم الرباعي بالعربي</lable>
                        <input type="text" name="fullNameAr" value={formData.fullNameAr}
                        onChange={handleChange}/>
                        {errors.fullNameAr && <span className="error">{errors.fullNameAr}</span>}
                    </div>

                    {/*ENGLISH name*/}
                    <div className="form-group">
                        <lable>الاسم الرباعي بالإنجليزي</lable>
                        <input type="text" name="fullNameEn" value={formData.fullNameEn}
                        onChange={handleChange}/>
                        {errors.fullNameEn && <span className="error">{errors.fullNameEn}</span>}
                    </div>

                    {/*ID number*/}
                    <div className="form-group">
                        <label>رقم الهوية</label>
                        <input type="text" name="nationalID" value={formData.nationalID}
                        onChange={handleChange} maxLength={10}/>
                        {errors.nationalID && <span className="error">{errors.nationalID}</span>}
                    </div>

                    {/*PHONE number*/}
                    <div className="form-group">
                        <label>رقم الجوال</label>
                        <input type="text" name="phoneNumber" value={formData.phoneNumber}
                        onChange={handleChange} maxLength={10}/>
                        {errors.phoneNumber && <span className="error">{errors.phoneNumber}</span>}
                    </div>

                    {/*Nationality*/}
                    <div className="form-group">
                        <label>الجنسية</label>
                        <input type="text" value={formData.nationality} readOnly className="readOnly-input"/>
                        {errors.nationality && <span className="error">{errors.nationality}</span>}
                    </div>

                    {/*Department, only read*/}
                    <div className="form-group">
                        <label>القسم</label>
                        <input type="text" value={formData.department} readOnly className="readOnly-input"/>
                    </div>

                    {/*Rank, only read*/}
                    <div className="form-group">
                        <label>المرتبة</label>
                        <input type="text" value={formData.rank} readOnly className="readOnly-input"/>
                    </div>

                    {/*Job Title, only read*/}
                    <div className="form-group">
                        <label>المسمى الوظيفي</label>
                        <input type="text" value={formData.jobTitle} readOnly className="readOnly-input"/>
                    </div>

                  {/*Job Title, Edit by manager*/}
                  {/*}  {role === 'Manager' && (
                        <div className="form-group">
                        <label>المسمى الوظيفي</label>
                        <input type="text" value={formData.jobTitle}/>
                    </div>
                    )} *}         

                    {/*Gender, only read*/}
                    <div className="form-group">
                        <label>الجنس</label>
                        <input type="text" value={formData.gender === '1' ? 'ذكر' : 'أنثى'} readOnly className="readOnly-input"/>
                    </div>
                    
                    {/*Request Type*/}
                    <div className="form-group">
                        <label>سبب الاصدار</label>
                        <select name="requestTypeID" value={formData.requestTypeID} onChange={handleChange}>
                            <option value="">اختر من القائمة</option>
                            <option value="1">جديد</option>
                            <option value="2">تجديد</option>
                            <option value="3">بدل فاقد</option>
                            <option value="4">بدل تالف</option>
                        </select>
                        {errors.requestTypeID && <span className="error">{errors.requestTypeID}</span>}
                    </div>
                    
                    {/*Photo*/}
                    <div className="form-group">
                        <label>صورة شخصية {formData.gender === '2' && ' (اختيارية للأنثى)'}</label>
                        <input type="file" accept="image/*" onChange={handlePhotoChange}/>
                        {errors.photo && <span className="error">{errors.photo}</span>}
                    </div>

                    {/*ID file*/}
                    <div className="form-group">
                        <label>إرفاق الهوية بصيغة PDF كحد أقصى 5 قيقابايت</label>
                        <input type="file" accept=".pdf" onChange={handleIdAttachmentChange}/>
                        {errors.idAttachment && <span className="error">{errors.idAttachment}</span>}
                    </div>

                    {/*Consent الاقرار */}
                    <div className="form-group consent-group">
                        <label>
                            <input type="checkbox" name="consentAccepted" checked={formData.consentAccepted} onChange={handleChange}/>
                            أقر بأن جميع البيانات المدخلة صحيحة وأتحمل المسؤولية الكاملة عن صحتها
                        </label>
                        {errors.consentAccepted && <span className="error">{errors.consentAccepted}</span>}
                    </div>

                    {successMsg && <div className="success-msg">{successMsg}</div>}
                    {errorMsg && <div className="error-msg">{errorMsg}</div>}

                    <button type="submit" className="submit-button" disabled={loading}>
                        {loading ? 'يتم ارسال الطلب' : 'ارسل الطلب'}
                    </button>


                </form>
            </div>
        </div>
    );


}

export default RequestFormPage;