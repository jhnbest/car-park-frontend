import axios from 'axios';
import { generateSM3Sign } from './crypto';
import store from '@/store';

// 配置常量（应该从环境变量中获取）
const SECRET_KEY = process.env.VUE_APP_SECRET_KEY || 'default-secret-key';

/**
 * 创建独立的axios实例，避免修改全局配置
 */
const httpInstance = axios.create({
  baseURL: '/api', // 使用实例配置，不修改全局
  timeout: 3000000 // 3000秒超时
});

// 请求拦截器 - 添加认证信息和签名
httpInstance.interceptors.request.use(config => {
  // 优先从localStorage获取token，避免页面刷新后token丢失
  let token = localStorage.getItem('token') || store.state.token;
  
  config.headers['Content-Type'] = 'application/json';

  if (token) {
    // 设置请求头
    config.headers['Authorization'] = `Bearer ${token}`;
    
    // 设置URL参数（避免重复设置，移除params中的认证信息）
    config.params = {
      ...config.params,
    };
  }

  return config;
}, error => {
  return Promise.reject(error);
});

// 响应拦截器 - 统一处理响应和错误
httpInstance.interceptors.response.use(
  response => {
    // 直接返回响应数据
    return response.data;
  },
  error => {
    const errorData = error.response?.data;
    // 尝试多种可能的错误消息字段
    const errorMessage = errorData?.msg || errorData?.message || error.message;
    const errorCode = error.response?.status;
    const backendCode = errorData?.code || '';
    
    // 构建详细的错误信息
    const detailedMessage = backendCode 
      ? `${errorMessage} (错误码: ${backendCode})`
      : errorMessage;
    
    console.error(`HTTP请求失败 [${errorCode}]:`, errorData);
    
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
      message: detailedMessage,
      fullError: errorData,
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

  return httpInstance(config); // 使用独立的httpInstance，而不是全局axios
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