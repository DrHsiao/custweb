from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

def create_presentation():
    prs = Presentation()

    # Define colors
    CUST_RED = RGBColor(139, 0, 16)  # Dark red similar to school logo
    CUST_BLUE = RGBColor(0, 51, 102)
    LIGHT_GRAY = RGBColor(240, 240, 240)
    WHITE = RGBColor(255, 255, 255)

    # Helper to set title
    def set_title(slide, text):
        title = slide.shapes.title
        title.text = text
        title.text_frame.paragraphs[0].font.color.rgb = CUST_BLUE
        title.text_frame.paragraphs[0].font.bold = True

    # --- Slide 1: Title Slide ---
    slide_layout = prs.slide_layouts[0]
    slide = prs.slides.add_slide(slide_layout)
    title = slide.shapes.title
    subtitle = slide.placeholders[1]
    
    title.text = "新世代大專院校網站架構提案"
    subtitle.text = "Headless CMS + SSG (Static Site Generation)\n\n打造高安全性、高效能與易維護的數位校園"
    
    # Apply styling
    title.text_frame.paragraphs[0].font.color.rgb = CUST_RED
    title.text_frame.paragraphs[0].font.bold = True
    
    # --- Slide 2: Current Challenges ---
    slide_layout = prs.slide_layouts[1] # Title and Content
    slide = prs.slides.add_slide(slide_layout)
    set_title(slide, "當前網站維護的痛點")
    
    content = slide.placeholders[1]
    tf = content.text_frame
    tf.text = "許多學校網站仍採用傳統架構，面臨以下挑戰："
    
    p = tf.add_paragraph()
    p.text = "安全性風險 (Security)"
    p.level = 1
    p.font.bold = True
    p = tf.add_paragraph()
    p.text = "傳統動態網站 (PHP/ASP.NET) 需直接連結資料庫，容易成為 SQL Injection 或 DDoS 攻擊目標。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "維護成本高 (Maintenance)"
    p.level = 1
    p.font.bold = True
    p = tf.add_paragraph()
    p.text = "修改選單或頁尾需要逐一修改 HTML 檔案，容易出錯且耗時。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "效能瓶頸 (Performance)"
    p.level = 1
    p.font.bold = True
    p = tf.add_paragraph()
    p.text = "選課或放榜期間流量大增，動態資料庫查詢容易導致網站癱瘓。"
    p.level = 2

    # --- Slide 3: The Solution (Visual Diagram) ---
    slide_layout = prs.slide_layouts[5] # Title Only
    slide = prs.slides.add_slide(slide_layout)
    set_title(slide, "解決方案：Jamstack 架構圖解")

    # Draw the Architecture
    # 1. CMS (Left)
    left = Inches(1)
    top = Inches(2.5)
    width = Inches(2)
    height = Inches(1.5)
    shape_cms = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape_cms.fill.solid()
    shape_cms.fill.fore_color.rgb = RGBColor(230, 230, 250)
    shape_cms.line.color.rgb = CUST_BLUE
    shape_cms.text_frame.text = "內容管理層\n(Internal)\n\n行政人員後台\n(Directus/Strapi)"
    shape_cms.text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

    # 2. Build (Middle)
    left = Inches(4)
    shape_build = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape_build.fill.solid()
    shape_build.fill.fore_color.rgb = RGBColor(255, 250, 205)
    shape_build.line.color.rgb = RGBColor(200, 150, 0)
    shape_build.text_frame.text = "建置生成層\n(Build Pipeline)\n\nAstro 框架\n自動編譯 HTML"
    shape_build.text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

    # 3. CDN (Right)
    left = Inches(7)
    shape_web = slide.shapes.add_shape(MSO_SHAPE.CLOUD, left, top, width, height)
    shape_web.fill.solid()
    shape_web.fill.fore_color.rgb = RGBColor(224, 255, 255)
    shape_web.line.color.rgb = CUST_RED
    shape_web.text_frame.text = "發布層\n(Public)\n\n純靜態檔案\n(HTML/CSS/JS)"
    shape_web.text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

    # Arrows
    arrow_1 = slide.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(3.1), Inches(3.1), Inches(0.8), Inches(0.3))
    arrow_1.fill.solid()
    arrow_1.fill.fore_color.rgb = RGBColor(100, 100, 100)
    arrow_1.line.fill.background()

    arrow_2 = slide.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(6.1), Inches(3.1), Inches(0.8), Inches(0.3))
    arrow_2.fill.solid()
    arrow_2.fill.fore_color.rgb = RGBColor(100, 100, 100)
    arrow_2.line.fill.background()
    
    # Labels under arrows
    textbox1 = slide.shapes.add_textbox(Inches(3.1), Inches(3.5), Inches(1), Inches(0.5))
    textbox1.text_frame.text = "資料 API"
    
    textbox2 = slide.shapes.add_textbox(Inches(6.1), Inches(3.5), Inches(1), Inches(0.5))
    textbox2.text_frame.text = "部署"

    # Note at bottom
    textbox3 = slide.shapes.add_textbox(Inches(1), Inches(5), Inches(8), Inches(1))
    textbox3.text_frame.text = "特點：內網與外網實體隔離，駭客無法接觸資料庫。"
    textbox3.text_frame.paragraphs[0].font.color.rgb = CUST_RED
    textbox3.text_frame.paragraphs[0].alignment = PP_ALIGN.CENTER

    # --- Slide 4: Why Astro? ---
    slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(slide_layout)
    set_title(slide, "為什麼選擇 Astro？")
    
    content = slide.placeholders[1]
    content.text = "專為內容型網站設計的現代化框架"
    
    tf = content.text_frame
    p = tf.add_paragraph()
    p.text = "極致輕量 (Zero JS by Default)"
    p.level = 1
    p = tf.add_paragraph()
    p.text = "除非必要，否則不傳送 JavaScript 給使用者，手機瀏覽速度飛快。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "組件化開發 (Component-Based)"
    p.level = 1
    p = tf.add_paragraph()
    p.text = "像樂高一樣組裝網站 (Navbar, Footer, Card)，修改一處，全站更新。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "完美的 SEO"
    p.level = 1
    p = tf.add_paragraph()
    p.text = "產出標準 HTML，搜尋引擎爬蟲能夠 100% 理解內容。"
    p.level = 2

    # --- Slide 5: Admin Interface (Conceptual) ---
    slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(slide_layout)
    set_title(slide, "行政人員的使用體驗")
    
    content = slide.placeholders[1]
    tf = content.text_frame
    tf.text = "導入 Headless CMS (如 Directus) 後："
    
    p = tf.add_paragraph()
    p.text = "無需懂程式碼"
    p.level = 1
    p.font.bold = True
    p = tf.add_paragraph()
    p.text = "介面類似填寫 Google 表單或 Word，輸入標題、內文、上傳圖片即可。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "權限分級管理"
    p.level = 1
    p.font.bold = True
    p = tf.add_paragraph()
    p.text = "教務處只能編輯教務公告，學務處只能編輯學務活動，互不干擾。"
    p.level = 2

    p = tf.add_paragraph()
    p.text = "即時預覽"
    p.level = 1
    p.font.bold = True
    p = tf.add_paragraph()
    p.text = "發布前可預覽網頁效果，確保排版無誤。"
    p.level = 2

    # --- Slide 6: Implementation Roadmap ---
    slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(slide_layout)
    set_title(slide, "實施階段規劃")
    
    content = slide.placeholders[1]
    tf = content.text_frame
    
    p = tf.add_paragraph()
    p.text = "第一階段：前端現代化 (Current Step)"
    p.level = 1
    p = tf.add_paragraph()
    p.text = "將現有 HTML 移植至 Astro 架構，建立共用組件 (Header/Footer)。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "第二階段：部署 CMS 系統"
    p.level = 1
    p = tf.add_paragraph()
    p.text = "在校內伺服器架設 Directus，定義資料欄位 (新聞、活動、法規)。"
    p.level = 2
    
    p = tf.add_paragraph()
    p.text = "第三階段：自動化串接"
    p.level = 1
    p = tf.add_paragraph()
    p.text = "設定 CI/CD 流程，實現「後台發布 -> 自動生成 -> 網站更新」。"
    p.level = 2

    # --- Slide 7: Summary ---
    slide_layout = prs.slide_layouts[0]
    slide = prs.slides.add_slide(slide_layout)
    title = slide.shapes.title
    subtitle = slide.placeholders[1]
    
    title.text = "結語"
    subtitle.text = "用最新的技術，做最穩定的服務。\n\n準備好開始了嗎？"
    title.text_frame.paragraphs[0].font.color.rgb = CUST_BLUE

    # Save
    prs.save('Headless_CMS_Proposal.pptx')
    print("PPT generated successfully: Headless_CMS_Proposal.pptx")

if __name__ == "__main__":
    create_presentation()
