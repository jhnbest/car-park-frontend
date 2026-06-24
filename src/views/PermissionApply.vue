<template>
  <div class="permission-apply-view">
    <div class="apply-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2 class="page-title">园区权限申请</h2>
        <p class="page-subtitle">提交园区通行权限申请，系统将自动触发BPM审批流程</p>
      </div>

      <!-- BPM审批页面iframe -->
      <el-card v-if="bpmUrl" class="bpm-iframe-card" shadow="hover">
        <div slot="header" class="bpm-iframe-header">
          <span><i class="el-icon-document"></i> BPM审批流程</span>
          <el-button type="text" size="small" @click="refreshBpmFrame">
            <i class="el-icon-refresh"></i> 刷新
          </el-button>
        </div>
        <iframe
          ref="bpmFrame"
          :src="bpmUrl"
          class="bpm-iframe"
          frameborder="0"
          @load="onBpmFrameLoad"
        ></iframe>
      </el-card>

      <!-- 申请表单 -->
      <el-card class="apply-form-card" shadow="hover">
        <el-form
          ref="applyFormRef"
          :model="applyForm"
          :rules="formRules"
          label-width="120px"
          class="apply-form"
          size="medium"
        >
          <!-- 申请人工号 -->
          <el-form-item label="申请人工号" prop="empId">
            <el-input
              v-model="applyForm.empId"
              placeholder="请输入您的工号（5位数字）"
              clearable
              maxlength="10"
              @blur="handleEmpIdBlur"
              @input="handleEmpIdInput"
            >
              <template slot="prepend">
                <i class="el-icon-user"></i>
              </template>
            </el-input>
            <div class="form-tip">工号由系统自动获取当前登录用户信息</div>
          </el-form-item>

          <!-- 申请人姓名 -->
          <el-form-item label="申请人姓名" prop="empName">
            <el-input
              v-model="applyForm.empName"
              placeholder="请输入申请人姓名"
              clearable
              maxlength="50"
              @blur="handleEmpNameBlur"
            >
              <template slot="prepend">
                <i class="el-icon-postcard"></i>
              </template>
            </el-input>
          </el-form-item>

          <!-- 园区选择 -->
          <el-form-item label="申请园区" prop="parkId">
            <el-select
              v-model="applyForm.parkId"
              placeholder="请选择园区"
              filterable
              :loading="parkLoading"
              :disabled="parkLoading"
              @change="handleParkChange"
              class="park-select"
            >
              <el-option
                v-for="park in parkList"
                :key="park.parkId"
                :label="park.parkName"
                :value="park.parkId"
              >
                <span style="float: left">{{ park.parkName }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ park.area }}</span>
              </el-option>
            </el-select>
            <div v-if="selectedParkInfo" class="park-info">
              <el-tag size="small" type="info">{{ selectedParkInfo.area }}</el-tag>
              <span class="park-address">{{ selectedParkInfo.address }}</span>
            </div>
          </el-form-item>

          <!-- 申请类型 -->
          <el-form-item label="申请类型" prop="applyType">
            <el-radio-group v-model="applyForm.applyType" @change="handleApplyTypeChange">
              <el-radio label="new">新增权限</el-radio>
              <el-radio label="renew">权限续期</el-radio>
              <el-radio label="modify">权限变更</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 车牌号码（可选） -->
          <el-form-item label="车牌号码" prop="credentialNo">
            <el-input
              v-model="applyForm.credentialNo"
              placeholder="请输入车牌号码（选填）"
              clearable
              maxlength="20"
            >
              <template slot="prepend">
                <i class="el-icon-truck"></i>
              </template>
            </el-input>
            <div class="form-tip">如需授权车辆通行，请填写车牌号码</div>
          </el-form-item>

          <!-- 联系电话（可选） -->
          <el-form-item label="联系电话" prop="mobile">
            <el-input
              v-model="applyForm.mobile"
              placeholder="请输入联系电话（选填）"
              clearable
              maxlength="20"
            >
              <template slot="prepend">
                <i class="el-icon-phone"></i>
              </template>
            </el-input>
          </el-form-item>

          <!-- 申请理由 -->
          <el-form-item label="申请理由" prop="remark">
            <el-input
              v-model="applyForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请简要描述申请权限的原因..."
              maxlength="500"
              show-word-limit
            />
          </el-form-item>

          <!-- BPM流程信息 -->
          <el-divider content-position="left">
            <i class="el-icon-info"></i> 流程信息
          </el-divider>

          <div class="bpm-info-section">
            <el-alert
              :title="bpmInfoTitle"
              :description="bpmInfoDescription"
              :type="bpmInfoType"
              :closable="false"
              show-icon
            >
            </el-alert>

            <!-- 流程状态显示 -->
            <div v-if="submitResult.processId" class="process-result">
              <el-card class="result-card" shadow="never">
                <div class="result-header">
                  <i class="el-icon-success" style="color: #67c23a"></i>
                  <span class="result-title">流程创建成功</span>
                </div>
                <div class="result-content">
                  <div class="result-item">
                    <span class="result-label">流程实例ID：</span>
                    <span class="result-value">{{ submitResult.processId }}</span>
                  </div>
                  <div class="result-item">
                    <span class="result-label">表单实例ID：</span>
                    <span class="result-value">{{ submitResult.formInstanceId }}</span>
                  </div>
                  <div class="result-item">
                    <span class="result-label">当前状态：</span>
                    <el-tag size="small" type="warning">待审批</el-tag>
                  </div>
                </div>
              </el-card>
            </div>
          </div>

          <!-- 表单操作按钮 -->
          <el-form-item class="form-actions">
            <el-button
              type="primary"
              @click="handleSubmit"
              :loading="submitLoading"
              :disabled="submitLoading"
              size="medium"
              icon="el-icon-check"
            >
              {{ submitLoading ? '提交中...' : '提交申请' }}
            </el-button>
            <el-button
              @click="handleReset"
              :disabled="submitLoading"
              size="medium"
              icon="el-icon-refresh"
            >
              重置
            </el-button>
            <el-button
              @click="handleViewHistory"
              size="medium"
              icon="el-icon-document"
              type="text"
            >
              查看申请历史
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 申请说明 -->
      <el-card class="apply-tips-card" shadow="never">
        <div class="tips-header">
          <i class="el-icon-warning-outline"></i>
          <span>申请须知</span>
        </div>
        <ul class="tips-list">
          <li>请确保填写的工号和姓名与实际信息一致</li>
          <li>园区权限申请提交后将自动进入BPM审批流程</li>
          <li>审批结果将以系统通知方式告知您</li>
          <li>如有疑问，请联系系统管理员</li>
        </ul>
      </el-card>
    </div>

    <!-- 申请历史对话框 -->
    <el-dialog
      title="申请历史"
      :visible.sync="historyDialogVisible"
      width="90%"
      top="5vh"
      :close-on-click-modal="false"
      class="history-dialog"
    >
      <div class="history-filters">
        <el-form :inline="true" :model="historyFilters" size="small">
          <el-form-item label="申请状态">
            <el-select v-model="historyFilters.status" placeholder="全部" clearable>
              <el-option label="全部" value=""></el-option>
              <el-option label="待审批" value="pending"></el-option>
              <el-option label="已通过" value="approved"></el-option>
              <el-option label="已驳回" value="rejected"></el-option>
              <el-option label="已撤回" value="withdrawn"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="申请日期">
            <el-date-picker
              v-model="historyFilters.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" @click="loadHistory">查询</el-button>
            <el-button icon="el-icon-refresh" @click="resetHistoryFilters">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        :data="historyList"
        v-loading="historyLoading"
        stripe
        border
        class="history-table"
      >
        <el-table-column prop="id" label="申请编号" width="120" fixed />
        <el-table-column prop="empName" label="申请人" width="100" />
        <el-table-column prop="parkName" label="申请园区" min-width="150" />
        <el-table-column prop="applyType" label="申请类型" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.applyType === 'new'" size="small" type="success">新增</el-tag>
            <el-tag v-else-if="scope.row.applyType === 'renew'" size="small" type="warning">续期</el-tag>
            <el-tag v-else-if="scope.row.applyType === 'modify'" size="small" type="info">变更</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 'pending'" size="small" type="warning">待审批</el-tag>
            <el-tag v-else-if="scope.row.status === 'approved'" size="small" type="success">已通过</el-tag>
            <el-tag v-else-if="scope.row.status === 'rejected'" size="small" type="danger">已驳回</el-tag>
            <el-tag v-else-if="scope.row.status === 'withdrawn'" size="small" type="info">已撤回</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="processId" label="流程ID" min-width="180" />
        <el-table-column prop="createTime" label="申请时间" width="160" />
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="viewHistoryDetail(scope.row)"
              icon="el-icon-view"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="historyTotal > 0"
        class="history-pagination"
        @size-change="handleHistorySizeChange"
        @current-change="handleHistoryPageChange"
        :current-page="historyFilters.pageNo"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="historyFilters.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="historyTotal"
      />

      <span slot="footer" class="dialog-footer">
        <el-button @click="historyDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      title="申请详情"
      :visible.sync="detailDialogVisible"
      width="60%"
      top="10vh"
      class="detail-dialog"
    >
      <div v-if="currentDetail" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="申请编号">{{ currentDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ currentDetail.empName }}</el-descriptions-item>
          <el-descriptions-item label="申请园区">{{ currentDetail.parkName }}</el-descriptions-item>
          <el-descriptions-item label="申请类型">
            <el-tag v-if="currentDetail.applyType === 'new'" size="small" type="success">新增</el-tag>
            <el-tag v-else-if="currentDetail.applyType === 'renew'" size="small" type="warning">续期</el-tag>
            <el-tag v-else-if="currentDetail.applyType === 'modify'" size="small" type="info">变更</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag v-if="currentDetail.status === 'pending'" type="warning">待审批</el-tag>
            <el-tag v-else-if="currentDetail.status === 'approved'" type="success">已通过</el-tag>
            <el-tag v-else-if="currentDetail.status === 'rejected'" type="danger">已驳回</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="流程实例ID">{{ currentDetail.processId || '无' }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ currentDetail.createTime }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentDetail.mobile || '无' }}</el-descriptions-item>
          <el-descriptions-item label="车牌号码" :span="2">{{ currentDetail.credentialNo || '无' }}</el-descriptions-item>
          <el-descriptions-item label="申请理由" :span="2">{{ currentDetail.remark || '无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import permissionApplyService from '@/services/permission-apply-service'
import store from '@/store'

export default {
  name: 'PermissionApply',
  data() {
    // 工号验证器
    const validateEmpId = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入申请人工号'))
      } else if (!/^\d{5,10}$/.test(value)) {
        callback(new Error('工号格式不正确，应为5-10位数字'))
      } else {
        callback()
      }
    }

    // 姓名验证器
    const validateEmpName = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入申请人姓名'))
      } else if (value.length < 2) {
        callback(new Error('姓名至少2个字符'))
      } else if (!/^[\u4e00-\u9fa5a-zA-Z]+$/.test(value)) {
        callback(new Error('姓名只能包含中文或英文字母'))
      } else {
        callback()
      }
    }

    // 手机号验证器（可选）
    const validateMobile = (rule, value, callback) => {
      if (value && !/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('请输入正确的手机号码'))
      } else {
        callback()
      }
    }

    return {
      // 申请表单数据
      applyForm: {
        empId: '',
        empName: '',
        parkId: '',
        applyType: 'new',
        credentialNo: '',
        mobile: '',
        remark: ''
      },

      // 表单验证规则
      formRules: {
        empId: [
          { required: true, validator: validateEmpId, trigger: ['blur', 'change'] }
        ],
        empName: [
          { required: true, validator: validateEmpName, trigger: ['blur', 'change'] }
        ],
        parkId: [
          { required: true, message: '请选择申请园区', trigger: ['change', 'blur'] }
        ],
        applyType: [
          { required: true, message: '请选择申请类型', trigger: 'change' }
        ],
        mobile: [
          { validator: validateMobile, trigger: ['blur', 'change'] }
        ]
      },

      // 园区列表
      parkList: [],
      parkLoading: false,

      // 提交状态
      submitLoading: false,

      // 提交结果
      submitResult: {
        success: false,
        processId: '',
        formInstanceId: ''
      },

      // BPM信息
      bpmInfoTitle: 'BPM审批流程说明',
      bpmInfoDescription: '提交申请后，系统将自动创建BPM流程实例并进入审批流程，审批结果将实时更新',
      bpmInfoType: 'info',

      // 申请历史
      historyDialogVisible: false,
      historyLoading: false,
      historyList: [],
      historyTotal: 0,
      historyFilters: {
        status: '',
        dateRange: [],
        pageNo: 1,
        pageSize: 10
      },

      // 详情对话框
      detailDialogVisible: false,
      currentDetail: null,

      // BPM相关状态
      bpmUrl: '',
      bpmFrameLoading: false,
      bpmInitialized: false
    }
  },
  computed: {
    // 当前登录用户
    currentUser() {
      return store.state.user
    },

    // 选中园区信息
    selectedParkInfo() {
      if (!this.applyForm.parkId) return null
      const park = this.parkList.find(p => p.parkId === this.applyForm.parkId)
      return park || null
    },

    // BPM审批页面URL
    computedBpmUrl() {
      if (!this.submitResult.processId) return ''
      return permissionApplyService.getBpmPageUrl(this.submitResult.processId, 'view')
    }
  },
  mounted() {
    this.initPage()
  },
  methods: {
    /**
     * 初始化页面
     */
    async initPage() {
      this.loadCurrentUserInfo()
      await this.loadParkList()
      await this.initBpmProcess()
    },

    /**
     * 初始化BPM流程
     * 进入页面时调用后端创建流程接口，获取流程实例ID，加载审批页面iframe
     */
    async initBpmProcess() {
      try {
        const creatorLoginName = this.currentUser?.username || this.applyForm.empId || 'unknown'

        const result = await permissionApplyService.createBpmProcess({
          creatorLoginName: creatorLoginName,
          docSubject: `${this.applyForm.empName || '申请人'}的园区权限申请`
        })

        if (result.success && result.data) {
          const processId = result.data.processId || result.data
          this.submitResult = {
            success: true,
            processId: processId,
            formInstanceId: ''
          }

          this.bpmUrl = permissionApplyService.getBpmPageUrl(processId, 'edit')

          console.log('[BPM] 流程初始化成功 - processId:', processId)
        }
      } catch (error) {
        console.error('[BPM] 流程初始化失败:', error)
        this.$message.error('BPM流程初始化失败，请刷新页面重试')
      }
    },

    /**
     * BPM iframe加载完成回调
     */
    onBpmFrameLoad() {
      console.log('[BPM] iframe加载完成')
      this.bpmFrameLoading = false
    },

    /**
     * 刷新BPM iframe
     */
    refreshBpmFrame() {
      if (this.$refs.bpmFrame) {
        this.bpmFrameLoading = true
        this.$refs.bpmFrame.src = this.bpmUrl
      }
    },

    /**
     * 加载当前用户信息
     */
    loadCurrentUserInfo() {
      // 从store获取用户信息
      const user = this.currentUser
      if (user && user.username) {
        // 尝试从后端获取完整的用户信息
        const token = localStorage.getItem('token')
        if (token) {
          // 解析token获取用户信息（如果有JWT）
          try {
            const payload = JSON.parse(atob(token.split('.')[1]))
            this.applyForm.empId = payload.empId || payload.emp_id || user.id || ''
            this.applyForm.empName = payload.empName || payload.name || user.username || ''
          } catch (e) {
            // 如果解析失败，使用基础信息
            this.applyForm.empId = user.id || ''
            this.applyForm.empName = user.username || ''
          }
        }
      }
    },

    /**
     * 加载园区列表
     */
    async loadParkList() {
      this.parkLoading = true
      try {
        const parks = await permissionApplyService.getParks()
        this.parkList = parks
        if (parks.length === 0) {
          this.$message.warning('未获取到园区列表，请稍后重试')
        }
      } catch (error) {
        console.error('加载园区列表失败:', error)
        this.$message.error('加载园区列表失败')
        this.parkList = []
      } finally {
        this.parkLoading = false
      }
    },

    /**
     * 工号输入处理
     */
    handleEmpIdInput(value) {
      // 只允许数字
      this.applyForm.empId = value.replace(/\D/g, '')
    },

    /**
     * 工号失焦验证
     */
    async handleEmpIdBlur(value) {
      if (!this.applyForm.empId) return
      
      try {
        // 验证员工信息
        const result = await permissionApplyService.validateEmployee(this.applyForm.empId)
        if (result.success && result.data) {
          // 自动填充姓名
          this.applyForm.empName = result.data.empName || this.applyForm.empName
          this.$message.success('员工信息验证成功')
        }
      } catch (error) {
        console.warn('员工验证失败:', error)
      }
    },

    /**
     * 姓名失焦验证
     */
    handleEmpNameBlur(value) {
      if (this.applyForm.empName && this.applyForm.empName.length >= 2) {
        // 验证姓名格式
        if (!/^[\u4e00-\u9fa5a-zA-Z]+$/.test(this.applyForm.empName)) {
          this.$message.warning('姓名只能包含中文或英文字母')
        }
      }
    },

    /**
     * 园区选择变化
     */
    handleParkChange(parkId) {
      if (parkId) {
        const park = this.parkList.find(p => p.parkId === parkId)
        if (park) {
          this.bpmInfoDescription = `您申请的是【${park.parkName}】的通行权限，提交后将自动进入BPM审批流程`
        }
      }
    },

    /**
     * 申请类型变化
     */
    handleApplyTypeChange(type) {
      const typeMap = {
        new: '新增权限',
        renew: '权限续期',
        modify: '权限变更'
      }
      if (this.selectedParkInfo) {
        this.bpmInfoDescription = `您申请的是【${this.selectedParkInfo.parkName}】的${typeMap[type]}，提交后将自动进入BPM审批流程`
      }
    },

    /**
     * 提交申请
     */
    async handleSubmit() {
      try {
        // 表单验证
        const valid = await this.$refs.applyFormRef.validate().catch(err => {
          console.warn('表单验证失败:', err)
          return false
        })

        if (!valid) {
          this.$message.error('请完善表单信息')
          return
        }

        // 二次确认
        const park = this.parkList.find(p => p.parkId === this.applyForm.parkId)
        const confirmMsg = `确认提交【${park?.parkName || '未知园区'}】的权限申请？\n\n申请信息：\n- 申请人：${this.applyForm.empName}\n- 工号：${this.applyForm.empId}\n- 申请类型：${this.getApplyTypeName(this.applyForm.applyType)}`

        const confirm = await this.$confirm(confirmMsg, '提交确认', {
          confirmButtonText: '确认提交',
          cancelButtonText: '取消',
          type: 'info',
          dangerouslyUseHTMLString: false
        }).catch(() => false)

        if (!confirm) {
          this.$message.info('已取消提交')
          return
        }

        // 执行提交
        this.submitLoading = true

        // 获取BPM iframe窗口
        const bpmFrame = document.getElementById('bpm')

        // 获取当前用户登录名
        const creatorLoginName = this.currentUser?.username || this.applyForm.empId || 'unknown'

        // 构建申请数据
        const applyData = {
          empId: this.applyForm.empId,
          empName: this.applyForm.empName,
          parkId: this.applyForm.parkId,
          parkName: park?.parkName || '',
          applyType: this.applyForm.applyType,
          credentialNo: this.applyForm.credentialNo,
          mobile: this.applyForm.mobile,
          remark: this.applyForm.remark,
          creatorLoginName: creatorLoginName
        }

        // 步骤1：先提交申请数据到后端
        const submitResult = await permissionApplyService.submitApplication(applyData)

        if (!submitResult.success) {
          throw new Error(submitResult.message || '申请提交失败')
        }

        // 获取表单实例ID
        const formInstanceId = submitResult.data?.applyId || submitResult.data?.formInstanceId

        // 步骤2：从BPM iframe获取审批参数
        const processParam = await this.getBpmApprovalData(bpmFrame)

        if (!processParam) {
          throw new Error('获取BPM审批参数失败，请重试')
        }

        // 步骤3：调用后端审批流程接口
        const approveResult = await permissionApplyService.approveBpmProcess({
          formInstanceId: formInstanceId,
          processId: this.submitResult.processId,
          handlerLoginName: creatorLoginName,
          formData: applyData,
          processParam: processParam
        })

        if (!approveResult.success) {
          throw new Error(approveResult.message || '审批提交失败')
        }

        this.bpmInfoTitle = '申请提交成功'
        this.bpmInfoDescription = '您的权限申请已提交，系统已自动进入BPM审批流程'
        this.bpmInfoType = 'success'

        this.$message.success('权限申请提交成功！')

        // 延迟跳转到历史页面
        setTimeout(() => {
          this.$confirm('是否查看申请历史？', '操作提示', {
            confirmButtonText: '查看历史',
            cancelButtonText: '继续申请',
            type: 'success'
          }).then(() => {
            this.handleViewHistory()
          }).catch(() => {})
        }, 1500)
      } catch (error) {
        console.error('提交申请失败:', error)

        this.bpmInfoTitle = '申请提交失败'
        this.bpmInfoDescription = error.message || '提交失败，请稍后重试或联系管理员'
        this.bpmInfoType = 'error'

        this.$message.error(error.message || '提交申请失败')
      } finally {
        this.submitLoading = false
      }
    },

    /**
     * 从BPM iframe获取审批参数
     * @param {HTMLElement} bpmFrame - BPM iframe元素
     * @returns {Promise<string>} 审批参数
     */
    getBpmApprovalData(bpmFrame) {
      return new Promise((resolve, reject) => {
        if (!bpmFrame || !bpmFrame.contentWindow) {
          reject(new Error('BPM审批页面未加载'))
          return
        }

        // 调用domain.js的lbpm_getApprovalData方法
        if (typeof domain !== 'undefined' && domain.call) {
          domain.call(bpmFrame.contentWindow, 'lbpm_getApprovalData', [], (data) => {
            if (data && typeof data === 'string' && data !== '') {
              try {
                // 解析返回的数据
                const parsedData = JSON.parse(data)
                resolve(parsedData.sysWfBusinessForm?.fdParameterJson || data)
              } catch (e) {
                resolve(data)
              }
            } else {
              reject(new Error('获取审批参数失败'))
            }
          })
        } else {
          // 如果domain.js未加载，使用模拟数据（开发环境）
          console.warn('[BPM] domain.js未加载，使用模拟审批参数')
          const mockProcessParam = JSON.stringify({
            taskId: '',
            activityType: 'draftWorkitem',
            operationType: 'drafter_submit',
            param: {
              operationName: '提交文档',
              notifyType: 'todo',
              notifyOnFinish: true,
              auditNote: ''
            }
          })
          resolve(mockProcessParam)
        }
      })
    },

    /**
     * 重置表单
     */
    handleReset() {
      this.$refs.applyFormRef.resetFields()
      this.applyForm = {
        empId: this.applyForm.empId, // 保留工号
        empName: '',
        parkId: '',
        applyType: 'new',
        credentialNo: '',
        mobile: '',
        remark: ''
      }
      this.submitResult = { success: false, processId: '', formInstanceId: '' }
      this.bpmUrl = ''
      this.bpmInitialized = false
      this.bpmInfoTitle = 'BPM审批流程说明'
      this.bpmInfoDescription = '提交申请后，系统将自动创建BPM流程实例并进入审批流程，审批结果将实时更新'
      this.bpmInfoType = 'info'
      this.$message.info('表单已重置')
    },

    /**
     * 查看申请历史
     */
    async handleViewHistory() {
      this.historyDialogVisible = true
      this.loadHistory()
    },

    /**
     * 加载申请历史
     */
    async loadHistory() {
      this.historyLoading = true
      try {
        const params = {
          pageNo: this.historyFilters.pageNo,
          pageSize: this.historyFilters.pageSize,
          status: this.historyFilters.status,
          startDate: this.historyFilters.dateRange?.[0] || '',
          endDate: this.historyFilters.dateRange?.[1] || '',
          empId: this.applyForm.empId
        }

        const result = await permissionApplyService.getApplyHistory(params)
        
        if (result.success) {
          this.historyList = result.data?.list || result.data?.datas || []
          this.historyTotal = result.data?.totalSize || result.data?.total || 0
        } else {
          this.historyList = []
          this.historyTotal = 0
        }
      } catch (error) {
        console.error('加载申请历史失败:', error)
        this.$message.error('加载申请历史失败')
        this.historyList = []
      } finally {
        this.historyLoading = false
      }
    },

    /**
     * 重置历史查询条件
     */
    resetHistoryFilters() {
      this.historyFilters = {
        status: '',
        dateRange: [],
        pageNo: 1,
        pageSize: 10
      }
      this.loadHistory()
    },

    /**
     * 历史分页大小变化
     */
    handleHistorySizeChange(size) {
      this.historyFilters.pageSize = size
      this.historyFilters.pageNo = 1
      this.loadHistory()
    },

    /**
     * 历史页码变化
     */
    handleHistoryPageChange(page) {
      this.historyFilters.pageNo = page
      this.loadHistory()
    },

    /**
     * 查看历史详情
     */
    viewHistoryDetail(row) {
      this.currentDetail = row
      this.detailDialogVisible = true
    },

    /**
     * 获取申请类型名称
     */
    getApplyTypeName(type) {
      const map = {
        new: '新增权限',
        renew: '权限续期',
        modify: '权限变更'
      }
      return map[type] || type
    }
  }
}
</script>

<style scoped>
.permission-apply-view {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 120px);
}

.apply-container {
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
  text-align: center;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.bpm-iframe-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.bpm-iframe-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bpm-iframe {
  width: 100%;
  height: 600px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.apply-form-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.apply-form {
  padding: 20px 0;
}

.park-select {
  width: 100%;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  line-height: 1.4;
}

.park-info {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.park-address {
  font-size: 12px;
  color: #606266;
}

.bpm-info-section {
  margin: 20px 0;
  padding: 0 10px;
}

.process-result {
  margin-top: 16px;
}

.result-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #f8f9fa;
}

.result-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.result-content {
  padding: 0 8px;
}

.result-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.result-item:last-child {
  margin-bottom: 0;
}

.result-label {
  font-weight: 500;
  color: #606266;
  min-width: 100px;
}

.result-value {
  color: #303133;
  font-family: monospace;
  font-size: 13px;
}

.form-actions {
  margin-top: 30px;
  text-align: center;
}

.form-actions .el-button {
  min-width: 120px;
  margin: 0 8px;
}

.apply-tips-card {
  border-radius: 8px;
  background: #fff;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.tips-header i {
  color: #e6a23c;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  color: #606266;
  font-size: 14px;
  line-height: 2;
}

.tips-list li {
  margin-bottom: 4px;
}

/* 历史对话框样式 */
.history-filters {
  margin-bottom: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.history-table {
  margin-top: 16px;
}

.history-pagination {
  margin-top: 20px;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .permission-apply-view {
    padding: 12px;
  }

  .apply-container {
    padding: 0 4px;
  }

  .page-title {
    font-size: 20px;
  }

  .apply-form-card :deep(.el-form-item__label) {
    width: 100px !important;
  }

  .apply-form-card :deep(.el-form-item__content) {
    margin-left: 100px !important;
  }

  .form-actions .el-button {
    min-width: 100px;
    margin: 0 4px;
  }

  .history-dialog :deep(.el-dialog) {
    width: 95% !important;
  }

  .detail-dialog :deep(.el-dialog) {
    width: 90% !important;
  }
}

@media (max-width: 480px) {
  .page-header {
    margin-bottom: 16px;
  }

  .page-title {
    font-size: 18px;
  }

  .page-subtitle {
    font-size: 12px;
  }

  .apply-form-card :deep(.el-form-item__label) {
    width: 80px !important;
    font-size: 13px;
  }

  .apply-form-card :deep(.el-form-item__content) {
    margin-left: 80px !important;
  }

  .form-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-actions .el-button {
    width: 100%;
    margin: 0;
  }
}
</style>
