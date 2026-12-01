<template>
    <main class="not-found" aria-labelledby="not-found-title">
        <div class="not-found__frame">
            <p class="not-found__code">404</p>
            <div class="not-found__content">
                <h1 id="not-found-title">{{ $t('notFound.title') }}</h1>
                <p class="not-found__description">{{ $t('notFound.description') }}</p>
                <dl v-if="route.name === ROUTE_MISS_NAME" class="not-found__request">
                    <dt>{{ $t('notFound.path') }}</dt>
                    <dd><code class="not-found__path">{{ route.path }}</code></dd>
                </dl>
                <RouterLink class="not-found__home" :to="{ name: 'home' }" replace>
                    <el-icon aria-hidden="true"><ArrowLeft /></el-icon>
                    {{ $t('notFound.backHome') }}
                </RouterLink>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import { ROUTE_MISS_NAME } from '@/router/routes'

const route = useRoute()
</script>

<style scoped lang="scss">
.not-found {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 40px 24px;
}

.not-found__frame {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 32px;
    width: min(100%, 584px);
}

.not-found__content {
    min-width: 0;
    padding: 4px 0 4px 32px;
    border-inline-start: 1px solid var(--hairline);
}

.not-found__code {
    margin: 0;
    color: var(--brand);
    font: 600 64px/1 var(--font-mono);
}

.not-found h1 {
    margin: 0;
    color: var(--text-primary);
    font-size: 30px;
    line-height: 1.2;
}

.not-found__description {
    margin: 10px 0 22px;
    color: var(--text-secondary);
    line-height: 1.6;
}

.not-found__request {
    display: grid;
    gap: 4px;
    margin: 0 0 22px;
    padding: 10px 12px;
    border-inline-start: 2px solid var(--hairline);
    background: var(--surface);
}

.not-found__request dt {
    color: var(--text-secondary);
    font-size: 12px;
}

.not-found__request dd {
    margin: 0;
}

.not-found__path {
    color: var(--text-primary);
    font: 13px/1.5 var(--font-mono);
    overflow-wrap: anywhere;
}

.not-found__home {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text-primary);
    font-weight: 500;
    text-decoration: none;
}

.not-found__home:hover {
    border-color: var(--brand);
    background: var(--surface-raised);
}

@media (max-width: 560px) {
    .not-found__frame {
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
    }

    .not-found__code {
        font-size: 48px;
    }

    .not-found__content {
        padding: 16px 0 0;
        border-inline-start: 0;
        border-block-start: 1px solid var(--hairline);
    }

    .not-found h1 {
        font-size: 26px;
    }
}
</style>
