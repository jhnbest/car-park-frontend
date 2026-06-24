import jieLinkSystemManager from '@/utils/park-api'

/**
 * 捷顺科技道闸系统基础配置
 *
 * 注意：完整的园区配置（包括API地址、凭证、套餐等）以后端 park-api-config.json 为准
 * 前端此文件仅保留必要的园区标识信息，用于初始化和显示
 *
 * 套餐配置请修改：car-park-backend/config/park-api-config.json
 */
export const jieLinkSystemConfigs = {
  'park-1': {
    area: '厦门区域',
    parkName: '花屿路生产基地',
    apiVersion: '3.x'
  },

  'park-2': {
    area: '厦门区域',
    parkName: '高崎生产基地',
    apiVersion: '2.x'
  }
}

/**
 * 初始化捷顺科技道闸系统
 * @param {Object} configs - 系统配置
 */
export const initJieLinkSystems = (configs = jieLinkSystemConfigs) => {
  Object.entries(configs).forEach(([parkId, config]) => {
    jieLinkSystemManager.addSystem(parkId, config)
  })
}

export default jieLinkSystemConfigs
