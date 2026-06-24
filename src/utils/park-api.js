import axios from 'axios'
import store from '@/store'

class JieLinkSystemManager {
  constructor() {
    this.systems = new Map()
  }

  addSystem(parkId, config) {
    this.systems.set(parkId, {
      ...config,
      timeout: config.timeout || 15000,
      version: config.version || '1.0'
    })
  }

  getSystemConfig(parkId) {
    return this.systems.get(parkId)
  }

  async request(parkId, url, data = null) {
    const config = this.systems.get(parkId)
    if (!config) {
      throw new Error(`园区 ${parkId} 未配置`)
    }

    const token = localStorage.getItem('token') || store.state.token

    const response = await axios.post(
      `/api/jielink/proxy/${parkId}/${url}`,
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    )

    return response.data
  }

  post(parkId, url, data = null) {
    return this.request(parkId, url, data)
  }

  async getPersonList(parkId, pageIndex = 1, pageSize = 100, compareRule = null) {
    const params = {
      pageIndex,
      pageSize,
      compareRule
    }
    return this.post(parkId, '/base/personlist', params)
  }

  async addPerson(parkId, personData) {
    const params = {
      personName: personData.personName,
      mobile: personData.mobile,
      remark: personData.remark || ''
    }
    return this.post(parkId, '/base/addperson', params)
  }

  async deletePerson(parkId, personId) {
    return this.post(parkId, '/base/deleteperson', { personId })
  }

  async getInParkingRecords(parkId, startTime, endTime, pageIndex = 1, pageSize = 100) {
    const params = {
      pageIndex,
      pageSize,
      parkId,
      startTime,
      endTime
    }
    return this.post(parkId, '/park/inparkingrecord', params)
  }

  async downParkCredential(parkId, requestData) {
    return this.post(parkId, '/park/downparkcredential', requestData)
  }

  async getDeviceAccessPoints(parkId) {
    return this.post(parkId, '/base/deviceAccessPoints', {})
  }

  async getParkServiceRequestByPark(userInfo, selectedGates, packageInfo, operationType = 'OPEN') {
    const gatesByPark = {}
    selectedGates.forEach(gate => {
      const parkId = gate.parkId
      if (!gatesByPark[parkId]) {
        gatesByPark[parkId] = []
      }
      gatesByPark[parkId].push(gate)
    })

    const parkServiceRequests = []

    for (const [parkId, parkGates] of Object.entries(gatesByPark)) {
      try {
        const deviceAccessPoints = await this.getDeviceAccessPoints(parkId)

        const deviceApList = deviceAccessPoints.data?.data?.deviceAccessPoints?.map(accessPoint => ({
          deviceApGuid: accessPoint.deviceApGuid
        })) || []

        const credentials = []
        const plateNumbers = this.parsePlateNumbers(userInfo)
        const plateColors = userInfo.plateColor ?
          (Array.isArray(userInfo.plateColor) ? userInfo.plateColor : [userInfo.plateColor]) :
          ['BLUE']

        plateNumbers.forEach((plateNumber, index) => {
          const plateColor = plateColors[index] || plateColors[0] || 'BLUE'
          credentials.push({
            cardId: this.generateGuid(),
            credentialType: 163,
            credentialNo: plateNumber,
            carId: this.generateGuid(),
            vehicleInfo: { plateColor },
            status: 'NORMAL'
          })
        })

        const parkService = {
          itemId: this.generateGuid(),
          deviceApList,
          credential: credentials,
          setmealNo: packageInfo.code,
          personId: userInfo.personId || '',
          serviceStartDate: this.formatDate(new Date()),
          serviceEndDate: this.calculateEndDate(packageInfo.duration),
          parkServiceGuid: this.generateGuid(),
          placeNum: credentials.length || 1,
          parkServiceOperateType: operationType
        }

        parkServiceRequests.push({
          parkId,
          requestData: {
            seqId: this.generateGuid(),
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

  generateGuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  }

  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  calculateEndDate(duration) {
    const endDate = new Date()
    if (!duration) {
      const serviceDurationYears = store.state.systemConfig?.serviceDuration || 5
      endDate.setFullYear(endDate.getFullYear() + serviceDurationYears)
    } else {
      endDate.setMonth(endDate.getMonth() + duration)
    }
    return this.formatDate(endDate)
  }

  parsePlateNumbers(userInfo) {
    const vehicle = userInfo.vehicle || userInfo.licensePlate || ''
    if (!vehicle) {
      return ['']
    }
    const separators = /[,，;；、\s]+/
    if (separators.test(vehicle)) {
      return vehicle.split(separators).map(plate => plate.trim()).filter(plate => plate)
    }
    return [vehicle]
  }
}

const jieLinkSystemManager = new JieLinkSystemManager()
export default jieLinkSystemManager
