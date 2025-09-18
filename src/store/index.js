import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    user: {
      name: '',
      role: '',
      token: ''
    },
    parks: [
      // 园区数据
      {}
    ],
    gates: [
      // 道闸数据
    ],
    employees: [
      // 员工数据
    ]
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
    login({ commit }, userInfo) {
      // 调用登录API
      commit('SET_USER', userInfo)
      commit('SET_TOKEN', 'mock-token')
      return Promise.resolve()
    }
  },
  getters: {
    // 计算属性
  }
})