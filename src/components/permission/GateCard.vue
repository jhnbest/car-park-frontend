<template>
  <div class="gate-card">
    <div class="card-header">
      <div class="card-title">{{ gate.name }}</div>
      <div class="card-status" :class="gate.statusClass">{{ gate.statusText }}</div>
    </div>
    <div class="card-content">
      <div class="info-item">
        <div class="info-label">所在区域</div>
        <div class="info-value">{{ gate.area }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">授权车辆</div>
        <div class="info-value">{{ gate.authorizedCount }}</div>
      </div>
      <div class="info-item">
        <div class="info-label">今日场内车辆</div>
        <div class="info-value">{{ gate.dailyPass }}次</div>
      </div>
      <el-divider></el-divider>
      <div class="action-buttons">
        <el-button type="primary" plain size="small" @click="$emit('manage-permission', gate)">管理权限</el-button>
        <el-button type="text" size="small">通行记录</el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GateCard',
  props: {
    gate: {
      type: Object,
      required: true
    }
  },
  computed: {
    gateStatus() {
      // 在实际应用中，这里可以根据真实状态计算
      return 'normal' // 'normal', 'warning', 'error'
    },
    gateStatusText() {
      return this.gate.statusText || '正常'
    },
    gateStatusClass() {
      return {
        'status-normal': this.gateStatus === 'normal',
        'status-warning': this.gateStatus === 'warning',
        'status-error': this.gateStatus === 'error'
      }
    }
  }
}
</script>

<style scoped>
.gate-card {
  background: var(--card-bg);
  border-radius: 10px;
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: all 0.3s ease;
}

.gate-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: bold;
}

.card-status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  color: white;
}

.status-normal {
  background: var(--success-color);
}

.status-warning {
  background: var(--secondary-color);
}

.status-error {
  background: var(--danger-color);
}

.card-content {
  padding: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.info-label {
  color: var(--text-light);
  font-size: 14px;
}

.info-value {
  font-weight: bold;
  font-size: 16px;
}

.action-buttons {
  display: flex;
  justify-content: space-between;
}
</style>