<template>
  <div class="permission-view">
    <ActionBar 
        @search-query-change="handleSearchQueryChange"
        @search-type-change="handleSearchTypeChange"
      />
    
    <!-- 编辑权限对话框 -->
    <el-dialog
          :title="editDialogTitle"
          :visible.sync="editDialogVisible"
          width="80%"
          top="5vh"
          @close="handleDialogClose"
          class="edit-permission-dialog"
          custom-class="permission-dialog-custom"
        >
      <div class="edit-permission-dialog">
        <div class="user-info">
          <h4>用户信息</h4>
          <p><strong>姓名：</strong>{{ currentEditUser.name }}</p>
          <p><strong>部门：</strong>{{ currentEditUser.department }}</p>
          
          <!-- 人员信息表单（当人员在园区系统中不存在时显示） -->
          <div v-if="showPersonInfoForm" class="person-info-section">
            <h4>人员信息补充</h4>
            <div class="person-info-form">
              <el-form :model="personInfoForm" :rules="personInfoRules" ref="personInfoForm" label-width="100px">
                <el-form-item label="手机号码" prop="mobile" required>
                  <el-input v-model="personInfoForm.mobile" placeholder="请输入手机号码" maxlength="16"></el-input>
                </el-form-item>
              </el-form>
            </div>
          </div>
          
          <!-- 车牌信息表单（当人员存在但没有车牌凭证时显示） -->
          <div v-if="showVehicleForm" class="vehicle-info-section">
            <h4>车牌信息补充</h4>
            <div class="vehicle-form-section">
              <button class="add-vehicle-btn" @click="addVehicleForm">添加车牌</button>
              <div v-for="(vehicle, index) in vehicleFormList" :key="index" class="vehicle-form-item">
                <div class="vehicle-form-item-header">
                  <span class="vehicle-form-item-title">车牌 {{ index + 1 }}</span>
                  <div class="vehicle-form-item-actions">
                    <el-button v-if="vehicleFormList.length > 1" type="danger" size="mini" @click="removeVehicleForm(index)" plain>
                      <i class="el-icon-delete"></i> 删除
                    </el-button>
                  </div>
                </div>
                <div class="vehicle-form-fields">
                  <div class="form-field-group">
                    <el-form :model="vehicle" :rules="vehicleRules" ref="vehicleForms" label-width="80px">
                      <el-form-item label="车牌号码" prop="plateNumber" required>
                        <el-input v-model="vehicle.plateNumber" placeholder="请输入车牌号码"></el-input>
                      </el-form-item>
                    </el-form>
                  </div>
                  <div class="form-field-group">
                    <div class="plate-color-section">
                      <div class="color-prompt">请选择车牌颜色</div>
                      <div class="color-options">
                        <div 
                          v-for="color in plateColorOptions" 
                          :key="color.value" 
                          class="color-option"
                          :class="{ 'color-option-selected': vehicle.plateColor === color.value }"
                          @click="vehicle.plateColor = color.value"
                        >
                          <span class="color-label" :data-color="color.value">{{ color.label }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 车牌颜色选择（仅在园区系统有人员且有车牌时显示） -->
          <div v-if="!showPersonInfoForm && !showVehicleForm && userPlateList.length > 0" class="plate-color-section">
            <h5>车牌颜色选择</h5>
            <div v-for="(plate, index) in userPlateList" :key="index" class="plate-color-item">
              <div class="plate-info">
                <span class="plate-label">车牌 {{ index + 1 }}：</span>
                <span class="plate-number">{{ plate.number }}</span>
              </div>
              <div class="color-options">
                <div class="color-options">
              <div 
                v-for="color in plateColorOptions" 
                :key="color.value" 
                class="color-option"
                :class="{ 'color-option-selected': plate.color === color.value }"
                @click="plate.color = color.value"
              >
                <span class="color-label" :data-color="color.value">{{ color.label }}</span>
              </div>
            </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="gate-list">
          <div class="gate-list-header">
            <h4>道闸权限管理</h4>
            <div class="batch-actions">
              <el-button size="small" @click="selectAllGates" type="primary" plain>
                <i class="el-icon-check"></i> 一键全选
              </el-button>
              <el-button size="small" @click="clearAllGates" type="info" plain>
                <i class="el-icon-close"></i> 一键取消
              </el-button>
            </div>
          </div>
          <el-checkbox-group v-model="selectedGates">
            <div class="gate-category" v-for="(gates, area) in groupedGates" :key="area">
              <h5>{{ area }}</h5>
              <div class="gate-items">
                <div v-for="gate in gates" :key="gate.id" class="gate-item-wrapper">
                  <div class="gate-package-container">
                    <!-- 园区和套餐统一选择 -->
                    <div class="gate-selection" @click="toggleGateSelection(gate)">
                      <div class="selection-indicator">
                        <i class="el-icon-check" v-if="isGateSelected(gate.id)"></i>
                      </div>
                      <div class="selection-content">
                        <div class="gate-name">{{ gate.name }}</div>
                        <div class="package-info" v-if="getParkPackages(gate.parkId).length > 0">
                          <span class="package-label">套餐：</span>
                          <span class="package-name">{{ getSelectedPackageName(gate.parkId) || '请选择' }}</span>
                        </div>
                      </div>
                    </div>
                    <!-- 套餐选择下拉菜单 -->
                    <el-dropdown
                      v-if="getParkPackages(gate.parkId).length > 0"
                      @command="handlePackageSelect"
                      :hide-on-click="false"
                      class="package-dropdown"
                    >
                      <span class="package-trigger" @click.stop>
                        <i class="el-icon-arrow-down"></i>
                      </span>
                      <el-dropdown-menu slot="dropdown">
                        <el-dropdown-item
                          v-for="pkg in getParkPackages(gate.parkId)"
                          :key="pkg.code"
                          :command="{ parkId: gate.parkId, packageCode: pkg.code }"
                          class="package-menu-item"
                          :class="{ 'package-menu-item-selected': isPackageSelected(gate.parkId, pkg.code) }"
                        >
                          <span class="package-menu-name">{{ pkg.name }}</span>
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </el-dropdown>
                  </div>
                </div>
              </div>
            </div>
          </el-checkbox-group>
        </div>
        

      </div>
      
      <span slot="footer" class="dialog-footer">
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveUserPermissions">保存</el-button>
      </span>
    </el-dialog>
    
    <!-- 注销权限对话框 -->
    <el-dialog
      title="注销权限"
      :visible.sync="cancelPermissionDialogVisible"
      width="50%"
      top="20vh"
      @close="handleCancelDialogClose"
      custom-class="cancel-permission-dialog-custom"
      class="cancel-permission-dialog-wrapper"
    >
      <div class="cancel-permission-dialog">
        <div class="user-info-card">
          <div class="user-info-header">
            <h4 class="section-title">用户信息</h4>
            <div class="user-avatar">
              <i class="el-icon-user"></i>
            </div>
          </div>
          <div class="user-info-content">
            <div class="user-info-item">
              <span class="info-label">姓名：</span>
              <span class="info-value">{{ currentCancelUser.name }}</span>
            </div>
            <div class="user-info-item">
              <span class="info-label">工号：</span>
              <span class="info-value">{{ currentCancelUser.id }}</span>
            </div>
            <div class="user-info-item">
              <span class="info-label">部门：</span>
              <span class="info-value">{{ currentCancelUser.department }}</span>
            </div>
          </div>
        </div>
        
        <div class="park-selection-section">
          <h4 class="section-title">选择要注销权限的园区</h4>
          <div class="park-list-container">
            <el-checkbox-group v-model="selectedCancelParks">
              <el-checkbox 
                v-for="(config, parkId) in this.jieLinkSystemConfigs" 
                :key="parkId"
                :label="parkId"
                :disabled="!isParkAuthorized(parkId)"
                class="park-checkbox-item"
              >
                <div class="park-checkbox-content">
                  <div class="park-name">
                    {{ config.parkName || parkId }}
                    <span v-if="!isParkAuthorized(parkId)" class="no-permission-tag">无权限</span>
                  </div>
                </div>
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </div>
      
      <span slot="footer" class="dialog-footer">
        <el-button size="large" @click="cancelPermissionDialogVisible = false">取消</el-button>
        <el-button 
          size="large" 
          type="danger" 
          @click="confirmCancelPermission"
          :loading="cancelLoading"
        >
          <i class="el-icon-delete"></i> 确认注销
        </el-button>
      </span>
    </el-dialog>
    
    <el-tabs class="permission-tabs" v-model="activeTab">
      <!-- <el-tab-pane label="按道闸管理" name="gate">
        <div class="card-grid">
          <GateCard 
            v-for="gate in filteredGates" 
            :key="gate.id"
            :gate="gate"
            @manage-permission="onManagePermission"
          />
        </div>
      </el-tab-pane> -->
      <el-tab-pane label="按人员管理" name="user">
        <div class="user-management-container">
          <PermissionTable 
            type="user"
            :data="filteredUserPermissions"
            :loading="loading"
            @edit="handleEditUserPermission"
            @cancel-permission="handleCancelPermission"
          />
        </div>
      </el-tab-pane>
      <!-- <el-tab-pane label="按部门管理" name="department">
        <PermissionTable 
          type="department"
          :data="departmentPermissions"
          @edit="handleEditDepartmentPermission"
        />
      </el-tab-pane> -->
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
import jieLinkService from '@/services/jieLinkService'
import jieLinkSystemManager from '@/utils/park-api'
import userDataService from '@/services/user-data-service'
import { parkDataService } from '@/services/park-data-service'

export default {
  name: 'Permission',
  components: {
    ActionBar,
    GateCard,
    PermissionTable
  },
  data() {
    return {
      activeTab: 'user',
      searchQuery: '',
      searchType: 'person-by-name', // 搜索类型：person-by-name-按姓名，person-by-mfid-按工号，vehicle-车牌号
      // 从配置文件获取园区信息，并生成道闸数据
      gates: [],
      // 园区配置数据
      parkConfigs: {},
      // 用户权限数据相关
      userPermissions: [], // 清空硬编码数据，改为动态获取
      loading: false,
      // 编辑对话框相关状态
      editDialogVisible: false,
      currentEditUser: {},
      selectedGates: [],
      selectedPackages: {},
      // 注销权限相关状态
      cancelPermissionDialogVisible: false,
      currentCancelUser: {},
      selectedCancelParks: [],
      cancelLoading: false,
      // 车牌颜色选择相关状态
      userPlateList: [], // 用户车牌列表，每个车牌包含号码和颜色
      plateColorOptions: [
        { value: 'BLUE', label: '蓝' },
        { value: 'GREEN', label: '绿' },
        { value: 'YELLOW', label: '黄' },
        { value: 'BLACK', label: '黑' },
        { value: 'WHITE', label: '白' },
        { value: 'UNKNOW', label: '其他' }
      ],
      // 人员信息表单相关状态
      showPersonInfoForm: false, // 是否显示人员信息表单
      showVehicleForm: false, // 是否显示车牌信息表单
      personInfoForm: {
        mobile: '',
        personNo: '',
        personGender: 0,
        certificateType: '',
        identityNo: '',
        email: '',
        remark: ''
      },
      vehicleFormList: [
        {
          plateNumber: '',
          plateColor: 'BLUE'
        }
      ],
      // 表单验证规则
      personInfoRules: {
        mobile: [
          { required: true, message: '请输入手机号码', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
        ]
      },
      vehicleRules: {
        plateNumber: [
          { required: true, message: '请输入车牌号码', trigger: 'blur' }
        ]
      },

    }
  },
  computed: {
    /**
     * 获取所有园区配置（从后端API获取）
     */
    jieLinkSystemConfigs() {
      return this.parkConfigs || {}
    },
    
    /**
     * 过滤后的用户权限数据（根据搜索查询）
     */
    filteredUserPermissions() {
      if (!this.searchQuery) return this.userPermissions;
      
      const query = this.searchQuery.toLowerCase();
      return this.userPermissions.filter(user => {
        // 安全处理可能为undefined的字段
        const id = user.id || ''
        const name = user.name || ''
        const department = user.department || ''
        const vehicle = user.vehicle || ''
        
        return id.toLowerCase().includes(query) ||
               name.toLowerCase().includes(query) ||
               department.toLowerCase().includes(query) ||
               vehicle.toLowerCase().includes(query)
      });
    },
    
    /**
     * 过滤后的道闸列表（用于兼容旧代码）
     */
    filteredGates() {
      return this.gates
    },
    
    /**
     * 按区域分组的道闸列表
     */
    groupedGates() {
      const grouped = {}
      this.gates.forEach(gate => {
        if (!grouped[gate.area]) {
          grouped[gate.area] = []
        }
        grouped[gate.area].push(gate)
      })
      return grouped
    },
    
    /**
     * 编辑对话框标题
     */
    editDialogTitle() {
      return this.currentEditUser.name ? `编辑 ${this.currentEditUser.name} 的权限` : '编辑权限'
    },
    
    /**
     * 检查当前选择的园区中人员是否存在
     */
    currentParkPersonStatus() {
      const selectedPark = this.getSelectedPark()
      if (!selectedPark || !this.currentEditUser.parkDetails) {
        return { exists: false, hasVehicles: false }
      }
      
      const parkResult = this.currentEditUser.parkDetails[selectedPark.parkId]
      if (!parkResult) {
        return { exists: false, hasVehicles: false }
      }
      
      return {
        exists: parkResult.hasAuthorization,
        hasVehicles: parkResult.vehicles && parkResult.vehicles.length > 0
      }
    }
  },
  async mounted() {
    try {
      await parkDataService.initParkConfigs()
      // 将园区配置存储到组件数据中
      this.parkConfigs = parkDataService.parkConfigs
      console.log('Permission mounted, parkConfigs:', JSON.stringify(this.parkConfigs))
      // 初始化道闸数据
      this.gates = this.generateGatesFromConfig()
    } catch (error) {
      console.error('获取园区配置失败:', error)
    }
  },
  methods: {
    handleCreateGroup() {
      console.log('创建权限组')
    },
    
    onManagePermission(gate) {
      console.log('管理道闸权限:', gate.name)
    },

    handleEditUserPermission(user) {
      this.currentEditUser = { ...user }
      // 模拟已授权的道闸（这里应该从后端获取实际数据）
      // this.selectedGates = this.getUserAuthorizedGates(user)
      // 模拟已授权的套餐（这里应该从后端获取实际数据）
      // this.selectedPackages = this.getUserAuthorizedPackages(user)
      
      // 初始化用户车牌列表 - 从 authorizedParksDetail 中收集不重复的车牌
      let plateNumbers = []
      if (user.authorizedParksDetail && user.authorizedParksDetail.length > 0) {
        // 收集所有园区的车牌并去重
        const allPlates = user.authorizedParksDetail
          .filter(p => p.hasPermission && p.credentialInfoList && p.credentialInfoList.length > 0)
          .flatMap(p => p.credentialInfoList.map(c => c.credentialNo))
        plateNumbers = [...new Set(allPlates)]
      }
      
      // 如果没有从 authorizedParksDetail 获取到车牌，则尝试从 user.vehicle 获取
      if (plateNumbers.length === 0) {
        plateNumbers = user.vehicle ? [user.vehicle] : []
      }
      
      // 将车牌数组转换为对象数组
      this.userPlateList = plateNumbers.map((number, index) => ({
        number: number,
        color: index === 0 ? 'BLUE' : 'BLUE'
      }))
      
      // 重置表单数据
      this.resetPersonInfoForm()
      this.resetVehicleForm()
      
      // 根据人员状态决定是否显示表单
      this.checkAndShowForms()
      
      this.editDialogVisible = true
    },
    
    /**
     * 处理注销权限按钮点击事件
     */
    handleCancelPermission(user) {
      this.currentCancelUser = { ...user }
      this.selectedCancelParks = []
      this.cancelPermissionDialogVisible = true
    },
    
    /**
     * 处理注销权限对话框关闭事件
     */
    handleCancelDialogClose() {
      this.selectedCancelParks = []
      this.currentCancelUser = {}
    },
    
    /**
     * 判断指定园区是否有授权
     * @param {string} parkId - 园区ID
     * @returns {boolean} - 是否有授权
     */
    isParkAuthorized(parkId) {
      const user = this.currentCancelUser
      
      // 情况1：通过authorizedParksDetail检查权限
      if (user.authorizedParksDetail && Array.isArray(user.authorizedParksDetail)) {
        const park = user.authorizedParksDetail.find(p => p.parkId === parkId)
        return park ? park.hasPermission : false
      }
      
      // 情况2：通过parkDetails检查权限
      if (user.parkDetails && typeof user.parkDetails === 'object') {
        const parkDetail = user.parkDetails[parkId]
        return parkDetail ? parkDetail.hasAuthorization : false
      }
      
      // 情况3：通过parkPersonIds检查权限（如果有personId则表示有授权）
      if (user.parkPersonIds && typeof user.parkPersonIds === 'object') {
        return !!user.parkPersonIds[parkId]
      }
      
      // 默认情况：无权限
      return false
    },
    
    /**
     * 确认注销权限
     */
    async confirmCancelPermission() {
      if (this.selectedCancelParks.length === 0) {
        this.$message.warning('请选择要注销权限的园区')
        return
      }
      
      // 二次确认
      this.$confirm('确定要注销所选园区的权限吗？此操作不可撤销。', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        this.cancelLoading = true
        
        try {
          // 遍历所有选中的园区，分别发送注销请求
          const results = []
          
          for (const parkId of this.selectedCancelParks) {
            try {
              // 获取该用户在当前园区的personId
              const personId = this.currentCancelUser.parkPersonIds?.[parkId] || this.currentCancelUser.personId
              
              if (!personId) {
                throw new Error(`用户在园区 ${parkId} 中没有对应的personId`)
              }
              
              // 调用删除人事资料接口
              await jieLinkService.deletePerson(parkId, personId)
              
              results.push({
                parkId,
                success: true,
                message: '注销成功'
              })
            } catch (error) {
              console.error(`园区 ${parkId} 注销权限失败:`, error)
              results.push({
                parkId,
                success: false,
                message: error.message
              })
            }
          }
          
          // 统计结果
          const successCount = results.filter(r => r.success).length
          const failCount = results.filter(r => !r.success).length
          
          // 显示结果反馈
          if (failCount === 0) {
            this.$message.success(`成功注销 ${successCount} 个园区的权限`)
          } else {
            this.$message.warning(`成功注销 ${successCount} 个园区的权限，${failCount} 个园区注销失败`)
          }
          
          // 关闭对话框
          this.cancelPermissionDialogVisible = false
          
          // 刷新当前搜索结果
          if (this.searchQuery.trim()) {
            await this.loadUserPermissions()
          }
          
        } catch (error) {
          console.error('注销权限失败:', error)
          this.$message.error('注销权限失败，请重试')
        } finally {
          this.cancelLoading = false
        }
      }).catch(() => {
        // 用户取消操作
        this.$message.info('已取消注销操作')
      })
    },
    
    /**
     * 检查人员状态并显示相应表单
     */
    checkAndShowForms() {
      // 检查当前选择的园区中人员状态
      const selectedPark = this.getSelectedPark()
      
      // 如果没有选择园区，尝试获取第一个园区信息
      if (!selectedPark) {
        // 获取所有园区信息
        const allParks = Object.keys(this.jieLinkSystemConfigs).map(parkId => ({
          id: parkId,
          parkId: parkId,
          name: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
          config: this.jieLinkSystemConfigs[parkId]
        }))
        
        if (allParks.length > 0) {
          // 使用第一个园区作为默认选择
          const firstPark = allParks[0]
          
          // 检查该园区中的人员状态
          if (this.currentEditUser.parkDetails && this.currentEditUser.parkDetails[firstPark.parkId]) {
            const parkResult = this.currentEditUser.parkDetails[firstPark.parkId]
            
            // 如果人员在园区系统中不存在，显示人员信息表单和车牌信息表单
            if (!parkResult.hasAuthorization) {
              this.showPersonInfoForm = true
              this.showVehicleForm = true
            }
            
            // 如果人员存在但没有车牌凭证，显示车牌信息表单
            if (parkResult.hasAuthorization && (!parkResult.vehicles || parkResult.vehicles.length === 0)) {
              this.showVehicleForm = true
            }
          }
        }
        return
      }
      
      if (!this.currentEditUser.parkDetails) {
        return
      }
      
      const parkResult = this.currentEditUser.parkDetails[selectedPark.parkId]
      if (!parkResult) {
        return
      }
      
      // 如果人员在园区系统中不存在，显示人员信息表单和车牌信息表单
      if (!parkResult.hasAuthorization) {
        this.showPersonInfoForm = true
        this.showVehicleForm = true
      }
      
      // 如果人员存在但没有车牌凭证，显示车牌信息表单
      if (parkResult.hasAuthorization && (!parkResult.vehicles || parkResult.vehicles.length === 0)) {
        this.showVehicleForm = true
      }
    },
    
    /**
     * 加载用户权限数据（按需搜索）
     */
    async loadUserPermissions() {
      this.loading = true
      try {
        // 使用真实API调用 - 按需搜索模式
        if (this.searchQuery) {
          // 有搜索关键词时，按搜索类型调用不同的API
          if (this.searchType === 'person-by-mfid') {
            // 按工号搜索人员
            await this.searchPersonByMfIdData()
          } else if (this.searchType === 'person-by-name') {
            // 按姓名搜索人员
            await this.searchPersonByNameData()
          } else if (this.searchType === 'vehicle') {
            // 搜索车牌号：直接查询各园区的车牌凭证
            await this.searchVehicleData()
          }
        } else {
          // 没有搜索关键词时，显示空数据
          this.userPermissions = []
        }
        
      } catch (error) {
        console.error('加载用户数据失败:', error)
        this.$message.error('加载用户数据失败')
      } finally {
        this.loading = false
      }
    },

    /**
     * 处理搜索查询变化
     */
    handleSearchQueryChange(query, searchType) {
      this.searchQuery = query
      this.searchType = searchType || 'person-by-name'
      this.loadUserPermissions()
    },
    
    /**
     * 处理搜索类型变化
     */
    handleSearchTypeChange(searchType) {
      this.searchType = searchType
      this.searchQuery = '' // 切换搜索类型时清空搜索框
      this.userPermissions = [] // 清空当前显示的数据
    },

    /**
     * 按工号搜索人员信息
     * @param {string} mfId - 工号（5位数字）
     * @returns {Promise<Array>} 人员信息列表
     */
    async searchPersonByMfId(mfId) {
      try {
        // 直接调用按工号搜索的API
        const matchedUsers = await userDataService.getPersonByMfId(mfId)
        
        if (matchedUsers.length > 0) {
          return matchedUsers
        }
        
        // 如果没有找到，返回空数组
        return []
      } catch (error) {
        console.error('按工号搜索人员失败:', error)
        return []
      }
    },

    /**
     * 搜索人员数据（按工号）
     */
    async searchPersonByMfIdData() {
      try {
        const searchQuery = this.searchQuery.trim()
        
        // 按工号搜索
        const personList = await this.searchPersonByMfId(searchQuery)
        
        // 检查返回的人员数据是否为空数组
        if (!Array.isArray(personList) || personList.length === 0) {
          this.userPermissions = []
          this.$message.warning('未找到相关人员信息')
          return
        }

        // 为每个人员查询各园区的车牌凭证
        const allCredentials = []
        
        for (const personInfo of personList) {
          try {
            // 查询该人员在各园区的车牌凭证
            const parkResults = await this.queryVehicleCredentialsByPerson(personInfo)
            
            // 获取所有园区信息
            const allParks = Object.keys(this.jieLinkSystemConfigs).map(parkId => ({
              parkId,
              parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
              hasPermission: false // 默认没有权限
            }))
            
            // 统计有授权的园区和车辆
            const authorizedParks = []
            const allVehicles = []
            let hasAnyAuthorization = false
            let hasDuplicateNames = false
            
            // 遍历所有园区，统计授权情况
            Object.entries(parkResults).forEach(([parkId, result]) => {
              const parkIndex = allParks.findIndex(park => park.parkId === parkId)
              if (parkIndex !== -1) {
                console.log(`园区 ${parkId} 展示逻辑: hasAuthorization=${result.hasAuthorization}, vehicles.length=${result.vehicles.length}`)
                if (result.hasAuthorization) {
                  hasAnyAuthorization = true
                  allParks[parkIndex].hasPermission = true
                  authorizedParks.push(result.parkName)
                  result.vehicles.forEach(vehicle => {
                    allVehicles.push(vehicle.plateNumber)
                  })
                }
              }
              if (result.hasDuplicateNames) {
                hasDuplicateNames = true
              }
            })
            
            // 从园区道闸系统获取每个园区对应的personId
            const parkPersonIds = {}
            for (const parkId in parkResults) {
              if (parkResults[parkId].hasAuthorization && parkResults[parkId].personList?.length > 0) {
                // 为每个园区单独存储对应的personId
                parkPersonIds[parkId] = parkResults[parkId].personList[0].personId || ''
              }
            }
            
            // 构建授权园区显示文本（每个园区单独一行，有权限的用✅，无权限的用❌）
            const authorizedParksText = allParks.map(park => {
              if (park.hasPermission) {
                return `${park.parkName} ✅`
              } else {
                return `${park.parkName} ❌`
              }
            }).join('<br>')
            
            // 构建授权园区详细信息（用于显示完整信息）
            const authorizedParksDetail = allParks.map(park => {
              const vehicles = parkResults[park.parkId]?.vehicles || []
              return {
                parkId: park.parkId,
                parkName: park.parkName,
                hasPermission: park.hasPermission,
                credentialInfoList: vehicles.map(v => ({
                  credentialNo: v.plateNumber,
                  credentialType: v.plateColor,
                  status: v.vehicleStatus
                })),
                // 添加该园区对应的personId
                personId: parkPersonIds[park.parkId] || ''
              }
            })
            
            // 生成授权车辆显示文本
            let vehicleDisplayText = '无'
            if (allVehicles.length > 0) {
              vehicleDisplayText = allVehicles.join('、')
            }
            
            // 添加人员数据到表格
            allCredentials.push({
              id: personInfo.mfId,
              name: personInfo.name,
              department: personInfo.department,
              empStatus: personInfo.empStatusNmNew, // 员工状态
              vehicle: vehicleDisplayText, // 显示所有授权车辆，无则显示"无"
              parkName: authorizedParksText, // 显示所有园区及权限状态
              authorizedParks: authorizedParksText, // 兼容原有字段
              authorizedParksDetail: authorizedParksDetail, // 详细权限信息
              authorizedGates: authorizedParks.length, // 授权园区数量
              status: hasAnyAuthorization ? '有效' : '未授权',
              hasDuplicateNames: hasDuplicateNames,
              // 存储详细的园区授权信息，供后续使用
              parkDetails: parkResults,
              // 存储每个园区对应的personId，用于后续权限操作
              parkPersonIds: parkPersonIds
            })
            
          } catch (error) {
            console.error(`查询人员 ${personInfo.name} 的车牌凭证失败:`, error)
            // 查询失败时显示人员基本信息
            allCredentials.push({
              id: personInfo.mfId,
              name: personInfo.name,
              department: personInfo.department,
              empStatus: personInfo.empStatusNmNew, // 员工状态
              vehicle: '查询失败',
              parkName: '查询失败',
              authorizedParks: '查询失败',
              authorizedGates: 0,
              status: '查询失败',
              hasDuplicateNames: false
            })
          }
        }
        
        // 设置最终的用户权限数据
        this.userPermissions = allCredentials

        console.log('组合后的数据（按工号）:', this.userPermissions)
        console.log('filteredUserPermissions（按工号）:', this.filteredUserPermissions)
        
      } catch (error) {
        console.error('搜索人员数据（按工号）失败:', error)
        this.$message.error('搜索人员数据（按工号）失败')
        this.userPermissions = []
      }
    },

    /**
     * 搜索人员数据（按姓名）
     */
    async searchPersonByNameData() {
      try {
        // 确保园区配置已加载
        console.log('搜索前检查 parkConfigs:', JSON.stringify(this.parkConfigs))
        if (Object.keys(this.parkConfigs).length === 0) {
          await parkDataService.initParkConfigs()
          this.parkConfigs = parkDataService.parkConfigs
          console.log('initParkConfigs 后 parkConfigs:', JSON.stringify(this.parkConfigs))
        }
        
        const searchQuery = this.searchQuery.trim()
        
        // 按姓名搜索
        const personList = await userDataService.getPersonByName(searchQuery)
        
        // 检查返回的人员数据是否为空数组
        if (!Array.isArray(personList) || personList.length === 0) {
          this.userPermissions = []
          // this.$message.warning('未找到相关人员信息')
          return
        }

        console.log('步骤1（按姓名）、公司数据库返回的人员数据（按姓名）:', personList)

        // 为每个人员查询各园区的车牌凭证
        const allCredentials = []
        
        for (const personInfo of personList) {
          try {
            // 查询该人员在各园区的车牌凭证
            const parkResults = await this.queryVehicleCredentialsByPerson(personInfo)

            console.log(`步骤3（按姓名）、查询 ${personInfo.name} 的各园区车牌凭证结果:`, parkResults)
            
            // 获取所有园区信息
            const allParks = Object.keys(this.jieLinkSystemConfigs).map(parkId => ({
              parkId,
              parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
              hasPermission: false // 默认没有权限
            }))
            
            // 统计有授权的园区和车辆
            const authorizedParks = []
            const allVehicles = []
            let hasAnyAuthorization = false
            let hasDuplicateNames = false
            
            // 遍历所有园区，统计授权情况
            Object.entries(parkResults).forEach(([parkId, result]) => {
              const parkIndex = allParks.findIndex(park => park.parkId === parkId)
              if (parkIndex !== -1) {
                if (result.hasAuthorization && result.vehicles.length > 0) {
                  hasAnyAuthorization = true
                  allParks[parkIndex].hasPermission = true
                  authorizedParks.push(result.parkName)
                  result.vehicles.forEach(vehicle => {
                    allVehicles.push(vehicle.plateNumber)
                  })
                }
              }
              if (result.hasDuplicateNames) {
                hasDuplicateNames = true
              }
            })
            
            // 从园区道闸系统获取每个园区对应的personId
            const parkPersonIds = {}
            for (const parkId in parkResults) {
              if (parkResults[parkId].hasAuthorization && parkResults[parkId].personList?.length > 0) {
                // 为每个园区单独存储对应的personId
                parkPersonIds[parkId] = parkResults[parkId].personList[0].personId || ''
              }
            }
            
            // 构建授权园区显示文本（每个园区单独一行，有权限的用✅，无权限的用❌）
            const authorizedParksText = allParks.map(park => {
              if (park.hasPermission) {
                return `${park.parkName} ✅`
              } else {
                return `${park.parkName} ❌`
              }
            }).join('<br>')
            
            // 构建授权园区详细信息（用于显示完整信息）
            const authorizedParksDetail = allParks.map(park => {
              const vehicles = parkResults[park.parkId]?.vehicles || []
              return {
                parkId: park.parkId,
                parkName: park.parkName,
                hasPermission: park.hasPermission,
                credentialInfoList: vehicles.map(v => ({
                  credentialNo: v.plateNumber,
                  credentialType: v.plateColor,
                  status: v.vehicleStatus
                })),
                // 添加该园区对应的personId
                personId: parkPersonIds[park.parkId] || ''
              }
            })
            
            // 生成授权车辆显示文本
            let vehicleDisplayText = '无'
            if (allVehicles.length > 0) {
              vehicleDisplayText = allVehicles.join('、')
            }
            
            // 添加人员数据到表格
            allCredentials.push({
              id: personInfo.mfId,
              name: personInfo.name,
              department: personInfo.department,
              empStatus: personInfo.empStatusNmNew, // 员工状态
              vehicle: vehicleDisplayText, // 显示所有授权车辆，无则显示"无"
              parkName: authorizedParksText, // 显示所有园区及权限状态
              authorizedParks: authorizedParksText, // 兼容原有字段
              authorizedParksDetail: authorizedParksDetail, // 详细权限信息
              authorizedGates: authorizedParks.length, // 授权园区数量
              status: hasAnyAuthorization ? '有效' : '未授权',
              hasDuplicateNames: hasDuplicateNames,
              // 存储详细的园区授权信息，供后续使用
              parkDetails: parkResults,
              // 存储每个园区对应的personId，用于后续权限操作
              parkPersonIds: parkPersonIds
            })
            
          } catch (error) {
            console.error(`查询人员 ${personInfo.name} 的车牌凭证失败:`, error)
            // 查询失败时显示人员基本信息
            allCredentials.push({
              id: personInfo.mfId,
              name: personInfo.name,
              department: personInfo.department,
              empStatus: personInfo.empStatusNmNew, // 员工状态
              vehicle: '查询失败',
              parkName: '查询失败',
              authorizedParks: '查询失败',
              authorizedGates: 0,
              status: '查询失败',
              hasDuplicateNames: false
            })
          }
        }
        
        // 设置最终的用户权限数据
        this.userPermissions = allCredentials

        console.log('组合后的数据（按姓名）:', this.userPermissions)
      } catch (error) {
        console.error('搜索人员数据（按姓名）失败:', error)
        this.$message.error('搜索人员数据（按姓名）失败')
        this.userPermissions = []
      }
    },

    /**
     * 搜索车牌数据
     */
    async searchVehicleData() {
      try {
        // 查询车牌对应的凭证信息
        const vehicleCredentials = await this.queryVehicleCredentialsByPlate(this.searchQuery)
        if (!vehicleCredentials || vehicleCredentials.length === 0) {
          this.userPermissions = []
          this.$message.warning('未查询到该车牌对应的凭证信息')
          return
        }

        // 按人员姓名分组，处理同一人员在多个园区的情况
        const personMap = new Map()
        
        for (const credential of vehicleCredentials) {
          if (credential.personName) {
            const personKey = credential.personName
            
            if (!personMap.has(personKey)) {
              personMap.set(personKey, {
                credentials: [],
                personInfo: null
              })
            }
            
            personMap.get(personKey).credentials.push(credential)
          }
        }

        // 获取人员信息并构建结果数据
        const resultData = []
        
        for (const [personName, personData] of personMap) {
          try {
            // 根据人员姓名进行精确搜索
            const personList = await userDataService.getPersonByName(personName, { exactMatch: true })
            
            let personInfo = null
            if (personList && personList.length > 0) {
              personInfo = personList[0] // 精确搜索应该只返回一条记录
              console.log(`精确搜索到人员信息:`, personInfo)
            } else {
              console.warn(`精确搜索未找到人员 ${personName}，使用凭证信息`)
              // 使用第一个凭证中的信息作为基础
              const firstCredential = personData.credentials[0]
              personInfo = {
                mfId: firstCredential.personId,
                name: firstCredential.personName,
                department: '未知部门'
              }
            }
            
            // 获取所有园区信息
            const allParks = Object.keys(this.jieLinkSystemConfigs).map(parkId => ({
              parkId,
              parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
              hasPermission: false // 默认没有权限
            }))
            
            // 标记有权限的园区
            personData.credentials.forEach(credential => {
              const parkIndex = allParks.findIndex(park => park.parkId === credential.parkId)
              if (parkIndex !== -1) {
                allParks[parkIndex].hasPermission = true
                if (!allParks[parkIndex].credentialInfoList) {
                  allParks[parkIndex].credentialInfoList = []
                }
                allParks[parkIndex].credentialInfoList.push({
                  credentialNo: credential.credentialNo,
                  credentialType: credential.credentialType,
                  status: credential.status,
                  issueTime: credential.issueTime
                })
              }
            })
            
            // 构建授权园区显示文本（每个园区单独一行，有权限的用✅，无权限的用❌）
            const authorizedParksText = allParks.map(park => {
              if (park.hasPermission) {
                return `${park.parkName} ✅`
              } else {
                return `${park.parkName} ❌`
              }
            }).join('<br>')
            
            // 构建授权园区详细信息（用于显示完整信息）
            const authorizedParksDetail = allParks.map(park => ({
              parkId: park.parkId,
              parkName: park.parkName,
              hasPermission: park.hasPermission,
              credentialInfoList: park.credentialInfoList || []
            }))
            
            resultData.push({
              id: personInfo.mfId,
              name: personInfo.name,
              department: personInfo.department || '未知部门',
              empStatus: personInfo.empStatusNmNew, // 员工状态
              vehicle: personData.credentials[0].credentialNo, // 显示车牌号
              authorizedGates: 0, // 需要从后端获取实际值
              status: '有效',
              // 授权园区信息
              parkName: authorizedParksText, // 用于表格显示的文本
              authorizedParksDetail: authorizedParksDetail, // 详细的园区权限信息
              // 其他信息
              mobile: personData.credentials[0].mobile || '',
              // 统计有权限的园区数量
              authorizedParkCount: personData.credentials.length,
              // 保存从园区道闸系统获取的personId，用于后续权限操作
              personId: personData.credentials[0].personId || ''
            })
            
          } catch (personError) {
            console.error(`处理人员 ${personName} 信息失败:`, personError)
            // 处理失败时使用基础信息
            const firstCredential = personData.credentials[0]
            
            // 构建基础园区信息
            const allParks = Object.keys(this.jieLinkSystemConfigs).map(parkId => ({
              parkId,
              parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
              hasPermission: parkId === firstCredential.parkId
            }))
            
            const authorizedParksText = allParks.map(park => {
              if (park.hasPermission) {
                return `${park.parkName} ✓`
              } else {
                return `${park.parkName} ✗`
              }
            }).join(' | ')
            
            resultData.push({
              id: firstCredential.personId,
              name: firstCredential.personName,
              department: '未知部门',
              empStatus: '', // 精确匹配失败，无法获取员工状态
              vehicle: firstCredential.credentialNo,
              authorizedGates: 0,
              status: '有效',
              parkName: authorizedParksText,
              authorizedParksDetail: allParks,
              mobile: firstCredential.mobile || '',
              authorizedParkCount: personData.credentials.length,
              // 保存捷顺API返回的personId，用于后续权限操作
              personId: firstCredential.personId || ''
            })
          }
        }

        this.userPermissions = resultData
        console.log('车牌搜索最终结果:', resultData)
        
      } catch (error) {
        console.error('搜索车牌数据失败:', error)
        this.$message.error('搜索车牌数据失败')
        this.userPermissions = []
      }
    },

    /**
     * 获取指定园区的套餐列表
     */
    getParkPackages(parkId) {
      const config = this.jieLinkSystemConfigs[parkId]
      return config?.packages || []
    },

    /**
     * 获取园区的已选套餐代码列表
     */
    getSelectedPackageCodes(parkId) {
      return this.selectedPackages[parkId] || []
    },

    /**
     * 检查指定园区的套餐是否已选中
     */
    isPackageSelected(parkId, packageCode) {
      const parkPackages = this.getSelectedPackageCodes(parkId)
      return parkPackages.includes(packageCode)
    },

    /**
     * 添加套餐选择
     */
    addPackageSelection(parkId, packageCode) {
      if (!this.selectedPackages[parkId]) {
        this.selectedPackages[parkId] = []
      }
      const parkPackages = this.selectedPackages[parkId]
      if (!parkPackages.includes(packageCode)) {
        parkPackages.push(packageCode)
      }
    },

    /**
     * 移除指定园区的套餐选择
     */
    removePackageSelection(parkId, packageCode) {
      const parkPackages = this.selectedPackages[parkId]
      if (parkPackages) {
        const index = parkPackages.indexOf(packageCode)
        if (index > -1) {
          parkPackages.splice(index, 1)
        }
        if (parkPackages.length === 0) {
          this.$delete(this.selectedPackages, parkId)
        }
      }
    },

    /**
     * 清空指定园区的所有套餐选择
     */
    clearParkPackages(parkId) {
      this.$delete(this.selectedPackages, parkId)
    },

    /**
     * 清空所有套餐选择
     */
    clearAllPackageSelections() {
      this.selectedPackages = {}
    },

    /**
     * 获取园区已选套餐名称
     */
    getSelectedPackageName(parkId) {
      const parkPackages = this.getParkPackages(parkId)
      const selectedCodes = this.getSelectedPackageCodes(parkId)
      if (selectedCodes.length === 0) return '选择套餐'
      const selectedPackage = parkPackages.find(pkg =>
        selectedCodes.includes(pkg.code)
      )
      return selectedPackage ? selectedPackage.name : '选择套餐'
    },

    /**
     * 切换园区选择状态
     */
    toggleGateSelection(gate) {
      const isSelected = this.selectedGates.includes(gate.id)

      if (isSelected) {
        const index = this.selectedGates.indexOf(gate.id)
        this.selectedGates.splice(index, 1)
        this.clearParkPackages(gate.parkId)
      } else {
        this.selectedGates.push(gate.id)
        const parkPackages = this.getParkPackages(gate.parkId)
        if (parkPackages.length > 0) {
          this.addPackageSelection(gate.parkId, parkPackages[0].code)
        }
      }
    },
    
    /**
     * 检查园区是否被选中
     */
    isGateSelected(gateId) {
      return this.selectedGates.includes(gateId)
    },
    
    /**
     * 处理套餐选择（单选）
     */
    handlePackageSelect(command) {
      const { parkId, packageCode } = command
      const parkPackages = this.getParkPackages(parkId)
      const isCurrentlySelected = this.isPackageSelected(parkId, packageCode)

      if (isCurrentlySelected) {
        this.removePackageSelection(parkId, packageCode)
        if (this.getSelectedPackageCodes(parkId).length === 0) {
          const parkGates = this.filteredGates.filter(gate => gate.parkId === parkId)
          parkGates.forEach(gate => {
            const gateIndex = this.selectedGates.indexOf(gate.id)
            if (gateIndex > -1) {
              this.selectedGates.splice(gateIndex, 1)
            }
          })
        }
      } else {
        parkPackages.forEach(pkg => {
          this.removePackageSelection(parkId, pkg.code)
        })
        this.addPackageSelection(parkId, packageCode)
        const currentGate = this.filteredGates.find(gate => gate.parkId === parkId)
        if (currentGate && !this.selectedGates.includes(currentGate.id)) {
          this.selectedGates.push(currentGate.id)
        }
      }
    },
    
    /**
     * 获取用户已授权的道闸列表
     * 这里模拟数据，实际应该从后端API获取
     */
    getUserAuthorizedGates(user) {
      // 模拟逻辑：根据用户姓名生成一些随机的已授权道闸
      const authorizedGateIds = []
      const gateCount = Math.min(user.authorizedGates || 3, this.gates.length)
      
      for (let i = 0; i < gateCount; i++) {
        const randomGateId = Math.floor(Math.random() * this.gates.length) + 1
        if (!authorizedGateIds.includes(randomGateId)) {
          authorizedGateIds.push(randomGateId)
        }
      }
      
      return authorizedGateIds
    },
    
    /**
     * 获取用户已授权的套餐列表
     * 这里模拟数据，实际应该从后端API获取
     */
    getUserAuthorizedPackages(user) {
      // 模拟逻辑：根据用户姓名生成一些随机的已授权套餐
      const authorizedPackageCodes = []
      const allPackages = this.getAllPackages()
      const packageCount = Math.min(2, allPackages.length) // 默认授权2个套餐
      
      for (let i = 0; i < packageCount; i++) {
        const randomPackage = allPackages[Math.floor(Math.random() * allPackages.length)]
        if (randomPackage && !authorizedPackageCodes.includes(randomPackage.code)) {
          authorizedPackageCodes.push(randomPackage.code)
        }
      }
      
      return authorizedPackageCodes
    },

    /**
     * 解析用户车牌号码列表
     * @param {Object} user - 用户信息
     * @returns {Array} 车牌列表，每个包含号码和颜色
     */
    parseUserPlateNumbers(user) {
      // 从用户信息中获取车牌号码
      const vehicle = user.vehicle || user.licensePlate || ''
      
      if (!vehicle) {
        // 如果没有车牌，返回空数组
        return []
      }
      
      // 支持多种分隔符：逗号、顿号、分号、空格等
      const separators = /[,，;；、\s]+/
      
      let plateNumbers = []
      
      // 如果包含分隔符，则分割为多个车牌
      if (separators.test(vehicle)) {
        plateNumbers = vehicle.split(separators).map(plate => plate.trim()).filter(plate => plate)
      } else {
        // 单个车牌
        plateNumbers = [vehicle]
      }
      
      // 为每个车牌创建对象，包含号码和颜色
      return plateNumbers.map((number, index) => ({
        number: number,
        color: index === 0 ? 'BLUE' : 'BLUE' // 默认第一个车牌蓝色，其他也默认蓝色
      }))
    },

    /**
     * 通过车牌凭证查询人员信息（调用捷顺API 5.5.10接口）
     * 需要遍历所有园区进行查询，因为车牌可能只在某个园区内注册
     * @param {string} plateNo - 车牌号码
     * @returns {Promise<Array>} 凭证信息列表，包含人员信息
     */
    async queryVehicleCredentialsByPlate(plateNo) {
      try {
        if (!plateNo || plateNo.trim() === '') {
          console.warn('车牌号码为空，无法查询凭证信息')
          return []
        }

        const credentials = []
        const parkIds = Object.keys(this.jieLinkSystemConfigs)
        
        // 遍历所有园区进行查询
        for (const parkId of parkIds) {
          try {
            console.log(`正在查询园区 ${parkId} 的车牌凭证:`, plateNo)
            
            // 调用捷顺API 5.5.10接口：查询所有凭证信息（通过凭证号码筛选）
            const response = await jieLinkService.getVoucherList(parkId, plateNo.trim(), 1, 100)

            console.log(`园区 ${parkId} 查询车牌凭证响应:`, response)

            if (response.code === '0' && response.data) {
              const resultData = response.data
              
              // 检查是否有凭证列表数据
              if (resultData.voucherList && Array.isArray(resultData.voucherList)) {
                // 遍历凭证列表，提取匹配的凭证信息
                for (const voucherData of resultData.voucherList) {
                  // 验证返回的数据结构
                  if (voucherData.voucherNo && voucherData.personName) {
                    credentials.push({
                      parkId: parkId,
                      parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
                      credentialNo: voucherData.voucherNo,
                      credentialType: voucherData.voucherType,
                      personId: voucherData.personNo,
                      personName: voucherData.personName,
                      mobile: voucherData.mobile || '',
                      status: voucherData.voucherstatus,
                      issueTime: voucherData.isusseTime
                    })
                    
                    console.log(`园区 ${parkId} 查询到车牌凭证:`, voucherData)
                  }
                }
              }
              
              // 如果没有查询到结果，记录日志
              if (resultData.totalCount === 0) {
                console.log(`园区 ${parkId} 未查询到车牌 ${plateNo} 的凭证信息`)
              }
            } else {
              console.log(`园区 ${parkId} 查询凭证信息API返回异常:`, response)
            }
          } catch (error) {
            console.error(`查询园区 ${parkId} 的车牌凭证失败:`, error)
            // 单个园区查询失败不影响其他园区的查询
          }
        }

        // 处理重复数据：同一园区、同一车牌、同一人员姓名时，只保留issueTime最近的那条记录
        const filteredCredentials = this.filterDuplicateCredentials(credentials)
        
        console.log('车牌凭证查询结果:', filteredCredentials)
        return filteredCredentials
        
      } catch (error) {
        console.error('查询车牌凭证信息失败:', error)
        this.$message.error('查询车牌凭证信息失败')
        return []
      }
    },

    /**
     * 过滤重复的凭证数据
     * 同一园区、同一车牌、同一人员姓名时，只保留issueTime最近的那条记录
     * @param {Array} credentials - 原始凭证数据列表
     * @returns {Array} 过滤后的凭证数据列表
     */
    filterDuplicateCredentials(credentials) {
      if (!credentials || credentials.length === 0) {
        return []
      }

      // 使用Map来存储每个唯一组合的最新记录
      const credentialMap = new Map()
      
      credentials.forEach(credential => {
        // 创建唯一键：园区ID + 车牌号 + 人员姓名
        const key = `${credential.parkId}_${credential.credentialNo}_${credential.personName}`
        
        const existingCredential = credentialMap.get(key)
        
        if (!existingCredential) {
          // 如果不存在相同组合的记录，直接添加
          credentialMap.set(key, credential)
        } else {
          // 如果已存在相同组合的记录，比较issueTime，保留较新的记录
          const existingTime = new Date(existingCredential.issueTime)
          const currentTime = new Date(credential.issueTime)
          
          if (currentTime > existingTime) {
            credentialMap.set(key, credential)
            console.log(`更新记录：园区 ${credential.parkId} 车牌 ${credential.credentialNo} 人员 ${credential.personName}，使用较新的issueTime：${credential.issueTime}`)
          }
        }
      })
      
      // 将Map转换回数组
      const filteredCredentials = Array.from(credentialMap.values())
      
      return filteredCredentials
    },

    /**
     * 查询人员在园区道闸系统的车牌凭证信息
     * 该方法从园区道闸系统数据库获取人员信息，包括personId和车牌信息
     * @param {Object} personInfo - 人员基本信息（来自公司人员数据库）
     * @returns {Object} 园区授权查询结果
     */
    async queryVehicleCredentialsByPerson(personInfo) {
      try {
        // 获取所有园区配置
        const parkIds = Object.keys(this.jieLinkSystemConfigs)
        
        // 存储每个园区的查询结果
        const parkResults = {}
        
        // 遍历所有园区，查询该人员在每个园区的车牌凭证
        for (const parkId of parkIds) {
          try {
            // 调用捷顺API 5.5.1接口查询人员信息
            // compareRule参数需要是字符串格式的JSON，例如：'{"personName":"张三"}'
            const compareRule = JSON.stringify({personName: personInfo.name})
            const response = await jieLinkService.getPersonList(parkId, 1, 100, compareRule)
            
            if (response.code === '0') {
              let personList = response.data?.personList || []

              // 检查姓名一致性：园区道闸系统使用模糊查询，需要验证返回人员姓名是否与查询姓名一致
              if (personList.length > 0) {
                // 过滤掉姓名不一致的人员（园区系统可能返回相似但不完全匹配的人员）
                const matchedPersons = personList.filter(person => 
                  person.personName === personInfo.name
                )
                
                if (matchedPersons.length > 0) {
                  console.log(`找到 ${matchedPersons.length} 个姓名完全匹配的人员`)
                  
                  // 处理重名人员：只保留完全匹配的人员，过滤掉带数字后缀的重名人员
                  if (matchedPersons.length > 1) {
                    console.warn(`园区 ${parkId} 中存在重名人员，将过滤掉带数字后缀的人员`)
                    
                    // 过滤逻辑：只保留完全匹配的人员名称
                    const exactMatchPersons = matchedPersons.filter(person => 
                      person.personName === personInfo.name
                    )
                    
                    if (exactMatchPersons.length > 0) {
                      console.log(`过滤后保留完全匹配的人员:`, exactMatchPersons)
                      personList = exactMatchPersons
                    } else {
                      // 如果没有完全匹配的人员，保留第一个结果
                      console.warn(`没有找到完全匹配的人员，将使用第一个结果:`, matchedPersons[0])
                      personList = [matchedPersons[0]]
                    }
                  } else {
                    // 只有一个匹配人员，直接使用
                    personList = matchedPersons
                  }
                } else {
                  // 没有找到姓名匹配的人员，说明查询结果不匹配
                  console.warn(`园区 ${parkId} 查询结果不匹配：查询姓名"${personInfo.name}"，返回人员姓名与查询不一致`)
                  personList = []
                }
              }
              
              // 提取该人员的车牌信息
              const vehicles = []
              personList.forEach(person => {
                if (person.vehicleList) {
                  person.vehicleList.forEach(vehicle => {
                    if (vehicle.plateNumber) {
                      vehicles.push({
                        plateNumber: vehicle.plateNumber,
                        plateColor: vehicle.plateColor || '未知',
                        vehicleBrand: vehicle.vehicleBrand || '未知',
                        vehicleColor: vehicle.vehicleColor || '未知',
                        vehicleStatus: vehicle.vehicleStatus || 1
                      })
                    }
                  })
                }
              })
              
              // 存储该园区的查询结果
              // 有授权的条件：找到人员且该人员有车牌凭证
              const hasAuth = personList.length > 0 && vehicles.length > 0
              
              parkResults[parkId] = {
                hasAuthorization: hasAuth,
                hasDuplicateNames: personList.length > 1,
                vehicles: vehicles,
                parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
                personList: personList // 存储完整的人员列表，包含personId
              }
            } else {
              // API返回错误，该园区无授权
              parkResults[parkId] = {
                hasAuthorization: false,
                hasDuplicateNames: false,
                vehicles: [],
                parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId
              }
            }
          } catch (parkError) {
            console.warn(`步骤3（按姓名）、查询园区 ${parkId} 的人员车牌凭证失败:`, parkError)
            // 查询失败，该园区无授权
            parkResults[parkId] = {
              hasAuthorization: false,
              hasDuplicateNames: false,
              vehicles: [],
              parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
              error: true
            }
          }
        }
        
        return parkResults
        
      } catch (error) {
        console.error('查询人员车牌凭证失败:', error)
        // 发生错误时返回空对象
        const emptyResults = {}
        Object.keys(this.jieLinkSystemConfigs).forEach(parkId => {
          emptyResults[parkId] = {
            hasAuthorization: false,
            hasDuplicateNames: false,
            vehicles: [],
            parkName: this.jieLinkSystemConfigs[parkId]?.parkName || parkId,
            error: true
          }
        })
        return emptyResults
      }
    },
    
    /**
     * 获取所有套餐数据
     */
    getAllPackages() {
      const allPackages = []
      Object.entries(this.jieLinkSystemConfigs).forEach(([parkId, config]) => {
        if (config.packages && config.packages.length > 0) {
          allPackages.push(...config.packages)
        }
      })
      return allPackages
    },
    
    /**
     * 保存用户权限
     */
    async saveUserPermissions() {
      try {

        // 更新用户权限数据
        const userIndex = this.userPermissions.findIndex(u => u.name === this.currentEditUser.name)
        if (userIndex !== -1) {
          this.userPermissions[userIndex].authorizedGates = this.selectedGates.length
          // 可以添加套餐数量字段，这里暂时不修改数据结构
        }

        // // 调用第三方接口下发车场服务权限
        await this.downParkCredentialToThirdParty(this.currentEditUser, this.selectedGates)
        
        this.$message.success('权限保存成功')
        this.editDialogVisible = false
        
        // 权限下发成功后，自动刷新页面数据
        this.refreshUserPermissions()
      } catch (error) {
        console.error('保存权限失败:', error)
        this.$message.error('权限保存失败: ' + error.message)
      }
    },
    
    /**
     * 刷新用户权限数据
     */
    async refreshUserPermissions() {
      try {
        console.log('开始刷新用户权限数据...')
        console.log(`当前搜索查询: "${this.searchQuery}", 搜索类型: ${this.searchType}`)
        
        // 如果当前有搜索查询，则重新搜索
        if (this.searchQuery.trim()) {
          console.log(`使用当前搜索查询刷新数据: "${this.searchQuery}", 类型: ${this.searchType}`)
          
          // 确保searchType有默认值
          if (!this.searchType) {
            this.searchType = 'person-by-name' // 默认按姓名搜索
            console.log('设置默认搜索类型: person-by-name')
          }
          
          await this.loadUserPermissions()
        } else {
          console.log('没有搜索查询，清空数据')
          this.userPermissions = []
        }
        
        console.log('用户权限数据刷新完成')
      } catch (error) {
        console.error('刷新用户权限数据失败:', error)
        this.$message.warning('数据刷新失败，请手动刷新页面')
      }
    },

    /**
     * 调用第三方接口下发车场服务权限
     */
    async downParkCredentialToThirdParty(userInfo, selectedGates) {
      try {
        // 获取当前选择的园区和套餐信息
        const selectedPark = this.getSelectedPark()
        const selectedPackage = this.getSelectedPackage()

        if (!selectedPark) {
          throw new Error('未选择园区')
        }
        
        if (!selectedPackage) {
          throw new Error('未选择套餐')
        }
        
        // 检查当前园区中人员状态
        const parkResult = userInfo.parkDetails?.[selectedPark.parkId]
        let parkPersonId = userInfo.parkPersonIds?.[selectedPark.parkId] || ''
        
        // 如果人员在园区系统中不存在，先调用5.5.3接口新增人员资料
        if (!parkPersonId && this.showPersonInfoForm) {
          try {
            // 验证人员信息表单
            await this.$refs.personInfoForm.validate()
            
            // 准备新增人员的数据
            const personData = {
              personName: userInfo.name, // 使用用户姓名
              mobile: this.personInfoForm.mobile,
              remark: '园区车辆道闸统一管理系统添加'
            }
            
            // 调用5.5.3接口新增人员资料
            this.$message.info(`正在为园区 ${selectedPark.name} 新增人员资料...`)
            const addPersonResult = await jieLinkService.addPerson(selectedPark.parkId, personData)
            
            if (addPersonResult.data.code === '0') {
              // 获取新增人员的personId
              parkPersonId = addPersonResult.data.data.personId
              this.$message.success(`人员资料新增成功，personId: ${parkPersonId}`)
              
              // 更新用户信息中的personId
              if (!userInfo.parkPersonIds) {
                userInfo.parkPersonIds = {}
              }
              userInfo.parkPersonIds[selectedPark.parkId] = parkPersonId
            } else {
              throw new Error(addPersonResult.data.msg || '新增人员资料失败')
            }
            
          } catch (error) {
            console.error('新增人员资料失败:', error)
            throw new Error(`新增人员资料失败: ${error.message}`)
          }
        }
        
        if (!parkPersonId) {
          console.warn(`园区 ${selectedPark.parkId} 未找到对应的personId，将使用默认值`)
        }
        
        // 创建包含正确personId的用户信息
        const userInfoWithCorrectPersonId = {
          ...userInfo,
          personId: parkPersonId
        }
        
        // 按园区生成车场服务请求数据（从捷顺API 5.3.2获取真实deviceApGuid）
        // 将selectedGates（ID数组）转换为完整的gate对象数组
        const selectedGateObjects = selectedGates.map(gateId => {
          return this.gates.find(gate => gate.id === gateId)
        }).filter(gate => gate !== undefined) // 过滤掉未找到的gate
        
        // 确定要使用的车牌信息：优先使用用户填写的车牌表单数据，如果没有则使用已有的车牌列表
        let plateColor = []
        let vehicleNumbers = []
        
        if (this.showVehicleForm && this.vehicleFormList.length > 0) {
          // 使用用户填写的车牌信息表单数据
          plateColor = this.vehicleFormList.map(vehicle => vehicle.plateColor)
          vehicleNumbers = this.vehicleFormList.map(vehicle => vehicle.plateNumber)
        } else if (this.userPlateList.length > 0) {
          // 使用已有的车牌列表数据
          plateColor = this.userPlateList.map(plate => plate.color)
          vehicleNumbers = this.userPlateList.map(plate => plate.number)
        }
        
        // 创建包含车牌颜色信息的用户信息
        const userInfoWithPlateColor = {
          ...userInfoWithCorrectPersonId,
          plateColor: plateColor, // 传递车牌颜色
          vehicle: vehicleNumbers.join(',') // 传递车牌号码
        }
        
        const parkServiceRequests = await jieLinkSystemManager.generateParkServiceRequestByPark(
          userInfoWithPlateColor,
          selectedGateObjects,
          selectedPackage,
          'OPEN' // 操作类型：开通
        )
        
        console.log('按园区分组的车场服务请求数据:', parkServiceRequests)
        
        // 为每个园区分别调用第三方接口下发权限
        const results = []
        
        for (const { parkId, requestData } of parkServiceRequests) {
          try {
            console.log(`为园区 ${parkId} 下发权限...`)
            
            // 调用第三方接口下发权限
            const response = await jieLinkSystemManager.downParkCredential(
              parkId,
              requestData
            )
            
            console.log(`园区 ${parkId} 权限下发结果:`, response)
            
            // 检查接口返回结果 - 根据新的数据结构调整
            if (response.data.data && response.data.data.resultList.length > 0) {
              const resultItem = response.data.data.resultList[0]
              if (resultItem.result !== 0) {
                throw new Error(resultItem.message || `园区 ${parkId} 权限下发失败`)
              }
            } else {
              throw new Error(response.msg || `园区 ${parkId} 权限下发失败`)
            }
            
            results.push({
              parkId: parkId,
              success: true,
              response: response
            })
            
          } catch (error) {
            console.error(`园区 ${parkId} 权限下发失败:`, error)
            results.push({
              parkId: parkId,
              success: false,
              error: error.message
            })
          }
        }
        
        // 检查是否有失败的园区
        const failedResults = results.filter(r => !r.success)
        if (failedResults.length > 0) {
          const errorMessage = failedResults.map(r => `园区 ${r.parkId}: ${r.error}`).join('; ')
          throw new Error(`部分园区权限下发失败: ${errorMessage}`)
        }
        
        console.log('所有园区权限下发成功:', results)
        return results
      } catch (error) {
        console.error('调用第三方车场服务接口失败:', error)
        throw new Error(`车场服务开通失败: ${error.message}`)
      }
    },

    /**
     * 获取当前选择的园区
     */
    getSelectedPark() {
      if (this.selectedGates.length === 0) return null
      
      // 获取第一个选择的道闸对应的园区
      const firstGateId = this.selectedGates[0]
      const firstGate = this.gates.find(gate => gate.id === firstGateId)
      
      if (firstGate && firstGate.config) {
        return {
          id: firstGate.parkId,
          parkId: firstGate.parkId,
          name: firstGate.config.parkName,
          config: firstGate.config
        }
      }
      
      return null
    },

    /**
     * 获取当前选择的套餐
     */
    getSelectedPackage() {
      const parkIds = Object.keys(this.selectedPackages)
      if (parkIds.length === 0) return null

      const firstParkId = parkIds[0]
      const selectedCodes = this.getSelectedPackageCodes(firstParkId)
      if (selectedCodes.length === 0) return null

      const firstPackageCode = selectedCodes[0]
      const config = this.jieLinkSystemConfigs[firstParkId]
      if (config?.packages) {
        return config.packages.find(pkg => pkg.code === firstPackageCode)
      }

      return null
    },
    
    /**
     * 对话框关闭处理
     */
    handleDialogClose() {
      this.currentEditUser = {}
      this.selectedGates = []
      this.clearAllPackageSelections()
      this.showPersonInfoForm = false
      this.showVehicleForm = false
      this.resetPersonInfoForm()
      this.resetVehicleForm()
    },
    
    /**
     * 重置人员信息表单
     */
    resetPersonInfoForm() {
      this.personInfoForm = {
        mobile: ''
      }
    },
    
    /**
     * 重置车牌信息表单
     */
    resetVehicleForm() {
      this.vehicleFormList = [
        {
          plateNumber: '',
          plateColor: 'BLUE'
        }
      ]
    },
    
    /**
     * 添加车牌表单
     */
    addVehicleForm() {
      this.vehicleFormList.push({
        plateNumber: '',
        plateColor: 'BLUE'
      })
    },
    
    /**
     * 删除车牌表单
     */
    removeVehicleForm(index) {
      if (this.vehicleFormList.length > 1) {
        this.vehicleFormList.splice(index, 1)
      }
    },
    
    /**
     * 一键全选所有园区
     */
    selectAllGates() {
      this.selectedGates = []
      this.clearAllPackageSelections()

      this.gates.forEach(gate => {
        this.selectedGates.push(gate.id)
        const parkPackages = this.getParkPackages(gate.parkId)
        if (parkPackages.length > 0) {
          this.addPackageSelection(gate.parkId, parkPackages[0].code)
        }
      })

      this.$message.success(`已全选 ${this.gates.length} 个园区`)
    },

    /**
     * 一键取消所有园区
     */
    clearAllGates() {
      this.selectedGates = []
      this.clearAllPackageSelections()
      this.$message.success('已取消所有园区选择')
    },
    
    /**
     * 从配置文件生成道闸数据
     * 每个园区生成2-3个道闸，模拟真实场景
     */
    generateGatesFromConfig() {
      const gates = []
      let gateId = 1
      
      Object.entries(this.jieLinkSystemConfigs).forEach(([parkId, config]) => {
        const area = config.area
        const gateNames = [config.parkName]
        
        gateNames.forEach((gateName, index) => {
          gates.push({
            id: gateId++,
            name: gateName,
            area: area,
            parkId: parkId, // 添加园区ID用于筛选
            authorizedCount: Math.floor(Math.random() * 300) + 50, // 50-350之间的随机数
            dailyPass: Math.floor(Math.random() * 600) + 100, // 100-700之间的随机数
            config: config // 保留配置信息
          })
        })
      })
      
      return gates
    },
    
    /**
     * 从配置文件生成园区选项
     */
    generateGateOptionsFromConfig() {
      const options = [
        { value: 'all', label: '全部道闸' }
      ]
      
      // 使用Set去重，确保value值唯一
      const uniqueOptions = new Set()
      
      Object.entries(this.jieLinkSystemConfigs).forEach(([parkId, config]) => {
        // 使用area作为value值确保唯一性，使用config.area作为显示标签
        if (!uniqueOptions.has(config.area)) {
          options.push({
            value: config.area, // 使用唯一的area作为value
            label: config.area // 使用园区名称作为显示标签
          })
          uniqueOptions.add(config.area)
        }
      })
      
      return options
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

/* 编辑权限对话框样式 */
.edit-permission-dialog {
  overflow-y: auto;
}

.user-info {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.user-info h4 {
  margin: 0 0 10px 0;
  color: #303133;
}

.user-info p {
  margin: 5px 0;
  color: #606266;
}

.gate-list h4 {
  margin: 0 0 15px 0;
  color: #303133;
}

.gate-category {
  margin-bottom: 20px;
}

.gate-category h5 {
  margin: 0 0 10px 0;
  padding: 8px 12px;
  background: #e6f7ff;
  border-left: 3px solid #1890ff;
  color: #1890ff;
  font-size: 14px;
}

/* 套餐显示区域样式 */
.gate-items {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  max-width: 100%;
  padding: 0 12px;
}

.gate-item-wrapper {
  width: 100%;
}

.gate-package-container {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #fafafa;
  transition: all 0.3s;
  cursor: pointer;
  height: 100%;
  box-sizing: border-box;
}

.gate-package-container:hover {
  border-color: #409eff;
  background-color: #f0f7ff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
}

.gate-selection {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.selection-indicator {
  width: 20px;
  height: 20px;
  border: 2px solid #dcdfe6;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  transition: all 0.3s;
  flex-shrink: 0;
}

.gate-package-container:hover .selection-indicator {
  border-color: #409eff;
}

.selection-indicator .el-icon-check {
  color: #409eff;
  font-size: 14px;
  font-weight: bold;
}

.selection-content {
  flex: 1;
  min-width: 0;
}

.gate-name {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.package-info {
  display: flex;
  align-items: center;
  gap: 6px;
}

.package-label {
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
}

.package-name {
  font-size: 13px;
  color: #409eff;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.package-dropdown {
  margin-left: auto;
  flex-shrink: 0;
}

.package-trigger {
  display: flex;
  align-items: center;
  padding: 6px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  color: #606266;
  font-size: 12px;
  transition: all 0.3s;
  background-color: white;
}

.package-trigger:hover {
  border-color: #409eff;
  color: #409eff;
  background-color: #f0f7ff;
}

.package-menu-item {
  padding: 10px 16px;
  min-width: 240px;
  transition: all 0.3s;
  cursor: pointer
}

/* 车牌颜色选择样式 */
.plate-color-section {
  margin-top: 15px;
  padding-top: 15px;
}

.plate-color-section h5 {
  margin: 0 0 15px 0;
  color: #303133;
  font-size: 14px;
}

.color-prompt {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding: 8px 12px;
  background-color: #f0f7ff;
  border-left: 4px solid #409eff;
  border-radius: 4px;
}

.plate-color-item {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background-color: #fafafa;
}

.plate-color-item:last-child {
  margin-bottom: 0;
}

.plate-info {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.plate-label {
  font-weight: 600;
  color: #303133;
  font-size: 13px;
}

.plate-number {
  font-weight: 600;
  color: #409eff;
  font-size: 14px;
  background-color: #f0f7ff;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #d9ecff;
}

.color-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.color-option {
  padding: 10px 16px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  background-color: #fff;
  transition: all 0.3s ease;
  cursor: pointer;
  user-select: none;
}

.color-option:hover {
  border-color: #c0c4cc;
  background-color: #f5f7fa;
  transform: translateY(-1px);
}

.color-option-selected {
  border-color: #409eff;
  background-color: #ecf5ff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
  transform: translateY(-1px);
}

.color-option-selected:hover {
  border-color: #337ecc;
  background-color: #d9ecff;
}

.color-label {
  font-size: 14px;
  color: #606266;
  font-weight: 600;
    display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* 为每个颜色选项添加视觉标识 - 使用方形色块避免与单选按钮混淆 */
.color-label::before {
  content: '';
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 3px;
  border: 2px solid #dcdfe6;
  margin-right: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 蓝色选项 */
.color-label[data-color="BLUE"]::before {
  background-color: #409eff;
  border-color: #337ecc;
}

/* 黄色选项 */
.color-label[data-color="YELLOW"]::before {
  background-color: #e6a23c;
  border-color: #b88230;
}

/* 黑色选项 */
.color-label[data-color="BLACK"]::before {
  background-color: #303133;
  border-color: #1f1f1f;
}

/* 白色选项 */
.color-label[data-color="WHITE"]::before {
  background-color: #ffffff;
  border: 2px solid #c0c4cc;
}

/* 绿色选项 */
.color-label[data-color="GREEN"]::before {
  background-color: #67c23a;
  border-color: #529b2e;
}

/* 其他选项 */
.color-label[data-color="UNKNOW"]::before {
  background-color: #909399;
  border-color: #73767a;
}

/* 选中状态的颜色标识增强 */
.color-option-selected .color-label::before {
  border-width: 3px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
};

.package-menu-item:hover {
  background-color: #f0f7ff;
}

.package-menu-item-selected {
  background-color: #ecf5ff;
  color: #409eff;
}

.package-menu-item-selected .package-menu-name {
  color: #409eff;
  font-weight: 600;
}

.package-menu-name {
  font-weight: 500;
  color: #303133;
}

/* 对话框自适应样式 */
.permission-dialog-custom {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.permission-dialog-custom .el-dialog {
  width: 80% !important;
  max-width: 1200px !important;
  height: auto !important;
  max-height: 80vh !important;
  display: flex;
  flex-direction: column;
  margin: 0 !important;
}

.permission-dialog-custom .el-dialog__body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  max-height: none !important;
}

.permission-dialog-custom .el-dialog__header {
  padding: 20px 20px 10px;
  border-bottom: 1px solid #ebeef5;
}

.permission-dialog-custom .el-dialog__footer {
  padding: 10px 20px 20px;
  border-top: 1px solid #ebeef5;
}

/* 对话框内容区域自适应 */
.edit-permission-dialog {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.user-info {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.user-info h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 16px;
}

.user-info p {
  margin: 6px 0;
  color: #606266;
  font-size: 14px;
}

.gate-list {
  flex: 1;
  overflow-y: auto;
}

.gate-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.gate-list h4 {
  margin: 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.batch-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.gate-category {
  margin-bottom: 24px;
}

.gate-category h5 {
  margin: 0 0 12px 0;
  color: #409eff;
  font-size: 15px;
  font-weight: 600;
  padding-left: 12px;
  border-left: 3px solid #409eff;
}

/* 分页样式 */
.user-management-container {
  min-height: 400px;
  display: flex;
  flex-direction: column;
}

.pagination-container {
  margin-top: 20px;
  padding: 24px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e4e7ed;
}

.pagination-container .el-pagination {
  padding: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 美化分页按钮 */
.pagination-container .el-pagination .btn-prev,
.pagination-container .el-pagination .btn-next {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background: white;
  transition: all 0.3s ease;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pagination-container .el-pagination .btn-prev:hover,
.pagination-container .el-pagination .btn-next:hover {
  border-color: #409eff;
  color: #409eff;
  background: #f0f7ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.pagination-container .el-pagination .btn-prev:disabled,
.pagination-container .el-pagination .btn-next:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 美化页码 */
.pagination-container .el-pagination .el-pager li {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background: white;
  transition: all 0.3s ease;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 2px;
}

.pagination-container .el-pagination .el-pager li:hover {
  border-color: #409eff;
  color: #409eff;
  background: #f0f7ff;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.pagination-container .el-pagination .el-pager li.active {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: white;
  border-color: #409eff;
  font-weight: 600;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

/* 美化更多按钮 */
.pagination-container .el-pagination .el-pager li.more {
  background: transparent;
  border: none;
  color: #909399;
}

.pagination-container .el-pagination .el-pager li.more:hover {
  background: #f0f7ff;
  color: #409eff;
}

/* 美化选择器 */
.pagination-container .el-pagination .el-select .el-input__inner {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
}

.pagination-container .el-pagination .el-select .el-input__inner:hover {
  border-color: #409eff;
}

/* 美化跳转输入框 */
.pagination-container .el-pagination .el-pagination__editor {
  margin: 0 8px;
}

.pagination-container .el-pagination .el-pagination__editor .el-input__inner {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  width: 60px;
  text-align: center;
}

.pagination-container .el-pagination .el-pagination__editor .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

/* 美化文字 */
.pagination-container .el-pagination .el-pagination__total {
  color: #606266;
  font-weight: 500;
  margin-right: 16px;
}

.pagination-container .el-pagination .el-pagination__jump {
  color: #606266;
  font-weight: 500;
  margin-left: 16px;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #909399;
}

/* 响应式调整 */
/* 大屏幕：每行最多3个园区 */
@media (min-width: 1200px) {
  .gate-items {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* 中等屏幕：每行最多2个园区 */
@media (min-width: 768px) and (max-width: 1199px) {
  .gate-items {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 小屏幕：每行1个园区 */
@media (max-width: 767px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
  
  .gate-items {
    grid-template-columns: 1fr;
  }
  
  .package-items {
    grid-template-columns: 1fr;
  }
  
  .permission-dialog-custom .el-dialog {
    width: 95% !important;
    max-height: 90vh !important;
    margin: 0 !important;
  }
  
  .permission-dialog-custom .el-dialog__body {
    padding: 15px;
    max-height: none !important;
  }
}

@media (max-width: 480px) {
  .gate-package-container {
    padding: 12px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .gate-selection {
    width: 100%;
  }
  
  .package-dropdown {
    align-self: flex-end;
  }
}

/* 授权园区美化样式 */
.authorized-parks-display {
  font-size: 13px;
  line-height: 1.6;
  color: #606266;
}

.park-item {
  display: inline-block;
  margin: 2px 4px 2px 0;
  padding: 4px 8px;
  border-radius: 6px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  transition: all 0.3s ease;
  font-weight: 500;
}

.park-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.park-item.authorized {
  background: linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%);
  border-color: #91d5ff;
  color: #1890ff;
  border-left: 3px solid #1890ff;
}

.park-item.unauthorized {
  background: linear-gradient(135deg, #fff2f0 0%, #fff7f6 100%);
  border-color: #ffccc7;
  color: #ff4d4f;
  border-left: 3px solid #ff4d4f;
}

.park-status {
  margin-left: 4px;
  font-weight: bold;
  font-size: 12px;
}

.park-item.authorized .park-status {
  color: #52c41a;
}

.park-item.unauthorized .park-status {
  color: #ff4d4f;
}

/* 表格中授权园区列的样式 */
.el-table .authorized-parks-cell {
  max-width: 300px;
}

.el-table .authorized-parks-cell .authorized-parks-display {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .authorized-parks-display {
    font-size: 12px;
  }
  
  .park-item {
    padding: 3px 6px;
    margin: 1px 2px 1px 0;
  }
}

/* 人员信息表单美化 */
.person-info-section {
  margin-bottom: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.person-info-section:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}

.person-info-section h4 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.person-info-section h4::before {
  content: '👤';
  font-size: 18px;
}

.person-info-form {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.person-info-form .el-form-item {
  margin-bottom: 0;
}

.person-info-form .el-input__inner {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  height: 40px;
  font-size: 14px;
}

.person-info-form .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.person-info-form .el-form-item__label {
  font-weight: 600;
  color: #606266;
  font-size: 14px;
}

/* 车牌信息表单美化 */
.vehicle-info-section {
  margin-bottom: 24px;
}

.vehicle-info-section h4 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.vehicle-info-section h4::before {
  content: '🚗';
  font-size: 18px;
}

.vehicle-form-item {
  margin-bottom: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.vehicle-form-item:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}

.vehicle-form-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.vehicle-form-item-title {
  font-weight: 600;
  color: #409eff;
  font-size: 14px;
}

.vehicle-form-item-actions {
  display: flex;
  gap: 8px;
}

.vehicle-form-item-actions .el-button {
  padding: 6px 12px;
  font-size: 12px;
  border-radius: 6px;
}

.vehicle-form-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: stretch;
}

.form-field-group {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 80px;
}

.vehicle-form-fields .el-form-item {
  margin-bottom: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.plate-color-section {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: center;
}

.vehicle-form-fields .el-input__inner {
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s ease;
  height: 40px;
  font-size: 14px;
}

.vehicle-form-fields .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.vehicle-form-fields .el-form-item__label {
  font-weight: 600;
  color: #606266;
  font-size: 14px;
}

/* 车牌颜色选择器美化 */
.plate-color-section {
  margin-top: 8px;
}

.plate-color-section .color-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.plate-color-section .color-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 2px solid #e4e7ed;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 100px;
}

.plate-color-section .color-option:hover {
  border-color: #409eff;
  background: #f0f7ff;
  transform: translateY(-1px);
}

.plate-color-section .color-option.color-option-selected {
  border-color: #409eff;
  background: #ecf5ff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.plate-color-section .color-label {
  font-size: 14px;
  color: #606266;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.plate-color-section .color-label::before {
  content: '';
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 2px solid #dcdfe6;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.plate-color-section .color-option.color-option-selected .color-label::before {
  border-width: 3px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

/* 添加车牌按钮美化 */
.add-vehicle-btn {
  width: 100%;
  margin-top: 16px;
  padding: 12px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  background: #fafafa;
  color: #606266;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.add-vehicle-btn:hover {
  border-color: #409eff;
  background: #f0f7ff;
  color: #409eff;
  transform: translateY(-1px);
}

.add-vehicle-btn::before {
  content: '+';
  font-size: 18px;
  font-weight: bold;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .vehicle-form-fields {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .plate-color-section .color-options {
    gap: 8px;
  }
  
  .plate-color-section .color-option {
    min-width: auto;
    flex: 1;
    justify-content: center;
  }
  
  .person-info-section,
  .vehicle-form-item {
    padding: 16px;
  }
}

/* 注销权限对话框样式 */
.cancel-permission-dialog-custom .el-dialog__body {
  padding: 20px;
}

.cancel-permission-dialog {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 用户信息卡片样式 */
.user-info-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.user-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.user-info-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-info-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-label {
  font-weight: 500;
  color: #666;
  min-width: 60px;
}

.info-value {
  color: #333;
  font-weight: 400;
}

/* 园区选择部分样式 */
.park-selection-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.park-list-container {
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.park-checkbox-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
  background: #fafafa;
  border-radius: 6px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.park-checkbox-item:hover {
  background: #f0f2f5;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 禁用状态的样式 */
.park-checkbox-item.is-disabled {
  background: #f5f7fa;
  cursor: not-allowed;
  opacity: 0.7;
}

.park-checkbox-item.is-disabled:hover {
  background: #f5f7fa;
  box-shadow: none;
}

.park-checkbox-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.park-name {
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 无权限标签样式 */
.no-permission-tag {
  font-size: 12px;
  color: #909399;
  background: #f5f7fa;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: normal;
}

/* 禁用状态下的文字样式 */
.park-checkbox-item.is-disabled .park-name {
  color: #909399;
}

.park-checkbox-item.is-disabled .no-permission-tag {
  color: #c0c4cc;
  background: #e4e7ed;
}

.park-id {
  font-size: 12px;
  color: #909399;
}

/* 对话框按钮样式 */
.cancel-permission-dialog-wrapper .dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  background: #fafafa;
  border-top: 1px solid #e4e7ed;
  border-radius: 0 0 8px 8px;
}

.cancel-permission-dialog-wrapper .el-button {
  padding: 10px 24px;
  border-radius: 6px;
  font-weight: 500;
}

.cancel-permission-dialog-wrapper .el-button--danger {
  background: #f56c6c;
  border-color: #f56c6c;
}

.cancel-permission-dialog-wrapper .el-button--danger:hover {
  background: #f78989;
  border-color: #f78989;
}
</style>