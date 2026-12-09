# 學校網站網頁化平台

**類別：政府機構**　**狀態：已交付**

> 把「要安裝、要維護、難稽核」的傳統網站管理程式，改為**純瀏覽器操作**的網頁應用。
> 行政人員不裝任何軟體，也不接觸資料庫或伺服器；資安團隊只需要稽核一個小而清楚的攻擊面。

以 [Astro](https://astro.build) 打造的校園網站（首頁、最新消息、輪播、選單、自訂頁面），附內建的網頁後台 `/admin`。

---

## 為什麼「網頁化」能降低資安疑慮

「網頁應用比較不安全」是常見的直覺，但就維運面而言，把應用網頁化通常讓風險**更小、更好管**：

| 傳統做法的疑慮 | 本專案的做法 |
|---|---|
| 在每台行政電腦安裝管理軟體，版本不一、難以更新 | **零安裝**。只要瀏覽器，更新時只改伺服器一處 |
| 管理程式直連資料庫，帳密散落在各台電腦 | 瀏覽器**從不接觸資料庫**；資料庫帳密只存在伺服器環境變數 |
| 網站要執行大量第三方程式碼，漏洞面廣 | 前台頁面由伺服器渲染成純 HTML，只送出內容，不暴露後端邏輯 |
| 離職或換人時，要逐台回收軟體與權限 | 集中以**帳號 + 角色 + Session** 管理，停用帳號即時生效 |
| 難以追蹤誰改了什麼 | 所有變更都經過同一組 API，可集中加上稽核紀錄 |
| 上傳檔案散落各處 | 上傳統一走 `/api/upload`，需登入，檔案依帳號分目錄存放 |

### 目前已實作的安全機制

- **密碼雜湊**：本地帳號以 `bcrypt` 儲存，不存明文（`src/pages/api/auth/login.ts`）
- **Session Cookie**：`HttpOnly`、`SameSite=Lax`、正式環境 `Secure`，7 天到期，伺服器端儲存可隨時撤銷
- **全域驗證中介層**：`src/middleware.ts` 保護所有 `/admin` 路徑，未登入一律導向登入頁
- **參數化查詢**：所有 SQL 皆用 `better-sqlite3` 的 `prepare(...).get/run(?)`，避免 SQL Injection
- **上傳防護**：需登入；檔名只保留 `[a-zA-Z0-9.-_]` 並加時間戳，避免路徑穿越
- **機敏資訊不入版控**：資料庫帳密一律讀環境變數（見 `.env.example`），`.env`、`data/`、`*.db`、上傳檔皆已被 `.gitignore` 排除
- **內網資料來源隔離**：舊系統 MySQL 僅由「同步腳本」在伺服器端讀取並寫入本地 SQLite，網站執行期不對外連線到 MySQL

### 已知待加強項目（誠實揭露）

資安疑慮不是靠宣稱消除，而是靠透明。以下是上線前建議處理的事項：

- [ ] `migrate_users.ts` 會建立預設帳號 `admin/admin`——**首次登入後務必改密碼**，或改為隨機密碼
- [ ] 登入失敗**尚無次數限制**（建議加 rate limit / 暫時鎖定）
- [ ] 管理 API 尚未加 **CSRF token**（目前僅靠 `SameSite=Lax`）
- [ ] 登入的 SMTP 備援驗證（學校的郵件主機）目前 `rejectUnauthorized: false` 且使用 25 埠，建議改為 STARTTLS 並驗證憑證
- [ ] 上傳檔尚未做**副檔名／MIME 白名單**與大小上限
- [ ] CDN 資源（Bootstrap、TinyMCE）建議加 **SRI** 或改為自行託管；並設定 CSP 標頭
- [ ] 加入操作**稽核日誌**（誰、何時、改了什麼）
- [ ] 專案曾將資料庫帳密寫在腳本中，**請務必輪替該組 MySQL 密碼**

---

## 架構

```
瀏覽器 ──HTTPS──▶ Astro Server (Node, output: 'server')
                    ├─ 前台頁面  /, /news/[id], /pages/[slug]
                    ├─ 後台頁面  /admin/*   （middleware 驗證）
                    ├─ API       /api/auth, /api/news, /api/carousel, /api/menu, /api/pages, /api/upload
                    └─ SQLite    data/carousel.db（better-sqlite3，本機檔案）
                                    ▲
舊系統 MySQL ──(伺服器端同步腳本，唯讀)──┘
```

- **前端**：Astro + Bootstrap 5
- **內容**：SQLite（新聞、輪播、選單、自訂頁面、使用者、Session）＋ Keystatic（Markdown 內容）
- **後台**：自建 `/admin`（新聞、輪播、選單、頁面編輯，頁面編輯器使用 TinyMCE）
- **多語系**：`news_localized` 資料表

## 目錄結構

```
src/
  components/   Navbar、Footer、HeroCarousel、NewsCard …
  layouts/      Layout.astro（前台）、AdminLayout.astro（後台）
  lib/          db.ts（SQLite 與資料表初始化）、menus.ts
  middleware.ts Session 驗證與 /admin 保護
  pages/        前台、/admin、/api
  scripts/      sync_news.*（從舊 MySQL 同步新聞）
public/         靜態資源與 upload/（使用者上傳，不入版控）
data/           本機資料庫（不入版控）
```

## 快速開始

需要 Node.js 18+。

```bash
git clone https://github.com/DrHsiao/custweb.git
cd custweb
npm install

# 只有要同步舊系統新聞時才需要
cp .env.example .env     # 填入 MYSQL_* 後儲存

npm run dev              # http://localhost:4321
```

首次啟動會自動在 `data/carousel.db` 建立資料表。建立管理者帳號請用 `npx tsx migrate_users.ts`（預設 `admin/admin`，**請立即修改**）。

### 建置與部署

```bash
npm run build
# 注意：目前 output 為 'server'，需要加上對應的 adapter（如 @astrojs/node）才能部署
```

正式環境建議：

1. 一律透過 **HTTPS** 提供服務（Cookie 的 `Secure` 屬性依 `import.meta.env.PROD` 啟用）
2. 以反向代理（Nginx / IIS）加上 HSTS、CSP、請求大小限制
3. `data/` 與 `public/upload/` 放在持久化磁碟並**定期備份**
4. `/admin` 可再以 IP 白名單或校內 VPN 限縮

## 環境變數

| 名稱 | 用途 |
|---|---|
| `MYSQL_HOST` / `MYSQL_USER` / `MYSQL_PASSWORD` / `MYSQL_DATABASE` | 僅新聞同步腳本使用 |

## Roadmap

詳見 原始規劃文件 `IMPLEMENTATION_PLAN.md` 的規劃（Astro 遷移 → CMS → CI/CD 自動部署），以及上方「已知待加強項目」。

## 授權

尚未指定授權條款，如要開源請先補上 `LICENSE`。
