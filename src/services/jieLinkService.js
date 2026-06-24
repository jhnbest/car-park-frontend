import http from '@/utils/http'

/**
 * 捷顺API前端服务
 * 通过后端API统一转发请求到第三方捷顺系统
 */
class JieLinkService {
  /**
   * 获取园区API配置列表
   */
  async getParksConfig() {
    return http.get('/jielink/parks/config')
  }

  /**
   * 设置园区API配置
   */
  async setParkConfig(parkId, config) {
    return http.post('/jielink/parks/config', { parkId, ...config })
  }

  /**
   * 获取人员列表
   */
  async getPersonList(parkId, pageIndex = 1, pageSize = 100, compareRule = null) {
    return http.get('/jielink/person/list', { 
      parkId, 
      pageIndex, 
      pageSize, 
      compareRule 
    })
  }

  /**
   * 新增人员
   */
  async addPerson(parkId, personData) {
    return http.post('/jielink/person', { parkId, ...personData })
  }

  /**
   * 删除人员
   */
  async deletePerson(parkId, personId) {
    return http.delete(`/jielink/person/${personId}?parkId=${parkId}`)
  }

  /**
   * 获取场内记录
   */
  async getInParkingRecords(parkId, startTime, endTime, pageIndex = 1, pageSize = 100) {
    return http.get('/jielink/park/records', { 
      parkId, 
      startTime, 
      endTime, 
      pageIndex, 
      pageSize 
    })
  }

  /**
   * 下载停车凭证
   */
  async downloadParkCredential(parkId, requestData) {
    return http.post('/jielink/park/credential', { 
      parkId, 
      requestData 
    })
  }

  /**
   * 获取设备通道
   */
  async getDeviceAccessPoints(parkId) {
    return http.get('/jielink/device/access-points', { parkId })
  }

  /**
   * 获取凭证列表（通过车牌号查询）
   */
  async getVoucherList(parkId, voucherNo, pageIndex = 1, pageSize = 100) {
    return http.get('/jielink/voucher/list', { parkId, voucherNo, pageIndex, pageSize })
  }

  /**
   * 通用请求转发
   */
  async request(parkId, url, data = null) {
    return http.post('/jielink/request', { parkId, url, data })
  }

  /**
   * 获取园区缓存数据
   */
  async getParkCache(parkId = null) {
    const query = parkId ? `?parkId=${parkId}` : ''
    return http.get(`/jielink/parks/cache${query}`)
  }

  /**
   * 手动触发园区缓存同步
   */
  async syncParkCache(parkId = null) {
    return http.post('/jielink/parks/sync', { parkId })
  }
}

export default new JieLinkService()
