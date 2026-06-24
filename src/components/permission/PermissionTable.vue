<template>
  <div class="permission-table">
    <el-table :data="data" style="width: 100%" v-loading="loading" element-loading-text="加载中..." element-loading-spinner="el-icon-loading" element-loading-background="rgba(0, 0, 0, 0.8)">
      <el-table-column v-if="type === 'user'" prop="id" label="工号" align="center"></el-table-column>
      <el-table-column prop="name" :label="type === 'user' ? '姓名' : '部门名称'" align="center"></el-table-column>
      <el-table-column v-if="type === 'user'" prop="department" label="部门" align="center"></el-table-column>
      <el-table-column v-if="type === 'user'" prop="empStatus" label="状态" align="center" width="120">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.empStatus === '在职'" type="success" size="mini">{{ scope.row.empStatus }}</el-tag>
          <el-tag v-else-if="scope.row.empStatus === '离职' || scope.row.empStatus === '应聘淘汰' || scope.row.empStatus === '调辞'" type="danger" size="mini">{{ scope.row.empStatus }}</el-tag>
          <el-tag v-else-if="scope.row.empStatus === '离退休' || scope.row.empStatus === '离退休返聘' || scope.row.empStatus === '离退休去世'" type="warning" size="mini">{{ scope.row.empStatus }}</el-tag>
          <el-tag v-else-if="scope.row.empStatus === '应聘人员'" type="info" size="mini">{{ scope.row.empStatus }}</el-tag>
          <el-tag v-else-if="scope.row.empStatus === '未开通'" type="warning" size="mini">{{ scope.row.empStatus }}</el-tag>
          <span v-else>{{ scope.row.empStatus || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="type === 'department'" prop="memberCount" label="成员数" align="center"></el-table-column>
      
      <el-table-column v-if="type === 'user'" label="授权车辆" align="center">
        <template slot-scope="scope">
          <div v-if="scope.row.authorizedParksDetail && scope.row.authorizedParksDetail.length > 0">
            <span v-if="scope.row.authorizedParksDetail.some(p => p.hasPermission && p.credentialInfoList && p.credentialInfoList.length > 0)">
              <!-- 收集所有不重复的车牌 -->
              <el-tag v-for="cred in [...new Set(scope.row.authorizedParksDetail.flatMap(p => p.credentialInfoList || []).map(c => c.credentialNo))]" :key="cred" type="primary" size="mini" class="vehicle-tag-item">
                {{ cred }}
              </el-tag>
            </span>
            <el-tag v-else type="info" size="mini">未授权</el-tag>
          </div>
          <span v-else>{{ scope.row.vehicle || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="type === 'user'" label="授权园区" align="center" width="350">
        <template slot-scope="scope">
          <div v-if="scope.row.authorizedParksDetail && scope.row.authorizedParksDetail.length > 0">
            <!-- 每个园区分行显示 -->
            <div 
              v-for="(park, parkIndex) in scope.row.authorizedParksDetail" 
              :key="parkIndex"
              class="park-permission-row"
            >
              <el-tooltip 
                :disabled="!park.hasPermission || !park.credentialInfoList || park.credentialInfoList.length === 0"
                placement="top"
              >
                <div slot="content">
                  <div v-if="park.hasPermission && park.credentialInfoList && park.credentialInfoList.length > 0">
                    <div v-for="(cred, idx) in park.credentialInfoList" :key="idx">
                      {{ park.parkName }}: {{ cred.credentialNo }}
                    </div>
                  </div>
                  <div v-else>{{ park.parkName }}: 未授权</div>
                </div>
                <span 
                  :class="park.hasPermission ? 'park-permission-tag park-has-permission' : 'park-permission-tag park-no-permission'"
                >
                  <i v-if="park.hasPermission && park.credentialInfoList && park.credentialInfoList.length > 0" class="el-icon-success"></i>
                  <i v-else class="el-icon-close"></i>
                  {{ park.parkName }}
                  <span v-if="park.hasPermission && park.credentialInfoList && park.credentialInfoList.length > 0" class="vehicle-tag">
                    {{ park.credentialInfoList.map(c => c.credentialNo).join(', ') }}
                  </span>
                </span>
              </el-tooltip>
            </div>
          </div>
          <span v-else v-html="scope.row.parkName"></span>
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

.vehicle-park-item {
  padding: 2px 0;
  line-height: 1.5;
}

.vehicle-info {
  color: #409eff;
  font-weight: 500;
}

.vehicle-tag {
  background-color: #409eff;
  color: white;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 12px;
  margin-left: 4px;
}

.vehicle-tag-item {
  margin: 2px;
}

.park-permission-tag {
  display: inline-block;
  padding: 2px 8px;
  margin: 2px;
  border-radius: 4px;
  font-size: 12px;
}

.park-permission-row {
  display: block;
  line-height: 1.8;
}

.park-has-permission {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.park-no-permission {
  background-color: #f4f4f5;
  color: #909399;
  border: 1px solid #e9e9eb;
}

.el-icon-success {
  color: #67c23a;
  margin-right: 4px;
  font-weight: bold;
}

.el-icon-close {
  color: #f56c6c;
  margin-right: 4px;
  font-weight: bold;
}
</style>