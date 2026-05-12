# Design System Specification: The Tactile Oasis

## 1. Overview & Creative North Star

**Creative North Star: "The Digital Sanctuary"**
This design system moves beyond the utility of a social platform to create a "healing" digital environment. We reject the cold, rigid grids of traditional apps in favor of **Organic Fluidity**. The experience should feel like a collection of soft, "jelly-like" modules floating in a warm, breathable space. By leveraging asymmetric layouts, overlapping elements, and high-contrast typography scales, we transform a standard pet app into a premium editorial experience.

**The Editorial Edge:**
To break the "template" look, we utilize "The Offset Principle." Hero images should never be perfectly centered; they should bleed off the edge or overlap with floating typography. This creates a sense of motion and life, mimicking the unpredictable and joyful nature of pets.

---

## 2. Colors: Tonal Depth & Warmth

We utilize a sophisticated palette that prioritizes "Warmth" over "White." Every surface is intentional, designed to reduce eye strain and evoke a sense of comfort.

### The Color Logic

* **Primary (`#a44a00` / `primary_container: #f9873e`):** Our "Warm Orange." Use this for high-energy actions and brand moments.
* **Secondary (`#007260`):** Our "Mint Green." Used for health, wellness, and "verified" pet status.
* **Tertiary (`#7f4cb2`):** Our "Bright Purple." Reserved for premium features, VIP status, or "Sparkle" moments.

### The "No-Line" Rule

**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning. Boundaries must be defined solely through:

1. **Background Shifts:** Placing a `surface_container_low` section against a `background` base.
2. **Tonal Transitions:** Using the `surface_variant` to ground a component.

### Surface Hierarchy & Nesting

Treat the UI as a series of physical layers. Each inner container uses a higher or lower tier to define hierarchy:

* **Level 0 (Base):** `background` (#fffcf7).
* **Level 1 (Sections):** `surface_container_low` (#fcf9f4).
* **Level 2 (Active Cards):** `surface_container` (#f6f3ee).
* **Level 3 (Floating Elements):** `surface_container_highest` (#eae8e2).

### The "Glass & Gradient" Rule

To elevate the "trendy" feel, use **Glassmorphism** for bottom navigation bars and floating action buttons (FABs). Use `surface` colors at 80% opacity with a `24px` backdrop-blur.

* **Signature Textures:** Apply a subtle linear gradient from `primary` to `primary_container` on large buttons to give them a "jelly" dimension that feels touchable and premium.

---

## 3. Typography: The Editorial Voice

We use **Plus Jakarta Sans** for its modern, friendly, yet sophisticated geometry. The scale is intentionally dramatic to create a clear information hierarchy.

* **Display (lg/md):** Used for "Hero" moments (e.g., a pet's name on a profile). Use tight letter-spacing (-0.02em) to make it feel custom.
* **Headline (lg/md):** Used for section titles. These should feel authoritative and provide the "editorial" anchor for the page.
* **Title (md/sm):** Reserved for card headers and navigation labels.
* **Body (lg/md):** The workhorse. Set with generous line-height (1.6) to maintain the "healing" and airy vibe.
* **Labels:** Always uppercase with +0.05em tracking when used for categories to differentiate from body text.

---

## 4. Elevation & Depth: Tonal Layering

Traditional shadows are too "tech." We use **Ambient Depth**.

* **The Layering Principle:** Instead of shadows, stack `surface_container_lowest` cards on a `surface_container_low` background. This creates a soft, natural lift.
* **Ambient Shadows:** When an element *must* float (e.g., a "Post" button), use a shadow tinted with the brand color: `rgba(164, 74, 0, 0.08)` with a `32px` blur and `12px` Y-offset.
* **The "Ghost Border" Fallback:** If a container lacks contrast on a specific image background, use a "Ghost Border": `outline_variant` at 15% opacity. Never use 100% opaque lines.
* **Softness:** All containers must adhere to the `xl` (3rem/48px) or `lg` (2rem/32px) roundedness scale to maintain the "cloud" feel.

---

## 5. Components

### Buttons (The "Jelly" CTA)

* **Primary:** High-gloss gradient (`primary` to `primary_container`), `xl` corner radius. High-contrast `on_primary` text.
* **Secondary:** `surface_container_high` background with `primary` colored text. No border.
* **Tertiary:** Ghost style. No background, purely `primary` text with an icon.

### Cards & Lists (The "Floating" Feed)

* **Constraint:** Forbid divider lines. Separate list items using `16px` of vertical whitespace or by alternating background tones (`surface_container_low` vs `surface_container_lowest`).
* **Interaction:** Cards should have a subtle "shrink" transform (0.98) on press to mimic physical squishiness.

### Input Fields

* **Style:** Pill-shaped (`full` radius). Use `surface_container` as the background.
* **States:** On focus, the background shifts to `surface_bright` with a soft `primary` ambient shadow. No heavy outlines.

### Featured Component: "The Pet Bubble"

A custom avatar component using a `24px` border radius and a thick `surface_container_lowest` frame to make pet photos pop like stickers on a page.

---

## 6. Do's and Don'ts

### Do:

* **Do** use generous whitespace (32px+) between major sections.
* **Do** overlap images with text to create an editorial, magazine-like feel.
* **Do** use "Mint Green" (`secondary`) for health and "Warm Orange" (`primary`) for social interactions.
* **Do** use `display-lg` typography for single-word emotional anchors.

### Don't:

* **Don't** use 1px solid borders to separate content.
* **Don't** use pure black (#000000) for text; use `on_surface` (#383835).
* **Don't** use sharp corners (anything less than 16px).
* **Don't** crowd the screen. If it feels busy, remove a container and use whitespace instead.

## 1. 设计理念 (Design Concept)

- **视觉感受**：温暖、安全、高端、现代化。
- **核心形态**：卡片式布局（Card-based）、大圆角、微渐变、高对比度的强调色。
- **交互特征**：明显的 Hover 态反馈（边框变色、图标放大）、Q弹的点击反馈（Jelly 动效）、平滑的过渡动画。

---

## 2. 色彩系统 (Color Palette)

本系统采用偏向大地色（Earth Tones）与温暖橙色的调色板，辅以深灰色文字和柔和的米色背景。

### 品牌色 (Brand / Primary)

用于主按钮、选中状态、强调文字和核心图标。

- **Primary (主色)**: `#a44a00` (深赤陶橙 / 棕橙色) - 用于主要边框、文字强调、主按钮渐变起点。
- **Primary Container (亮主色)**: `#f9873e` (明亮橙) - 用于主按钮渐变终点、选中态的浅色背景框、次要强调。
- **Primary Light (极浅主色)**: `#fff4ed` - 仅用于卡片被选中时的背景底色。

### 中性色 & 背景色 (Surface / Background)

页面由多层米白/浅灰色块叠加，形成层次感，**坚决避免使用纯白背景（除非特定的输入框内）**。

- **Background (最底层背景)**: `#fffcf7` (暖米白色) - 整个网页的 Body 背景色。
- **Surface Low (低层级卡片)**: `#fcf9f4` - 常规卡片的默认背景色。
- **Surface (中层级卡片)**: `#f6f3ee` - 需要轻微突出的区域背景。
- **Surface High (高层级区域)**: `#f0eee8` - 表单输入框、悬停时的背景色。
- **Outline (边框线)**: `#bbb9b4` - 未选中状态的卡片边框、分割线。

### 文本色 (Typography Colors)

- **On-Surface (主文本)**: `#383835` (深炭灰) - 用于标题、正文主内容（不使用纯黑）。
- **On-Surface-Variant (次要文本)**: `#656461` (中灰) - 用于说明性文字、小字、未选中的标签。

### 功能色 (Semantic Colors)

- **Secondary (安全/保障/通过)**: `#007260` (深青绿色) - 用于官方协议、保障声明、多宠优惠提示、Switch开关打开状态。
- **Secondary Container (浅青绿)**: `#9bf3dc` - 安全提示区块的背景色。
- **Error (警告/风控)**: `#be2d06` (深红色) - 用于风控限额阻断提示、节假日溢价提示。

---

## 3. 排版与字体 (Typography)

- **主字体**: `Plus Jakarta Sans`, sans-serif (请通过 Google Fonts 引入)。
- **字体权重控制**：
  - **超大标题 (H1)**: `text-4xl` 或 `text-5xl`, `font-extrabold` (极粗体)，颜色为主文本色。
  - **模块标题 (H2)**: `text-xl` 或 `text-2xl`, `font-bold` (粗体)。
  - **标签/小标题**: 常配合 `uppercase tracking-widest` (大写且加宽字间距)，字号 `text-xs`，用于输入框上方的提示语。
  - **按钮文字**: `text-lg font-black` (黑体/最粗)，确保按钮视觉重量感。

---

## 4. 布局规范 (Layout & Grid)

### 页面框架

- **最大宽度**: `max-w-7xl` (对应 Tailwind 的 1280px)。
- **内边距**: 移动端 `px-6`，桌面端 `lg:px-8`。上下留白要充足，通常顶部 `pt-12`，底部 `pb-24`。

### 黄金分割响应式布局 (8:4 比例)

对于带有“订单摘要/购物车”的页面，严格采用 CSS Grid 的 12 栏布局：

- **左侧内容区 (左 8)**: `lg:col-span-8 space-y-10` (各区块之间保持较大间距)。
- **右侧侧边栏 (右 4)**: `lg:col-span-4 lg:sticky lg:top-28` (必须做成**吸顶效果**，随页面滚动悬浮在右侧)。

---

## 5. UI 组件视觉规范 (Components)

### 5.1 卡片 (Cards)

所有的内容区块都是卡片，不使用硬生生的直角边框。

- **大圆角**: `rounded-xl` (通常对应 24px)。
- **内边距**: 较宽松，通常为 `p-6` 或 `p-8`。
- **未选中态**: 背景 `#fcf9f4`，边框 `border-2 border-transparent`（为悬停预留位置）。
- **悬停态 (Hover)**: 出现细微边框 `hover:border-[#bbb9b4]`。
- **选中态 (Active/Selected)**: 边框变为亮橙色 `border-[#f9873e]`，背景变为极浅橙色 `bg-[#fff4ed]`，右上角出现 Primary 色的勾选图标。

### 5.2 按钮 (Buttons)

- **主 CTA（行动召唤）按钮**:
  - 圆角：`rounded-xl` 或 `rounded-full`。
  - 颜色：渐变色 `bg-gradient-to-r from-[#a44a00] to-[#f9873e]`。
  - 阴影：带有品牌色的发光阴影 `shadow-xl shadow-[#a44a00]/20`。
  - 交互：加入专用的 **Jelly (果冻) 点击动效**。
- **次要标签/胶囊按钮**:
  - 用于卡片内部的选项（如“喂养”、“代遛”）。
  - 圆角 `rounded-lg`，无边框或极细边框，选中时背景为主色 `#a44a00`，未选中为白色背景。

### 5.3 表单/输入区 (Inputs)

- 摒弃传统的全包裹边框输入框。
- 采用 **大色块容器**：如时间选择、地址选择，外层包裹一个浅灰色圆角框 `bg-[#f0eee8] p-6 rounded-xl`。
- **焦点状态 (Focus)**: 当输入框获取焦点时，外层容器不改变边框，而是出现主色调的光晕 `focus-within:ring-2 focus-within:ring-[#a44a00]/20`。

### 5.4 Switch 开关 (Toggle)

（用于替代传统的 Checkbox）

- **关闭态**: 背景 `bg-[#eae8e2]`，圆点靠左。
- **打开态**: 背景变为安全色 `bg-[#007260]`，圆点滑至右侧。
- 使用 Tailwind 的 `peer` 伪类纯 CSS 实现，无需 JS 动画库。

---

## 6. 图标与图像 (Icons & Images)

### 图标库

- 强制使用 Google 的 **Material Symbols Outlined**。
- **CSS 变体配置**：默认空心，选中态实心。
  ```css
  /* 基础空心 */
  .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }

  /* 实心（如选中打勾时内联样式覆盖） */
  style={{fontVariationSettings: "'FILL' 1"}}
  ```

### 头像/图片 (Avatars)

- 宠物头像使用正方形圆角 `w-16 h-16 rounded-lg object-cover`。
- 必须给图片容器设置兜底背景色 `bg-[#eae8e2]`，防止图片加载失败时出现难看的空白。

---

## 7. 动效规范 (Motion & Animation)

系统全局要求“平滑”但不拖沓的交互。

- **全局过渡**: 大量使用 Tailwind 的 `transition-all` 或 `transition-colors`。
- **图标微动效**: 卡片 Hover 时，内部的图标需放大 `group-hover:scale-110`。
- **果冻动效 (Jelly CTA)**: 需要在全局 CSS 中注入以下代码，应用给所有主按钮（类名加 `jelly-cta`）：
  ```css
  .jelly-cta { transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
  .jelly-cta:active { transform: scale(0.98); }
  ```
