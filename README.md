# MovieScope - 电影数据分析系统

基于 Flask 的电影数据可视化分析系统，提供电影数据仪表盘、统计分析、智能推荐等功能。

## 技术栈

- **后端**：Flask + Flask-CORS
- **前端**：HTML5 + CSS3 + JavaScript（ECharts 图表）
- **数据**：JSON 本地存储

## 功能

-   **数据仪表盘**：可视化展示电影评分、票房、类型分布等
-   **统计分析**：电影排行榜、分类统计、年代分布
-   **智能推荐**：热门推荐、高分推荐、类型推荐
-   **RESTful API**：完整的 JSON 数据接口

## 快速开始

### 1. 安装依赖

```
pip install -r requirements.txt
```

### 2. 启动

```
python run.py
```

### 3. 访问

| 地址 | 说明 |
|------|------|
| `http://localhost:5000` | 数据仪表盘 |
| `http://localhost:5000/api/stats` | 统计接口 |
| `http://localhost:5000/api/movies` | 电影列表 |
| `http://localhost:5000/api/recommend?mode=popular` | 推荐接口 |

## 项目结构

```
├── run.py                  # 一键启动
├── requirements.txt        # Python 依赖
├── backend/
│   ├── app.py              # Flask 主入口
│   ├── api/routes.py       # API 路由
│   ├── services/
│   │   ├── analyzer.py     # 数据分析
│   │   └── recommender.py  # 推荐算法
│   └── data/movies.json    # 电影数据
└── frontend/
    ├── index.html          # 仪表盘页面
    ├── css/style.css       # 样式
    └── js/
        ├── dashboard.js    # 仪表盘逻辑
        └── charts.js       # 图表组件
```
