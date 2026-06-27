"""
电影分析系统 - 一键启动脚本
用法: python run.py
"""
import sys
import os

# 设置 UTF-8 编码（Windows 兼容）
if sys.platform == "win32":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

# 确保当前目录在 Python 路径中
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from backend.app import create_app

if __name__ == "__main__":
    app = create_app()
    print("=" * 55)
    print("[MovieScope] 电影数据分析系统")
    print("=" * 55)
    print(f"  仪表盘:    http://localhost:5000")
    print(f"  API 文档:  http://localhost:5000/api/stats")
    print(f"  电影列表:  http://localhost:5000/api/movies")
    print(f"  推荐接口:  http://localhost:5000/api/recommend?mode=popular")
    print("=" * 55)
    print("  按 Ctrl+C 停止服务")
    print("=" * 55)
    app.run(host="0.0.0.0", port=5000, debug=True)
