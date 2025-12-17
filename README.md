# 🏪 商城管理系统

基于 Spring Boot + MySQL 的全栈商城后台管理系统

## 📖 项目简介

这是一个功能完整的商城后台管理系统，采用前后端分离架构，实现了用户管理、商品管理、订单管理、支付管理、购物车管理、收货地址管理等核心功能模块。系统包含完整的登录注册功能、权限控制、数据统计、文件上传等特性。

### ✨ 项目特色

- ✅ **完整的前后端交互** - REST API + 原生JavaScript
- ✅ **用户认证系统** - 登录、注册、会话管理
- ✅ **权限控制** - 未登录自动跳转
- ✅ **文件上传功能** - 支持图片上传和拖拽
- ✅ **数据统计展示** - 实时仪表盘
- ✅ **完整的CRUD操作** - 11个功能模块
- ✅ **友好的用户界面** - 现代化设计
- ✅ **实时数据更新** - 无需刷新页面
- ✅ **日期格式标准化** - 解决"Invalid Date"显示问题，统一日期时间格式

## 技术栈

### 后端
- Spring Boot 2.7.14
- Spring Data JPA
- MyBatis Plus 3.5.3.1
- MySQL 8.0
- Lombok
- FastJSON

### 前端
- HTML5
- CSS3
- JavaScript (原生)

## 🛠️ 功能模块

### 1、🏠 首页仪表盘
- 实时数据统计：注册用户数、商品数量、订单数量、总销售额
- 直观的数据卡片展示
- 自动计算和更新

### 2、👤 用户管理
- 用户列表展示（用户名、昵称、手机、邮箱、状态）
- 添加新用户（带表单验证）
- 编辑用户信息
- 删除用户
- 用户状态管理（正常/禁用）
- 登录功能（MD5密码加密）

### 3、📦 商品分类管理
- 分类列表展示
- 添加分类（名称、描述、排序）
- 编辑分类信息
- 删除分类
- 分类状态管理（启用/禁用）

### 4、📋 商品管理
- 商品列表展示（名称、分类、价格、库存、销量）
- 添加商品（关联分类）
- 编辑商品信息
- 删除商品
- 商品状态管理（上架/下架）
- 价格和库存管理

### 5、🏷️ 订单管理
- 订单列表展示（订单号、金额、状态、收货人）
- 查看订单详情（订单信息 + 商品明细）
- 订单状态流转：
  - 待支付 → 待发货 → 待收货 → 已完成
- 删除订单
- 订单搜索和筛选

### 6、💰 购物车管理
- 按用户ID查询购物车
- 显示购物车商品列表
- 显示商品详情（名称、单价、数量、小计）
- 自动计算总金额
- 删除单个购物车项
- 清空用户购物车

### 7、📊 支付记录管理
- 支付记录列表展示
- 查看支付单号、金额、状态
- 支付方式显示
- 支付时间记录
- 删除支付记录

### 8、📈 退款记录管理
- 退款记录列表展示
- 查看退款金额、原因、状态
- 退款审批功能：
  - 通过（待审核 → 已退款）
  - 拒绝（待审核 → 已拒绝）
- 删除退款记录
- 管理员专用操作接口：支持批量管理退款记录

### 9、📦 商品库存管理
- 库存列表展示
- 库存预警（低于10显示红色）
- 查看当前库存和销量
- 调整库存功能
- 库存状态显示（有货/缺货）

### 10、👥 用户头像管理
- 用户头像列表展示
- 头像预览功能
- **两种上传方式**：
  - 📷 **上传图片**：本地文件上传
    - 点击选择文件
    - 拖拽上传（Drag & Drop）
    - 实时预览
    - 上传进度条
  - 🔗 **输入URL**：使用图片链接
- 文件类型验证（只允许图片）
- 文件大小限制（最大5MB）

### 11、⚙️ 收货地址管理
- 按用户ID查询地址列表
- 添加收货地址（完整表单）
- 编辑地址信息
- 删除地址
- 设置默认地址
- 显示完整地址（省市区 + 详细地址）

## 项目结构

```
mall-management-system/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── mall/
│   │   │           ├── MallManagementApplication.java  # 启动类
│   │   │           ├── common/                         # 公共类
│   │   │           │   └── Result.java                 # 统一返回结果
│   │   │           ├── entity/                         # 实体类
│   │   │           │   ├── User.java
│   │   │           │   ├── Category.java
│   │   │           │   ├── Product.java
│   │   │           │   ├── Order.java
│   │   │           │   ├── OrderItem.java
│   │   │           │   ├── Cart.java
│   │   │           │   ├── Payment.java
│   │   │           │   ├── Refund.java
│   │   │           │   └── Address.java
│   │   │           ├── repository/                     # 数据访问层
│   │   │           ├── service/                        # 业务逻辑层
│   │   │           └── controller/                     # 控制器层
│   │   └── resources/
│   │       ├── application.yml                         # 配置文件
│   │       └── static/                                 # 静态资源
│   │           ├── index.html                          # 前端页面
│   │           ├── css/
│   │           │   └── style.css
│   │           └── js/
│   │               └── app.js
│   └── test/
├── sql/
│   └── init.sql                                        # 数据库初始化脚本
├── pom.xml                                             # Maven配置
└── README.md                                           # 项目说明
```

## 快速开始

### 环境要求

- JDK 1.8 或以上
- Maven 3.6+
- MySQL 8.0+
- IntelliJ IDEA (推荐)

### 安装步骤

#### 1. 克隆项目

```bash
cd d:\AAAAAAA商城管理系统
```

#### 2. 数据库初始化

**方法1：使用命令行**

```bash
# 进入项目目录
cd d:\AAAAAAA商城管理系统

# 执行初始化脚本（创建数据库和表）
mysql -u root -p < sql/init.sql

# 输入你的MySQL密码
# 例如：123456
```

**方法2：使用 MySQL Workbench 或 Navicat**

1. 打开 MySQL 客户端工具
2. 连接到你的 MySQL 数据库
3. 打开 `sql/init.sql` 文件
4. 执行整个脚本

**方法3：在 MySQL 命令行中执行**

```sql
-- 登录 MySQL
mysql -u root -p

-- 执行脚本
source d:/AAAAAAA商城管理系统/sql/init.sql;

-- 退出
exit;
```

**重要：更新用户密码**

初始化后，必须执行密码更新脚本：

```bash
mysql -u root -p < sql/update_passwords.sql
```

**（可选）添加测试数据**

如果需要测试购物车和地址功能，执行：

```bash
mysql -u root -p < sql/test_data.sql
```

**验证数据库创建成功**

```sql
-- 登录 MySQL
mysql -u root -p

-- 查看数据库
SHOW DATABASES;

-- 应该能看到 mall_db

-- 使用数据库
USE mall_db;

-- 查看表
SHOW TABLES;

-- 应该能看到 9 个表：users, category, product, orders, order_item, cart, payment, refund, address

-- 查看用户数据
SELECT * FROM users;
```

#### 3. 修改数据库配置

编辑 `src/main/resources/application.yml`，修改数据库连接信息：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/mall_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: root  # 修改为你的数据库密码
```

#### 4. 使用 IDEA 打开项目

1. 打开 IntelliJ IDEA
2. 选择 `File` -> `Open`
3. 选择项目目录 `d:\AAAAAAA商城管理系统`
4. 等待 Maven 依赖下载完成

#### 5. 运行项目

在 IDEA 中找到 `MallManagementApplication.java`，右键选择 `Run` 运行项目。

或者使用 Maven 命令：

```bash
mvn spring-boot:run
```

#### 6. 访问系统

**重要：端口已更改为 8081**

打开浏览器访问以下地址：

| 功能 | 访问地址 | 说明 |
|------|----------|------|
| **登录页面** | http://localhost:8081/api/login.html | 系统登录入口 |
| **注册页面** | http://localhost:8081/api/register.html | 新用户注册 |
| **管理后台** | http://localhost:8081/api/index.html | 需要先登录 |
| **API接口** | http://localhost:8081/api/ | REST API基础地址 |

**测试账号（已预置）**
 
| 用户名 | 密码 | 用户ID | 角色 | 说明 |
|--------|------|--------|------|------|
| `admin` | `admin123` | 1 | 管理员 | 具有所有权限 |
| `user1` | `123456` | 2 | 普通用户 | 用于测试购物车和地址 |
| `user2` | `123456` | 3 | 普通用户 | 用于测试购物车和地址 |

**首次访问流程**

1. 访问登录页面：http://localhost:8081/api/login.html
2. 输入用户名：`admin`
3. 输入密码：`admin123`
4. 点击“登录”按钮
5. 登录成功后自动跳转到管理后台
6. 右上角显示当前登录用户
7. 点击左侧菜单切换不同功能模块

**注意事项**

- ✅ 确保 MySQL 服务已启动
- ✅ 确保端口 8081 未被占用
- ✅ 确保已执行 `update_passwords.sql` 脚本
- ✅ 如果无法访问，检查后端服务是否正常运行
- ✅ 如果登录失败，检查数据库密码是否正确

## API 接口

### 仪表盘
- `GET /api/dashboard/data` - 获取仪表盘数据

### 用户管理
- `GET /api/users` - 获取用户列表
- `GET /api/users/{id}` - 获取用户详情
- `POST /api/users` - 创建用户
- `PUT /api/users/{id}` - 更新用户
- `DELETE /api/users/{id}` - 删除用户
- `POST /api/users/login` - 用户登录

### 商品分类管理
- `GET /api/categories` - 获取分类列表
- `GET /api/categories/{id}` - 获取分类详情
- `POST /api/categories` - 创建分类
- `PUT /api/categories/{id}` - 更新分类
- `DELETE /api/categories/{id}` - 删除分类

### 商品管理
- `GET /api/products` - 获取商品列表
- `GET /api/products/{id}` - 获取商品详情
- `GET /api/products/category/{categoryId}` - 根据分类获取商品
- `GET /api/products/search?keyword=` - 搜索商品
- `POST /api/products` - 创建商品
- `PUT /api/products/{id}` - 更新商品
- `DELETE /api/products/{id}` - 删除商品

### 订单管理
- `GET /api/orders` - 获取订单列表
- `GET /api/orders/{id}` - 获取订单详情
- `GET /api/orders/{id}/items` - 获取订单明细
- `GET /api/orders/user/{userId}` - 获取用户订单
- `POST /api/orders` - 创建订单
- `PUT /api/orders/{id}/status` - 更新订单状态
- `DELETE /api/orders/{id}` - 删除订单

### 购物车管理
- `GET /api/cart/user/{userId}` - 获取用户购物车
- `POST /api/cart` - 添加到购物车
- `PUT /api/cart/{id}` - 更新购物车数量
- `DELETE /api/cart/{id}` - 删除购物车项
- `DELETE /api/cart/user/{userId}` - 清空购物车

### 支付记录管理
- `GET /api/payments` - 获取支付记录列表
- `GET /api/payments/{id}` - 获取支付记录详情
- `GET /api/payments/user/{userId}` - 获取用户支付记录
- `POST /api/payments` - 创建支付记录
- `PUT /api/payments/{id}/status` - 更新支付状态
- `DELETE /api/payments/{id}` - 删除支付记录

### 退款记录管理
- `GET /api/refunds` - 获取退款记录列表
- `GET /api/refunds/{id}` - 获取退款记录详情
- `GET /api/refunds/user/{userId}` - 获取用户退款记录
- `POST /api/refunds` - 创建退款申请
- `PUT /api/refunds/{id}/status` - 更新退款状态
- `DELETE /api/refunds/{id}` - 删除退款记录

### 收货地址管理
- `GET /api/addresses/user/{userId}` - 获取用户地址列表
- `GET /api/addresses/{id}` - 获取地址详情
- `POST /api/addresses` - 创建地址
- `PUT /api/addresses/{id}` - 更新地址
- `DELETE /api/addresses/{id}` - 删除地址

## 测试账号

系统已预置测试数据：

- 管理员账号：`admin` / `admin123`
- 测试用户1：`user1` / `123456`
- 测试用户2：`user2` / `123456`

## 数据库设计

系统包含以下数据表：

- `users` - 用户表
- `category` - 商品分类表
- `product` - 商品表
- `orders` - 订单表
- `order_item` - 订单明细表
- `cart` - 购物车表
- `payment` - 支付记录表
- `refund` - 退款记录表
- `address` - 收货地址表

详细的表结构请查看 `sql/init.sql` 文件。

## 注意事项

1. 首次运行前请确保 MySQL 服务已启动
2. 确保 8081 端口未被占用
3. 如需修改端口，请在 `application.yml` 中修改 `server.port` 配置
4. 密码使用 MD5 加密存储
5. 前端页面使用原生 JavaScript，无需额外构建

## 开发建议

1. 使用 IntelliJ IDEA 打开项目可获得最佳开发体验
2. 建议安装 Lombok 插件
3. 可以使用 Postman 或其他工具测试 API 接口
4. 前端可以根据需要集成 Vue、React 等框架进行改造

## 常见问题

### 1. 启动时提示数据库连接失败

检查 MySQL 服务是否启动，数据库配置是否正确。

### 2. 前端页面显示"加载失败"

检查后端服务是否正常启动，浏览器控制台是否有跨域错误。

### 3. 密码登录失败

测试账号密码已在数据库中预置，请使用提供的测试账号。

## 后续优化

- [ ] 添加用户权限管理（RBAC）
- [ ] 集成文件上传功能
- [ ] 添加数据导出功能
- [ ] 完善前端表单验证
- [ ] 添加日志记录功能
- [ ] 集成 Redis 缓存
- [ ] 添加消息队列支持
- [ ] 完善订单状态流转
- [ ] 添加统计报表功能

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎反馈。
