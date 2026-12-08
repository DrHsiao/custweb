# Copilot Instructions for AI Agents

## 專案架構與重點
- 本專案為單頁式靜態網站，主要檔案為 `dept.htm`，並搭配 Bootstrap 5 與 Bootstrap Icons CDN。
- 主要區塊包含：
  - 導覽列（navbar）
  - 首頁全螢幕輪播（full-vh-carousel）
  - 新聞輪播（news-carousel）
  - 新聞列表（news-item）
  - 頁尾（site-footer）
- CSS 主要寫在 `<style>` 標籤內，並有大量自訂 class，請維持命名慣例與結構。

## 關鍵開發模式
- 請優先使用 Bootstrap 5 元件與 class，並以自訂 class 覆蓋細節樣式。
- JS 互動（如輪播、手機選單）皆直接寫在 `<script>` 區塊，無模組化。
- 請勿引入額外框架（如 React/Vue），僅用原生 JS 與 Bootstrap。
- 圖片、影片、地圖等多媒體內容皆以 CDN 或外部連結嵌入。

## 常見工作流程
- 直接修改 `dept.htm`，即時預覽。
- 若需新增樣式，請於 `<style>` 區塊新增，並註解用途。
- JS 行為請直接於 `<script>` 區塊擴充，並保持簡潔。
- 若需支援手機，請參考現有 RWD 寫法與 media query。

## 專案慣例
- CSS class 命名以功能為主（如 `.news-section`, `.carousel-caption-left`），請勿隨意更動現有命名。
- 所有互動元件（如輪播、選單）皆以 class 控制狀態（如 `.active`）。
- 請維持現有 HTML 結構與語意標籤。
- 請以繁體中文撰寫註解與 UI 文字。

## 範例
- 新增卡片樣式：
  ```html
  <div class="card custom-card">...</div>
  <style>
    /* custom-card：自訂卡片樣式，強調邊框 */
    .custom-card { border: 2px solid #8b0010; }
  </style>
  ```
- 新增 JS 行為：
  ```html
  <script>
    // 點擊按鈕顯示提示訊息
    document.getElementById('myBtn').onclick = function() {
      alert('操作成功！');
    }
  </script>
  ```

## 重要檔案
- `dept.htm`：主開發檔案，包含所有 HTML、CSS、JS。

---
如有不明確處，請詢問專案負責人或參考現有區塊寫法。