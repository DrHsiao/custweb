-- 網站選單管理系統資料表
-- 用於儲存網站的導航選單結構
CREATE TABLE IF NOT EXISTS `menus` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT COMMENT '唯一識別碼',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '選單標題',
  `link` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '選單連結網址',
  `parent_id` int(11) unsigned DEFAULT NULL COMMENT '父選單 ID (若為 NULL 則表示為第一層主選單)',
  `sort_order` int(11) NOT NULL DEFAULT '0' COMMENT '排序權重 (數字越小越前面)',
  `is_visible` tinyint(1) NOT NULL DEFAULT '1' COMMENT '顯示狀態 (1: 顯示, 0: 隱藏)',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '建立時間',
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT '更新時間',
  PRIMARY KEY (`id`),
  KEY `idx_parent_sort` (`parent_id`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='網站導航選單設定表';

-- 內頁建置系統資料表
CREATE TABLE IF NOT EXISTS `pages` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '網址路徑 (Unique)',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '頁面標題',
  `content` longtext COLLATE utf8mb4_unicode_ci COMMENT 'HTML 內容',
  `owner_id` int(11) unsigned NOT NULL COMMENT '建立者 ID',
  `status` varchar(20) NOT NULL DEFAULT 'draft' COMMENT '狀態: published, draft, archived',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `expires_at` datetime DEFAULT NULL COMMENT '到期日',
  `views` int(11) DEFAULT '0' COMMENT '點閱數',
  `seo_title` varchar(255) DEFAULT NULL,
  `seo_description` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_slug` (`slug`),
  KEY `idx_owner` (`owner_id`),
  KEY `idx_status_expires` (`status`,`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='自訂內頁表';

CREATE TABLE IF NOT EXISTS `page_revisions` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `page_id` int(11) unsigned NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci COMMENT '備份內容',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_page` (`page_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='內頁版本紀錄表';

CREATE TABLE IF NOT EXISTS `menu_collections` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(11) unsigned NOT NULL COMMENT '擁有者',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '集合名稱',
  `items` json DEFAULT NULL COMMENT '連結項目 JSON',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='私有選單集合表';

