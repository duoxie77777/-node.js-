<template>
  <div class="settings-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>系统配置</span>
        </div>
      </template>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基础设置" name="basic">
          <el-form ref="basicFormRef" :model="basicForm" label-width="150px" style="max-width: 800px">
            <el-form-item label="系统名称">
              <el-input v-model="basicForm.systemName" placeholder="请输入系统名称" />
            </el-form-item>
            <el-form-item label="系统描述">
              <el-input
                v-model="basicForm.systemDesc"
                type="textarea"
                :rows="3"
                placeholder="请输入系统描述"
              />
            </el-form-item>
            <el-form-item label="默认单位">
              <el-select v-model="basicForm.defaultUnit" placeholder="请选择默认单位" style="width: 100%">
                <el-option label="件" value="件" />
                <el-option label="箱" value="箱" />
                <el-option label="千克" value="千克" />
                <el-option label="吨" value="吨" />
              </el-select>
            </el-form-item>
            <el-form-item label="库存预警阈值">
              <el-input-number
                v-model="basicForm.warningThreshold"
                :min="0"
                :max="100"
                style="width: 100%"
              />
              <span style="margin-left: 10px; color: #909399">当库存低于此值时将发出预警</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveBasic">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="审核设置" name="approval">
          <el-form ref="approvalFormRef" :model="approvalForm" label-width="150px" style="max-width: 800px">
            <el-form-item label="入库是否需要审核">
              <el-radio-group v-model="approvalForm.inboundRequireApproval">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="出库是否需要审核">
              <el-radio-group v-model="approvalForm.outboundRequireApproval">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="审核超时时间（小时）">
              <el-input-number
                v-model="approvalForm.approvalTimeout"
                :min="1"
                :max="168"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveApproval">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="通知设置" name="notification">
          <el-form ref="notificationFormRef" :model="notificationForm" label-width="150px" style="max-width: 800px">
            <el-form-item label="启用邮件通知">
              <el-radio-group v-model="notificationForm.emailEnabled">
                <el-radio :label="true">启用</el-radio>
                <el-radio :label="false">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="SMTP服务器" v-if="notificationForm.emailEnabled">
              <el-input v-model="notificationForm.smtpServer" placeholder="请输入SMTP服务器地址" />
            </el-form-item>
            <el-form-item label="SMTP端口" v-if="notificationForm.emailEnabled">
              <el-input-number v-model="notificationForm.smtpPort" :min="1" :max="65535" style="width: 100%" />
            </el-form-item>
            <el-form-item label="发件人邮箱" v-if="notificationForm.emailEnabled">
              <el-input v-model="notificationForm.senderEmail" placeholder="请输入发件人邮箱" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveNotification">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="其他设置" name="other">
          <el-form ref="otherFormRef" :model="otherForm" label-width="150px" style="max-width: 800px">
            <el-form-item label="数据备份频率">
              <el-select v-model="otherForm.backupFrequency" placeholder="请选择备份频率" style="width: 100%">
                <el-option label="每天" value="daily" />
                <el-option label="每周" value="weekly" />
                <el-option label="每月" value="monthly" />
              </el-select>
            </el-form-item>
            <el-form-item label="日志保留天数">
              <el-input-number
                v-model="otherForm.logRetentionDays"
                :min="1"
                :max="365"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="自动清理过期数据">
              <el-radio-group v-model="otherForm.autoCleanup">
                <el-radio :label="true">启用</el-radio>
                <el-radio :label="false">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSaveOther">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

const activeTab = ref('basic')
const basicFormRef = ref(null)
const approvalFormRef = ref(null)
const notificationFormRef = ref(null)
const otherFormRef = ref(null)

const basicForm = reactive({
  systemName: '仓库管理系统',
  systemDesc: '基于Node.js的仓库管理系统',
  defaultUnit: '件',
  warningThreshold: 10
})

const approvalForm = reactive({
  inboundRequireApproval: false,
  outboundRequireApproval: true,
  approvalTimeout: 24
})

const notificationForm = reactive({
  emailEnabled: false,
  smtpServer: '',
  smtpPort: 465,
  senderEmail: ''
})

const otherForm = reactive({
  backupFrequency: 'daily',
  logRetentionDays: 30,
  autoCleanup: true
})

const handleSaveBasic = () => {
  ElMessage.success('基础设置保存成功')
}

const handleSaveApproval = () => {
  ElMessage.success('审核设置保存成功')
}

const handleSaveNotification = () => {
  ElMessage.success('通知设置保存成功')
}

const handleSaveOther = () => {
  ElMessage.success('其他设置保存成功')
}
</script>

<style scoped>
.settings-page {
  padding: 0;
}

.card-header {
  font-weight: 500;
  color: #303133;
}
</style>

