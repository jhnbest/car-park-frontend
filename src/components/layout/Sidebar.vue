<template>
  <div class="sidebar">
    <div 
      class="nav-item" 
      :class="{'active': activeView === 'Dashboard'}"
      @click="$emit('change-view', 'Dashboard')"
    >
      <i class="el-icon-data-line icon"></i>
      <span>首页总览</span>
    </div>
    <div 
      class="nav-item" 
      :class="{'active': activeView === 'Permission'}"
      @click="$emit('change-view', 'Permission')"
    >
      <i class="el-icon-lock icon"></i>
      <span>权限管理</span>
    </div>
    <div class="nav-item" 
      :class="{'active': activeView === 'Scheduler'}"
      @click="$emit('change-view', 'Scheduler')"
    >
      <i class="el-icon-time icon"></i>
      <span>定时任务</span>
    </div>
    <div
      class="nav-item"
      :class="{'active': activeView === 'PermissionApply'}"
      @click="$emit('change-view', 'PermissionApply')"
    >
      <i class="el-icon-edit-outline icon"></i>
      <span>权限申请</span>
    </div>
    <div
      class="nav-item"
      :class="{'active': activeView === 'AuditLog'}"
      @click="$emit('change-view', 'AuditLog')"
    >
      <i class="el-icon-document icon"></i>
      <span>操作日志</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Sidebar',
  props: {
    activeView: String
  }
}
</script>

<style scoped>
.sidebar {
  width: 220px;
  background: linear-gradient(180deg, var(--primary-dark) 0%, var(--primary-color) 100%);
  color: white;
  transition: all 0.3s ease;
  box-shadow: var(--shadow);
  z-index: 1000;
}

.sidebar-header {
  padding: 20px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.system-logo {
  font-size: 22px;
  font-weight: bold;
  display: flex;
  align-items: center;
}

.system-logo .icon {
  margin-right: 10px;
  font-size: 28px;
}

.nav-item {
  padding: 14px 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: background 0.3s ease;
  font-size: 15px;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.nav-item.active {
  background-color: rgba(255, 255, 255, 0.2);
  border-left: 4px solid var(--secondary-color);
}

.nav-item .icon {
  margin-right: 10px;
  font-size: 18px;
}
</style>