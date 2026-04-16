import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import './HomePage.css';

function HomePage(){
    const {user, logout}= useAuth();
    const navigate = useNavigate();

    //logout
    function handleLogout(){
        logout();
        navigate('/login');
    }

    return (
        <div className="home-page">
            <div className="navbar">
                <img src="/Qassim-Man-Logo-01.jpg" alt="logo" className="navbar-logo" />

                   <h2>إدارة البطاقات</h2>
                   <div className='navbar-user'>
                       <span>{user?.fullNameAr}</span>
                       {/*<span>{user?.role}</span>*/}
                       <button onClick={handleLogout} className="logout-button">تسجيل خروج</button>
                   </div>


            </div>

            {/*Content of the page*/}
            <div className="home-content">
                <h3>الصفحة الرئيسية</h3>

                <div className="cards-grid">

                    {/*طلب بطاقة*/}
                    <div className="card" onClick={() => navigate('/request/new')}>
                        <h3>تقديم طلب بطاقة</h3>
                    </div>

                    {/*طلباتي*/}
                    <div className="card" onClick={() => navigate('/requests?type=my')}>{/*the employee only sees their requestsفقط طلباته هو*/}
                        <h3>طلباتي</h3>
                    </div>

                    {/*الطلبات التي تحتاج لإجراء, لأدوار معينة فقط*/}
                    {/*المدير, موظف التواصل, مدير التواصل*/}
                    {(user?.role === 'Manager' || user?.role === 'CommStaff' || user?.role === 'CommManager') && (
                        <div className="card" onClick={() => navigate('/requests?type=incoming')}>
                            <h3>الطلبات الواردة من الموظفين</h3>
                        </div>
                    )}

                </div>
            </div>

        </div>
    );
}

export default HomePage;