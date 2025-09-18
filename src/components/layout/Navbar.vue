<template>
  <div class="welcome-card">
    <div class="welcome-title">园区车辆道闸统一管理平台</div>
    <div class="user-info-container">
      <div class="user-info" @click="toggleDropdown">
        <div class="user-avatar">
          {{ userInitial }}
        </div>
        <span>{{ userName }}</span>
        <i class="el-icon-caret-bottom" style="margin-left:5px"></i>
      </div>
      
      <!-- 用户信息下拉菜单 -->
      <div v-if="showDropdown" class="user-dropdown" @click.stop>
        <div class="dropdown-item" @click="viewProfile">
          <i class="el-icon-user"></i>
          <span>个人信息</span>
        </div>
        <div class="dropdown-item" @click="logout">
          <i class="el-icon-switch-button"></i>
          <span>退出登录</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Navbar',
  props: {
    title: String
  },
  data() {
    return {
      showDropdown: false, // 控制下拉菜单显示
      userName: '系统管理员', // 用户名
      userInitial: '管' // 用户头像 initials
    }
  },
  mounted() {
    // 监听全局点击事件，点击其他地方关闭下拉菜单
    document.addEventListener('click', this.closeDropdown);
    
    // 从store获取用户信息
    this.updateUserInfo();
  },
  beforeDestroy() {
    // 移除事件监听
    document.removeEventListener('click', this.closeDropdown);
  },
  methods: {
    /**
     * 切换下拉菜单显示状态
     */
    toggleDropdown(event) {
      event.stopPropagation(); // 阻止事件冒泡
      this.showDropdown = !this.showDropdown;
      console.log('下拉菜单状态:', this.showDropdown); // 添加调试信息
    },
    
    /**
     * 关闭下拉菜单
     */
    closeDropdown() {
      this.showDropdown = false;
    },
    
    /**
     * 从store更新用户信息
     */
    updateUserInfo() {
      const user = this.$store.state.user;
      if (user && user.name) {
        this.userName = user.name;
        this.userInitial = user.name.charAt(0);
      }
    },
    
    /**
     * 查看个人信息
     */
    viewProfile() {
      this.$message.info('个人信息功能开发中');
      this.closeDropdown();
    },
    
    /**
     * 退出登录
     */
    logout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 执行退出登录操作
        this.performLogout();
      }).catch(() => {
        // 用户取消操作
        this.closeDropdown();
      });
    },
    
    /**
     * 执行退出登录的具体操作
     */
    performLogout() {
      try {
        // 清除本地存储的token
        localStorage.removeItem('token');
        
        // 清除store中的用户状态
        this.$store.commit('SET_USER', { name: '', role: '', token: '' });
        this.$store.commit('SET_TOKEN', '');
        
        // 跳转到登录页面
        this.$router.push('/login');
        
        this.$message.success('退出登录成功');
      } catch (error) {
        console.error('退出登录失败:', error);
        this.$message.error('退出登录失败');
      } finally {
        this.closeDropdown();
      }
    }
  }
}
</script>

<style scoped>
.welcome-card {
  display: flex;
  background: linear-gradient(45deg, var(--primary-light), var(--primary-dark));
  color: white;
  padding: 25px;
  margin-bottom: 5px;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--shadow);
  position: relative;
  overflow: visible; /* 修改为visible确保下拉菜单可见 */
}

.welcome-title {
  font-size: 26px;
  font-weight: bold;
  margin-bottom: 10px;
}

.user-info-container {
  position: relative;
  display: inline-block;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: background 0.2s ease;
  position: relative;
  z-index: 1;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.2);
}

.user-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  font-weight: bold;
}

/* 下拉菜单样式 */
.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
  min-width: 140px;
  z-index: 2000; /* 提高z-index确保在最上层 */
  margin-top: 8px;
  border: 1px solid var(--border-color);
}

.dropdown-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  color: var(--text-color);
  cursor: pointer;
  transition: background 0.2s ease;
  font-size: 14px;
}

.dropdown-item:hover {
  background: #f5f7fa;
}

.dropdown-item i {
  margin-right: 8px;
  font-size: 16px;
  color: var(--text-light);
}

.dropdown-item:first-child {
  border-bottom: 1px solid var(--border-color);
}

/* 确保下拉菜单在移动端也能正常显示 */
@media (max-width: 768px) {
  .user-dropdown {
    right: -20px;
    min-width: 120px;
  }
}
</style>