import { sm3 } from 'sm-crypto'
import CryptoJS from 'crypto-js'

/**
 * 捷顺科技JieLink+智能终端操作平台签名工具
 * 根据捷顺科技API文档设计的专用签名机制
 */
class JieLinkCrypto {
  /**
   * 生成捷顺科技标准的签名
   * @param {string} random - 随机字符串
   * @param {string} timestamp - 时间戳（秒级）
   * @param {string} key - 应用密钥
   * @returns {string} 32位大写MD5签名字符串
   */
  static generateSignature(random, timestamp, key) {
    /**
     * 捷顺科技签名规则：
     * 1. 拼接字符串："random" + random + "timestamp" + timestamp + "key" + key
     * 2. 进行MD5加密
     * 3. 转换为32位大写字符
     * 
     * 示例：
     * random = "123456"
     * timestamp = "1555923355" 
     * key = "b018d3f4-9029-4c38-bfb2-3477358c6ff5"
     * 签名字符串: "random123456timestamp1555923355keyb018d3f4-9029-4c38-bfb2-3477358c6ff5"
     * MD5结果: "A5E45837B7D6B395E77BD3F7AEFBF8D6"
     */
    
    // 拼接签名字符串
    const signString = `random${random}timestamp${timestamp}key${key}`
    
    // 生成MD5签名并转换为32位大写
    return this.md5Sign(signString).toUpperCase()
  }

  /**
   * MD5签名
   * @param {string} str - 待签名字符串
   * @returns {string} MD5签名结果（小写）
   */
  static md5Sign(str) {
    return CryptoJS.MD5(str).toString(CryptoJS.enc.Hex)
  }

  /**
   * SM3签名（国密算法）
   * @param {string} str - 待签名字符串
   * @returns {string} SM3签名结果
   */
  static sm3Sign(str) {
    return sm3(str)
  }

  /**
   * 生成随机字符串（用于random参数）
   * @param {number} length - 字符串长度
   * @returns {string} 随机字符串
   */
  static generateRandom(length = 6) {
    const chars = '0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  /**
   * 生成时间戳（秒级）
   * @returns {string} 时间戳字符串
   */
  static generateTimestamp() {
    return Math.floor(Date.now() / 1000).toString()
  }

  /**
   * 验证签名有效性
   * @param {string} random - 随机字符串
   * @param {string} timestamp - 时间戳
   * @param {string} key - 应用密钥
   * @param {string} sign - 待验证签名
   * @param {number} expireTime - 签名有效期（秒）
   * @returns {boolean} 签名是否有效
   */
  static verifySignature(random, timestamp, key, sign, expireTime = 300) {
    // 检查时间戳是否过期
    const currentTime = Math.floor(Date.now() / 1000)
    if (currentTime - parseInt(timestamp) > expireTime) {
      return false
    }

    // 重新生成签名进行比对
    const generatedSign = this.generateSignature(random, timestamp, key)
    return generatedSign === sign.toUpperCase()
  }

  /**
   * 旧版签名方法（兼容性保留）
   * @param {Object} params - 请求参数对象
   * @param {string} appSecret - 应用密钥
   * @param {string} timestamp - 时间戳
   * @returns {string} 签名字符串
   */
  static legacyGenerateSignature(params, appSecret, timestamp) {
    const sortedKeys = Object.keys(params).sort()
    let signString = ''
    sortedKeys.forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        signString += `${key}=${params[key]}&`
      }
    })
    signString = signString.replace(/&$/, '')
    const finalString = `${signString}${appSecret}${timestamp}`
    return this.md5Sign(finalString).toUpperCase()
  }
}

export default JieLinkCrypto