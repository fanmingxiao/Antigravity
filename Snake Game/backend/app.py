"""
贪吃蛇游戏后端API服务
提供用户认证和游戏数据存储功能
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
from models import User, GameScore

# 创建Flask应用
app = Flask(__name__, static_folder='../frontend')
CORS(app)  # 启用跨域支持


# ==================== 静态文件服务 ====================

@app.route('/')
def serve_index():
    """提供首页"""
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/<path:path>')
def serve_static(path):
    """提供静态文件"""
    return send_from_directory(app.static_folder, path)


# ==================== 用户认证API ====================

@app.route('/api/register', methods=['POST'])
def register():
    """用户注册"""
    data = request.get_json()
    
    if not data:
        return jsonify({'success': False, 'error': '请求数据无效'}), 400
    
    username = data.get('username', '').strip()
    password = data.get('password', '')
    
    # 验证输入
    if not username or len(username) < 2:
        return jsonify({'success': False, 'error': '用户名至少需要2个字符'}), 400
    
    if not password or len(password) < 4:
        return jsonify({'success': False, 'error': '密码至少需要4个字符'}), 400
    
    # 创建用户
    result = User.create(username, password)
    
    if result['success']:
        return jsonify({
            'success': True,
            'user': {
                'id': result['id'],
                'username': result['username']
            },
            'message': '注册成功'
        })
    
    return jsonify(result), 400


@app.route('/api/login', methods=['POST'])
def login():
    """用户登录"""
    data = request.get_json()
    
    if not data:
        return jsonify({'success': False, 'error': '请求数据无效'}), 400
    
    username = data.get('username', '').strip()
    password = data.get('password', '')
    
    if not username or not password:
        return jsonify({'success': False, 'error': '请输入用户名和密码'}), 400
    
    # 验证用户
    result = User.authenticate(username, password)
    
    if result['success']:
        return jsonify({
            'success': True,
            'user': result['user'],
            'message': '登录成功'
        })
    
    return jsonify(result), 401


# ==================== 游戏数据API ====================

@app.route('/api/scores', methods=['POST'])
def save_score():
    """保存游戏分数"""
    data = request.get_json()
    
    if not data:
        return jsonify({'success': False, 'error': '请求数据无效'}), 400
    
    user_id = data.get('user_id')
    score = data.get('score')
    
    if not user_id or score is None:
        return jsonify({'success': False, 'error': '用户ID和分数不能为空'}), 400
    
    # 验证用户是否存在
    user = User.get_by_id(user_id)
    if not user:
        return jsonify({'success': False, 'error': '用户不存在'}), 404
    
    # 保存分数
    result = GameScore.save(user_id, score)
    
    return jsonify({
        'success': True,
        'score_id': result['id'],
        'message': '分数保存成功'
    })


@app.route('/api/scores', methods=['GET'])
def get_leaderboard():
    """获取排行榜"""
    limit = request.args.get('limit', 10, type=int)
    limit = min(max(limit, 1), 100)  # 限制在1-100之间
    
    scores = GameScore.get_leaderboard(limit)
    
    return jsonify({
        'success': True,
        'leaderboard': scores
    })


@app.route('/api/user/<int:user_id>/scores', methods=['GET'])
def get_user_scores(user_id):
    """获取用户历史分数"""
    # 验证用户是否存在
    user = User.get_by_id(user_id)
    if not user:
        return jsonify({'success': False, 'error': '用户不存在'}), 404
    
    limit = request.args.get('limit', 10, type=int)
    limit = min(max(limit, 1), 100)
    
    scores = GameScore.get_user_scores(user_id, limit)
    best_score = GameScore.get_user_best_score(user_id)
    
    return jsonify({
        'success': True,
        'user': user,
        'scores': scores,
        'best_score': best_score
    })


# ==================== 启动服务器 ====================

if __name__ == '__main__':
    print("🐍 贪吃蛇游戏服务器启动中...")
    print("📍 访问地址: http://localhost:5001")
    app.run(debug=True, host='0.0.0.0', port=5001)
