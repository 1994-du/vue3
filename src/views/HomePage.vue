<template>
    <section class="commit-log" aria-labelledby="commit-log-title">
        <header class="commit-log__header">
            <div>
                <h1 id="commit-log-title">{{ t('commitLog.title') }}</h1>
                <p class="commit-log__branch">
                    <span>{{ t('commitLog.branch') }}</span>
                    <code>{{ branch }}</code>
                </p>
            </div>
            <a class="commit-log__repository" :href="repository" target="_blank" rel="noopener noreferrer">
                GitHub
                <el-icon aria-hidden="true"><TopRight /></el-icon>
            </a>
        </header>

        <div v-if="failedPage !== null" class="commit-log__notice" role="status">
            <span>{{ t('commitLog.loadFailed') }}</span>
            <el-button size="small" @click="loadPage(failedPage)">{{ t('common.retry') }}</el-button>
        </div>

        <div v-loading="isLoading" class="commit-log__body" :aria-busy="isLoading">
            <table v-if="rows.length" class="commit-log__table" aria-labelledby="commit-log-title">
                <thead>
                    <tr>
                        <th scope="col">{{ t('commitLog.message') }}</th>
                        <th scope="col" class="commit-log__author">{{ t('commitLog.author') }}</th>
                        <th scope="col" class="commit-log__date">{{ t('commitLog.date') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in rows" :key="row.sha">
                        <td>
                            <a class="commit-log__subject" :href="commitUrl(row.sha)"
                                target="_blank" rel="noopener noreferrer">
                                {{ row.commit.message.split('\n')[0] }}
                            </a>
                            <div class="commit-log__details">
                                <code>{{ row.sha.slice(0, 7) }}</code>
                                <span class="commit-log__mobile-author">{{ row.commit.author.name }}</span>
                            </div>
                        </td>
                        <td class="commit-log__author">{{ row.commit.author.name }}</td>
                        <td class="commit-log__date">
                            <time :datetime="row.commit.author.date">{{ formatDate(row.commit.author.date) }}</time>
                        </td>
                    </tr>
                </tbody>
            </table>
            <p v-else-if="!isLoading && failedPage === null" class="commit-log__notice" role="status">
                {{ t('commitLog.empty') }}
            </p>
        </div>

        <nav v-if="rows.length || page > 1" class="commit-log__pagination" :aria-label="t('commitLog.pagination')">
            <span>{{ t('commitLog.page', { page }) }}</span>
            <div>
                <el-button :icon="ArrowLeft" :disabled="page === 1 || isLoading"
                    :aria-label="t('commitLog.previous')" :title="t('commitLog.previous')" @click="loadPage(page - 1)" />
                <el-button :icon="ArrowRight" :disabled="!hasNext || isLoading"
                    :aria-label="t('commitLog.next')" :title="t('commitLog.next')" @click="loadPage(page + 1)" />
            </div>
        </nav>
    </section>
</template>

<script setup lang="ts">
import { ArrowLeft, ArrowRight, TopRight } from '@element-plus/icons-vue'
import axios from 'axios'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

interface CommitRow {
    sha: string
    commit: {
        message: string
        author: { name: string; date: string }
    }
}

const repository = 'https://github.com/1994-du/vue3'
const commitsApi = 'https://api.github.com/repos/1994-du/vue3/commits'
const branch = 'master'
const pageSize = 10
const rows = ref<CommitRow[]>([])
const page = ref(1)
const hasNext = ref(false)
const isLoading = ref(true)
const failedPage = ref<number | null>(null)
const { t, locale } = useI18n()
const dateFormatter = computed(() => new Intl.DateTimeFormat(locale.value, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
}))

function commitUrl(sha: string): string {
    return `${repository}/commit/${encodeURIComponent(sha)}`
}

function formatDate(raw: string): string {
    const date = new Date(raw)
    return Number.isNaN(date.getTime()) ? '' : dateFormatter.value.format(date)
}

async function loadPage(nextPage: number): Promise<void> {
    isLoading.value = true
    failedPage.value = null
    try {
        const { data, headers } = await axios.get<CommitRow[]>(commitsApi, {
            params: { per_page: pageSize, page: nextPage, sha: branch },
            timeout: 10000
        })
        rows.value = data
        page.value = nextPage
        hasNext.value = /rel="next"/.test(String(headers.link ?? ''))
    } catch {
        failedPage.value = nextPage
    } finally {
        isLoading.value = false
    }
}

onMounted(() => loadPage(1))
</script>

<style lang="scss" scoped>
.commit-log {
    max-width: 1040px;
    margin-inline: auto;
    padding-block: 16px 24px;
}

.commit-log__header,
.commit-log__pagination,
.commit-log__notice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}

.commit-log__header {
    margin-block-end: 20px;
}

.commit-log__header h1 {
    margin: 0;
    color: var(--text-primary);
    font-size: 24px;
    line-height: 1.25;
}

.commit-log__branch {
    display: flex;
    gap: 8px;
    margin: 6px 0 0;
    color: var(--text-secondary);
    font-size: 13px;
}

.commit-log__repository {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 36px;
    color: var(--text-secondary);
    font-size: 13px;
    text-decoration: none;
}

.commit-log__repository:hover,
.commit-log__subject:hover {
    color: var(--brand);
    text-decoration: underline;
    text-underline-offset: 3px;
}

.commit-log__body {
    min-height: 72px;
    border-block-start: 1px solid var(--hairline);
}

.commit-log__table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    text-align: left;
}

.commit-log__table th,
.commit-log__table td {
    padding: 10px 12px;
    border-block-end: 1px solid var(--hairline);
}

.commit-log__table th {
    background: var(--surface);
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: 500;
}

.commit-log__table td {
    color: var(--text-secondary);
    font-size: 13px;
    overflow-wrap: anywhere;
}

.commit-log__table tbody tr:hover {
    background: var(--surface-muted);
}

.commit-log__author {
    width: 22%;
}

.commit-log__date {
    width: 142px;
    text-align: right;
}

.commit-log__subject {
    color: var(--text-primary);
    line-height: 1.5;
    text-decoration: none;
}

.commit-log__details {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 10px;
    margin-block-start: 3px;
    font-size: 12px;
}

.commit-log__mobile-author {
    display: none;
}

.commit-log__pagination,
.commit-log__notice {
    padding: 12px;
    color: var(--text-secondary);
    font-size: 13px;
}

.commit-log__notice {
    margin: 0;
}

@media (max-width: 600px) {
    .commit-log {
        padding-block-start: 4px;
    }

    .commit-log__author {
        display: none;
    }

    .commit-log__mobile-author {
        display: inline;
    }

    .commit-log__date {
        width: 78px;
    }
}
</style>
