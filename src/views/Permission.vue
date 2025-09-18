<template>
  <div class="permission-view">
    <ActionBar 
      @add-permission="handleAddPermission"
      @batch-grant="handleBatchGrant"
      @batch-revoke="handleBatchRevoke"
    />
    <el-tabs class="permission-tabs" v-model="activeTab">
      <el-tab-pane label="按道闸管理" name="gate">
        <div class="card-grid">
          <GateCard 
            v-for="gate in filteredGates" 
            :key="gate.id"
            :gate="gate"
            @manage-permission="onManagePermission"
          />
        </div>
      </el-tab-pane>
      <el-tab-pane label="按人员管理" name="user">
        <PermissionTable 
          type="user"
          :data="userPermissions"
          @edit="handleEditUserPermission"
        />
      </el-tab-pane>
      <el-tab-pane label="按部门管理" name="department">
        <PermissionTable 
          type="department"
          :data="departmentPermissions"
          @edit="handleEditDepartmentPermission"
        />
      </el-tab-pane>
      <el-tab-pane label="自定义权限组" name="custom">
        <div class="empty-custom-permission">
          <i class="el-icon-folder-add"></i>
          <p>新建一个自定义权限组，更便捷地管理车辆通行权限</p>
          <el-button type="primary" plain @click="handleCreateGroup">创建权限组</el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import ActionBar from '@/components/permission/ActionBar'
import GateCard from '@/components/permission/GateCard'
import PermissionTable from '@/components/permission/PermissionTable'

export default {
  name: 'Permission',
  components: {
    ActionBar,
    GateCard,
    PermissionTable
  },
  data() {
    return {
      activeTab: 'gate',
      searchQuery: '',
      gateScope: 'all',
      gates: [
        { id: 1, name: '北一门（总部园区）', park: '北京总部园区', authorizedCount: 243, dailyPass: 543 },
        { id: 2, name: '东二门（研发中心）', park: '上海研发中心', authorizedCount: 187, dailyPass: 489 },
        { id: 3, name: '物流通道B1', park: '深圳产业园', authorizedCount: 56, dailyPass: 287 },
        { id: 4, name: '西大门（总部园区）', park: '北京总部园区', authorizedCount: 321, dailyPass: 612 },
        { id: 5, name: '南二门（科技园）', park: '广州科技园', authorizedCount: 132, dailyPass: 345 },
        { id: 6, name: '总部地库入口', park: '北京总部园区', authorizedCount: 198, dailyPass: 401 }
      ],
      userPermissions: [
        { name: '张三', department: '研发中心', authorizedGates: 5, vehicle: '京A·12345', status: '有效' },
        { name: '李四', department: '行政管理部', authorizedGates: 3, vehicle: '京B·67890', status: '有效' },
        { name: '王五', department: '市场拓展部', authorizedGates: 2, vehicle: '沪C·54321', status: '有效' },
        { name: '赵六', department: '人力资源部', authorizedGates: 4, vehicle: '粤S·98765', status: '待审核' }
      ],
      departmentPermissions: [
        { name: '行政管理部', memberCount: 34, authorizedGates: 10, authorizedVehicles: 56 },
        { name: '研发中心', memberCount: 89, authorizedGates: 12, authorizedVehicles: 127 },
        { name: '市场拓展部', memberCount: 45, authorizedGates: 8, authorizedVehicles: 63 },
        { name: '人力资源部', memberCount: 23, authorizedGates: 6, authorizedVehicles: 34 },
      ],
      gateOptions: [
        { value: 'all', label: '全部道闸' },
        { value: 'beijing', label: '北京园区' },
        { value: 'shanghai', label: '上海园区' },
        { value: 'shenzhen', label: '深圳园区' },
        { value: 'guangzhou', label: '广州园区' }
      ]
    }
  },
  computed: {
    filteredGates() {
      if (this.gateScope === 'all') return this.gates;
      return this.gates.filter(gate => gate.park.includes(this.gateOptions.find(o => o.value === this.gateScope).label));
    }
  },
  methods: {
    handleAddPermission() {
      console.log('新增授权')
    },
    handleBatchGrant() {
      console.log('批量授权')
    },
    handleBatchRevoke() {
      console.log('批量撤回')
    },
    handleCreateGroup() {
      console.log('创建权限组')
    },
    onManagePermission(gate) {
      console.log('管理道闸权限:', gate.name)
    },
    handleEditUserPermission(user) {
      console.log('编辑用户权限:', user.name)
    },
    handleEditDepartmentPermission(dept) {
      console.log('编辑部门权限:', dept.name)
    }
  }
}
</script>

<style scoped>
.permission-tabs {
  margin-bottom: 20px;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.empty-custom-permission {
  text-align: center;
  padding: 40px 0;
  color: #999;
}

.empty-custom-permission i {
  font-size: 60px;
  color: #ddd;
  margin-bottom: 15px;
}

.empty-custom-permission p {
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}
</style>