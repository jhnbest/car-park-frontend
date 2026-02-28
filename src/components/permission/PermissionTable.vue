<template>
  <div class="permission-table">
    <el-table :data="data" style="width: 100%" v-loading="loading" element-loading-text="加载中..." element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
      <el-table-column v-if="type === 'user'" prop="id" label="工号" align="center"></el-table-column>
      <el-table-column prop="name" :label="type === 'user' ? '姓名' : '部门名称'" align="center"></el-table-column>
      <el-table-column v-if="type === 'user'" prop="department" label="部门" align="center"></el-table-column>
      <el-table-column v-if="type === 'department'" prop="memberCount" label="成员数" align="center"></el-table-column>
      
      <el-table-column v-if="type === 'user'" prop="vehicle" label="授权车辆" align="center"></el-table-column>
      <el-table-column v-if="type === 'user'" label="授权园区" align="center">
        <template slot-scope="scope">
          <span v-html="scope.row.parkName"></span>
        </template>
      </el-table-column>
      <el-table-column v-if="type === 'department'" prop="authorizedVehicles" label="授权车辆数" align="center"></el-table-column>
      
      <!-- <el-table-column prop="status" label="状态">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.status === '有效' || scope.row.status === '正常'" type="success">{{ scope.row.status }}</el-tag>
          <el-tag v-else-if="scope.row.status === '待审核'" type="warning">{{ scope.row.status }}</el-tag>
          <el-tag v-else type="danger">{{ scope.row.status }}</el-tag>
        </template>
      </el-table-column> -->
      
      <el-table-column label="操作" width="240" align="center">
        <template slot-scope="scope">
          <el-button size="mini" @click="$emit('edit', scope.row)">{{ type === 'user' ? '编辑权限' : '管理权限' }}</el-button>
          <el-button v-if="type === 'user'" size="mini" type="danger" @click="$emit('cancel-permission', scope.row)">注销权限</el-button>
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
    },
    loading: {
      type: Boolean,
      default: false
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