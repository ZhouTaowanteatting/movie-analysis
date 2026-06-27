"""
电影推荐引擎
基于内容相似度的协同推荐
"""
import random
from typing import Optional


class MovieRecommender:
    """电影推荐器"""

    def __init__(self, movies: list):
        self.movies = movies

    def _get_movie_by_id(self, movie_id: int) -> Optional[dict]:
        """根据ID获取电影"""
        for m in self.movies:
            if m["id"] == movie_id:
                return m
        return None

    def recommend_by_genre(self, genre: str, limit: int = 5, exclude_id: Optional[int] = None) -> list:
        """基于类型推荐"""
        candidates = [m for m in self.movies if m["genre"] == genre and m["id"] != exclude_id]
        candidates = sorted(candidates, key=lambda m: m["rating"], reverse=True)
        return [
            {"title": m["title"], "genre": m["genre"], "rating": m["rating"],
             "year": m["year"], "summary": m["summary"][:60] + "..."}
            for m in candidates[:limit]
        ]

    def recommend_by_rating(self, min_rating: float = 9.0, limit: int = 5, exclude_id: Optional[int] = None) -> list:
        """基于高评分推荐"""
        candidates = [m for m in self.movies if m["rating"] >= min_rating and m["id"] != exclude_id]
        random.shuffle(candidates)
        return [
            {"title": m["title"], "rating": m["rating"], "year": m["year"],
             "genre": m["genre"], "summary": m["summary"][:60] + "..."}
            for m in candidates[:limit]
        ]

    def recommend_similar(self, movie_id: int, limit: int = 5) -> list:
        """基于电影相似度推荐（综合类型、评分、年代）"""
        target = self._get_movie_by_id(movie_id)
        if not target:
            return []

        scored = []
        for m in self.movies:
            if m["id"] == movie_id:
                continue
            score = 0
            # 类型匹配
            if m["genre"] == target["genre"]:
                score += 40
            # 评分接近
            rating_diff = abs(m["rating"] - target["rating"])
            score += max(0, 30 - rating_diff * 15)
            # 年代接近
            year_diff = abs(m["year"] - target["year"])
            score += max(0, 20 - year_diff * 2)
            # 国家相同
            if m["country"] == target["country"]:
                score += 10
            scored.append((score, m))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [
            {
                "title": m["title"],
                "similarity": min(round(s / 100, 2), 1.0),
                "genre": m["genre"],
                "rating": m["rating"],
                "year": m["year"],
                "summary": m["summary"][:60] + "..."
            }
            for s, m in scored[:limit]
        ]

    def recommend_surprise(self, limit: int = 3) -> list:
        """随机惊喜推荐"""
        candidates = random.sample(self.movies, min(limit, len(self.movies)))
        return [
            {"title": m["title"], "rating": m["rating"], "year": m["year"],
             "genre": m["genre"], "summary": m["summary"][:60] + "...",
             "country": m["country"]}
            for m in candidates
        ]

    def recommend_popular(self, limit: int = 5) -> list:
        """热门推荐（综合评分和票房）"""
        # 标准化后综合得分
        max_box = max(m["boxOffice"] for m in self.movies)
        scored = []
        for m in self.movies:
            box_score = m["boxOffice"] / max_box * 50
            rating_score = m["rating"] / 10 * 50
            total = box_score + rating_score
            scored.append((total, m))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [
            {"title": m["title"], "rating": m["rating"], "boxOffice": m["boxOffice"],
             "year": m["year"], "genre": m["genre"], "summary": m["summary"][:60] + "...",
             "popularityScore": round(s, 1)}
            for s, m in scored[:limit]
        ]
