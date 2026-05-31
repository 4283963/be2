## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["Vue3 + Vite"]
        B["ECharts 可视化"]
        C["Tailwind CSS"]
    end
    subgraph "后端层"
        D["Node.js Express"]
        E["WebSocket 实时通信"]
        F["REST API"]
    end
    subgraph "数据层"
        G["SQLite 数据库"]
        H["实时数据缓存"]
    end
    subgraph "设备层"
        I["蓝牙漆面仪"]
    end
    A -->|HTTP/WebSocket| D
    D --> G
    I -->|蓝牙数据| D
```

## 2. 技术选型

### 2.1 前端技术栈
- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **UI 样式**: Tailwind CSS
- **图表库**: ECharts
- **路由**: Vue Router
- **状态管理**: Pinia
- **图标**: Lucide Vue

### 2.2 后端技术栈
- **框架**: Express.js
- **实时通信**: Socket.io
- **数据库**: SQLite + Prisma ORM
- **类型支持**: TypeScript

## 3. 路由定义

### 前端路由
| 路由 | 页面 | 说明 |
|------|------|------|
| / | 首页 | 车辆列表、统计概览 |
| /detection/:id | 车辆检测页 | 实时检测、ECharts可视化 |
| /report/:id | 车辆报告页 | 检测报告详情 |
| /alerts | 报警中心 | 异常事件列表 |

### 后端 API 路由
| 方法 | 路由 | 说明 |
|------|------|------|
| POST | /api/vehicles | 创建车辆 |
| GET | /api/vehicles | 获取车辆列表 |
| GET | /api/vehicles/:id | 获取车辆详情 |
| POST | /api/detection | 上传检测数据 |
| GET | /api/detection/:vehicleId | 获取车辆检测数据 |
| GET | /api/alerts | 获取报警列表 |
| POST | /api/reports | 生成检测报告 |
| GET | /api/reports/:id | 获取报告详情 |

## 4. WebSocket 事件
| 事件名 | 方向 | 说明 |
|---------|------|------|
| detection:data | 客户端→服务端 | 上传实时检测数据 |
| detection:update | 服务端→客户端 | 推送检测数据更新 |
| detection:alert | 服务端→客户端 | 推送异常报警 |

## 5. 服务端架构

```mermaid
graph TD
    A["WebSocket 连接"] --> B["Detection Controller"]
    C["REST API Controller"]
    B --> D["Detection Service"]
    C --> D
    D --> E["Alert Service"]
    D --> F["Vehicle Service"]
    E --> G["Repository"]
    F --> G
    G --> H["SQLite Database"]
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    VEHICLE {
        Int id PK
        String vin
        String brand
        String model
        Int year
        String color
        DateTime createdAt
    }
    DETECTION {
        Int id PK
        Int vehicleId FK
        String panelName
        Float thickness
        DateTime timestamp
    }
    ALERT {
        Int id PK
        Int vehicleId FK
        String panelName
        Float thickness
        Float threshold
        String level
        DateTime createdAt
    }
    REPORT {
        Int id PK
        Int vehicleId FK
        Json data
        DateTime createdAt
    }
    VEHICLE ||--o{ DETECTION : has
    VEHICLE ||--o{ ALERT : has
    VEHICLE ||--o{ REPORT : has
```

### 6.2 数据表定义

#### Vehicle 表
```sql
CREATE TABLE Vehicle (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vin TEXT UNIQUE NOT NULL,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    color TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### Detection 表
```sql
CREATE TABLE Detection (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicleId INTEGER NOT NULL,
    panelName TEXT NOT NULL,
    thickness REAL NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicleId) REFERENCES Vehicle(id)
);
```

#### Alert 表
```sql
CREATE TABLE Alert (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicleId INTEGER NOT NULL,
    panelName TEXT NOT NULL,
    thickness REAL NOT NULL,
    threshold REAL NOT NULL,
    level TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicleId) REFERENCES Vehicle(id)
);
```

#### Report 表
```sql
CREATE TABLE Report (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicleId INTEGER NOT NULL,
    data TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicleId) REFERENCES Vehicle(id)
);
```

### 6.3 新车标准漆面厚度配置
```typescript
// 各板件标准厚度（微米
const STANDARD_THICKNESS = {
  '引擎盖': 120,
  '左前翼子板': 110,
  '右前翼子板': 110,
  '左前门': 100,
  '右前门': 100,
  '左后门': 100,
  '右后门': 100,
  '车顶': 130,
  '后备箱盖': 120,
  '后保险杠': 100,
};

// 报警阈值（超出标准值的百分比
const ALERT_THRESHOLD = 2.0; // 200%
const WARNING_THRESHOLD = 1.5; // 150%
```
