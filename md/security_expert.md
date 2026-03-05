# 前端安全专题 (Frontend Security)

面向前端高阶面试，深入理解各种安全漏洞的底层原理，并能熟练配置和实施防御策略。

---

## 第一章：跨站脚本攻击 (XSS)

### 1.1 XSS 原理与分类

#### 📘 深度讲解

XSS（Cross-Site Scripting）的核心是“代码注入”。攻击者将恶意的 JavaScript 代码注入到网页中，当用户浏览该页时，恶意脚本就会在浏览器中执行，从而窃取 Cookie、Token 等敏感信息。

**三大分类：**
1. **反射型 (Reflected)**：恶意脚本附加在 URL 的参数中，服务器收到请求后原样返回并嵌入 HTML。多见于搜索功能、错误提示页面。
2. **存储型 (Stored)**：恶意脚本通过提交表单存入了服务器数据库。其他用户访问受感染页面时，服务器将带有脚本的数据返回给客户端执行。多见于评论区、论坛、私信。
3. **DOM 型 (DOM-based)**：**不涉及服务器**，完全是前端 JavaScript 代码对不可信输入（如 `window.location.hash`、`document.referrer`）进行了不安全的操作（如直接插入 `innerHTML`）。

#### 💡 大厂面试真题（字节跳动）：React 和 Vue 是如何防御 XSS 的？存在哪些绕过风险？

**专家级回答：**
现代框架通过将动态数据作为**文本节点**插入 DOM 来防御 XSS，底层通常使用了原生的 `textContent` 或 `createTextNode`。因此，如果绑定的变量中含有 `<script>`，它只会被当成普通字符串显示，而不会被解析为 HTML 标签。

**绕过风险（需要警惕的场景）：**
1. **直接渲染 HTML 字符串**：使用了 React 的 `dangerouslySetInnerHTML` 或 Vue 的 `v-html`。
2. **A 标签的 href 属性**：如果绑定了用户输入的链接，而该链接是 `javascript:alert(1)`，点击时就会执行脚本。
3. **服务端渲染 (SSR)**：如果在脱水（Dehydrate）状态时将不可信数据直接拼接到 `<script>` 标签内的初始状态（如 `window.__INITIAL_STATE__ = ${JSON.stringify(data)}`），可能导致 XSS。

### 1.2 CSP（内容安全策略）

#### 🚩 面试考点
配置 HTTP 响应头 `Content-Security-Policy`，它是缓解 XSS 攻击的“终极武器”。它允许站点声明哪些动态资源是被允许加载和执行的（白名单机制）。

```http
Content-Security-Policy: default-src 'self'; img-src *; script-src 'self' https://trusted.cdn.com
```

---

## 第二章：跨站请求伪造 (CSRF)

### 2.1 CSRF 攻击条件与原理

#### 📘 深度讲解

CSRF（Cross-Site Request Forgery）利用的是**浏览器的自动携带 Cookie 机制**。攻击者诱导受害者在一个已登录（拥有有效 Session/Cookie）的浏览器中，打开恶意网站，恶意网站自动发送请求到目标网站。

**攻击必须具备的条件：**
1. 受害者已经登录了受信任网站 A，并在本地生成了 Cookie。
2. 在不登出 A 的情况下，受害者访问了危险网站 B。
3. 网站 B 发出了指向 A 的跨域请求，浏览器自动携带了 A 的 Cookie。

### 2.2 防御方案：SameSite Cookie 与 Token

#### 💡 大厂面试真题（腾讯）：详细对比防御 CSRF 的三大主流方案（SameSite, Token, Origin/Referer）。

**专家级回答：**

1. **SameSite 属性（现代最佳实践）**：
   - 为 Cookie 设置 `SameSite=Strict`（完全禁止跨站携带）或 `Lax`（部分允许，如顶部导航的 GET 请求携带）。
   - 优点是完全由浏览器层面拦截，零改造成本；缺点是部分老旧浏览器不兼容。

2. **CSRF Token（传统经典方案）**：
   - 登录后，服务器生成一个随机 Token，不仅存在 Session 中，也通过 Header 或 HTML 传给前端。前端每次发起增删改请求时，都必须在 HTTP Header 或 Body 中显式携带这个 Token。
   - 为什么安全？因为攻击者在危险网站 B 中无法通过脚本读取到网站 A 的 DOM/Header 中的 Token（同源策略限制）。

3. **Origin/Referer 校验（轻量级方案）**：
   - 在服务器端拦截请求，检查 HTTP 头部的 `Origin` 或 `Referer` 字段是否属于受信任的域名。
   - 缺点是 Referer 可以被前端通过 `<meta name="referrer" content="never">` 隐藏，且某些代理服务器会剥离它。

---

## 第三章：点击劫持 (Clickjacking)

### 3.1 攻击原理与 iframe 嵌套风险

#### 📘 深度讲解

攻击者在恶意网页中使用 `<iframe>` 透明地嵌套了目标网站（如银行转账页或点赞按钮）。攻击者在不可见的 iframe 上面覆盖了一层可见的诱导性 UI（如“点击抽大奖”）。当用户点击诱导按钮时，实际上点击的是底下透明的 iframe 中的危险按钮。

### 3.2 X-Frame-Options 与防嵌套

#### 🚩 面试考点
如何在前端和后端防止网站被别人通过 iframe 嵌套？

```http
// HTTP 响应头：告诉浏览器该页面是否可以在 iframe 中显示
X-Frame-Options: DENY           // 绝对禁止嵌套
X-Frame-Options: SAMEORIGIN     // 只允许同源嵌套

// 现代替代方案：CSP
Content-Security-Policy: frame-ancestors 'none';
```

---

## 第四章：身份认证体系 (Auth)

### 4.1 Token (JWT) vs Session

#### 💡 大厂面试真题（阿里巴巴）：详细解释 JWT 的三段式结构及其签名机制。为什么将 JWT 存在 localStorage 有安全风险？

**专家级回答：**

**JWT 结构：**
JWT 字符串由 `.` 分割的三部分组成：`Header.Payload.Signature`。
- **Header (头部)**：包含签名算法（如 HS256）和 Token 类型。经过 Base64Url 编码。
- **Payload (负载)**：包含声明（Claims），即用户身份信息（如 userId、过期时间 exp）。也是明文 Base64Url 编码（不要放敏感数据！）。
- **Signature (签名)**：将前两部分用指定的算法和服务器上的**密钥 (Secret)** 进行哈希运算。
- **校验原理**：服务端收到 JWT，用同样的密钥对 Header 和 Payload 进行计算，对比生成的签名是否与 JWT 第三部分一致，以防被篡改。

**存储方案对比与风险：**
1. **存在 `localStorage`**：极易被 XSS 攻击窃取。一旦攻击者执行脚本 `localStorage.getItem('token')`，就能盗走令牌伪造身份。
2. **存在 Cookie (设为 HttpOnly 和 Secure)**：完美防御 XSS（脚本读不到），但会面临 CSRF 风险，需要结合 SameSite 属性或 CSRF Token 进行防御。

### 4.2 Refresh Token 无感刷新方案

```javascript
// 前端 Axios 拦截器实现 Token 无感刷新
import axios from 'axios';

let isRefreshing = false;
let requestsQueue = []; // 等待刷新的请求队列

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    if (response && response.status === 401 && !config._retry) {
      config._retry = true; // 标记防止死循环
      
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          // 发起刷新请求 (携带 Refresh Token)
          const res = await axios.post('/api/refresh-token', {
            refreshToken: localStorage.getItem('refreshToken')
          });
          const newToken = res.data.accessToken;
          localStorage.setItem('accessToken', newToken);
          
          // 执行队列中挂起的请求
          requestsQueue.forEach((cb) => cb(newToken));
          requestsQueue = [];
          
          config.headers['Authorization'] = `Bearer ${newToken}`;
          return axios(config);
        } catch (err) {
          // 刷新失败，强制退登
          window.location.href = '/login';
          return Promise.reject(err);
        } finally {
          isRefreshing = false;
        }
      } else {
        // 如果正在刷新，将其他请求挂起存入队列
        return new Promise((resolve) => {
          requestsQueue.push((token) => {
            config.headers['Authorization'] = `Bearer ${token}`;
            resolve(axios(config));
          });
        });
      }
    }
    return Promise.reject(error);
  }
);
```

---

## 第五章：CORS 与跨域安全

### 5.1 简单请求与预检请求 (Preflight)

#### 📘 深度讲解

CORS（跨域资源共享）是浏览器的安全机制。浏览器在发送跨域的复杂请求之前，会先发送一个 `OPTIONS` 方法的**预检请求**。

**什么是复杂请求？**
如果不满足以下条件，就是复杂请求（会触发 OPTIONS）：
- 方法不是 GET/HEAD/POST
- Content-Type 不是 `application/x-www-form-urlencoded`, `multipart/form-data`, 或 `text/plain`（例如发 JSON 数据 `application/json` 必然触发预检）
- 设置了自定义 Header（如 `Authorization: Bearer xxx`）

#### 💡 大厂面试真题（美团）：详细解释 Access-Control-Allow-* 系列 Header 的作用。

```http
# 预检请求的响应头
Access-Control-Allow-Origin: https://frontend.com  # 允许跨域的白名单域名，不能为 * 当携带凭证时
Access-Control-Allow-Methods: GET, POST, PUT       # 允许的 HTTP 方法
Access-Control-Allow-Headers: Content-Type, Auth   # 允许携带的自定义请求头
Access-Control-Allow-Credentials: true             # 允许跨域携带 Cookie/Session 凭证
Access-Control-Max-Age: 86400                      # 预检请求的缓存时间(秒)，避免频繁发 OPTIONS
```
