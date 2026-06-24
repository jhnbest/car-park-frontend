/**
 * PermissionApply 组件单元测试
 * 测试权限申请页面的核心功能
 */

import { shallowMount } from '@vue/test-utils'
import PermissionApply from '@/views/PermissionApply.vue'
import ElementUI from 'element-ui'

// Mock Element UI
jest.mock('element-ui', () => ({
  Message: {
    success: jest.fn(),
    warning: jest.fn(),
    error: jest.fn(),
    info: jest.fn()
  },
  MessageBox: {
    confirm: jest.fn().mockResolvedValue(true),
    alert: jest.fn().mockResolvedValue()
  }
}))

// Mock permission-apply-service
jest.mock('@/services/permission-apply-service', () => ({
  getParks: jest.fn().mockResolvedValue([
    { parkId: 1, parkName: '园区A', area: '区域1', address: '地址1' },
    { parkId: 2, parkName: '园区B', area: '区域2', address: '地址2' }
  ]),
  validateEmployee: jest.fn().mockResolvedValue({
    success: true,
    data: { empId: '12345', empName: '张三' }
  }),
  submitApplication: jest.fn().mockResolvedValue({
    success: true,
    message: '提交成功',
    data: { formInstanceId: 'PA123456' }
  }),
  completeApplyProcess: jest.fn().mockResolvedValue({
    success: true,
    message: '申请提交成功',
    data: { processId: 'PROC123', formInstanceId: 'PA123' }
  }),
  getApplyHistory: jest.fn().mockResolvedValue({
    success: true,
    data: { list: [], totalSize: 0 }
  })
}))

// Mock store
jest.mock('@/store', () => ({
  state: {
    user: { id: '12345', username: '张三' },
    token: 'mock-token'
  }
}))

describe('PermissionApply.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = shallowMount(PermissionApply, {
      stubs: {
        'el-form': { template: '<div class="el-form"><slot></slot></div>' },
        'el-form-item': { template: '<div class="el-form-item"><slot></slot></div>' },
        'el-input': { template: '<input class="el-input" />' },
        'el-select': { template: '<select class="el-select"><slot></slot></select>' },
        'el-option': { template: '<option class="el-option"></option>' },
        'el-button': { template: '<button class="el-button"><slot></slot></button>' },
        'el-card': { template: '<div class="el-card"><slot></slot></div>' },
        'el-radio-group': { template: '<div class="el-radio-group"><slot></slot></div>' },
        'el-radio': { template: '<span class="el-radio"></span>' },
        'el-alert': { template: '<div class="el-alert"></div>' },
        'el-divider': { template: '<div class="el-divider"></div>' },
        'el-tag': { template: '<span class="el-tag"></span>' },
        'el-dialog': { template: '<div class="el-dialog"><slot></slot></div>' },
        'el-table': { template: '<div class="el-table"><slot></slot></div>' },
        'el-table-column': { template: '<div class="el-table-column"></div>' },
        'el-pagination': { template: '<div class="el-pagination"></div>' },
        'el-date-picker': { template: '<input class="el-date-picker" />' },
        'el-descriptions': { template: '<div class="el-descriptions"><slot></slot></div>' },
        'el-descriptions-item': { template: '<div class="el-descriptions-item"></div>' },
        'el-tabs': { template: '<div class="el-tabs"><slot></slot></div>' },
        'el-tab-pane': { template: '<div class="el-tab-pane"><slot></slot></div>' }
      },
      mocks: {
        $route: { name: 'PermissionApply' },
        $router: { push: jest.fn() }
      }
    })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  test('组件应该正确加载', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.vm.$options.name).toBe('PermissionApply')
  })

  test('初始状态应该是正确的', () => {
    const data = wrapper.vm.$data
    expect(data.applyForm.empId).toBe('')
    expect(data.applyForm.empName).toBe('')
    expect(data.applyForm.parkId).toBe('')
    expect(data.applyForm.applyType).toBe('new')
    expect(data.submitLoading).toBe(false)
    expect(data.parkList).toEqual([])
  })

  test('工号输入应该只允许数字', async () => {
    const inputMethod = wrapper.vm.handleEmpIdInput
    expect(inputMethod('abc123')).toBe('123')
    expect(inputMethod('123abc456')).toBe('123456')
    expect(inputMethod('abc')).toBe('')
  })

  test('获取申请类型名称应该正确转换', () => {
    const getApplyTypeName = wrapper.vm.getApplyTypeName
    expect(getApplyTypeName('new')).toBe('新增权限')
    expect(getApplyTypeName('renew')).toBe('权限续期')
    expect(getApplyTypeName('modify')).toBe('权限变更')
    expect(getApplyTypeName('unknown')).toBe('unknown')
  })

  test('选中园区信息应该正确返回', async () => {
    await wrapper.vm.loadParkList()
    expect(wrapper.vm.parkList.length).toBe(2)

    wrapper.vm.applyForm.parkId = 1
    const selectedPark = wrapper.vm.selectedParkInfo
    expect(selectedPark).toBeTruthy()
    expect(selectedPark.parkName).toBe('园区A')
  })

  test('表单验证应该正确执行', async () => {
    const validateForm = wrapper.vm.$refs.applyFormRef
    expect(validateForm).toBeUndefined() // 因为是stub

    // 测试验证器
    const validateEmpId = wrapper.vm.formRules.empId[0].validator
    let callbackCalled = false
    let callbackError = null

    validateEmpId({}, '', (error) => {
      callbackCalled = true
      callbackError = error
    })

    expect(callbackCalled).toBe(true)
    expect(callbackError).toBe('请输入申请人工号')
  })

  test('重置表单应该清空数据', async () => {
    wrapper.vm.applyForm = {
      empId: '12345',
      empName: '张三',
      parkId: '1',
      applyType: 'renew',
      credentialNo: '粤B12345',
      mobile: '13800138000',
      remark: '测试备注'
    }

    wrapper.vm.handleReset()

    expect(wrapper.vm.applyForm.empName).toBe('')
    expect(wrapper.vm.applyForm.parkId).toBe('')
    expect(wrapper.vm.applyForm.applyType).toBe('new')
    expect(wrapper.vm.applyForm.credentialNo).toBe('')
    expect(wrapper.vm.applyForm.remark).toBe('')
  })
})
