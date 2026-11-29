// @ts-nocheck
import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Download,
  RotateCcw,
  Search,
  X,
  BarChart3,
  FileSpreadsheet,
  Users,
  BookOpen,
  Compass,
  ShieldAlert,
  Lightbulb,
  Trash2,
  Eye,
  Database,
  Cloud,
  CheckCircle2,
  Send,
  Copy,
  Code2,
  Clock,
} from 'lucide-react';

// ============================================================================
// 0. Google 試算表雲端同步設定
//    👉 請將你部署完成的 Google Apps Script 網路應用程式網址貼在下方引號內：
//    （例如："https://script.google.com/macros/s/AKfycbx.../exec"）
//    也可直接打開頁面右上角「🔍 研究員洞察」面板貼上並儲存網址！
// ============================================================================
const DEFAULT_GOOGLE_SHEET_WEBHOOK_URL = '';

const WEBHOOK_STORAGE_KEY = 'finance_quiz_webhook_url';
const RECORDS_STORAGE_KEY = 'ooopenlab_college_finance_records_v5';

// ============================================================================
// 1. 四種大學生理財學習人格設定 (PERSONAS)
// ============================================================================
const PERSONAS = {
  capybara: {
    id: 'capybara',
    name: '水豚｜隨性佛系派',
    shortName: '佛系隨緣水豚',
    enSubtitle: 'Chill Capybara・直覺隨緣型',
    emoji: '🍊',
    rarity: '大學生佔比 30%',
    priority: 1,
    color: '#F59E0B',
    darkAccent: '#B45309',
    bg: '#FEF3C7',
    cardBg: '#FFFBEB',
    tagline: '「太複雜的規則先放著，順手無痛最重要～」',
    description:
      '隨遇而安、怕麻煩與繁瑣流程、習慣直覺型消費並將資金集中於單一常用帳戶；看到艱深金融術語容易想睡，需要極低門檻與自動化工具才能無痛起步。',
    prescription: '5分鐘無痛自動化存錢法＋圖文懶人包',
    prescriptionDetail:
      '別逼自己天天手寫記帳！先設定每月生活費入帳隔天「自動轉存 500 元」，搭配 5 分鐘圖文懶人包，用最低摩擦建立理財習慣。',
    bestMatch: 'owl',
    bestMatchShort: '幫你把複雜規則整理好，治療選擇困難',
    nemesis: 'cheetah',
    nemesisShort: '天天喊著快跟風衝刺，讓你資訊過載當機',
  },
  cheetah: {
    id: 'cheetah',
    name: '獵豹｜行動衝刺派',
    shortName: '衝刺行動獵豹',
    enSubtitle: 'Sprint Cheetah・熱血行動型',
    emoji: '⚡',
    rarity: '大學生佔比 25%',
    priority: 2,
    color: '#F43F5E',
    darkAccent: '#BE123C',
    bg: '#FFE4E6',
    cardBg: '#FFF1F2',
    tagline: '「限時優惠跟熱門趨勢不等人，先衝一波再說！」',
    description:
      '行動力爆發、容易受市場熱潮或限時優惠吸引而快速出手，但若缺乏長期即時回饋容易三分鐘熱度，需要遊戲化微任務與短期可見成就感。',
    prescription: '21天微任務打卡＋遊戲化實作挑戰',
    prescriptionDetail:
      '把衝勁轉化為勝率！大額消費前強制啟動「24 小時冷靜期」，學習上選擇有即時進度回饋的 21 天遊戲化挑戰，避開跟風陷阱。',
    bestMatch: 'dolphin',
    bestMatchShort: '陪你討論驗證風向，幫你的衝動踩煞車',
    nemesis: 'owl',
    nemesisShort: '凡事反覆精算評估，讓你急到想幫他按結帳',
  },
  owl: {
    id: 'owl',
    name: '貓頭鷹｜謹慎分析派',
    shortName: '謹慎分析貓頭鷹',
    enSubtitle: 'Analytical Owl・審慎邏輯型',
    emoji: '🦉',
    rarity: '大學生佔比 23%',
    priority: 3,
    color: '#4F46E5',
    darkAccent: '#3730A3',
    bg: '#E0E7FF',
    cardBg: '#EEF2FF',
    tagline: '「先評估價值與現階段需求，搞懂全貌再出手！」',
    description:
      '重視價值與邏輯評估、習慣查資料與系統化學習，但容易過度研究比較、害怕選錯標的虧錢而陷入分析癱瘓，需要清晰框架與低風險模擬試算。',
    prescription: '系統化基礎框架＋低風險模擬試算',
    prescriptionDetail:
      '你已具備極佳的風險意識！給自己「80 分就先出發」的許可，用系統化基礎課建立框架後，先以低風險模擬試算打破分析癱瘓。',
    bestMatch: 'capybara',
    bestMatchShort: '用隨遇而安治好你的過度思考與完美主義',
    nemesis: 'cheetah',
    nemesisShort: '看到熱潮就想直接衝，打亂你的精算節奏',
  },
  dolphin: {
    id: 'dolphin',
    name: '海豚｜社群共學派',
    shortName: '社群共學海豚',
    enSubtitle: 'Social Dolphin・共學互動型',
    emoji: '🐬',
    rarity: '大學生佔比 22%',
    priority: 4,
    color: '#0D9488',
    darkAccent: '#115E59',
    bg: '#CCFBF1',
    cardBg: '#F0FDFA',
    tagline: '「一個人記帳太孤單，有夥伴一起挑戰才好玩！」',
    description:
      '受同儕口碑與社群氛圍牽動大、獨自學習容易失去動力，只要有朋友或學長姐陪伴督促就能堅持到底，適合共學挑戰與經驗陪跑。',
    prescription: '同儕記帳挑戰賽＋學長姐經驗陪跑',
    prescriptionDetail:
      '找對戰友就無敵！拉 2～3 位好友組「月底不吃土互助群」，並跟著有經驗的學長姐一步步實作，把理財變日常社交。',
    bestMatch: 'cheetah',
    bestMatchShort: '提供滿滿行動火力，與你組隊衝刺超合拍',
    nemesis: 'capybara',
    nemesisShort: '凡事隨緣不設限，容易讓你跟著一起放飛預算',
  },
};

// ============================================================================
// 2. 完整 9 題情境題庫與平衡權重矩陣 (QUESTIONS)
// ============================================================================
const QUESTIONS = [
  {
    id: 'q1',
    stage: 'Stage 1｜暖身篇',
    question: '滑手機突然看到一個超酷的新技能或冷知識，你的第一反應通常是？',
    options: [
      {
        id: 'q1_a',
        key: 'A',
        label: '先按收藏再說，等哪天有空再慢慢研究',
        weights: { capybara: 3, owl: 1 },
        painPoint: '資訊囤積／收藏後缺乏行動契機',
      },
      {
        id: 'q1_b',
        key: 'B',
        label: '立刻搜尋教學影片或懶人包，馬上動手試試看',
        weights: { cheetah: 3, dolphin: 1 },
        painPoint: '三分鐘熱度／缺乏系統性規劃',
      },
      {
        id: 'q1_c',
        key: 'C',
        label: '先查清楚這東西到底實不實用、值不值得花時間學',
        weights: { owl: 3, capybara: 1 },
        painPoint: '過度評估效益／遲遲不敢跨出第一步',
      },
      {
        id: 'q1_d',
        key: 'D',
        label: '傳給朋友或丟到群組問「有人要一起學嗎？」',
        weights: { dolphin: 3, cheetah: 1 },
        painPoint: '高度依賴同儕／獨自學習動力不足',
      },
    ],
  },
  {
    id: 'q2',
    stage: 'Stage 1｜暖身篇',
    question: '平常上課或自學新東西時，哪一種學習方式最能讓你吸收進去？',
    options: [
      {
        id: 'q2_a',
        key: 'A',
        label: '5分鐘內能看完的圖文懶人包、短影音或重點筆記統整',
        weights: { capybara: 3, cheetah: 1 },
        painPoint: '抗拒長篇硬知識／需要高濃縮懶人包',
      },
      {
        id: 'q2_b',
        key: 'B',
        label: '邊做邊學的實作挑戰、互動小遊戲或 AI 即時問答',
        weights: { cheetah: 3, owl: 1 },
        painPoint: '缺乏即時互動回饋容易感到枯燥',
      },
      {
        id: 'q2_c',
        key: 'C',
        label: '從基礎觀念開始教、架構完整的系統化課程或書籍',
        weights: { owl: 3, capybara: 1 },
        painPoint: '害怕資訊碎片化／找不到完整入門地圖',
      },
      {
        id: 'q2_d',
        key: 'D',
        label: '讀書會、同儕共學，或有學長姐／教練在旁邊帶著討論',
        weights: { dolphin: 3, cheetah: 1 },
        painPoint: '缺少引導者或夥伴容易迷失方向',
      },
    ],
  },
  {
    id: 'q3',
    stage: 'Stage 1｜暖身篇',
    question:
      '原本打算趁這學期好好學個新東西，結果期中考週大爆炸、報告一堆，你會怎麼處理原本的學習計畫？',
    options: [
      {
        id: 'q3_a',
        key: 'A',
        label: '把進度擱著先處理其他東西，但很容易忘記回來追蹤進度',
        weights: { capybara: 3, cheetah: 1 },
        painPoint: '忙季中斷後容易徹底忘記重啟',
      },
      {
        id: 'q3_b',
        key: 'B',
        label: '每天只花5分鐘滑一下相關貼文，讓自己不要完全斷掉',
        weights: { cheetah: 2, capybara: 2 },
        painPoint: '高壓期僅能維持極低門檻接觸',
      },
      {
        id: 'q3_c',
        key: 'C',
        label:
          '先依照目前的負荷量調整成更小的學習單元，等到事情忙完後再回來規劃之後的學習進度',
        weights: { owl: 2, dolphin: 2 },
        painPoint: '計畫被打亂後需重新拆解學習單元',
      },
      {
        id: 'q3_d',
        key: 'D',
        label: '約戰友考完試一起去咖啡廳「復健」把進度補回來',
        weights: { dolphin: 3, cheetah: 1 },
        painPoint: '需要外部約定與社交督促才能重啟',
      },
    ],
  },
  {
    id: 'q4',
    stage: 'Stage 2｜實戰篇',
    question: '月初生活費（或打工薪水）剛入帳時，你通常怎麼管理這筆錢？',
    options: [
      {
        id: 'q4_a',
        key: 'A',
        label: '全部放在同一個常用網銀／數位支付帳戶，習慣使用一到兩個支付工具',
        weights: { capybara: 3, cheetah: 1 },
        painPoint: '單一帳戶混用／缺乏資金分流意識',
      },
      {
        id: 'q4_b',
        key: 'B',
        label: '領一部分現金放錢包，剩下的放網銀，想到什麼就刷什麼',
        weights: { cheetah: 3, capybara: 1 },
        painPoint: '憑直覺消費／難以掌握真實支出全貌',
      },
      {
        id: 'q4_c',
        key: 'C',
        label: '先把房租、餐費、儲蓄轉到不同子帳戶分開管理，剩下的才敢花',
        weights: { owl: 3, dolphin: 1 },
        painPoint: '追求精準分配／對突發超支容忍度低',
      },
      {
        id: 'q4_d',
        key: 'D',
        label: '跟室友或朋友一起記帳、分攤日常開銷，互相提醒不要亂花',
        weights: { dolphin: 3, owl: 1 },
        painPoint: '透過社交監督維持收支紀律',
      },
    ],
  },
  {
    id: 'q5',
    stage: 'Stage 2｜實戰篇',
    question:
      '滑開你的手機桌面，現在有多少跟錢有關的 APP（記帳、網銀、數位支付、看盤等）？通常什麼時候會打開？',
    options: [
      {
        id: 'q5_a',
        key: 'A',
        label: '只有 1～2 個行動支付，結帳要掃碼時才會打開',
        weights: { capybara: 3, dolphin: 1 },
        painPoint: '數位工具僅限支付／缺乏資產檢視習慣',
      },
      {
        id: 'q5_b',
        key: 'B',
        label: '載過好幾個記帳或投資 APP，但幾乎都躺在資料夾深處積灰塵',
        weights: { cheetah: 3, capybara: 1 },
        painPoint: '下載工具卻無法養成持續打開的習慣',
      },
      {
        id: 'q5_c',
        key: 'C',
        label: '固定每週會打開網銀或記帳軟體核對餘額與分類明細',
        weights: { owl: 3, cheetah: 1 },
        painPoint: '定期手動對帳耗時／渴望自動化整合',
      },
      {
        id: 'q5_d',
        key: 'D',
        label: '看到朋友在討論某個高利活存或記帳挑戰時才會跟著打開',
        weights: { dolphin: 3, cheetah: 1 },
        painPoint: '受同儕話題驅動／缺乏自主使用週期',
      },
    ],
  },
  {
    id: 'q6',
    stage: 'Stage 2｜實戰篇',
    question:
      '過去一週，當你遇到想買的東西卻猶豫很久時，最後決定買或不買的原因通常是？',
    options: [
      {
        id: 'q6_a',
        key: 'A',
        label: '仔細思考這個東西的價值，還有自己現階段到底需不需要',
        weights: { owl: 3, dolphin: 1 },
        painPoint: '消費前理性評估價值與現階段需求',
      },
      {
        id: 'q6_b',
        key: 'B',
        label:
          '糾結超久、比價爬文好幾天，最後可能也沒有買，或買了又懷疑自己是不是衝動消費',
        weights: { owl: 2, dolphin: 2 },
        painPoint: '決策內耗／買前糾結買後仍自我懷疑',
      },
      {
        id: 'q6_c',
        key: 'C',
        label: '看到限時折扣快結束或庫存剩最後幾件，怕錯過優惠就直接下單',
        weights: { cheetah: 3, capybara: 1 },
        painPoint: '易受限時稀缺行銷刺激產生FOMO消費',
      },
      {
        id: 'q6_d',
        key: 'D',
        label: '截圖傳給朋友或看 Dcard／Threads 網友評價，大家推坑才決定買',
        weights: { dolphin: 3, capybara: 1 },
        painPoint: '高度受同儕與社群口碑影響消費決策',
      },
    ],
  },
  {
    id: 'q7',
    stage: 'Stage 2｜實戰篇',
    question:
      '你會不會替自己設定「這個月最多只能花多少錢」的底線？如果不小心超過了怎麼辦？',
    options: [
      {
        id: 'q7_a',
        key: 'A',
        label: '有設底線，但只要一超過就會覺得無所謂，這個月直接放棄記帳',
        weights: { capybara: 2, cheetah: 2 },
        painPoint: '預算一旦破功便放棄追蹤當月收支',
      },
      {
        id: 'q7_b',
        key: 'B',
        label: '根本沒設明確數字，戶頭還有錢就繼續花，月底再吃土',
        weights: { capybara: 3, dolphin: 1 },
        painPoint: '缺乏明確月預算上限／月底易陷入吃土',
      },
      {
        id: 'q7_c',
        key: 'C',
        label: '嚴格控管底線，一旦超支就會立刻砍掉下週的娛樂與聚餐預算',
        weights: { owl: 3, cheetah: 1 },
        painPoint: '超支後緊縮生活品質產生財務緊繃感',
      },
      {
        id: 'q7_d',
        key: 'D',
        label: '跟朋友互相監督月底花費，超支的人要請客或接受小懲罰',
        weights: { dolphin: 3, owl: 1 },
        painPoint: '需要外部約束機制才能守住花費底線',
      },
    ],
  },
  {
    id: 'q8',
    stage: 'Stage 3｜覺醒篇',
    question:
      '什麼樣的瞬間，會讓你突然浮現「我好像真的應該開始學理財了」的念頭？',
    options: [
      {
        id: 'q8_a',
        key: 'A',
        label: '看到身邊同學已經在存股、賺被動收入，突然感到一陣同儕焦慮',
        weights: { dolphin: 3, cheetah: 1 },
        painPoint: '受同儕比較與被動收入焦慮驅動',
      },
      {
        id: 'q8_b',
        key: 'B',
        label: '想到快畢業要租房、繳學貸或養活自己，感受到未來的財務壓力',
        weights: { owl: 2, capybara: 2 },
        painPoint: '面對畢業獨立與未來生活支出的現實壓力',
      },
      {
        id: 'q8_c',
        key: 'C',
        label: '新聞一直報股價上漲，想趁現在趕快入場賺點零用錢',
        weights: { cheetah: 3, capybara: 1 },
        painPoint: '受市場熱潮吸引想短期獲利卻缺基礎知識',
      },
      {
        id: 'q8_d',
        key: 'D',
        label:
          '想要達成某個具體目標（例如出國交換、買新電腦），開始計算要存多久',
        weights: { owl: 3, dolphin: 1 },
        painPoint: '需要具體短中期存錢目標才有理財動力',
      },
    ],
  },
  {
    id: 'q9',
    stage: 'Stage 3｜覺醒篇',
    question:
      '如果你曾經試著研究理財（看影片、買書、開戶），最容易讓你中途想放棄或覺得「算了」的原因是？',
    options: [
      {
        id: 'q9_a',
        key: 'A',
        label: '專有名詞太多（ETF、殖利率、複利公式），看沒幾分鐘就想睡覺',
        weights: { capybara: 3, dolphin: 1 },
        painPoint: '金融專有名詞門檻過高導致學習勸退',
      },
      {
        id: 'q9_b',
        key: 'B',
        label: '資訊太碎片不知道先信誰，怕選錯標的虧錢遲遲不敢踏出第一步',
        weights: { owl: 3, dolphin: 1 },
        painPoint: '資訊過載與虧損恐懼造成行動癱瘓',
      },
      {
        id: 'q9_c',
        key: 'C',
        label: '忙起來就忘記記帳或看盤，斷掉幾天後就再也沒打開過',
        weights: { cheetah: 2, dolphin: 2 },
        painPoint: '生活忙碌導致理財習慣難以持續維持',
      },
      {
        id: 'q9_d',
        key: 'D',
        label:
          '本金太少覺得「一個月才存幾千塊錢，理財有差嗎？」，還要研究各種手續費規則，感覺不到即時成就感',
        weights: { cheetah: 2, capybara: 2 },
        painPoint: '小額本金無感與繁瑣規則削弱即時成就感',
      },
    ],
  },
];

// Google Apps Script 範例程式碼（供研究員一鍵複製部署）
const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    // 若試算表為空，自動建立標題列
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "作答時間", "受測暱稱", "診斷人格ID", "診斷人格名稱",
        "水豚分數", "獵豹分數", "貓頭鷹分數", "海豚分數",
        "核心痛點Top3", "Q1選項", "Q2選項", "Q3選項",
        "Q4選項", "Q5選項", "Q6選項", "Q7選項", "Q8選項", "Q9選項"
      ]);
    }

    var ans = data.answers || [];
    var row = [
      data.timestamp || new Date().toISOString(),
      data.nickname || "理財探索者",
      data.winnerId || "",
      data.winnerTitle || "",
      data.scores ? data.scores.capybara : 0,
      data.scores ? data.scores.cheetah : 0,
      data.scores ? data.scores.owl : 0,
      data.scores ? data.scores.dolphin : 0,
      (data.painPoints || []).join(" | ")
    ];

    for (var i = 0; i < 9; i++) {
      var item = ans[i];
      row.push(item ? (item.optionId + " (" + item.painPoint + ")") : "");
    }

    sheet.appendRow(row);
    return ContentService
      .createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

// ============================================================================
// 3. 純函式計分引擎與模擬前測資料建構器
// ============================================================================

function computeQuizResult(selectedAnswers) {
  const scores = {
    capybara: 0,
    cheetah: 0,
    owl: 0,
    dolphin: 0,
  };

  const chosenList = [];

  QUESTIONS.forEach((q) => {
    const optId = selectedAnswers[q.id];
    const opt = q.options.find((o) => o.id === optId);
    if (!opt) return;

    chosenList.push({
      questionId: q.id,
      stage: q.stage,
      option: opt,
    });

    Object.entries(opt.weights).forEach(([personaId, weight]) => {
      if (scores[personaId] !== undefined) {
        scores[personaId] += weight;
      }
    });
  });

  // 依分數高低排序；平票時依 priority 決定
  const ranked = Object.values(PERSONAS).sort((a, b) => {
    const diff = scores[b.id] - scores[a.id];
    return diff !== 0 ? diff : a.priority - b.priority;
  });

  const winner = ranked[0];
  const totalScore = Object.values(scores).reduce((sum, v) => sum + v, 0) || 1;
  const percentages = {};
  Object.keys(scores).forEach((k) => {
    percentages[k] = Math.round((scores[k] / totalScore) * 100);
  });

  // 篩選最能代表受測者卡關痛點的前 3 項（優先取 Stage 2/3 且對勝出人格權重較高的選項）
  const sortedPainEntries = [...chosenList].sort((a, b) => {
    const stageWeightA = a.stage.includes('Stage 3')
      ? 2.5
      : a.stage.includes('Stage 2')
      ? 1.5
      : 0.5;
    const stageWeightB = b.stage.includes('Stage 3')
      ? 2.5
      : b.stage.includes('Stage 2')
      ? 1.5
      : 0.5;
    const scoreA = (a.option.weights[winner.id] || 0) + stageWeightA;
    const scoreB = (b.option.weights[winner.id] || 0) + stageWeightB;
    return scoreB - scoreA;
  });

  const uniquePainPoints = [];
  for (const item of sortedPainEntries) {
    if (!uniquePainPoints.includes(item.option.painPoint)) {
      uniquePainPoints.push(item.option.painPoint);
    }
    if (uniquePainPoints.length >= 3) break;
  }

  return {
    winner,
    ranked,
    scores,
    percentages,
    topPainPoints: uniquePainPoints,
  };
}

function formatNowTimestamp() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')} ${String(
    now.getHours()
  ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function buildPilotSampleRecords() {
  const sampleSeeds = [
    {
      nickname: '企管系小宇',
      timestamp: '2026-11-28 14:15',
      answers: {
        q1: 'q1_a',
        q2: 'q2_a',
        q3: 'q3_a',
        q4: 'q4_a',
        q5: 'q5_a',
        q6: 'q6_b',
        q7: 'q7_b',
        q8: 'q8_b',
        q9: 'q9_a',
      },
    },
    {
      nickname: 'Chloe_TW',
      timestamp: '2026-11-28 15:40',
      answers: {
        q1: 'q1_b',
        q2: 'q2_b',
        q3: 'q3_b',
        q4: 'q4_b',
        q5: 'q5_b',
        q6: 'q6_c',
        q7: 'q7_a',
        q8: 'q8_c',
        q9: 'q9_d',
      },
    },
    {
      nickname: '資工阿哲',
      timestamp: '2026-11-28 16:52',
      answers: {
        q1: 'q1_c',
        q2: 'q2_c',
        q3: 'q3_c',
        q4: 'q4_c',
        q5: 'q5_c',
        q6: 'q6_a',
        q7: 'q7_c',
        q8: 'q8_d',
        q9: 'q9_b',
      },
    },
    {
      nickname: 'Mina學妹',
      timestamp: '2026-11-28 18:10',
      answers: {
        q1: 'q1_d',
        q2: 'q2_d',
        q3: 'q3_d',
        q4: 'q4_d',
        q5: 'q5_d',
        q6: 'q6_d',
        q7: 'q7_d',
        q8: 'q8_a',
        q9: 'q9_c',
      },
    },
    {
      nickname: '設計系阿森',
      timestamp: '2026-11-28 19:25',
      answers: {
        q1: 'q1_a',
        q2: 'q2_a',
        q3: 'q3_a',
        q4: 'q4_a',
        q5: 'q5_a',
        q6: 'q6_d',
        q7: 'q7_a',
        q8: 'q8_b',
        q9: 'q9_a',
      },
    },
    {
      nickname: 'Vivian愛團購',
      timestamp: '2026-11-28 20:48',
      answers: {
        q1: 'q1_b',
        q2: 'q2_d',
        q3: 'q3_b',
        q4: 'q4_b',
        q5: 'q5_b',
        q6: 'q6_c',
        q7: 'q7_a',
        q8: 'q8_c',
        q9: 'q9_d',
      },
    },
    {
      nickname: '會計系老王',
      timestamp: '2026-11-28 22:05',
      answers: {
        q1: 'q1_c',
        q2: 'q2_c',
        q3: 'q3_c',
        q4: 'q4_c',
        q5: 'q5_c',
        q6: 'q6_b',
        q7: 'q7_c',
        q8: 'q8_d',
        q9: 'q9_b',
      },
    },
    {
      nickname: '社團社長Leo',
      timestamp: '2026-11-29 09:30',
      answers: {
        q1: 'q1_d',
        q2: 'q2_d',
        q3: 'q3_d',
        q4: 'q4_d',
        q5: 'q5_d',
        q6: 'q6_b',
        q7: 'q7_d',
        q8: 'q8_a',
        q9: 'q9_c',
      },
    },
  ];

  return sampleSeeds.map((seed, index) => {
    const res = computeQuizResult(seed.answers);
    return {
      id: `pilot_${index + 1}`,
      nickname: seed.nickname,
      timestamp: seed.timestamp,
      winnerId: res.winner.id,
      winnerTitle: res.winner.name,
      scores: res.scores,
      selectedAnswers: seed.answers,
      painPoints: res.topPainPoints,
      syncStatus: 'local_only',
      isMock: true,
    };
  });
}

// ============================================================================
// 4. 可愛動物角色 SVG 插畫元件（封面、過場動畫與圖鑑預覽用）
// ============================================================================

function PersonaSVG({ type = 'group', className = 'w-40 h-40' }) {
  if (type === 'capybara') {
    return (
      <svg
        viewBox="0 0 200 200"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="100"
          cy="102"
          r="76"
          fill="#FEF3C7"
          stroke="#292524"
          strokeWidth="3.5"
          strokeDasharray="6 6"
        />
        <circle
          cx="42"
          cy="56"
          r="13"
          fill="#F59E0B"
          stroke="#292524"
          strokeWidth="3"
        />
        <text
          x="42"
          y="61"
          textAnchor="middle"
          fill="#292524"
          fontSize="13"
          fontWeight="900"
        >
          $
        </text>
        <ellipse
          cx="66"
          cy="68"
          rx="10"
          ry="13"
          transform="rotate(-22 66 68)"
          fill="#A16207"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <ellipse
          cx="134"
          cy="68"
          rx="10"
          ry="13"
          transform="rotate(22 134 68)"
          fill="#A16207"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <rect
          x="56"
          y="62"
          width="88"
          height="72"
          rx="34"
          fill="#F59E0B"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <circle
          cx="100"
          cy="48"
          r="15"
          fill="#F97316"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <path
          d="M100 33C103 25 112 25 114 30C109 34 104 34 100 33Z"
          fill="#10B981"
          stroke="#292524"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M72 92C76 96 82 96 86 92"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M114 92C118 96 124 96 128 92"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="100"
          cy="105"
          rx="15"
          ry="10"
          fill="#92400E"
          stroke="#292524"
          strokeWidth="3"
        />
        <circle cx="95" cy="103" r="2" fill="#292524" />
        <circle cx="105" cy="103" r="2" fill="#292524" />
        <path
          d="M100 108V114M94 116C97 118 103 118 106 116"
          stroke="#292524"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M58 168C58 140 74 126 100 126C126 126 142 140 142 168H58Z"
          fill="#B45309"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <rect
          x="78"
          y="138"
          width="44"
          height="28"
          rx="6"
          fill="#FFFDF9"
          stroke="#292524"
          strokeWidth="3"
        />
        <line
          x1="86"
          y1="148"
          x2="114"
          y2="148"
          stroke="#F59E0B"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="86"
          y1="156"
          x2="106"
          y2="156"
          stroke="#292524"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'cheetah') {
    return (
      <svg
        viewBox="0 0 200 200"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="100"
          cy="102"
          r="76"
          fill="#FFE4E6"
          stroke="#292524"
          strokeWidth="3.5"
          strokeDasharray="6 6"
        />
        <path
          d="M44 46L35 66H46L40 84L58 60H46L44 46Z"
          fill="#F59E0B"
          stroke="#292524"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle
          cx="64"
          cy="68"
          r="13"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <circle cx="64" cy="68" r="6" fill="#292524" />
        <circle
          cx="136"
          cy="68"
          r="13"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <circle cx="136" cy="68" r="6" fill="#292524" />
        <rect
          x="58"
          y="62"
          width="84"
          height="70"
          rx="32"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <rect
          x="59"
          y="75"
          width="82"
          height="10"
          fill="#F43F5E"
          stroke="#292524"
          strokeWidth="2.5"
        />
        <circle cx="80" cy="98" r="5.5" fill="#292524" />
        <circle cx="82" cy="96" r="2" fill="#FFFFFF" />
        <circle cx="120" cy="98" r="5.5" fill="#292524" />
        <circle cx="122" cy="96" r="2" fill="#FFFFFF" />
        <path
          d="M76 104C73 111 73 117 75 121"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M124 104C127 111 127 117 125 121"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M95 106H105L100 112L95 106Z"
          fill="#F43F5E"
          stroke="#292524"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M91 117C95 122 105 122 109 117"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M60 168C60 140 74 126 100 126C126 126 140 140 140 168H60Z"
          fill="#F59E0B"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <rect x="83" y="136" width="34" height="32" rx="6" fill="#292524" />
        <rect x="87" y="140" width="26" height="22" rx="3" fill="#FFFDF9" />
        <path
          d="M91 157L97 151L102 154L109 145"
          stroke="#F43F5E"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'owl') {
    return (
      <svg
        viewBox="0 0 200 200"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="100"
          cy="102"
          r="76"
          fill="#E0E7FF"
          stroke="#292524"
          strokeWidth="3.5"
          strokeDasharray="6 6"
        />
        <text
          x="40"
          y="64"
          fill="#4F46E5"
          stroke="#292524"
          strokeWidth="1.5"
          fontSize="24"
          fontWeight="900"
        >
          ?
        </text>
        <text
          x="152"
          y="66"
          fill="#F59E0B"
          stroke="#292524"
          strokeWidth="1.5"
          fontSize="22"
          fontWeight="900"
        >
          %
        </text>
        <path
          d="M62 72L56 50L78 62Z"
          fill="#4F46E5"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M138 72L144 50L122 62Z"
          fill="#4F46E5"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect
          x="58"
          y="60"
          width="84"
          height="68"
          rx="32"
          fill="#818CF8"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <circle
          cx="81"
          cy="92"
          r="16"
          fill="#FFFFFF"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <circle
          cx="119"
          cy="92"
          r="16"
          fill="#FFFFFF"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <line
          x1="97"
          y1="92"
          x2="103"
          y2="92"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <circle cx="83" cy="91" r="4.5" fill="#292524" />
        <circle cx="121" cy="91" r="4.5" fill="#292524" />
        <path
          d="M95 103H105L100 112L95 103Z"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M58 168C58 136 74 122 100 122C126 122 142 136 142 168H58Z"
          fill="#4F46E5"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <path
          d="M78 168C78 148 87 138 100 138C113 138 122 148 122 168H78Z"
          fill="#FFFDF9"
          stroke="#292524"
          strokeWidth="3"
        />
        <rect
          x="122"
          y="132"
          width="30"
          height="36"
          rx="6"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3"
        />
        <rect
          x="127"
          y="137"
          width="20"
          height="8"
          rx="2"
          fill="#FFFDF9"
          stroke="#292524"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (type === 'dolphin') {
    return (
      <svg
        viewBox="0 0 200 200"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="100"
          cy="102"
          r="76"
          fill="#CCFBF1"
          stroke="#292524"
          strokeWidth="3.5"
          strokeDasharray="6 6"
        />
        <circle
          cx="44"
          cy="58"
          r="13"
          fill="#F43F5E"
          stroke="#292524"
          strokeWidth="3"
        />
        <path
          d="M40 57C40 54 44 54 44 57C44 54 48 54 48 57C48 61 44 64 44 64C44 64 40 61 40 57Z"
          fill="#FFFFFF"
        />
        <path
          d="M94 60L103 42L111 61"
          fill="#0D9488"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect
          x="58"
          y="60"
          width="84"
          height="68"
          rx="34"
          fill="#2DD4BF"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <path
          d="M56 88C56 60 144 60 144 88"
          stroke="#292524"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect
          x="48"
          y="80"
          width="13"
          height="24"
          rx="6.5"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3"
        />
        <rect
          x="139"
          y="80"
          width="13"
          height="24"
          rx="6.5"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3"
        />
        <path
          d="M75 90C78 85 84 85 87 90"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M113 90C116 85 122 85 125 90"
          stroke="#292524"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="100"
          cy="105"
          rx="17"
          ry="10"
          fill="#FFFDF9"
          stroke="#292524"
          strokeWidth="3"
        />
        <path
          d="M92 104C96 110 104 110 108 104"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M60 168C60 138 74 124 100 124C126 124 140 138 140 168H60Z"
          fill="#0D9488"
          stroke="#292524"
          strokeWidth="3.5"
        />
        <path
          d="M78 168C78 148 87 138 100 138C113 138 122 148 122 168H78Z"
          fill="#FFFDF9"
          stroke="#292524"
          strokeWidth="3"
        />
      </svg>
    );
  }

  // 封面四種人格角色大合照
  return (
    <svg
      viewBox="0 0 320 176"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="42"
        cy="34"
        r="14"
        fill="#F59E0B"
        stroke="#292524"
        strokeWidth="3"
      />
      <text
        x="42"
        y="39"
        textAnchor="middle"
        fill="#292524"
        fontSize="14"
        fontWeight="900"
      >
        $
      </text>
      <circle
        cx="278"
        cy="34"
        r="13"
        fill="#2DD4BF"
        stroke="#292524"
        strokeWidth="3"
      />
      <text
        x="278"
        y="39"
        textAnchor="middle"
        fill="#292524"
        fontSize="13"
        fontWeight="900"
      >
        %
      </text>
      <path
        d="M160 12L163 20L171 23L163 26L160 34L157 26L149 23L157 20L160 12Z"
        fill="#F43F5E"
        stroke="#292524"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* 水豚 */}
      <g transform="translate(22, 56)">
        <rect
          x="6"
          y="22"
          width="64"
          height="56"
          rx="28"
          fill="#F59E0B"
          stroke="#292524"
          strokeWidth="3"
        />
        <circle
          cx="38"
          cy="13"
          r="11"
          fill="#F97316"
          stroke="#292524"
          strokeWidth="3"
        />
        <path
          d="M22 46C25 49 29 49 32 46"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M44 46C47 49 51 49 54 46"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="38"
          cy="56"
          rx="11"
          ry="8"
          fill="#92400E"
          stroke="#292524"
          strokeWidth="2.5"
        />
      </g>

      {/* 獵豹 */}
      <g transform="translate(88, 46)">
        <circle
          cx="14"
          cy="24"
          r="9"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3"
        />
        <circle
          cx="62"
          cy="24"
          r="9"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3"
        />
        <rect
          x="8"
          y="22"
          width="60"
          height="66"
          rx="28"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="3"
        />
        <rect
          x="9"
          y="32"
          width="58"
          height="8"
          fill="#F43F5E"
          stroke="#292524"
          strokeWidth="2"
        />
        <circle cx="26" cy="52" r="4.5" fill="#292524" />
        <circle cx="50" cy="52" r="4.5" fill="#292524" />
        <path
          d="M32 64C35 68 41 68 44 64"
          stroke="#292524"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>

      {/* 貓頭鷹 */}
      <g transform="translate(156, 46)">
        <path
          d="M14 26L10 10L28 20Z"
          fill="#4F46E5"
          stroke="#292524"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M62 26L66 10L48 20Z"
          fill="#4F46E5"
          stroke="#292524"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect
          x="8"
          y="22"
          width="60"
          height="66"
          rx="28"
          fill="#818CF8"
          stroke="#292524"
          strokeWidth="3"
        />
        <circle
          cx="26"
          cy="48"
          r="12"
          fill="#FFFFFF"
          stroke="#292524"
          strokeWidth="3"
        />
        <circle
          cx="50"
          cy="48"
          r="12"
          fill="#FFFFFF"
          stroke="#292524"
          strokeWidth="3"
        />
        <circle cx="27" cy="48" r="4" fill="#292524" />
        <circle cx="51" cy="48" r="4" fill="#292524" />
        <path
          d="M34 58H42L38 65L34 58Z"
          fill="#FBBF24"
          stroke="#292524"
          strokeWidth="2.2"
        />
      </g>

      {/* 海豚 */}
      <g transform="translate(222, 56)">
        <path
          d="M34 22L40 8L46 22"
          fill="#0D9488"
          stroke="#292524"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect
          x="6"
          y="22"
          width="64"
          height="56"
          rx="28"
          fill="#2DD4BF"
          stroke="#292524"
          strokeWidth="3"
        />
        <path
          d="M20 46C23 42 27 42 30 46"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M46 46C49 42 53 42 56 46"
          stroke="#292524"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="38"
          cy="56"
          rx="13"
          ry="7.5"
          fill="#FFFDF9"
          stroke="#292524"
          strokeWidth="2.5"
        />
      </g>

      <rect
        x="18"
        y="132"
        width="284"
        height="32"
        rx="16"
        fill="#FFFFFF"
        stroke="#292524"
        strokeWidth="3"
      />
      <text
        x="160"
        y="153"
        textAnchor="middle"
        fill="#292524"
        fontSize="13"
        fontWeight="900"
        letterSpacing="0.8"
      >
        4 大理財學習人格 × 9 題日常情境診斷
      </text>
    </svg>
  );
}

// ============================================================================
// 5. HTML5 Canvas 專屬圖鑑分享卡生成器（600 × 860 PNG）
// ============================================================================

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMultilineText(
  ctx,
  text,
  x,
  y,
  maxWidth,
  lineHeight,
  maxLines = 3
) {
  const chars = text.split('');
  let line = '';
  let currentY = y;
  let count = 0;

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      count += 1;
      if (count >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, currentY);
        return currentY;
      }
      ctx.fillText(line, x, currentY);
      line = chars[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
  return currentY;
}

function drawAnimalAvatarOnCanvas(ctx, personaId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#292524';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 圓形貼紙徽章底
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();

  if (personaId === 'capybara') {
    ctx.fillStyle = '#A16207';
    ctx.beginPath();
    ctx.ellipse(-22, -18, 7, 9, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(22, -18, 7, 9, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    drawRoundedRect(ctx, -28, -20, 56, 46, 22);
    ctx.fill();
    ctx.stroke();

    // 頭頂橘子
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(0, -29, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.ellipse(5, -38, 5, 2.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 瞇瞇眼
    ctx.beginPath();
    ctx.arc(-12, -2, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -2, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // 鼻子
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.ellipse(0, 9, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(-3.5, 7, 1.6, 0, Math.PI * 2);
    ctx.arc(3.5, 7, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (personaId === 'cheetah') {
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(-22, -19, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(22, -19, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawRoundedRect(ctx, -27, -20, 54, 46, 22);
    ctx.fill();
    ctx.stroke();

    // 珊瑚紅頭帶
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(-26, -11, 52, 7);
    ctx.strokeRect(-26, -11, 52, 7);

    // 眼睛與淚溝
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(-11, 3, 3.8, 0, Math.PI * 2);
    ctx.arc(11, 3, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, 7);
    ctx.lineTo(-17, 17);
    ctx.moveTo(14, 7);
    ctx.lineTo(17, 17);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 12, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (personaId === 'owl') {
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.moveTo(-23, -15);
    ctx.lineTo(-27, -30);
    ctx.lineTo(-12, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(23, -15);
    ctx.lineTo(27, -30);
    ctx.lineTo(12, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#818CF8';
    drawRoundedRect(ctx, -27, -20, 54, 46, 22);
    ctx.fill();
    ctx.stroke();

    // 大眼鏡
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-11, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(-10, -1, 3.2, 0, Math.PI * 2);
    ctx.arc(12, -1, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.moveTo(-3.5, 8);
    ctx.lineTo(3.5, 8);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // dolphin
    ctx.fillStyle = '#0D9488';
    ctx.beginPath();
    ctx.moveTo(-4, -20);
    ctx.lineTo(2, -33);
    ctx.lineTo(8, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2DD4BF';
    drawRoundedRect(ctx, -27, -20, 54, 46, 22);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-11, -2, 4.2, 1.1 * Math.PI, 1.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -2, 4.2, 1.1 * Math.PI, 1.9 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(0, 10, 11.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 9, 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

function generateResultCardPNG({ nickname, result }) {
  const canvas = document.createElement('canvas');
  const W = 600;
  const H = 860;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const { winner, percentages, topPainPoints } = result;
  const cleanNickname = (nickname || '').trim() || '理財探索者';
  const bestMatch = PERSONAS[winner.bestMatch];
  const nemesis = PERSONAS[winner.nemesis];

  // 1. 溫暖米白紙底色 #FAF8F5 + 細點陣背景
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#E7E0D2';
  for (let gx = 18; gx < W; gx += 24) {
    for (let gy = 18; gy < H; gy += 24) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. 主海報卡片外框與硬派偏移陰影
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, 24, 24, W - 42, H - 42, 28);
  ctx.fill();

  ctx.fillStyle = winner.cardBg;
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 18, 18, W - 42, H - 42, 28);
  ctx.fill();
  ctx.stroke();

  // 3. 頂部手作品牌徽章 & 稀有度標籤
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, 38, 34, 212, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFDF9';
  ctx.font = 'bold 12.5px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ 大學生理財覺醒圖鑑', 144, 53);

  ctx.fillStyle = winner.bg;
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, W - 202, 34, 160, 28, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#292524';
  ctx.font = '900 12.5px "Noto Sans TC", sans-serif';
  ctx.fillText(winner.rarity, W - 122, 53);

  // 4. 受測者暱稱 + 「的理財學習人格」
  ctx.textAlign = 'center';
  ctx.fillStyle = '#44403C';
  ctx.font = '900 15px "Noto Sans TC", sans-serif';
  ctx.fillText(`${cleanNickname} 的理財學習人格`, W / 2, 84);

  // 5. 人格大標題橫幅 + 英文副標
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, 42, 96, W - 80, 44, 15);
  ctx.fill();
  ctx.fillStyle = winner.color;
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 38, 92, W - 80, 44, 15);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 22px "Noto Sans TC", sans-serif';
  ctx.fillText(`${winner.emoji} ${winner.name}`, W / 2, 122);

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 148, 143, W - 296, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#292524';
  ctx.font = '800 11px "Noto Sans TC", sans-serif';
  ctx.fillText(winner.enSubtitle, W / 2, 158);

  // 6. 左側幾何動物插畫徽章 + 右側特質描述卡
  drawAnimalAvatarOnCanvas(ctx, winner.id, 98, 224);

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, 158, 175, W - 200, 98, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = winner.darkAccent;
  ctx.font = '900 12px "Noto Sans TC", sans-serif';
  ctx.fillText(winner.tagline, 172, 196);

  ctx.fillStyle = '#292524';
  ctx.font = '500 11.8px "Noto Sans TC", sans-serif';
  drawMultilineText(ctx, winner.description, 172, 217, W - 226, 17.5, 3);

  // 7. 基因分布比例（四人格百分比長條）
  ctx.fillStyle = '#292524';
  ctx.font = '900 12.5px "Noto Sans TC", sans-serif';
  ctx.fillText('🧬 基因分布比例', 40, 294);

  const order = ['capybara', 'cheetah', 'owl', 'dolphin'];
  order.forEach((key, idx) => {
    const item = PERSONAS[key];
    const pct = percentages[key] || 0;
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 40 + col * 264;
    const by = 303 + row * 28;

    ctx.fillStyle = '#292524';
    ctx.font = 'bold 11.5px "Noto Sans TC", sans-serif';
    ctx.fillText(`${item.shortName} ${pct}%`, bx, by + 12);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, bx + 124, by + 2, 122, 12, 6);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(10, Math.round((118 * pct) / 100));
    ctx.fillStyle = item.color;
    drawRoundedRect(ctx, bx + 126, by + 4, fillW, 8, 4);
    ctx.fill();
  });

  // 8. 「核心理財卡關點」區塊（列出前 3 項具體 painPoint 標籤）
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, 42, 370, W - 80, 132, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, 38, 366, W - 80, 132, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FEE2E2';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 52, 377, 174, 23, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#991B1B';
  ctx.font = '900 12px "Noto Sans TC", sans-serif';
  ctx.fillText('🚨 核心理財卡關點 Top 3', 62, 393);

  topPainPoints.slice(0, 3).forEach((pt, idx) => {
    const py = 420 + idx * 25;
    ctx.fillStyle = '#292524';
    drawRoundedRect(ctx, 54, py - 12, 19, 17, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.font = '900 10.5px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${idx + 1}`, 63.5, py);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 12.5px "Noto Sans TC", sans-serif';
    drawMultilineText(ctx, pt, 80, py, W - 134, 17, 1);
  });

  // 9. 「專屬學習處方」區塊
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, 42, 512, W - 80, 102, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, 38, 508, W - 80, 102, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#CCFBF1';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 52, 519, 130, 23, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#115E59';
  ctx.font = '900 12px "Noto Sans TC", sans-serif';
  ctx.fillText('💡 專屬學習處方', 62, 535);

  ctx.fillStyle = '#292524';
  ctx.font = '900 13.5px "Noto Sans TC", sans-serif';
  drawMultilineText(ctx, winner.prescription, 54, 560, W - 114, 18, 1);

  ctx.fillStyle = '#44403C';
  ctx.font = '500 11.8px "Noto Sans TC", sans-serif';
  drawMultilineText(ctx, winner.prescriptionDetail, 54, 580, W - 114, 17, 2);

  // 10. 「神隊友 & 雷隊友」雙欄社交互動區塊
  const colW = (W - 92) / 2;

  // 神隊友
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, 42, 624, colW, 88, 16);
  ctx.fill();
  ctx.fillStyle = '#ECFDF5';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, 38, 620, colW, 88, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#065F46';
  ctx.font = '900 11.5px "Noto Sans TC", sans-serif';
  ctx.fillText('🤝 最佳神隊友', 50, 640);
  ctx.fillStyle = '#1C1917';
  ctx.font = '900 13px "Noto Sans TC", sans-serif';
  ctx.fillText(`${bestMatch.emoji} ${bestMatch.shortName}`, 50, 661);
  ctx.fillStyle = '#44403C';
  ctx.font = '500 11px "Noto Sans TC", sans-serif';
  drawMultilineText(ctx, winner.bestMatchShort, 50, 680, colW - 22, 15, 2);

  // 雷隊友
  const rightX = 38 + colW + 12;
  ctx.fillStyle = '#292524';
  drawRoundedRect(ctx, rightX + 4, 624, colW, 88, 16);
  ctx.fill();
  ctx.fillStyle = '#FFF1F2';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, rightX, 620, colW, 88, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9F1239';
  ctx.font = '900 11.5px "Noto Sans TC", sans-serif';
  ctx.fillText('⚡ 相愛相殺雷隊友', rightX + 12, 640);
  ctx.fillStyle = '#1C1917';
  ctx.font = '900 13px "Noto Sans TC", sans-serif';
  ctx.fillText(`${nemesis.emoji} ${nemesis.shortName}`, rightX + 12, 661);
  ctx.fillStyle = '#44403C';
  ctx.font = '500 11px "Noto Sans TC", sans-serif';
  drawMultilineText(
    ctx,
    winner.nemesisShort,
    rightX + 12,
    680,
    colW - 22,
    15,
    2
  );

  // 11. 底部浮水印與裝飾 QR Code 區塊
  ctx.fillStyle = '#292524';
  ctx.font = 'bold 11.5px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('大學生理財覺醒圖鑑 ｜ 長按儲存專屬圖片', 40, 796);
  ctx.fillStyle = '#57534E';
  ctx.font = '500 10.5px "Noto Sans TC", sans-serif';
  ctx.fillText('分享給室友與神隊友，一起測出你們的理財人格！', 40, 814);

  const qx = 516;
  const qy = 778;
  const qs = 42;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, qx, qy, qs, qs, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#292524';
  const qrPattern = [
    [1, 1, 1, 0, 1, 1, 1],
    [1, 0, 1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 0, 1, 0, 1, 0],
    [1, 1, 1, 0, 1, 0, 1],
    [1, 0, 1, 1, 0, 1, 0],
    [1, 1, 1, 0, 1, 1, 1],
  ];
  qrPattern.forEach((row, rIdx) => {
    row.forEach((cell, cIdx) => {
      if (cell) {
        ctx.fillRect(qx + 5 + cIdx * 4.5, qy + 5 + rIdx * 4.5, 3.6, 3.6);
      }
    });
  });

  return canvas.toDataURL('image/png');
}

// ============================================================================
// 6. 主應用程式元件 (App)
// ============================================================================

export default function App() {
  // 測驗狀態機：'INTRO' | 'QUIZ' | 'ANALYZING' | 'RESULT'
  const [step, setStep] = useState('INTRO');
  const [nickname, setNickname] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [cardPngUrl, setCardPngUrl] = useState('');

  // 1.5 秒分析過場輪播動物索引
  const [analyzingAnimalIdx, setAnalyzingAnimalIdx] = useState(0);

  // Google Sheets Webhook 設定與同步狀態
  const [webhookUrlInput, setWebhookUrlInput] = useState('');
  const [activeWebhookUrl, setActiveWebhookUrl] = useState('');
  const [currentSyncStatus, setCurrentSyncStatus] = useState('local_only'); // 'synced' | 'local_only' | 'error'
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [webhookFeedback, setWebhookFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const [showScriptCode, setShowScriptCode] = useState(false);

  // Modal / Drawer 狀態
  const [isPersonasModalOpen, setIsPersonasModalOpen] = useState(false);
  const [isResearchDrawerOpen, setIsResearchDrawerOpen] = useState(false);
  const [records, setRecords] = useState([]);
  const [confirmReset, setConfirmReset] = useState(false);

  // 輕量 Toast 通知
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((text) => {
    setToastMsg(text);
    setTimeout(() => {
      setToastMsg((prev) => (prev === text ? '' : prev));
    }, 3400);
  }, []);

  // 初始化載入 localStorage 中的受測紀錄與 Google Sheets Webhook 網址
  useEffect(() => {
    try {
      const savedRecords = localStorage.getItem(RECORDS_STORAGE_KEY);
      if (savedRecords) {
        const parsed = JSON.parse(savedRecords);
        if (Array.isArray(parsed)) {
          setRecords(parsed);
        }
      }
    } catch (err) {
      console.error('Failed to read records from localStorage:', err);
    }

    try {
      const storedUrl = localStorage.getItem(WEBHOOK_STORAGE_KEY);
      const effectiveUrl =
        storedUrl && storedUrl.trim()
          ? storedUrl.trim()
          : DEFAULT_GOOGLE_SHEET_WEBHOOK_URL.trim();
      setActiveWebhookUrl(effectiveUrl);
      setWebhookUrlInput(effectiveUrl);
    } catch (err) {
      const fallback = DEFAULT_GOOGLE_SHEET_WEBHOOK_URL.trim();
      setActiveWebhookUrl(fallback);
      setWebhookUrlInput(fallback);
    }
  }, []);

  // 同步寫入受測紀錄至 localStorage
  const saveRecords = useCallback((nextRecords) => {
    setRecords(nextRecords);
    try {
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(nextRecords));
    } catch (err) {
      console.error('Failed to write records to localStorage:', err);
    }
  }, []);

  // 非同步傳送 JSON Payload 至 Google Apps Script Webhook
  const postToGoogleSheet = useCallback(async (url, payload) => {
    if (!url || !url.trim()) {
      return 'local_only';
    }
    try {
      await fetch(url.trim(), {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      return 'synced';
    } catch (err) {
      console.error('Google Sheets sync failed:', err);
      return 'error';
    }
  }, []);

  // ANALYZING 狀態：輪播四動物剪影 + 1.5 秒後計算結果並寫入本機與 Google Sheet
  useEffect(() => {
    if (step !== 'ANALYZING') return;

    const cycleInterval = setInterval(() => {
      setAnalyzingAnimalIdx((prev) => (prev + 1) % 4);
    }, 340);

    const timer = setTimeout(() => {
      clearInterval(cycleInterval);

      const computed = computeQuizResult(selectedAnswers);
      const effectiveNickname = nickname.trim() || '理財探索者';
      const pngData = generateResultCardPNG({
        nickname: effectiveNickname,
        result: computed,
      });

      setQuizResult(computed);
      setCardPngUrl(pngData);

      const timestamp = formatNowTimestamp();
      const recordId = `rec_${Date.now()}`;

      // 依規格組裝完整 JSON Payload
      const answersArray = QUESTIONS.map((q) => {
        const opt = q.options.find((o) => o.id === selectedAnswers[q.id]);
        return {
          qId: q.id,
          optionId: opt ? opt.id : '',
          label: opt ? opt.label : '',
          painPoint: opt ? opt.painPoint : '',
        };
      });

      const payload = {
        timestamp,
        nickname: effectiveNickname,
        winnerId: computed.winner.id,
        winnerTitle: computed.winner.name,
        scores: {
          capybara: computed.scores.capybara,
          cheetah: computed.scores.cheetah,
          owl: computed.scores.owl,
          dolphin: computed.scores.dolphin,
        },
        answers: answersArray,
        painPoints: computed.topPainPoints,
      };

      const effectiveUrl =
        (typeof window !== 'undefined' &&
          localStorage.getItem(WEBHOOK_STORAGE_KEY)) ||
        activeWebhookUrl ||
        DEFAULT_GOOGLE_SHEET_WEBHOOK_URL;

      const initialStatus =
        effectiveUrl && effectiveUrl.trim() ? 'synced' : 'local_only';
      setCurrentSyncStatus(initialStatus);

      const newRecord = {
        id: recordId,
        nickname: effectiveNickname,
        timestamp,
        winnerId: computed.winner.id,
        winnerTitle: computed.winner.name,
        scores: computed.scores,
        selectedAnswers: { ...selectedAnswers },
        painPoints: computed.topPainPoints,
        syncStatus: initialStatus,
        isMock: false,
      };

      const updatedList = [newRecord, ...records];
      saveRecords(updatedList);
      setStep('RESULT');

      // 若已設定 Google Sheets Webhook，非同步送出並更新狀態
      if (effectiveUrl && effectiveUrl.trim()) {
        postToGoogleSheet(effectiveUrl, payload).then((finalStatus) => {
          setCurrentSyncStatus(finalStatus);
          setRecords((prevList) => {
            const patched = prevList.map((item) =>
              item.id === recordId ? { ...item, syncStatus: finalStatus } : item
            );
            try {
              localStorage.setItem(
                RECORDS_STORAGE_KEY,
                JSON.stringify(patched)
              );
            } catch (e) {
              // ignore
            }
            return patched;
          });
        });
      }
    }, 1500);

    return () => {
      clearInterval(cycleInterval);
      clearTimeout(timer);
    };
  }, [
    step,
    selectedAnswers,
    nickname,
    activeWebhookUrl,
    records,
    saveRecords,
    postToGoogleSheet,
  ]);

  // 開始測驗
  const handleStartQuiz = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setQuizResult(null);
    setCardPngUrl('');
    setAnalyzingAnimalIdx(0);
    setStep('QUIZ');
  };

  // 選擇選項並前進
  const handleChooseOption = (questionId, optionId) => {
    const nextAnswers = { ...selectedAnswers, [questionId]: optionId };
    setSelectedAnswers(nextAnswers);

    if (currentIndex < QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 160);
    } else {
      setStep('ANALYZING');
    }
  };

  // 上一題導覽
  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setStep('INTRO');
    }
  };

  // 下載專屬分享圖 (PNG)
  const handleDownloadPNG = () => {
    if (!cardPngUrl) return;
    try {
      const link = document.createElement('a');
      const safeName = (nickname.trim() || '理財探索者').replace(
        /[^\u4e00-\u9fa5a-zA-Z0-9_-]/g,
        ''
      );
      link.download = `大學生理財覺醒圖鑑_${safeName}_${
        quizResult?.winner?.shortName || '結果'
      }.png`;
      link.href = cardPngUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('📥 專屬分享圖 (PNG) 已下載！手機版也可直接長按圖片儲存');
    } catch (err) {
      showToast('📱 請直接長按上方結果圖片即可儲存至手機相簿！');
    }
  };

  // 即時渲染指定人格的 Canvas 預覽卡
  const handlePreviewPersonaCard = (personaId) => {
    const simulatedAnswers = {};
    QUESTIONS.forEach((q) => {
      const bestOption = [...q.options].sort(
        (a, b) => (b.weights[personaId] || 0) - (a.weights[personaId] || 0)
      )[0];
      simulatedAnswers[q.id] = bestOption.id;
    });

    const computed = computeQuizResult(simulatedAnswers);
    const targetPersona = PERSONAS[personaId];
    const overriddenResult = {
      ...computed,
      winner: targetPersona,
    };

    const previewUrl = generateResultCardPNG({
      nickname: nickname.trim() || '理財探索者',
      result: overriddenResult,
    });

    setQuizResult(overriddenResult);
    setCardPngUrl(previewUrl);
    setCurrentSyncStatus(activeWebhookUrl ? 'synced' : 'local_only');
    setIsResearchDrawerOpen(false);
    setIsPersonasModalOpen(false);
    setStep('RESULT');
    showToast(`👀 已生成「${targetPersona.name}」專屬結果圖鑑卡`);
  };

  // 研究員後台：儲存 Google Sheets Webhook URL
  const handleSaveWebhookUrl = () => {
    const trimmed = webhookUrlInput.trim();
    try {
      if (trimmed) {
        localStorage.setItem(WEBHOOK_STORAGE_KEY, trimmed);
      } else {
        localStorage.removeItem(WEBHOOK_STORAGE_KEY);
      }
    } catch (e) {
      // ignore storage error
    }
    const effective = trimmed || DEFAULT_GOOGLE_SHEET_WEBHOOK_URL.trim();
    setActiveWebhookUrl(effective);
    setWebhookFeedback({
      type: 'success',
      text: effective
        ? '✅ 已儲存 Google 試算表網址！之後每筆測驗完成將自動同步。'
        : '💾 已清除雲端網址，目前切換為「本機研究模式」。',
    });
    showToast(
      effective ? '☁️ 已更新 Google 試算表同步網址' : '💾 已切換為本機研究模式'
    );
  };

  // 研究員後台：測試傳送一筆資料至 Google Sheets
  const handleTestWebhookSend = async () => {
    const targetUrl = webhookUrlInput.trim() || activeWebhookUrl;
    if (!targetUrl) {
      setWebhookFeedback({
        type: 'error',
        text: '⚠️ 請先在上方輸入框貼上 Google Apps Script 網路應用程式網址！',
      });
      return;
    }

    setIsTestingWebhook(true);
    setWebhookFeedback(null);

    const testPayload = {
      timestamp: formatNowTimestamp(),
      nickname: '測試連線樣本_Test',
      winnerId: 'owl',
      winnerTitle: PERSONAS.owl.name,
      scores: { capybara: 10, cheetah: 12, owl: 24, dolphin: 14 },
      answers: QUESTIONS.map((q) => ({
        qId: q.id,
        optionId: q.options[2].id,
        label: q.options[2].label,
        painPoint: q.options[2].painPoint,
      })),
      painPoints: [
        '過度評估效益／遲遲不敢跨出第一步',
        '追求精準分配／對突發超支容忍度低',
        '資訊過載與虧損恐懼造成行動癱瘓',
      ],
    };

    const status = await postToGoogleSheet(targetUrl, testPayload);
    setIsTestingWebhook(false);

    if (status === 'synced') {
      // 若使用者尚未按儲存就先按測試，一併幫他保存網址
      if (webhookUrlInput.trim()) {
        try {
          localStorage.setItem(WEBHOOK_STORAGE_KEY, webhookUrlInput.trim());
        } catch (e) {
          // ignore
        }
        setActiveWebhookUrl(webhookUrlInput.trim());
      }
      setWebhookFeedback({
        type: 'success',
        text: '🚀 測試資料已成功發送！請至你的 Google 試算表確認是否新增一列「測試連線樣本_Test」。',
      });
      showToast('🚀 測試資料已送出至 Google 試算表！');
    } else {
      setWebhookFeedback({
        type: 'error',
        text: '❌ 傳送失敗，請檢查網址是否為有效的 https://script.google.com/macros/s/.../exec 網址與網路狀態。',
      });
    }
  };

  // 研究員後台：複製 Google Apps Script 腳本
  const handleCopyAppsScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
      showToast('📋 已複製 Google Apps Script 程式碼！');
    } catch (err) {
      showToast('請手動選取下方程式碼區塊進行複製');
    }
  };

  // 研究員後台：載入前測模擬樣本
  const handleLoadPilotSamples = () => {
    const samples = buildPilotSampleRecords();
    const existingIds = new Set(records.map((r) => r.id));
    const uniqueSamples = samples.filter((s) => !existingIds.has(s.id));
    const nextList = [...records, ...uniqueSamples];
    saveRecords(nextList);
    setConfirmReset(false);
    showToast(
      `📊 已載入 ${uniqueSamples.length} 筆前測模擬樣本（目前共 ${nextList.length} 筆）`
    );
  };

  // 研究員後台：清空所有紀錄
  const handleClearRecords = () => {
    saveRecords([]);
    setConfirmReset(false);
    showToast('🧹 已清空所有受測紀錄');
  };

  // 研究員後台：匯出 CSV (UTF-8 BOM)
  const handleExportCSV = () => {
    const headers = [
      '受測編號',
      '暱稱',
      '作答時間',
      '雲端同步狀態',
      '診斷人格ID',
      '診斷人格名稱',
      '水豚分數',
      '獵豹分數',
      '貓頭鷹分數',
      '海豚分數',
      '核心卡關痛點Top3',
      'Q1作答',
      'Q2作答',
      'Q3作答',
      'Q4作答',
      'Q5作答',
      'Q6作答',
      'Q7作答',
      'Q8作答',
      'Q9作答',
    ];

    const rows = records.map((rec) => {
      const cells = [
        rec.id,
        rec.nickname,
        rec.timestamp,
        rec.syncStatus === 'synced'
          ? '已同步Google試算表'
          : rec.syncStatus === 'error'
          ? '同步失敗(僅本機)'
          : '本機儲存',
        rec.winnerId,
        PERSONAS[rec.winnerId]?.name || rec.winnerTitle || rec.winnerId,
        rec.scores?.capybara ?? 0,
        rec.scores?.cheetah ?? 0,
        rec.scores?.owl ?? 0,
        rec.scores?.dolphin ?? 0,
        (rec.painPoints || []).join(' | '),
      ];

      QUESTIONS.forEach((q) => {
        const opt = q.options.find((o) => o.id === rec.selectedAnswers?.[q.id]);
        cells.push(opt ? `${opt.key}. ${opt.painPoint}` : '');
      });

      return cells.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',');
    });

    const csvString = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `大學生理財覺醒圖鑑_UX前測數據_${records.length}筆.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📊 已匯出 CSV (UTF-8 BOM)，可直接用 Excel 開啟分析');
  };

  // 研究員後台：匯出 JSON
  const handleExportJSON = () => {
    const payload = {
      project: '大學生理財覺醒圖鑑：測出你的理財學習人格！',
      exportedAt: new Date().toISOString(),
      totalSampleCount: records.length,
      records,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `大學生理財覺醒圖鑑_UX前測數據_${records.length}筆.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📦 已匯出 JSON 結構化前測數據');
  };

  // 聚合研究員洞察統計數據
  const getResearchStats = () => {
    const total = records.length;
    const personaCounts = {
      capybara: 0,
      cheetah: 0,
      owl: 0,
      dolphin: 0,
    };
    const painFrequency = {};

    records.forEach((rec) => {
      if (personaCounts[rec.winnerId] !== undefined) {
        personaCounts[rec.winnerId] += 1;
      }

      QUESTIONS.forEach((q) => {
        const opt = q.options.find((o) => o.id === rec.selectedAnswers?.[q.id]);
        if (opt?.painPoint) {
          painFrequency[opt.painPoint] =
            (painFrequency[opt.painPoint] || 0) + 1;
        }
      });
    });

    const topPainRanking = Object.entries(painFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([painPoint, count]) => ({
        painPoint,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      }));

    return { total, personaCounts, topPainRanking };
  };

  const currentQuestion = QUESTIONS[currentIndex];
  const progressPercentage = Math.round(
    ((currentIndex + 1) / QUESTIONS.length) * 100
  );
  const researchStats = getResearchStats();
  const analyzingOrder = ['capybara', 'cheetah', 'owl', 'dolphin'];
  const currentAnalyzingPersona = PERSONAS[analyzingOrder[analyzingAnimalIdx]];

  const getStagePillColor = (stageLabel) => {
    if (stageLabel.includes('Stage 1')) return '#FEF3C7';
    if (stageLabel.includes('Stage 2')) return '#CCFBF1';
    return '#FFE4E6';
  };

  return (
    <div
      className="min-h-screen w-full text-stone-900 pb-12 selection:bg-amber-300 selection:text-stone-900"
      style={{
        backgroundColor: '#FAF8F5',
        backgroundImage: 'radial-gradient(#E5DEC9 1.35px, transparent 1.35px)',
        backgroundSize: '22px 22px',
        fontFamily:
          '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
      }}
    >
      {/* 輕量 Toast 通知 */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md pointer-events-none">
          <div className="bg-stone-900 text-[#FFFDF9] px-4 py-3 rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#F59E0B] text-sm font-bold text-center">
            {toastMsg}
          </div>
        </div>
      )}

      {/* 頂部導覽列 */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/90 backdrop-blur-md border-b-2 border-stone-900">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={() => setStep('INTRO')}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-300 border-2 border-stone-900 text-xs sm:text-sm font-black tracking-tight shadow-[2px_2px_0px_#292524] hover:bg-amber-200 transition-colors cursor-pointer"
          >
            <span>✦ 大學生理財覺醒圖鑑</span>
          </button>

          <button
            onClick={() => setIsResearchDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-xs font-extrabold border-2 border-stone-900 shadow-[3px_3px_0px_#292524] hover:bg-amber-100 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
          >
            <span>🔍 研究員洞察</span>
            {activeWebhookUrl && (
              <span
                className="w-2 h-2 rounded-full bg-emerald-500 border border-stone-900"
                title="已連接 Google 試算表"
              />
            )}
            <span className="px-1.5 py-0.5 rounded-full bg-stone-900 text-[#FFFDF9] text-[10px] leading-none">
              {records.length}
            </span>
          </button>
        </div>
      </header>

      {/* 主內容容器（Mobile-first 置中 layout max-w-lg） */}
      <main className="max-w-lg mx-auto px-4 pt-6">
        {/* ====================================================================
            1. INTRO 測驗封面頁
           ==================================================================== */}
        {step === 'INTRO' && (
          <div className="bg-white rounded-3xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-5 sm:p-7 text-center space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-200 border-2 border-stone-900 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              <span>約 1 分鐘｜共 9 題・大學生理財行為探索</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900">
                大學生理財覺醒圖鑑
              </h1>
              <p className="text-sm sm:text-[15px] text-stone-600 font-bold leading-relaxed">
                從日常學習習慣到月底戶頭真相，9
                題測出你的理財學習人格與隱藏卡關點！
              </p>
            </div>

            {/* 四大動物人格角色封面插畫 */}
            <div className="bg-[#FFFDF9] rounded-2xl border-2 border-stone-900 p-3">
              <PersonaSVG
                type="group"
                className="w-full h-40 sm:h-44 mx-auto"
              />
            </div>

            {/* 三階段進程徽章 */}
            <div className="grid grid-cols-3 gap-2 text-left">
              <div className="p-2.5 rounded-xl border-2 border-stone-900 bg-amber-50">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-300 border border-stone-900 mb-1">
                  Stage 1
                </span>
                <div className="text-xs font-black">暖身篇・學習習慣</div>
              </div>
              <div className="p-2.5 rounded-xl border-2 border-stone-900 bg-teal-50">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-black bg-teal-300 border border-stone-900 mb-1">
                  Stage 2
                </span>
                <div className="text-xs font-black">實戰篇・消費日常</div>
              </div>
              <div className="p-2.5 rounded-xl border-2 border-stone-900 bg-rose-50">
                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-black bg-rose-300 border border-stone-900 mb-1">
                  Stage 3
                </span>
                <div className="text-xs font-black">覺醒篇・卡關痛點</div>
              </div>
            </div>

            {/* 選填暱稱欄位 */}
            <div className="text-left">
              <label
                htmlFor="respondent-nickname"
                className="block text-xs font-black text-stone-800 mb-1.5"
              >
                輸入你的暱稱（未填寫將預設為「理財探索者」）
              </label>
              <input
                id="respondent-nickname"
                type="text"
                maxLength={14}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="輸入你的暱稱（將印在專屬結果卡上）"
                className="w-full px-4 py-3 rounded-2xl bg-[#FFFDF9] border-2 border-stone-900 text-sm font-bold placeholder:text-stone-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-400 transition-all"
              />
            </div>

            {/* 主行動按鈕 */}
            <button
              onClick={handleStartQuiz}
              className="w-full py-3.5 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-900 font-black text-base border-2 border-stone-900 shadow-[4px_4px_0px_#292524] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#292524] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>開始測驗 →</span>
            </button>
          </div>
        )}

        {/* ====================================================================
            2. QUIZ 互動答題畫面（Q1 to Q9）
           ==================================================================== */}
        {step === 'QUIZ' && currentQuestion && (
          <div className="space-y-4">
            {/* 頂部階段指示膠囊、進度條與題號計數 */}
            <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <button
                  onClick={handlePrevQuestion}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFFDF9] hover:bg-amber-200 border-2 border-stone-900 text-xs font-black transition-colors cursor-pointer"
                >
                  <span>← 上一題</span>
                </button>

                <span
                  className="px-3 py-1 rounded-full text-xs font-black border-2 border-stone-900"
                  style={{
                    backgroundColor: getStagePillColor(currentQuestion.stage),
                  }}
                >
                  {currentQuestion.stage}
                </span>

                <span className="text-xs sm:text-sm font-black tabular-nums">
                  Q{currentIndex + 1}{' '}
                  <span className="text-stone-400">/ {QUESTIONS.length}</span>
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-stone-100 border-2 border-stone-900 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* 題目與四個選項按鈕 */}
            <div className="bg-white rounded-3xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-5 sm:p-6">
              <h2 className="text-lg sm:text-xl font-black leading-relaxed text-stone-900 mb-5">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((opt) => {
                  const isChosen =
                    selectedAnswers[currentQuestion.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() =>
                        handleChooseOption(currentQuestion.id, opt.id)
                      }
                      className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border-2 border-stone-900 transition-all duration-150 flex items-start gap-3 cursor-pointer ${
                        isChosen
                          ? 'bg-amber-300 translate-x-[2px] translate-y-[2px] shadow-[2px_2px_0px_#292524]'
                          : 'bg-[#FFFDF9] hover:bg-amber-100/75 shadow-[4px_4px_0px_#292524] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#292524]'
                      }`}
                    >
                      <span
                        className={`shrink-0 w-7 h-7 rounded-xl border-2 border-stone-900 flex items-center justify-center text-xs font-black mt-0.5 ${
                          isChosen
                            ? 'bg-stone-900 text-amber-300'
                            : 'bg-white text-stone-900'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="text-sm sm:text-[15px] font-bold leading-snug text-stone-900">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            3. ANALYZING 1.5 秒分析過場動畫畫面（四動物剪影輪播）
           ==================================================================== */}
        {step === 'ANALYZING' && (
          <div className="bg-white rounded-3xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-8 sm:p-10 text-center my-8">
            <div
              className="w-28 h-28 mx-auto mb-5 rounded-3xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] flex items-center justify-center transition-colors duration-200 animate-bounce"
              style={{ backgroundColor: currentAnalyzingPersona.bg }}
            >
              <PersonaSVG
                type={currentAnalyzingPersona.id}
                className="w-24 h-24"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 border border-stone-900 text-xs font-black mb-2">
              <Compass className="w-3.5 h-3.5 animate-spin" />
              <span>正在比對：{currentAnalyzingPersona.name}</span>
            </div>

            <h2 className="text-xl font-black text-stone-900 mb-2">
              正在解析你的理財學習基因⋯
            </h2>
            <p className="text-xs sm:text-sm font-bold text-stone-500 mb-5">
              整合 9 題日常學習與消費行為，為「{nickname.trim() || '理財探索者'}
              」生成專屬圖鑑卡
            </p>

            <div className="w-full h-3.5 rounded-full bg-stone-100 border-2 border-stone-900 overflow-hidden">
              <div className="h-full bg-teal-400 animate-pulse w-full" />
            </div>
          </div>
        )}

        {/* ====================================================================
            4. RESULT 測驗結果與 HTML5 Canvas 專屬分享圖（600x860 PNG）
           ==================================================================== */}
        {step === 'RESULT' && quizResult && (
          <div className="space-y-4">
            {/* 頂部雲端同步狀態徽章 */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border-2 border-stone-900 shadow-[3px_3px_0px_#292524] px-3.5 py-2 text-xs font-black">
              {currentSyncStatus === 'synced' && (
                <span className="inline-flex items-center gap-1.5 text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full border border-stone-900">
                  ✅ 作答數據已同步至研究試算表
                </span>
              )}
              {currentSyncStatus === 'error' && (
                <span className="inline-flex items-center gap-1.5 text-rose-800 bg-rose-100 px-2.5 py-1 rounded-full border border-stone-900">
                  ⚠️ 試算表連線異常（已備份至本機）
                </span>
              )}
              {currentSyncStatus === 'local_only' && (
                <span className="inline-flex items-center gap-1.5 text-stone-700 bg-amber-100 px-2.5 py-1 rounded-full border border-stone-900">
                  💾 本機研究模式
                </span>
              )}

              <span className="text-stone-500">📱 手機長按下方圖片可儲存</span>
            </div>

            {/* Canvas 生成的實體 <img> 元素（支援 IG / LINE 內建瀏覽器長按儲存） */}
            {cardPngUrl && (
              <div className="bg-white rounded-3xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-3">
                <img
                  src={cardPngUrl}
                  alt={`${quizResult.winner.name} 專屬理財覺醒圖鑑卡`}
                  className="w-full h-auto rounded-2xl border border-stone-900/20 select-auto"
                />
              </div>
            )}

            {/* 下載專屬分享圖 (PNG) 主按鈕 */}
            <button
              onClick={handleDownloadPNG}
              className="w-full py-3.5 px-5 rounded-2xl bg-teal-400 hover:bg-teal-300 text-stone-900 font-black text-base border-2 border-stone-900 shadow-[4px_4px_0px_#292524] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#292524] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-5 h-5" />
              <span>一鍵下載專屬分享圖（PNG）</span>
            </button>

            {/* 結果深度文字摘要卡片 */}
            <div className="bg-white rounded-3xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-16 h-16 rounded-2xl border-2 border-stone-900 flex items-center justify-center shrink-0"
                  style={{ backgroundColor: quizResult.winner.bg }}
                >
                  <PersonaSVG
                    type={quizResult.winner.id}
                    className="w-14 h-14"
                  />
                </div>
                <div>
                  <div className="text-[11px] font-black text-stone-500">
                    {quizResult.winner.enSubtitle}
                  </div>
                  <h3 className="text-xl font-black text-stone-900">
                    {quizResult.winner.emoji} {quizResult.winner.name}
                  </h3>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-stone-900 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-black text-rose-900">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>核心理財卡關點（依你的作答情境診斷）</span>
                </div>
                <ul className="space-y-1 text-xs sm:text-sm font-bold text-stone-800 pl-1">
                  {quizResult.topPainPoints.map((pt, idx) => (
                    <li key={idx}>
                      {idx + 1}. {pt}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50 border-2 border-stone-900 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-black text-teal-900">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>專屬學習處方｜{quizResult.winner.prescription}</span>
                </div>
                <p className="text-xs sm:text-sm font-medium leading-relaxed text-stone-700">
                  {quizResult.winner.prescriptionDetail}
                </p>
              </div>
            </div>

            {/* 圖片下方操作列：「重新測驗」&「查看全部 4 種人格圖鑑」 */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setStep('INTRO')}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-stone-100 text-stone-900 font-black text-sm border-2 border-stone-900 shadow-[4px_4px_0px_#292524] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#292524] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重新測驗</span>
              </button>

              <button
                onClick={() => setIsPersonasModalOpen(true)}
                className="py-3 px-4 rounded-2xl bg-amber-300 hover:bg-amber-200 text-stone-900 font-black text-sm border-2 border-stone-900 shadow-[4px_4px_0px_#292524] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#292524] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>查看全部 4 種人格圖鑑</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================================
          全部 4 種人格圖鑑 Modal
         ====================================================================== */}
      {isPersonasModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] w-full max-w-lg max-h-[88vh] rounded-3xl border-2 border-stone-900 shadow-[6px_6px_0px_#292524] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-white border-b-2 border-stone-900 flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-black text-stone-900">
                  📚 大學生理財覺醒圖鑑・全 4 種人格
                </h2>
                <p className="text-xs font-bold text-stone-500">
                  點擊「預覽圖鑑卡」可立即切換並生成該角色的專屬分享圖
                </p>
              </div>
              <button
                onClick={() => setIsPersonasModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-[#FFFDF9] hover:bg-rose-200 border-2 border-stone-900 flex items-center justify-center cursor-pointer"
                aria-label="關閉圖鑑"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {Object.values(PERSONAS).map((item) => (
                <div
                  key={item.id}
                  style={{ backgroundColor: item.cardBg }}
                  className="rounded-2xl border-2 border-stone-900 shadow-[3px_3px_0px_#292524] p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-14 h-14 rounded-2xl border-2 border-stone-900 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: item.bg }}
                    >
                      <PersonaSVG type={item.id} className="w-12 h-12" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-black text-stone-500">
                        {item.enSubtitle}
                      </div>
                      <h3 className="text-lg font-black text-stone-900">
                        {item.emoji} {item.name}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm font-medium leading-relaxed text-stone-700">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-900/15 text-xs font-bold">
                    <div className="space-x-2">
                      <span className="text-teal-800">
                        🤝 神隊友：{PERSONAS[item.bestMatch].shortName}
                      </span>
                      <span className="text-rose-800">
                        ⚡ 雷隊友：{PERSONAS[item.nemesis].shortName}
                      </span>
                    </div>

                    <button
                      onClick={() => handlePreviewPersonaCard(item.id)}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-200 border-2 border-stone-900 text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>預覽圖鑑卡</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          研究員洞察 Slide-over Drawer (`🔍 研究員洞察`)
         ====================================================================== */}
      {isResearchDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-[#FFFDF9] w-full max-w-lg h-full border-l-2 border-stone-900 shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer 頂部標題列 */}
            <div className="px-5 py-4 bg-white border-b-2 border-stone-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-amber-300 border-2 border-stone-900 flex items-center justify-center">
                  <Search className="w-4 h-4 text-stone-900" />
                </span>
                <div>
                  <h2 className="text-base font-black text-stone-900">
                    🔍 研究員洞察（UX 前測數據後台）
                  </h2>
                  <p className="text-xs font-bold text-stone-500">
                    累積樣本數：{researchStats.total} 筆（儲存於 localStorage）
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsResearchDrawerOpen(false);
                  setConfirmReset(false);
                }}
                className="w-9 h-9 rounded-xl bg-[#FFFDF9] hover:bg-rose-200 border-2 border-stone-900 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="關閉研究員洞察"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer 內容捲動區 */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {/* 1. Google 試算表雲端串接設定卡片 */}
              <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-black text-stone-900">
                    <Cloud className="w-4 h-4 text-emerald-600" />
                    <span>☁️ Google 試算表雲端串接</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border border-stone-900 ${
                      activeWebhookUrl
                        ? 'bg-emerald-200 text-emerald-950'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {activeWebhookUrl ? '● 雲端同步已啟用' : '○ 尚未設定網址'}
                  </span>
                </div>

                <p className="text-xs font-medium text-stone-600 leading-relaxed">
                  貼上 Google Apps Script 部署後的網路應用程式網址（
                  <code className="bg-stone-100 px-1 rounded">.../exec</code>
                  ），受測者答完 Q9 將自動把完整作答寫入你的 Google Sheet。
                </p>

                <input
                  type="url"
                  value={webhookUrlInput}
                  onChange={(e) => setWebhookUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FFFDF9] border-2 border-stone-900 text-xs font-bold placeholder:text-stone-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-400"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSaveWebhookUrl}
                    className="py-2 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white border-2 border-stone-900 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>儲存網址</span>
                  </button>

                  <button
                    onClick={handleTestWebhookSend}
                    disabled={isTestingWebhook}
                    className="py-2 px-3 rounded-xl bg-emerald-300 hover:bg-emerald-200 disabled:opacity-50 text-stone-900 border-2 border-stone-900 shadow-[2px_2px_0px_#292524] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {isTestingWebhook ? '傳送中⋯' : '🚀 測試傳送一筆資料'}
                    </span>
                  </button>
                </div>

                {webhookFeedback && (
                  <div
                    className={`p-2.5 rounded-xl border border-stone-900 text-xs font-bold leading-relaxed ${
                      webhookFeedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-950'
                        : 'bg-rose-50 text-rose-950'
                    }`}
                  >
                    {webhookFeedback.text}
                  </div>
                )}

                {/* 可展開檢視 Google Apps Script 接收腳本 */}
                <div className="pt-1 border-t border-stone-200">
                  <button
                    onClick={() => setShowScriptCode((prev) => !prev)}
                    className="text-xs font-extrabold text-indigo-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>
                      {showScriptCode
                        ? '收合 Google Apps Script 接收程式碼'
                        : '需要接收腳本？點此查看 Apps Script 範例程式碼'}
                    </span>
                  </button>

                  {showScriptCode && (
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-stone-600">
                        <span>
                          在試算表「擴充功能 → Apps
                          Script」貼上並部署為任何人可存取：
                        </span>
                        <button
                          onClick={handleCopyAppsScript}
                          className="px-2 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 border border-stone-900 text-stone-900 font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>複製程式碼</span>
                        </button>
                      </div>
                      <pre className="p-2.5 rounded-xl bg-stone-900 text-emerald-300 text-[10.5px] overflow-x-auto max-h-40 leading-relaxed">
                        {GOOGLE_APPS_SCRIPT_TEMPLATE}
                      </pre>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. 總樣本數 & 匯出 CSV / JSON */}
              <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-stone-500 block">
                      總受測樣本數
                    </span>
                    <span className="text-2xl font-black text-stone-900">
                      N = {researchStats.total} 筆
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleLoadPilotSamples}
                      className="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 border-2 border-stone-900 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>載入 8 筆模擬樣本</span>
                    </button>

                    {!confirmReset ? (
                      <button
                        onClick={() => setConfirmReset(true)}
                        disabled={researchStats.total === 0}
                        className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-rose-200 disabled:opacity-40 border-2 border-stone-900 text-xs font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>清空紀錄</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={handleClearRecords}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white border-2 border-stone-900 text-xs font-black cursor-pointer"
                        >
                          確認清空
                        </button>
                        <button
                          onClick={() => setConfirmReset(false)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border-2 border-stone-900 text-xs font-black cursor-pointer"
                        >
                          取消
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200">
                  <button
                    onClick={handleExportCSV}
                    disabled={researchStats.total === 0}
                    className="py-2.5 px-3 rounded-xl bg-teal-400 hover:bg-teal-300 disabled:opacity-40 border-2 border-stone-900 shadow-[2px_2px_0px_#292524] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>匯出 CSV (UTF-8 BOM)</span>
                  </button>

                  <button
                    onClick={handleExportJSON}
                    disabled={researchStats.total === 0}
                    className="py-2.5 px-3 rounded-xl bg-amber-300 hover:bg-amber-200 disabled:opacity-40 border-2 border-stone-900 shadow-[2px_2px_0px_#292524] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>匯出 JSON</span>
                  </button>
                </div>
              </div>

              {/* 3. 四大人格分布比例條 */}
              <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-sm font-black">
                  <Users className="w-4 h-4" />
                  <span>四大人格分布比例</span>
                </div>

                <div className="space-y-2.5">
                  {Object.values(PERSONAS).map((item) => {
                    const count = researchStats.personaCounts[item.id] || 0;
                    const pct =
                      researchStats.total > 0
                        ? Math.round((count / researchStats.total) * 100)
                        : 0;
                    return (
                      <div key={item.id} className="text-xs">
                        <div className="flex justify-between font-bold mb-1">
                          <span>
                            {item.emoji} {item.name}
                          </span>
                          <span>
                            {count} 人 ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-stone-100 border border-stone-900 overflow-hidden">
                          <div
                            className="h-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. 高頻理財卡關痛點排行 Top 5 */}
              <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-sm font-black">
                  <BarChart3 className="w-4 h-4 text-rose-600" />
                  <span>高頻理財與學習痛點排行（Top 5）</span>
                </div>

                {researchStats.topPainRanking.length === 0 ? (
                  <p className="text-xs text-stone-500 font-medium py-3 text-center">
                    尚無作答紀錄，完成測驗或點擊上方「載入 8
                    筆模擬樣本」即可檢視痛點排行！
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {researchStats.topPainRanking.map((row, idx) => (
                      <div
                        key={row.painPoint}
                        className="p-2.5 rounded-xl bg-[#FFFDF9] border border-stone-900 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2 font-bold mb-1.5">
                          <span className="flex items-start gap-1.5">
                            <span className="px-1.5 py-0.2 rounded bg-stone-900 text-white text-[10px] font-black shrink-0 mt-0.5">
                              #{idx + 1}
                            </span>
                            <span>{row.painPoint}</span>
                          </span>
                          <span className="shrink-0 font-black text-rose-600">
                            {row.count} 次 ({row.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white border border-stone-900 overflow-hidden">
                          <div
                            className="h-full bg-rose-500"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. 最近作答紀錄與同步狀態列表 */}
              <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-sm font-black">
                  <Clock className="w-4 h-4 text-stone-700" />
                  <span>最近受測紀錄明細（含雲端同步狀態）</span>
                </div>

                {records.length === 0 ? (
                  <p className="text-xs text-stone-500 font-medium py-2 text-center">
                    目前尚無作答紀錄
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {records.map((rec) => {
                      const persona = PERSONAS[rec.winnerId];
                      return (
                        <div
                          key={rec.id}
                          className="p-2.5 rounded-xl bg-[#FFFDF9] border border-stone-900 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-black text-stone-900 truncate">
                              {rec.nickname}{' '}
                              <span className="font-bold text-stone-500">
                                · {persona ? persona.name : rec.winnerTitle}
                              </span>
                            </div>
                            <div className="text-[11px] font-medium text-stone-500">
                              {rec.timestamp}
                            </div>
                          </div>

                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10.5px] font-black border border-stone-900 ${
                              rec.syncStatus === 'synced'
                                ? 'bg-emerald-200 text-emerald-950'
                                : rec.syncStatus === 'error'
                                ? 'bg-rose-200 text-rose-950'
                                : 'bg-amber-100 text-stone-800'
                            }`}
                          >
                            {rec.syncStatus === 'synced'
                              ? '✅ 已同步'
                              : rec.syncStatus === 'error'
                              ? '⚠️ 同步異常'
                              : '💾 僅本機'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 6. 快速生成 4 種人格 Canvas 分享卡 */}
              <div className="bg-white rounded-2xl border-2 border-stone-900 shadow-[4px_4px_0px_#292524] p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-sm font-black">
                  <Eye className="w-4 h-4 text-teal-600" />
                  <span>快速生成 4 種人格結果分享卡</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {Object.values(PERSONAS).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handlePreviewPersonaCard(item.id)}
                      style={{ backgroundColor: item.bg }}
                      className="p-3 rounded-xl border-2 border-stone-900 shadow-[2px_2px_0px_#292524] hover:opacity-90 active:translate-x-[1px] active:translate-y-[1px] text-left transition-all cursor-pointer"
                    >
                      <div className="text-xs font-black text-stone-900 mb-1">
                        {item.emoji} {item.name}
                      </div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-stone-700">
                        <Eye className="w-3 h-3" />
                        <span>渲染 Canvas 卡片</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
