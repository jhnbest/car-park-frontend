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
  /**
   * 在组件创建时初始化捷顺科技道闸系统
   * 使用created生命周期确保尽早初始化
   */
  created() {
    // 页面加载时根据当前路由设置activeView
    if (this.$route.name) {
      this.activeView = this.$route.name
      this.updateTitle()
    }
  },
  watch: {
    // 监听路由变化，更新activeView和标题
    '$route'(to) {
      if (to.name) {
        this.activeView = to.name
        this.updateTitle()
      }
    }
  },
  methods: {
    changeView(view) {
      // 检查当前路由是否已经是目标路由，避免重复导航
      if (this.$route.name === view) {
        return
      }
      // 通过编程式导航切换路由
      this.$router.push({ name: view })
    },
    
    updateTitle() {
      const titles = {
        dashboard: '首页总览',
        permission: '权限管理',
        permissionapply: '权限申请',
        organization: '人员组织',
        setting: '系统设置',
        scheduler: '定时任务',
        auditlog: '审计日志'
      }
      this.currentTitle = titles[this.activeView.toLowerCase()] || '首页总览'
    }
  }
}
</script>

<style>
@import '@/assets/styles/variables.css';
@import '@/assets/styles/base.css';
</style>