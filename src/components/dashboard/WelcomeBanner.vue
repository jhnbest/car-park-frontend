<template>
  <div class="welcome-card">
    <div class="welcome-title">园区车辆道闸统一管理平台</div>
  </div>
</template>

<script>
export default {
  name: 'WelcomeBanner'
}
</script>

<style scoped>
.welcome-card {
  background: linear-gradient(45deg, var(--primary-light), var(--primary-dark));
  color: white;
  border-radius: 10px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: var(--shadow);
  position: relative;
  overflow: hidden;
}

.welcome-title {
  font-size: 26px;
  font-weight: bold;
  margin-bottom: 10px;
}

.welcome-text {
  font-size: 16px;
  opacity: 0.9;
  max-width: 70%;
}

@media (max-width: 768px) {
  .welcome-text {
    max-width: 100%;
  }
}
</style>