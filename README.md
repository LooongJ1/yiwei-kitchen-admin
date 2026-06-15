# 一味厨房管理端

项目名称：一味厨房管理端

项目定位：平台管理员使用的 Web 管理后台。

## 技术栈

- Vue 3
- Vite
- TypeScript
- Element Plus
- Pinia
- Vue Router
- Axios
- ECharts
- SCSS

## 接口来源

管理端通过 `yiwei-kitchen-backend` 提供的 `/api/admin` API 访问服务端。

本项目不连接数据库，不使用 Prisma，不使用 Supabase，不直接访问 PostgreSQL。

## 当前阶段

已实现：

- 登录页
- admin token 持久化
- 路由守卫
- 基础后台 Layout
- Dashboard summary
- 退出登录
- 401 自动回登录页
- 用户管理页面：列表 / 详情 / 禁用 / 恢复
- 菜谱管理页面：列表 / 详情 / 推荐 / 取消推荐 / 下架 / 恢复 / 软删除
- 食材基础库管理：列表 / 筛选 / 分页 / 详情 / 新增 / 编辑 / 启用 / 停用
- 食材基础库字段维护：别名 / 默认单位 / 默认保质期 / 储存建议 / 排序 / 权限控制
- 家庭管理页面：列表 / 详情，只读
- 食材库存页面：列表 / 详情，只读
- 购物清单页面：列表 / 详情，只读
- 文件管理页面：列表 / 详情 / 标记异常

未实现：

- 家庭 / 用户食材库存 / 购物清单编辑和删除
- 食材基础库删除、批量导入、图片、营养数据和多语言
- 文件删除
- 文件批量清理
- 权限管理页面
- 积分 / 评论 / 菜谱广场
- 复杂图表
- 操作日志页面

## 管理端 MVP 范围调整

当前已实现：

- 食材基础库管理

后续优先：

- 文件管理
- 操作日志页面

暂不作为 MVP 独立运营页面：

- 家庭管理
- 用户食材库存管理
- 购物清单管理

当前已实现的家庭、食材库存、购物清单只读页面应视为数据排查能力，不代表后续 MVP 继续按独立运营模块扩展。

食材基础库管理的是平台默认食材资料，不是用户家庭私人食材库存；该页面不调用 `/admin/ingredients`，只对接 `/admin/ingredient-catalogs`。

## 启动命令

```powershell
npm install
npm run dev
npm run build
```

## 环境变量

参考 `.env.example`：

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_TITLE=一味厨房管理端
```

不要提交 `.env` 或任何真实 token、secret、密码、私有后端地址配置。
