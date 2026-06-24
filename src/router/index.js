import Vue from 'vue'
import VueRouter from 'vue-router'
import Dashboard from '@/views/Dashboard'
import Permission from '@/views/Permission'
import PermissionApply from '@/views/PermissionApply'
import Organization from '@/views/Organization'
import Setting from '@/views/Setting'
import Scheduler from '@/views/Scheduler'
import Login from '@/views/Login'
import AuditLog from '@/views/AuditLog'
import store from '@/store'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requireAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requireAuth: false }
  },
  {
    path: '/permission',
    name: 'Permission',
    component: Permission,
    meta: { requireAuth: true }
  },
  {
    path: '/permission-apply',
    name: 'PermissionApply',
    component: PermissionApply,
    meta: { requireAuth: true }
  },
  {
    path: '/organization',
    name: 'Organization',
    component: Organization,
    meta: { requireAuth: true }
  },
  {
    path: '/setting',
    name: 'Setting',
    component: Setting,
    meta: { requireAuth: true }
  },
  {
    path: '/scheduler',
    name: 'Scheduler',
    component: Scheduler,
    meta: { requireAuth: true }
  },
  {
    path: '/audit-log',
    name: 'AuditLog',
    component: AuditLog,
    meta: { requireAuth: true }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 辅助函数：验证token是否有效
function isValidToken(token) {
  /**
   * 验证token是否有效
   * 对于真实JWT token，只做基础格式检查
   * 实际项目中应该在后端验证token有效性
   */
  if (!token) return false
  
  // 简单检查token格式（JWT token通常包含两个点分隔的三部分）
  const parts = token.split('.')
  return parts.length === 3
}

// 辅助函数：清除过期的token
function clearExpiredToken() {
  /**
   * 清除过期token
   * 对于真实JWT token，过期验证应该在后端进行
   * 这里只清除明显无效的token
   */
  const token = localStorage.getItem('token')
  if (token && !isValidToken(token)) {
    localStorage.removeItem('token')
    // 同时清除store中的用户状态
    store.commit('SET_USER', { name: '', role: '', token: '' })
    store.commit('SET_TOKEN', '')
  }
}

router.beforeEach((to, from, next) => {
  // 每次路由跳转前先清除过期token
  clearExpiredToken()
  
  const token = localStorage.getItem('token')
  const tokenValid = isValidToken(token)
  
  if (to.meta.requireAuth) {
    if (tokenValid) {
      next()
    } else {
      // token无效或过期，跳转到登录页
      next({ name: 'Login' })
    }
  } else if (to.name === 'Login' && tokenValid) {
    // 已登录且token有效，跳转到首页
    next({ path: '/' })
  } else {
    next()
  }
})

export default router
