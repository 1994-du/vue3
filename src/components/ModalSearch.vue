<template>
    <div
        class="modal_wrap"
        role="dialog"
        aria-modal="true"
        :aria-label="$t('topbar.searchMenu')"
        @click.self="closeModal">
        <div class="modal_inner">
            <div class="modal_input">
                <el-icon class="modal_search_icon" aria-hidden="true"><Search /></el-icon>
                <el-input
                    ref="searchInput"
                    v-focus
                    v-model="menuIpt"
                    clearable
                    @compositionstart="setIpt(true)"
                    @compositionend="finishComposition"
                    @input="menuSearch"
                    @keydown="handleKeydown"
                    :placeholder="$t('topbar.searchMenuPlaceholder')">
                </el-input>
                <kbd class="modal_escape">Esc</kbd>
                <button
                    type="button"
                    class="modal_close"
                    :aria-label="$t('topbar.closeSearch')"
                    :title="$t('topbar.closeSearch')"
                    @click="closeSearch">
                    <el-icon><Close /></el-icon>
                </button>
            </div>
            <div class="modal_content" role="listbox" :aria-label="$t('topbar.searchMenu')">
                <button
                    v-for="(item, index) in filterMenu"
                    :key="item.menuLink"
                    type="button"
                    class="modal_item"
                    :class="{ 'is-active': index === activeIndex }"
                    role="option"
                    :aria-selected="index === activeIndex"
                    @mouseenter="activeIndex = index"
                    @click="toMenu(item.menuLink)">
                    <span class="modal_item__icon" aria-hidden="true"><el-icon><Search /></el-icon></span>
                    <span class="modal_item__body">
                        <strong>{{ item.menuName }}</strong>
                        <small>{{ item.menuLink }}<span v-if="item.menuComponent"> · {{ item.menuComponent }}</span></small>
                    </span>
                    <el-icon class="modal_item__arrow" aria-hidden="true"><ArrowRight /></el-icon>
                </button>
                <div v-if="!filterMenu.length" class="modal_empty">
                    {{ menuIpt ? $t('topbar.noMatchMenu') : $t('topbar.noSearchableMenu') }}
                </div>
            </div>
            <footer class="modal_footer">
                <span>{{ $t('topbar.searchHint') }}</span>
                <span><kbd>↑</kbd><kbd>↓</kbd> {{ $t('topbar.navigateResults') }} <kbd>Enter</kbd> {{ $t('topbar.openResult') }}</span>
            </footer>
        </div>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, Close, Search } from '@element-plus/icons-vue'
import useUserInfoStore from '@/store/pinia/userInfo'
import { resolveMenuFullPath } from '@/utils/menuRoute'

const router = useRouter()
const userInfoStore = useUserInfoStore()
const emit = defineEmits(['update:modelValue'])

const menuIpt = ref('')
const menuData = ref([])
const filterMenu = ref([])
const activeIndex = ref(0)
const isComposition = ref(false)

const setIpt = (value) => {
    isComposition.value = value
}

const normalize = (value) => String(value || '').trim().toLocaleLowerCase()

const menuSearch = (value = menuIpt.value) => {
    if (isComposition.value) return

    const keyword = normalize(value)
    const results = menuData.value.filter(item => {
        if (!keyword) return true
        return normalize(`${item.menuName} ${item.menuLink} ${item.menuComponent}`).includes(keyword)
    })

    filterMenu.value = results
    activeIndex.value = 0
}

const finishComposition = () => {
    setIpt(false)
    menuSearch()
}

const handleKeydown = (event) => {
    if (event.key === 'ArrowDown') {
        event.preventDefault()
        if (filterMenu.value.length) {
            activeIndex.value = (activeIndex.value + 1) % filterMenu.value.length
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        if (filterMenu.value.length) {
            activeIndex.value = (activeIndex.value - 1 + filterMenu.value.length) % filterMenu.value.length
        }
    } else if (event.key === 'Enter' && filterMenu.value[activeIndex.value]) {
        event.preventDefault()
        toMenu(filterMenu.value[activeIndex.value].menuLink)
    } else if (event.key === 'Escape') {
        event.preventDefault()
        closeSearch()
    }
}

const closeModal = () => {
    emit('update:modelValue', false)
}

const closeSearch = () => {
    menuIpt.value = ''
    filterMenu.value = []
    activeIndex.value = 0
    closeModal()
}

const transformData = (data = [], parentPath = '', result = []) => {
    data.forEach(item => {
        const fullPath = resolveMenuFullPath(parentPath, item.path)
        const children = Array.isArray(item.children) ? item.children : []

        if (item.name && fullPath && typeof item.component === 'string' && item.component.trim()) {
            result.push({
                menuName: item.name,
                menuLink: fullPath,
                menuComponent: item.component || ''
            })
        }

        if (children.length) transformData(children, fullPath, result)
    })

    return result
}

const getMenuData = () => {
    menuData.value = transformData(userInfoStore.menus)
    menuSearch('')
}

const toMenu = async (link) => {
    closeSearch()
    await router.push(link)
}

onMounted(getMenuData)
</script>

<style scoped lang="scss">
@use '@/styles/ModalSearch.scss';
</style>
