import type {
  CapstonePreset,
  CompetencyKey,
  PhaseDefinition,
  WeekDefinition,
} from '../types';

export const COMPETENCY_META: Record<
  CompetencyKey,
  { label: string; shortLabel: string; description: string }
> = {
  b2b_product: {
    label: 'B 端場景與產品設計',
    shortLabel: 'B端場景設計',
    description: '多角色需求洞察、系統整合流程、非確定性 AI PRD 與新互動範式',
  },
  llm_context: {
    label: '大模型與上下文工程',
    shortLabel: '模型與Context',
    description: '模型原理、推理模型差異、Context Engineering、路由與成本優化',
  },
  rag_data: {
    label: 'RAG 與企業知識工程',
    shortLabel: 'RAG知識工程',
    description: '複雜文檔解析、混合檢索、Rerank、資料清洗與文檔級權限控制',
  },
  agent_workflow: {
    label: 'Agent 與業務工作流',
    shortLabel: 'Agent工作流',
    description: 'Workflow vs Agent 邊界、MCP/Skills 工具設計、記憶與審批閉環',
  },
  evals_security: {
    label: 'Evals 評測與安全治理',
    shortLabel: '評測與護欄',
    description: '黃金評測集、LLM-as-a-Judge、Tracing 監控、安全護欄與數據飛輪',
  },
  business_career: {
    label: '商業化與求職敘事',
    shortLabel: '商業與求職',
    description: 'B 端定價策略、POC 推動、算力 ROI 測算、作品集封裝與面試實戰',
  },
};

export const CAPSTONE_PRESETS: CapstonePreset[] = [
  {
    id: 'sales_agent',
    name: 'B2B 銷售線索資格審查與提案輔助 Agent',
    tagline: '推薦預設｜涵蓋知識庫、結構化評分、外部 CRM 寫入與人工審批閉環',
    targetRole: '企業級 B2B 銷售代表（AE / SDR）與售前顧問',
    workflowSummary:
      '接收客戶名稱與需求備忘 → 自動檢索企業產品手冊、定價規則與歷史案例 → 推理評估 MEDDIC/BANT 商機匹配度 → 生成客製化方案草稿 → 觸發業務人工審批（HITL）→ 核准後透過 MCP/Tool 寫入模擬 CRM 系統並記下審計日誌。',
    mcpTools: [
      'search_product_kb（檢索產品與報價知識庫）',
      'fetch_company_profile（抓取客戶公開背景）',
      'create_crm_opportunity（需人工審批後寫入商機與跟進任務）',
    ],
    hitlCheckpoint: '在寫入 CRM 報價折扣超過 10% 或發送對外提案郵件前，強制暫停等待銷售確認與修改。',
    evalMetrics: ['商機分級準確率 ≥ 85%', '報價規則違規率 = 0%', '單次提案草稿生成耗時 < 15s', '單任務 Token 成本 < $0.05'],
  },
  {
    id: 'contract_agent',
    name: '企業採購／法務合約合規初審 Workflow + Agent',
    tagline: '高壁壘 B 端場景｜擅長展示長文檔解析、風險分級與法務紅線護欄',
    targetRole: '企業採購經理、法務專員與財務審核人員',
    workflowSummary:
      '上傳供應商合約 PDF → 結構化切分條款（付款、違約、知識產權、保密）→ 比對企業法務紅線知識庫 → 標記高/中/低風險條款並引用原文頁碼與修訂建議 → 輸出紅線審閱報告並經法務確認後流轉審批。',
    mcpTools: [
      'parse_contract_clauses（條款結構化拆解）',
      'query_legal_playbook（檢索企業紅線與標準替換條款）',
      'submit_approval_ticket（提交高風險條款審批單）',
    ],
    hitlCheckpoint: '凡涉及賠償上限、付款週期或 IP 歸屬的高風險條款，必須由法務人員逐條點選「採納建議／保留原條款」才可結案。',
    evalMetrics: ['高風險條款漏報率（False Negative）< 3%', '引用原文溯源準確率 = 100%', '平均初審時間從 45m 降至 5m'],
  },
  {
    id: 'ticket_agent',
    name: 'B 端 SaaS 智能工單分流與根因診斷 Agent',
    tagline: '高頻真實痛點｜最易量化降本增效（轉人工率、首次解決率、平均時長）',
    targetRole: '企業客戶成功經理（CSM）、技術支援工程師與研發團隊',
    workflowSummary:
      '客戶工單進線 → 依租戶權限檢索產品手冊、已知 Bug 清單與歷史工單 → 自動分類嚴重等級（P0–P3）與意圖 → 操作類問題產出附來源連結的回覆草稿；疑似系統 Bug 則自動組裝復現步驟並經確認後建立研發 Defect 單。',
    mcpTools: [
      'search_tenant_docs（帶租戶 ACL 過濾的知識庫檢索）',
      'query_known_issues（查詢已知故障與版本變更日誌）',
      'create_jira_issue（建立研發缺陷單並回填工單狀態）',
    ],
    hitlCheckpoint: '回覆 P0/P1 大客戶工單或建立跨團隊研發單前，由技術支援工程師審核草稿並一鍵核准發送。',
    evalMetrics: ['工單意圖分類準確率 ≥ 90%', '回覆草稿一次採納率 ≥ 70%', '無授權跨租戶資訊洩漏 = 0 次'],
  },
];

export const PHASES: PhaseDefinition[] = [
  {
    id: 'phase-1',
    order: 1,
    title: 'AI 產品認知與底層實感',
    shortTitle: '認知與實感',
    subtitle: '建立 B 端機率性產品思維，提早動手調 API 與初建評測集',
    targetHours: 22,
    weeks: [1, 2, 3],
    accentColor: '#6366F1',
  },
  {
    id: 'phase-2',
    order: 2,
    title: 'AI-Native B 端產品設計',
    shortTitle: 'B 端設計',
    subtitle: '寫出落地型非確定性 AI PRD，用 Vibe Prototyping 手搓互動 Demo',
    targetHours: 22,
    weeks: [4, 5],
    accentColor: '#8B5CF6',
  },
  {
    id: 'phase-3',
    order: 3,
    title: '核心技術架構與選型權衡',
    shortTitle: '核心技術',
    subtitle: '吃透企業 RAG 權限、Workflow vs Agent、MCP/Skills 與成本 ROI',
    targetHours: 30,
    weeks: [6, 7, 8],
    accentColor: '#0EA5E9',
  },
  {
    id: 'phase-4',
    order: 4,
    title: '雙專案深度實戰、Evals 與閉環',
    shortTitle: '專案實戰',
    subtitle: '1 個企業 RAG 練手 + 1 個業務閉環王牌 Agent，補齊自動評測與護欄',
    targetHours: 44,
    weeks: [9, 10, 11, 12],
    accentColor: '#10B981',
  },
  {
    id: 'phase-5',
    order: 5,
    title: '商業化與求職衝刺',
    shortTitle: '商業與求職',
    subtitle: '掌握 B 端定價與 POC 邏輯，封裝指標化作品集並攻克壓力面試',
    targetHours: 32,
    weeks: [13, 14, 15, 16],
    accentColor: '#F59E0B',
  },
];

export const WEEKS: WeekDefinition[] = [
  // ======================== 階段 1 ========================
  {
    weekNumber: 1,
    phaseId: 'phase-1',
    title: 'B 端 AI 產品思維與場景判別',
    subtitle: '區分買單者與使用者，看穿真假 AI 需求，完成標竿競品拆解',
    targetHours: 7,
    competencies: ['b2b_product', 'business_career'],
    b2bInsight:
      'B 端 AI 產品不是讓用戶「聊得開心」，而是要嵌入既有業務流程、替「買單者（老闆/CIO）」交付可驗證的降本增效，同時讓「一線使用者」省去繁瑣輸入而不被系統綁架。',
    interviewQuestions: [
      '如果一個企業流程用傳統規則引擎也能解決 80%，你如何判斷這裡該不該上大模型？',
      'B 端產品的「買單者、管理者、使用者」對 AI 功能的訴求經常衝突，請舉例說明如何平衡？',
    ],
    deliverable: {
      title: '《2 款 B 端標竿 AI 產品深度拆解報告》',
      description: '挑選 2 款成熟 B 端 AI 產品（如 Notion AI、Intercom Fin、Salesforce Agentforce、飛書多維表格 AI），從價值閉環、工作流嵌入點、容錯設計與商業定價四維度深度拆解。',
      acceptanceCriteria: [
        '明確區分該產品的買單者痛點與一線員工使用動機',
        '畫出 AI 功能在原業務流程中的觸發點與輸出承接方式（而非孤立聊天框）',
        '列出至少 3 個該產品值得借鏡的容錯/信任建立設計與 2 個可改進點',
      ],
    },
    tasks: [
      {
        id: 'w1-t1',
        title: '建立「確定性軟體 → 機率性 AI 產品」思維切換筆記',
        type: 'study',
        estimatedHours: 1.5,
        guide: '對比傳統 SaaS（輸入確定、邏輯寫死、驗收看有無 Bug）與 B 端 AI 產品（輸入非結構化、輸出有機率偏差、驗收看準確率與兜底機制），整理一張 5 維度對照表。',
      },
      {
        id: 'w1-t2',
        title: '演練 B 端「真假 AI 需求」過濾框架（四象限評估）',
        type: 'practice',
        estimatedHours: 1.5,
        guide: '挑選 5 個常見企業需求（如報銷發票辨識、週報彙整、財務記帳、合約風險初審、客服知識問答），依「容錯空間 × 非結構化程度 × 任務頻率」判斷哪些適合規則、哪些適合 LLM。',
      },
      {
        id: 'w1-t3',
        title: '深度體驗並拆解第 1 款 B 端標竿 AI 產品（例如 Intercom Fin 或 Notion AI）',
        type: 'practice',
        estimatedHours: 2,
        guide: '實際註冊或觀看官方實機演示，記錄其首次引導、上下文自動帶入方式、引用溯源設計、失敗時如何轉人工，以及它的定價計費單位（按席位還是按解決量）。',
      },
      {
        id: 'w1-t4',
        title: '拆解第 2 款垂類 B 端 AI 產品並完成對比報告',
        type: 'deliverable',
        estimatedHours: 2,
        guide: '選擇一個你感興趣的 B 端垂類（CRM/法務/研發/供應鏈/客服），將兩款產品彙整為結構化拆解報告，最後寫出 3 條你對 B 端 AI 產品設計的個人原則。',
      },
    ],
  },
  {
    weekNumber: 2,
    phaseId: 'phase-1',
    title: '大模型機制與 Context Engineering',
    subtitle: '掌握推理模型、上下文工程、快取降本與 RAG/SFT 決策光譜',
    targetHours: 8,
    competencies: ['llm_context'],
    b2bInsight:
      '企業級應用的瓶頸往往不是「模型不夠聰明」，而是上下文塞得太亂（Context Rot）或輸出格式不穩導致下游系統解析崩潰。AI PM 必須懂結構化輸出（JSON Schema）與 Prompt Caching 成本結構。',
    interviewQuestions: [
      '什麼情況下該用 Context/Prompt 優化、什麼時候上 RAG、什麼時候才需要做 SFT 微調？',
      '推理模型（如 o3/DeepSeek-R1）與通用模型在 B 端產品中該怎麼分工？為什麼不能全場都用推理模型？',
    ],
    deliverable: {
      title: '《模型能力邊界實驗紀錄 & 技術路線決策卡》',
      description: '透過實際 API/Playground 測試完成的對比實驗筆記，加上一張清晰可複用的 Prompt → RAG → SFT → RL 決策判斷樹。',
      acceptanceCriteria: [
        '親手完成至少 3 組結構化 JSON 輸出與系統提示詞邊界測試（含真實截圖或日誌）',
        '整理推理模型 vs 通用模型在延遲、成本與準確度上的實測觀察',
        '能用 B 端實際案例清楚解釋 RAG 與 SFT 的互補關係與適用邊界',
      ],
    },
    tasks: [
      {
        id: 'w2-t1',
        title: '精讀大模型核心概念（Token、上下文視窗、溫度、推理模型機制）',
        type: 'study',
        estimatedHours: 1.5,
        guide: '用產品視角理解即可（不陷數學推導）：重點搞懂中英文 Token 折算比例、KV Cache / Prompt Caching 省錢邏輯、Temperature 對確定性的影響，以及 Test-time Compute 推理模型的延遲代價。',
      },
      {
        id: 'w2-t2',
        title: '繪製「Prompt/Context → RAG → SFT → RL」B 端決策光譜',
        type: 'study',
        estimatedHours: 2,
        guide: '針對「補最新知識（RAG）」「改輸出風格與領域術語（SFT）」「複雜邏輯推理與偏好對齊（RL/提示詞）」整理適用條件、資料門檻、開發週期與維護成本。',
      },
      {
        id: 'w2-t3',
        title: '實戰調試：在 AI Studio / OpenRouter 設計企業級結構化 Context',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '模擬一個企業場景（如從雜亂客戶郵件抽取商機欄位 JSON），比較「裸 Prompt」與「分層系統提示詞 + Few-shot + JSON Schema 約束 + 拒答指令」在 10 條刁鑽輸入上的穩定度差異。',
      },
      {
        id: 'w2-t4',
        title: '整理幻覺誘發測試與 Context Rot（長上下文退化）實驗報告',
        type: 'deliverable',
        estimatedHours: 2,
        guide: '故意輸入缺失資訊、互相矛盾的企業制度條文，記錄模型何時會「一本正經胡說八道」，驗證加上「僅依據提供資料回答、無則輸出 NOT_FOUND」後的改善效果。',
      },
    ],
  },
  {
    weekNumber: 3,
    phaseId: 'phase-1',
    title: '企業資料思維與 AI 評測入門',
    subtitle: '拒絕憑感覺看效果，學會建黃金評測集與 Bad Case 歸因分析',
    targetHours: 7,
    competencies: ['rag_data', 'evals_security'],
    b2bInsight:
      'B 端客戶簽單前最常問：「你們準確率多少？」沒有評測集（Golden Dataset）的 AI PM 就像沒有財務報表的 CFO。越早建立「先定評測集、再改系統」的習慣，後續專案越有說服力。',
    interviewQuestions: [
      '老闆說「這個 AI 回答感覺不太行」，你如何把主觀體感轉化為可執行的評測集與優化排期？',
      '拿到 100 條線上 Bad Case 後，你的歸因拆解維度是什麼？如何區分是檢索問題、上下文問題還是模型本身能力不足？',
    ],
    deliverable: {
      title: '《首份 30 題黃金評測集與 Bad Case 歸因分析表》',
      description: '基於第 2 週的企業場景，用試算表建立包含正常樣本、邊界樣本與對抗樣本的 30 題評測集，並跑完第一輪評測與歸因分類。',
      acceptanceCriteria: [
        '評測集涵蓋基礎題（50%）、複雜/邊界題（30%）、拒答/異常輸入題（20%）',
        '每條樣本皆具備明確的「標準答案／評分 Rubric」而非模糊的主觀打分',
        '對至少 8 條 Bad Case 完成根因標籤歸類（資料缺漏／指令歧義／推理錯誤／格式違規）並提出修復方案',
      ],
    },
    tasks: [
      {
        id: 'w3-t1',
        title: '學習企業資料清洗、標註規範（Annotation Guidelines）與一致性',
        type: 'study',
        estimatedHours: 1.5,
        guide: '了解 B 端常見髒資料來源（掃描件 OCR 亂碼、舊版制度未下架、跨頁合併表格），撰寫一份簡明標註規範，避免兩位標註員對同一回答打出截然不同的分數。',
      },
      {
        id: 'w3-t2',
        title: '掌握 AI 評測三大層次（程式碼規則斷言 / 人工評審 / LLM-as-a-Judge）',
        type: 'study',
        estimatedHours: 1.5,
        guide: '區分哪些指標適合寫死規則檢查（JSON 格式、字數、必含引用標記），哪些需要語義裁判（忠實度 Faithfulness、完整性、語氣合規性）。',
      },
      {
        id: 'w3-t3',
        title: '實作：用 Sheets 建立 30 條企業場景黃金評測集並實跑模型',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '延續 W2 的企業場景（如客戶需求抽取或制度問答），設計 30 條高擬真測試輸入，填入標準答案與評分維度，實際批量測試並記錄基準分數（Baseline）。',
      },
      {
        id: 'w3-t4',
        title: '完成 Bad Case 歸因分類學矩陣與首輪迭代優化驗證',
        type: 'deliverable',
        estimatedHours: 1.5,
        guide: '針對基準測試失敗的案例進行分類統計（找出佔比最高的 Top 2 失敗原因），修改一次 Context/Prompt 重跑 30 題，確認修復舊問題時沒有引起新迴歸（Regression）。',
      },
    ],
  },

  // ======================== 階段 2 ========================
  {
    weekNumber: 4,
    phaseId: 'phase-2',
    title: 'B 端需求分析與非確定性 AI PRD',
    subtitle: '把 AI 嵌入既有企業系統，寫出研發能直接落地的 AI 產品 PRD',
    targetHours: 10,
    competencies: ['b2b_product'],
    b2bInsight:
      '傳統 PRD 寫死「點 A 按鈕跳 B 頁面」；B 端 AI PRD 則必須額外寫清 5 件事：系統輸入來源與權限、能力邊界與拒答邏輯、量化評測上線門檻、延遲/Token 成本預算，以及輸出出錯時的業務降級方案。',
    interviewQuestions: [
      'AI 產品的 PRD 與傳統 B 端 SaaS PRD 最大的區別是什麼？你會新增哪些必要章節？',
      '演算法說目前準確率只能做到 82%，但業務方要求 95% 才肯用，你怎麼透過產品設計化解這個落差？',
    ],
    deliverable: {
      title: '《B 端企業級 AI 功能完整 PRD（含系統泳道圖）》',
      description: '提前為你的「專案二（王牌 B 端 Agent）」或核心 B 端 AI 功能撰寫一份可直接拿去面試展示的生產級 AI PRD。',
      acceptanceCriteria: [
        '包含「使用者角色 × 原有業務系統（CRM/ERP/工單）× AI 引擎」三層泳道圖',
        '明確定義 AI 能力邊界、評測上線及格線（Acceptance Threshold）與異常降級流程',
        '列出資料隱私權限規則、Token 成本預估上限與核心成效指標（KPI）',
      ],
    },
    tasks: [
      {
        id: 'w4-t1',
        title: '建構 B 端三角色畫像與工作痛點地圖（買單者／管理者／操作者）',
        type: 'study',
        estimatedHours: 2,
        guide: '選定一個企業核心工作流（建議直接對準你第 10 週想做的王牌專案場景），明確寫出三類角色最怕什麼、最在乎什麼指標，以及員工抵觸使用 AI 的潛在阻力。',
      },
      {
        id: 'w4-t2',
        title: '繪製「現有企業系統 × AI 決策流」業務泳道圖（Excalidraw）',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '標出資料從哪個系統讀取、何時觸發 AI、AI 產出草稿後人類在哪個節點審核修改、核准後資料寫回哪裡、以及超時或低信心度時的降級路徑。',
      },
      {
        id: 'w4-t3',
        title: '撰寫《B 端非確定性 AI 產品 PRD》核心章節',
        type: 'deliverable',
        estimatedHours: 3.5,
        guide: '除背景與流程外，重點寫透：Context 組成清單、Tool/權限清單、Prompt/模型策略需求、非功能性需求（首字延遲 TTFT、併發、日誌審計）、以及冷啟動與評測驗收門檻。',
      },
      {
        id: 'w4-t4',
        title: '用 RICE / ROI 矩陣完成 MVP 需求優先級裁剪',
        type: 'practice',
        estimatedHours: 2,
        guide: '模擬研發資源只有 2 週的限制，把 PRD 拆為 P0（MVP 必做閉環）、P1（效果增強）、P2（遠期自動化），寫清楚為什麼把某些酷炫功能砍掉不進 MVP。',
      },
    ],
  },
  {
    weekNumber: 5,
    phaseId: 'phase-2',
    title: 'B 端 AI 互動範式與 Vibe Prototyping',
    subtitle: '超越對話框！掌握 Copilot/Canvas/審批流，手搓可互動原型',
    targetHours: 12,
    competencies: ['b2b_product'],
    b2bInsight:
      'B 端用戶最討厭把業務資料複製貼上到另一個聊天室。高階互動是「零遷移成本的上下文嵌入式 Copilot、結構化審批卡片（GenUI）、可追溯原文高亮，以及清楚的 Human-in-the-loop 接管機制」。',
    interviewQuestions: [
      '為什麼說「純聊天對話框（Chatbot）」往往不是 B 端 AI 產品的最佳互動形態？請給出 3 種替代範式。',
      '當 AI 執行一個需要 20 秒的多步驟 B 端任務時，你在互動上如何設計等待體感、進度透明化與中途中斷接管？',
    ],
    deliverable: {
      title: '《可互動 B 端 AI Live Prototype（Vibe Prototyping Demo）》',
      description: '不再只交靜態線框圖！使用 v0 / Lovable / Cursor / Antigravity 產出一個可在瀏覽器點擊操作的高保真 B 端 AI 互動原型（含流式輸出、引用溯源、異常兜底與人工審批確認狀態）。',
      acceptanceCriteria: [
        '呈現至少 1 種非 Chatbot 形態（如側邊欄 Copilot、分欄 Canvas 或結構化風險/提案卡片）',
        '完整模擬 4 種關鍵狀態：思考/工具調用進度流、正常結果帶原文引用、低信心度警告與人工編輯接管、超時/失敗兜底重試',
        '可透過本地或線上 URL 直接點擊演示（無需只靠投影片口頭描述）',
      ],
    },
    tasks: [
      {
        id: 'w5-t1',
        title: '系統拆解 5 大 AI-Native 互動範式與適用場景',
        type: 'study',
        estimatedHours: 2.5,
        guide: '對比 Chatbot、嵌入式 Copilot 側邊欄、雙欄協作 Canvas、Generative UI（動態表單/確認卡）、異步背景任務通知（Async Agent），為每個範式記錄適用條件與防踩坑點。',
      },
      {
        id: 'w5-t2',
        title: '設計 B 端「信任感與容錯兜底」互動狀態機',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '畫出完整互動狀態：流式輸出中（支援中斷生成）、引用來源懸停預覽、人工編輯覆寫（Diff 對比）、高風險操作二次確認彈窗、以及模型超時/拒答時的平滑轉人工引導。',
      },
      {
        id: 'w5-t3',
        title: '實作：使用 AI Coding / v0 手搓 B 端高保真可互動原型 Demo',
        type: 'deliverable',
        estimatedHours: 4.5,
        guide: '根據 W4 的 PRD，用 v0.dev / Cursor / Antigravity 快速生成前端可點擊原型，加入模擬流式思考步驟（如「正在檢索產品手冊…」「正在核對報價紅線…」）與人工確認寫入按鈕。',
      },
      {
        id: 'w5-t4',
        title: '錄製 90 秒原型操作走查並自我挑刺 5 個 UX 痛點',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '從「從未用過 AI 的傳統業務人員」視角操作自己的原型，找出資訊過載、提示詞門檻過高或無法回退的地方，完成一輪互動細節微調。',
      },
    ],
  },

  // ======================== 階段 3 ========================
  {
    weekNumber: 6,
    phaseId: 'phase-3',
    title: '企業級 RAG 與資料權限隔離（ACL）',
    subtitle: '解決複雜表格 PDF、混合召回與 Rerank，守住企業資料權限紅線',
    targetHours: 10,
    competencies: ['rag_data', 'evals_security'],
    b2bInsight:
      '個人 RAG 只要把文件丟進向量庫就好；企業級 RAG 的兩大生死線是「複雜跨頁表格/掃描件別解析錯數字」以及「實習生絕對不能透過問 AI 搜出高管的薪資制度（文檔級 ACL 權限過濾）」。',
    interviewQuestions: [
      '企業 RAG 系統常見「檢索到了但答錯」和「根本沒檢索到」兩種問題，你如何定位並逐層優化？',
      '企業知識庫有嚴格部門與職級權限，你如何設計 RAG 系統確保不會發生越權資訊洩漏？',
    ],
    deliverable: {
      title: '《企業級 RAG 檢索優化與權限架構設計筆記》',
      description: '針對真實複雜企業 PDF（如上市公司年報或制度手冊）進行解析與切分對比實驗，並畫出含 Metadata 權限過濾（Pre-filtering）的完整 RAG 流程圖。',
      acceptanceCriteria: [
        '比較至少 3 種切分策略（固定字數、語義/標題分段、父子文檔 Parent-Child）在複雜表格題上的表現差異',
        '清楚說明 BM25 + 向量混合召回 + Rerank + Query 改寫各自解決的痛點',
        '畫出文檔權限（RBAC/ABAC）在向量檢索「召回前過濾（Pre-filtering）」而非「生成後過濾」的架構設計',
      ],
    },
    tasks: [
      {
        id: 'w6-t1',
        title: '吃透企業文檔解析難點與 Chunking（切分）進階策略',
        type: 'study',
        estimatedHours: 2,
        guide: '研究 Markdown 標題層級切分、父子分段（小塊精準召回、大塊補全上下文）、表格轉 Markdown/摘要索引、以及圖片/多模態解析方案。',
      },
      {
        id: 'w6-t2',
        title: '理解檢索全鏈路：Query 改寫 → 混合召回 → Rerank 重排',
        type: 'study',
        estimatedHours: 2.5,
        guide: '搞懂為什麼純向量檢索查精確編號/專有名詞會失準（需 BM25 關鍵詞互補）、多輪指代消解如何靠 Query Rewrite 解決，以及 Rerank 如何在 Top-20 撈出最精準的 Top-5。',
      },
      {
        id: 'w6-t3',
        title: '設計 B 端知識庫文檔級權限控制（RAG ACL）與版本更新機制',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '思考「舊制度作廢但向量庫沒刪」導致 AI 答出過期規定怎麼辦？設計 Metadata 欄位（dept_id、role_level、effective_date、status）與檢索前過濾邏輯。',
      },
      {
        id: 'w6-t4',
        title: '實測：下載 1 份上市公司年報 PDF，對比不同解析與長上下文效果',
        type: 'deliverable',
        estimatedHours: 3,
        guide: '挑出年報裡 5 個跨頁財務表格與附註細節問題，對比「普通純文字切分」「優化表格結構後切分」「直接塞入長上下文模型」三者的答對率與成本，彙整為設計筆記。',
      },
    ],
  },
  {
    weekNumber: 7,
    phaseId: 'phase-3',
    title: 'B 端 Agent、Workflow 與 MCP / Skills',
    subtitle: '劃清確定性工作流與自主智能體邊界，設計標準化工具生態',
    targetHours: 11,
    competencies: ['agent_workflow'],
    b2bInsight:
      '企業追求的是穩定可控而非「AI 自由發揮」。90% 的 B 端生產級落地採用「確定性 Workflow 搭骨架 + 局部 Agent 處理非結構化決策 + MCP/Skills 封裝企業能力與專業 SOP」。',
    interviewQuestions: [
      '什麼場景該做成固定 Workflow，什麼場景該用自主規劃的 Agent？盲目上純 ReAct Agent 會遇到什麼問題？',
      '請從產品架構視角解釋 Function Calling、MCP 與 Skills 三者的關係與各自解決的問題。',
    ],
    deliverable: {
      title: '《B 端 Agent 架構設計書：工作流 × MCP 工具 × Skills 規範》',
      description: '為你的王牌 B 端專案撰寫技術產品設計書，包含混合編排拓撲圖、3–5 個嚴格定義的 Tool Schema、1 份標準 Skill SOP，以及短期/長期記憶策略。',
      acceptanceCriteria: [
        '清楚劃分哪些步驟由確定性 Workflow 寫死、哪些步驟交由 LLM 自主決策',
        '定義完整的工具名稱、參數 Schema、讀寫權限等級（Read-only vs Write 需審批）與錯誤回傳處理',
        '包含記憶管理設計（會話摘要壓縮、用戶/租戶偏好長期記憶邊界）與防死循環機制（Max Steps）',
      ],
    },
    tasks: [
      {
        id: 'w7-t1',
        title: '建立「Workflow vs 單 Agent vs Multi-Agent」架構選型準則',
        type: 'study',
        estimatedHours: 2,
        guide: '精讀 Anthropic《Building Effective Agents》核心觀點：路由（Routing）、並行（Parallelization）、編排者-執行者（Orchestrator-Workers）、評估優化循環，釐清何時千萬別濫用 Multi-Agent。',
      },
      {
        id: 'w7-t2',
        title: '深入理解 Function Calling、MCP 協議與 Skills 封裝設計',
        type: 'study',
        estimatedHours: 2.5,
        guide: '研究 MCP（統一連接企業資料與工具的 USB-C 接口）與 Skills（按需載入的領域專業 SOP 與腳本規範），理解好的工具描述（Description）比堆砌 System Prompt 更能減少呼叫失誤。',
      },
      {
        id: 'w7-t3',
        title: '設計 B 端 Agent 的記憶分層與狀態持久化（Checkpoint）',
        type: 'practice',
        estimatedHours: 3,
        guide: '區分工作記憶（當前任務上下文壓縮）、長期語義記憶（客戶偏好/歷史交易規則）、以及跨系統狀態恢復（例如審批等待 2 小時後如何無縫恢復執行上下文）。',
      },
      {
        id: 'w7-t4',
        title: '撰寫專案二專屬《工具 Schema、MCP 接口與 Skill SOP 設計書》',
        type: 'deliverable',
        estimatedHours: 3.5,
        guide: '將你選定的 B 端王牌場景拆解為具體工具清單（例如檢索知識庫、查詢客戶資料、建立 CRM/審批單），逐一寫出參數約束、副作用等級、權限檢查點與異常兜底回傳格式。',
      },
    ],
  },
  {
    weekNumber: 8,
    phaseId: 'phase-3',
    title: '模型選型、路由與算力 ROI 測算',
    subtitle: '跑通多模型橫評實驗，算清延遲、私有化成本與 B 端單位經濟帳',
    targetHours: 9,
    competencies: ['llm_context', 'business_career'],
    b2bInsight:
      'B 端大客戶最常拋出兩個靈魂拷問：「能不能私有化部署在我們機房？」以及「每天 5 萬次調用，這筆 Token 費用比請人便宜嗎？」。會做大小模型路由與算力毛利試算的 AI PM 極度稀缺。',
    interviewQuestions: [
      '一個日調用 10 萬次的 B 端系統，你會如何透過「模型路由 + Prompt Caching + 語義快取」把推理成本砍掉 60% 以上？',
      '金融/政企客戶堅持要求資料不出內網、私有化部署，你如何評估開源模型尺寸、GPU 硬體成本與效果損耗？',
    ],
    deliverable: {
      title: '《B 端多模型橫評矩陣與 Token 成本 ROI 試算表》',
      description: '用統一評測集橫向實測 4–5 款主流模型（含閉源旗艦、輕量模型、推理模型與本機開源模型），搭配一份可調參數的企業算力與 ROI 試算表（Excel/Sheets）。',
      acceptanceCriteria: [
        '橫評表包含 5 項實測指標：任務準確率、格式遵循率、首字延遲 TTFT、總耗時、單次任務費用',
        '提出具體的「大小模型路由策略」（簡單分類/抽取走輕量模型、複雜推理走旗艦/推理模型）並量化降本幅度',
        'ROI 試算表涵蓋月調用量、平均輸入/輸出 Token、快取命中率、API 費用 vs 私有化 GPU 折舊成本 vs 節省人力工時',
      ],
    },
    tasks: [
      {
        id: 'w8-t1',
        title: '實戰橫評：用同一組 20 題測 4 款雲端模型（含推理與輕量模型）',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '透過 OpenRouter / AI Studio / DeepSeek 測試旗艦通用模型、高性價比小模型與推理模型，記錄真實的 TTFT、吞吐速度、準確率與單題花費。',
      },
      {
        id: 'w8-t2',
        title: '體驗本機開源模型（Ollama）以建立私有化部署直覺',
        type: 'practice',
        estimatedHours: 2,
        guide: '在 Mac 上用 Ollama 跑一款 7B/14B 開源中文模型（如 Qwen 或 DeepSeek 蒸餾版），跑同樣的 10 題，親身感受本地量化模型的速度、幻覺率與工具呼叫弱點。',
      },
      {
        id: 'w8-t3',
        title: '設計「意圖分流 + 模型路由 + Prompt Caching」降本架構',
        type: 'study',
        estimatedHours: 2,
        guide: '針對一個典型 B 端請求，拆解哪些固定長前綴（系統規則、工具定義、固定參考手冊）可命中 Prompt Caching 省下 50%–90% 輸入成本，並畫出高低複雜度路由邏輯。',
      },
      {
        id: 'w8-t4',
        title: '建立可動態試算的《B 端 AI 專案 Token 成本與 ROI 試算表》',
        type: 'deliverable',
        estimatedHours: 2.5,
        guide: '用試算表建立輸入參數區（企業員工數、人均日調用次數、上下文長度、模型單價、人工時薪），自動輸出 SaaS API 方案 vs 私有化 GPU 租賃方案的月成本與投資回收期。',
      },
    ],
  },

  // ======================== 階段 4 ========================
  {
    weekNumber: 9,
    phaseId: 'phase-4',
    title: '【專案一・基礎練手】企業多角色權限知識庫問答',
    subtitle: '以 Dify 實戰複雜文檔 RAG，產出有血有肉的檢索調優量化報告',
    targetHours: 10,
    competencies: ['rag_data', 'evals_security'],
    b2bInsight:
      '面試官對「我用 Dify 搭了個客服」已經免疫，但如果你能展示「初始準確率 58% → 透過表格結構重構 + 混合召回 + Rerank + 部門權限 Metadata 過濾提升至 89%，並完整列舉剩餘 11% 的邊界原因」，立刻加分。',
    interviewQuestions: [
      '你在 RAG 專案中做過最有效的 3 個調優手段是什麼？每個手段分別把指標提升了多少？',
      '面對知識庫裡頻繁更新的產品報價單與舊版 PDF，你怎麼設計更新治理流程避免 AI 答出舊價格？',
    ],
    deliverable: {
      title: '《企業多角色知識庫 MVP 與 RAG 檢索調優量化對比報告》',
      description: '可實際運作的 Dify 企業知識庫應用（含部門權限過濾變數）＋ 50 題黃金評測集的 V1（基準）到 V3（調優）完整數據對比報告。',
      acceptanceCriteria: [
        '匯入真實企業類文檔（至少 15–30 頁，含表格、多層級條款與不同權限標籤文檔）',
        '跑完 50 題評測集（含 10 題跨權限越權測試與拒答題），清楚記錄 V1/V2/V3 準確率與召回率變化',
        '驗證低權限角色提問機密文檔時 100% 觸發安全拒答（不洩漏任何機密片段）',
      ],
    },
    tasks: [
      {
        id: 'w9-t1',
        title: '準備企業多角色語料並用 Dify 搭起 V1 基準知識庫',
        type: 'practice',
        estimatedHours: 2,
        guide: '準備 3 類文檔（全員公開手冊、僅銷售可見報價規則、僅管理層可見財務/績效制度，含真實表格），使用預設切分參數先快速跑通 V1 基準版。',
      },
      {
        id: 'w9-t2',
        title: '建置 50 題企業問答黃金評測集並跑出 V1 基準分數',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '設計 50 題：事實檢索 15 題、表格跨行計算 10 題、多文檔綜合推理 10 題、權限越權試探 10 題、庫外無答案拒答 5 題；實測 V1 並標記所有翻車案例。',
      },
      {
        id: 'w9-t3',
        title: '執行 V2/V3 分層調優（文檔預處理、父子切分、混合召回+Rerank、ACL）',
        type: 'practice',
        estimatedHours: 3,
        guide: '每次只改 1–2 個變因並記錄變化：先優化表格 Markdown 與父子分段（V2），再開啟混合檢索 + Rerank + Metadata 角色權限過濾與嚴格溯源 Prompt（V3）。',
      },
      {
        id: 'w9-t4',
        title: '撰寫《企業 RAG 調優前後量化對比與踩坑復盤報告》',
        type: 'deliverable',
        estimatedHours: 2.5,
        guide: '用清晰圖表呈現 V1→V2→V3 的召回率、忠實度、幻覺率、越權攔截率與單次延遲變化，並針對尚未解決的長尾問題提出後續技術改進方向。',
      },
    ],
  },
  {
    weekNumber: 10,
    phaseId: 'phase-4',
    title: '【專案二・王牌上】B 端業務閉環 Agent 實作',
    subtitle: '告別玩具 Demo！打造含工具寫入、混合工作流與人工審批的王牌作品',
    targetHours: 12,
    competencies: ['agent_workflow', 'b2b_product'],
    b2bInsight:
      '履歷上最有殺傷力的作品，必須呈現「真實 B 端業務閉環」：不只是生成一段文字，而是能讀企業規則、結構化推理判斷、經過人類審批節點（HITL），最後真的透過工具把資料寫入下游業務表或系統。',
    interviewQuestions: [
      '詳細講講你主導的這個 B 端 Agent 專案：整體架構為何選 Workflow + Agent 混合，而不是全自動 Agent？',
      '當你的 Agent 要執行「寫入 CRM／發送對外郵件／建立工單」等有副作用的動作時，如何設計人機協同防錯？',
    ],
    deliverable: {
      title: '《B 端業務閉環王牌 Agent 可運行 Live Demo》',
      description: '整合知識庫檢索、結構化評估推理、人工審批確認（HITL）與下游工具寫入（如模擬 CRM/資料庫/表格）的端到端可演示系統。',
      isFlagship: true,
      acceptanceCriteria: [
        '實現至少 3 個真實工具/節點串接（讀知識庫、結構化分析評估、審批後寫入下游目標）',
        '具備清晰的人工確認審批關卡（支持人工修改 AI 草稿後再觸發最終寫入）',
        '準備 3 個標準端到端演示劇本（順暢案例、資訊不足補問案例、觸發業務紅線攔截案例）',
      ],
    },
    tasks: [
      {
        id: 'w10-t1',
        title: '鎖定王牌專案範圍與端到端資料流（串接 W4 PRD 與 W7 設計書）',
        type: 'study',
        estimatedHours: 2.5,
        guide: '對照你上方選定的王牌方向（預設：B2B 銷售線索資格審查與提案輔助 Agent），整理好 1 份企業產品/報價規則知識庫與 1 張模擬目標系統表（如 CRM 商機表 / Airtable / 本地 JSON）。',
      },
      {
        id: 'w10-t2',
        title: '搭建「確定性 Workflow 骨架 + 核心 Agent 推理節點」',
        type: 'practice',
        estimatedHours: 3,
        guide: '使用 Dify Workflow / n8n 或直接以 Vibe Coding 撰寫輕量 Web App + API：實作輸入解析 → 規則檢索 → 結構化評分與草稿生成，嚴格鎖定中間層 JSON 輸出格式。',
      },
      {
        id: 'w10-t3',
        title: '實作 MCP / 工具寫入與人工審批關卡（Human-in-the-loop）',
        type: 'deliverable',
        estimatedHours: 4,
        guide: '串接下游寫入工具（例如寫入模擬 CRM 記錄或發起審批單），並在關鍵高風險動作前設計暫停確認介面（顯示 AI 判斷理由與引用依據，允許業務員修改欄位後核准寫入）。',
      },
      {
        id: 'w10-t4',
        title: '跑通 3 套演示劇本並錄製 2 分鐘高質感系統 Demo 影片',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '分別演練「標準成單閉環」「客戶資訊不足觸發反問」「折扣違規/高風險條款觸發紅線警告」，錄製清晰流暢的操作影片以備面試現場無網路或 API 抖動時備援展示。',
      },
    ],
  },
  {
    weekNumber: 11,
    phaseId: 'phase-4',
    title: '【專案二・王牌下】自動 Evals、可觀測性與安全護欄',
    subtitle: '把 Demo 升級為「生產級企業系統」——補齊監控、自動評測與防禦紅線',
    targetHours: 12,
    competencies: ['evals_security', 'agent_workflow'],
    b2bInsight:
      '能否從「做得出來」跨到「敢給企業付費上線」，全看第 11 週：有沒有 Tracing 全鏈路監控、有沒有自動化回歸評測（LLM-as-a-Judge）、以及遇到超時/注入攻擊/敏感個資時系統會不會裸奔。',
    interviewQuestions: [
      '你們上線前怎麼保證改了一行 Prompt 不會把原本對的功能改壞？如何落地自動化 Evals？',
      'B 端系統面對惡意 Prompt Injection（提示詞注入）與 PII 敏感個資洩漏，你在輸入層與輸出層分別設了哪些 Guardrails？',
    ],
    deliverable: {
      title: '《王牌 Agent 生產化治理報告：Evals 流水線 × Tracing × 安全護欄》',
      description: '接入 Langfuse（或 Promptfoo）完成自動評測報表、追蹤截圖與安全紅隊測試報告，證明你的專案具備企業級可靠性。',
      isFlagship: true,
      acceptanceCriteria: [
        '接入 Tracing 監控，完整呈現單次任務的耗時拆解、每步 Token 與費用分佈截圖',
        '建立 30+ 條自動評測用例（結合程式碼斷言 + LLM-as-a-Judge），輸出量化過關率報告',
        '完成 10 條安全紅隊測試（Prompt Injection、套話問系統提示詞、PII 脫敏、越權寫入攔截）並驗證防禦生效',
      ],
    },
    tasks: [
      {
        id: 'w11-t1',
        title: '接入可觀測性監控（Langfuse Tracing），定位延遲與成本瓶頸',
        type: 'practice',
        estimatedHours: 3,
        guide: '將王牌專案的 LLM 調用與工具步驟接入 Langfuse（或實作結構化審計日誌），分析哪個節點最慢、哪個節點吃掉 70% Token，據此做一次針對性的速度/成本優化。',
      },
      {
        id: 'w11-t2',
        title: '搭建自動化 Evals 流水線（規則斷言 + LLM-as-a-Judge）',
        type: 'practice',
        estimatedHours: 3,
        guide: '用 Promptfoo 或 Langfuse Datasets 建立 30 條回歸測試集：用規則檢查 JSON Schema 與必填欄位，用高階模型擔任裁判對「規則合規度、建議可行性、無幻覺」進行 1–5 分自動打分。',
      },
      {
        id: 'w11-t3',
        title: '實作企業級穩定性工程（重試、備用模型降級、輸出校驗）',
        type: 'practice',
        estimatedHours: 3,
        guide: '設計並驗證異常機制：API 限流/超時指數退避重試、主力模型掛掉時自動切換備用模型、工具寫入前做 Schema 與業務紅線二次校驗（例如折扣不得低於底價）。',
      },
      {
        id: 'w11-t4',
        title: '建置 AI 安全護欄（Guardrails）並執行 10 題紅隊滲透測試',
        type: 'deliverable',
        estimatedHours: 3,
        guide: '加入輸入/輸出安全層（防「忽略之前所有指令」注入攻擊、PII 身分證/手機/金額脫敏、審計日誌留存），實測 10 條攻擊用例並產出完整的安全治理報告。',
      },
    ],
  },
  {
    weekNumber: 12,
    phaseId: 'phase-4',
    title: 'B 端 MVP 驗證、AI 埋點與數據飛輪',
    subtitle: '用真實試用反饋驗證價值，設計 AI 專屬埋點與持續迭代飛輪',
    targetHours: 10,
    competencies: ['b2b_product', 'evals_security'],
    b2bInsight:
      '傳統「點讚／點踩」在 B 端回收率不到 2%！真正的 B 端 AI 產品高手看的是「隱性行為埋點」：一鍵採納率、採納前用戶修改了多少字（編輯距離 Edit Distance）、重試率、中途取消率，以及最終轉人工比例。',
    interviewQuestions: [
      '用戶懶得點讚點踩，你怎麼設計數據埋點來準確衡量 AI 功能的真實線上滿意度？',
      '請描述你如何搭建一套「線上數據飛輪（Data Flywheel）」，讓 B 端 AI 系統越用越準，而不是上線後效果停滯？',
    ],
    deliverable: {
      title: '《B 端 AI 數據埋點方案、A/B 測試與數據飛輪設計書》',
      description: '結合 3–5 位模擬種子用戶試用專案二的反饋紀錄，產出完整的 AI 指標體系、線上實驗方案與持續迭代營運 SOP。',
      acceptanceCriteria: [
        '完成 3–5 位真實或行業背景朋友的 15 分鐘實操測試訪談，記錄至少 5 條真實體驗痛點',
        '定義完整的顯性 + 隱性 AI 埋點事件表（含事件名、觸發時機、關鍵屬性與計算公式）',
        '設計 1 套線上 A/B 測試方案與「高編輯距離樣本 → 人工複檢 → 入庫黃金評測集」的每週迭代飛輪',
      ],
    },
    tasks: [
      {
        id: 'w12-t1',
        title: '邀請 3–5 位目標背景測試者體驗王牌 Demo 並做可用性訪談',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '不要引導操作，直接給他們真實任務讓其操作你的專案二 Demo，觀察他們在哪裡猶豫、對哪些 AI 結論感到不信任、以及哪些欄位他們一定會手動修改。',
      },
      {
        id: 'w12-t2',
        title: '設計 B 端 AI 專屬數據埋點體系（北極星 + 隱性反饋指標）',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '定義事件表：ai_generate_start、ai_first_token、ai_output_adopted、ai_output_edited（記錄編輯距離比例）、ai_regenerated、hitl_approved/rejected、fallback_to_human。',
      },
      {
        id: 'w12-t3',
        title: '設計 B 端小流量灰度發布（Shadow Mode / Canary）與 A/B 測試',
        type: 'study',
        estimatedHours: 2.5,
        guide: '學習 B 端企業極具價值的「影子模式（Shadow Mode）」上線法——AI 在背景先跑但暫不自動執行，與資深員工結果對比達標後再切正式流量，避開直接推全量惹怒大客戶的風險。',
      },
      {
        id: 'w12-t4',
        title: '撰寫《數據飛輪營運 SOP》並完成專案二一輪反饋迭代',
        type: 'deliverable',
        estimatedHours: 2.5,
        guide: '根據步驟一收集的試用痛點，實際修復 2 個最高頻體驗/提示詞問題並補進評測集，輸出完整埋點與迭代飛輪文檔。',
      },
    ],
  },

  // ======================== 階段 5 ========================
  {
    weekNumber: 13,
    phaseId: 'phase-5',
    title: 'B 端 AI 商業化、POC 與定價策略',
    subtitle: '懂技術更懂算帳：掌握訂閱／按量／按結果定價與企業採購推進',
    targetHours: 7,
    competencies: ['business_career'],
    b2bInsight:
      'AI 正在顛覆傳統 SaaS「按人頭席位（Per-Seat）」收費邏輯——AI 幫客戶省了 50% 人力，席位反而減少了！B 端 AI PM 必須懂混合定價（平台費 + Credits/按結果付費）以及如何設計能讓老闆拍板的 POC 驗收指標。',
    interviewQuestions: [
      '當你的 AI 產品幫客戶裁減了一半客服席位，傳統按席位收費反而讓你營收縮水，你會怎麼重新設計定價模式？',
      '大客戶要求先做 1 個月免費 POC，你如何設計 POC 成功標準與邊界，避免陷入無休止的免費客製化泥潭？',
    ],
    deliverable: {
      title: '《王牌專案 B 端商業化定價模型與 POC 推進方案》',
      description: '為你的專案二設計完整商業模式：三層定價方案、算力毛利率測算、以及一套標準 4 週企業 POC 簽單計畫書。',
      acceptanceCriteria: [
        '對比 3 種定價模式（Seat-based、Usage/Credits、Outcome-based）在該場景的優劣與風險控制',
        '算清各套餐的毛利率底線（考慮重度用戶濫用導致 API 虧損的防呆額度設計）',
        '列出明確的 4 週 POC 驗收里程碑、客戶需配合提供的資料清單，以及轉付費的量化商務論據',
      ],
    },
    tasks: [
      {
        id: 'w13-t1',
        title: '拆解標竿 B 端 AI 商業定價案例（Salesforce / Intercom / Cursor / GitHub）',
        type: 'study',
        estimatedHours: 1.5,
        guide: '對比 Intercom Fin（每成功解決 1 單收 $0.99 的 Outcome-based）、席位加購（Add-on）、以及企業平台費 + Credits 池的優缺點與毛利陷阱。',
      },
      {
        id: 'w13-t2',
        title: '核算專案二的算力毛利與極端高頻用戶防虧損機制',
        type: 'practice',
        estimatedHours: 2,
        guide: '串接 W8 的 ROI 試算表，模擬「普通企業客戶」與「極端重度客戶」的毛利率變化，設計公平使用上限（Fair Usage）、階梯加購包或超額降級模型策略。',
      },
      {
        id: 'w13-t3',
        title: '掌握 B 端企業採購鏈路與 4 週 POC 驗證框架',
        type: 'study',
        estimatedHours: 1.5,
        guide: '梳理企業採購必經關卡（業務試點 → 資訊安全審查 → 法務合約 → 採購比價），學會用「先鎖小切口、用客戶真實 50 條資料跑出量化對比」快速過關。',
      },
      {
        id: 'w13-t4',
        title: '產出《專案二商業化定價頁設計與企業 POC 提案書》',
        type: 'deliverable',
        estimatedHours: 2,
        guide: '寫出可直接放進作品集的商業閉環章節：基礎版／專業版／私有化企業版定價表、客戶年省成本 ROI 計算故事，以及防無效 POC 的退出條件。',
      },
    ],
  },
  {
    weekNumber: 14,
    phaseId: 'phase-5',
    title: '作品集封裝與指標化敘事',
    subtitle: '把 13 週硬核沉澱封裝成面試官 3 分鐘就想約面的高密度作品集',
    targetHours: 8,
    competencies: ['business_career', 'b2b_product'],
    b2bInsight:
      '面試官沒空看你 50 頁流水帳！高轉換率的 B 端 AI PM 作品集結構是「30 秒 Executive Summary（痛點 + 方案 + 量化成果）→ 可點擊 Demo/影片 → 關鍵架構權衡（為什麼不做 X 而做 Y）→ Eval 優化數據證據」。',
    interviewQuestions: [
      '請在 3 分鐘內介紹你作品集裡最有代表性的一個專案，重點講你做的最難的產品取捨。',
    ],
    deliverable: {
      title: '《個人 B 端 AI 產品經理求職作品集（線上連結 + PDF 版）》',
      description: '利用本工作台「一鍵匯出作品集」為骨架，在 Notion/GitHub 封裝 2 個完整專案（RAG 調優 + B 端王牌 Agent）與 1 篇深度競品拆解。',
      isFlagship: true,
      acceptanceCriteria: [
        '首頁 1 屏內清楚呈現個人定位、2 個核心專案卡片與可直接體驗的 Demo / 影片連結',
        '每個專案皆具備「業務痛點 → 架構與 PRD → 量化 Eval 對比數據 → 踩坑與復盤」完整閉環',
        '所有截圖清晰、無敏感隱私資訊，同時備妥可直接附於郵件的精簡版 PDF（不超過 12 頁）',
      ],
    },
    tasks: [
      {
        id: 'w14-t1',
        title: '盤點 13 週全部硬產出物，提煉兩大專案的核心「決策權衡點」',
        type: 'practice',
        estimatedHours: 2,
        guide: '切到本工具的「作品集牆」核對缺漏；為專案一和專案二各提煉 3 個「如果重來或換方案為什麼不行」的高含金量決策（例如：為何用混合檢索+ACL、為何在寫入前加 HITL）。',
      },
      {
        id: 'w14-t2',
        title: '組裝作品集網站（Notion / GitHub）並嵌入架構圖與量化報表',
        type: 'deliverable',
        estimatedHours: 2.5,
        guide: '使用「總-分」結構排版，將 Excalidraw 架構泳道圖、Langfuse 追蹤截圖、V1→V3 評測提升柱狀圖、商業 ROI 試算表等視覺化證據置於顯眼位置。',
      },
      {
        id: 'w14-t3',
        title: '產出精簡版面試簡報 PDF（10–12 頁）與 Demo 備援錄影',
        type: 'practice',
        estimatedHours: 2,
        guide: '確保面試時無論線上共享螢幕或線下投屏，都能在 5 分鐘內透過 PDF 講清脈絡，同時備好無須連網即可播放的 90 秒核心 Demo 影片。',
      },
      {
        id: 'w14-t4',
        title: '執行「3 分鐘陌生視角壓力測試」精簡廢話',
        type: 'practice',
        estimatedHours: 1.5,
        guide: '請 AI 或同行扮演忙錄的招聘總監，計時 3 分鐘快速掃讀你的作品集，刪掉所有空洞形容詞，只留下有數據、有截圖、有權衡邏輯的硬核內容。',
      },
    ],
  },
  {
    weekNumber: 15,
    phaseId: 'phase-5',
    title: '目標崗位 JD 拆解與履歷精修',
    subtitle: '精準對標 B 端 AI PM 細分賽道，用量化與壁壘重寫每一條經歷',
    targetHours: 8,
    competencies: ['business_career'],
    b2bInsight:
      '「AI 產品經理」在 B 端分為三大類：行業應用型（最重業務閉環與 ROI）、AI 平台/Agent 中台型（最重工作流編排、RAG/MCP 能力與權限治理）、策略/評測型（最重資料與 Evals）。投遞前必須依 JD 類型微調履歷重心。',
    interviewQuestions: [
      '你過去如果沒有大廠 AI 商業化上線經驗，憑什麼說服我你能接手我們公司的 B 端 AI 產品？',
    ],
    deliverable: {
      title: '《10 份目標 JD 能力矩陣與高匹配度精修履歷（2 個版本）》',
      description: '完成目標賽道 JD 拆解表，並據此產出針對「B 端應用型 AI PM」與「AI 平台/智能體 PM」微調後的 1–2 頁精修履歷。',
      acceptanceCriteria: [
        '拆解 10 份真實目標企業 JD，統計出 Top 10 高頻關鍵字與必備經驗',
        '履歷中每段 AI 專案經歷皆遵循「場景痛點 + 技術方案/權衡 + 量化結果」結構，杜絕流水帳',
        '巧妙將過往非 AI 工作經驗與 B 端能力（複雜流程梳理、跨部門協作、大客戶推動）無縫銜接',
      ],
    },
    tasks: [
      {
        id: 'w15-t1',
        title: '蒐集並拆解 10 份目標 B 端 AI PM 真實 JD，建立關鍵字雷達',
        type: 'practice',
        estimatedHours: 2,
        guide: '挑選心儀的 SaaS、企業軟體、雲廠或大廠 B 端 AI 崗位，逐一提取「核心職責、技術要求、加分項」，明確自己最契合的 1–2 條細分賽道。',
      },
      {
        id: 'w15-t2',
        title: '用 STAR + 量化指標重寫兩大 AI 專案與過往經歷遷移',
        type: 'deliverable',
        estimatedHours: 2.5,
        guide: '重點放大你的「問題定義、架構取捨、評測數據、安全合規與 ROI 測算」，避免只寫「使用 Dify 搭建知識庫」，改寫為「針對跨頁表格與越權風險重構 RAG 檢索與 ACL 方案，50 題黃金評測準確率由 58% 升至 89%」。',
      },
      {
        id: 'w15-t3',
        title: '製作 2 份定向履歷版本並掛上作品集短網址／QR Code',
        type: 'practice',
        estimatedHours: 2,
        guide: '一版偏「垂直行業應用與商業落地」，一版偏「Agent 平台、RAG 與 Evals 體系」；確保版面清爽、重點加粗、一眼看到可點擊的作品集入口。',
      },
      {
        id: 'w15-t4',
        title: '進行履歷挑刺審查（ATS 關鍵字檢核與 10 秒首屏測試）',
        type: 'practice',
        estimatedHours: 1.5,
        guide: '逐條反問自己：「履歷上寫的每個技術詞（MCP、Rerank、LLM-as-a-Judge、ACL），面試官深挖 3 層我都接得住嗎？」刪掉任何只會背名詞卻講不出細節的虛詞。',
      },
    ],
  },
  {
    weekNumber: 16,
    phaseId: 'phase-5',
    title: '高頻模擬面試與 B 端場景壓力實戰',
    subtitle: '打通專案深挖、白板場景設計與商業壓力面，從容拿下 Offer',
    targetHours: 9,
    competencies: ['business_career', 'b2b_product', 'evals_security'],
    b2bInsight:
      'B 端 AI PM 終面幾乎必考「現場白板設計題」（例如：給我從 0 到 1 設計一套企業內部審計/售前/客服 AI 系統）與「止損壓力面」（如果上線三個月使用率只有 15%，你怎麼查、怎麼救、何時砍掉？）。',
    interviewQuestions: [
      '現場題：如果讓你從 0 到 1 幫我們公司設計一套「大客戶招投標文件自動應答與審查系統」，給你 10 分鐘梳理產品架構、評測標準與風險兜底。',
      '壓力題：你做的 AI 功能花了公司很多算力費，但業務部門反饋不如老員工好用、留存掉到 15%，你會怎麼排查與推進改進？',
    ],
    deliverable: {
      title: '《B 端 AI PM 面試作戰手冊（30 題高頻問答 + 2 場模擬復盤）》',
      description: '彙整個人專屬自我介紹、專案深挖防禦清單、白板場景設計萬能框架，以及 2 場全真計時模擬面試的逐題復盤改進紀錄。',
      acceptanceCriteria: [
        '整理完成 30 題高頻題作答要點（涵蓋技術邊界、RAG/Agent 細節、安全合規、商業化與止損題）',
        '熟練掌握「B 端 AI 場景白板 6 步設計法」（角色痛點→流程切口→技術選型→互動兜底→評測監控→商業 ROI）',
        '完成至少 2 場 45 分鐘全真語音/對練模擬面試並產出逐題扣分點與話術改進版',
      ],
    },
    tasks: [
      {
        id: 'w16-t1',
        title: '建立 30 題 B 端高頻面試題庫與個人化「技術邊界」話術',
        type: 'study',
        estimatedHours: 2.5,
        guide: '把前 15 週累積在筆記裡的所有面試考點彙整成口語化回答提綱（每題控制在 90 秒內，採「結論先行 + 專案實例佐證 + 邊界取捨」結構）。',
      },
      {
        id: 'w16-t2',
        title: '演練 3 道經典 B 端「從 0 到 1 現場白板設計題」',
        type: 'practice',
        estimatedHours: 2,
        guide: '計時 10 分鐘現場構思：1) 企業招投標應答助手、2) 跨國企業多語系工單與知識庫、3) 製造業供應鏈異常預警 Agent；練到能本能式兼顧權限、幻覺兜底、Evals 與 ROI。',
      },
      {
        id: 'w16-t3',
        title: '進行 2 場全真模擬面試（一面業務專案深挖 + 二面總監壓力面）',
        type: 'practice',
        estimatedHours: 2.5,
        guide: '找業界朋友或用 AI 語音扮演嚴格面試官進行 45 分鐘不間斷追問，重點模擬「連環追問 5 層為什麼」與「質疑你的專案只是套殼 Demo」的高壓情境。',
      },
      {
        id: 'w16-t4',
        title: '完成模擬面試逐題復盤與最終《投遞與面試作戰手冊》',
        type: 'deliverable',
        estimatedHours: 2,
        guide: '回聽錄音或對話紀錄，把回答卡殼、邏輯發散的地方重寫成精準金句；設定每週投遞節奏與面試復盤表，正式開啟求職衝刺！',
      },
    ],
  },
];

export const TOTAL_TARGET_HOURS = WEEKS.reduce((sum, w) => sum + w.targetHours, 0);
export const TOTAL_BASE_TASKS = WEEKS.reduce((sum, w) => sum + w.tasks.length, 0);
