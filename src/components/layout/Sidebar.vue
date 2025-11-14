<template>
  <div class="sidebar">
    <!-- <div class="sidebar-header">
      <div class="system-logo">
        <i class="el-icon-s-promotion icon"></i>
        <span>车辆道闸管理系统</span>
      </div>
    </div> -->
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
    <!-- <div 
      class="nav-item" 
      :class="{'active': activeView === 'organization'}"
      @click="$emit('change-view', 'organization')"
    >
      <i class="el-icon-s-custom icon"></i>
      <span>人员组织</span>
    </div> -->
    <!-- <div 
      class="nav-item" 
      :class="{'active': activeView === 'setting'}"
      @click="$emit('change-view', 'setting')"
    >
      <i class="el-icon-setting icon"></i>
      <span>系统设置</span>
    </div> -->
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