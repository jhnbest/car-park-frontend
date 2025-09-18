const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  
  /**
   * 开发服务器配置
   * 配置代理将API请求转发到本地3000端口的后端服务
   */
  devServer: {
    port: 8080, // 前端开发服务器端口
    open: true,  // 启动时自动打开浏览器
    
    /**
     * 代理配置
     * 将所有以/api开头的请求转发到后端服务器
     */
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // 后端服务器地址
        changeOrigin: true, // 修改请求头中的Origin为目标URL
        secure: false,     // 如果是https接口，需要配置为true
        logLevel: 'debug', // 显示代理日志，方便调试
        
        /**
         * 路径重写配置
         * 可以根据需要重写API路径
         */
        pathRewrite: {
          '^/api': '/' // 保持路径不变，或者可以根据后端路由进行调整
        },
        
        /**
         * 请求头配置
         * 可以设置一些自定义请求头
         */
        headers: {
          // 可以在这里添加自定义请求头
        },
        
        /**
         * 绕过代理检查
         * 对于某些特定路径不进行代理
         */
        bypass: function(req, res, proxyOptions) {
          // 如果需要绕过某些请求，可以在这里处理
          // 例如：if (req.url.indexOf('/public') === 0) return req.url;
        }
      },
      
      /**
       * 可以配置多个代理规则
       * 例如为不同的API路径配置不同的后端服务
       */
      // '/auth': {
      //   target: 'http://localhost:3001',
      //   changeOrigin: true,
      //   secure: false
      // }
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
     * HTTPS配置（如果需要）
     */
    // https: true,
    
    /**
     * 客户端日志级别
     */
    client: {
      logging: 'info',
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
