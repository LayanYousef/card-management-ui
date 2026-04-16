import { useState, useEffect } from "react";
import {useNavigate, useSearchParams} from 'react-router-dom';
import api from '../api/axiosConfig';
import './RequestsPage.css';

function RequestsPage(){

    const navigate = useNavigate();
    const [requests, setRequests] = useState([]);//all requests
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');//searching for a request
    const [activeFilter, setActiveFilter] = useState('new');//filters: new , inProgress, previous
    const [currentPage, setCurrentPage] = useState(1);// current rendering page, intially rendering the first page
    const itemsInPage = 10; //rendering a 10 requests per page
    const [searchParams] = useSearchParams();// searches from the link url ex : // /requests?type=my
    const type = searchParams.get('type');//either my (my requests) or incoming (the other employees requests)

    const role = localStorage.getItem('role');//i need role b/c filtering depends on it

    //getting the requests
    async function fetchRequests() {
        try{
            setLoading(true);
            //console.log('employee:', localStorage.getItem('employeeNo')); 
            //console.log('type:', type);

            const endpoint = type === 'my'? '/api/CardRequest/my' : '/api/CardRequest';//seprating the private user request from the other ones

            const response = await api.get(endpoint);//get requests for the logged in user(by using 'Claims Principal' in .net)
            setRequests(response.data);
            //console.log(response.data);
        }catch(err){
            setError('تعذر جلب الطلبات');
        }finally{
            setLoading(false);
        }
    }
    //once loading the page, render the requests
    useEffect(() => {
        fetchRequests();
    }, []);

    //each filter has specefic statuses depending on the role
    function getFilterStatuses(filter){//filter that the user chooses: new, inProgress, previous
        const filterRole = {
            Employee: {
                new: [1],
                inProgress: [2,4,6,7],
                previous: [3,5,8,9,10,11]
            },
            Manager: {
                new: [1],
                inProgress:[2,4,6,7],
                previous:[3,5,8,9,10,11]
            },
            CommStaff:{
                new:[2],//after manager agreement 
                inProgress:[6,7],
                previous:[3,5,8,9,10,11]
            },
            CommManager:{
                new:[6],
                inProgress:[7],
                previous:[3,5,8,9,10,11]
            }
        };

        return filterRole[role][filter];
    }
    //filtering the requests depending on status and search
    const filtered = requests.filter(r => {//filtring the whole requests array, going through request by request
        //SEARCHING, if the request includes the 'search cretira' using eather name or national id, then assign it 
        const matchingSearching = r.fullNameAr?.includes(search) ||
         r.fullNameEn?.includes(search) ||
         r.nationalID?.includes(search) ||
         r.requesterEmployeeNo?.includes(search) ||
         r.requestTypeNameAr?.includes(search) ||
         r.statusNameAr?.includes(search) ||
         r.department?.includes(search) ||
         r.jobTitle?.includes(search);

        //check the status
        const statuses = getFilterStatuses(activeFilter);//get me the needed statuses depending on the active(selected) filter
        //console.log(requests[0]?.statusID, requests[0]?.statusNameAr);
        //console.log(requests[0].statusID);
        const matchingStatus = statuses === null || statuses.includes(Number(r.statusID));

        return matchingSearching && matchingStatus;
    });

    //requests for the CURRENT PAGE
    const allPages = Math.ceil(filtered.length / itemsInPage );// number of all pages = No. of requests / 10 (10 requests per page)
    //rendering a slice of resuests per page
    //ex : page = 2 , need requests from 10 to 19 requests
    //(current page '2') - 1 = 1
    // 1 * 10 = "10"
    // 2 * 10 = "20", last one wont be taken 
    //So it will render from 10 to 19, 10 items
    const pagination = filtered.slice((currentPage - 1) * itemsInPage, currentPage * itemsInPage);

    //OLD, WONT BE USED 
    /*getting the status depending in the requests
    //.map means creating an array of the statusNameAr for every requests
    const statuses = [...new Set(requests.map(r => r.statusNameAr))];*/

    //Date Formatting
    function formatDate(dateString){
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-SA');
    }

    //when NO SEARCHING go back to first page
    function handleSearch(e){
        setSearch(e.target.value);
        setCurrentPage(1);
    }

    //when NO FILTERING STATUS go back to first page
    function handleNewFilterMethod(filter){
        setActiveFilter(filter); 
        setCurrentPage(1);
    }

    if (loading) return <div className="loading">يتم عرض الطلبات</div>;
    if (error)   return <div className="error-page">{error}</div>;

    return (
        <div className="requests-page">
            <div className="requests-navbar">
                <img src="/Qassim-Man-Logo-01.jpg" alt="logo" className="navbar-logo" />
                <h2 className="navbar-title">{type === 'my' ? 'الطلبات' : 'الطلبات الواردة'}</h2>
                <button onClick={() => navigate('/home')} className="back-button">رجوع</button>
            </div>

            <div className="requests-container">
                {/*Searching and Filtering*/}
                <div className="toolbar">
                    {/*Search*/}
                    <input type="text" placeholder="بحث" value={search} onChange={handleSearch} className="search-input"/>
                    {/*New Filtering, New, inProgress, previous*/}
                    <div className="filter-area">
                        <button className="filter-button" onClick={() => handleNewFilterMethod('new')}>جديد</button>
                        <button className="filter-button" onClick={() => handleNewFilterMethod('inProgress')}>قيد الاجراء</button>
                        <button className="filter-button" onClick={() => handleNewFilterMethod('previous')}>السابقة</button>
                    </div>
                </div>
                {/*Rendering table*/}
                {pagination.length === 0 ? 
                (<div className="no-output">لايوجد طلبات حاليا</div>) :
                (<table className="requests-table">
                    <thead>
                        <tr>
                            <th>رقم الطلب</th>
                            <th>نوع الطلب</th>
                            <th>اسم الموظف</th>
                            <th>رقم الهوية</th>
                            <th>الرقم الوظيفي</th>
                            <th>حالة الطلب</th>
                            <th>التاريخ</th>
                            <th>تفاصيل الطلب</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pagination.map(request => (
                            <tr key={request.requestID}>
                                <td>{request.requestID}</td>
                                <td>{request.requestTypeNameAr}</td>
                                <td>{request.fullNameAr}</td>
                                <td>{request.nationalID}</td>
                                <td>{request.requesterEmployeeNo}</td>
                                <td>
                                    <span>
                                        {request.statusNameAr}
                                    </span>
                                </td>
                                <td>{formatDate(request.createdAt)}</td>
                                <td>
                                    <div className="buttons-div">
                                   {/*dont forget to pass the type to seprate wether it is private user requests, or their employee requests*/}
                                    {/*it would be something like : /requests/1?type=(my or incoming)*/}
                                    <button className="details-button" onClick={() => navigate(`/requests/${request.requestID}?type=${type}`)}>عرض</button>
                                    {/*زر تسليم العهدة الجديد يكون هنا*/}
                                    {role === 'CommManager' && request.statusID === 9 && (
                                        <button className="details-button" onClick={ async () => {
                                            await api.post(`/api/CardRequest/${request.requestID}/custody`, {reason:''});
                                            fetchRequests();//update
                                        }}>تسليم عهدة</button>
                                    )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {/*Pagination*/}
            {allPages > 1 && (
                <div className="pagination">
                    <button onClick={() => setCurrentPage(p => p-1)}
                       /* no pagination = no previous page, if the requests can fit in the first page only*/
                        disabled={currentPage === 1}
                        className="page-button">الصفحة السابقة</button>

                        <span className="page-info">
                            {currentPage} / {allPages}
                        </span>

                        <button onClick={() => setCurrentPage(p => p+1)}
                        /* no pagination, no next page, when the current page is the last page*/
                        disabled={currentPage === allPages} className="page-button">الصفحة التالية</button>
                </div>
            )}


            </div>
        </div>
    );

}

export default RequestsPage;