# LazyImage 组件

带渐进加载优化的图片组件，支持 blur-up 效果、加载状态和错误处理。

---

## 是什么

LazyImage 是一个图片加载增强组件，提供以下功能：

- **渐进加载**：先显示模糊缩略图，再平滑过渡到高清图
- **加载状态**：自动显示加载中的骨架屏
- **错误处理**：优雅处理加载失败，显示占位符
- **性能优化**：原生 lazy loading 支持

---

## 什么时候使用

所有图片加载场景都应使用 LazyImage：

- 加载大图/高清图
- 列表中的缩略图
- 用户上传的图片
- 任何网络加载的图片

```tsx
// ✅ 正确使用
<LazyImage src="large-image.jpg" />

// ❌ 错误：直接使用 img 标签
<img src="large-image.jpg" />
```

---

## 怎么使用

### 基础用法

```tsx
import { LazyImage } from '@/components/LazyImage'

// 最简用法
<LazyImage src="image.jpg" alt="描述" />
```

### blur-up 渐进加载

需要先准备一张缩略图/低质量图：

```tsx
<LazyImage 
  src="large-image.jpg"      // 高清图
  placeholder="thumb.jpg"    // 缩略图
  blurUp={true}              // 开启模糊过渡
/>
```

效果：
1. 先显示模糊的缩略图
2. 高清图加载完成后
3. 平滑过渡到高清图（opacity 0→1）

### 错误处理

```tsx
<LazyImage 
  src="image.jpg"
  fallbackSrc="fallback.jpg"  // 加载失败时显示
  onError={(err) => console.error(err)}  // 错误回调
/>
```

### 完整配置

```tsx
<LazyImage
  src="large-image.jpg"
  placeholder="thumb.jpg"
  fallbackSrc="error.jpg"
  blurUp={true}
  transitionDuration={300}  // 过渡时长(ms)
  className="rounded-lg"
  alt="图片描述"
  onLoad={() => console.log('加载完成')}
  onError={(err) => console.error(err)}
/>
```

---

## 属性说明

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `src` | `string` | 必填 | 图片地址 |
| `placeholder` | `string` | - | 占位图/缩略图 |
| `fallbackSrc` | `string` | - | 加载失败时的回退图 |
| `blurUp` | `boolean` | `true` | 是否启用 blur-up 效果 |
| `transitionDuration` | `number` | `300` | 过渡动画时长(ms) |
| `onLoad` | `() => void` | - | 加载完成回调 |
| `onError` | `(error: Error) => void` | - | 加载错误回调 |

---

## 典型场景

### 场景一：产品列表

```tsx
function ProductList() {
  const { data } = useAsync(fetchProducts, { immediate: true })

  return (
    <div className="grid">
      {data?.map(product => (
        <div key={product.id} className="product-card">
          <LazyImage
            src={product.image}
            placeholder={product.thumb}
            aspectRatio="1/1"
            className="rounded-lg"
          />
          <h3>{product.name}</h3>
        </div>
      ))}
    </div>
  )
}
```

### 场景二：用户头像

```tsx
function UserAvatar({ user }) {
  return (
    <LazyImage
      src={user.avatar}
      placeholder={user.avatarThumb}
      blurUp={true}
      className="rounded-full"
      style={{ width: 40, height: 40 }}
    />
  )
}
```

### 场景三：文章配图

```tsx
function ArticleImage({ src, alt }) {
  return (
    <figure>
      <LazyImage
        src={src}
        placeholder={`${src}?w=50`}  // 服务端缩略图
        blurUp={true}
        aspectRatio="16/9"
        className="rounded-lg"
        alt={alt}
      />
      <figcaption>{alt}</figcaption>
    </figure>
  )
}
```

### 场景四：背景图

```tsx
function HeroSection() {
  return (
    <div className="hero">
      <LazyImage
        src="hero-bg.jpg"
        placeholder="hero-bg-thumb.jpg"
        blurUp={true}
        className="absolute inset-0"
        style={{ objectFit: 'cover' }}
      />
      <div className="content">
        <h1>Welcome</h1>
      </div>
    </div>
  )
}
```

---

## blur-up 原理

```
┌─────────────────────────────────────────────────────────┐
│                    blur-up 工作流程                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1. 初始状态                                            │
│     ┌─────────────────┐                                │
│     │  ┌───────────┐  │  显示缩略图 + blur 模糊        │
│     │  │ 模糊图片  │  │  opacity: 1                    │
│     │  └───────────┘  │                                │
│     └─────────────────┘                                │
│                                                         │
│  2. 高清图加载中                                        │
│     ┌─────────────────┐                                │
│     │  ┌───────────┐  │                                │
│     │  │ 模糊图片  │  │  同时加载高清图                 │
│     │  └───────────┘  │                                │
│     │  ┌───────────┐  │                                │
│     │  │ 高清图    │  │  透明加载中                    │
│     │  │ (hidden)  │  │  opacity: 0                    │
│     │  └───────────┘  │                                │
│     └─────────────────┘                                │
│                                                         │
│  3. 加载完成 (过渡动画 300ms)                           │
│     ┌─────────────────┐                                │
│     │  ┌───────────┐  │                                │
│     │  │ 高清图    │  │  淡入显示                      │
│     │  └───────────┘  │  blur 图片淡出                 │
│     └─────────────────┘                                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 注意事项

### 1. 准备缩略图

blur-up 效果需要准备缩略图：
- 建议尺寸：原图的 1/10 ~ 1/5
- 格式：与原图相同（JPG/WebP）
- 可以使用服务端动态缩放（如 `image.jpg?w=50`）

### 2. 合理设置过渡时长

```tsx
// 快速过渡（适合小图）
<LazyImage transitionDuration={200} />

// 平滑过渡（适合大图）
<LazyImage transitionDuration={500} />
```

### 3. 配合 Skeleton 使用

当没有缩略图时，会显示骨架屏：

```tsx
// 无 placeholder 时显示骨架屏
<LazyImage src="large.jpg" />  // 加载中显示骨架屏

// 有 placeholder 时显示模糊图
<LazyImage src="large.jpg" placeholder="thumb.jpg" />
```

### 4. 错误边界

始终提供 fallbackSrc 或确保有错误展示：

```tsx
// ✅ 正确：有回退图
<LazyImage src="img.jpg" fallbackSrc="default.jpg" />

// ✅ 正确：有错误展示
<LazyImage src="img.jpg" />
// 加载失败会显示 "加载失败" 提示
```

---

## 相关文件

- [01-原则.md](./01-原则.md) - 核心原则
- [03-Skeleton.md](./03-Skeleton.md) - 骨架屏组件
- [07-场景对照表.md](./07-场景对照表.md) - 场景对照