/**
 * 用户认证模块
 * 处理登录、注册和游客模式切换
 */

let currentUser = null;
let isGuest = true;
let authMode = 'login';

function initAuth() {
    const savedUser = localStorage.getItem('snakeGameUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            isGuest = false;
            updateUserUI();
            loadUserBestScore();
        } catch (e) {
            localStorage.removeItem('snakeGameUser');
        }
    }
}

function showAuthModal(mode = 'login') {
    authMode = mode;
    const modal = document.getElementById('authModal');
    const title = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('btnSubmit');
    const switchText = document.getElementById('authSwitch');

    if (mode === 'login') {
        title.textContent = '登录';
        submitBtn.textContent = '登录';
        switchText.innerHTML = '还没有账号？ <a href="#" onclick="switchAuthMode()">立即注册</a>';
    } else {
        title.textContent = '注册';
        submitBtn.textContent = '注册';
        switchText.innerHTML = '已有账号？ <a href="#" onclick="switchAuthMode()">立即登录</a>';
    }

    document.getElementById('inputUsername').value = '';
    document.getElementById('inputPassword').value = '';
    hideFormError();
    modal.classList.remove('hidden');
}

function hideAuthModal() {
    document.getElementById('authModal').classList.add('hidden');
}

function switchAuthMode() {
    showAuthModal(authMode === 'login' ? 'register' : 'login');
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    const username = document.getElementById('inputUsername').value.trim();
    const password = document.getElementById('inputPassword').value;
    const submitBtn = document.getElementById('btnSubmit');

    submitBtn.disabled = true;
    submitBtn.textContent = '处理中...';

    try {
        let result = authMode === 'login'
            ? await apiLogin(username, password)
            : await apiRegister(username, password);

        if (result.success) {
            currentUser = result.user;
            isGuest = false;
            localStorage.setItem('snakeGameUser', JSON.stringify(currentUser));
            updateUserUI();
            hideAuthModal();
            loadUserBestScore();
            loadLeaderboard();
        }
    } catch (error) {
        showFormError(error.message || '操作失败');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = authMode === 'login' ? '登录' : '注册';
    }
}

function playAsGuest() {
    isGuest = true;
    currentUser = null;
    hideAuthModal();
    updateUserUI();
    if (typeof startGame === 'function') startGame();
}

function logout() {
    currentUser = null;
    isGuest = true;
    localStorage.removeItem('snakeGameUser');
    updateUserUI();
    if (typeof resetGame === 'function') resetGame();
}

function updateUserUI() {
    const userName = document.getElementById('userName');
    const userBest = document.getElementById('userBest');
    const btnLogin = document.getElementById('btnLogin');
    const btnRegister = document.getElementById('btnRegister');
    const btnLogout = document.getElementById('btnLogout');

    if (currentUser && !isGuest) {
        userName.textContent = currentUser.username;
        document.querySelector('.user-avatar').textContent = '🎮';
        btnLogin.classList.add('hidden');
        btnRegister.classList.add('hidden');
        btnLogout.classList.remove('hidden');
    } else {
        userName.textContent = '游客';
        userBest.textContent = '登录后可保存分数';
        document.querySelector('.user-avatar').textContent = '👤';
        btnLogin.classList.remove('hidden');
        btnRegister.classList.remove('hidden');
        btnLogout.classList.add('hidden');
    }
}

async function loadUserBestScore() {
    if (!currentUser || isGuest) return;
    try {
        const result = await apiGetUserScores(currentUser.id);
        if (result.success) {
            document.getElementById('userBest').textContent = `最高分: ${result.best_score || 0}`;
            if (typeof updateHighScore === 'function') updateHighScore(result.best_score || 0);
        }
    } catch (error) {
        console.error('加载用户最高分失败:', error);
    }
}

async function saveGameScore(score) {
    if (!currentUser || isGuest) return;
    try {
        await apiSaveScore(currentUser.id, score);
        loadUserBestScore();
        loadLeaderboard();
    } catch (error) {
        console.error('保存分数失败:', error);
    }
}

function showFormError(message) {
    const errorDiv = document.getElementById('formError');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideFormError() {
    document.getElementById('formError').classList.add('hidden');
}

function isGuestUser() { return isGuest; }
function getCurrentUser() { return currentUser; }

document.addEventListener('DOMContentLoaded', initAuth);
