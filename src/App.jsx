import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
//Routes will contain ALL of the links
//Route is for a single path (a single page)
import {AuthProvider} from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import RequestFormPage from './pages/RequestFormPage';
import RequestsPage from './pages/RequestsPage';
import RequestDetailPage from './pages/RequestDetailPage';
import CardSetupPage from './pages/CardSetupPage';
import DeliverOTPPage from './pages/DeliverPage';

function App(){
  return(
    <AuthProvider>{/*provides the pf the user and their token to be used in this page*/}
      <BrowserRouter>{/*enabling the user to move to other pages*/}
       <Routes>{/*Contains all the routes*/}
        {/*Login Page does NOT need protection from unauthorized users*/}
         <Route path="/login" element={<LoginPage/>}/>
         {/*Home Page need Protection*/}
         <Route path="/home" element={<ProtectedRoute><HomePage/></ProtectedRoute>} />
         <Route path="/request/new" element={<ProtectedRoute><RequestFormPage/></ProtectedRoute>}/>
         <Route path="/requests" element={<ProtectedRoute><RequestsPage/></ProtectedRoute>}></Route>
         <Route path="/requests/:id" element={<ProtectedRoute><RequestDetailPage/></ProtectedRoute>}></Route>
         {/*card setup only the manager and commStaff are allowed to enter*/}
         <Route path="/requests/:id/setup" element={<ProtectedRoute allowedRoles={['CommStaff', 'Manager']}><CardSetupPage/></ProtectedRoute>}></Route>
         {/*dliver otp only the CommManager is allowed to enter*/}
         <Route path="/requests/:id/deliver" element={<ProtectedRoute allowedRoles={['CommManager']}><DeliverOTPPage/></ProtectedRoute>}></Route>
         <Route path="/" element={<Navigate to="/login"/>}/>{/*when the user enters '/' as a path it will navigate them to login page auto*/}
       </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;//must export any fundtion that I want to render