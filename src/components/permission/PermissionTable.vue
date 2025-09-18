<template>
  <div class="permission-table">
    <el-table :data="data" style="width: 100%">
      <el-table-column prop="name" :label="type === 'user' ? '姓名' : '部门名称'"></el-table-column>
      
      <el-table-column v-if="type === 'user'" prop="department" label="部门"></el-table-column>
      <el-table-column v-if="type === 'department'" prop="memberCount" label="成员数"></el-table-column>
      
      <el-table-column prop="authorizedGates" :label="type === 'user' ? '授权道闸数' : '授权道闸数'"></el-table-column>
      
      <el-table-column v-if="type === 'user'" prop="vehicle" label="授权车辆"></el-table-column>
      <el-table-column v-if="type === 'department'" prop="authorizedVehicles" label="授权车辆数"></el-table-column>
      
      <el-table-column prop="status" label="状态">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.status === '有效' || scope.row.status === '正常'" type="success">{{ scope.row.status }}</el-tag>
          <el-tag v-else-if="scope.row.status === '待审核'" type="warning">{{ scope.row.status }}</el-tag>
          <el-tag v-else type="danger">{{ scope.row.status }}</el-tag>
        </template>
      </el-table-column>
      
      <el-table-column label="操作" width="180">
        <template slot-scope="scope">
          <el-button size="mini" @click="$emit('edit', scope.row)">{{ type === 'user' ? '编辑' : '管理权限' }}</el-button>
          <el-button size="mini" type="text">更多</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: 'PermissionTable',
  props: {
    type: {
      type: String,
      required: true,
      validator: value => ['user', 'department'].includes(value)
    },
    data: {
      type: Array,
      required: true
    }
  }
}
</script>

<style scoped>
.permission-table {
  background: var(--card-bg);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--shadow);
}
</style>