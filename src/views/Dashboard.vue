<template>
  <div class="dashboard-view">
    <!-- <WelcomeBanner /> -->
    <div class="stats-container">
      <StatsCard 
        v-for="stat in stats" 
        :key="stat.title"
        :stat="stat"
      />
    </div>
    <div class="card-grid">
      <ParkCard 
        v-for="park in parks" 
        :key="park.id"
        :park="park"
        @view-details="onViewDetails"
        @manage-permission="onManagePermission"
      />
    </div>
  </div>
</template>

<script>
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatsCard from '@/components/dashboard/StatsCard'
import ParkCard from '@/components/dashboard/ParkCard'

export default {
  name: 'Dashboard',
  components: {
    WelcomeBanner,
    StatsCard,
    ParkCard
  },
  data() {
    return {
      stats: [
        { title: '园区数量', value: '12', icon: 'el-icon-office-building', trendIcon: 'el-icon-caret-top', trendText: '已接入全部园区' },
        { title: '道闸数量', value: '86', icon: 'el-icon-guide', trendIcon: 'el-icon-caret-top', trendText: '较上月增加3个' },
        { title: '注册车辆', value: '4,526', icon: 'el-icon-user', trendIcon: 'el-icon-caret-top', trendText: '今日新增32辆' },
      ],
      parks: [
        { id: 1, name: '北京总部园区', gateCount: 8, vehicleCount: 856, dailyPass: 2456, status: '正常' },
        { id: 2, name: '上海研发中心', gateCount: 6, vehicleCount: 732, dailyPass: 1987, status: '正常' },
        { id: 3, name: '深圳产业园', gateCount: 10, vehicleCount: 982, dailyPass: 3120, status: '维护中' },
        { id: 4, name: '广州科技园', gateCount: 5, vehicleCount: 432, dailyPass: 987, status: '正常' },
        { id: 5, name: '杭州运营中心', gateCount: 7, vehicleCount: 563, dailyPass: 1345, status: '正常' },
        { id: 6, name: '成都西南基地', gateCount: 6, vehicleCount: 456, dailyPass: 1023, status: '正常' }
      ]
    }
  },
  methods: {
    onViewDetails(park) {
      console.log('查看园区详情:', park.name)
    },
    onManagePermission(park) {
      console.log('管理园区权限:', park.name)
      this.$emit('manage-permission', park)
    }
  }
}
</script>

<style scoped>
.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .stats-container,
  .card-grid {
    grid-template-columns: 1fr;
  }
}
</style>