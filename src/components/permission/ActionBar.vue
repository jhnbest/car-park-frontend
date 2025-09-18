<template>
  <div class="action-bar">
    <div class="action-buttons">
      <el-button type="primary" icon="el-icon-circle-plus-outline" @click="$emit('add-permission')">新增授权</el-button>
      <el-button type="success" icon="el-icon-upload2" @click="$emit('batch-grant')">批量授权</el-button>
      <el-button type="warning" icon="el-icon-download" @click="$emit('batch-revoke')">批量撤回</el-button>
    </div>
    <div class="search-box">
      <el-input placeholder="搜索人员、车辆或权限组..." v-model="searchQuery">
        <el-button slot="append" icon="el-icon-search"></el-button>
      </el-input>
    </div>
    <div style="display: flex; margin-left: auto;">
      <el-select v-model="gateScope" placeholder="全部道闸">
        <el-option
          v-for="item in gateOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value">
        </el-option>
      </el-select>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ActionBar',
  data() {
    return {
      searchQuery: '',
      gateScope: 'all',
      gateOptions: [
        { value: 'all', label: '全部道闸' },
        { value: 'beijing', label: '北京园区' },
        { value: 'shanghai', label: '上海园区' },
        { value: 'shenzhen', label: '深圳园区' },
        { value: 'guangzhou', label: '广州园区' }
      ]
    }
  }
}
</script>

<style scoped>
.action-bar {
  background: var(--card-bg);
  padding: 15px 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  box-shadow: var(--shadow);
}

.action-buttons {
  display: flex;
  gap: 10px;
  margin-right: 20px;
}

.search-box {
  display: flex;
  flex: 1;
  max-width: 400px;
}
</style>