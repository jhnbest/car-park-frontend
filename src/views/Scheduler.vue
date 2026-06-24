<template>
  <div class="scheduler-container">
    <div class="page-header">
      <h2>定时任务管理</h2>
      <p class="subtitle">管理服务治理中心数据同步定时任务</p>
    </div>

    <!-- 任务统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon organization">
            <i class="el-icon-office-building"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.organizationCount }}</div>
            <div class="stat-label">机构数量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon person">
            <i class="el-icon-user"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.personCount }}</div>
            <div class="stat-label">人员数量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon task">
            <i class="el-icon-time"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ tasks.length }}</div>
            <div class="stat-label">定时任务</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon status" :class="stats.running ? 'active' : 'inactive'">
            <i :class="stats.running ? 'el-icon-video-play' : 'el-icon-video-pause'"></i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.running ? '运行中' : '已停止' }}</div>
            <div class="stat-label">任务状态</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 任务列表 -->
    <el-card class="task-card">
      <div slot="header" class="card-header">
        <span>定时任务列表</span>
        <div class="header-actions">
          <el-button type="primary" size="small" icon="el-icon-refresh" @click="refreshTasks">
            刷新
          </el-button>
        </div>
      </div>

      <el-table :data="tasks" style="width: 100%" v-loading="loading">
        <el-table-column prop="name" label="任务名称" width="200">
          <template slot-scope="scope">
            <div class="task-name">
              <i :class="getTaskIcon(scope.row.type)"></i>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="任务类型" width="120">
          <template slot-scope="scope">
            <el-tag :type="getTaskTypeTag(scope.row.type)" size="small">
              {{ scope.row.type === 'organization' ? '机构同步' : '人员同步' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="schedule" label="执行时间" width="150">
          <template slot-scope="scope">
            <span class="schedule-text">{{ scope.row.schedule }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="lastRunTime" label="上次执行" width="180">
          <template slot-scope="scope">
            <span v-if="scope.row.lastRunTime">{{ formatTime(scope.row.lastRunTime) }}</span>
            <span v-else class="no-data">未执行</span>
          </template>
        </el-table-column>
        <el-table-column prop="lastResult" label="上次结果" width="120">
          <template slot-scope="scope">
            <el-tag :type="scope.row.lastResult === 'success' ? 'success' : scope.row.lastResult === 'running' ? 'warning' : 'danger'" size="small">
              {{ getResultText(scope.row.lastResult) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-switch
              v-model="scope.row.status"
              active-color="#13ce66"
              inactive-color="#ff4949"
              @change="toggleTask(scope.row)"
              :disabled="scope.row.syncing"
            >
            </el-switch>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              icon="el-icon-refresh"
              :loading="scope.row.syncing"
              @click="runTaskNow(scope.row)"
            >
              立即执行
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 同步日志 -->
    <el-card class="log-card">
      <div slot="header" class="card-header">
        <span>同步日志</span>
        <div>
          <el-button type="text" @click="loadLogs" icon="el-icon-refresh">刷新</el-button>
          <el-button type="text" @click="clearLogs">清空</el-button>
        </div>
      </div>

      <el-table :data="logs" style="width: 100%" v-loading="logLoading" max-height="400">
        <el-table-column prop="created_at" label="执行时间" width="180">
          <template slot-scope="scope">
            {{ formatTime(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column prop="task_name" label="任务" width="150">
          <template slot-scope="scope">
            <el-tag :type="getTaskTagType(scope.row.task_name)" size="small">
              {{ getTaskDisplayName(scope.row.task_name) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sync_type" label="类型" width="80">
          <template slot-scope="scope">
            <span v-if="scope.row.sync_type">{{ scope.row.sync_type === 'full' ? '全量' : '增量' }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'" size="small">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="数据统计" min-width="200">
          <template slot-scope="scope">
            <span v-if="scope.row.status === 'success'">
              获取: {{ scope.row.total_fetched || 0 }} |
              新增: {{ scope.row.inserted || 0 }} |
              更新: {{ scope.row.updated || 0 }} |
              错误: {{ scope.row.errors || 0 }}
            </span>
            <span v-else class="error-message">{{ scope.row.message }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="time_range" label="时间范围" width="200">
        </el-table-column>
        <el-table-column prop="duration" label="耗时(ms)" width="100">
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import http from '@/utils/http'

export default {
  name: 'Scheduler',
  data() {
    return {
      loading: false,
      logLoading: false,
      stats: {
        organizationCount: 0,
        personCount: 0,
        running: false
      },
      tasks: [
        {
          name: '机构数据同步',
          type: 'organization',
          schedule: '每日 01:00',
          status: true,
          lastRunTime: null,
          lastResult: null,
          syncing: false,
          api: {
            sync: '/sync/gateway/organization/sync',
            status: '/sync/gateway/status'
          }
        },
        {
          name: '人员数据同步',
          type: 'person',
          schedule: '每日 01:00',
          status: true,
          lastRunTime: null,
          lastResult: null,
          syncing: false,
          api: {
            sync: '/sync/gateway/person/sync',
            status: '/sync/gateway/status'
          }
        },
        {
          name: '授权车辆缓存同步',
          type: 'parkCache',
          schedule: '每12小时 (0点, 12点)',
          status: true,
          lastRunTime: null,
          lastResult: null,
          syncing: false,
          api: {
            sync: '/jielink/parks/sync',
            status: '/jielink/parks/cache'
          }
        }
      ],
      logs: [],
      refreshTimer: null
    }
  },
  mounted() {
    this.loadTaskStatus()
    this.loadLogs()
    this.startAutoRefresh()
  },
  beforeDestroy() {
    this.stopAutoRefresh()
  },
  methods: {
    async loadTaskStatus() {
      this.loading = true
      try {
        const response = await http.get('/sync/status')
        if (response.success) {
          const data = response.data
          this.stats.running = data.organization?.status === 'ready' || data.person?.status === 'ready'
          this.stats.organizationCount = data.organization?.totalOrganizations || 0
          this.stats.personCount = data.person?.totalCount || 0

          if (data.organization?.lastSyncTime) {
            this.tasks[0].lastRunTime = data.organization.lastSyncTime
          }
          if (data.person?.lastSyncTime) {
            this.tasks[1].lastRunTime = data.person.lastSyncTime
          }
        }
      } catch (error) {
        console.error('加载任务状态失败:', error)
      } finally {
        this.loading = false
      }
    },
    async loadLogs() {
      this.logLoading = true
      try {
        const response = await http.get('/sync/logs', { page: 1, pageSize: 20 })
        if (response.success) {
          const logs = response.data || []
          logs.forEach(log => {
            if (log.task_name === 'parkCacheSync') {
              log.task_name = '授权车辆缓存同步'
            } else if (log.task_name === 'organizationSync') {
              log.task_name = '机构数据同步'
            } else if (log.task_name === 'personSync') {
              log.task_name = '人员数据同步'
            }
          })
          this.logs = logs
        }
      } catch (error) {
        console.error('加载同步日志失败:', error)
      } finally {
        this.logLoading = false
      }
    },
    async refreshTasks() {
      await this.loadTaskStatus()
      await this.loadLogs()
    },
    async toggleTask(task) {
      if (task.type === 'parkCache') {
        this.$message.info('该任务为系统定时任务，无法手动切换状态')
        return
      }
      try {
        const action = task.status ? 'start' : 'stop'
        await http.post(`/sync/gateway/task/${action}`, {
          taskName: task.type === 'organization' ? 'organizationSync' : 'personSync'
        })
      } catch (error) {
        task.status = !task.status
        this.$message.error(`${task.name}状态切换失败: ${error.message}`)
      }
    },
    async runTaskNow(task) {
      if (task.syncing) return

      task.syncing = true
      task.lastResult = 'running'

      try {
        const response = await http.post(task.api.sync)
        if (response.success) {
          task.lastRunTime = new Date()
          task.lastResult = 'success'
          this.$message.success(`${task.name}执行成功`)
          await this.loadTaskStatus()
          await this.loadLogs()
        } else {
          task.lastResult = 'error'
          this.$message.error(`${task.name}执行失败: ${response.message}`)
        }
      } catch (error) {
        task.lastResult = 'error'
        this.$message.error(`${task.name}执行失败: ${error.message}`)
      } finally {
        task.syncing = false
      }
    },
    getTaskIcon(type) {
      return type === 'organization' ? 'el-icon-office-building' : 'el-icon-user'
    },
    getTaskTypeTag(type) {
      return type === 'organization' ? 'primary' : 'success'
    },
    getResultText(result) {
      const map = {
        success: '成功',
        error: '失败',
        running: '执行中',
        null: '未执行'
      }
      return map[result] || '未知'
    },
    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    },
    getTaskTagType(taskName) {
      if (taskName === '机构数据同步' || taskName === 'organizationSync') return 'primary'
      if (taskName === '人员数据同步' || taskName === 'personSync') return 'success'
      if (taskName === '授权车辆缓存同步' || taskName === 'parkCacheSync') return 'warning'
      return 'info'
    },
    getTaskDisplayName(taskName) {
      if (taskName === '机构数据同步' || taskName === 'organizationSync') return '机构同步'
      if (taskName === '人员数据同步' || taskName === 'personSync') return '人员同步'
      if (taskName === '授权车辆缓存同步' || taskName === 'parkCacheSync') return '缓存同步'
      return taskName || '未知任务'
    },
    clearLogs() {
      this.logs = []
      this.$message.info('日志已清空（页面日志）')
    },
    startAutoRefresh() {
      this.refreshTimer = setInterval(() => {
        this.loadTaskStatus()
        this.loadLogs()
      }, 300000)
    },
    stopAutoRefresh() {
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer)
        this.refreshTimer = null
      }
    }
  }
}
</script>

<style scoped>
.scheduler-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.subtitle {
  margin: 5px 0 0;
  color: #909399;
  font-size: 14px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 15px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 15px;
}

.stat-icon.organization {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-icon.person {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.stat-icon.task {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.stat-icon.status {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.stat-icon.status.inactive {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.task-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 16px;
  font-weight: bold;
}

.task-name {
  display: flex;
  align-items: center;
}

.task-name i {
  margin-right: 8px;
  font-size: 18px;
  color: #409eff;
}

.schedule-text {
  color: #606266;
  font-size: 13px;
}

.no-data {
  color: #c0c4cc;
  font-style: italic;
}

.log-card .log-container {
  max-height: 300px;
  overflow-y: auto;
  font-family: monospace;
  font-size: 13px;
}

.log-item {
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  color: #909399;
  margin-right: 15px;
  white-space: nowrap;
}

.log-message {
  flex: 1;
  word-break: break-all;
}

.log-item.info .log-message {
  color: #409eff;
}

.log-item.success .log-message {
  color: #67c23a;
}

.log-item.error .log-message {
  color: #f56c6c;
}

.no-logs {
  text-align: center;
  color: #909399;
  padding: 40px;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
}
</style>
