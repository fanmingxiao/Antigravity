/**
 * API封装模块
 * 统一处理与后端服务器的通信
 */

// API基础URL
const API_BASE_URL = '/api';

/**
 * 发送API请求的通用方法
 * @param {string} endpoint - API端点
 * @param {object} options - fetch选项
 * @returns {Promise<object>} - 响应数据
 */
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const mergedOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(url, mergedOptions);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || '请求失败');
        }

        return data;
    } catch (error) {
        console.error(`API请求错误 [${endpoint}]:`, error);
        throw error;
    }
}

/**
 * 用户注册
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @returns {Promise<object>} - 注册结果
 */
async function apiRegister(username, password) {
    return apiRequest('/register', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
    });
}

/**
 * 用户登录
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @returns {Promise<object>} - 登录结果
 */
async function apiLogin(username, password) {
    return apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
    });
}

/**
 * 保存游戏分数
 * @param {number} userId - 用户ID
 * @param {number} score - 分数
 * @returns {Promise<object>} - 保存结果
 */
async function apiSaveScore(userId, score) {
    return apiRequest('/scores', {
        method: 'POST',
        body: JSON.stringify({ user_id: userId, score }),
    });
}

/**
 * 获取排行榜
 * @param {number} limit - 限制数量
 * @returns {Promise<object>} - 排行榜数据
 */
async function apiGetLeaderboard(limit = 10) {
    return apiRequest(`/scores?limit=${limit}`);
}

/**
 * 获取用户历史分数
 * @param {number} userId - 用户ID
 * @param {number} limit - 限制数量
 * @returns {Promise<object>} - 用户分数数据
 */
async function apiGetUserScores(userId, limit = 10) {
    return apiRequest(`/user/${userId}/scores?limit=${limit}`);
}
