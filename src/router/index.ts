import { createRouter, createWebHistory } from 'vue-router'
import {
    clearAuthState,
    clearTokenCheckTimer,
    getToken,
    isTokenExpired,
    parseJWT,
    redirectToSSO,
    setupTokenExpiryCheck
} from '@/utils/tokenManager'
import { decodeJWTPayload } from '@/utils/authStorage'
import { initRoutes, hasDynamicRoutes } from '@/utils/generateRoutes'
import useUserInfoStore from '@/store/pinia/userInfo'
import { getCurrentUserProfile } from '@/api/auth'
import routes, { ROUTE_MISS_NAME } from './routes'

const router = createRouter({
    history: createWebHistory(import.meta.env.VITE_PROJECT_URL),
    routes
})

router.beforeEach(async to => {
    const userInfoStore = useUserInfoStore()

    // ① SSO 回跳 / 切换用户：URL 携带 token，在此落地并初始化登录态
    if (to.query.token) {
        const incoming = String(to.query.token)
        const payload = decodeJWTPayload(incoming)
        // 非法 / 过期 token：不切换到无效身份，清掉当前态后回 SSO 重新登录
        if (!payload?.exp || payload.exp * 1000 <= Date.now()) {
            clearAuthState()
            redirectToSSO(to.fullPath)
            return false
        }
        // 切换用户：先清掉当前用户(A)的 token / 菜单 / 路由 / 用户信息，再换成他人(B)
        clearAuthState()
        parseJWT(incoming)
        setupTokenExpiryCheck()
        try {
            const res = await getCurrentUserProfile()
            if (res.code === 200 && res.data) {
                userInfoStore.setMenus(res.data.menus || [])
                userInfoStore.setUserInfo({
                    name: res.data.username || '',
                    username: res.data.username,
                    avatar: res.data.avatar || ''
                })
            }
        } catch (error) {
            // 不再静默吞异常，便于定位后端接口问题
            console.error('[sso] 获取当前用户信息失败', error)
        }
        await initRoutes(userInfoStore.menus)
        const query = { ...to.query }
        delete query.token
        return { path: to.path, query, hash: to.hash, replace: true }
    }

    // ② 错误页直接放行
    if (to.path === '/error') return true

    // ④ 未登录 → 整页跳转 SSO，并带回当前要访问的地址
    if (!getToken() || isTokenExpired()) {
        clearTokenCheckTimer()
        clearAuthState()
        redirectToSSO(to.fullPath)
        return false
    }

    setupTokenExpiryCheck()

    if (userInfoStore.menus.length && !hasDynamicRoutes()) {
        await initRoutes()
        // 注册菜单路由后重新匹配一次。仍然命中兜底路由时直接显示 404。
        if (to.name === ROUTE_MISS_NAME && router.resolve(to.fullPath).name !== ROUTE_MISS_NAME) {
            return { path: to.path, query: to.query, hash: to.hash, replace: true }
        }
    }

    return true
})

export default router
