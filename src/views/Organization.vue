<template>
  <div class="organization-view">
    <div class="action-bar">
      <div class="action-buttons">
        <el-button type="primary" icon="el-icon-circle-plus">新增人员</el-button>
        <el-button icon="el-icon-upload">导入组织</el-button>
      </div>
      <div class="search-box">
        <el-input placeholder="搜索人员、部门..." v-model="orgSearchQuery">
          <el-button slot="append" icon="el-icon-search"></el-button>
        </el-input>
      </div>
      <div style="display: flex; margin-left: auto;">
        <el-button type="text" icon="el-icon-refresh">同步组织架构</el-button>
      </div>
    </div>
    
    <div class="card">
      <el-table :data="filteredEmployees" style="width: 100%">
        <el-table-column prop="name" label="姓名" width="120"></el-table-column>
        <el-table-column prop="employeeId" label="工号"></el-table-column>
        <el-table-column prop="department" label="部门"></el-table-column>
        <el-table-column prop="position" label="职位"></el-table-column>
        <el-table-column prop="phone" label="电话"></el-table-column>
        <el-table-column prop="authorizedCount" label="授权道闸"></el-table-column>
        <el-table-column label="状态" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === '正常'" size="small" type="success">正常</el-tag>
            <el-tag v-else size="small" type="danger">冻结</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template>
            <el-button size="mini">权限管理</el-button>
            <el-button size="mini" type="text">更多</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Organization',
  data() {
    return {
      orgSearchQuery: '',
      employeeData: [
        { name: '张明', employeeId: 'EMP2021001', department: '研发中心', position: '高级工程师', phone: '13800138001', authorizedCount: 3, status: '正常' },
        { name: '李华', employeeId: 'EMP2021002', department: '行政管理部', position: '行政主管', phone: '13800138002', authorizedCount: 5, status: '正常' },
        { name: '王芳', employeeId: 'EMP2021003', department: '市场拓展部', position: '市场经理', phone: '13800138003', authorizedCount: 2, status: '正常' },
        { name: '赵雷', employeeId: 'EMP2021004', department: '人力资源部', position: 'HR专员', phone: '13800138004', authorizedCount: 0, status: '正常' },
        { name: '钱进', employeeId: 'EMP2021005', department: '研发中心', position: '架构师', phone: '13800138005', authorizedCount: 4, status: '正常' },
        { name: '孙丽', employeeId: 'EMP2021006', department: '质量管理部', position: '测试工程师', phone: '13800138006', authorizedCount: 2, status: '冻结' }
      ]
    }
  },
  computed: {
    filteredEmployees() {
      if (!this.orgSearchQuery) return this.employeeData;
      const query = this.orgSearchQuery.toLowerCase();
      return this.employeeData.filter(emp => 
        emp.name.toLowerCase().includes(query) || 
        emp.department.toLowerCase().includes(query) ||
        emp.position.toLowerCase().includes(query)
      );
    }
  }
}
</script>

<style scoped>
.organization-view .action-bar {
  background: var(--card-bg);
  padding: 15px 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  box-shadow: var(--shadow);
}

.organization-view .action-buttons {
  display: flex;
  gap: 10px;
  margin-right: 20px;
}

.organization-view .search-box {
  display: flex;
  flex: 1;
  max-width: 400px;
}
</style>