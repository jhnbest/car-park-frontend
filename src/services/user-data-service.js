import { http } from '@/utils/http'

/**
 * 用户数据服务 - 负责从后端获取用户数据
 * 支持分页查询，每页最多20条数据
 */
class UserDataService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 2 * 60 * 1000 // 2分钟缓存
  }


  /**
   * 根据用户姓名模糊搜索用户信息
   * @param {string} name - 用户姓名（支持模糊搜索）
   * @param {Object} options - 可选参数
   * @param {boolean} options.exactMatch - 是否精确匹配（默认false，支持模糊搜索）
   * @returns {Promise} 用户数据列表
   */
  async getPersonByName(name, options = {}) {
    const {
      exactMatch = false
    } = options

    // 生成缓存键
    const cacheKey = JSON.stringify({
      method: 'getPersonByName',
      name,
      exactMatch
    })

    // 检查缓存
    const now = Date.now()
    if (this.cache.has(cacheKey) && 
        now - this.cache.get(cacheKey).timestamp < this.cacheTimeout) {
      return this.cache.get(cacheKey).data
    }

    try {
      // 使用专门的搜索端点，避免与getUsers方法冲突
      const response = await http.get('/persons/getPersonByName', {
        params: {
          name: name,
          exactMatch: exactMatch
        }
      })

      // 转换数据格式，确保字段映射正确
      const users = this.transformUserData(response.data || [])

      // 更新缓存
      this.cache.set(cacheKey, {
        data: users,
        timestamp: now
      })

      return users
    } catch (error) {
      console.error('根据姓名模糊搜索用户数据失败:', error)
      
      // 如果API调用失败，返回空数组
      return []
    }
  }

  /**
   * 根据工号搜索用户信息
   * @param {string} mfId - 工号（5位数字）
   * @returns {Promise} 用户数据列表
   */
  async getPersonByMfId(mfId) {
    // 生成缓存键
    const cacheKey = JSON.stringify({
      method: 'getPersonByMfId',
      mfId
    })

    // 检查缓存
    const now = Date.now()
    if (this.cache.has(cacheKey) && 
        now - this.cache.get(cacheKey).timestamp < this.cacheTimeout) {
      return this.cache.get(cacheKey).data
    }

    try {
      // 调用按工号搜索的API端点
      const response = await http.get('/persons/getPersonByMfId', {
        params: {
          mfId: mfId
        }
      })

      console.log('根据工号搜索用户数据成功:', response.data)

      // 转换数据格式，确保字段映射正确
      const users = this.transformUserData(response.data || [])

      // 更新缓存
      this.cache.set(cacheKey, {
        data: users,
        timestamp: now
      })

      return users
    } catch (error) {
      console.error('根据工号搜索用户数据失败:', error)
      
      // 如果API调用失败，返回空数组
      return []
    }
  }

  /**
   * 转换用户数据格式，确保前端字段映射正确
   * @param {Array|Object} users - 原始用户数据
   * @returns {Array} 转换后的用户数据
   */
  transformUserData(users) {
    // 确保输入数据是数组格式
    let dataArray = []
    
    // 处理后端返回的嵌套格式 { success: true, data: [...] }
    if (users && typeof users === 'object' && users.data) {
      users = users.data
    }
    
    if (Array.isArray(users)) {
      dataArray = users
    } else if (users && typeof users === 'object') {
      // 如果是单个对象，转换为数组
      dataArray = [users]
    } else {
      // 如果数据格式不正确，返回空数组
      console.warn('transformUserData: 输入数据格式不正确，期望数组或对象，实际得到:', typeof users, users)
      return []
    }
    
    return dataArray.map(user => ({
      // 基础信息
      id: user.emp_sid, // 员工代码作为唯一标识
      empSid: user.emp_sid, // 员工代码
      name: user.cn_name, // 员工姓名
      mfId: user.mf_id, // 工号
      smplName: user.smpl_name, // 姓名简拼
      fullName: user.full_name, // 姓名全拼
      firstNameEn: user.firstname_en, // 英文名
      surnameEn: user.surname_en, // 英文姓
      midNameEn: user.midname_en, // 英文中间名
      gender: user.gender, // 性别
      
      // 组织信息
      department: user.organ_full_path || user.dep_name || '未知部门', // 机构全称优先
      unitName: user.unit_name, // 所在单位
      officeName: user.office_name, // 所在处室
      organId: user.organ_id, // 所属机构代码
      e0122: user.e0122, // 所属机构层级代码
      organFullPath: user.organ_full_path, // 机构全称
      
      // 岗位信息
      workPost: user.work_post, // 岗位名称
      postId: user.post_id, // 岗位代码
      jobType: user.job_type, // 工种
      staffRank: user.staff_rank, // 员工排序
      passLevelName: user.pass_level_name, // 职业通道序列
      organPostAll: user.organ_post_all, // 组织岗位全称
      
      // 联系信息
      telOffice: user.tel_office, // 办公电话
      ekpMain: user.ekp_main, // 门户邮箱
      
      // 类型状态
      typeId: user.typeid, // 人员类别ID
      empType: user.emp_type, // 人员类别
      empTypeNmNew: user.emp_type_nm_new, // 员工类型名称_新
      empStatusNmNew: user.emp_status_nm_new, // 员工状态名称_新
      
      // 时间信息
      changedDate: user.changed_date // 更新日期
    }))
  }

  /**
   * 获取部门列表（用于筛选）
   * @returns {Promise} 部门列表
   */
  async getDepartments() {
    try {
      const response = await http.get('/api/users/departments')
      return response.data?.data?.departments || []
    } catch (error) {
      console.error('获取部门列表失败:', error)
      return []
    }
  }

  /**
   * 获取员工类型列表（用于筛选）
   * @returns {Promise} 员工类型列表
   */
  async getEmployeeTypes() {
    try {
      const response = await http.get('/api/users/employee-types')
      return response.data?.data?.employeeTypes || []
    } catch (error) {
      console.error('获取员工类型列表失败:', error)
      return []
    }
  }

  /**
   * 获取员工状态列表（用于筛选）
   * @returns {Promise} 员工状态列表
   */
  async getEmployeeStatuses() {
    try {
      const response = await http.get('/api/users/employee-statuses')
      return response.data?.data?.employeeStatuses || []
    } catch (error) {
      console.error('获取员工状态列表失败:', error)
      return []
    }
  }

  /**
   * 清除缓存
   */
  clearCache() {
    this.cache.clear()
  }
}

// 创建全局实例
export const userDataService = new UserDataService()

export default userDataService