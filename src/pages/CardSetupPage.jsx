import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './CardSetupPage.css';

function CardSetupPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const cardRef = useRef(null);//to refer to an html element


    const [request, setRequest]       = useState(null);
    const [loading, setLoading]       = useState(true);
    const [saving, setSaving]         = useState(false);
    const [exporting, setExporting]   = useState(false);
    const [successMsg, setSuccessMsg] = useState(null);
    const [errorMsg, setErrorMsg]     = useState(null);

    // حقول التعديل
    const [fullNameAr, setFullNameAr] = useState('');
    const [fullNameEn, setFullNameEn] = useState('');
    const [jobTitle, setJobTitle]     = useState('');
    const [newPhoto, setNewPhoto]     = useState(null);
    
    const [photoPreview, setPhotoPreview] = useState(null);

    const role = localStorage.getItem('role');

    async function fetchRequest() {
        try {
            setLoading(true);
            const response = await api.get(`/api/CardRequest/${id}`);
            const data = response.data;
            setRequest(data);
            console.log('photoData:', data.photoData);
            console.log('photoMimeType:', data.photoMimeType);
            //updating with new value, if needed
            setFullNameAr(data.fullNameAr);
            setFullNameEn(data.fullNameEn);
            setJobTitle(data.jobTitle);
            if(data.photoData){//if the photo data that is in the database, display in preview
                const prevTest=`data:${data.photoMimeType};base64,${data.photoData}`;
                console.log('prev:', prevTest);
                setPhotoPreview(prevTest);
            }
        } catch (err) {
            setErrorMsg('تعذر جلب البيانات');
        } finally {
            setLoading(false);
        }
    }
    //getting data when page uploading
    useEffect(() => {
        fetchRequest();
    }, [id]);

    //for new photo
    function handlePhotoChange(e) {
        const file = e.target.files[0];
        if (!file) return;
        //valodating file type
        if (!file.type.startsWith('image/')) {
            setErrorMsg('يجب أن تكون صورة');
            return;
        }
        //validating file size
        if (file.size > 2 * 1024 * 1024) {
            setErrorMsg('يجب ان تكون الصورة اقل من 2 ميقابايت');
            return;
        }
        setNewPhoto(file);
        //when a new photo is uploaded, preview the photo عملية المعاينة
        const reader = new FileReader();
        reader.onload = (e) => setPhotoPreview(e.target.result);
        reader.readAsDataURL(file);
    }

    //when no new photo, use the current 
    function handleDownloadPhoto() {
        if (!request?.photoData) return;

        const pathPhoto = document.createElement('a');//creating an <a> element
        pathPhoto.href     = `data:${request.photoMimeType};base64,${request.photoData}`;//creating the link of the photo: data:image/jpeg;base64,/XX/XXXXXX
        pathPhoto.download = `photo_of_${request.requesterEmployeeNo}.jpg`;//naming the photo when downloading, photo_of_EMP-001
        pathPhoto.click();
    }

    //converting to BAse64, SAME AS REQUEST FROM PAGE
    function toBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload  = () => resolve(reader.result);
            reader.onerror = () => reject('يوجد مشكلة في قراءة الملف');
            reader.readAsDataURL(file);
        });
    }

    //saving after modifying
    async function handleSave() {
        setSaving(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        try {
            let photoData     = null;
            let photoMimeType = null;
            if (newPhoto) {
                const base64  = await toBase64(newPhoto);
                photoData     = base64.split(',')[1];//split using ',' and then take the second part [1] . the API expect that not the whole base64
                //"data:image/jpeg;base64 , /9j/4AAQSkZJRgAB..."
                photoMimeType = newPhoto.type;
            }

            //modifying name and photo (FOR ALL USERS)
            await api.put(`/api/CardRequest/${id}/update-info`, {
                fullNameAr,
                fullNameEn,
                photoData,
                photoMimeType,
                notes: 'تم التعديل من صفحة البطاقة'
            });

            //modifying job title (FOR MANAGER ONLY)
            if (role === 'Manager') {
                await api.put(`/api/CardRequest/${id}/update-jobtitle`, {
                    jobTitle,
                    notes: 'تم تعديل المسمى الوظيفي من قبل المدير في صفحة البطاقة'
                });
            }

            setSuccessMsg('تم حفظ التعديلات');
            fetchRequest();

        } catch (err) {
            setErrorMsg('يوجد مشكلة في حفظ التعديلات');
        } finally {
            setSaving(false);
        }
    }

    //exporting to pdf
    async function handleExportPDF() {
        if (!cardRef.current) return;
        setExporting(true);

        try {
            const canvas = await html2canvas(cardRef.current, {
                useCORS: true//allowing getting the photo from API
            });

            //convert the captured canvas to photo.jpeg
            const imgData = canvas.toDataURL('image/jpeg');

            //creating pdf with specefic sizes
            const pdf = new jsPDF('p', 'mm', [54, 85.6]);//p : portrait, mm:millimeter, 54x85.6 mm
            pdf.addImage(imgData, 'JPEG', 0, 0, 54, 85.6);//adding the captured canvas in a pdf file. 0,0 : the canvas will fit
            //into the pdf fully meaning x =0,y=0
            pdf.save(`Card_of_${request.requesterEmployeeNo}.pdf`);//name of card when saved

        } catch (err) {
            setErrorMsg('يوجد مشكلة في تصدير ملف PDF');
        } finally {
            setExporting(false);
        }
    }

    if (loading) return <div className="loading">جاري التحميل</div>;
    if (!request) return null;

    const edit = request.statusID === 6;//Editing is allowed only with status of 6 مرحلة الطباعة

    return(
        <div className='cardsetup-page'>

            <div className='setup-navbar'>
                <img src='/Qassim-Man-Logo-01.jpg' alt='logo' className='navbar-logo'/>
                <h2 className='navbar-title'>إنشاء البطاقة</h2>
                <button onClick={() => navigate(`/requests/${id}`)} className='back-button'>رجوع</button>
            </div>
            
            <div className='setup-container'>
                {successMsg && <div className='success-msg'>{successMsg}</div>}
                {errorMsg && <div className='error-msg'>{errorMsg}</div>}
            </div>

            <div className='setup-render'>
                <div className='preview-part'>
                    <h3>معاينة البطاقة</h3>
                    {/*using useRef*/}
                    <div className='preview-card' ref={cardRef}>
                        <div className='card-navbar'>
                            <img src='/Qassim-Man-Logo-01.jpg' alt='logo' className='card-logo'/>
                            <span className='card-comp'>أمانة منطقة القصيم</span>
                        </div>

                        <div className='card-body'>
                            <div className='card-photo-body'>
                                {photoPreview && (<img src={photoPreview} className='card-photo'/>)}
                            </div>

                            {/*other information*/}
                            <div className='card-info-body'>
                                <p className='card-name-ar'>{fullNameAr}</p>
                                <p className='card-name-en'>{fullNameEn}</p>
                                <p className='card-job'>{jobTitle}</p>
                                <p className='card-id'>{request.requesterEmployeeNo}</p>
                                <p className='card-dept'>{request.department}</p>
                            </div>
                        </div>
                        {/*Footer of the card contains the date*/}
                        <div className='card-footer'>
                            <span>تاريخ الاصدار {new Date().toLocaleDateString('ar-SA')}</span>
                        </div>
                    </div>
                    {/*button for exporting the card to pdf*/}
                    <button className='export-button' onClick={handleExportPDF} disabled={exporting}>{exporting? 'انتظر قليلا' : 'تصدير'}</button>
                </div>

                {/*Modifying fields*/}
                <div className='edit-section'>
                    {/*Arabic Name*/}
                    <div className='form-group'>
                        <label>الاسم بالعربي</label>
                        <input type='text' value={fullNameAr} onChange={(e) => setFullNameAr(e.target.value)}
                        readOnly={!edit}//if the status is not 6(not in edit part), then readonly with no editing cabapilities
                        />
                    </div>
                    {/*English Name*/}
                    <div className='form-group'>
                        <label>الاسم بالانجليزي</label>
                        <input type='text' value={fullNameEn} onChange={(e) => setFullNameEn(e.target.value)}
                        readOnly={!edit}//if the status is not 6(not in edit part), then readonly with no editing cabapilities
                        />
                    </div>
                    {/*job title edit will only show if the user is manager*/}
                    {role==='Manager' && (<div className='form-group'>
                        <label>المسمى الوظيفي</label>
                        <input type='text' value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}
                            readOnly={!edit}
                        />
                    </div>)}
                    {/*Uploading a new photo is possible only in edit status*/}
                    {edit && (
                        <div className='form-group'>
                            <label>صورة جديدة</label>
                            <input type='file' accept='image/*' onChange={handlePhotoChange}/>
                        </div>
                    )}

                    {/*Edit button, must show only with status 6 (edit mode)*/}
                    {edit && (
                        <button className='save-button' onClick={handleSave} disabled={saving}>{saving? 'انتظر قليلا' : 'حفظ'}</button>
                    )}
                </div>
            </div>
        </div>
    );

}

export default CardSetupPage;