import axios from 'axios';
import { generateSM3Sign } from './crypto';
import store from '@/store';

// 配置常量（应该从环境变量中获取）
const SECRET_KEY = process.env.VUE_APP_SECRET_KEY || 'default-secret-key';
axios.defaults.baseURL = process.env.VUE_APP_API_BASE_URL || '/api';
axios.defaults.timeout = 10000; // 10秒超时

// 请求拦截器 - 添加认证信息和签名
axios.interceptors.request.use(config => {
  const accessToken = store.state.accessToken;
  
  if (accessToken) {
    const { sign, timestamp, nonce } = generateSM3Sign(accessToken, SECRET_KEY);
    
    // 设置请求头
    config.headers['Content-Type'] = 'application/json';
    config.headers['Authorization'] = `Bearer ${accessToken}`;
    config.headers['timestamp'] = timestamp;
    config.headers['nonce'] = nonce;
    config.headers['sign'] = sign;
    
    // 设置URL参数（避免重复设置，移除params中的认证信息）
    config.params = {
      ...config.params,
      timestamp: timestamp,
      nonce: nonce,
      sign: sign
    };
  }

  // 序列化请求数据
  if (config.data && typeof config.data === 'object') {
    config.data = JSON.stringify(config.data);
  }

  return config;
}, error => {
  return Promise.reject(error);
});

// 响应拦截器 - 统一处理响应和错误
axios.interceptors.response.use(
  response => {
    // 直接返回响应数据
    return response.data;
  },
  error => {
    const errorMessage = error.response?.data?.message || error.message;
    const errorCode = error.response?.status;
    
    console.error(`HTTP请求失败 [${errorCode}]:`, errorMessage);
    
    // 根据错误码进行特殊处理
    if (errorCode === 401) {
      // token过期，清除本地存储并跳转到登录页
      localStorage.removeItem('token');
      store.commit('SET_USER', { name: '', role: '', token: '' });
      store.commit('SET_TOKEN', '');
      window.location.href = '/login';
    }
    
    return Promise.reject({
      code: errorCode,
      message: errorMessage,
      response: error.response
    });
  }
);

/**
 * 封装HTTP请求方法
 * @param {string} method - 请求方法：get、post、put、delete等
 * @param {string} url - 请求URL
 * @param {object} data - 请求数据（对于post、put、patch）
 * @param {object} params - URL参数（对于get、delete）
 * @param {object} options - 额外配置选项
 * @returns {Promise} 请求Promise
 */
function request(method, url, data = null, params = null, options = {}) {
  const config = {
    method,
    url,
    ...options
  };

  if (data) {
    config.data = data;
  }

  if (params) {
    config.params = params;
  }

  return axios(config);
}

// 具体的HTTP方法封装
export const http = {
  /**
   * GET请求
   * @param {string} url - 请求URL
   * @param {object} params - URL参数
   * @param {object} options - 额外配置
   */
  get: (url, params = null, options = {}) => 
    request('get', url, null, params, options),

  /**
   * POST请求
   * @param {string} url - 请求URL
   * @param {object} data - 请求体数据
   * @param {object} options - 额外配置
   */
  post: (url, data = null, options = {}) => 
    request('post', url, data, null, options),

  /**
   * PUT请求
   * @param {string} url - 请求URL
   * @param {object} data - 请求体数据
   * @param {object} options - 额外配置
   */
  put: (url, data = null, options = {}) => 
    request('put', url, data, null, options),

  /**
   * DELETE请求
   * @param {string} url - 请求URL
   * @param {object} params - URL参数
   * @param {object} options - 额外配置
   */
  delete: (url, params = null, options = {}) => 
    request('delete', url, null, params, options),

  /**
   * 下载文件
   * @param {string} url - 下载URL
   * @param {object} data - 请求数据
   * @param {string} filename - 下载文件名
   */
  download: (url, data = null, filename = 'download') => {
    return request('post', url, data, null, {
      responseType: 'blob'
    }).then(response => {
      // 创建blob链接并触发下载
      const blob = new Blob([response]);
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(link.href);
      return response;
    });
  }
};

// 导出默认实例
export default http;