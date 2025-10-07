import { useEffect, useState } from 'react'
import { HashRouter as Router, Routes, Route } from 'react-router-dom'
import cloudbase from './utils/cloudbase'
import HomePage from './pages/HomePage'
import AddExpensePage from './pages/AddExpensePage'
import StatisticsPage from './pages/StatisticsPage'
import CategoriesPage from './pages/CategoriesPage'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import './App.css'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // 初始化登录
    const initAuth = async () => {
      try {
        console.log('开始登录...');
        const authState = await cloudbase.ensureLogin()
        console.log('登录成功', authState);
        setIsLoggedIn(true)
        setUser(authState.user || authState)
      } catch (error) {
        console.error('登录失败', error)
      } finally {
        console.log('设置loading状态为false');
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-primary"></div>
        <p className="ml-2">加载中...</p>
      </div>
    )
  }

  console.log('渲染主应用UI');

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar user={user} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<HomePage user={user} />} />
            <Route path="/add-expense" element={<AddExpensePage user={user} />} />
            <Route path="/statistics" element={<StatisticsPage user={user} />} />
            <Route path="/categories" element={<CategoriesPage user={user} />} />
            <Route path="*" element={<HomePage user={user} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default App
