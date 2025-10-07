import { useState, useEffect } from 'react'
import cloudbase from '../utils/cloudbase'

const StatisticsPage = ({ user }) => {
  const [loading, setLoading] = useState(true)
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [timeRange, setTimeRange] = useState('month')
  const [totalAmount, setTotalAmount] = useState(0)
  const [categoryStats, setCategoryStats] = useState([])

  useEffect(() => {
    if (user?.uid) {
      loadData()
    }
  }, [user, timeRange])

  const loadData = async () => {
    setLoading(true)
    try {
      // 加载分类
      const categoriesResult = await cloudbase.app.database()
        .collection('categories')
        .get()
      // 解析JSON字符串格式的数据并过滤掉非活跃的记录
      const categories = categoriesResult.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      const activeCategories = categories.filter(cat => cat.isActive !== false)
      setCategories(activeCategories)

      // 计算时间范围
      const now = new Date()
      let startDate = new Date()

      switch (timeRange) {
        case 'week':
          startDate.setDate(now.getDate() - 7)
          break
        case 'month':
          startDate.setMonth(now.getMonth() - 1)
          break
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1)
          break
        default:
          startDate.setMonth(now.getMonth() - 1)
      }

      // 加载支出记录
      const expensesResult = await cloudbase.app.database()
        .collection('expenses')
        .where({
          userId: user.uid,
          date: cloudbase.app.database().command.gte(startDate)
        })
        .orderBy('date', 'desc')
        .get()

      // 解析JSON字符串格式的数据
      const expenses = expensesResult.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      setExpenses(expenses)

      // 计算统计数据
      calculateStatistics(expenses, categories)
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStatistics = (expenses, categories) => {
    // 计算总金额
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)
    setTotalAmount(total)

    // 按分类统计
    const categoryMap = new Map()
    categories.forEach(category => {
      categoryMap.set(category._id, {
        ...category,
        total: 0,
        count: 0,
        percentage: 0
      })
    })

    expenses.forEach(expense => {
      const category = categoryMap.get(expense.categoryId)
      if (category) {
        category.total += expense.amount
        category.count += 1
      }
    })

    // 计算百分比并排序
    const stats = Array.from(categoryMap.values())
      .filter(cat => cat.total > 0)
      .map(cat => ({
        ...cat,
        percentage: total > 0 ? (cat.total / total * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.total - a.total)

    setCategoryStats(stats)
  }

  const formatCurrency = (amount) => {
    return `¥${amount.toFixed(2)}`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('zh-CN')
  }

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

  return (
    <div className="container mx-auto p-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 text-base-content">
          <span className="text-primary">📈</span> 统计分析
        </h1>
        <p className="text-base-content opacity-70">查看您的支出趋势和分布情况</p>
      </div>

      {/* 时间范围选择 */}
      <div className="card bg-base-100 shadow-lg border border-base-300 mb-6">
        <div className="card-body">
          <h2 className="card-title text-lg mb-4 text-base-content">选择时间范围</h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTimeRange('week')}
              className={`btn ${timeRange === 'week' ? 'btn-primary' : 'btn-outline'} border-opacity-50`}
            >
              本周
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`btn ${timeRange === 'month' ? 'btn-primary' : 'btn-outline'} border-opacity-50`}
            >
              本月
            </button>
            <button
              onClick={() => setTimeRange('year')}
              className={`btn ${timeRange === 'year' ? 'btn-primary' : 'btn-outline'} border-opacity-50`}
            >
              本年
            </button>
          </div>
        </div>
      </div>

      {/* 总支出概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card bg-primary text-primary-content shadow-lg">
          <div className="card-body text-center">
            <h2 className="card-title text-lg">总支出</h2>
            <div className="text-3xl font-bold">{formatCurrency(totalAmount)}</div>
            <div className="text-sm opacity-80">{expenses.length} 笔记录</div>
          </div>
        </div>

        <div className="card bg-secondary text-secondary-content shadow-lg">
          <div className="card-body text-center">
            <h2 className="card-title text-lg">平均每日</h2>
            <div className="text-3xl font-bold">
              {formatCurrency(timeRange === 'week' ? totalAmount / 7 : timeRange === 'month' ? totalAmount / 30 : totalAmount / 365)}
            </div>
            <div className="text-sm opacity-80">按{timeRange === 'week' ? '天' : timeRange === 'month' ? '月' : '年'}均分</div>
          </div>
        </div>

        <div className="card bg-accent text-accent-content shadow-lg">
          <div className="card-body text-center">
            <h2 className="card-title text-lg">最大分类</h2>
            <div className="text-2xl font-bold">
              {categoryStats[0] ? `${categoryStats[0].icon} ${categoryStats[0].name}` : '暂无'}
            </div>
            <div className="text-sm opacity-80">
              {categoryStats[0] ? formatCurrency(categoryStats[0].total) : '暂无数据'}
            </div>
          </div>
        </div>
      </div>

      {/* 分类统计 */}
      <div className="card bg-base-100 shadow-lg mb-6">
        <div className="card-body">
          <h2 className="card-title text-xl mb-4">
            <span className="text-primary">🏷️</span> 分类支出分布
          </h2>

          {categoryStats.length > 0 ? (
            <div className="space-y-4">
              {categoryStats.map((category, index) => (
                <div key={category._id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                         style={{ backgroundColor: category.color + '20' }}>
                      {category.icon}
                    </div>
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold">{category.name}</span>
                      <span className="text-sm text-base-content/70">
                        {formatCurrency(category.total)} ({category.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-base-300 rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${category.percentage}%`,
                          backgroundColor: category.color
                        }}
                      ></div>
                    </div>
                    <div className="text-xs text-base-content/60 mt-1">
                      {category.count} 笔记录
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-base-content/60">
              暂无支出记录
            </div>
          )}
        </div>
      </div>

      {/* 最近支出记录 */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <h2 className="card-title text-xl mb-4">
            <span className="text-primary">📋</span> 最近支出记录
          </h2>

          {expenses.length > 0 ? (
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
                  {expenses.slice(0, 10).map(expense => {
                    const category = categories.find(c => c._id === expense.categoryId)
                    return (
                      <tr key={expense._id}>
                        <td>{formatDate(expense.date)}</td>
                        <td>
                          <span className="flex items-center space-x-1">
                            <span>{category?.icon}</span>
                            <span>{category?.name}</span>
                          </span>
                        </td>
                        <td>{expense.description}</td>
                        <td className="text-right font-semibold text-error">
                          -{formatCurrency(expense.amount)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-base-content/60">
              暂无支出记录
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StatisticsPage