import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user }) => {
  const [theme, setTheme] = useState('light');
  const location = useLocation();

  // 检测是否是活跃路由
  const isActive = (path) => location.pathname === path;

  // 切换主题
  const toggleTheme = () => {
    const themes = ['light', 'dark', 'cupcake', 'synthwave', 'retro', 'cyberpunk'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    const newTheme = themes[nextIndex];
    setTheme(newTheme);
  };

  // 应用主题
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="navbar bg-base-100 shadow-lg">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
          </div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
            <li><Link to="/" className={isActive('/') ? 'active' : ''}>📊 首页</Link></li>
            <li><Link to="/add-expense" className={isActive('/add-expense') ? 'active' : ''}>➕ 添加支出</Link></li>
            <li><Link to="/statistics" className={isActive('/statistics') ? 'active' : ''}>📈 统计分析</Link></li>
            <li><Link to="/categories" className={isActive('/categories') ? 'active' : ''}>🏷️ 分类管理</Link></li>
          </ul>
        </div>
        <Link to="/" className="btn btn-ghost text-xl normal-case">
          <span className="text-primary">💰</span>
          <span className="text-secondary">费用追踪</span>
        </Link>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          <li><Link to="/" className={isActive('/') ? 'active' : ''}>📊 首页</Link></li>
          <li><Link to="/add-expense" className={isActive('/add-expense') ? 'active' : ''}>➕ 添加支出</Link></li>
          <li><Link to="/statistics" className={isActive('/statistics') ? 'active' : ''}>📈 统计分析</Link></li>
          <li><Link to="/categories" className={isActive('/categories') ? 'active' : ''}>🏷️ 分类管理</Link></li>
        </ul>
      </div>
      <div className="navbar-end">
        {user && (
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
              <div className="w-10 rounded-full bg-primary text-primary-content flex items-center justify-center">
                {user.nickName ? user.nickName.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
              <li className="menu-title">{user.nickName || '用户'}</li>
              <li><a>个人设置</a></li>
              <li><a>退出登录</a></li>
            </ul>
          </div>
        )}
        <button onClick={toggleTheme} className="btn btn-circle btn-ghost ml-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Navbar; 