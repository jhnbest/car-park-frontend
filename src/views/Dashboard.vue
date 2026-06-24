<template>
  <div class="dashboard-view">
    <div v-if="loading" class="loading-container">
      <i class="el-icon-loading loading-spinner"></i>
      <p>正在加载数据，请稍候...</p>
    </div>
    
    <template v-else>
      <div class="stats-container">
        <StatsCard 
          v-for="stat in stats" 
          :key="stat.title"
          :stat="stat"
        />
      </div>

      <div class="dashboard-toolbar">
        <span>园区列表</span>
      </div>

      <div class="card-grid">
        <ParkCard 
          v-for="park in parks" 
          :key="park.id"
          :park="park"
          @update:park="onParkDataUpdate"
        />
      </div>

      <el-empty 
        v-if="parks.length === 0" 
        description="暂无园区数据"
      />
    </template>
  </div>
</template>

<script>
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatsCard from '@/components/dashboard/StatsCard'
import ParkCard from '@/components/dashboard/ParkCard'
import { parkDataService } from '@/services/park-data-service'
import { initJieLinkSystems } from '@/config/jslink-systems'

export default {
  name: 'Dashboard',
  components: {
    WelcomeBanner,
    StatsCard,
    ParkCard
  },
  data() {
    return {
      stats: [],
      parks: [],
      loading: false
    }
  },
  mounted() {
    this.initJieLinkSystems()
    this.loadDashboardData()

    parkDataService.setStatsCallback((newStats) => {
      this.stats = newStats
    })
  },
  methods: {
    /**
     * 初始化捷顺科技道闸系统对接API
     * 在应用启动时调用，确保所有组件都能使用API
     * 优先使用后端配置，以后端 park-api-config.json 为准
     */
    async initJieLinkSystems() {
      try {
        await parkDataService.initParkConfigs()
        const configs = parkDataService.parkConfigs
        if (configs && Object.keys(configs).length > 0) {
          initJieLinkSystems(configs)
        } else {
          await initJieLinkSystems()
        }
      } catch (error) {
        console.error('系统初始化失败:', error)
        await initJieLinkSystems()
      }
    },
    /**
     * 加载仪表盘数据
     */
    async loadDashboardData() {
      this.loading = true
      try {
        // 先获取园区数据
        const parksData = await parkDataService.getParkDisplayData()

        console.log('获取到的园区数据:', parksData)
        
        // 基于园区数据计算统计信息
        const statsData = await parkDataService.getDashboardStats(parksData)
        
        this.stats = statsData
        this.parks = parksData
      } catch (error) {
        console.error('加载仪表盘数据失败:', error)
        this.$message.error('数据加载失败，请检查网络连接')
      } finally {
        this.loading = false
      }
    },
    
    /**
     * 处理园区数据更新
     * @param {Object} updatedPark - 更新后的园区数据
     */
    onParkDataUpdate(updatedPark) {
      console.log('收到园区数据更新:', updatedPark.id)
      
      // 找到对应的园区并更新数据
      const index = this.parks.findIndex(park => park.id === updatedPark.id)
      if (index !== -1) {
        // 使用Vue.set或展开运算符确保响应式更新
        this.parks = [
          ...this.parks.slice(0, index),
          updatedPark,
          ...this.parks.slice(index + 1)
        ]
        
        // 同时更新统计数据
        this.stats = parkDataService.getDashboardStats(this.parks)
        
        console.log(`园区 ${updatedPark.id} 数据已更新`)
      }
    }
  }
}</script>

<style scoped>
.dashboard-view {
  padding: 20px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  color: #909399;
}

.loading-spinner {
  font-size: 48px;
  margin-bottom: 20px;
}

.loading-container p {
  font-size: 16px;
}

.dashboard-header {
  margin-bottom: 20px;
}

.dashboard-toolbar {
  margin: 20px 0;
}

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