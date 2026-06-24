import http from '@/utils/http'

const auditLogService = {
  async getLogs(params = {}) {
    return http.get('/audit-logs', params)
  },

  async getLogById(id) {
    return http.get(`/audit-logs/${id}`)
  },

  async exportLogs(params = {}) {
    return http.get('/audit-logs/export', params)
  },

  async cleanupLogs(daysToKeep = 90) {
    return http.delete('/audit-logs/cleanup', null, { data: { daysToKeep } })
  },

  async getStats(params = {}) {
    return http.get('/audit-logs/stats', params)
  }
}

export default auditLogService
