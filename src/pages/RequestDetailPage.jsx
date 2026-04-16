import {useState, useEffect} from 'react';
import {useParams, useNavigate, useSearchParams} from 'react-router-dom';// Params : to use id as a parameter in navigation ex:/requests/1
import api from '../api/axiosConfig';
import './RequestDetailPage.css';


function RequestDetailPage(){
    const {id} = useParams();
    const navigate = useNavigate();

    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);//loading the page
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    //dialog(pop up) for approving or rjecting
    const [displayApproveDialog, setDisplayApprovDialog] = useState(false);//intially dont show
    const [displayRejectDialog, setDisplayRejectDialog] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    //THINK AGAIN
    const [rejectError, setRejectError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);//loading actions: approve, reject

    //Approve and Reject dialog showing is dependent on the role, so:
    const role = localStorage.getItem('role');

    const [searchParams] = useSearchParams();
    const type = searchParams.get('type');

    //get request data
    async function fetchRequest() {
        try{
            setLoading(true);
            const response = await api.get(`/api/CardRequest/${id}`);
            setRequest(response.data);
            console.log(response.data);
        }catch(err){
            setError('خطأ في عرض الطلب');
        }finally{
            setLoading(false);
        }
    }

    //calling display request details on page load
    useEffect(() => {
        fetchRequest();
    }, [id]);//for a specefic request (id)

    //Approving 
    async function handleApprove() {
        setActionLoading(true);
        try{
            await api.post(`/api/CardRequest/${id}/approve`, {reason: ''});//calling the api
            setDisplayApprovDialog(false);//after approve, stop display
            setSuccessMsg('تمت الموافقة على الطلب');
            fetchRequest();//getting the request again after changing the status
        }catch (err){
            setError('خطأ في الموافقة على الطلب');
        }finally{
            setActionLoading(false);
        }
    }

    //Rejecting 
    async function handleReject() {
        if(!rejectReason.trim()){
            setRejectError('يجب ادخال سبب الرفض');
            return;//stop when there are no reason
        }
        setActionLoading(true);
        try{
            await api.post(`/api/CardRequest/${id}/reject`, {reason: rejectReason});//calling the api
            setDisplayRejectDialog(false);//after reject, stop display
            setRejectReason('');//re initilize
            setSuccessMsg('تمت رفض الطلب');
            fetchRequest();//getting the request again after changing the status
        }catch (err){
            setError('خطأ في الرفض على الطلب');
        }finally{
            setActionLoading(false);
        }
    }

    //Date Format
    function formatDate(dateString){
        return new Date(dateString).toLocaleDateString('ar-SA');
    }

    if(loading){
        return <div className='loading'>جاري تحميل تفاصيل الطلب</div>;
    }
    if(error){
        return <div className='error-page'>{error}</div>;
    }
    if(!request) return null;


    return(
        <div className='detail-page'>

            <div className='detail-navbar'>
                <img src="/Qassim-Man-Logo-01.jpg" alt="logo" className="navbar-logo"/>
                <h2 className="navbar-title">تفاصيل الطلب</h2>
                {/*it would be something like : /requests?type=(my or incoming)*/}
                <button onClick={() => navigate(`/requests?type=${type}`)} className="back-button">رجوع</button>
            </div>

            <div className='detail-container'>
                {/*Success Message*/}
                {successMsg && <div className='success-msg'>{successMsg}</div>}

                <div className='detail-part'>
                    <h2>تفاصيل الطلب</h2>
                    <div className='detail-grid'>
                        {/*Requests Items*/}
                        <div className='detail-item'>
                            <span className='detail-label'>رقم الطلب</span>
                            <span className='detail-value'>{request.requestID}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>الرقم الوظيفي</span>
                            <span className='detail-value'>{request.requesterEmployeeNo}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>الاسم بالعربي</span>
                            <span className='detail-value'>{request.fullNameAr}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>الاسم بالانجليزي</span>
                            <span className='detail-value'>{request.fullNameEn}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>رقم الهوية</span>
                            <span className='detail-value'>{request.nationalID}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>رقم الجوال</span>
                            <span className='detail-value'>{request.phoneNumber}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>الجنسية</span>
                            <span className='detail-value'>{request.nationality}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>القسم</span>
                            <span className='detail-value'>{request.department}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>المرتبة</span>
                            <span className='detail-value'>{request.rank}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>المسمى الوظيفي</span>
                            <span className='detail-value'>{request.jobTitle}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>الجنس</span>
                            <span className='detail-value'>{request.gender === 1 ? 'أنثى' : 'ذكر'}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>نوع الطلب</span>
                            <span className='detail-value'>{request.requestTypeNameAr}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>تاريخ تقديم الطلب</span>
                            <span className='detail-value'>{formatDate(request.createdAt)}</span>
                        </div>
                        <div className='detail-item'>
                            <span className='detail-label'>حالة الطلب</span>
                            <span className='detail-value'>{request.statusNameAr}</span>
                        </div>
                    </div>
                </div>
                
                {/*Action buttons depending on the role of the employee*/}
                <div className='action-buttons'>

                    {/* 1 New Status = Manager*/}
                    {role === 'Manager' && request.statusID === 1 && (
                        <>
                          <button className='approve-button' onClick={() => setDisplayApprovDialog(true)}>موافق</button>
                          <button className='reject-button' onClick={() => setDisplayRejectDialog(true)}>رفض</button>
                        </>
                    )}

                    {/* 2 is a status that have been approved by the manager so = communication staff, موظف التواصل*/}
                    {role === 'CommStaff' && request.statusID === 2 && (
                        <>
                          <button className='approve-button' onClick={() => setDisplayApprovDialog(true)}>موافق</button>
                          <button className='reject-button' onClick={() => setDisplayRejectDialog(true)}>رفض</button>
                        </>
                    )}

                    {/* 6 is a status that have been approved by the commStaff so = communication manager , مدير التواصل, حالة الطباعة */}
                    {role === 'CommManager' && request.statusID === 6 && (
                        <>
                          <button className='approve-button' onClick={() => setDisplayApprovDialog(true)}>الاعتماد</button>
                          <button className='reject-button' onClick={() => setDisplayRejectDialog(true)}>رفض</button>
                        </>
                    )}
                    {/*AGAIN 6 is a status for printing but with role of 'Manager, used when the managaer wants to change the job title*/}
                    {role === 'Manager' && request.statusID === 6 && (
                        <button className='approve-button' onClick={() => navigate(`/requests/${id}/setup`)}>تعديل المسمى الوظيفي</button>
                    )}

                    {/* 7 is a status that have been approved by the communication manager so =  حالة الاعتماد يتم تسليم OTP */}
                    {role === 'CommManager' && request.statusID === 7 && (
                          <button className='approve-button' onClick={() => navigate(`/requests/${id}/deliver`)}>تسليم OTP</button>
                    )}

                    {/* 9 is a status that have been deliver by OTP so = تم التسليم*/}
                    {/* العهدة تغير مكانها
                    {role === 'CommManager' && request.statusID === 9 && (
                          <button className='approve-button' onClick={async () => {
                            await api.post(`/api/CardRequest/${request.requestID}/custody`, {reason:''});
                            setSuccessMsg("تم تسليم العهدة");
                            fetchRequest();
                          }}>تسليم عهدة</button>
                    )}*/}

                    {/*6 is a status for printing card done by Communiation Staff حالة الطباعة*/}
                    {role === 'CommStaff' && request.statusID === 6 &&(
                        <button className='approve-button' onClick={() => navigate(`/requests/${id}/setup`)
                    }>اعداد البطاقة</button>
                    )}

                </div>
            </div>

            {/*Display Approve Dialog*/}
            {displayApproveDialog && (
                <div className='modal-class'>
                    <div className='modal'>
                        <h4>هل انت متأكد من الموافقة لهذا الطلب؟</h4>
                        <div className="modal-buttons">
                            <button className='approve-button' onClick={handleApprove} disabled={actionLoading}>{/*Stop laoding*/}
                                {actionLoading ? 'انتظر قليلا' : 'تأكيد'}
                            </button>
                            <button className='cancel-button' onClick={() => setDisplayApprovDialog(false)}>تراجع</button>{/*No Approve = No Dialog*/}
                        </div>
                    </div>
                </div>
            )}

            {/*Display Reject Dialog*/}
            {displayRejectDialog && (
                <div className='modal-class'>
                    <div className='modal'>
                        <h4>ادخل سبب الرفض</h4>
                        <div className="modal-buttons">
                            <textarea value={rejectReason} onChange={(e) => {
                                setRejectReason(e.target.value);
                                setRejectError(null);//rejecting is done so no errors
                            }} className='reject-text'/>

                            {rejectError && <span className="error">{rejectError}</span>}

                              <div className="modal-buttons">

                                 <button className="reject-button" onClick={handleReject} disabled={actionLoading}>
                                    {actionLoading ? 'انتظر قليلا' : 'رفض'}
                                 </button>

                                 <button className='cancel-button' onClick={() => {
                                    setDisplayRejectDialog(false);//canceld, dont display
                                    setRejectReason('');//canceled, no reason
                                    setRejectError(null);//canceled, no errors needed to be assigned or displayed
                                 }}>تراجع</button>
                             </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default RequestDetailPage;