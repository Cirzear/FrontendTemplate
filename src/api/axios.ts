import axios from 'axios';
import Qs from 'qs';
import { ElMessage } from 'element-plus';

import config from '@/config/index';
import { useSystemStore } from '@/store/system';

const STATUS_ERROR_MESSAGE: Record<number, string> = {
  400: '请求无效。',
  401: '未登录或登录失败，请重新登录。',
  403: '拒绝访问。',
  405: '未授权。',
  408: '请求超时。',
  500: '服务器内部错误。',
  501: '服务未实现。',
  502: '网关错误。',
  503: '服务不可用。',
  504: '网关超时。',
  505: 'HTTP版本不受支持。'
};

const getSystemStore = (): ReturnType<typeof useSystemStore> => useSystemStore();

const showMessage = (msg: string): void => {
  ElMessage.closeAll();
  ElMessage({
    type: 'error',
    message: msg || '操作失败。',
    duration: 1000
  });
};

const axios_ = axios.create({
  baseURL: config.baseURL,
  timeout: 600000, // 请求时间超过600秒视为超时
  paramsSerializer(params) {
    return Qs.stringify(params, { arrayFormat: 'repeat', allowDots: true });
  }
});

axios_.interceptors.request.use(
  (cfg) => {
    return cfg;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axios_.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (axios.isCancel(error)) {
      console.warn('request canceled', error);
      return Promise.reject(error);
    }

    const status = error.response?.status ?? 0;
    const requestUrl = error.config?.url;

    if (status === 401) {
      getSystemStore().clearToken();
      if (window.location.pathname.endsWith('/login')) {
        // 当前已在登录页
        return Promise.reject(error);
      }
    }

    const msg =
      status === 404
        ? `请求地址不存在，${requestUrl ?? ''}。`
        : (STATUS_ERROR_MESSAGE[status] ?? '网络波动，请重试。');

    showMessage(msg);
    return Promise.reject(error);
  }
);

export default axios_;

export { axios };
