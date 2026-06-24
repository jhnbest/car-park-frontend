<template>
  <div class="park-card">
    <div class="card-header">
      <div class="card-title">{{ park.name }}</div>
      <div class="card-status" :class="{'status-warning': park.status !== '正常'}">{{ park.status }}</div>
    </div>
    <div class="card-content">
      <div class="park-info">
        <div class="park-info-label">道闸数量</div>
        <div class="park-info-value">
          <span v-if="park.gateCount >= 0">{{ park.gateCount }}个</span>
          <span v-else class="loading-text">
            <i class="el-icon-loading"></i>
            正在获取中...
          </span>
        </div>
      </div>
      <div class="park-info">
        <div class="park-info-label">授权车辆</div>
        <div class="park-info-value">
          <span v-if="park.vehicleCount >= 0">{{ park.vehicleCount }}辆</span>
          <span v-else class="loading-text">
            <i class="el-icon-loading"></i>
            正在获取中...
          </span>
        </div>
      </div>
      <div class="park-info">
        <div class="park-info-label">授权人员</div>
        <div class="park-info-value">
          <span v-if="park.personCount >= 0">{{ park.personCount }}人</span>
          <span v-else class="loading-text">
            <i class="el-icon-loading"></i>
            正在获取中...
          </span>
        </div>
      </div>
      <div class="park-info">
        <div class="park-info-label">当前场内车辆</div>
        <div class="park-info-value">
          <span v-if="park.dailyPass >= 0">{{ park.dailyPass }}辆</span>
          <span v-else class="loading-text">
            <i class="el-icon-loading"></i>
            正在获取中...
          </span>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { parkDataService } from '@/services/park-data-service'

export default {
  name: 'ParkCard',
  props: {
    park: {
      type: Object,
      required: true
    }
  },
  mounted() {
    // 注册数据更新回调
    this.dataUpdateCallback = (updatedData) => {
      console.log(`收到园区 ${this.park.id} 数据更新通知`, updatedData)
      // 直接更新本地数据，触发组件重新渲染
      this.$emit('update:park', updatedData)
    }
    
    parkDataService.onParkDataUpdate(this.park.id, this.dataUpdateCallback)
  },
  beforeDestroy() {
    // 组件销毁时取消注册回调
    if (this.dataUpdateCallback) {
      parkDataService.offParkDataUpdate(this.park.id, this.dataUpdateCallback)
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

.loading-text {
  color: var(--primary-color);
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.loading-text .el-icon-loading {
  animation: rotating 2s linear infinite;
}

.vehicle-note {
  margin-top: -8px;
  margin-bottom: 10px;
  text-align: right;
}

.note-text {
  font-size: 12px;
  color: #909399;
  font-style: italic;
  opacity: 0.8;
}

@keyframes rotating {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>