# 权限申请功能 API 调用文档

## 概述

本文档描述了园区权限申请功能的前后端API接口调用规范，包括接口地址、请求参数、响应格式等。

## 接口基础信息

- **Base URL**: `/api`
- **认证方式**: Bearer Token (JWT)
- **内容类型**: `application/json`

---

## 1. 获取园区列表

### 接口地址
```
GET /api/parks
```

### 请求头
```
Authorization: Bearer <token>
```

### 响应示例
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "parkName": "园区A",
      "parkId": "001",
      "area": "区域1",
      "address": "深圳市南山区",
      "contact": "张三",
      "contactPhone": "13800138000",
      "status": "1"
    }
  ]
}
```

---

## 2. 验证员工信息

### 接口地址
```
GET /api/employee/validate/:empId
```

### 参数说明
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| empId | String | 是 | 员工工号 |

### 响应示例
```json
{
  "success": true,
  "data": {
    "empId": "12345",
    "empName": "张三",
    "department": "技术部",
    "empStatus": "在职",
    "position": "高级工程师"
  }
}
```

---

## 3. 提交权限申请

### 接口地址
```
POST /api/permission/apply
```

### 请求参数
```json
{
  "empId": "12345",
  "empName": "张三",
  "parkId": 1,
  "parkName": "园区A",
  "applyType": "new",
  "credentialNo": "粤B12345",
  "mobile": "13800138000",
  "remark": "日常通勤需要"
}
```

### 参数说明
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| empId | String | 是 | 申请人工号 |
| empName | String | 是 | 申请人姓名 |
| parkId | Number | 是 | 园区ID |
| parkName | String | 是 | 园区名称 |
| applyType | String | 是 | 申请类型：new/renew/modify |
| credentialNo | String | 否 | 车牌号码 |
| mobile | String | 否 | 联系电话 |
| remark | String | 否 | 申请备注 |

### 响应示例
```json
{
  "success": true,
  "message": "权限申请提交成功",
  "data": {
    "id": "PA20231225123456789ABCDEF",
    "applyId": "PA20231225123456789ABCDEF",
    "formInstanceId": "PA20231225123456789ABCDEF"
  }
}
```

---

## 4. 获取申请历史

### 接口地址
```
GET /api/permission/apply/history
```

### 查询参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| empId | String | 否 | 员工工号 |
| status | String | 否 | 申请状态 |
| startDate | String | 否 | 开始日期 (yyyy-MM-dd) |
| endDate | String | 否 | 结束日期 (yyyy-MM-dd) |
| pageNo | Number | 否 | 页码 (默认1) |
| pageSize | Number | 否 | 每页条数 (默认10) |

### 响应示例
```json
{
  "success": true,
  "data": {
    "list": [
      {
        "id": 1,
        "apply_id": "PA20231225123456789ABCDEF",
        "emp_id": "12345",
        "emp_name": "张三",
        "park_id": 1,
        "park_name": "园区A",
        "apply_type": "new",
        "credential_no": "粤B12345",
        "mobile": "13800138000",
        "remark": "日常通勤需要",
        "status": "pending",
        "process_id": "PROC123456",
        "create_time": "2023-12-25T10:30:00.000Z"
      }
    ],
    "totalSize": 1,
    "pageNo": 1,
    "pageSize": 10
  }
}
```

---

## 5. 创建BPM流程

### 接口地址
```
POST /api/bpm/createProcess
```

### 请求参数
```json
{
  "flowTemplateId": "",
  "formId": "{\"sysId\":\"car-park\",\"modelId\":\"permission-apply\",\"templateFormId\":\"park-permission-form\",\"formInstanceId\":\"PA20231225123456789ABCDEF\"}",
  "creator": "{\"LoginName\":\"12345\"}",
  "exParam": "{\"docSubject\":\"张三的园区权限申请\",\"empId\":\"12345\",\"empName\":\"张三\",\"parkId\":1,\"parkName\":\"园区A\",\"applyType\":\"new\"}",
  "language": "zh_CN"
}
```

### 参数说明
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| flowTemplateId | String | 否 | 流程模板ID |
| formId | String | 是 | 表单实例信息 (JSON) |
| creator | String | 是 | 创建者信息 (JSON) |
| exParam | String | 是 | 扩展参数 (JSON) |
| language | String | 否 | 语种 (默认zh_CN) |

### formId 结构
```json
{
  "sysId": "业务系统标识",
  "modelId": "业务模块标识",
  "templateFormId": "表单模板ID",
  "formInstanceId": "表单实例ID"
}
```

### creator 结构
```json
{
  "LoginName": "创建者工号"
}
```

### 响应示例
```json
{
  "success": true,
  "data": {
    "success": true,
    "processId": "PROC123456789ABCDEF",
    "bpmResponse": "T:PROC123456789ABCDEF"
  }
}
```

---

## 6. 审批BPM流程

### 接口地址
```
POST /api/bpm/approveProcess
```

### 请求参数
```json
{
  "formId": "{\"sysId\":\"car-park\",\"modelId\":\"permission-apply\",\"templateFormId\":\"park-permission-form\",\"formInstanceId\":\"PA20231225123456789ABCDEF\"}",
  "processId": "PROC123456789ABCDEF",
  "handler": "{\"LoginName\":\"67890\"}",
  "formData": {},
  "processParam": "{\"sysWfBusinessForm.fdParameterJson\":\"{'taskId':'xxx','activityType':'xxx','operationType':'handler_pass','param':{'operationName':'通过','notifyType':'todo','notifyOnFinish':true,'auditNote':'同意'}}\"}",
  "language": "zh_CN"
}
```

### 参数说明
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| formId | String | 是 | 表单实例信息 (JSON) |
| processId | String | 否 | 流程实例ID |
| handler | String | 是 | 处理人信息 (JSON) |
| formData | Object | 否 | 表单数据 |
| processParam | String | 是 | 流程审批参数 (JSON) |
| language | String | 否 | 语种 (默认zh_CN) |

### 响应示例
```json
{
  "success": true,
  "data": {
    "success": true,
    "bpmResponse": "T"
  }
}
```

---

## 7. 获取流程状态

### 接口地址
```
GET /api/bpm/processStatus/:processId
```

### 参数说明
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| processId | String | 是 | 流程实例ID |

### 响应示例
```json
{
  "success": true,
  "data": {
    "processId": "PROC123456789ABCDEF",
    "status": "pending",
    "applyId": "PA20231225123456789ABCDEF",
    "updateTime": "2023-12-25T10:30:00.000Z"
  }
}
```

---

## 8. 获取BPM待办列表

### 接口地址
```
GET /api/bpm/todoList
```

### 查询参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| actionUid | String | 是 | 用户登录名 |

### 响应示例
```json
{
  "success": true,
  "data": {
    "datas": [
      {
        "id": 1,
        "apply_id": "PA20231225123456789ABCDEF",
        "emp_name": "张三",
        "park_name": "园区A",
        "apply_type": "new",
        "status": "pending",
        "create_time": "2023-12-25T10:30:00.000Z"
      }
    ],
    "page": {
      "totalSize": 1,
      "pageSize": 1,
      "currentPage": 1
    }
  }
}
```

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 401 | 未授权 (Token无效或过期) |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

### 错误响应格式
```json
{
  "success": false,
  "message": "错误信息描述"
}
```

---

## BPM流程状态说明

| 状态 | 说明 |
|------|------|
| pending | 待审批 |
| approved | 已通过 |
| rejected | 已驳回 |
| withdrawn | 已撤回 |

---

## 申请类型说明

| 类型 | 说明 |
|------|------|
| new | 新增权限 |
| renew | 权限续期 |
| modify | 权限变更 |

---

## 前端服务接口映射

前端 `permission-apply-service.js` 中的方法与后端API的对应关系：

| 前端方法 | HTTP方法 | 后端接口 |
|---------|---------|---------|
| getParks() | GET | /api/parks |
| validateEmployee(empId) | GET | /api/employee/validate/:empId |
| submitApplication(data) | POST | /api/permission/apply |
| getApplyHistory(params) | GET | /api/permission/apply/history |
| createBpmProcess(data) | POST | /api/bpm/createProcess |
| approveBpmProcess(data) | POST | /api/bpm/approveProcess |
| getProcessStatus(processId) | GET | /api/bpm/processStatus/:processId |
| getBpmTodoList(loginName) | GET | /api/bpm/todoList |
| getPendingApprovals(loginName, sysId, modelId) | GET | /api/bpm/pendingApprovals |
| completeApplyProcess(data) | POST | 组合调用submitApplication + createBpmProcess |
