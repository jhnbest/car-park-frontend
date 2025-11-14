import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    user: {
      id: '',
      username: '',
      role: '',
    },
    token: '',
    parks: [
      // 园区数据
      {}
    ],
    gates: [
      // 道闸数据
    ],
    employees: [
      // 员工数据
    ],
    // 系统配置
    systemConfig: {
      // 服务期限配置（单位：年）
      serviceDuration: 5 // 默认服务期限为5年
    }
  },
  mutations: {
    // 状态变更方法
    SET_USER(state, user) {
      state.user = user
    },
    SET_TOKEN(state, token) {
      state.token = token
    }
  },
  actions: {
    // 异步操作
    login({ commit }, loginResponse) {
      console.log('loginResponse', loginResponse)
      /**
       * 处理登录响应数据
       * @param {Object} loginResponse - 后端返回的登录响应数据
       * @param {string} loginResponse.token - 认证token
       * @param {Object} loginResponse.user - 用户信息
       */
      const { token, user } = loginResponse

      // 同时更新localStorage和store状态
      localStorage.setItem('token', token)
      commit('SET_USER', user)
      commit('SET_TOKEN', token)
      return Promise.resolve()
    }
  },
  getters: {
    // 计算属性
  }
})