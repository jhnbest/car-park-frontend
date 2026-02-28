import jieLinkSystemManager from '@/utils/park-api'

/**
 * 捷顺科技道闸系统配置
 * 根据实际园区配置进行修改
 * 开发环境使用Vue CLI代理，生产环境使用Nginx反向代理
 */
export const jieLinkSystemConfigs = {
  'park-1': {
    area: '厦门区域',
    parkName: '新生产基地',
    // 统一使用相对路径，通过代理/Nginx解决跨域
    baseURL: process.env.NODE_ENV === 'development' 
      ? '/api-park/park-1'  // 开发环境：通过Vue CLI代理
      : '/api-park/park-1',  // 生产环境：通过Nginx反向代理
    timeout: 15000,
    // 获取应用密钥的固定用户名和密码
    signUserName: process.env.VUE_APP_JSLINK_PARK_A_SIGN_USERNAME || '9999',
    signPassword: process.env.VUE_APP_JSLINK_PARK_A_SIGN_PASSWORD || '723338a803ca11f0b659525400caaf2e',
    // 车场套餐配置
    packages: [
      { name: 'VIP地面', code: 62 },
      { name: 'VIP地面地库', code: 66},
      { name: '产权车', code: 65 },
      // { name: '贵宾卡', code: 200 },
      // { name: '预约车', code: 67 }
    ]
  },

  // 'park-2': {
  //   area: '厦门区域',
  //   parkName: '老基地',
  //   baseURL: process.env.NODE_ENV === 'development' 
  //     ? '/api-park/park-2'  // 开发环境：通过Vue CLI代理
  //     : '/api-park/park-2',  // 生产环境：通过Nginx反向代理
  //   timeout: 15000,
  //   // 获取应用密钥的固定用户名和密码
  //   signUserName: process.env.VUE_APP_JSLINK_PARK_B_SIGN_USERNAME || 'fixed_username_b',
  //   signPassword: process.env.VUE_APP_JSLINK_PARK_B_SIGN_PASSWORD || 'fixed_password_b',
  //   // 车场套餐配置
  //   packages: [
  //     { name: '基础月租套餐', code: 'BASIC_MONTHLY' },
  //     { name: '标准月租套餐', code: 'STANDARD_MONTHLY' },
  //     { name: '商务季租套餐', code: 'BUSINESS_QUARTERLY' },
  //     { name: '临时停车套餐', code: 'TEMPORARY_PARKING' },
  //     { name: '访客专用套餐', code: 'VISITOR_SPECIAL' }
  //   ]
  // },

  // 'park-3': {
  //   area: '厦门区域',
  //   parkName: '洪文空勤基地',
  //   baseURL: process.env.NODE_ENV === 'development' 
  //     ? '/api-park/park-3'  // 开发环境：通过Vue CLI代理
  //     : '/api-park/park-3',  // 生产环境：通过Nginx反向代理
  //   timeout: 15000,
  //   // 获取应用密钥的固定用户名和密码
  //   signUserName: process.env.VUE_APP_JSLINK_PARK_C_SIGN_USERNAME || 'fixed_username_c',
  //   signPassword: process.env.VUE_APP_JSLINK_PARK_C_SIGN_PASSWORD || 'fixed_password_c',
  //   // 车场套餐配置
  //   packages: [
  //     { name: '空勤人员月租套餐', code: 'AIRCREW_MONTHLY' },
  //     { name: '空勤人员季租套餐', code: 'AIRCREW_QUARTERLY' },
  //     { name: '空勤人员年租套餐', code: 'AIRCREW_ANNUAL' },
  //     { name: '临时访客套餐', code: 'TEMPORARY_VISITOR' },
  //     { name: '紧急公务套餐', code: 'EMERGENCY_BUSINESS' }
  //   ]
  // },

  // 'park-4': {
  //   area: '北京区域',
  //   parkName: '北京大兴基地',
  //   baseURL: process.env.NODE_ENV === 'development' 
  //     ? '/api-park/park-4'  // 开发环境：通过Vue CLI代理
  //     : '/api-park/park-4',  // 生产环境：通过Nginx反向代理
  //   timeout: 15000,
  //   // 获取应用密钥的固定用户名和密码
  //   signUserName: process.env.VUE_APP_JSLINK_PARK_C_SIGN_USERNAME || 'fixed_username_d',
  //   signPassword: process.env.VUE_APP_JSLINK_PARK_C_SIGN_PASSWORD || 'fixed_password_d',
  //   // 车场套餐配置
  //   packages: [
  //     { name: '空勤人员月租套餐', code: 'AIRCREW_MONTHLY1' },
  //     { name: '空勤人员季租套餐', code: 'AIRCREW_QUARTERLY2' },
  //     { name: '空勤人员年租套餐', code: 'AIRCREW_ANNUAL3' },
  //     { name: '临时访客套餐', code: 'TEMPORARY_VISITOR4' },
  //     { name: '紧急公务套餐', code: 'EMERGENCY_BUSINESS5' }
  //   ]
  // }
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