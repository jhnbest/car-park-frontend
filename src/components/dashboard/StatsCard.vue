<template>
  <div class="stat-card">
    <div class="stat-icon">
      <i :class="stat.icon"></i>
    </div>
    <div class="stat-title">{{ stat.title }}</div>
    <div class="stat-value">{{ stat.value }}</div>
    <div class="stat-trend">
      <i :class="stat.trendIcon"></i> {{ stat.trendText }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatsCard',
  props: {
    stat: {
      type: Object,
      required: true
    }
  }
}
</script>

<style scoped>
.stat-card {
  background: var(--card-bg);
  border-radius: 10px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow);
  position: relative;
  overflow: hidden;
}

.stat-icon {
  position: absolute;
  right: 15px;
  top: 15px;
  font-size: 40px;
  opacity: 0.2;
  color: var(--primary-color);
}

.stat-title {
  color: var(--text-light);
  font-size: 14px;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-trend {
  font-size: 13px;
  color: var(--success-color);
  display: flex;
  align-items: center;
}
</style>