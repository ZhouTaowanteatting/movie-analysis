"""
电影数据分析引擎
提供统计数据、趋势分析、分布计算
"""
from collections import Counter
from typing import Optional


class MovieAnalyzer:
    """电影数据分析器"""

    def __init__(self, movies: list):
        self.movies = movies

    def get_basic_stats(self) -> dict:
        """获取基础统计数据"""
        if not self.movies:
            return {}

        total = len(self.movies)
        avg_rating = round(sum(m["rating"] for m in self.movies) / total, 1)
        total_box = sum(m["boxOffice"] for m in self.movies)
        avg_duration = sum(m["duration"] for m in self.movies) // total

        # 最高评分电影
        top_movie = max(self.movies, key=lambda m: m["rating"])
        # 最高票房电影
        top_box_movie = max(self.movies, key=lambda m: m["boxOffice"])

        # 年份范围
        years = [m["year"] for m in self.movies]

        return {
            "totalMovies": total,
            "averageRating": avg_rating,
            "totalBoxOffice": total_box,
            "averageDuration": avg_duration,
            "topRatedMovie": top_movie["title"],
            "topRatedScore": top_movie["rating"],
            "topBoxMovie": top_box_movie["title"],
            "topBoxRevenue": top_box_movie["boxOffice"],
            "yearRange": f"{min(years)}-{max(years)}"
        }

    def get_genre_distribution(self) -> list:
        """获取类型分布"""
        genres = [m["genre"] for m in self.movies]
        counter = Counter(genres)
        return [
            {"name": genre, "count": count}
            for genre, count in sorted(counter.items(), key=lambda x: x[1], reverse=True)
        ]

    def get_year_distribution(self) -> list:
        """获取年代分布"""
        year_groups = {}
        for m in self.movies:
            decade = (m["year"] // 10) * 10
            label = f"{decade}s"
            if label not in year_groups:
                year_groups[label] = []
            year_groups[label].append(m)

        return [
            {
                "decade": decade,
                "count": len(movies),
                "avgRating": round(sum(m["rating"] for m in movies) / len(movies), 1),
                "totalBoxOffice": sum(m["boxOffice"] for m in movies)
            }
            for decade, movies in sorted(year_groups.items())
        ]

    def get_country_distribution(self) -> list:
        """获取国家/地区分布"""
        countries = [m["country"] for m in self.movies]
        counter = Counter(countries)
        return [
            {"name": country, "count": count}
            for country, count in sorted(counter.items(), key=lambda x: x[1], reverse=True)
        ]

    def get_rating_distribution(self) -> list:
        """获取评分区间分布"""
        ranges = [
            ("9.5-10.0", 9.5, 10.0),
            ("9.0-9.4", 9.0, 9.4),
            ("8.5-8.9", 8.5, 8.9),
            ("8.0-8.4", 8.0, 8.4),
            ("7.5-7.9", 7.5, 7.9),
            ("7.0-7.4", 7.0, 7.4),
        ]
        result = []
        for label, low, high in ranges:
            count = sum(1 for m in self.movies if low <= m["rating"] <= high)
            result.append({"range": label, "count": count})
        return result

    def get_top_box_office(self, limit: int = 10) -> list:
        """获取票房排行榜"""
        sorted_movies = sorted(self.movies, key=lambda m: m["boxOffice"], reverse=True)
        return [
            {
                "title": m["title"],
                "boxOffice": m["boxOffice"],
                "year": m["year"],
                "country": m["country"],
                "genre": m["genre"]
            }
            for m in sorted_movies[:limit]
        ]

    def get_top_rated(self, limit: int = 10) -> list:
        """获取评分排行榜"""
        sorted_movies = sorted(self.movies, key=lambda m: m["rating"], reverse=True)
        return [
            {
                "title": m["title"],
                "rating": m["rating"],
                "year": m["year"],
                "director": m["director"],
                "country": m["country"]
            }
            for m in sorted_movies[:limit]
        ]

    def get_duration_distribution(self) -> list:
        """获取片长分布"""
        ranges = [
            ("< 90分钟", 0, 89),
            ("90-120分钟", 90, 120),
            ("121-150分钟", 121, 150),
            ("151-180分钟", 151, 180),
            ("> 180分钟", 181, 999),
        ]
        result = []
        for label, low, high in ranges:
            count = sum(1 for m in self.movies if low <= m["duration"] <= high)
            result.append({"range": label, "count": count})
        return result

    def get_box_office_by_genre(self) -> list:
        """各类型总票房"""
        genre_box = {}
        for m in self.movies:
            genre = m["genre"]
            if genre not in genre_box:
                genre_box[genre] = 0
            genre_box[genre] += m["boxOffice"]
        return [
            {"genre": g, "totalBoxOffice": b}
            for g, b in sorted(genre_box.items(), key=lambda x: x[1], reverse=True)
        ]

    def get_all_stats(self) -> dict:
        """获取所有统计数据的汇总"""
        return {
            "basic": self.get_basic_stats(),
            "genreDistribution": self.get_genre_distribution(),
            "yearDistribution": self.get_year_distribution(),
            "countryDistribution": self.get_country_distribution(),
            "ratingDistribution": self.get_rating_distribution(),
            "topBoxOffice": self.get_top_box_office(10),
            "topRated": self.get_top_rated(10),
            "durationDistribution": self.get_duration_distribution(),
            "boxOfficeByGenre": self.get_box_office_by_genre(),
        }
