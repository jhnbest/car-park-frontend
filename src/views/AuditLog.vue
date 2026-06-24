<template>
  <div class="audit-log-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filters" class="filter-form">
        <el-form-item label="操作时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select v-model="filters.operationType" placeholder="请选择" clearable>
            <el-option label="登录" value="LOGIN" />
            <el-option label="登出" value="LOGOUT" />
            <el-option label="权限创建" value="PERMISSION_CREATE" />
            <el-option label="权限更新" value="PERMISSION_UPDATE" />
            <el-option label="权限删除" value="PERMISSION_DELETE" />
            <el-option label="数据同步" value="DATA_SYNC" />
            <el-option label="系统配置" value="SYSTEM_CONFIG" />
          </el-select>
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="filters.userName" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="IP地址">
          <el-input v-model="filters.ipAddress" placeholder="请输入IP" clearable />
        </el-form-item>
        <el-form-item label="操作结果">
          <el-select v-model="filters.operationResult" placeholder="请选择" clearable>
            <el-option label="成功" value="SUCCESS" />
            <el-option label="失败" value="FAIL" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="logList"
        stripe
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="operation_type" label="操作类型" width="130">
          <template #default="{ row }">
            <el-tag :type="getOperationTypeTag(row.operation_type)">
              {{ getOperationTypeText(row.operation_type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="user_name" label="用户名" width="120" />
        <el-table-column prop="ip_address" label="IP地址" width="140" />
        <el-table-column prop="device_info" label="设备信息" width="180" show-overflow-tooltip />
        <el-table-column prop="operation_time" label="操作时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.operation_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="operation_result" label="结果" width="80">
          <template #default="{ row }">
            <el-tag :type="row.operation_result === 'SUCCESS' ? 'success' : 'danger'" size="small">
              {{ row.operation_result === 'SUCCESS' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="耗时(ms)" width="100" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="text" size="small" @click.stop="handleViewDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="日志详情" width="700px">
      <el-descriptions v-if="currentLog" :column="2" border>
        <el-descriptions-item label="ID">{{ currentLog.id }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">
          <el-tag :type="getOperationTypeTag(currentLog.operation_type)">
            {{ getOperationTypeText(currentLog.operation_type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="用户名">{{ currentLog.user_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ currentLog.user_id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ currentLog.ip_address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备信息" :span="2">{{ currentLog.device_info || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="2">
          {{ formatDateTime(currentLog.operation_time) }}
        </el-descriptions-item>
        <el-descriptions-item label="操作结果">
          <el-tag :type="currentLog.operation_result === 'SUCCESS' ? 'success' : 'danger'">
            {{ currentLog.operation_result === 'SUCCESS' ? '成功' : '失败' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="耗时">{{ currentLog.duration }} ms</el-descriptions-item>
        <el-descriptions-item label="业务ID" :span="2">{{ currentLog.business_id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作详情" :span="2">
          <pre v-if="currentLog.operation_details">{{ JSON.stringify(currentLog.operation_details, null, 2) }}</pre>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="变更前状态" :span="2">
          <pre v-if="currentLog.before_state">{{ JSON.stringify(currentLog.before_state, null, 2) }}</pre>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="变更后状态" :span="2">
          <pre v-if="currentLog.after_state">{{ JSON.stringify(currentLog.after_state, null, 2) }}</pre>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentLog.error_message" label="错误信息" :span="2">
          <span class="error-message">{{ currentLog.error_message }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Message } from 'element-ui'
import auditLogService from '@/services/auditLogService'

const loading = ref(false)
const logList = ref([])
const detailDialogVisible = ref(false)
const currentLog = ref(null)
const dateRange = ref([])

const filters = reactive({
  operationType: '',
  userName: '',
  ipAddress: '',
  operationResult: '',
  startTime: '',
  endTime: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const operationTypeMap = {
  'LOGIN': { text: '登录', type: 'primary' },
  'LOGOUT': { text: '登出', type: 'info' },
  'PERMISSION_CREATE': { text: '权限创建', type: 'success' },
  'PERMISSION_UPDATE': { text: '权限更新', type: 'warning' },
  'PERMISSION_DELETE': { text: '权限删除', type: 'danger' },
  'DATA_SYNC': { text: '数据同步', type: 'info' },
  'SYSTEM_CONFIG': { text: '系统配置', type: 'info' }
}

function getOperationTypeText(type) {
  return operationTypeMap[type]?.text || type || '-'
}

function getOperationTypeTag(type) {
  return operationTypeMap[type]?.type || 'info'
}

function formatDateTime(dateStr) {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

function handleDateChange(val) {
  if (val && val.length === 2) {
    filters.startTime = val[0]
    filters.endTime = val[1]
  } else {
    filters.startTime = ''
    filters.endTime = ''
  }
}

async function fetchLogs() {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...filters
    }
    const result = await auditLogService.getLogs(params)
    if (result.success) {
      logList.value = result.data || []
      pagination.total = result.total || 0
    }
  } catch (error) {
    Message.error('获取日志列表失败')
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  pagination.page = 1
  fetchLogs()
}

function handleReset() {
  Object.keys(filters).forEach(key => {
    filters[key] = ''
  })
  dateRange.value = []
  pagination.page = 1
  fetchLogs()
}

function handlePageChange(page) {
  pagination.page = page
  fetchLogs()
}

function handleSizeChange(size) {
  pagination.pageSize = size
  pagination.page = 1
  fetchLogs()
}

function handleRowClick(row) {
  handleViewDetail(row)
}

async function handleViewDetail(row) {
  try {
    const result = await auditLogService.getLogById(row.id)
    if (result.success) {
      currentLog.value = result.data
      detailDialogVisible.value = true
    }
  } catch (error) {
    Message.error('获取日志详情失败')
  }
}

async function handleExport() {
  try {
    const result = await auditLogService.exportLogs(filters)
    if (result.success && result.data) {
      const csvContent = convertToCSV(result.data)
      downloadCSV(csvContent, `audit_logs_${Date.now()}.csv`)
      Message.success('导出成功')
    }
  } catch (error) {
    Message.error('导出失败')
  }
}

function convertToCSV(data) {
  const headers = ['ID', '操作类型', '操作时间', '用户名', 'IP地址', '设备信息', '操作结果', '错误信息', '业务ID']
  const rows = data.map(item => [
    item.id,
    item.operation_type,
    item.operation_time,
    item.user_name || '',
    item.ip_address || '',
    item.device_info || '',
    item.operation_result,
    item.error_message || '',
    item.business_id || ''
  ])

  return [headers, ...rows].map(row => row.join(',')).join('\n')
}

function downloadCSV(content, filename) {
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

onMounted(() => {
  fetchLogs()
})
</script>

<style scoped>
.audit-log-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  margin-bottom: 0;
}

.table-card {
  margin-bottom: 20px;
}

.error-message {
  color: #f56c6c;
}

pre {
  margin: 0;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 12px;
  max-height: 200px;
  overflow-y: auto;
}
</style>
