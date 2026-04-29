import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Books from './pages/Books'
import Readers from './pages/Readers'
import Records from './pages/Records'
import MainLayout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<PrivateRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Books />} />
            <Route path="/readers" element={<Readers />} />
            <Route path="/records" element={<Records />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
