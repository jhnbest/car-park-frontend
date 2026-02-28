import jieLinkSystemManager from '@/utils/park-api'
import moment from 'moment'

/**
 * 园区数据服务 - 负责从捷顺科技系统获取实时园区数据
 * 支持默认数据回退机制，当无法获取实时数据时显示配置的默认园区
 */
class ParkDataService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5分钟缓存
    this.updateCallbacks = new Map() // 按园区ID存储更新回调
  }

  /**
   * 注册园区数据更新回调
   * @param {string} parkId - 园区ID
   * @param {Function} callback - 数据更新时的回调函数
   */
  onParkDataUpdate(parkId, callback) {
    if (!this.updateCallbacks.has(parkId)) {
      this.updateCallbacks.set(parkId, new Set())
    }
    this.updateCallbacks.get(parkId).add(callback)
  }

  /**
   * 取消注册园区数据更新回调
   * @param {string} parkId - 园区ID
   * @param {Function} callback - 要移除的回调函数
   */
  offParkDataUpdate(parkId, callback) {
    if (this.updateCallbacks.has(parkId)) {
      this.updateCallbacks.get(parkId).delete(callback)
    }
  }

  /**
   * 触发特定园区数据更新通知
   * @param {string} parkId - 园区ID
   * @param {Object} updatedData - 更新后的数据
   */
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
  }

  /**
   * 获取默认园区数据（基于系统配置生成）
   * @returns {Array} 默认园区数据数组
   */
  getDefaultParkData() {
    const defaultParks = []
    
    // 遍历所有已配置的园区系统
    for (const [parkId, config] of jieLinkSystemManager.systems.entries()) {
      defaultParks.push({
        id: parkId,
        name: config.parkName || parkId,
        gateCount: 0, // 默认道闸数量
        vehicleCount: 0, // 默认车辆数量
        dailyPass: 0, // 默认日通行量
        status: '离线', // 默认状态为离线
        location: config.location || '',
        contact: config.contact || '',
        online: false, // 默认不在线
        config: config,
        isDefaultData: true // 标记为默认数据
      })
    }
    
    return defaultParks
  }

  /**
   * 获取默认统计信息（基于默认园区数据计算）
   * @returns {Array} 默认统计信息数组
   */
  getDefaultStats() {
    const defaultParks = this.getDefaultParkData()
    const totalParks = defaultParks.length

    return [
      { 
        title: '园区数量', 
        value: totalParks.toString(), 
        icon: 'el-icon-office-building', 
        trendIcon: 'el-icon-info', 
        trendText: `已配置${totalParks}个园区` 
      },
      { 
        title: '道闸数量', 
        value: '0', 
        icon: 'el-icon-guide', 
        trendIcon: 'el-icon-info', 
        trendText: '数据获取中...' 
      },
      { 
        title: '注册车辆', 
        value: '0', 
        icon: 'el-icon-user', 
        trendIcon: 'el-icon-info', 
        trendText: '数据获取中...' 
      },
      { 
        title: '在线状态', 
        value: '0/0', 
        icon: 'el-icon-warning', 
        trendIcon: 'el-icon-warning', 
        trendText: '系统连接中...' 
      }
    ]
  }

  /**
   * 获取园区显示数据（包含实时信息，支持默认数据回退）
   * 分别从三个API接口获取数据：设备区域信息、人事资料、场内记录
   * 人事资料获取改为异步操作，避免阻塞其他数据展示
   */
  async getParkDisplayData() {
    const now = Date.now()

    // 检查缓存
    if (this.cache.has('parks') && 
        now - this.cache.get('parks').timestamp < this.cacheTimeout) {
      return this.cache.get('parks').data
    }

    // 获取所有配置的园区ID
    const parkIds = Array.from(jieLinkSystemManager.systems.keys())
    
    // 为每个园区分别从三个API接口获取数据
    const displayData = await Promise.all(parkIds.map(async (parkId) => {
      const config = jieLinkSystemManager.systems.get(parkId)
      
      let gateCount = 0
      let vehicleCount = 0
      let dailyPass = 0
      let online = false
      
      // 标记各数据是否正在获取中
      let deviceAreaLoading = true // 设备区域信息是否正在获取中
      let personListLoading = true // 人事资料是否正在获取中
      let parkingRecordsLoading = true // 场内记录是否正在获取中
      
      // 存储各数据获取的Promise
      let deviceAreaPromise = null
      let personListPromise = null
      let parkingRecordsPromise = null
      
      try {
        // 启动设备区域信息获取的异步任务（不等待结果）
        deviceAreaPromise = (async () => {
          try {
            const result = await jieLinkSystemManager.getDeviceAccessPoints(parkId)
            return { data: result, success: true }
          } catch (error) {
            console.error('获取设备区域信息失败:', error)
            return { data: { deviceAccessPoints: [] }, success: false }
          } finally {
            deviceAreaLoading = false // 标记设备区域信息获取完成
          }
        })()

        // 启动人事资料获取的异步任务（不等待结果）
        personListPromise = (async () => {
          try {
            // 只获取第一页数据，使用totalCount字段作为接入车辆总数
            const result = await jieLinkSystemManager.getPersonList(parkId, 1, 1)
            
            if (result?.data?.data) {
              // 使用totalCount字段作为接入车辆总数
              const totalCount = result.data.data.totalCount || 0
              console.log(`园区 ${parkId} 人事资料获取成功，总人数: ${totalCount}`)
              
              // 返回与原始接口一致的数据结构
              return { 
                data: result.data, // 保持原始数据结构
                success: true 
              }
            } else {
              console.warn(`园区 ${parkId} 人事资料接口返回数据格式异常`)
              return { data: { totalCount: 0 }, success: false }
            }
          } catch (error) {
            console.error('获取人事资料失败:', error)
            return { data: { totalCount: 0 }, success: false }
          } finally {
            personListLoading = false // 标记人事资料获取完成
          }
        })()

        // 启动场内记录获取的异步任务（不等待结果）
        parkingRecordsPromise = (async () => {
          try {
            // 获取当前日期的零点和二十四点时间
            const now = new Date()
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
            const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
            
            // 格式化时间为YYYY-MM-DD HH:mm:ss格式
            const formatTime = (date) => {
              const year = date.getFullYear()
              const month = String(date.getMonth() + 1).padStart(2, '0')
              const day = String(date.getDate()).padStart(2, '0')
              const hours = String(date.getHours()).padStart(2, '0')
              const minutes = String(date.getMinutes()).padStart(2, '0')
              const seconds = String(date.getSeconds()).padStart(2, '0')
              return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
            }
            
            const startTime = formatTime(today) // 当天零点
            const endTime = formatTime(tomorrow) // 当天二十四点（即第二天零点）
            
            console.log(`获取当天通行记录，时间范围：${startTime} 至 ${endTime}`)
            
            const result = await jieLinkSystemManager.getInParkingRecords(parkId, startTime, endTime)
            return { data: result.data, success: true }
          } catch (error) {
            console.error('获取场内记录失败:', error)
            return { data: { totalCount: 0 }, success: false }
          } finally {
            parkingRecordsLoading = false // 标记场内记录获取完成
          }
        })()

        // 纯异步操作，不等待任何数据源，直接标记为正在获取中
        gateCount = -1
        dailyPass = -1
        vehicleCount = -1

        // 后台继续获取设备区域信息，完成后更新缓存中的道闸数据
        deviceAreaPromise.then(result => {
          const gateCount = result.data?.reduce((total, ap) => {
            // 处理devices为null或数组的情况
            const devicesLength = Array.isArray(ap.devices) ? ap.devices.length : 0
            return total + devicesLength
          }, 0) || 0
          
          console.log(`园区 ${parkId} 设备区域信息获取完成，道闸数量: ${gateCount}`)
          
          // 直接更新缓存中的道闸数据，避免重新获取所有数据
          if (this.cache.has('parks')) {
            const cachedData = this.cache.get('parks')
            const updatedData = cachedData.data.map(park => {
              if (park.id === parkId) {
                return {
                  ...park,
                  gateCount: gateCount,
                  online: true // 更新在线状态
                }
              }
              return park
            })
            
            this.cache.set('parks', {
              data: updatedData,
              timestamp: cachedData.timestamp
            })
            
            // 找到更新后的园区数据
            const updatedParkData = updatedData.find(park => park.id === parkId)
            
            if (updatedParkData) {
              // 通知该园区的数据更新
              this.notifyParkDataUpdate(parkId, updatedParkData)
              console.log(`园区 ${parkId} 道闸数据已更新，已通知组件更新`)
            } else {
              console.warn(`园区 ${parkId} 在缓存中未找到，无法通知更新`)
            }
          } else {
            console.warn(`园区 ${parkId} 缓存不存在，无法更新道闸数据`)
          }
        }).catch(error => {
          console.error(`园区 ${parkId} 设备区域信息获取失败:`, error)
        })

        // 后台继续获取场内记录，完成后更新缓存中的通行数据
        parkingRecordsPromise.then(result => {
          if (result && result.success) {
            const dailyPass = result.data?.data?.totalCount || 0
            console.log(`园区 ${parkId} 场内记录获取完成，通行次数: ${dailyPass}`)
            
            // 直接更新缓存中的通行数据，避免重新获取所有数据
            if (this.cache.has('parks')) {
              const cachedData = this.cache.get('parks')
              const updatedData = cachedData.data.map(park => {
                if (park.id === parkId) {
                  return {
                    ...park,
                    dailyPass: dailyPass
                  }
                }
                return park
              })
              
              this.cache.set('parks', {
                data: updatedData,
                timestamp: cachedData.timestamp
              })
              
              // 找到更新后的园区数据
              const updatedParkData = updatedData.find(park => park.id === parkId)
              
              // 通知该园区的数据更新
              this.notifyParkDataUpdate(parkId, updatedParkData)
              
              console.log(`园区 ${parkId} 通行数据已更新，已通知组件更新`)
            }
          }
        }).catch(error => {
          console.error(`园区 ${parkId} 场内记录获取失败:`, error)
        })

        // 后台继续获取人事资料，完成后更新缓存中的车辆数据
        personListPromise.then(result => {
          console.log('result')
          console.log(result)
          if (result && result.success) {
            // 使用totalCount字段作为接入车辆总数
            const vehicleCount = result.data?.data?.totalCount || 0
            console.log(`园区 ${parkId} 人事资料获取完成，车辆数量: ${vehicleCount}`)
            
            // 直接更新缓存中的车辆数据，避免重新获取所有数据
            if (this.cache.has('parks')) {
              const cachedData = this.cache.get('parks')
              const updatedData = cachedData.data.map(park => {
                if (park.id === parkId) {
                  return {
                    ...park,
                    vehicleCount: vehicleCount
                  }
                }
                return park
              })
              
              this.cache.set('parks', {
                data: updatedData,
                timestamp: cachedData.timestamp
              })
              
              // 找到更新后的园区数据
              const updatedParkData = updatedData.find(park => park.id === parkId)
              
              // 通知该园区的数据更新
              this.notifyParkDataUpdate(parkId, updatedParkData)
              
              console.log(`园区 ${parkId} 车辆数据已更新，已通知组件更新`)
            }
          }
        }).catch(error => {
          console.error(`园区 ${parkId} 人事资料获取失败:`, error)
        })
        
        // 如果至少有一个接口调用成功，则认为园区在线
        online = gateCount > 0 || (vehicleCount > 0 || vehicleCount === -1) || dailyPass > 0 ||
                 deviceAreaLoading || personListLoading || parkingRecordsLoading
        
        // console.log(`园区 ${parkId} 数据获取成功: 道闸${gateCount}个, 车辆${vehicleCount}辆, 日通行${dailyPass}次, 在线状态: ${online}`)
      } catch (error) {
        console.warn(`获取园区 ${parkId} 详细数据失败:`, error.message)
        // 如果获取详细数据失败，使用默认值
        gateCount = 0
        vehicleCount = 0
        dailyPass = 0
        online = false
      }
      
      return {
        id: parkId,
        name: config?.parkName || parkId,
        gateCount: gateCount,
        vehicleCount: vehicleCount,
        dailyPass: dailyPass,
        status: online ? '正常' : '离线',
        location: config?.location || '',
        contact: config?.contact || '',
        online: online,
        config: config,
        isDefaultData: false, // 标记为实时数据
        personListLoading: personListLoading // 标记人事资料是否正在获取中
      }
    }))

    // 更新缓存
    this.cache.set('parks', {
      data: displayData,
      timestamp: now
    })

    return displayData
  }

  /**
   * 获取统计信息（支持默认数据回退）
   */
  /**
   * 获取统计信息（基于传入的园区数据）
   * @param {Array} parks - 园区数据数组
   */
  getDashboardStats(parks = []) {
    if (!parks || parks.length === 0) {
      return this.getDefaultStats()
    }
    
    const totalParks = parks.length
    const totalGates = parks.reduce((sum, park) => sum + park.gateCount, 0)
    const totalVehicles = parks.reduce((sum, park) => sum + park.vehicleCount, 0)
    const totalDailyPass = parks.reduce((sum, park) => sum + park.dailyPass, 0)
    const onlineParks = parks.filter(park => park.online).length
  
    // 如果所有数据都是默认数据，显示默认统计信息
    if (parks.every(park => park.isDefaultData)) {
      return this.getDefaultStats()
    }
  
    return [
      { 
        title: '园区数量', 
        value: totalParks.toString(), 
        icon: 'el-icon-office-building', 
        trendIcon: 'el-icon-caret-top', 
        trendText: `已接入${totalParks}个园区` 
      },
      { 
        title: '道闸数量', 
        value: totalGates.toString(), 
        icon: 'el-icon-guide', 
        trendIcon: 'el-icon-caret-top', 
        trendText: `总计${totalGates}个道闸` 
      },
      { 
        title: '注册车辆', 
        value: totalVehicles.toLocaleString(), 
        icon: 'el-icon-user', 
        trendIcon: 'el-icon-caret-top', 
        trendText: `总计${totalVehicles.toLocaleString()}辆` 
      },
      { 
        title: '在线园区', 
        value: `${onlineParks}/${totalParks}`, 
        icon: onlineParks > 0 ? 'el-icon-success' : 'el-icon-warning', 
        trendIcon: onlineParks === totalParks ? 'el-icon-success' : 'el-icon-warning', 
        trendText: onlineParks === totalParks ? '全部园区在线' : `${totalParks - onlineParks}个园区离线` 
      }
    ]
  }
}

// 创建全局实例
export const parkDataService = new ParkDataService()