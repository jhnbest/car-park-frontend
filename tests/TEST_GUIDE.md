# 权限申请功能测试文档

## 测试环境设置

### 1. 安装测试依赖

在 `car-park-frontend` 目录下执行以下命令安装 Jest 和 Vue Test Utils：

```bash
npm install --save-dev jest @vue/test-utils @vue/cli-plugin-unit-jest babel-jest
```

### 2. 配置 Jest

在 `package.json` 中添加测试脚本和 Jest 配置：

```json
{
  "scripts": {
    "test:unit": "vue-cli-service test:unit",
    "test": "npm run test:unit"
  },
  "jest": {
    "preset": "@vue/cli-plugin-unit-jest",
    "testMatch": ["**/tests/unit/**/*.spec.js"],
    "collectCoverage": true,
    "collectCoverageFrom": [
      "src/**/*.{js,vue}",
      "!src/main.js"
    ]
  }
}
```

## 运行测试

### 运行所有测试
```bash
npm test
```

### 运行单个测试文件
```bash
npm test -- tests/unit/PermissionApply.spec.js
```

### 生成覆盖率报告
```bash
npm test -- --coverage
```

## 测试用例说明

### PermissionApply.spec.js

测试文件包含以下测试用例：

#### 1. 组件加载测试
- **测试名称**: `组件应该正确加载`
- **验证内容**: 组件实例是否正确创建，名称是否正确

#### 2. 初始状态测试
- **测试名称**: `初始状态应该是正确的`
- **验证内容**:
  - applyForm 的初始值是否正确
  - submitLoading 初始为 false
  - parkList 初始为空数组

#### 3. 工号输入过滤测试
- **测试名称**: `工号输入应该只允许数字`
- **验证内容**: `handleEmpIdInput` 方法应该过滤非数字字符

#### 4. 申请类型名称转换测试
- **测试名称**: `获取申请类型名称应该正确转换`
- **验证内容**: `getApplyTypeName` 方法正确转换 new/renew/modify

#### 5. 园区选择测试
- **测试名称**: `选中园区信息应该正确返回`
- **验证内容**: `selectedParkInfo` 计算属性正确返回选中园区信息

#### 6. 表单验证测试
- **测试名称**: `表单验证应该正确执行`
- **验证内容**: 工号验证器正确验证必填和格式

#### 7. 表单重置测试
- **测试名称**: `重置表单应该清空数据`
- **验证内容**: `handleReset` 方法正确重置表单数据

## 后端API测试

### 使用 Postman 或 curl 测试

#### 1. 获取园区列表
```bash
curl -X GET http://localhost:20000/api/parks \
  -H "Authorization: Bearer <token>"
```

预期响应：
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "parkName": "园区A",
      "parkId": "001",
      "area": "区域1",
      "address": "地址1"
    }
  ]
}
```

#### 2. 验证员工
```bash
curl -X GET http://localhost:20000/api/employee/validate/12345 \
  -H "Authorization: Bearer <token>"
```

预期响应：
```json
{
  "success": true,
  "data": {
    "empId": "12345",
    "empName": "张三",
    "department": "技术部"
  }
}
```

#### 3. 提交权限申请
```bash
curl -X POST http://localhost:20000/api/permission/apply \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "empId": "12345",
    "empName": "张三",
    "parkId": 1,
    "parkName": "园区A",
    "applyType": "new",
    "credentialNo": "粤B12345",
    "mobile": "13800138000",
    "remark": "测试申请"
  }'
```

预期响应：
```json
{
  "success": true,
  "message": "权限申请提交成功",
  "data": {
    "id": "PA1234567890ABC",
    "applyId": "PA1234567890ABC",
    "formInstanceId": "PA1234567890ABC"
  }
}
```

#### 4. 获取申请历史
```bash
curl -X GET "http://localhost:20000/api/permission/apply/history?empId=12345&pageNo=1&pageSize=10" \
  -H "Authorization: Bearer <token>"
```

预期响应：
```json
{
  "success": true,
  "data": {
    "list": [],
    "totalSize": 0,
    "pageNo": 1,
    "pageSize": 10
  }
}
```

#### 5. 创建BPM流程
```bash
curl -X POST http://localhost:20000/api/bpm/createProcess \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "formId": "{\"sysId\":\"car-park\",\"modelId\":\"permission-apply\",\"templateFormId\":\"park-permission-form\",\"formInstanceId\":\"PA1234567890ABC\"}",
    "creator": "{\"LoginName\":\"12345\"}",
    "exParam": "{\"docSubject\":\"张三的园区权限申请\"}",
    "language": "zh_CN"
  }'
```

预期响应：
```json
{
  "success": true,
  "data": {
    "success": true,
    "processId": "PROC1234567890ABC",
    "bpmResponse": "T:PROC1234567890ABC"
  }
}
```

## 数据库表结构

权限申请表结构请参考 `car-park-backend/sql/permission_apply.sql`。

创建表：
```bash
# 使用 sqlplus 或数据库管理工具执行
sqlplus username/password@database @permission_apply.sql
```

## 兼容性测试

### 浏览器兼容性
- Chrome: 80+
- Firefox: 75+
- Safari: 13+
- Edge: 80+

### 响应式测试
测试在不同屏幕尺寸下的显示：
- 桌面端: 1920x1080
- 笔记本: 1366x768
- 平板: 768x1024
- 手机: 375x667

## 已知限制

1. **BPM集成**: 当前BPM调用为模拟实现，实际使用时需要配置真实的BPM WebService地址
2. **数据库**: 需要执行 `permission_apply.sql` 创建权限申请表
3. **SOAP调用**: 后端服务暂未实现完整的SOAP客户端调用

## 问题排查

### 常见问题

1. **园区列表加载失败**
   - 检查后端服务是否启动
   - 检查数据库连接是否正常
   - 检查 /api/parks 接口是否正常

2. **提交申请失败**
   - 检查表单必填项是否填写完整
   - 检查网络请求是否正常
   - 查看浏览器控制台错误信息

3. **BPM流程创建失败**
   - 检查BPM服务地址是否可访问
   - 检查SOAP接口配置是否正确
   - 查看后端日志输出

### 日志查看

前端日志：浏览器控制台 (F12)
后端日志：终端输出或日志文件
