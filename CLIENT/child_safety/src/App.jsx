import { LogIn } from 'lucide-react'
import React from 'react'
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import Login from './Components/Login'
import Register from './Components/RegistrationPage'
import ForgotPasswordFlow from './Components/ForgotPasswordFlow'
import UserDashboard from './Components/UserDashboard'
import ChangePasswordFlow from './Components/ChangePassword'
import AdminDashboard from './Components/AdminDashboard'

function App() {
  return (
    <div>
      <Router>
        <Routes>
          {/* <Route path='/' element={</>}/> */}
          <Route path='/' element={<Login/>}/>
          <Route path='/register' element={<Register/>}/> 
          <Route path="/forgot-password" element={<ForgotPasswordFlow />} />
          <Route path='/child-dashboard' element={<UserDashboard />} />
          <Route path='/admin-dashboard' element={<AdminDashboard />} />
          <Route path='/change-password' element={<ChangePasswordFlow/>}/>
        </Routes>
      </Router>
    </div>
  )
}

export default App