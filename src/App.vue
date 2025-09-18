<template>
  <div id="app">
    <!-- 登录页面不显示导航栏和侧边栏 -->
    <template v-if="$route.name !== 'Login'">
      <Navbar :title="currentTitle" />
      <div class="container">
        <Sidebar :active-view="activeView" @change-view="changeView" />
        <AppMain>
          <!-- 使用router-view显示路由组件 -->
          <router-view></router-view>
        </AppMain>
      </div>
    </template>
    
    <!-- 登录页面单独显示 -->
    <router-view v-else></router-view>
  </div>
</template>

<script>
import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import AppMain from '@/components/layout/AppMain'

export default {
  name: 'App',
  components: {
    Navbar,
    Sidebar,
    AppMain
  },
  data() {
    return {
      activeView: 'dashboard',
      currentTitle: '首页总览'
    }
  },
  watch: {
    // 监听路由变化，更新activeView和标题
    '$route'(to) {
      if (to.name) {
        this.activeView = to.name.toLowerCase()
        this.updateTitle()
      }
    }
  },
  methods: {
    changeView(view) {
      // 通过编程式导航切换路由
      this.$router.push({ name: view.charAt(0).toUpperCase() + view.slice(1) })
    },
    updateTitle() {
      const titles = {
        dashboard: '首页总览',
        permission: '权限管理',
        organization: '人员组织',
        setting: '系统设置'
      }
      this.currentTitle = titles[this.activeView] || '首页总览'
    }
  }
}
</script>

<style>
@import '@/assets/styles/variables.css';
@import '@/assets/styles/base.css';
</style>