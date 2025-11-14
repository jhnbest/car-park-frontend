<template>
  <div class="action-bar">
    <div class="search-box">
      <div class="search-container">
        <div class="search-type-tabs">
          <div 
            class="search-type-tab" 
            :class="{ active: searchType === 'person-by-mfid' }"
            @click="searchType = 'person-by-mfid'"
          >
            <i class="el-icon-user"></i>
            <span>搜索人员（按工号）</span>
          </div>
          <div 
            class="search-type-tab" 
            :class="{ active: searchType === 'person-by-name' }"
            @click="searchType = 'person-by-name'"
          >
            <i class="el-icon-user"></i>
            <span>搜索人员（按姓名）</span>
          </div>
          <div 
            class="search-type-tab" 
            :class="{ active: searchType === 'vehicle' }"
            @click="searchType = 'vehicle'"
          >
            <i class="el-icon-truck"></i>
            <span>搜索车牌</span>
          </div>
        </div>
        <div class="search-input-wrapper">
          <el-input 
            :placeholder="getSearchPlaceholder()" 
            v-model="searchQuery"
            @keyup.enter.native="$emit('search-query-change', searchQuery, searchType)"
            class="search-input"
          >
            <el-button 
              slot="append" 
              icon="el-icon-search" 
              @click="$emit('search-query-change', searchQuery, searchType)"
              class="search-button"
            >搜索</el-button>
          </el-input>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
export default {
  name: 'ActionBar',
  props: {
    // 从父组件接收园区选项数据
    gateOptions: {
      type: Array,
      default: () => [
        { value: 'all', label: '全部道闸' }
      ]
    },
    // 是否显示数据源切换按钮
    showDataSourceToggle: {
      type: Boolean,
      default: false
    },
    // 当前使用的数据源模式
    useRealAPI: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchQuery: '',
      gateScope: 'all',
      searchType: 'person-by-mfid' // 默认按工号搜索人员
    }
  },
  methods: {
    /**
     * 根据搜索类型获取对应的placeholder文本
     * @returns {string} placeholder文本
     */
    getSearchPlaceholder() {
      switch (this.searchType) {
        case 'person-by-mfid':
          return '输入工号...'
        case 'person-by-name':
          return '输入姓名...'
        case 'vehicle':
          return '输入车牌号...'
        default:
          return '输入搜索内容...'
      }
    }
  },
  watch: {
    // 监听gateScope变化，通知父组件
    gateScope(newVal) {
      this.$emit('gate-scope-change', newVal)
    },
    // 监听searchQuery变化，但不立即触发搜索（只在用户主动搜索时触发）
    searchQuery(newVal) {
      // 这里不触发搜索，只在用户点击搜索按钮或按回车时触发
      // this.$emit('search-query-change', newVal, this.searchType)
    },
    // 监听searchType变化，通知父组件
    searchType(newVal) {
      this.searchQuery = '' // 切换搜索类型时清空搜索框
      this.$emit('search-type-change', newVal)
    }
  }
}
</script>

<style scoped>
.action-bar {
  background: var(--card-bg);
  padding: 20px 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #ebeef5;
}

.search-box {
  display: flex;
  flex: 1;
  max-width: 500px;
  margin-right: 24px;
}

.search-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-type-tabs {
  display: flex;
  background: #f5f7fa;
  border-radius: 8px;
  padding: 4px;
  gap: 4px;
}

.search-type-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 13px;
  color: #606266;
  font-weight: 500;
  white-space: nowrap;
  min-width: 0;
}

.search-type-tab:hover {
  background: #e6f7ff;
  color: #1890ff;
}

.search-type-tab.active {
  background: #1890ff;
  color: white;
  box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
  flex: 1;
}

.search-type-tab i {
  font-size: 14px;
}

.search-input-wrapper {
  width: 100%;
}

.search-input {
  width: 100%;
}

.search-input >>> .el-input__inner {
  border-radius: 8px 0 0 8px;
  border: 1px solid #dcdfe6;
  border-right: none;
  height: 36px;
  line-height: 36px;
  transition: all 0.3s ease;
}

.search-input >>> .el-input__inner:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}

.search-button {
  border-radius: 0 8px 8px 0;
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  border: 1px solid #1890ff;
  color: white;
  height: 36px;
  padding: 0 20px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-button,
.search-button i,
.search-button span {
  color: white !important;
}

.search-button:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #69c0ff 100%);
  border-color: #40a9ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.search-button:active {
  transform: translateY(0);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .action-buttons {
    margin-right: 0;
    justify-content: center;
  }
  
  .search-box {
    margin-right: 0;
    max-width: 100%;
  }
  
  .search-type-tabs {
    justify-content: center;
  }
}
</style>