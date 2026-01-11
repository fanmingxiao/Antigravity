"""
数据库模型定义
使用SQLite存储用户和游戏分数数据
"""

import sqlite3
import hashlib
import os
from datetime import datetime

# 数据库文件路径
DATABASE_PATH = os.path.join(os.path.dirname(__file__), 'database.db')


def get_db_connection():
    """获取数据库连接"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """初始化数据库，创建必要的表"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 创建用户表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # 创建游戏分数表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS game_scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            score INTEGER NOT NULL,
            played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    conn.commit()
    conn.close()


def hash_password(password: str) -> str:
    """对密码进行哈希加密"""
    return hashlib.sha256(password.encode()).hexdigest()


class User:
    """用户模型"""
    
    @staticmethod
    def create(username: str, password: str) -> dict:
        """创建新用户"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        try:
            password_hash = hash_password(password)
            cursor.execute(
                'INSERT INTO users (username, password_hash) VALUES (?, ?)',
                (username, password_hash)
            )
            conn.commit()
            user_id = cursor.lastrowid
            return {'id': user_id, 'username': username, 'success': True}
        except sqlite3.IntegrityError:
            return {'success': False, 'error': '用户名已存在'}
        finally:
            conn.close()
    
    @staticmethod
    def authenticate(username: str, password: str) -> dict:
        """验证用户登录"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        password_hash = hash_password(password)
        cursor.execute(
            'SELECT id, username, created_at FROM users WHERE username = ? AND password_hash = ?',
            (username, password_hash)
        )
        user = cursor.fetchone()
        conn.close()
        
        if user:
            return {
                'success': True,
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'created_at': user['created_at']
                }
            }
        return {'success': False, 'error': '用户名或密码错误'}
    
    @staticmethod
    def get_by_id(user_id: int) -> dict:
        """根据ID获取用户信息"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute(
            'SELECT id, username, created_at FROM users WHERE id = ?',
            (user_id,)
        )
        user = cursor.fetchone()
        conn.close()
        
        if user:
            return {
                'id': user['id'],
                'username': user['username'],
                'created_at': user['created_at']
            }
        return None


class GameScore:
    """游戏分数模型"""
    
    @staticmethod
    def save(user_id: int, score: int) -> dict:
        """保存游戏分数"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute(
            'INSERT INTO game_scores (user_id, score) VALUES (?, ?)',
            (user_id, score)
        )
        conn.commit()
        score_id = cursor.lastrowid
        conn.close()
        
        return {'id': score_id, 'user_id': user_id, 'score': score, 'success': True}
    
    @staticmethod
    def get_leaderboard(limit: int = 10) -> list:
        """获取排行榜（最高分）"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT gs.score, gs.played_at, u.username
            FROM game_scores gs
            JOIN users u ON gs.user_id = u.id
            ORDER BY gs.score DESC
            LIMIT ?
        ''', (limit,))
        
        scores = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return scores
    
    @staticmethod
    def get_user_scores(user_id: int, limit: int = 10) -> list:
        """获取用户的历史分数"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT score, played_at
            FROM game_scores
            WHERE user_id = ?
            ORDER BY played_at DESC
            LIMIT ?
        ''', (user_id, limit))
        
        scores = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return scores
    
    @staticmethod
    def get_user_best_score(user_id: int) -> int:
        """获取用户最高分"""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT MAX(score) as best_score
            FROM game_scores
            WHERE user_id = ?
        ''', (user_id,))
        
        result = cursor.fetchone()
        conn.close()
        
        return result['best_score'] if result['best_score'] else 0


# 初始化数据库
init_db()
