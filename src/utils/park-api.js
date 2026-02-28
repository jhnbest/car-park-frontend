import axios from 'axios'
import JieLinkCrypto from './jslink-crypto'
import store from '@/store'

/**
 * 捷顺科技道闸系统API管理器
 * 专门为捷顺科技JieLink+智能终端操作平台设计
 * 所有API调用均使用POST方法
 */
class JieLinkSystemManager {
  constructor() {
    this.systems = new Map() // 存储各园区系统配置
    this.instances = new Map() // 存储各园区axios实例
    this.appSecretManagers = new Map() // 存储各园区应用密钥管理器
  }

  /**
   * 添加捷顺科技道闸系统配置
   * @param {string} parkId - 园区ID
   * @param {Object} config - 系统配置
   * @param {string} config.baseURL - 基础URL
   * @param {number} config.timeout - 超时时间(ms)
   */
  addSystem(parkId, config) {
    this.systems.set(parkId, {
      ...config,
      timeout: config.timeout || 15000,
      version: config.version || '1.0'
    })
    
    // 创建独立的axios实例
    const instance = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 15000
    })

    // 设置捷顺科技专用的请求拦截器
    instance.interceptors.request.use(async (config) => {
      
      // 生成捷顺科技要求的参数
      const timestamp = JieLinkCrypto.generateTimestamp()
      const random = JieLinkCrypto.generateRandom() // 6位随机数
      
      // 获取动态应用密钥（通过/internal/sign接口）
      let secretInfo
      try {
        secretInfo = await this.getDynamicAppSecret(parkId)
      } catch (error) {
        console.warn(`获取园区 ${parkId} 动态密钥失败:`, error.message)
        // 如果获取密钥失败，直接返回配置，不添加签名头
        return config
      }
      
      // 生成捷顺科技签名
      const signature = JieLinkCrypto.generateSignature(
        random, 
        timestamp, 
        secretInfo.key
      )
  
      // 设置捷顺科技标准的请求头
      config.headers['Content-Type'] = 'application/json';
      config.headers['appId'] = secretInfo.appId
      config.headers['v'] = '1.0'
      config.headers['random'] = random
      config.headers['timestamp'] = timestamp
      config.headers['sign'] = signature
  
      return config
    })

    // 设置响应拦截器，处理401未授权错误
    instance.interceptors.response.use(
      response => {
        // 正常响应直接返回
        return response
      },
      error => {
        const errorCode = error.response?.status
        
        // 处理401未授权错误
        if (errorCode === 401) {
          // token过期，清除本地存储并跳转到登录页
          localStorage.removeItem('token')
          store.commit('SET_USER', { name: '', role: '', token: '' })
          store.commit('SET_TOKEN', '')
          window.location.href = '/login'
        }
        
        return Promise.reject(error)
      }
    )

    this.instances.set(parkId, instance)
  }

  /**
   * 获取动态应用密钥（通过/internal/sign接口）
   * @param {string} parkId - 园区ID
   * @returns {Promise<string>} 动态应用密钥
   */
  async getDynamicAppSecret(parkId) {
    const config = this.systems.get(parkId)
    
    // 首先尝试从localStorage获取缓存的密钥信息
    const storageKey = `jieLink_secret_${parkId}`
    let secretInfo = this.appSecretManagers.get(parkId)
    
    // 如果内存中没有，尝试从localStorage加载
    if (!secretInfo) {
      try {
        const storedSecret = localStorage.getItem(storageKey)
        if (storedSecret) {
          secretInfo = JSON.parse(storedSecret)
          // 验证缓存的有效性
          if (secretInfo && secretInfo.expireTime > Date.now()) {
            this.appSecretManagers.set(parkId, secretInfo)
            console.log('从localStorage加载动态密钥成功:', secretInfo)
            return secretInfo
          }
        }
      } catch (error) {
        console.warn(`从localStorage加载园区 ${parkId} 的密钥失败:`, error)
        // 清除无效的缓存
        localStorage.removeItem(storageKey)
      }
    }

    // 检查密钥是否有效（默认7天有效期）
    if (secretInfo && secretInfo.expireTime > Date.now()) {
      return secretInfo
    }

    try {
      // 创建独立的axios实例用于密钥请求，避免全局污染
      const secretAxios = axios.create({
        baseURL: config.baseURL,
        timeout: 10000, // 10秒超时
        // 不设置全局拦截器，避免配置冲突
      })

      // 调用/internal/sign接口获取动态密钥
      // 使用固定的userName和password参数
      const response = await secretAxios.post('/internal/sign', {
        userName: config.signUserName,
        password: config.signPassword
      })

      if (response.status === 200) {
        // 存储动态密钥信息（默认7天有效期）
        secretInfo = {
          key: response.data.data[0].key,
          appId: response.data.data[0].appId,
          expireTime: Date.now() + (response.data.data[0].expireIn || (7 * 24 * 60 * 60)) * 1000
        }
        
        // 存储到内存
        this.appSecretManagers.set(parkId, secretInfo)
        
        // 存储到localStorage（持久化存储）
        try {
          localStorage.setItem(storageKey, JSON.stringify(secretInfo))
          console.log('动态密钥获取并存储到localStorage成功:', secretInfo)
        } catch (storageError) {
          console.warn(`存储园区 ${parkId} 的密钥到localStorage失败:`, storageError)
        }

        return secretInfo
      } else {
        throw new Error(`获取动态密钥失败: ${response.data.message || '未知错误'}`)
      }
    } catch (error) {
      console.error(`获取园区 ${parkId} 动态密钥失败:`, error)
      throw error
    }
  }

  /**
   * 调用园区道闸系统API（仅支持POST方法）
   * @param {string} parkId - 园区ID
   * @param {string} url - API路径
   * @param {Object} data - 请求数据
   */
  async request(parkId, url, data = null) {
    const instance = this.instances.get(parkId)
    if (!instance) {
      throw new Error(`园区 ${parkId} 未配置`)
    }

    // 第三方接口要求请求体不能为空，确保data不为null
    const requestData = data !== null ? data : {}

    return instance({
      method: 'post',
      url,
      data: requestData
    })
  }

  /**
   * 调用园区道闸系统API（POST方法快捷方式）
   * @param {string} parkId - 园区ID
   * @param {string} url - API路径
   * @param {Object} data - 请求数据
   */
  post(parkId, url, data = null) {
    return this.request(parkId, url, data)
  }

  /**
   * 查询单个组织结构下所有人事资料
   * @param {string} parkId - 园区ID
   * @param {number} pageIndex - 当前页码
   * @param {number} pageSize - 每页数量
   * @returns {Promise<Object>} - 人事资料列表
   */
  async getPersonList(parkId, pageIndex = 1, pageSize = 100, compareRule = null) {
    const params = {
      pageIndex: pageIndex,
      pageSize: pageSize,
      compareRule: compareRule
    };
    
    try {
      const result = await this.post(parkId, '/base/personlist', params);
      return result;
    } catch (error) {
      console.error('查询人事资料失败:', error);
      throw error;
    }
  }

  /**
   * 新增人事资料（捷顺API 5.5.3接口）
   * 接口地址：/base/addperson
   * 请求方法：POST
   * @param {string} parkId - 园区ID
   * @param {Object} personData - 人员数据
   * @param {string} personData.personName - 人员姓名（必填）
   * @param {string} personData.mobile - 手机号码（必填）
   * @param {string} personData.remark - 备注（选填）
   * @returns {Promise<Object>} - 新增结果，包含personId
   */
  async addPerson(parkId, personData) {
    const params = {
      personName: personData.personName,
      mobile: personData.mobile,
      remark: personData.remark || ''
    };
    
    try {
      const result = await this.post(parkId, '/base/addperson', params);
      console.log('新增人事资料成功:', result);
      return result;
    } catch (error) {
      console.error('新增人事资料失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除人事资料（捷顺API 5.5.5接口）
   * 接口地址：/base/delperson
   * 请求方法：POST
   * @param {string} parkId - 园区ID
   * @param {string} personId - 人员ID（必填）
   * @returns {Promise<Object>} - 删除结果
   */
  async deletePerson(parkId, personId) {
    const params = {
      personId: personId
    };
    
    try {
      const result = await this.post(parkId, '/base/deleteperson', params);
      console.log(`删除人事资料成功，personId: ${personId}`, result);
      return result;
    } catch (error) {
      console.error(`删除人事资料失败，personId: ${personId}`, error);
      throw error;
    }
  }

  /**
   * 查询场内记录
   * @param {string} parkId - 车场ID
   * @param {string} startTime - 开始时间
   * @param {string} endTime - 结束时间
   * @param {number} pageIndex - 当前页码
   * @param {number} pageSize - 每页数量
   * @returns {Promise<Object>} - 场内记录列表
   */
  async getInParkingRecords(parkId, startTime, endTime, pageIndex = 1, pageSize = 100) {
    const params = {
      pageIndex: pageIndex,
      pageSize: pageSize,
      parkId: parkId,
      startTime: startTime,
      endTime: endTime
    };
    
    try {
      const result = await this.post(parkId, '/park/inparkingrecord', params);
      console.log('查询场内记录成功:', result);
      return result;
    } catch (error) {
      console.error('查询场内记录失败:', error);
      throw error;
    }
  }

  /**
   * 开通/更新/延期车场服务信息
   * 接口地址：/park/downparkcredential
   * 请求方法：POST
   * @param {string} parkId - 园区ID
   * @param {Object} requestData - 请求数据
   * @param {string} requestData.seqId - 会话ID（36位Guid，非必填）
   * @param {Array} requestData.parkServices - 车场服务信息列表
   * @returns {Promise} 请求结果
   */
  async downParkCredential(parkId, requestData) {
    return this.post(parkId, '/park/downparkcredential', requestData)
  }

  /**
   * 为指定园区获取设备区域信息（从捷顺API 5.3.2获取真实deviceApGuid）
   * @param {string} parkId - 园区ID
   * @returns {Promise<Array>} 设备区域列表
   */
  async getDeviceAccessPoints(parkId) {
    try {
      const result = await this.post(parkId, '/base/deviceAccessPoints')
      console.log('查询设备区域信息原始响应:', result)
      
      if (result.data.code === '0') {
        return result.data.data.deviceAccessPoints
      } else {
        console.error('获取设备区域信息失败:', result)
        throw new Error(result.msg || '获取设备区域信息失败')
      }
    } catch (error) {
      console.error('调用设备区域信息接口失败:', error)
      throw error
    }
  }

  /**
   * 生成车场服务开通请求数据（按园区单独下发）
   * @param {Object} userInfo - 用户信息
   * @param {Array} selectedGates - 选择的道闸列表
   * @param {Object} packageInfo - 套餐信息
   * @param {string} operationType - 操作类型：OPEN/RECHARGE/UPDATE
   * @returns {Promise<Object>} 按园区分组的请求数据
   */
  async generateParkServiceRequestByPark(userInfo, selectedGates, packageInfo, operationType = 'OPEN') {
    console.log('userInfo')
    console.log(userInfo)
    console.log('selectedGates')
    console.log(selectedGates)
    console.log('packageInfo')
    console.log(packageInfo)

    // 按园区分组道闸
    const gatesByPark = {}
    selectedGates.forEach(gate => {
      const parkId = gate.parkId
      if (!gatesByPark[parkId]) {
        gatesByPark[parkId] = []
      }
      gatesByPark[parkId].push(gate)
    })

    const parkServiceRequests = []

    // 为每个园区单独生成请求
    for (const [parkId, parkGates] of Object.entries(gatesByPark)) {
      try {
        // 从捷顺API 5.3.2获取设备区域信息
        const deviceAccessPoints = await this.getDeviceAccessPoints(parkId)

        console.log('设备区域信息:', deviceAccessPoints)
        
        // 生成设备区域列表（根据捷顺API 5.6.11要求，使用从5.3.2接口获取的所有设备区域信息）
        // 注意：deviceApList应该是设备区域列表，不是道闸设备列表
        const deviceApList = deviceAccessPoints.map(accessPoint => ({
          deviceApGuid: accessPoint.deviceApGuid
        }))

        // 生成凭证列表（车牌凭证）
        // 支持多车牌颜色选择，如果用户有多个车牌，为每个车牌生成凭证
        const credentials = []
        
        // 获取车牌号码列表（从用户信息中解析）
        const plateNumbers = this.parsePlateNumbers(userInfo)
        
        // 获取车牌颜色列表（从用户信息中获取，支持多车牌颜色选择）
        const plateColors = userInfo.plateColor ? 
          (Array.isArray(userInfo.plateColor) ? userInfo.plateColor : [userInfo.plateColor]) : 
          ['BLUE'] // 默认蓝色
        
        // 为每个车牌生成凭证
        plateNumbers.forEach((plateNumber, index) => {
          const plateColor = plateColors[index] || plateColors[0] || 'BLUE'
          
          credentials.push({
            cardId: this.generateGuid(), // 凭证唯一标识
            credentialType: 163, // 车牌类型
            credentialNo: plateNumber, // 车牌号
            carId: this.generateGuid(), // 车辆唯一标识
            vehicleInfo: {
              plateColor: plateColor // 车牌颜色
            },
            status: 'NORMAL' // 凭证状态 'NORMAL':正常  'LOSSED':挂失/冻结   'BACKED':注销
          })
        })

        // 生成车场服务信息
        const parkService = {
          itemId: this.generateGuid(), // 项唯一标识
          deviceApList: deviceApList,
          credential: credentials, // 使用credentials数组（复数）
          setmealNo: packageInfo.code, // 套餐编号（从所选套餐的code字段获取）
          personId: userInfo.personId || '', // 人员唯一标识（应从园区人员数据获取）
          serviceStartDate: this.formatDate(new Date()), // 服务开始时间
          serviceEndDate: this.calculateEndDate(packageInfo.duration), // 服务结束时间
          parkServiceGuid: this.generateGuid(), // 车场服务唯一标识
          placeNum: credentials.length || 1, // 车位数（根据实际车牌数量确定）
          parkServiceOperateType: operationType // 服务操作类型
        }

        parkServiceRequests.push({
          parkId: parkId,
          requestData: {
            seqId: this.generateGuid(), // 会话ID
            parkServices: [parkService]
          }
        })
        
      } catch (error) {
        console.error(`生成园区 ${parkId} 的车场服务请求失败:`, error)
        throw error
      }
    }

    return parkServiceRequests
  }

  /**
   * 生成36位GUID
   * @returns {string} GUID字符串
   */
  generateGuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  }

  /**
   * 格式化日期为yyyy-MM-dd
   * @param {Date} date - 日期对象
   * @returns {string} 格式化后的日期字符串
   */
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  /**
   * 计算服务结束日期
   * @param {number} duration - 套餐时长（月）
   * @returns {string} 结束日期字符串
   */
  calculateEndDate(duration) {
    const endDate = new Date()
    
    // 如果duration为空，使用store中配置的服务期限（年）
    if (!duration) {
      const serviceDurationYears = store.state.systemConfig.serviceDuration || 5
      endDate.setFullYear(endDate.getFullYear() + serviceDurationYears)
    } else {
      endDate.setMonth(endDate.getMonth() + duration)
    }
    
    return this.formatDate(endDate)
  }

  /**
   * 解析车牌号码列表
   * @param {Object} userInfo - 用户信息
   * @returns {Array} 车牌号码列表
   */
  parsePlateNumbers(userInfo) {
    // 从用户信息中获取车牌号码
    const vehicle = userInfo.vehicle || userInfo.licensePlate || ''
    
    if (!vehicle) {
      return [''] // 返回空车牌
    }
    
    // 支持多种分隔符：逗号、顿号、分号、空格等
    const separators = /[,，;；、\s]+/
    
    // 如果包含分隔符，则分割为多个车牌
    if (separators.test(vehicle)) {
      return vehicle.split(separators).map(plate => plate.trim()).filter(plate => plate)
    }
    
    // 单个车牌
    return [vehicle]
  }
}

// 创建全局实例
const jieLinkSystemManager = new JieLinkSystemManager()

export default jieLinkSystemManager
