const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  
  /**
   * 开发服务器配置
   * 配置代理将API请求转发到本地20000端口的后端服务
   */
  devServer: {
    port: 8080, // 前端开发服务器端口
    open: true,  // 启动时自动打开浏览器
    
    /**
     * 代理配置
     * 将所有以/api开头的请求转发到后端服务器
     */
    proxy: {
      /**
       * 园区API代理配置 - 开发环境使用
       * 解决前端直接调用园区API的跨域问题
       * 注意：园区代理规则必须放在通用API代理之前，确保优先匹配
       */
      // 园区A代理 - 使用通配符匹配所有子路径
      '^/api-park/park-1': {
        target: 'http://11.24.47.32:9071',
        changeOrigin: true,
        secure: false, // 忽略HTTPS证书验证
        pathRewrite: {
          '^/api-park/park-1': '' // 移除前缀，直接转发到根路径
        },
        logLevel: 'debug', // 调试时开启
        onProxyReq: (proxyReq, req, res) => {
          console.log('园区A代理请求:', req.url, '→', proxyReq.path)
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('园区A代理响应:', req.url, '状态:', proxyRes.statusCode)
        }
      },
      
      // 园区B代理 - 使用通配符匹配所有子路径
      '^/api-park/park-2': {
        target: 'http://localhost:8091',
        changeOrigin: true,
        pathRewrite: {
          '^/api-park/park-2': '' // 移除前缀，直接转发到根路径
        },
        onProxyReq: (proxyReq, req, res) => {
          console.log('园区B代理请求:', req.url, '→', proxyReq.path)
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('园区B代理响应:', req.url, '状态:', proxyRes.statusCode)
        }
      },
      
      // 园区C代理 - 使用通配符匹配所有子路径
      '^/api-park/park-3': {
        target: 'http://localhost:8091',
        changeOrigin: true,
        pathRewrite: {
          '^/api-park/park-3': '' // 移除前缀，直接转发到根路径
        },
        onProxyReq: (proxyReq, req, res) => {
          console.log('园区C代理请求:', req.url, '→', proxyReq.path)
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('园区C代理响应:', req.url, '状态:', proxyRes.statusCode)
        }
      },
      
      // 原有后端API代理（放在园区代理之后）
      '/api': {
        target: 'http://localhost:20000',
        changeOrigin: true,
        secure: false,
        pathRewrite: {
          '^/api': '/api'
        },
        logLevel: 'debug', // 添加调试日志
        onProxyReq: (proxyReq, req, res) => {
          console.log('后端API代理请求:', req.url, '→', proxyReq.path)
        },
        onProxyRes: (proxyRes, req, res) => {
          console.log('后端API代理响应:', req.url, '状态:', proxyRes.statusCode)
        }
      }
    },
    
    /**
     * 热重载配置
     */
    hot: true,
    
    /**
     * 允许外部访问
     */
    host: '0.0.0.0',
    
    /**
     * 客户端日志级别
     */
    client: {
      overlay: {
        errors: true,
        warnings: false
      }
    }
  },
  
  /**
   * 其他Webpack配置（可选）
   */
  configureWebpack: {
    // 可以在这里添加其他Webpack配置
  }
})
