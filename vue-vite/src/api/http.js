import axios from 'axios'
import { mockAdapter } from './mock'

/**
 * 统一 axios 实例：真实项目里 baseURL 指向网关，这里用 mock adapter 顶掉网络请求，
 * 保证 demo 单独跑也能看到数据；删掉 adapter 那一行就会走真实接口。
 */
const http = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' }
})

http.interceptors.request.use((config) => {
  config.headers['X-Client'] = 'vue-vite'
  return config
})

http.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(new Error(error.message || '请求失败'))
)

http.defaults.adapter = mockAdapter

export default http
