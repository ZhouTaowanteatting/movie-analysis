"""
电影分析系统 - Flask 主入口
启动命令: python backend/app.py
"""
import json
import os
from pathlib import Path

from flask import Flask, send_from_directory
from flask_cors import CORS


def create_app():
    """创建并配置 Flask 应用"""
    app = Flask(
        __name__,
        static_folder=None,  # 稍后手动设置
    )
    CORS(app)

    # 获取基础目录
    base_dir = Path(__file__).resolve().parent.parent  # movie_analysis/
    data_dir = Path(__file__).resolve().parent / "data"

    # 加载电影数据
    movies_path = data_dir / "movies.json"
    if not movies_path.exists():
        raise FileNotFoundError(f"电影数据文件不存在: {movies_path}")

    with open(movies_path, "r", encoding="utf-8") as f:
        movies = json.load(f)

    # 初始化后端服务
    from backend.api.routes import api, init_services
    init_services(movies)

    # 注册 API Blueprint
    app.register_blueprint(api, url_prefix="/api")

    # 前端静态文件服务
    frontend_dir = base_dir / "frontend"

    @app.route("/")
    def serve_index():
        """提供主页面"""
        return send_from_directory(str(frontend_dir), "index.html")

    @app.route("/<path:filename>")
    def serve_static(filename):
        """提供静态资源"""
        return send_from_directory(str(frontend_dir), filename)

    return app


if __name__ == "__main__":
    app = create_app()
    print("=" * 50)
    print("MovieScope - 电影数据分析系统 启动中...")
    print("=" * 50)
    print(f"📊 访问地址: http://localhost:5000")
    print(f"📡 API 接口: http://localhost:5000/api/")
    print("=" * 50)
    app.run(host="0.0.0.0", port=5000, debug=True)
