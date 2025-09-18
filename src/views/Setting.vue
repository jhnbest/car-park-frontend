<template>
  <div class="setting-view">
    <div class="card">
      <div class="card-header">
        <div class="card-title">系统设置</div>
      </div>
      <div class="card-content">
        <el-form label-width="120px">
          <el-form-item label="权限变更通知">
            <el-switch v-model="settingNotify"></el-switch>
            <div class="el-form-item__tip">开启后，权限变更将邮件通知相关人员</div>
          </el-form-item>
          
          <el-form-item label="组织同步间隔">
            <el-select v-model="syncInterval" style="width:200px;">
              <el-option label="每小时" value="hourly"></el-option>
              <el-option label="每天" value="daily"></el-option>
              <el-option label="每周" value="weekly"></el-option>
            </el-select>
          </el-form-item>
          
          <el-form-item label="自动清理日志">
            <el-switch v-model="autoCleanLog"></el-switch>
          </el-form-item>
          
          <el-form-item label="保留天数">
            <el-input-number v-model="logKeepDays" :min="7" :max="180" size="small" :disabled="!autoCleanLog"></el-input-number>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary">保存设置</el-button>
            <el-button>恢复默认</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Setting',
  data() {
    return {
      settingNotify: true,
      syncInterval: 'daily',
      autoCleanLog: true,
      logKeepDays: 30
    }
  }
}
</script>

<style scoped>
.setting-view .card {
  max-width: 800px;
  margin: 0 auto;
}

.el-form-item__tip {
  font-size: 12px;
  color: var(--text-light);
  margin-top: 5px;
}
</style>