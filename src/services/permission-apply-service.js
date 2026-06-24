import { http } from '@/utils/http'

/**
 * 权限申请服务 - 处理与BPM流程引擎和后端的交互
 * 按照BPM流程引擎对接教程文档实现
 */
class PermissionApplyService {
  constructor() {
    // BPM流程引擎配置
    this.bpmConfig = {
      testWsdl: 'http://bpmtest.xiamenair.com.cn/bpm/sys/webservice/flowWebService?wsdl',
      prodWsdl: 'http://bpm.xiamenair.com.cn/bpm/sys/webservice/flowWebService?wsdl',
      testPath: 'http://bpmtest.xiamenair.com.cn/bpm/sys/lbpmservice/support/lbpm_process/lbpmProcess.do',
      prodPath: 'http://bpm.xiamenair.com.cn/bpm/sys/lbpmservice/support/lbpm_process/lbpmProcess.do'
    }
    
    // 业务系统标识（需要与BPM后台配置一致）
    this.sysId = 'cldz'
    
    // 业务模块标识
    this.modelId = 'permission-apply'
    
    // 表单模板ID（需要预先在BPM中配置）
    this.templateFormId = 'park-permission-form'
  }

  /**
   * 获取园区列表
   * @returns {Promise<Array>} 园区列表
   */
  async getParks() {
    try {
      const response = await http.get('/api/parks')
      if (response.success && response.data) {
        return response.data.map(park => ({
          parkId: park.id || park.park_id,
          parkName: park.park_name || park.parkName,
          area: park.area || '',
          address: park.address || '',
          status: park.status || '1'
        }))
      }
      return []
    } catch (error) {
      console.error('获取园区列表失败:', error)
      throw error
    }
  }

  /**
   * 验证员工工号
   * @param {string} empId - 员工工号
   * @returns {Promise<Object>} 员工信息
   */
  async validateEmployee(empId) {
    try {
      const response = await http.get(`/api/employee/validate/${empId}`)
      return response
    } catch (error) {
      console.error('验证员工失败:', error)
      throw error
    }
  }

  /**
   * 提交权限申请到后端（不触发BPM）
   * @param {Object} applyData - 申请数据
   * @returns {Promise<Object>} 申请结果
   */
  async submitApplication(applyData) {
    try {
      const response = await http.post('/api/permission/apply', {
        empId: applyData.empId,
        empName: applyData.empName,
        parkId: applyData.parkId,
        parkName: applyData.parkName,
        applyType: applyData.applyType || 'new',
        remark: applyData.remark || '',
        mobile: applyData.mobile || '',
        credentialNo: applyData.credentialNo || ''
      })
      return response
    } catch (error) {
      console.error('提交权限申请失败:', error)
      throw error
    }
  }

  /**
   * 创建BPM流程实例
   * @param {Object} processData - 流程数据
   * @returns {Promise<Object>} 创建结果
   */
  async createBpmProcess(processData) {
    try {
      // 构建formId - BPM所需的表单实例信息
      const formId = JSON.stringify({
        sysId: this.sysId,
        modelId: this.modelId,
        templateFormId: this.templateFormId,
        formInstanceId: processData.formInstanceId
      })

      // 构建创建者信息
      const creator = JSON.stringify({
        LoginName: processData.creatorLoginName
      })

      // 构建扩展参数
      const exParam = JSON.stringify({
        docSubject: processData.docSubject || `${processData.empName}的园区权限申请`,
        empId: processData.empId,
        empName: processData.empName,
        parkId: processData.parkId,
        parkName: processData.parkName,
        applyType: processData.applyType || 'new'
      })

      // 调用后端BPM代理接口
      const response = await http.post('/api/bpm/client/createProcess', {
        flowTemplateId: processData.flowTemplateId || '',
        formInstanceId: processData.formInstanceId,
        creatorLoginName: processData.creatorLoginName,
        docSubject: processData.docSubject,
        exParam: exParam
      })

      return response
    } catch (error) {
      console.error('创建BPM流程失败:', error)
      throw error
    }
  }

  /**
   * 审批BPM流程
   * @param {Object} approveData - 审批数据
   * @returns {Promise<Object>} 审批结果
   */
  async approveBpmProcess(approveData) {
    try {
      // 构建formId
      const formId = JSON.stringify({
        sysId: this.sysId,
        modelId: this.modelId,
        templateFormId: this.templateFormId,
        formInstanceId: approveData.formInstanceId
      })

      // 构建处理人信息
      const handler = JSON.stringify({
        LoginName: approveData.handlerLoginName
      })

      // 调用后端BPM代理接口
      const response = await http.post('/api/bpm/client/approveProcess', {
        formInstanceId: approveData.formInstanceId,
        processId: approveData.processId || '',
        handlerLoginName: approveData.handlerLoginName,
        formData: approveData.formData || {},
        processParam: approveData.processParam
      })

      return response
    } catch (error) {
      console.error('审批BPM流程失败:', error)
      throw error
    }
  }

  /**
   * 获取BPM审批页面URL
   * @param {string} processId - 流程实例ID
   * @param {string} type - 页面类型（view/edit）
   * @returns {Promise<string>} 审批页面URL
   */
  async getApprovalPageUrl(processId, type = 'view') {
    try {
      const response = await http.get('/api/bpm/client/approvalPageUrl', {
        processId: processId,
        type: type
      })
      
      if (response.success && response.data) {
        return response.data.url
      }
      throw new Error('获取审批页面URL失败')
    } catch (error) {
      console.error('获取BPM审批页面URL失败:', error)
      throw error
    }
  }

  /**
   * 获取流程状态
   * @param {string} processId - 流程实例ID
   * @returns {Promise<Object>} 流程状态
   */
  async getProcessStatus(processId) {
    try {
      const response = await http.get(`/api/bpm/client/isExistProcess`, {
        formInstanceId: processId
      })
      return response
    } catch (error) {
      console.error('获取流程状态失败:', error)
      throw error
    }
  }

  /**
   * 获取申请历史记录
   * @param {Object} queryParams - 查询参数
   * @returns {Promise<Array>} 申请记录列表
   */
  async getApplyHistory(queryParams = {}) {
    try {
      const params = {
        pageNo: queryParams.pageNo || 1,
        pageSize: queryParams.pageSize || 10,
        empId: queryParams.empId || '',
        status: queryParams.status || '',
        startDate: queryParams.startDate || '',
        endDate: queryParams.endDate || ''
      }
      
      const response = await http.get('/api/permission/apply/history', params)
      return response
    } catch (error) {
      console.error('获取申请历史失败:', error)
      throw error
    }
  }

  /**
   * 获取BPM待办列表
   * @param {string} loginName - 用户登录名
   * @returns {Promise<Array>} 待办列表
   */
  async getBpmTodoList(loginName) {
    try {
      const response = await http.get('/api/bpm/client/unApprovingLists', {
        actionUid: loginName
      })
      return response
    } catch (error) {
      console.error('获取BPM待办列表失败:', error)
      throw error
    }
  }

  /**
   * 获取当前用户在BPM中待审批的权限申请列表
   * @param {string} loginName - 当前用户登录名
   * @returns {Promise<Array>} 待审批列表
   */
  async getPendingApprovals(loginName) {
    try {
      const response = await http.get('/api/bpm/client/unApprovingLists', {
        actionUid: loginName
      })
      return response
    } catch (error) {
      console.error('获取待审批列表失败:', error)
      throw error
    }
  }

  /**
   * 检查用户是否有审批权限
   * @param {string} formInstanceId - 表单实例ID
   * @param {string} loginName - 用户登录名
   * @returns {Promise<boolean>} 是否有审批权限
   */
  async canApproval(formInstanceId, loginName) {
    try {
      const response = await http.get('/api/bpm/client/canApproval', {
        formInstanceId: formInstanceId,
        actionUid: loginName
      })
      return response.success && response.data === true
    } catch (error) {
      console.error('检查审批权限失败:', error)
      throw error
    }
  }

  /**
   * 完整的权限申请流程（后端+ BPM）
   * @param {Object} applyData - 申请数据
   * @returns {Promise<Object>} 申请结果
   */
  async completeApplyProcess(applyData) {
    try {
      // 步骤1：先提交申请数据到后端
      const submitResult = await this.submitApplication(applyData)
      
      if (!submitResult.success) {
        throw new Error(submitResult.message || '申请提交失败')
      }

      // 获取表单实例ID
      const formInstanceId = submitResult.data?.formInstanceId || submitResult.data?.id

      // 步骤2：创建BPM流程
      const processData = {
        formInstanceId: formInstanceId,
        creatorLoginName: applyData.creatorLoginName,
        empId: applyData.empId,
        empName: applyData.empName,
        parkId: applyData.parkId,
        parkName: applyData.parkName,
        docSubject: `${applyData.empName}的园区权限申请`,
        applyType: applyData.applyType || 'new'
      }

      const processResult = await this.createBpmProcess(processData)

      // 解析BPM响应
      if (processResult.success && processResult.data) {
        const bpmResult = processResult.data
        if (bpmResult.success) {
          return {
            success: true,
            message: '权限申请提交成功',
            data: {
              formInstanceId: formInstanceId,
              processId: bpmResult.processId,
              bpmResponse: bpmResult.bpmResponse
            }
          }
        } else {
          throw new Error(bpmResult.message || 'BPM流程创建失败')
        }
      }

      return submitResult
    } catch (error) {
      console.error('完整申请流程失败:', error)
      throw error
    }
  }

  /**
   * 获取BPM页面URL（前端iframe嵌入用）
   * @param {string} processId - 流程实例ID
   * @param {string} type - 页面类型
   * @returns {string} BPM页面URL
   */
  getBpmPageUrl(processId, type = 'view') {
    const isProd = process.env.NODE_ENV === 'production'
    const basePath = isProd ? this.bpmConfig.prodPath : this.bpmConfig.testPath
    
    if (type === 'mobile') {
      return `${basePath}?type=mobile&method=editProcess&fdId=${processId}`
    }
    
    return `${basePath}?method=${type}Process&fdId=${processId}`
  }
}

export const permissionApplyService = new PermissionApplyService()
export default permissionApplyService
