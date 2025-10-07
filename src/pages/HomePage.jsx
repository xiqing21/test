import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import cloudbase from '../utils/cloudbase'

const HomePage = ({ user }) => {
  const [loading, setLoading] = useState(true)
  const [recentExpenses, setRecentExpenses] = useState([])
  const [todayStats, setTodayStats] = useState({
    total: 0,
    count: 0
  })
  const [monthlyStats, setMonthlyStats] = useState({
    total: 0,
    count: 0,
    budget: 5000
  })

  useEffect(() => {
    if (user?.uid) {
      loadDashboardData()
    } else {
      setLoading(false)
    }
  }, [user])

  const loadDashboardData = async () => {
    try {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

      // 加载最近支出
      const recentResult = await cloudbase.app.database()
        .collection('expenses')
        .where({ userId: user.uid })
        .orderBy('date', 'desc')
        .limit(5)
        .get()

      // 获取今日支出
      const todayResult = await cloudbase.app.database()
        .collection('expenses')
        .where({
          userId: user.uid,
          date: cloudbase.app.database().command.gte(today)
        })
        .get()

      // 获取本月支出
      const monthlyResult = await cloudbase.app.database()
        .collection('expenses')
        .where({
          userId: user.uid,
          date: cloudbase.app.database().command.gte(monthStart)
        })
        .get()

      // 加载分类信息
      const categoriesResult = await cloudbase.app.database()
        .collection('categories')
        .get()

      // 解析JSON字符串格式的数据
      const todayExpenses = todayResult.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      const monthlyExpenses = monthlyResult.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      const recentExpenses = recentResult.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      const categories = categoriesResult.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )

      // 计算统计数据
      const todayTotal = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
      const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0)

      setTodayStats({
        total: todayTotal,
        count: todayExpenses.length
      })

      setMonthlyStats({
        total: monthlyTotal,
        count: monthlyExpenses.length,
        budget: 5000 // 可以从用户设置中获取
      })

      // 为支出记录添加分类信息
      const activeCategories = categories.filter(cat => cat.isActive !== false)
      const expensesWithCategories = recentExpenses.map(expense => {
        const category = activeCategories.find(c => c._id === expense.categoryId)
        return {
          ...expense,
          category
        }
      })

      setRecentExpenses(expensesWithCategories)
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return `¥${amount.toFixed(2)}`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const budgetPercentage = (monthlyStats.total / monthlyStats.budget * 100).toFixed(1)

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex justify-center items-center h-64">
          <div className="loading loading-spinner loading-lg text-primary"></div>
          <p className="ml-2">加载中...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="hero min-h-screen bg-base-200">
        <div className="hero-content text-center">
          <div className="max-w-md">
            <h1 className="text-5xl font-bold">
              💰 费用追踪器
            </h1>
            <p className="py-6">
              记录、分类、统计您的个人/家庭开支，让理财更简单
            </p>
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title">请先登录</h2>
                <p>登录后开始使用费用追踪功能</p>
                <div className="card-actions justify-end">
                  <button className="btn btn-primary" disabled>
                    登录中...
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      {/* 欢迎区域 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-base-content">
          👋 欢迎回来，{user.nickName || '用户'}！
        </h1>
        <p className="text-base-content opacity-70">
          今天是 {new Date().toLocaleDateString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* 快速操作 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link to="/add-expense" className="card bg-primary text-primary-content shadow-lg hover:shadow-xl transition-shadow">
          <div className="card-body text-center">
            <div className="text-4xl mb-2">➕</div>
            <h2 className="card-title text-lg">添加支出</h2>
            <p className="text-sm opacity-80">记录一笔新支出</p>
          </div>
        </Link>

        <Link to="/statistics" className="card bg-secondary text-secondary-content shadow-lg hover:shadow-xl transition-shadow">
          <div className="card-body text-center">
            <div className="text-4xl mb-2">📈</div>
            <h2 className="card-title text-lg">统计分析</h2>
            <p className="text-sm opacity-80">查看支出统计</p>
          </div>
        </Link>

        <Link to="/categories" className="card bg-accent text-accent-content shadow-lg hover:shadow-xl transition-shadow">
          <div className="card-body text-center">
            <div className="text-4xl mb-2">🏷️</div>
            <h2 className="card-title text-lg">分类管理</h2>
            <p className="text-sm opacity-80">管理费用分类</p>
          </div>
        </Link>
      </div>

      {/* 统计概览 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card bg-base-100 shadow-lg border border-base-300">
          <div className="card-body">
            <h2 className="card-title text-base-content">
              💵 今日支出
            </h2>
            <div className="text-3xl font-bold text-primary mb-2">
              {formatCurrency(todayStats.total)}
            </div>
            <div className="text-sm text-base-content opacity-70">
              {todayStats.count} 笔交易
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow-lg border border-base-300">
          <div className="card-body">
            <h2 className="card-title text-base-content">
              📊 本月支出
            </h2>
            <div className="text-3xl font-bold text-secondary mb-2">
              {formatCurrency(monthlyStats.total)}
            </div>
            <div className="flex justify-between items-center text-sm text-base-content opacity-70">
              <span>{monthlyStats.count} 笔交易</span>
              <span>预算: {formatCurrency(monthlyStats.budget)}</span>
            </div>
            <div className="w-full bg-base-300 rounded-full h-2 mt-2">
              <div
                className={`h-2 rounded-full ${parseFloat(budgetPercentage) > 80 ? 'bg-error' : 'bg-success'}`}
                style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
              ></div>
            </div>
            <div className={`text-xs mt-1 ${parseFloat(budgetPercentage) > 80 ? 'text-error' : 'text-success'}`}>
              已使用预算 {budgetPercentage}%
            </div>
          </div>
        </div>
      </div>

      {/* 最近支出 */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title text-xl">
              📋 最近支出
            </h2>
            <Link to="/statistics" className="btn btn-sm btn-outline">
              查看全部
            </Link>
          </div>

          {recentExpenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>日期</th>
                    <th>分类</th>
                    <th>描述</th>
                    <th className="text-right">金额</th>
                  </tr>
                </thead>
                <tbody>
                  {recentExpenses.map(expense => (
                    <tr key={expense._id}>
                      <td>{formatDate(expense.date)}</td>
                      <td>
                        <span className="flex items-center space-x-1">
                          <span>{expense.category?.icon}</span>
                          <span>{expense.category?.name}</span>
                        </span>
                      </td>
                      <td>{expense.description}</td>
                      <td className="text-right font-semibold text-error">
                        -{formatCurrency(expense.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-base-content/60">
              <div className="text-4xl mb-4">📝</div>
              <p className="mb-4">还没有支出记录</p>
              <Link to="/add-expense" className="btn btn-primary">
                添加第一笔支出
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default HomePage 