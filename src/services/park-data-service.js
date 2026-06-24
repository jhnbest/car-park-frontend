import jieLinkService from './jieLinkService'
import moment from 'moment'

/**
 * 园区数据服务 - 优先从本地缓存读取授权车辆数，其他数据实时调用API
 */
class ParkDataService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000
    this.updateCallbacks = new Map()
    this.parkConfigs = {}
    this.statsCallback = null
  }

  async initParkConfigs() {
    try {
      const response = await jieLinkService.getParksConfig()
      if (response.success && response.data) {
        // 使用 Vue.set 确保响应式更新
        this.parkConfigs = response.data
      }
    } catch (error) {
      console.error('获取园区配置失败:', error)
      this.parkConfigs = {}
    }
  }

  onParkDataUpdate(parkId, callback) {
    if (!this.updateCallbacks.has(parkId)) {
      this.updateCallbacks.set(parkId, new Set())
    }
    this.updateCallbacks.get(parkId).add(callback)
  }

  offParkDataUpdate(parkId, callback) {
    if (this.updateCallbacks.has(parkId)) {
      this.updateCallbacks.get(parkId).delete(callback)
    }
  }

  setStatsCallback(callback) {
    this.statsCallback = callback
  }

  notifyParkDataUpdate(parkId, updatedData) {
    if (this.updateCallbacks.has(parkId)) {
      this.updateCallbacks.get(parkId).forEach(callback => {
        try {
          callback(updatedData)
        } catch (error) {
          console.error('园区数据更新回调执行失败:', error)
        }
      })
    }
    if (this.statsCallback) {
      try {
        const parks = this.cache.get('parks')?.data || []
        const stats = this.getDashboardStats(parks)
        this.statsCallback(stats)
      } catch (error) {
        console.error('统计更新回调执行失败:', error)
      }
    }
  }

  getDefaultParkData() {
    return []
  }

  getDefaultStats() {
    return [
      { title: '园区数量', value: '0', icon: 'el-icon-office-building', trendIcon: 'el-icon-info', trendText: '数据获取中...' },
      { title: '道闸数量', value: '0', icon: 'el-icon-guide', trendIcon: 'el-icon-info', trendText: '数据获取中...' },
      { title: '注册车辆', value: '0', icon: 'el-icon-user', trendIcon: 'el-icon-info', trendText: '数据获取中...' },
      { title: '在线状态', value: '0/0', icon: 'el-icon-warning', trendIcon: 'el-icon-warning', trendText: '系统连接中...' }
    ]
  }

  async getParkDisplayData() {
    const now = Date.now()

    if (this.cache.has('parks') && now - this.cache.get('parks').timestamp < this.cacheTimeout) {
      return this.cache.get('parks').data
    }

    await this.initParkConfigs()
    const parkIds = Object.keys(this.parkConfigs)
    
    if (parkIds.length === 0) {
      return []
    }

    let cachedVehicleCounts = {}
    let cachedPersonCounts = {}
    try {
      const cacheResponse = await jieLinkService.getParkCache()
      if (cacheResponse.success && cacheResponse.data) {
        cacheResponse.data.forEach(item => {
          cachedVehicleCounts[item.park_id] = item.vehicle_count || 0
          cachedPersonCounts[item.park_id] = item.person_count || 0
        })
      }
    } catch (error) {
      console.warn('获取园区缓存失败:', error.message)
    }

    const displayData = await Promise.all(parkIds.map(async (parkId) => {
      const config = this.parkConfigs[parkId]
      
      let gateCount = 0
      let vehicleCount = cachedVehicleCounts[parkId] || 0
      let personCount = cachedPersonCounts[parkId] || 0
      let dailyPass = 0
      let online = false
      
      try {
        const [deviceResult, parkingResult] = await Promise.all([
          jieLinkService.getDeviceAccessPoints(parkId).catch(() => null),
          this.getTodayParkingRecords(parkId).catch(() => null)
        ])

        if (deviceResult?.data?.deviceAccessPoints) {
          gateCount = deviceResult.data.deviceAccessPoints.reduce((total, ap) => {
            return total + (Array.isArray(ap.devices) ? ap.devices.length : 0)
          }, 0)
        }

        if (parkingResult?.data?.totalCount) {
          dailyPass = parkingResult.data.totalCount
        }

        online = gateCount > 0
      } catch (error) {
        console.warn(`获取园区 ${parkId} 数据失败:`, error.message)
      }
      
      return {
        id: parkId,
        name: config?.parkName || parkId,
        gateCount,
        vehicleCount,
        personCount,
        dailyPass,
        status: online ? '正常' : '离线',
        location: config?.area || '',
        contact: '',
        online,
        config,
        isDefaultData: false
      }
    }))

    this.cache.set('parks', { data: displayData, timestamp: now })
    return displayData
  }

  async getTodayParkingRecords(parkId) {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
    
    const formatTime = (date) => {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    }
    
    const startTime = formatTime(today)
    const endTime = formatTime(tomorrow)
    console.log(`getTodayParkingRecords - parkId: ${parkId}, startTime: ${startTime}, endTime: ${endTime}`)
    
    try {
      return await jieLinkService.getInParkingRecords(parkId, startTime, endTime)
    } catch (error) {
      console.error(`getTodayParkingRecords 失败 - parkId: ${parkId}:`, error)
      throw error
    }
  }

  getDashboardStats(parks = []) {
    if (!parks || parks.length === 0) {
      return this.getDefaultStats()
    }
    
    const totalParks = parks.length
    const totalGates = parks.reduce((sum, park) => sum + (park.gateCount > 0 ? park.gateCount : 0), 0)
    const totalVehicles = parks.reduce((sum, park) => sum + (park.vehicleCount > 0 ? park.vehicleCount : 0), 0)
    const totalDailyPass = parks.reduce((sum, park) => sum + (park.dailyPass > 0 ? park.dailyPass : 0), 0)
    const onlineParks = parks.filter(park => park.online).length
  
    if (parks.every(park => park.isDefaultData)) {
      return this.getDefaultStats()
    }
  
    return [
      { title: '园区数量', value: totalParks.toString(), icon: 'el-icon-office-building', trendIcon: 'el-icon-caret-top', trendText: `已接入${totalParks}个园区` },
      { title: '道闸数量', value: totalGates.toString(), icon: 'el-icon-guide', trendIcon: 'el-icon-caret-top', trendText: `总计${totalGates}个道闸` },
      { title: '注册车辆', value: totalVehicles.toLocaleString(), icon: 'el-icon-user', trendIcon: 'el-icon-caret-top', trendText: `总计${totalVehicles.toLocaleString()}辆` },
      { title: '在线园区', value: `${onlineParks}/${totalParks}`, icon: onlineParks > 0 ? 'el-icon-success' : 'el-icon-warning', trendIcon: onlineParks === totalParks ? 'el-icon-success' : 'el-icon-warning', trendText: onlineParks === totalParks ? '全部园区在线' : `${totalParks - onlineParks}个园区离线` }
    ]
  }
}

export const parkDataService = new ParkDataService()
