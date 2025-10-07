import { useState, useEffect } from 'react'
import cloudbase from '../utils/cloudbase'

const CategoriesPage = ({ user }) => {
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [editingCategory, setEditingCategory] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    color: '#4ECDC4',
    icon: '📌',
    description: '',
    sortOrder: 0
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const result = await cloudbase.app.database()
        .collection('categories')
        .orderBy('sortOrder', 'asc')
        .get()
      // 解析JSON字符串格式的数据
      const categories = result.data.map(item =>
        typeof item === 'string' ? JSON.parse(item) : item
      )
      setCategories(categories)
    } catch (error) {
      console.error('加载分类失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name) {
      alert('请填写分类名称')
      return
    }

    setLoading(true)
    try {
      if (editingCategory) {
        // 更新分类
        await cloudbase.app.database()
          .collection('categories')
          .doc(editingCategory._id)
          .update({
            ...formData,
            updatedAt: new Date()
          })
      } else {
        // 添加新分类
        const maxSort = Math.max(...categories.map(c => c.sortOrder || 0), 0)
        await cloudbase.app.database().collection('categories').add({
          ...formData,
          sortOrder: maxSort + 1,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }

      resetForm()
      loadCategories()
    } catch (error) {
      console.error('保存分类失败:', error)
      alert('保存失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      color: category.color,
      icon: category.icon,
      description: category.description,
      sortOrder: category.sortOrder || 0
    })
    setShowAddForm(true)
  }

  const handleDelete = async (categoryId) => {
    if (!confirm('确定要删除这个分类吗？')) return

    try {
      await cloudbase.app.database()
        .collection('categories')
        .doc(categoryId)
        .update({
          isActive: false,
          updatedAt: new Date()
        })
      loadCategories()
    } catch (error) {
      console.error('删除分类失败:', error)
      alert('删除失败，请重试')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      color: '#4ECDC4',
      icon: '📌',
      description: '',
      sortOrder: 0
    })
    setEditingCategory(null)
    setShowAddForm(false)
  }

  const commonIcons = ['🍽️', '🚗', '🛍️', '🎮', '🏥', '📚', '🏠', '📌', '☕', '🎬', '🏃', '✈️', '🎁', '💻', '👕', '🍔']
  const commonColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#FFA07A', '#B8B8B8']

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
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 text-base-content">
          <span className="text-primary">🏷️</span> 分类管理
        </h1>
        <p className="text-base-content opacity-70">管理您的费用分类</p>
      </div>

      {/* 添加/编辑分类表单 */}
      {showAddForm && (
        <div className="card bg-base-100 shadow-lg mb-6">
          <div className="card-body">
            <h2 className="card-title">
              {editingCategory ? '编辑分类' : '添加分类'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">分类名称 *</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="分类名称"
                    className="input input-bordered"
                    required
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">图标</span>
                  </label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleInputChange}
                    placeholder="图标"
                    className="input input-bordered"
                    maxLength={2}
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">颜色</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {commonColors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={`w-8 h-8 rounded-full border-2 ${formData.color === color ? 'border-primary' : 'border-gray-300'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                  className="w-full h-10 rounded cursor-pointer"
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">常用图标</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {commonIcons.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, icon }))}
                      className={`btn btn-sm ${formData.icon === icon ? 'btn-primary' : 'btn-outline'}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">描述</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="分类描述"
                  className="textarea textarea-bordered"
                  rows={2}
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">排序</span>
                </label>
                <input
                  type="number"
                  name="sortOrder"
                  value={formData.sortOrder}
                  onChange={handleInputChange}
                  placeholder="排序权重"
                  className="input input-bordered"
                />
              </div>

              <div className="card-actions justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn-ghost"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? '保存中...' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 分类列表 */}
      <div className="card bg-base-100 shadow-lg">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title text-xl">分类列表</h2>
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn-primary"
            >
              ➕ 添加分类
            </button>
          </div>

          {categories.filter(cat => cat.isActive).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories
                .filter(cat => cat.isActive)
                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
                .map(category => (
                  <div key={category._id} className="card bg-base-200">
                    <div className="card-body p-4">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                          style={{ backgroundColor: category.color + '20' }}
                        >
                          {category.icon}
                        </div>
                        <div className="flex-grow">
                          <h3 className="font-semibold">{category.name}</h3>
                          {category.description && (
                            <p className="text-sm text-base-content/70">{category.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="card-actions justify-end mt-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="btn btn-sm btn-ghost"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(category._id)}
                          className="btn btn-sm btn-error btn-ghost"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-base-content/60">
              暂无分类，点击上方按钮添加第一个分类
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CategoriesPage