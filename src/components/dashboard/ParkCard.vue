<template>
  <div class="park-card">
    <div class="card-header">
      <div class="card-title">{{ park.name }}</div>
      <div class="card-status" :class="{'status-warning': park.status !== '正常'}">{{ park.status }}</div>
    </div>
    <div class="card-content">
      <div class="park-info">
        <div class="park-info-label">道闸数量</div>
        <div class="park-info-value">{{ park.gateCount }}个</div>
      </div>
      <div class="park-info">
        <div class="park-info-label">接入车辆</div>
        <div class="park-info-value">{{ park.vehicleCount }}辆</div>
      </div>
      <div class="park-info">
        <div class="park-info-label">最近24小时通行</div>
        <div class="park-info-value">{{ park.dailyPass }}次</div>
      </div>
      <el-divider></el-divider>
      <el-button type="primary" plain size="small" @click="$emit('view-details', park)">查看详情</el-button>
      <el-button type="text" size="small" @click="$emit('manage-permission', park)">管理权限</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ParkCard',
  props: {
    park: {
      type: Object,
      required: true
    }
  }
}
</script>

<style scoped>
.park-card {
  height: 100%;
}

.card-status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  background: var(--success-color);
  color: white;
}

.status-warning {
  background: var(--secondary-color);
}

.park-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.park-info-label {
  color: var(--text-light);
  font-size: 14px;
}

.park-info-value {
  font-weight: bold;
  font-size: 16px;
}
</style>