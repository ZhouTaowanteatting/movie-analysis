"""
API 路由定义
- /api/movies      电影列表、搜索、筛选
- /api/movies/<id> 电影详情
- /api/stats       统计数据
- /api/recommend   推荐
"""
from flask import Blueprint, request, jsonify
from backend.services.analyzer import MovieAnalyzer
from backend.services.recommender import MovieRecommender

api = Blueprint("api", __name__)

# 延迟初始化（在 app 启动时加载数据后注入）
_analyzer: MovieAnalyzer = None
_recommender: MovieRecommender = None
_movies: list = []


def init_services(movies: list):
    """初始化服务"""
    global _analyzer, _recommender, _movies
    _movies = movies
    _analyzer = MovieAnalyzer(movies)
    _recommender = MovieRecommender(movies)


# ========== 电影列表 ==========

@api.route("/movies", methods=["GET"])
def get_movies():
    """获取电影列表（支持搜索、筛选、排序）"""
    # 搜索参数
    keyword = request.args.get("q", "").strip()
    genre = request.args.get("genre", "").strip()
    country = request.args.get("country", "").strip()
    min_rating = request.args.get("minRating", type=float)
    max_rating = request.args.get("maxRating", type=float)
    min_year = request.args.get("minYear", type=int)
    max_year = request.args.get("maxYear", type=int)
    sort_by = request.args.get("sort", "rating")  # rating, year, boxOffice
    order = request.args.get("order", "desc")     # asc, desc

    result = _movies[:]

    # 关键词搜索（标题、导演、演员）
    if keyword:
        kw = keyword.lower()
        result = [
            m for m in result
            if kw in m["title"].lower()
            or kw in m["director"].lower()
            or any(kw in a.lower() for a in m["actors"])
        ]

    # 筛选条件
    if genre:
        result = [m for m in result if m["genre"] == genre]
    if country:
        result = [m for m in result if m["country"] == country]
    if min_rating is not None:
        result = [m for m in result if m["rating"] >= min_rating]
    if max_rating is not None:
        result = [m for m in result if m["rating"] <= max_rating]
    if min_year is not None:
        result = [m for m in result if m["year"] >= min_year]
    if max_year is not None:
        result = [m for m in result if m["year"] <= max_year]

    # 排序
    reverse = order == "desc"
    if sort_by == "year":
        result.sort(key=lambda m: m["year"], reverse=reverse)
    elif sort_by == "boxOffice":
        result.sort(key=lambda m: m["boxOffice"], reverse=reverse)
    else:
        result.sort(key=lambda m: m["rating"], reverse=reverse)

    return jsonify({
        "success": True,
        "total": len(result),
        "data": result
    })


# ========== 电影详情 ==========

@api.route("/movies/<int:movie_id>", methods=["GET"])
def get_movie(movie_id):
    """获取单部电影详情"""
    movie = None
    for m in _movies:
        if m["id"] == movie_id:
            movie = m
            break

    if not movie:
        return jsonify({"success": False, "message": "电影未找到"}), 404

    # 附送相似推荐
    similar = _recommender.recommend_similar(movie_id, limit=4)

    return jsonify({
        "success": True,
        "data": movie,
        "recommendations": similar
    })


# ========== 统计数据 ==========

@api.route("/stats", methods=["GET"])
def get_stats():
    """获取全部统计数据"""
    stats = _analyzer.get_all_stats()
    return jsonify({
        "success": True,
        "data": stats
    })


# ========== 推荐 ==========

@api.route("/recommend", methods=["GET"])
def get_recommend():
    """获取推荐（支持多种模式）"""
    mode = request.args.get("mode", "popular")  # popular, genre, high_rating, similar, surprise
    genre = request.args.get("genre", "")
    movie_id = request.args.get("movieId", type=int)
    limit = request.args.get("limit", 5, type=int)

    if mode == "genre" and genre:
        result = _recommender.recommend_by_genre(genre, limit=limit)
    elif mode == "high_rating":
        result = _recommender.recommend_by_rating(limit=limit)
    elif mode == "similar" and movie_id:
        result = _recommender.recommend_similar(movie_id, limit=limit)
    elif mode == "surprise":
        result = _recommender.recommend_surprise(limit=limit)
    else:
        result = _recommender.recommend_popular(limit=limit)

    return jsonify({
        "success": True,
        "mode": mode,
        "data": result
    })


# ========== 筛选选项 ==========

@api.route("/filters", methods=["GET"])
def get_filters():
    """获取可用的筛选选项"""
    genres = sorted(set(m["genre"] for m in _movies))
    countries = sorted(set(m["country"] for m in _movies))
    years = sorted(set(m["year"] for m in _movies))

    return jsonify({
        "success": True,
        "data": {
            "genres": genres,
            "countries": countries,
            "yearRange": [min(years), max(years)]
        }
    })
