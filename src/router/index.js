import Vue from 'vue'
import VueRouter from 'vue-router'
import Dashboard from '@/views/Dashboard'
import Permission from '@/views/Permission'
import Organization from '@/views/Organization'
import Setting from '@/views/Setting'
import Login from '@/views/Login'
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
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 辅助函数：验证token是否有效
function isValidToken(token) {
  if (!token) return false
  
  try {
    // 解析token中的时间戳（假设token格式为：mock-token-时间戳）
    const timestamp = parseInt(token.split('-').pop())
    if (isNaN(timestamp)) return false
    
    // 检查token是否在有效期内（设置为2小时）
    const currentTime = Date.now()
    const tokenAge = currentTime - timestamp
    const twoHoursInMs = 2 * 60 * 60 * 1000
    
    return tokenAge < twoHoursInMs
  } catch (error) {
    console.error('Token验证失败:', error)
    return false
  }
}

// 辅助函数：清除过期的token
function clearExpiredToken() {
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
