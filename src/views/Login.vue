<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <i class="el-icon-s-promotion logo-icon"></i>
        <h2 class="login-title">厦门航空园区车辆道闸统一管理平台</h2>
        <!-- <p class="login-subtitle">统一管理平台</p> -->
      </div>
      
      <el-form class="login-form" :model="loginForm" :rules="loginRules" ref="loginForm">
        <el-form-item prop="username">
          <el-input
            prefix-icon="el-icon-user"
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            prefix-icon="el-icon-lock"
            type="password"
            v-model="loginForm.password"
            placeholder="请输入密码"
            size="large"
            @keyup.enter="handleLogin"
          ></el-input>
        </el-form-item>
        <el-button 
          type="primary" 
          @click="handleLogin" 
          class="login-btn"
          size="large"
        >
          登录系统
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script>
import http from '@/utils/http'

/**
 * 登录页面组件
 * 仅包含登录功能
 */
export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: '',
        password: ''
      },
      loginRules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      }
    }
  },
  methods: {
    /**
     * 处理用户登录
     */
    async handleLogin() {
      try {
        const valid = await this.$refs.loginForm.validate()
        if (!valid) return
        
        // 发送登录请求
        const response = await http.post('/auth/login', { 
          username: this.loginForm.username, 
          password: this.loginForm.password 
        })
        
        
        // 通过store action处理登录逻辑（传递完整的响应数据）
        await this.$store.dispatch('login', response.data)
        
        // 登录成功后跳转到首页 - 使用replace避免导航守卫冲突
        this.$router.replace('/')
        
      } catch (error) {
        console.error('登录失败 - 完整错误对象:', error)
        console.error('登录失败 - 状态码:', error.code)
        console.error('登录失败 - 错误信息:', error.message)
        console.error('登录失败 - 响应数据:', error.response?.data)
        this.$message.error('登录失败，请重试')
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  /* 添加渐变背景，与侧边栏风格保持一致 */
  background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary-dark) 100%);
  padding: 20px;
  position: relative;
  overflow: hidden;
}

/* 添加背景装饰元素 */
.login-container::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  transform: rotate(45deg);
}

.login-card {
  width: 420px;
  background: var(--card-bg);
  border-radius: 16px;
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.1),
    0 0 0 1px rgba(255, 255, 255, 0.1);
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo-icon {
  font-size: 48px;
  color: var(--primary-color);
  margin-bottom: 15px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.login-title {
  font-size: 24px;
  font-weight: bold;
  color: var(--text-color);
  margin: 0 0 8px 0;
}

.login-subtitle {
  color: var(--text-light);
  font-size: 14px;
  margin: 0;
}

.login-form {
  margin-top: 20px;
}

.login-btn {
  width: 100%;
  margin-top: 10px;
  background: var(--primary-color);
  border: none;
  font-weight: bold;
  transition: all 0.3s ease;
}

.login-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

::v-deep .el-input__inner {
  border-radius: 8px;
  border: 1px solid var(--border-color);
  transition: border-color 0.3s ease;
}

::v-deep .el-input__inner:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

::v-deep .el-form-item {
  margin-bottom: 20px;
}

@media (max-width: 480px) {
  .login-card {
    width: 100%;
    padding: 30px 20px;
  }
  
  .login-title {
    font-size: 20px;
  }
}
</style>