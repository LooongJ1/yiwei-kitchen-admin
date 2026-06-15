<script setup lang="ts">
import { computed, reactive, ref, watch, type PropType } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type {
  CreateIngredientCatalogPayload,
  IngredientCatalogDetail,
  UpdateIngredientCatalogPayload
} from '../../../types/ingredient-catalog'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  mode: {
    type: String as PropType<'create' | 'edit'>,
    required: true
  },
  detail: {
    type: Object as PropType<IngredientCatalogDetail | null>,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [payload: CreateIngredientCatalogPayload | UpdateIngredientCatalogPayload]
}>()

const formRef = ref<FormInstance>()

const form = reactive({
  name: '',
  aliases: [] as string[],
  category: '',
  defaultUnit: '',
  defaultShelfLife: undefined as number | undefined,
  storageTip: '',
  sortOrder: 0
})

const title = computed(() => (props.mode === 'create' ? '新增食材' : '编辑食材'))

const unitOptions = ['个', '克', '千克', '毫升', '升', '袋', '瓶', '盒', '棵', '把']

const rules: FormRules = {
  name: [
    { required: true, message: '请输入食材名称', trigger: 'blur' },
    { min: 1, max: 80, message: '食材名称长度不能超过 80 个字符', trigger: 'blur' }
  ],
  defaultShelfLife: [
    {
      type: 'integer',
      min: 0,
      message: '默认保质期必须是非负整数',
      trigger: 'change'
    }
  ],
  sortOrder: [{ type: 'integer', message: '排序必须是整数', trigger: 'change' }]
}

watch(
  () => [props.modelValue, props.detail, props.mode] as const,
  () => {
    if (!props.modelValue) {
      return
    }

    if (props.mode === 'edit' && props.detail) {
      form.name = props.detail.name
      form.aliases = [...(props.detail.aliases || [])]
      form.category = props.detail.category || ''
      form.defaultUnit = props.detail.defaultUnit || ''
      form.defaultShelfLife = props.detail.defaultShelfLife ?? undefined
      form.storageTip = props.detail.storageTip || ''
      form.sortOrder = props.detail.sortOrder
      return
    }

    form.name = ''
    form.aliases = []
    form.category = ''
    form.defaultUnit = ''
    form.defaultShelfLife = undefined
    form.storageTip = ''
    form.sortOrder = 0
  },
  { immediate: true }
)

function close() {
  emit('update:modelValue', false)
}

function normalizeAliases(name: string) {
  const normalized = form.aliases
    .map((alias) => alias.trim())
    .filter((alias) => alias && alias !== name)
  return Array.from(new Set(normalized))
}

function optionalString(value: string) {
  const trimmed = value.trim()
  return trimmed || undefined
}

async function submit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) {
    return
  }

  const name = form.name.trim()
  const payload: CreateIngredientCatalogPayload | UpdateIngredientCatalogPayload = {
    name,
    aliases: normalizeAliases(name),
    category: optionalString(form.category),
    defaultUnit: optionalString(form.defaultUnit),
    defaultShelfLife: form.defaultShelfLife,
    storageTip: optionalString(form.storageTip),
    sortOrder: form.sortOrder
  }

  emit('submit', payload)
}
</script>

<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    width="560px"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
      <el-form-item label="食材名称" prop="name">
        <el-input v-model.trim="form.name" maxlength="80" clearable placeholder="例如：番茄" />
      </el-form-item>

      <el-form-item label="别名">
        <el-select
          v-model="form.aliases"
          multiple
          filterable
          allow-create
          default-first-option
          placeholder="输入后回车添加，例如：西红柿"
        />
        <div class="form-tip">别名会自动去空、去重，并移除与主名称相同的值。</div>
      </el-form-item>

      <el-row :gutter="16">
        <el-col :xs="24" :md="12">
          <el-form-item label="分类">
            <el-input v-model.trim="form.category" maxlength="80" clearable placeholder="例如：蔬菜" />
          </el-form-item>
        </el-col>
        <el-col :xs="24" :md="12">
          <el-form-item label="默认单位">
            <el-select
              v-model="form.defaultUnit"
              filterable
              allow-create
              clearable
              default-first-option
              placeholder="选择或输入单位"
            >
              <el-option v-for="unit in unitOptions" :key="unit" :label="unit" :value="unit" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :xs="24" :md="12">
          <el-form-item label="默认保质期" prop="defaultShelfLife">
            <el-input-number v-model="form.defaultShelfLife" :min="0" :step="1" controls-position="right" />
            <div class="form-tip">单位为天，仅作为默认建议值，不是用户库存的强制保质期。</div>
          </el-form-item>
        </el-col>
        <el-col :xs="24" :md="12">
          <el-form-item label="排序" prop="sortOrder">
            <el-input-number v-model="form.sortOrder" :step="1" controls-position="right" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="储存建议">
        <el-input
          v-model.trim="form.storageTip"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          placeholder="例如：冷藏保存，尽快食用。"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :loading="loading" @click="submit">
        {{ mode === 'create' ? '确认新增' : '保存修改' }}
      </el-button>
    </template>
  </el-dialog>
</template>
