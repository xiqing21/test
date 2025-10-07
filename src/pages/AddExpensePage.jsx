import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import cloudbase from '../utils/cloudbase'

const AddExpensePage = ({ user }) => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])
  const [tags, setTags] = useState([])

  const [formData, setFormData] = useState({
    amount: '',
    categoryId: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: '',
    location: '',
    tags: []
  })

  useEffect(() => {
    loadCategories()
    loadPaymentMethods()
    loadTags()
  }, [])

  const loadCategories = async () => {
    try {
      const result = await cloudbase.app.database()
        .collection('categories')
        .orderBy('sortOrder', 'asc')
        .get()

      // 尝试解析数据，处理可能的JSON字符串格式
      let categories = result.data.map(item => {
        if (typeof item === 'string') {
          try {
            return JSON.parse(item)
          } catch (e) {
            return null
          }
        }
        return item
      }).filter(Boolean)

      // 按sortOrder排序
      categories.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

      // 过滤活跃的分类
      const activeCategories = categories.filter(cat => cat.isActive !== false)
      setCategories(activeCategories)
    } catch (error) {
      console.error('加载分类失败:', error)
    }
  }

  const loadPaymentMethods = async () => {
    try {
      const result = await cloudbase.app.database()
        .collection('payment_methods')
        .orderBy('sortOrder', 'asc')
        .get()

      // 尝试解析数据，处理可能的JSON字符串格式
      let methods = result.data.map(item => {
        if (typeof item === 'string') {
          try {
            return JSON.parse(item)
          } catch (e) {
            return null
          }
        }
        return item
      }).filter(Boolean) // 过滤掉解析失败的项

      // 按sortOrder排序
      methods.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

      // 过滤活跃的支付方式
      const activeMethods = methods.filter(method => method.isActive !== false)
      setPaymentMethods(activeMethods)
    } catch (error) {
      console.error('加载支付方式失败:', error)
    }
  }

  const loadTags = async () => {
    try {
      const result = await cloudbase.app.database()
        .collection('tags')
        .where({ isActive: true })
        .get()
      // 解析JSON字符串格式的数据
      const tags = result.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      setTags(tags)
    } catch (error) {
      console.error('加载标签失败:', error)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleTagToggle = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter(id => id !== tagId)
        : [...prev.tags, tagId]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user?.uid) {
      alert('请先登录')
      return
    }

    if (!formData.amount || !formData.categoryId || !formData.description) {
      alert('请填写必填字段')
      return
    }

    setLoading(true)
    try {
      await cloudbase.app.database().collection('expenses').add({
        userId: user.uid,
        amount: parseFloat(formData.amount),
        categoryId: formData.categoryId,
        description: formData.description,
        date: new Date(formData.date),
        paymentMethod: formData.paymentMethod || '',
        location: formData.location || '',
        tags: formData.tags,
        createdAt: new Date(),
        updatedAt: new Date()
      })

      alert('添加成功！')
      navigate('/')
    } catch (error) {
      console.error('添加支出失败:', error)
      alert('添加失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <div className="card bg-base-100 shadow-xl border border-base-300">
        <div className="card-body">
          <h1 className="card-title text-2xl mb-6 text-base-content">
            <span className="text-primary">➕</span> 添加支出记录
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 金额输入 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">💰 金额 *</span>
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                placeholder="0.00"
                className="input input-bordered input-lg w-full bg-base-100 text-base-content"
                required
              />
            </div>

            {/* 分类选择 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">🏷️ 分类 *</span>
              </label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="select select-bordered w-full bg-base-100 text-base-content"
                required
              >
                <option value="">请选择分类</option>
                {categories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 描述输入 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">📝 描述 *</span>
              </label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="支出描述"
                className="input input-bordered w-full bg-base-100 text-base-content"
                required
              />
            </div>

            {/* 日期选择 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">📅 日期</span>
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="input input-bordered w-full bg-base-100 text-base-content"
              />
            </div>

            {/* 支付方式 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">💳 支付方式</span>
              </label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleInputChange}
                className="select select-bordered w-full bg-base-100 text-base-content"
              >
                <option value="">请选择支付方式</option>
                {paymentMethods.map(method => (
                  <option key={method._id} value={method.name}>
                    {method.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 地点 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">📍 地点</span>
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="支出地点"
                className="input input-bordered w-full bg-base-100 text-base-content"
              />
            </div>

            {/* 标签选择 */}
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold text-base-content">🏷️ 标签</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <button
                    key={tag._id}
                    type="button"
                    onClick={() => handleTagToggle(tag._id)}
                    className={`btn btn-sm ${formData.tags.includes(tag._id) ? 'btn-primary' : 'btn-outline'} border-opacity-50`}
                    style={{
                      borderColor: tag.color,
                      backgroundColor: formData.tags.includes(tag._id) ? tag.color : 'transparent',
                      color: formData.tags.includes(tag._id) ? 'white' : tag.color
                    }}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 提交按钮 */}
            <div className="card-actions justify-end mt-8">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn btn-ghost"
              >
                取消
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? '添加中...' : '确认添加'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AddExpensePage