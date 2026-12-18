const XLSX_LOCAL_SRC = "assets/xlsx.full.min.js";
const XLSX_CDN_SRC = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
let xlsxLoadPromise = null;

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-lazy-src="${src}"], script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.dataset.lazySrc = src;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Script load failed: ${src}`));
    document.head.appendChild(script);
  });
}

async function ensureXlsxLib() {
  const ready = getXlsxLib();
  if (ready) return ready;

  if (!xlsxLoadPromise) {
    xlsxLoadPromise = loadScriptOnce(XLSX_LOCAL_SRC)
      .catch(() => loadScriptOnce(XLSX_CDN_SRC))
      .then(() => {
        const loaded = getXlsxLib();
        if (!loaded) throw new Error("엑셀 읽기 기능을 불러오지 못했습니다. 인터넷 연결 후 다시 열어 주세요.");
        return loaded;
      })
      .catch(error => {
        xlsxLoadPromise = null;
        throw error;
      });
  }

  return xlsxLoadPromise;
}

const DEFAULT_SHEET_LINK = "https://docs.google.com/spreadsheets/d/1qlBNjqRtXsD-R8zTbEGudD4LLcNjL1VmM_J0MIOVVEE/edit?usp=sharing";
const SHEET_LINK_KEY = "kkulkkoori_service_sheet_link";
const DAILY_KKUL_KEY = "kkulkkoori_daily_character";
const DAILY_KKUL_IMAGES = Array.from(
  { length: 69 },
  (_, index) => `assets/images/kkul-display/kkul_${index + 1}.webp`
);
const DAILY_KKUL_MESSAGES = [
  { type: "quote", text: "“사랑은 서로 마주 보는 것이 아니라 함께 같은 방향을 바라보는 것이다.” — 앙투안 드 생텍쥐페리" },
  { type: "encouragement", text: "가볍게 건넨 인사 하나가 오늘의 좋은 흐름을 열어줄 거예요." },
  { type: "quote", text: "“낙관은 성취로 이끄는 믿음이다.” — 헬렌 켈러" },
  { type: "encouragement", text: "두 손 모아 고른 마음만으로도 오늘은 충분히 잘 시작했어요." },
  { type: "encouragement", text: "당신이 건넨 다정함은 생각보다 오래 누군가의 마음에 남아요." },
  { type: "quote", text: "“잃어버린 시간은 다시 찾을 수 없다.” — 벤저민 프랭클린" },
  { type: "quote", text: "“위대한 일은 작은 일들이 모여 이루어진다.” — 빈센트 반 고흐" },
  { type: "quote", text: "“성찰하지 않는 삶은 살 가치가 없다.” — 소크라테스" },
  { type: "quote", text: "“잘 시작한 일은 반쯤 이룬 것이다.” — 아리스토텔레스" },
  { type: "quote", text: "“오늘 할 수 있는 일을 내일로 미루지 마라.” — 벤저민 프랭클린" },
  { type: "quote", text: "“목적지를 모르는 사람에게는 어떤 바람도 순풍이 아니다.” — 세네카" },
  { type: "quote", text: "“교육은 세상을 바꿀 수 있는 가장 강력한 무기다.” — 넬슨 만델라" },
  { type: "quote", text: "“아는 것만으로는 충분하지 않다. 적용해야 한다.” — 요한 볼프강 폰 괴테" },
  { type: "quote", text: "“잘 먹지 않고서는 잘 생각하고 사랑하고 잠들 수 없다.” — 버지니아 울프" },
  { type: "encouragement", text: "정성을 담아 건넨 한 끼는 오늘도 누군가에게 든든한 힘이 돼요." },
  { type: "quote", text: "“우리는 위대한 일을 할 수 없다. 다만 위대한 사랑으로 작은 일을 할 수 있을 뿐이다.” — 마더 테레사" },
  { type: "quote", text: "“한 번도 실수한 적 없는 사람은 새로운 일을 시도한 적 없는 사람이다.” — 알베르트 아인슈타인" },
  { type: "encouragement", text: "익숙한 손길과 꾸준한 마음이 오늘의 든든한 실력이에요." },
  { type: "quote", text: "“탁월함은 한 번의 행동이 아니라 습관이다.” — 윌 듀런트" },
  { type: "quote", text: "“진정한 발견은 새로운 풍경이 아니라 새로운 눈을 갖는 데 있다.” — 마르셀 프루스트" },
  { type: "quote", text: "“가장 중요한 것은 눈에 보이지 않는다.” — 앙투안 드 생텍쥐페리" },
  { type: "quote", text: "“질서는 하늘의 첫 번째 법칙이다.” — 알렉산더 포프" },
  { type: "quote", text: "“미래는 오늘 무엇을 하느냐에 달려 있다.” — 마하트마 간디" },
  { type: "quote", text: "“미래를 예측하는 가장 좋은 방법은 미래를 만드는 것이다.” — 앨런 케이" },
  { type: "quote", text: "“측정할 수 없는 것은 개선할 수 없다.” — 윌리엄 톰슨" },
  { type: "quote", text: "“데이터가 없다면 당신은 그저 의견을 가진 한 사람일 뿐이다.” — W. 에드워즈 데밍" },
  { type: "encouragement", text: "오늘의 가능성은 생각보다 가까이 있어요. 두 팔 벌려 맞아봐요." },
  { type: "encouragement", text: "조용한 꾸준함도 분명한 성장입니다. 수줍어도 괜찮아요." },
  { type: "encouragement", text: "작은 한 걸음이면 충분해요. 움직인 마음은 다시 리듬을 찾아요." },
  { type: "encouragement", text: "마음이 무거운 날에도 작은 기대 하나는 높이 띄워봐요." },
  { type: "encouragement", text: "당신만의 리듬으로 가도 괜찮아요. 오늘의 발걸음을 응원할게요." },
  { type: "quote", text: "“휴식은 게으름이 아니다.” — 존 러벅" },
  { type: "quote", text: "“잠은 가장 좋은 명상이다.” — 달라이 라마" },
  { type: "encouragement", text: "마음이 지친 날에는 눈물도 괜찮아요. 오늘은 스스로를 꼭 안아주세요." },
  { type: "encouragement", text: "조금 망설여져도 괜찮아요. 당신의 속도대로 천천히 나아가요." },
  { type: "quote", text: "“무지개를 보려면 비를 견뎌야 한다.” — 돌리 파튼" },
  { type: "encouragement", text: "햇살이 환한 날처럼 오늘의 좋은 점도 곧 선명해질 거예요." },
  { type: "quote", text: "“누군가의 구름 속에 무지개가 되어주세요.” — 마야 안젤루" },
  { type: "quote", text: "“한겨울에도 내 안에는 꺼지지 않는 여름이 있음을 알았다.” — 알베르 카뮈" },
  { type: "quote", text: "“우리는 모두 별의 재료로 만들어졌다.” — 칼 세이건" },
  { type: "encouragement", text: "작은 아이디어 하나도 잘 품으면 별처럼 환하게 빛날 수 있어요." },
  { type: "quote", text: "“우연은 준비된 마음을 돕는다.” — 루이 파스퇴르" },
  { type: "quote", text: "“지식에 대한 투자는 언제나 최고의 이자를 낸다.” — 벤저민 프랭클린" },
  { type: "quote", text: "“희망은 깨어 있는 꿈이다.” — 아리스토텔레스" },
  { type: "encouragement", text: "오늘의 작은 성취도 촛불을 켜듯 기쁘게 축하해 주세요." },
  { type: "quote", text: "“세상에서 웃음과 좋은 기분만큼 전염성이 강한 것은 없다.” — 찰스 디킨스" },
  { type: "quote", text: "“천 리 길도 한 걸음부터 시작된다.” — 노자" },
  { type: "quote", text: "“정원을 가꾸는 것은 내일을 믿는 것이다.” — 오드리 헵번" },
  { type: "quote", text: "“세계는 한 권의 책이며, 여행하지 않는 사람은 한 페이지만 읽는다.” — 아우구스티누스" },
  { type: "quote", text: "“음악이 없는 삶은 하나의 오류다.” — 프리드리히 니체" },
  { type: "quote", text: "“모든 것은 우리가 그것을 어떻게 바라보느냐에 달려 있다.” — 칼 융" },
  { type: "quote", text: "“휴식은 노동의 달콤한 양념이다.” — 플루타르코스" },
  { type: "quote", text: "“단순함은 궁극의 정교함이다.” — 레오나르도 다 빈치" },
  { type: "quote", text: "“건강은 가장 큰 재산이다.” — 베르길리우스" },
  { type: "quote", text: "“인내는 쓰지만 그 열매는 달다.” — 아리스토텔레스" },
  { type: "quote", text: "“가장 좋은 복수는 그와 같은 사람이 되지 않는 것이다.” — 마르쿠스 아우렐리우스" },
  { type: "quote", text: "“책은 우리 안의 얼어붙은 바다를 깨는 도끼여야 한다.” — 프란츠 카프카" },
  { type: "quote", text: "“상상력은 지식보다 중요하다.” — 알베르트 아인슈타인" },
  { type: "quote", text: "“바깥을 정리하면 마음도 한결 가벼워진다.” — 마리 콘도" },
  { type: "encouragement", text: "따뜻한 한 잔처럼 오늘의 마음도 천천히, 부드럽게 채워가요." },
  { type: "quote", text: "“태양은 날마다 새롭다.” — 헤라클레이토스" },
  { type: "quote", text: "“중요한 것은 질문을 멈추지 않는 것이다.” — 알베르트 아인슈타인" },
  { type: "quote", text: "“신뢰하되 검증하라.” — 러시아 속담" },
  { type: "encouragement", text: "당신이 건넨 따뜻한 마음은 꽃처럼 오래 향기를 남길 거예요." },
  { type: "quote", text: "“하루 한 알의 사과는 의사를 멀리한다.” — 영국 속담" },
  { type: "quote", text: "“모든 물건에는 자리가 있고, 모든 물건은 제자리에 있어야 한다.” — 벤저민 프랭클린" },
  { type: "quote", text: "“아무것도 하지 않는 시간의 가치를 과소평가하지 마라.” — A. A. 밀른" },
  { type: "quote", text: "“인간은 그가 먹는 것이다.” — 루트비히 포이어바흐" },
  { type: "quote", text: "“겨울이 오면 봄이 멀지 않으리.” — 퍼시 비시 셸리" }
];
let uploadedMenuItems = [];
let uploadedMenuFileName = "";

function readDailyKkul() {
  const today = getKoreanTodayKey();
  try {
    const saved = JSON.parse(localStorage.getItem(DAILY_KKUL_KEY) || "null");
    if (saved && saved.date === today && Number.isInteger(saved.imageIndex)) {
      return saved;
    }
  } catch(e) {}
  const picked = {
    date: today,
    imageIndex: DAILY_KKUL_IMAGES.length ? Math.floor(Math.random() * DAILY_KKUL_IMAGES.length) : 0
  };
  try {
    localStorage.setItem(DAILY_KKUL_KEY, JSON.stringify(picked));
  } catch(e) {}
  return picked;
}

function setupDailyKkul() {
  const image = document.getElementById("dailyKkulImage");
  const message = document.getElementById("dailyKkulMessage");
  if (!image || !message) return;
  const picked = readDailyKkul();
  image.classList.remove("is-ready");
  if (DAILY_KKUL_IMAGES.length) {
    image.hidden = false;
    image.addEventListener("load", () => image.classList.add("is-ready"), { once: true });
    const optimizedSrc = DAILY_KKUL_IMAGES[picked.imageIndex % DAILY_KKUL_IMAGES.length];
    image.addEventListener("error", () => {
      if (image.src.endsWith(".webp")) image.src = optimizedSrc.replace(/\.webp$/, ".png");
    }, { once: true });
    image.src = optimizedSrc;
  } else {
    image.hidden = true;
    image.removeAttribute("src");
  }
  const dailyMessage = DAILY_KKUL_MESSAGES[picked.imageIndex % DAILY_KKUL_MESSAGES.length];
  message.textContent = dailyMessage ? dailyMessage.text : "";
}

async function copySubstituteMessage() {
  const textBox = document.getElementById("substituteCopyText");
  const status = document.getElementById("substituteCopyStatus");
  if (!textBox) return;
  let text = textBox.innerHTML;
  text = text.replace(/<br\s*[\/]?>/gi, '\r\n');
  text = text.replace(/<[^>]+>/g, '');
  const tempArea = document.createElement("textarea");
  tempArea.innerHTML = text;
  text = tempArea.value.trim().replace(/\r?\n/g, '\r\n');
  try {
    await navigator.clipboard.writeText(text);
    if (status) status.textContent = "문구를 복사했습니다.";
  } catch(e) {
    if (status) status.textContent = "복사할 문구를 선택해서 직접 복사해 주세요.";
  }
}

const SUBSTITUTE_QR_IMAGE_URL = "assets/new-substitute-cook-guide-qr.png?v=20260724_001";

function setSubstituteQrStatus(message) {
  const status = document.getElementById("substituteQrStatus");
  if (!status) return;
  status.textContent = message;
  window.clearTimeout(status._clearTimer);
  status._clearTimer = window.setTimeout(() => {
    status.textContent = "";
  }, 3200);
}

function downloadSubstituteQrImage() {
  const link = document.createElement("a");
  link.href = SUBSTITUTE_QR_IMAGE_URL;
  link.download = "신규대체조리종사원_안내_QR.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function copySubstituteQrImage() {
  const button = document.getElementById("substituteQrCopyBtn");
  const label = button ? button.querySelector("span") : null;
  const canCopyPng = navigator.clipboard
    && typeof navigator.clipboard.write === "function"
    && typeof window.ClipboardItem === "function"
    && (!window.ClipboardItem.supports || window.ClipboardItem.supports("image/png"));

  if (!canCopyPng) {
    downloadSubstituteQrImage();
    setSubstituteQrStatus("이 브라우저에서는 이미지 복사를 지원하지 않아 QR을 다운로드했습니다.");
    return;
  }

  try {
    const pngBlob = fetch(SUBSTITUTE_QR_IMAGE_URL, { cache: "force-cache" }).then(response => {
      if (!response.ok) throw new Error("QR image request failed");
      return response.blob();
    }).then(blob => {
      if (blob.type === "image/png") return blob;
      return blob.arrayBuffer().then(buffer => new Blob([buffer], { type: "image/png" }));
    });

    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": pngBlob })
    ]);

    if (button) button.classList.add("is-copied");
    if (label) label.textContent = "복사됨";
    setSubstituteQrStatus("QR 이미지를 복사했습니다. 원하는 곳에 붙여넣어 보세요.");
    window.setTimeout(() => {
      if (button) button.classList.remove("is-copied");
      if (label) label.textContent = "QR 이미지 복사";
    }, 1800);
  } catch(e) {
    downloadSubstituteQrImage();
    setSubstituteQrStatus("이미지 복사가 제한되어 QR을 대신 다운로드했습니다.");
  }
}

function setupStaffAccordion() {
  const copyBtn = document.getElementById("substituteCopyBtn");
  if (copyBtn) copyBtn.addEventListener("click", copySubstituteMessage);
  const qrCopyBtn = document.getElementById("substituteQrCopyBtn");
  if (qrCopyBtn) qrCopyBtn.addEventListener("click", copySubstituteQrImage);
}

const MESSAGE_TEMPLATES_KEY = "kkulkkoori_message_templates_v1";
const WORK_NOTES_KEY = "kkulkkoori_work_notes_v1";
const STAFF_NOTICES_KEY = "kkulkkoori_staff_notices_v1";
const NOTE_DATA_VERSION = 2;

function notifyNoteDataChanged(key, value, updatedAt = Date.now()) {
  try {
    window.dispatchEvent(new CustomEvent("kknutrition:local-data-changed", {
      detail: {
        key,
        value: String(value || ""),
        deleted: false,
        updatedAt: Number(updatedAt) || Date.now()
      }
    }));
  } catch(e) {}
}
const DEFAULT_WORK_NOTE_TITLE = "생각서랍";
const DEFAULT_MESSAGE_TEMPLATE_TITLE = "새 문자";
const DEFAULT_WORK_NOTES = [
  {
    title: "꿀꿀이 색감 기준",
    body: `핑크색 부분은 기존 기준처럼 맑은 핑크 계열로 유지하고,
핑크 외 꿀꿀이 털 부분은 노란기·베이지기·살구기를 줄여
깨끗한 아주 연한 핑크 아이보리/화이트 크림톤으로 표현해주세요.
전체 털이 누렇게 보이지 않도록 밝고 깨끗한 크림색으로 맞춰주세요.

귀: 코랄빛 말고 맑은 핑크 계열

코: 진한 코랄보다는 쨍하지 않은 딸기우유 핑크

볼터치: 연한 복숭아핑크 느낌

소품은 꿀꿀이와 구분되게 감각적으로 색상을 표현해주세요.
소품 색상은 코랄·주황기를 제거할 필요 없으며, 소품 특성에 맞게 자연스럽고 예쁘게 표현해주세요.

전체 분위기는 꿀꿀이 기준으로 코랄·주황기를 줄이고,
핑크 + 크림톤 중심으로 통일해주세요.

꿀꿀이 디자인, 형태, 표정, 소품, 털 질감은 바꾸지 말고 그대로 유지해주세요.

색감만 첨부한 기준 이미지처럼 수정하고,
전체적으로는 밝은 밀크 아이보리/화이트 크림 털 + 맑은 핑크 귀/코 색감으로 맞춰주세요.

배경은 누끼를 따기 쉽도록 초록·파랑 계열의 단색 배경으로 넣어주세요.
누끼를 땄을 때 테두리가 생기지 않도록 가장자리 색 번짐 없이 깔끔하게 표현해주세요.`
  }
];
const DEFAULT_MESSAGE_TEMPLATES = [
  {
    title: "영양 상담 문자",
    body: "안녕하세요, 청수초 급식실입니다.\n\n0-0 000 학생 식품알레르기(0000 관련) 확인드릴 사항이 있어 연락드립니다.\n번거로우시겠지만 잠시 통화 가능하실 때 급식실로 전화 주시면 감사하겠습니다.\n\n급식실 직통번호(031-997-2567)입니다.\n\n감사합니다."
  },
  {
    title: "무상 우유 조사 문자",
    body: "안녕하세요. 청수초 급식실입니다.\n\n2026학년도 무상우유 급식 신청 가능 대상자이십니다. 안내문을 확인하신 후 아래 신청서 링크를 통해 2026. 5. 26.(화)까지 신청해 주시기 바랍니다.\n\n안내문 링크:\nhttps://drive.google.com/file/d/1FCDcdH8AtCyBQAgkITNMoWVmOtEAXKeo/view?usp=drive_link\n\n신청서 링크:\nhttps://moaform.com/q/E8mukb"
  },
  {
    title: "급식공개의 날 문자",
    body: "안녕하세요. 청수초 급식실입니다.\n학부모 급식 공개의 날은 학부모님께서 학교급식을 직접 드셔보시고, 급식 운영에 대한 의견을 나누기 위해 마련한 자리입니다.\n아래와 같이 운영하오니 참석을 원하시는 학부모님께서는 구글 스프레드시트에 신청해 주시기 바랍니다.\n\n■ 일시: 7월 8일 수요일 11시 20분\n■ 장소: 2층 학생식당\n■ 신청 인원: 선착순 15명\n\n신청 링크\nhttps://docs.google.com/spreadsheets/d/1s-lyMuH3Bm5DcmwqXnm0EiYZiALjxTQXz_yJRd1OTzs/edit?usp=sharing\n\n※ 작성해 주신 정보는 참석 확인 목적으로만 사용되며, 급식 공개의 날 종료 후 삭제 예정입니다.\n감사합니다."
  },
  {
    title: "학부모 모니터링 공지 문자",
    body: "안녕하세요. 청수초 급식실입니다.\n급식 모니터링 일정, 운영 계획 및 연수자료를 안내드립니다.\n아래 링크를 통해 내용을 확인해 주시기 바랍니다.\n\n■ 모니터링 시작: 4월부터\n■ 모니터링 시간: 오전 7시 30분 ~ 8시 사이\n\nhttps://docs.google.com/spreadsheets/d/133u4ROvJqZ3zQ8eu7rUnmVEzNVlnJirUisCq4yzBylw/edit?usp=sharing\n\n감사합니다. 좋은 하루 보내세요."
  }
];

function makeNoteItemId(prefix = "item") {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return `${prefix}-${window.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function makeVersionedList(items, options = {}) {
  const payload = {
    version: NOTE_DATA_VERSION,
    updatedAt: Date.now(),
    items
  };
  if (Array.isArray(options.deletedIds) && options.deletedIds.length) {
    payload.deletedIds = Array.from(new Set(options.deletedIds.map(String).filter(Boolean)));
  }
  if (Array.isArray(options.deletedKeys) && options.deletedKeys.length) {
    payload.deletedKeys = Array.from(new Set(options.deletedKeys.map(String).filter(Boolean)));
  }
  return payload;
}

function extractVersionedItems(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object" && Array.isArray(parsed.items)) return parsed.items;
  return null;
}

function extractVersionedDeletedState(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ids: [], keys: [] };
  }
  return {
    ids: Array.isArray(parsed.deletedIds) ? parsed.deletedIds.map(String).filter(Boolean) : [],
    keys: Array.isArray(parsed.deletedKeys) ? parsed.deletedKeys.map(String).filter(Boolean) : []
  };
}

function makeLocalListItemKey(item) {
  if (!item || typeof item !== "object") return "";
  if (item.id) return `id:${String(item.id)}`;
  return makeLocalListBodyKey(item);
}

function makeLocalListBodyKey(item) {
  if (!item || typeof item !== "object") return "";
  return `body:${String(item.title || "").trim()}\n${String(item.body || "").trim()}`;
}

function makeAutoTitle(body, fallback = DEFAULT_WORK_NOTE_TITLE) {
  const firstLine = String(body || "").split(/\r?\n/).map(line => line.trim()).find(Boolean) || "";
  if (!firstLine) return fallback;
  return firstLine.length > 28 ? `${firstLine.slice(0, 28)}...` : firstLine;
}

function normalizeTemplateItem(item) {
  const now = Date.now();
  return {
    id: String(item && item.id || makeNoteItemId("message")),
    title: String(item && item.title || "").trim() || DEFAULT_MESSAGE_TEMPLATE_TITLE,
    body: String(item && item.body || ""),
    updatedAt: Number(item && item.updatedAt) || now
  };
}

function normalizeStaffNoticeItem(item) {
  const now = Date.now();
  return {
    id: String(item && item.id || makeNoteItemId("staff-notice")),
    title: String(item && item.title || "").trim() || "새 전달사항",
    body: String(item && item.body || ""),
    updatedAt: Number(item && item.updatedAt) || now
  };
}

function makeTemplateUniqueKey(item) {
  if (!item || typeof item !== "object") return "";
  const title = String(item.title || "").trim();
  const body = String(item.body || "").trim();
  if (title && title !== DEFAULT_MESSAGE_TEMPLATE_TITLE) return `title:${title}`;
  return `${title}\n${body}`;
}

function dedupeTemplateItems(items) {
  const map = new Map();
  (Array.isArray(items) ? items : []).forEach(rawItem => {
    const item = normalizeTemplateItem(rawItem);
    const key = makeTemplateUniqueKey(item) || `id:${item.id}`;
    const current = map.get(key);
    if (!current || Number(item.updatedAt) >= Number(current.updatedAt)) {
      map.set(key, item);
    }
  });
  return Array.from(map.values());
}

function dedupeStaffNoticeItems(items) {
  const map = new Map();
  (Array.isArray(items) ? items : []).forEach(rawItem => {
    const item = normalizeStaffNoticeItem(rawItem);
    const key = makeLocalListItemKey(item) || makeLocalListBodyKey(item) || `id:${item.id}`;
    const current = map.get(key);
    if (!current || Number(item.updatedAt) >= Number(current.updatedAt)) {
      map.set(key, item);
    }
  });
  return Array.from(map.values());
}

function normalizeWorkNoteItem(item) {
  const body = String(item && item.body || "");
  const title = makeAutoTitle(body);
  const now = Date.now();
  return {
    id: String(item && item.id || makeNoteItemId("work")),
    title,
    titleManual: false,
    body,
    updatedAt: Number(item && item.updatedAt) || now
  };
}

function readMessageTemplates() {
  try {
    const parsed = JSON.parse(localStorage.getItem(MESSAGE_TEMPLATES_KEY) || "null");
    const rawItems = extractVersionedItems(parsed);
    if (rawItems) {
      return dedupeTemplateItems(rawItems.filter(item => item && typeof item === "object"));
    }
  } catch(e) {}
  return dedupeTemplateItems(DEFAULT_MESSAGE_TEMPLATES);
}

function saveMessageTemplates(items, options = {}) {
  try {
    const payload = makeVersionedList(dedupeTemplateItems(items));
    const value = JSON.stringify(payload);
    localStorage.setItem(MESSAGE_TEMPLATES_KEY, value);
    if (options.sync !== false) {
      notifyNoteDataChanged(MESSAGE_TEMPLATES_KEY, value, payload.updatedAt);
    }
    return payload.updatedAt;
  } catch(e) {}
  return Date.now();
}

function extractDefaultStaffNotices() {
  const list = document.getElementById("staffNoticeList");
  if (!list) return [];
  return [...list.querySelectorAll(":scope > .staff-block")].map((block, index) => {
    const title = block.querySelector(".staff-block-head strong")?.textContent.trim() || `전달사항 ${index + 1}`;
    const bodyNode = block.querySelector(".staff-text, .print-doc, .editable-content");
    const body = bodyNode ? bodyNode.innerText.trim() : "";
    return normalizeStaffNoticeItem({ title, body });
  }).filter(item => item.title || item.body);
}

function readStaffNotices(defaultItems = []) {
  try {
    const parsed = JSON.parse(localStorage.getItem(STAFF_NOTICES_KEY) || "null");
    const rawItems = extractVersionedItems(parsed);
    if (rawItems) {
      return dedupeStaffNoticeItems(rawItems.filter(item => item && typeof item === "object"));
    }
  } catch(e) {}
  return dedupeStaffNoticeItems(defaultItems);
}

function saveStaffNotices(items, options = {}) {
  try {
    const payload = makeVersionedList(dedupeStaffNoticeItems(items));
    const value = JSON.stringify(payload);
    localStorage.setItem(STAFF_NOTICES_KEY, value);
    if (options.sync !== false) {
      notifyNoteDataChanged(STAFF_NOTICES_KEY, value, payload.updatedAt);
    }
    return payload.updatedAt;
  } catch(e) {}
  return Date.now();
}

function readWorkNotes() {
  try {
    const parsed = JSON.parse(localStorage.getItem(WORK_NOTES_KEY) || "null");
    const rawItems = extractVersionedItems(parsed);
    const deleted = extractVersionedDeletedState(parsed);
    const deletedIds = new Set(deleted.ids);
    const deletedKeys = new Set(deleted.keys);
    if (rawItems) {
      return rawItems
        .filter(item => item && typeof item === "object")
        .map(normalizeWorkNoteItem)
        .filter(item => !deletedIds.has(item.id)
          && !deletedKeys.has(makeLocalListItemKey(item))
          && !deletedKeys.has(makeLocalListBodyKey(item)));
    }
  } catch(e) {}
  return DEFAULT_WORK_NOTES.map(item => normalizeWorkNoteItem(item));
}

function readWorkNoteDeletedState() {
  try {
    return extractVersionedDeletedState(JSON.parse(localStorage.getItem(WORK_NOTES_KEY) || "null"));
  } catch(e) {
    return { ids: [], keys: [] };
  }
}

function saveWorkNotes(items, deletedState = readWorkNoteDeletedState()) {
  try {
    const payload = makeVersionedList(
      items.map(normalizeWorkNoteItem),
      {
        deletedIds: deletedState.ids,
        deletedKeys: deletedState.keys
      }
    );
    const value = JSON.stringify(payload);
    localStorage.setItem(WORK_NOTES_KEY, value);
    notifyNoteDataChanged(WORK_NOTES_KEY, value, payload.updatedAt);
    return payload.updatedAt;
  } catch(e) {}
  return Date.now();
}

function escapeTemplateHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

const MEAL_COMMITTEE_KEY = "kkulkkoori_meal_committee_v1";
const DEFAULT_MEAL_COMMITTEE = {
  academicYear: "2026학년도",
  operationNote: "학교운영위원회와 통합 운영",
  members: [
    { role: "학부모위원", name: "김정선", student: "", phone: "010-8735-4872", note: "급식 소위원장" },
    { role: "학부모위원", name: "류승희", student: "", phone: "010-6306-4693", note: "" },
    { role: "학부모위원", name: "민지원", student: "5-11", phone: "010-9340-9592", note: "" },
    { role: "학부모위원", name: "박가영", student: "6-4 이재범", phone: "010-8568-8840", note: "" },
    { role: "학부모위원", name: "송나영", student: "4-11 양승혁", phone: "010-4922-4585", note: "" },
    { role: "학부모위원", name: "이성호", student: "2-8 이해선", phone: "010-2313-8683", note: "" },
    { role: "학부모위원", name: "최연수", student: "유치 손주원", phone: "010-3717-0620", note: "" },
    { role: "교원위원", name: "최현순 교감", student: "", phone: "", note: "" },
    { role: "학생위원", name: "조이준", student: "6-1", phone: "", note: "" },
    { role: "간사", name: "김민정", student: "", phone: "", note: "영양교사" }
  ]
};

function normalizeMealCommitteeMember(member = {}) {
  return {
    role: String(member.role || "").trim(),
    name: String(member.name || "").trim(),
    student: String(member.student || "").trim(),
    phone: String(member.phone || "").trim(),
    note: String(member.note || "").trim()
  };
}

function cloneDefaultMealCommittee() {
  return {
    academicYear: DEFAULT_MEAL_COMMITTEE.academicYear,
    operationNote: DEFAULT_MEAL_COMMITTEE.operationNote,
    members: DEFAULT_MEAL_COMMITTEE.members.map(normalizeMealCommitteeMember)
  };
}

function normalizeMealCommittee(data) {
  if (!data || typeof data !== "object") return cloneDefaultMealCommittee();
  return {
    academicYear: String(data.academicYear || "").trim() || DEFAULT_MEAL_COMMITTEE.academicYear,
    operationNote: String(data.operationNote || "").trim(),
    members: Array.isArray(data.members)
      ? data.members.map(normalizeMealCommitteeMember)
      : cloneDefaultMealCommittee().members
  };
}

function readMealCommittee() {
  try {
    const saved = JSON.parse(localStorage.getItem(MEAL_COMMITTEE_KEY) || "null");
    if (saved) return normalizeMealCommittee(saved);
  } catch(e) {}
  return cloneDefaultMealCommittee();
}

function saveMealCommittee(data) {
  const normalized = normalizeMealCommittee(data);
  const payload = { version: 1, updatedAt: Date.now(), ...normalized };
  const value = JSON.stringify(payload);
  localStorage.setItem(MEAL_COMMITTEE_KEY, value);
  notifyNoteDataChanged(MEAL_COMMITTEE_KEY, value, payload.updatedAt);
  return payload;
}

function setupMealCommittee() {
  const card = document.getElementById("mealCommittee");
  const yearEl = document.getElementById("mealCommitteeYear");
  const operationEl = document.getElementById("mealCommitteeOperation");
  const tableBody = document.getElementById("mealCommitteeTableBody");
  const editBtn = document.getElementById("mealCommitteeEditSaveBtn");
  const addBtn = document.getElementById("mealCommitteeAddBtn");
  const statusEl = document.getElementById("mealCommitteeStatus");
  if (!card || !yearEl || !operationEl || !tableBody || !editBtn || !addBtn) return;

  let isEditing = false;
  let draft = readMealCommittee();
  const mobilePhoneQuery = window.matchMedia("(max-width: 900px)");

  const setStatus = message => {
    if (statusEl) statusEl.textContent = message || "";
  };
  const makeInput = (value, field, label) => {
    const input = document.createElement("input");
    input.type = field === "phone" ? "tel" : "text";
    input.className = "meal-committee-input";
    input.value = value;
    input.dataset.field = field;
    input.setAttribute("aria-label", label);
    return input;
  };

  const collectDraft = () => {
    if (!isEditing) return draft;
    const members = [...tableBody.querySelectorAll("tr")].map(row => {
      const member = {};
      row.querySelectorAll("[data-field]").forEach(input => {
        member[input.dataset.field] = input.value;
      });
      return normalizeMealCommitteeMember(member);
    }).filter(member => Object.values(member).some(Boolean));
    draft = normalizeMealCommittee({
      academicYear: document.getElementById("mealCommitteeYearInput")?.value || "",
      operationNote: document.getElementById("mealCommitteeOperationInput")?.value || "",
      members
    });
    return draft;
  };

  const render = data => {
    draft = normalizeMealCommittee(data);
    card.classList.toggle("is-editing", isEditing);
    editBtn.textContent = isEditing ? "저장" : "수정";
    editBtn.classList.toggle("saving", isEditing);

    yearEl.replaceChildren();
    if (isEditing) {
      const input = makeInput(draft.academicYear, "academicYear", "학년도");
      input.id = "mealCommitteeYearInput";
      yearEl.appendChild(input);
    } else {
      yearEl.textContent = draft.academicYear;
    }

    operationEl.replaceChildren();
    if (isEditing) {
      const input = makeInput(draft.operationNote, "operationNote", "운영 방식");
      input.id = "mealCommitteeOperationInput";
      input.placeholder = "운영 방식을 입력하세요";
      operationEl.appendChild(input);
    } else {
      operationEl.textContent = draft.operationNote;
    }

    tableBody.replaceChildren();
    draft.members.forEach((member, index) => {
      const row = document.createElement("tr");
      row.dataset.index = String(index);
      ["role", "name", "student", "phone", "note"].forEach(field => {
        const labels = { role: "구분", name: "위원", student: "학생 정보", phone: "연락처", note: "비고" };
        const cell = document.createElement("td");
        cell.dataset.label = labels[field];
        if (isEditing) {
          cell.appendChild(makeInput(member[field], field, `${index + 1}번 위원 ${labels[field]}`));
        } else if (field === "phone" && member.phone) {
          const contact = document.createElement("div");
          contact.className = "meal-committee-contact";

          const phoneText = document.createElement("span");
          phoneText.className = "meal-committee-phone-text";
          phoneText.textContent = member.phone;

          const phoneAction = document.createElement("button");
          const isMobilePhone = mobilePhoneQuery.matches;
          phoneAction.type = "button";
          phoneAction.className = `meal-committee-phone-action copy-icon-btn${isMobilePhone ? " phone-action-btn" : ""}`;
          phoneAction.setAttribute("aria-label", `${member.name || "위원"} 연락처 ${isMobilePhone ? "전화 걸기" : "복사"}`);
          phoneAction.title = isMobilePhone ? "전화 걸기" : "복사";
          phoneAction.addEventListener("click", () => {
            if (mobilePhoneQuery.matches) openPhoneDialer(member.phone, statusEl);
            else copyTextValue(member.phone, statusEl);
          });

          contact.append(phoneText, phoneAction);
          cell.appendChild(contact);
        } else {
          cell.textContent = member[field];
        }
        row.appendChild(cell);
      });

      const actionCell = document.createElement("td");
      actionCell.className = "meal-committee-edit-column";
      actionCell.dataset.label = "관리";
      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "icon-only-btn meal-committee-delete-btn";
      deleteBtn.title = "위원 삭제";
      deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';
      deleteBtn.setAttribute("aria-label", `${member.name || index + 1} 위원 삭제`);
      deleteBtn.addEventListener("click", () => {
        collectDraft();
        draft.members.splice(index, 1);
        render(draft);
      });
      actionCell.appendChild(deleteBtn);
      row.appendChild(actionCell);
      tableBody.appendChild(row);
    });
  };

  const enterEditMode = () => {
    if (isEditing) return;
    isEditing = true;
    draft = readMealCommittee();
    render(draft);
    setStatus("");
  };

  const saveEditMode = async () => {
    if (!isEditing) return true;
    try {
      const saved = saveMealCommittee(collectDraft());
      isEditing = false;
      render(saved);
      setStatus("위원 명단을 저장했습니다.");
      return true;
    } catch(e) {
      setStatus("저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.");
      return false;
    }
  };

  editBtn.addEventListener("click", async () => {
    if (typeof window.toggleWritingSectionEditMode === "function") {
      await window.toggleWritingSectionEditMode(() => isEditing, enterEditMode, saveEditMode);
      return;
    }
    if (!isEditing) enterEditMode();
    else await saveEditMode();
  });

  addBtn.addEventListener("click", () => {
    collectDraft();
    draft.members.push(normalizeMealCommitteeMember({ role: "학부모위원" }));
    render(draft);
    tableBody.querySelector("tr:last-child [data-field='name']")?.focus({ preventScroll: true });
  });

  window.isMealCommitteeEditMode = () => isEditing;
  window.enterMealCommitteeEditMode = enterEditMode;
  window.saveMealCommitteeEditMode = saveEditMode;
  window.exitMealCommitteeEditMode = () => {
    isEditing = false;
    render(readMealCommittee());
    setStatus("");
  };
  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (event.detail?.key === MEAL_COMMITTEE_KEY && !isEditing) render(readMealCommittee());
  });
  window.addEventListener("storage", event => {
    if (event.key === MEAL_COMMITTEE_KEY && !isEditing) render(readMealCommittee());
  });
  const handlePhoneModeChange = () => {
    if (!isEditing) render(draft);
  };
  if (typeof mobilePhoneQuery.addEventListener === "function") {
    mobilePhoneQuery.addEventListener("change", handlePhoneModeChange);
  } else if (typeof mobilePhoneQuery.addListener === "function") {
    mobilePhoneQuery.addListener(handlePhoneModeChange);
  }

  render(draft);
}

document.addEventListener("DOMContentLoaded", setupMealCommittee);

const COMPLAINT_RECORDS_KEY = "kkulkkoori_complaint_records_v1";
const COMPLAINT_LAST_SCHOOL_KEY = "kkulkkoori_complaint_last_school_v1";
const COMPLAINT_AUDIENCES = ["전체", "관리자", "행정실", "교직원", "학생", "학부모", "기타"];
const COMPLAINT_TYPES = ["전체", "의견·문의", "민원 대응", "영양교육"];
const COMPLAINT_FIELDS = [
  "recordType",
  "title",
  "school",
  "audience",
  "category",
  "caseText",
  "response",
  "phrase",
  "result"
];

function getKoreanDateValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function normalizeComplaintRecord(item) {
  const now = Date.now();
  return {
    id: String(item && item.id || makeNoteItemId("complaint")),
    title: String(item && item.title || "").trim(),
    school: String(item && item.school || "").trim(),
    date: String(item && item.date || getKoreanDateValue()).slice(0, 10),
    audience: COMPLAINT_AUDIENCES.includes(String(item && item.audience)) && String(item && item.audience) !== "전체"
      ? String(item.audience)
      : "기타",
    category: String(item && item.category || "").trim(),
    recordType: ["의견·문의", "민원 대응", "영양교육"].includes(item && item.recordType) ? item.recordType : "",
    caseText: String(item && item.caseText || ""),
    response: String(item && item.response || ""),
    phrase: String(item && item.phrase || ""),
    result: String(item && item.result || ""),
    createdAt: Number(item && item.createdAt) || now,
    updatedAt: Number(item && item.updatedAt) || Number(item && item.createdAt) || now
  };
}

function sortComplaintRecords(items) {
  return (Array.isArray(items) ? items : []).slice().sort((a, b) => {
    const dateCompare = String(b.date || "").localeCompare(String(a.date || ""));
    if (dateCompare) return dateCompare;
    return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
  });
}

function readComplaintRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COMPLAINT_RECORDS_KEY) || "null");
    const rawItems = extractVersionedItems(parsed);
    if (rawItems) {
      return sortComplaintRecords(rawItems.filter(item => item && typeof item === "object").map(normalizeComplaintRecord));
    }
  } catch(e) {}
  return [];
}

function saveComplaintRecords(items, options = {}) {
  try {
    const payload = makeVersionedList(sortComplaintRecords(items.map(normalizeComplaintRecord)));
    const value = JSON.stringify(payload);
    localStorage.setItem(COMPLAINT_RECORDS_KEY, value);
    if (options.sync !== false) {
      notifyNoteDataChanged(COMPLAINT_RECORDS_KEY, value, payload.updatedAt);
    }
    return payload.updatedAt;
  } catch(e) {
    console.error("Complaint record save failed:", e);
    return null;
  }
}

function getComplaintCopyText(item) {
  return [
    `[${item.audience || "기타"}] ${[item.recordType, item.category].filter(Boolean).join(" · ") || "미분류"}`,
    item.title || "",
    `${item.school || ""} · ${item.date || ""}`,
    "",
    "의도",
    item.caseText || "",
    "",
    "진행 내용",
    item.response || "",
    "",
    "안내·교육 내용 및 자료",
    item.phrase || "",
    "",
    "결과·기록",
    item.result || ""
  ].join("\n").trim();
}

function writeComplaintText(text, onDone) {
  const value = String(text || "");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(onDone).catch(() => {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      try { document.execCommand("copy"); } catch(e) {}
      textarea.remove();
      onDone();
    });
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  try { document.execCommand("copy"); } catch(e) {}
  textarea.remove();
  onDone();
}

function setupComplaintRecords() {
  const page = document.getElementById("complaints");
  const list = document.getElementById("complaintList");
  const empty = document.getElementById("complaintEmpty");
  const filters = document.getElementById("complaintAudienceFilters");
  const typeFilters = document.getElementById("complaintTypeFilters");
  const addBtn = document.getElementById("complaintAddBtn");
  const editBtn = document.getElementById("editBtnComplaints");
  const modal = document.getElementById("complaintModal");
  const form = document.getElementById("complaintForm");
  const closeBtn = document.getElementById("complaintModalCloseBtn");
  const cancelBtn = document.getElementById("complaintCancelBtn");
  const formStatus = document.getElementById("complaintFormStatus");
  const toast = document.getElementById("complaintToast");
  if (!page || !list || !empty || !filters || !typeFilters || !addBtn || !modal || !form) return;

  const inputs = {
    title: document.getElementById("complaintTitleInput"),
    school: document.getElementById("complaintSchoolInput"),
    date: document.getElementById("complaintDateInput"),
    audience: document.getElementById("complaintAudienceInput"),
    category: document.getElementById("complaintCategoryInput"),
    recordType: document.getElementById("complaintTypeInput"),
    caseText: document.getElementById("complaintCaseInput"),
    response: document.getElementById("complaintResponseInput"),
    phrase: document.getElementById("complaintPhraseInput"),
    result: document.getElementById("complaintResultInput")
  };

  let items = readComplaintRecords();
  let activeAudience = "전체";
  let activeRecordType = "전체";
  let toastTimer = 0;
  let complaintEditMode = false;
  let editingId = "";

  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
      toast.textContent = "";
    }, 1400);
  };

  const readLastSchool = () => {
    try { return localStorage.getItem(COMPLAINT_LAST_SCHOOL_KEY) || ""; } catch(e) { return ""; }
  };

  const saveLastSchool = school => {
    try { localStorage.setItem(COMPLAINT_LAST_SCHOOL_KEY, String(school || "").trim()); } catch(e) {}
  };

  const syncComplaintEditControls = () => {
    page.classList.toggle("is-editing", complaintEditMode);
    if (editBtn) {
      editBtn.textContent = complaintEditMode ? "저장" : "수정";
      editBtn.classList.toggle("saving", complaintEditMode);
    }
  };

  window.isComplaintEditMode = () => complaintEditMode;
  window.enterComplaintEditMode = () => {
    if (complaintEditMode) return;
    complaintEditMode = true;
    syncComplaintEditControls();
  };
  window.saveComplaintEditMode = () => {
    if (!complaintEditMode) return true;
    complaintEditMode = false;
    syncComplaintEditControls();
    showToast("수정 내용을 저장했습니다.");
    return true;
  };
  window.exitComplaintEditMode = () => {
    if (!complaintEditMode) return;
    complaintEditMode = false;
    closeModal();
    syncComplaintEditControls();
  };

  const setField = (key, value) => {
    if (inputs[key]) inputs[key].value = value || "";
  };

  const openModal = (sourceItem = null) => {
    if (!complaintEditMode) window.enterComplaintEditMode();
    if (formStatus) formStatus.textContent = "";
    const record = normalizeComplaintRecord(sourceItem || {
      school: readLastSchool(),
      date: getKoreanDateValue(),
      audience: "학부모"
    });
    editingId = sourceItem && sourceItem.id ? String(sourceItem.id) : "";
    setField("title", record.title);
    setField("school", record.school);
    setField("date", record.date || getKoreanDateValue());
    setField("audience", record.audience || "학부모");
    setField("category", record.category);
    setField("recordType", record.recordType);
    setField("caseText", record.caseText);
    setField("response", record.response);
    setField("phrase", record.phrase);
    setField("result", record.result);
    modal.hidden = false;
    document.body.classList.add("complaint-modal-open");
    window.setTimeout(() => inputs.title && inputs.title.focus(), 20);
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("complaint-modal-open");
    form.reset();
    editingId = "";
  };

  const getVisibleItems = () => {
    return sortComplaintRecords(items).filter(item =>
      (activeAudience === "전체" || item.audience === activeAudience) &&
      (activeRecordType === "전체" || item.recordType === activeRecordType)
    );
  };

  const makeTextNode = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text || "";
    return node;
  };

  const appendSection = (card, title, body, options = {}) => {
    const section = document.createElement("section");
    section.className = "complaint-card-section";
    const head = document.createElement("div");
    head.className = "complaint-card-section-head";
    head.appendChild(makeTextNode("h3", "", title));
    if (options.copyPhrase) {
      const copyBtn = document.createElement("button");
      copyBtn.className = "complaint-inline-copy";
      copyBtn.type = "button";
      copyBtn.textContent = "복사";
      copyBtn.setAttribute("aria-label", "안내·교육 내용 및 자료만 복사");
      copyBtn.addEventListener("click", () => {
        writeComplaintText(body, () => {
          copyBtn.textContent = "복사됨";
          showToast("안내·교육 내용 및 자료를 복사했습니다.");
          window.setTimeout(() => { copyBtn.textContent = "복사"; }, 1200);
        });
      });
      head.appendChild(copyBtn);
    }
    section.appendChild(head);
    section.appendChild(makeTextNode("p", "complaint-card-text", body || "내용 없음"));
    card.appendChild(section);
  };

  const render = () => {
    const visible = getVisibleItems();
    list.innerHTML = "";
    empty.textContent = "";
    empty.hidden = true;
    if (!items.length) {
      empty.innerHTML = "아직 등록된 급식 소통·교육 기록이 없습니다.<br>새 기록을 추가해 보세요.";
      empty.hidden = false;
      return;
    }
    if (!visible.length) {
      empty.textContent = "선택한 대상·분류에 맞는 기록이 없습니다.";
      empty.hidden = false;
      return;
    }
    visible.forEach(item => {
      const card = document.createElement("article");
      card.className = "complaint-card";
      card.dataset.id = item.id;

      const top = document.createElement("div");
      top.className = "complaint-card-top";
      const chips = document.createElement("div");
      chips.className = "complaint-card-chips";
      if (item.recordType) chips.appendChild(makeTextNode("span", "complaint-chip record-type", item.recordType));
      chips.appendChild(makeTextNode("span", "complaint-chip audience", item.audience || "기타"));
      if (item.category) chips.appendChild(makeTextNode("span", "complaint-chip", item.category));
      const actions = document.createElement("div");
      actions.className = "complaint-card-actions";
      const editRecordBtn = document.createElement("button");
      editRecordBtn.className = "icon-only-btn complaint-icon-btn complaint-record-edit";
      editRecordBtn.type = "button";
      editRecordBtn.title = "수정";
      editRecordBtn.setAttribute("aria-label", "급식 소통·교육 기록 수정");
      editRecordBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      editRecordBtn.addEventListener("click", () => openModal(item));
      const copyAllBtn = document.createElement("button");
      copyAllBtn.className = "icon-only-btn complaint-icon-btn";
      copyAllBtn.type = "button";
      copyAllBtn.title = "전체 복사";
      copyAllBtn.setAttribute("aria-label", "급식 소통·교육 기록 전체 복사");
      copyAllBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
      copyAllBtn.addEventListener("click", () => writeComplaintText(getComplaintCopyText(item), () => showToast("전체 내용을 복사했습니다.")));
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "icon-only-btn complaint-icon-btn danger";
      deleteBtn.type = "button";
      deleteBtn.title = "삭제";
      deleteBtn.setAttribute("aria-label", "급식 소통·교육 기록 삭제");
      deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';
      deleteBtn.addEventListener("click", () => {
        if (!window.confirm("이 기록을 삭제할까요?")) return;
        items = items.filter(candidate => candidate.id !== item.id);
        saveComplaintRecords(items);
        render();
        showToast("기록을 삭제했습니다.");
      });
      actions.append(editRecordBtn, copyAllBtn, deleteBtn);
      top.append(chips, actions);
      card.appendChild(top);
      card.addEventListener("click", event => {
        if (!complaintEditMode) return;
        if (event.target.closest("button")) return;
        openModal(item);
      });

      card.appendChild(makeTextNode("h2", "complaint-card-title", item.title));
      card.appendChild(makeTextNode("p", "complaint-card-meta", `${item.school} · ${item.date}`));
      appendSection(card, "의도", item.caseText);
      appendSection(card, "진행 내용", item.response);
      appendSection(card, "안내·교육 내용 및 자료", item.phrase, { copyPhrase: true });
      appendSection(card, "결과·기록", item.result);
      list.appendChild(card);
    });
    syncComplaintEditControls();
  };

  COMPLAINT_AUDIENCES.forEach(audience => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "complaint-filter-chip";
    button.className = "complaint-filter-chip audience-filter";
    button.textContent = audience;
    button.setAttribute("aria-label", `${audience} 대상 기록 보기`);
    button.setAttribute("aria-pressed", audience === activeAudience ? "true" : "false");
    button.addEventListener("click", () => {
      activeAudience = audience;
      filters.querySelectorAll(".complaint-filter-chip").forEach(chip => {
        chip.setAttribute("aria-pressed", chip.textContent === activeAudience ? "true" : "false");
      });
      render();
    });
    filters.appendChild(button);
  });

  COMPLAINT_TYPES.forEach(recordType => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "complaint-filter-chip";
    button.className = "complaint-filter-chip record-type-filter";
    button.textContent = recordType;
    button.setAttribute("aria-label", recordType + " 분류 기록 보기");
    button.setAttribute("aria-pressed", recordType === activeRecordType ? "true" : "false");
    button.addEventListener("click", () => {
      activeRecordType = recordType;
      typeFilters.querySelectorAll(".complaint-filter-chip").forEach(chip => {
        chip.setAttribute("aria-pressed", chip.textContent === activeRecordType ? "true" : "false");
      });
      render();
    });
    typeFilters.appendChild(button);
  });

  addBtn.addEventListener("click", () => openModal());
  if (editBtn) {
    editBtn.addEventListener("click", () => {
      if (!complaintEditMode) window.enterComplaintEditMode();
      else window.saveComplaintEditMode();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  modal.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const now = Date.now();
    const currentItem = editingId ? items.find(item => item.id === editingId) : null;
    const next = normalizeComplaintRecord({
      id: editingId || makeNoteItemId("complaint"),
      title: inputs.title.value,
      school: inputs.school.value,
      date: inputs.date.value || getKoreanDateValue(),
      audience: inputs.audience.value,
      category: inputs.category.value,
      recordType: inputs.recordType.value,
      caseText: inputs.caseText.value,
      response: inputs.response.value,
      phrase: inputs.phrase.value,
      result: inputs.result.value,
      createdAt: currentItem ? currentItem.createdAt : now,
      updatedAt: now
    });
    if (!next.title || !next.school || !next.date || !next.audience) {
      if (formStatus) formStatus.textContent = "필수 입력 항목을 확인해 주세요.";
      return;
    }
    const nextItems = editingId
      ? items.map(item => item.id === editingId ? next : item)
      : [next, ...items];
    const savedAt = saveComplaintRecords(nextItems);
    if (!savedAt) {
      if (formStatus) formStatus.textContent = "저장하지 못했습니다. 입력 내용을 유지한 채 다시 시도해 주세요.";
      return;
    }
    items = nextItems;
    saveLastSchool(next.school);
    if (formStatus) formStatus.textContent = "";
    closeModal();
    render();
    showToast(currentItem ? "기록을 수정했습니다." : "새 기록을 저장했습니다.");
  });

  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== COMPLAINT_RECORDS_KEY) return;
    items = readComplaintRecords();
    render();
  });

  render();
  syncComplaintEditControls();
}

function setupStaffNotices() {
  const list = document.getElementById("staffNoticeList");
  const addBtn = document.getElementById("staffNoticeAddBtn");
  const status = document.getElementById("staffNoticeStatus");
  const card = document.getElementById("staff-notice");
  if (!list) return;

  const defaultItems = extractDefaultStaffNotices();
  let items = readStaffNotices(defaultItems);
  let editMode = false;
  let dirty = false;
  let lastLocalSaveAt = 0;
  let hasUnsyncedLocalChanges = false;
  let openItemId = "";

  const setStatus = message => {
    if (!status) return;
    status.textContent = message || "";
    window.clearTimeout(status._timer);
    if (message) status._timer = window.setTimeout(() => { status.textContent = ""; }, 1800);
  };

  const persist = () => {
    lastLocalSaveAt = Date.now();
    hasUnsyncedLocalChanges = true;
    dirty = true;
    return lastLocalSaveAt;
  };

  const forcePersist = async () => {
    const savedAt = saveStaffNotices(items, { sync: false });
    lastLocalSaveAt = savedAt;
    const value = localStorage.getItem(STAFF_NOTICES_KEY) || "";
    if (window.KKNutritionCloudSync && typeof window.KKNutritionCloudSync.saveKey === "function") {
      setStatus("저장 중입니다...");
      try {
        await window.KKNutritionCloudSync.saveKey(STAFF_NOTICES_KEY, value, savedAt, false);
        hasUnsyncedLocalChanges = false;
        dirty = false;
        setStatus("저장했습니다.");
      } catch (error) {
        console.error("Staff notice save failed:", error);
        dirty = true;
        setStatus("저장에 실패했습니다. 인터넷 연결을 확인해 주세요.");
      }
      return;
    }
    dirty = false;
    setStatus("이 브라우저에는 저장했습니다.");
  };

  const syncControls = () => {
    if (card) card.classList.toggle("is-editing", editMode);
    if (addBtn) addBtn.style.display = editMode ? "" : "none";
    list.querySelectorAll("[data-staff-notice-title], [data-staff-notice-body]").forEach(input => {
      input.disabled = !editMode;
    });
    list.querySelectorAll("[data-staff-notice-delete]").forEach(button => {
      button.style.display = editMode ? "" : "none";
      button.disabled = !editMode;
    });
  };

  const copyNotice = async index => {
    const text = items[index] && items[index].body ? items[index].body.trim() : "";
    if (!text) return setStatus("복사할 전달사항 내용이 없습니다.");
    try {
      await navigator.clipboard.writeText(text.replace(/\r?\n/g, "\r\n"));
      setStatus("전달사항을 복사했습니다.");
    } catch(e) {
      setStatus("복사하지 못했습니다. 내용을 직접 선택해 주세요.");
    }
  };

  const render = () => {
    list.innerHTML = "";
    items.forEach((item, index) => {
      const details = document.createElement("details");
      details.className = "staff-notice-item";
      details.dataset.staffNoticeId = item.id;
      details.open = Boolean(openItemId && openItemId === item.id);
      details.innerHTML = `
        <summary>
          <span class="staff-notice-title">${escapeTemplateHtml(item.title || "새 전달사항")}</span>
        </summary>
        <div class="staff-notice-body">
          <label class="staff-notice-title-label">
            <span>제목</span>
            <input class="staff-notice-title-input" type="text" value="${escapeTemplateHtml(item.title || "")}" data-staff-notice-title="${index}" aria-label="전달사항 제목">
          </label>
          <label class="staff-notice-content-label">
            <span>내용</span>
            <div class="staff-notice-textbox">
              <button class="copy-icon-btn staff-notice-copy-inline" type="button" aria-label="전달사항 복사" title="복사"></button>
              <textarea rows="12" data-staff-notice-body="${index}">${escapeTemplateHtml(item.body || "")}</textarea>
            </div>
          </label>
          <div class="staff-notice-item-actions">
            <button class="staff-notice-delete" type="button" data-staff-notice-delete="${index}">삭제</button>
          </div>
        </div>
      `;
      details.addEventListener("toggle", () => {
        if (details.open) openItemId = item.id;
        else if (openItemId === item.id) openItemId = "";
      });
      details.querySelector(".staff-notice-copy-inline")?.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        copyNotice(index);
      });
      details.querySelector("[data-staff-notice-title]")?.addEventListener("input", event => {
        if (!editMode) return;
        items[index].title = event.target.value;
        items[index].updatedAt = Date.now();
        const titleDisplay = details.querySelector(".staff-notice-title");
        if (titleDisplay) titleDisplay.textContent = event.target.value || "새 전달사항";
        persist();
      });
      details.querySelector("[data-staff-notice-body]")?.addEventListener("input", event => {
        if (!editMode) return;
        items[index].body = event.target.value;
        items[index].updatedAt = Date.now();
        persist();
      });
      details.querySelector("[data-staff-notice-delete]")?.addEventListener("click", () => {
        if (!editMode) return;
        items.splice(index, 1);
        openItemId = "";
        persist();
        render();
        setStatus("삭제했습니다.");
      });
      list.appendChild(details);
    });
    syncControls();
  };

  if (addBtn) {
    addBtn.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (!editMode) return;
      const item = normalizeStaffNoticeItem({ title: "새 전달사항", body: "" });
      items.push(item);
      openItemId = item.id;
      persist();
      render();
      const safeId = window.CSS && typeof CSS.escape === "function" ? CSS.escape(item.id) : item.id.replace(/"/g, '\\"');
      const input = list.querySelector(`[data-staff-notice-id="${safeId}"] [data-staff-notice-title]`);
      if (input) input.focus();
      setStatus("새 전달사항을 추가했습니다.");
    });
  }

  const enterEditMode = () => {
    if (!editMode) {
      editMode = true;
      syncControls();
      setStatus("수정 모드입니다.");
    }
  };

  const saveEditMode = async () => {
    if (!editMode && !dirty) return true;
    await forcePersist();
    if (!dirty) {
      editMode = false;
      openItemId = "";
      render();
      return true;
    }
    return false;
  };

  window.isStaffNoticeEditMode = () => editMode;
  window.enterStaffNoticeEditMode = enterEditMode;
  window.saveStaffNoticeEditMode = saveEditMode;
  window.exitStaffNoticeEditMode = () => {
    if (!editMode && !dirty) return;
    editMode = false;
    dirty = false;
    hasUnsyncedLocalChanges = false;
    openItemId = "";
    items = readStaffNotices(defaultItems);
    render();
    setStatus("");
  };

  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== STAFF_NOTICES_KEY) return;
    if (editMode || dirty) return;
    const remoteUpdatedAt = Number(event.detail.updatedAt) || 0;
    if (hasUnsyncedLocalChanges && remoteUpdatedAt < lastLocalSaveAt) {
      lastLocalSaveAt = saveStaffNotices(items, { sync: false });
      return;
    }
    hasUnsyncedLocalChanges = false;
    openItemId = "";
    items = readStaffNotices(defaultItems);
    render();
    setStatus("다른 기기의 최신 전달사항을 불러왔습니다.");
  });

  render();
}

function setupMessageTemplates() {
  const list = document.getElementById("messageTemplateList");
  const addBtn = document.getElementById("messageTemplateAddBtn");
  const status = document.getElementById("messageTemplateStatus");
  if (!list) return;
  const templateCard = list.closest(".message-template-card");
  let items = readMessageTemplates();
  let lastLocalTemplateSaveAt = 0;
  let templateHasUnsyncedLocalChanges = false;
  let templateEditMode = false;
  let templateDirty = false;
  const templateEditBtn = document.createElement("button");
  templateEditBtn.className = "promo-btn quiet-edit-toggle";
  templateEditBtn.type = "button";
  templateEditBtn.textContent = "\uC218\uC815";
  const templateHead = templateCard?.querySelector(".message-template-head");
  if (templateHead && !document.getElementById("messageTemplateEditSaveBtn")) {
    templateEditBtn.id = "messageTemplateEditSaveBtn";
    templateHead.appendChild(templateEditBtn);
  }
  const setStatus = message => {
    if (!status) return;
    status.textContent = message || "";
    window.clearTimeout(status._timer);
    if (message) status._timer = window.setTimeout(() => { status.textContent = ""; }, 1600);
  };
  const persist = () => {
    lastLocalTemplateSaveAt = Date.now();
    templateHasUnsyncedLocalChanges = true;
    templateDirty = true;
    return lastLocalTemplateSaveAt;
  };
  const forcePersist = async () => {
    const savedAt = saveMessageTemplates(items, { sync: false });
    lastLocalTemplateSaveAt = savedAt;
    const value = localStorage.getItem(MESSAGE_TEMPLATES_KEY) || "";
    if (window.KKNutritionCloudSync && typeof window.KKNutritionCloudSync.saveKey === "function") {
      setStatus("저장 중입니다...");
      try {
        await window.KKNutritionCloudSync.saveKey(MESSAGE_TEMPLATES_KEY, value, savedAt, false);
        templateHasUnsyncedLocalChanges = false;
        templateDirty = false;
        setStatus("저장했습니다.");
      } catch (error) {
        console.error("Message template save failed:", error);
        templateDirty = true;
        setStatus("저장에 실패했습니다. 인터넷 연결 또는 Firebase 권한을 확인해 주세요.");
      }
      return;
    }
    templateDirty = false;
    setStatus("이 브라우저에는 저장했습니다. 클라우드 동기화는 아직 준비 중입니다.");
  };
  const syncTemplateEditControls = () => {
    if (templateCard) templateCard.classList.toggle("is-editing", templateEditMode);
    if (addBtn) addBtn.style.display = templateEditMode ? "" : "none";
    templateEditBtn.textContent = templateEditMode ? "\uC800\uC7A5" : "\uC218\uC815";
    list.querySelectorAll("[data-template-title], [data-template-body]").forEach(input => {
      input.disabled = !templateEditMode;
    });
    list.querySelectorAll("[data-template-delete]").forEach(button => {
      button.style.display = templateEditMode ? "" : "none";
      button.disabled = !templateEditMode;
    });
    templateEditBtn.classList.toggle("saving", templateEditMode);
  };
  window.isMessageTemplateEditMode = () => templateEditMode;
  const enterTemplateEditMode = () => {
    if (!templateEditMode) {
      templateEditMode = true;
      syncTemplateEditControls();
      setStatus("\uC218\uC815 \uBAA8\uB4DC\uC785\uB2C8\uB2E4.");
    }
  };
  const saveTemplateEditMode = async () => {
    if (!templateEditMode && !templateDirty) return true;
    await forcePersist();
    if (!templateDirty) {
      templateEditMode = false;
      syncTemplateEditControls();
      return true;
    }
    return false;
  };
  window.enterMessageTemplateEditMode = enterTemplateEditMode;
  window.saveMessageTemplateEditMode = saveTemplateEditMode;
  window.exitMessageTemplateEditMode = () => {
    if (!templateEditMode && !templateDirty) return;
    templateEditMode = false;
    templateDirty = false;
    templateHasUnsyncedLocalChanges = false;
    items = readMessageTemplates();
    render();
    setStatus("");
  };
  const copyTemplate = async index => {
    const text = items[index] && items[index].body ? items[index].body.trim() : "";
    if (!text) return setStatus("복사할 문자 내용이 없습니다.");
    try {
      await navigator.clipboard.writeText(text.replace(/\r?\n/g, "\r\n"));
      setStatus("문자 내용을 복사했습니다.");
    } catch(e) {
      setStatus("복사하지 못했습니다. 내용을 직접 선택해 주세요.");
    }
  };
  const render = () => {
    list.innerHTML = "";
    items.forEach((item, index) => {
      const details = document.createElement("details");
      details.className = "message-template-item";
      details.innerHTML = `
        <summary>
          <span class="message-template-title" data-template-title-display="${index}">${escapeTemplateHtml(item.title || "")}</span>
        </summary>
        <div class="message-template-body">
          <label class="message-template-title-label">
            <span>제목</span>
            <input class="message-template-title-input" type="text" value="${escapeTemplateHtml(item.title || "")}" data-template-title="${index}" aria-label="문자 제목">
          </label>
          <label class="message-template-content-label">
            <span>내용</span>
            <button class="copy-icon-btn message-template-copy-inline" type="button" aria-label="문자 내용 복사" title="복사"></button>
            <textarea rows="10" data-template-body="${index}">${escapeTemplateHtml(item.body || "")}</textarea>
          </label>
          <div class="message-template-actions">
            <button class="message-template-delete" type="button" data-template-delete="${index}">삭제</button>
          </div>
        </div>
      `;
      const actionWrap = details.querySelector(".message-template-actions");
      if (actionWrap) {
        actionWrap.innerHTML = "";
        const cleanDeleteButton = document.createElement("button");
        cleanDeleteButton.className = "message-template-delete";
        cleanDeleteButton.type = "button";
        cleanDeleteButton.dataset.templateDelete = String(index);
        cleanDeleteButton.textContent = "삭제";
        actionWrap.append(cleanDeleteButton);
      }
      const inlineCopyButton = details.querySelector(".message-template-copy-inline");
      const bodyTextarea = details.querySelector("[data-template-body]");
      if (inlineCopyButton && bodyTextarea) {
        const textbox = document.createElement("div");
        textbox.className = "message-template-textbox";
        inlineCopyButton.before(textbox);
        textbox.append(inlineCopyButton, bodyTextarea);
      }
      details.querySelectorAll(".message-template-copy-inline").forEach(copyButton => copyButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        copyTemplate(index);
      }));
      details.querySelector("[data-template-title]").addEventListener("input", event => {
        if (!templateEditMode) return;
        items[index].title = event.target.value;
        items[index].updatedAt = Date.now();
        const titleDisplay = details.querySelector("[data-template-title-display]");
        if (titleDisplay) titleDisplay.textContent = event.target.value || DEFAULT_MESSAGE_TEMPLATE_TITLE;
        persist();
      });
      details.querySelector("[data-template-body]").addEventListener("input", event => {
        if (!templateEditMode) return;
        items[index].body = event.target.value;
        items[index].updatedAt = Date.now();
        persist();
      });
      details.querySelector("[data-template-delete]").addEventListener("click", () => {
        if (!templateEditMode) return;
        items.splice(index, 1);
        persist();
        render();
        setStatus("삭제했습니다.");
      });
      list.appendChild(details);
    });
    syncTemplateEditControls();
  };
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      if (!templateEditMode) return;
      items.push(normalizeTemplateItem({ title: DEFAULT_MESSAGE_TEMPLATE_TITLE, body: "" }));
      persist();
      render();
      const added = list.querySelector(".message-template-item:last-child");
      if (added) added.open = true;
      setStatus("새 문자 양식을 추가했습니다.");
    });
  }
  templateEditBtn.addEventListener("click", async () => {
    if (typeof window.toggleWritingSectionEditMode === "function") {
      await window.toggleWritingSectionEditMode(() => templateEditMode, enterTemplateEditMode, saveTemplateEditMode);
      return;
    }
    if (!templateEditMode) enterTemplateEditMode();
    else await saveTemplateEditMode();
  });
  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== MESSAGE_TEMPLATES_KEY) return;
    if (templateEditMode || templateDirty) return;
    const remoteUpdatedAt = Number(event.detail.updatedAt) || 0;
    if (templateHasUnsyncedLocalChanges && remoteUpdatedAt < lastLocalTemplateSaveAt) {
      lastLocalTemplateSaveAt = saveMessageTemplates(items, { sync: false });
      return;
    }
    templateHasUnsyncedLocalChanges = false;
    items = readMessageTemplates();
    render();
    setStatus("다른 기기의 최신 문자 내용을 불러왔습니다.");
  });
  render();
}

function setupWorkNotes() {
  const list = document.getElementById("workNoteList");
  const addBtn = document.getElementById("workNoteAddBtn");
  const bodyInput = document.getElementById("workNoteBodyInput");
  const copyBtn = document.getElementById("workNoteCopyBtn");
  const deleteBtn = document.getElementById("workNoteDeleteBtn");
  const pickerBtn = document.getElementById("workNotePickerBtn");
  const pickerLabel = document.getElementById("workNotePickerLabel");
  const pickerCloseBtn = document.getElementById("workNotePickerCloseBtn");
  const pickerBackdrop = document.getElementById("workNotePickerBackdrop");
  const pickerSearch = document.getElementById("workNotePickerSearch");
  const status = document.getElementById("workNoteStatus");
  if (!list || !bodyInput) return;
  const workNoteCard = list.closest(".work-note-card");
  let notes = readWorkNotes();
  let deletedState = readWorkNoteDeletedState();
  let activeIndex = 0;
  let lastLocalWorkNoteSaveAt = 0;
  let workNoteEditMode = false;
  let workNoteDirty = false;
  const workNoteEditBtn = document.createElement("button");
  workNoteEditBtn.className = "promo-btn quiet-edit-toggle";
  workNoteEditBtn.type = "button";
  workNoteEditBtn.textContent = "\uC218\uC815";
  const workNoteHead = workNoteCard?.querySelector(".work-note-head");
  if (workNoteHead && !document.getElementById("workNoteEditSaveBtn")) {
    workNoteEditBtn.id = "workNoteEditSaveBtn";
    workNoteHead.appendChild(workNoteEditBtn);
  }
  const setStatus = message => {
    if (!status) return;
    status.textContent = message || "";
    window.clearTimeout(status._timer);
    if (message) status._timer = window.setTimeout(() => { status.textContent = ""; }, 1600);
  };
  const setPickerOpen = open => {
    const isOpen = Boolean(open);
    workNoteCard?.classList.toggle("is-picker-open", isOpen);
    if (pickerBtn) pickerBtn.setAttribute("aria-expanded", String(isOpen));
    if (pickerBackdrop) pickerBackdrop.setAttribute("aria-hidden", String(!isOpen));
    if (isOpen && pickerSearch) {
      pickerSearch.value = "";
    }
    if (isOpen) {
      pickerCloseBtn?.focus({ preventScroll: true });
    } else if (document.activeElement === pickerCloseBtn || document.activeElement === pickerBackdrop) {
      pickerBtn?.focus({ preventScroll: true });
    }
  };
  pickerBtn?.addEventListener("click", () => setPickerOpen(true));
  pickerCloseBtn?.addEventListener("click", () => setPickerOpen(false));
  pickerBackdrop?.addEventListener("click", () => setPickerOpen(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && workNoteCard?.classList.contains("is-picker-open")) {
      event.preventDefault();
      setPickerOpen(false);
    }
  });
  const persist = () => {
    lastLocalWorkNoteSaveAt = Date.now();
    workNoteDirty = true;
  };
  const forcePersist = async () => {
    const savedAt = saveWorkNotes(notes, deletedState);
    lastLocalWorkNoteSaveAt = savedAt;
    const value = localStorage.getItem(WORK_NOTES_KEY) || "";
    if (window.KKNutritionCloudSync && typeof window.KKNutritionCloudSync.saveKey === "function") {
      setStatus("\uC800\uC7A5 \uC911\uC785\uB2C8\uB2E4...");
      try {
        await window.KKNutritionCloudSync.saveKey(WORK_NOTES_KEY, value, savedAt, false);
        workNoteDirty = false;
        setStatus("\uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4.");
      } catch (error) {
        console.error("Work note save failed:", error);
        workNoteDirty = true;
        setStatus("\uC800\uC7A5\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4. \uC778\uD130\uB137 \uC5F0\uACB0\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
      }
      return;
    }
    workNoteDirty = false;
    setStatus("\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uB294 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4.");
  };
  const syncWorkNoteEditControls = () => {
    if (workNoteCard) workNoteCard.classList.toggle("is-editing", workNoteEditMode);
    if (addBtn) addBtn.style.display = workNoteEditMode ? "" : "none";
    if (deleteBtn) {
      deleteBtn.style.display = workNoteEditMode ? "" : "none";
      deleteBtn.disabled = !workNoteEditMode;
    }
    bodyInput.disabled = !workNoteEditMode;
    workNoteEditBtn.textContent = workNoteEditMode ? "\uC800\uC7A5" : "\uC218\uC815";
    workNoteEditBtn.classList.toggle("saving", workNoteEditMode);
  };
  window.isWorkNoteEditMode = () => workNoteEditMode;
  const enterWorkNoteEditMode = () => {
    if (!workNoteEditMode) {
      workNoteEditMode = true;
      syncWorkNoteEditControls();
      const focusScrollX = window.scrollX || window.pageXOffset || 0;
      const focusScrollY = window.scrollY || window.pageYOffset || 0;
      bodyInput.focus({ preventScroll: true });
      // iOS Safari may ignore preventScroll; put the view back where the user was.
      if (Math.abs((window.scrollX || 0) - focusScrollX) > 0.5 || Math.abs((window.scrollY || 0) - focusScrollY) > 0.5) {
        kknScrollToInstant(focusScrollX, focusScrollY);
      }
      setStatus("\uC218\uC815 \uBAA8\uB4DC\uC785\uB2C8\uB2E4.");
    }
  };
  const saveWorkNoteEditMode = async () => {
    if (!workNoteEditMode && !workNoteDirty) return true;
    await forcePersist();
    if (!workNoteDirty) {
      workNoteEditMode = false;
      syncWorkNoteEditControls();
      return true;
    }
    return false;
  };
  window.enterWorkNoteEditMode = enterWorkNoteEditMode;
  window.saveWorkNoteEditMode = saveWorkNoteEditMode;
  window.exitWorkNoteEditMode = () => {
    if (!workNoteEditMode && !workNoteDirty) return;
    workNoteEditMode = false;
    workNoteDirty = false;
    deletedState = readWorkNoteDeletedState();
    notes = readWorkNotes();
    activeIndex = 0;
    render();
    setStatus("");
  };
  const normalizeActiveIndex = () => {
    if (!notes.length) notes = [normalizeWorkNoteItem({ title: "", body: "", titleManual: false })];
    activeIndex = Math.max(0, Math.min(activeIndex, notes.length - 1));
  };
  const renderList = () => {
    normalizeActiveIndex();
    list.innerHTML = "";
    const query = String(pickerSearch?.value || "").trim().toLocaleLowerCase("ko-KR");
    const visibleNotes = notes
      .map((note, index) => ({ note, index }))
      .filter(({ note }) => {
        if (!query) return true;
        return `${note.title || ""} ${note.body || ""}`.toLocaleLowerCase("ko-KR").includes(query);
      });
    if (!visibleNotes.length) {
      const empty = document.createElement("p");
      empty.className = "work-note-picker-empty";
      empty.textContent = "일치하는 생각서랍이 없습니다.";
      list.appendChild(empty);
      return;
    }
    visibleNotes.forEach(({ note, index }) => {
      const button = document.createElement("button");
      button.className = "work-note-toc-item";
      button.type = "button";
      button.dataset.workNoteIndex = String(index);
      button.setAttribute("aria-pressed", index === activeIndex ? "true" : "false");
      const preview = String(note.body || "").replace(/\s+/g, " ").trim();
      button.innerHTML = `
        <span class="work-note-toc-title">${escapeTemplateHtml(note.title || DEFAULT_WORK_NOTE_TITLE)}</span>
        <span class="work-note-toc-preview">${escapeTemplateHtml(preview || "내용 없음")}</span>
      `;
      button.addEventListener("click", () => {
        activeIndex = index;
        setPickerOpen(false);
        render();
      });
      list.appendChild(button);
    });
  };
  pickerSearch?.addEventListener("input", renderList);
  const renderEditor = () => {
    normalizeActiveIndex();
    const note = notes[activeIndex];
    bodyInput.value = note.body || "";
    if (pickerLabel) pickerLabel.textContent = note.title || DEFAULT_WORK_NOTE_TITLE;
    bodyInput.placeholder = "첫 줄은 생각서랍 제목으로 표시됩니다.\n\n긴 작업 기준, 이미지 프롬프트, 반복해서 쓰는 문장 등을 적어두세요.";
    if (deleteBtn) deleteBtn.disabled = false;
    syncWorkNoteEditControls();
  };
  const render = () => {
    renderList();
    renderEditor();
  };
  bodyInput.addEventListener("input", event => {
    if (!workNoteEditMode) return;
    normalizeActiveIndex();
    notes[activeIndex].body = event.target.value;
    notes[activeIndex].title = makeAutoTitle(notes[activeIndex].body);
    notes[activeIndex].titleManual = false;
    notes[activeIndex].updatedAt = Date.now();
    persist();
    if (pickerLabel) pickerLabel.textContent = notes[activeIndex].title || DEFAULT_WORK_NOTE_TITLE;
    renderList();
  });
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      if (!workNoteEditMode) return;
      notes.push(normalizeWorkNoteItem({ title: "", body: "", titleManual: false }));
      activeIndex = notes.length - 1;
      persist();
      render();
      bodyInput.focus();
      setStatus("새 생각서랍을 추가했습니다.");
    });
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      normalizeActiveIndex();
      const text = String(notes[activeIndex].body || "").trim();
      if (!text) return setStatus("복사할 내용이 없습니다.");
      try {
        await navigator.clipboard.writeText(text.replace(/\r?\n/g, "\r\n"));
        setStatus("생각서랍 내용을 복사했습니다.");
      } catch(e) {
        setStatus("복사하지 못했습니다. 내용을 직접 선택해 주세요.");
      }
    });
  }
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      if (!workNoteEditMode) return;
      const deletedNote = notes[activeIndex];
      if (deletedNote) {
        deletedState.ids = Array.from(new Set([...(deletedState.ids || []), String(deletedNote.id || "")].filter(Boolean)));
        deletedState.keys = Array.from(new Set([
          ...(deletedState.keys || []),
          makeLocalListItemKey(deletedNote),
          makeLocalListBodyKey(deletedNote)
        ].filter(Boolean)));
      }
      notes.splice(activeIndex, 1);
      activeIndex = Math.max(0, activeIndex - 1);
      persist();
      render();
      setStatus("삭제했습니다.");
    });
  }
  workNoteEditBtn.addEventListener("click", async () => {
    if (typeof window.toggleWritingSectionEditMode === "function") {
      await window.toggleWritingSectionEditMode(() => workNoteEditMode, enterWorkNoteEditMode, saveWorkNoteEditMode);
      return;
    }
    if (!workNoteEditMode) enterWorkNoteEditMode();
    else await saveWorkNoteEditMode();
  });
  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== WORK_NOTES_KEY) return;
    if (workNoteEditMode || workNoteDirty) return;
    const remoteUpdatedAt = Number(event.detail.updatedAt) || 0;
    if (remoteUpdatedAt < lastLocalWorkNoteSaveAt) {
      lastLocalWorkNoteSaveAt = saveWorkNotes(notes, deletedState);
      return;
    }
    deletedState = readWorkNoteDeletedState();
    notes = readWorkNotes();
    activeIndex = 0;
    render();
    setStatus("다른 기기의 최신 생각서랍을 불러왔습니다.");
  });
  render();
}

function kknScrollToInstant(left, top) {
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  try {
    window.scrollTo({ left, top, behavior: "instant" });
  } catch (error) {
    window.scrollTo(left, top);
  }
  root.style.scrollBehavior = previousBehavior;
}

window.toggleWritingSectionEditMode = async function toggleWritingSectionEditMode(isEditing, enterEditMode, saveEditMode) {
  const startX = window.scrollX || window.pageXOffset || 0;
  const startY = window.scrollY || window.pageYOffset || 0;
  const restoreScroll = () => {
    if (Math.abs((window.scrollX || 0) - startX) > 0.5 || Math.abs((window.scrollY || 0) - startY) > 0.5) {
      kknScrollToInstant(startX, startY);
    }
  };
  if (typeof isEditing === "function" && isEditing()) {
    await saveEditMode();
  } else if (typeof enterEditMode === "function") {
    enterEditMode();
  }
  restoreScroll();
  window.requestAnimationFrame(() => {
    restoreScroll();
    window.requestAnimationFrame(restoreScroll);
  });
  window.setTimeout(restoreScroll, 60);
  window.setTimeout(restoreScroll, 240);
};

window.toggleTodayMenuWritingEditMode = async function toggleTodayMenuWritingEditMode() {
  const scrollPosition = { x: window.scrollX, y: window.scrollY };
  const restoreScrollPosition = () => {
    const restore = () => {
      if (Math.abs((window.scrollX || 0) - scrollPosition.x) > 0.5 || Math.abs((window.scrollY || 0) - scrollPosition.y) > 0.5) {
        kknScrollToInstant(scrollPosition.x, scrollPosition.y);
      }
    };
    restore();
    window.requestAnimationFrame(() => {
      restore();
      window.requestAnimationFrame(restore);
    });
    window.setTimeout(restore, 60);
  };
  const committeeEditing = typeof window.isMealCommitteeEditMode === "function" && window.isMealCommitteeEditMode();
  const workEditing = typeof window.isWorkNoteEditMode === "function" && window.isWorkNoteEditMode();
  const templateEditing = typeof window.isMessageTemplateEditMode === "function" && window.isMessageTemplateEditMode();

  if (!committeeEditing || !workEditing || !templateEditing) {
    if (typeof window.enterMealCommitteeEditMode === "function") window.enterMealCommitteeEditMode();
    if (typeof window.enterWorkNoteEditMode === "function") window.enterWorkNoteEditMode();
    if (typeof window.enterMessageTemplateEditMode === "function") window.enterMessageTemplateEditMode();
    restoreScrollPosition();
    return;
  }

  const committeeSaved = typeof window.saveMealCommitteeEditMode === "function"
    ? await window.saveMealCommitteeEditMode()
    : true;
  const workSaved = typeof window.saveWorkNoteEditMode === "function"
    ? await window.saveWorkNoteEditMode()
    : true;
  const templateSaved = typeof window.saveMessageTemplateEditMode === "function"
    ? await window.saveMessageTemplateEditMode()
    : true;

  if (!committeeSaved && typeof window.enterMealCommitteeEditMode === "function") window.enterMealCommitteeEditMode();
  if (!workSaved && typeof window.enterWorkNoteEditMode === "function") window.enterWorkNoteEditMode();
  if (!templateSaved && typeof window.enterMessageTemplateEditMode === "function") window.enterMessageTemplateEditMode();
  restoreScrollPosition();
};

function setupTodayMenuWritingFloatObserver() {
  const todayMenu = document.getElementById("today-menu");
  const mealCommittee = document.getElementById("mealCommittee");
  const workNotes = document.getElementById("workNotes");
  const messageTemplates = document.getElementById("messageTemplates");
  if (!todayMenu || !mealCommittee || !workNotes || !messageTemplates) return;

  const clear = () => {
    document.body.classList.remove("today-menu-committee-visible", "today-menu-work-visible", "today-menu-template-visible");
  };

  const isTodayMenuActive = () => todayMenu.classList.contains("active") || location.hash === "#today-menu";

  const getVisibleScore = element => {
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    const visibleTop = Math.max(rect.top, 0);
    const visibleBottom = Math.min(rect.bottom, viewportHeight);
    const visibleHeight = Math.max(0, visibleBottom - visibleTop);
    if (visibleHeight <= 0) return 0;
    const center = rect.top + rect.height / 2;
    const centerDistance = Math.abs(center - viewportHeight / 2);
    return visibleHeight - centerDistance * 0.25;
  };

  const update = () => {
    if (!isTodayMenuActive()) {
      clear();
      return;
    }

    const committeeScore = getVisibleScore(mealCommittee);
    const workScore = getVisibleScore(workNotes);
    const templateScore = getVisibleScore(messageTemplates);
    clear();

    if (committeeScore <= 0 && workScore <= 0 && templateScore <= 0) return;
    if (templateScore >= workScore && templateScore >= committeeScore) {
      document.body.classList.add("today-menu-template-visible");
    } else if (workScore >= committeeScore) {
      document.body.classList.add("today-menu-work-visible");
    } else {
      document.body.classList.add("today-menu-committee-visible");
    }
  };

  let ticking = false;
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(requestUpdate, {
      root: null,
      threshold: [0, 0.15, 0.35, 0.6]
    });
    observer.observe(mealCommittee);
    observer.observe(workNotes);
    observer.observe(messageTemplates);
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  window.addEventListener("hashchange", requestUpdate);
  document.addEventListener("click", event => {
    if (event.target.closest("[data-page], .sidebar a, .mobile-menu a, a[href^='#']")) {
      window.setTimeout(requestUpdate, 80);
    }
  });
  requestUpdate();
}

document.addEventListener("DOMContentLoaded", () => {
  setupDailyKkul();
  setupStaffAccordion();
  setupStaffNotices();
  setupWorkNotes();
  setupMessageTemplates();
  setupComplaintRecords();
  setupTodayMenuWritingFloatObserver();
});

function getSheetInput() {
  return document.getElementById("sheetLinkInput");
}

function loadSheetLink() {
  const input = getSheetInput();
  if (!input) return;
  const saved = localStorage.getItem(SHEET_LINK_KEY);
  if (saved) input.value = saved;
}

function saveSheetLink() {
  const input = getSheetInput();
  const status = document.getElementById("sheetLinkStatus");
  if (!input) return;
  const value = input.value.trim();
  if (!value) {
    if (status) status.textContent = "링크를 입력해 주세요.";
    return;
  }
  localStorage.setItem(SHEET_LINK_KEY, value);
  if (status) status.textContent = "링크를 저장했습니다. 다음부터 저장한 링크로 열립니다.";
}

function openSheetLink() {
  const input = getSheetInput();
  const value = input && input.value.trim() ? input.value.trim() : DEFAULT_SHEET_LINK;
  window.open(value, "_blank", "noopener");
}

function setupSheetLink() {
  loadSheetLink();
  const saveBtn = document.getElementById("sheetLinkSaveBtn");
  if (saveBtn) saveBtn.addEventListener("click", saveSheetLink);
  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== SHEET_LINK_KEY) return;
    loadSheetLink();
    const status = document.getElementById("sheetLinkStatus");
    if (status) status.textContent = "다른 기기의 최신 링크를 불러왔습니다.";
  });
}

document.addEventListener("DOMContentLoaded", setupSheetLink);

const MENU_STORAGE_KEY = "cookingMethodUploadedData_v5";
const MENU_LEGACY_STORAGE_KEYS = ["cookingMethodUploadedData_v4", "cookingMethodUploadedData_v3", "cookingMethodUploadedData_v2"];
const MENU_WINDOW_PREFIX = "COOKING_METHOD_DATA::";
const MENU_DB_NAME = "CookingMethodUploadDB";
const MENU_DB_STORE = "payload";
const MENU_REMOTE_URL = "data/today-menu.json";
const MENU_GITHUB_TOKEN_KEY = "kkulkkoori_menu_github_token";
const MENU_GITHUB_API_URL = "https://api.github.com/repos/minj0475-coder/kknutrition/contents/data/today-menu.json";
const MENU_GITHUB_BRANCH = "main";
let currentMenuData = [];
let currentMenuFileName = "";

function menuEsc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[ch]));
}

function menuCleanText(value) {
  let text = String(value ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  const lines = text.split("\n").map(line => line.replace(/\s+$/g, ""));
  const output = [];
  let blankCount = 0;
  for (const line of lines) {
    if (line.trim() === "") {
      blankCount += 1;
      if (blankCount <= 2) output.push("");
    } else {
      blankCount = 0;
      output.push(line);
    }
  }
  return output.join("\n").trim();
}

function menuCompact(value) {
  return menuCleanText(value).replace(/[ \n\t\r]/g, "");
}

function menuDateKeyAndDisplay(value) {
  const match = String(value || "").match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일\s*\(?([^)]*)\)?/);
  if (!match) return null;
  const year = match[1];
  const month = String(Number(match[2])).padStart(2, "0");
  const day = String(Number(match[3])).padStart(2, "0");
  const weekday = (match[4] || "").trim();
  return { key: `${year}-${month}-${day}`, date: `${year}년 ${month}월 ${day}일${weekday ? `(${weekday})` : ""}` };
}

function updateMenuColumns(cells, cols) {
  cells.forEach((cell, index) => {
    const text = menuCompact(cell);
    if (text.includes("식사구분")) cols.meal = index;
    else if (text === "구분" || (text.endsWith("구분") && !text.includes("식사"))) cols.menu = index;
    else if (text.includes("사용재료")) cols.materials = index;
    else if (text.includes("요리방법")) cols.method = index;
  });
}

function getMenuCell(cells, index) {
  return index < cells.length ? menuCleanText(cells[index]) : "";
}

function parseMenuRows(rows) {
  const map = new Map();
  let currentKey = null;
  let currentMeal = "";
  let lastItem = null;
  const cols = { meal: 1, menu: 2, materials: 3, method: 8 };

  for (const rawRow of rows) {
    const cells = (rawRow || []).map(menuCleanText);
    if (!cells.some(Boolean)) continue;

    let foundDate = null;
    for (const cell of cells) {
      foundDate = menuDateKeyAndDisplay(cell);
      if (foundDate) break;
    }
    if (foundDate) {
      if (!map.has(foundDate.key)) map.set(foundDate.key, { key: foundDate.key, date: foundDate.date, meal: "", items: [] });
      if (currentKey !== foundDate.key) {
        currentKey = foundDate.key;
        currentMeal = "";
        lastItem = null;
      }
      continue;
    }

    if (cells.some(cell => menuCompact(cell).includes("요리방법") || menuCompact(cell) === "구분" || menuCompact(cell).includes("식사구분"))) {
      updateMenuColumns(cells, cols);
      continue;
    }

    const meal = getMenuCell(cells, cols.meal);
    const name = getMenuCell(cells, cols.menu);
    const materials = getMenuCell(cells, cols.materials);
    const method = getMenuCell(cells, cols.method);
    const joined = cells.join(" ");

    if (!meal && !name && !materials && !method) continue;
    if (meal === "청수초등학교" || meal.startsWith("비") || /^\s*-\s*\d+\s*-\s*$/.test(joined)) continue;
    if (!currentKey) continue;

    const section = map.get(currentKey);
    if (meal && (meal.includes("명") || ["중식", "석식", "조식"].some(word => meal.includes(word)))) {
      currentMeal = meal.split(/\s+/).join(" ");
      if (!section.meal) section.meal = currentMeal;
    }

    if (name && menuCompact(name) !== "구분") {
      const item = { name, materials, method, meal: currentMeal || section.meal };
      section.items.push(item);
      lastItem = item;
    } else if (lastItem && (materials || method)) {
      if (materials) lastItem.materials = menuCleanText(lastItem.materials ? `${lastItem.materials}\n${materials}` : materials);
      if (method) lastItem.method = menuCleanText(lastItem.method ? `${lastItem.method}\n${method}` : method);
    }
  }

  const parsed = [];
  for (const section of map.values()) {
    const items = [];
    for (const item of section.items) {
      item.name = menuCleanText(item.name);
      if (!item.name) continue;
      item.materials = menuCleanText(item.materials || "");
      item.allergy = window.KKNAllergy ? window.KKNAllergy.inferFromIngredients(item.materials).join(", ") : "";
      item.method = menuCleanText(item.method || "");
      if (!item.method) {
        item.method = "등록된 조리방법 없음";
        item.muted = true;
      } else {
        item.muted = false;
      }
      items.push(item);
    }
    if (items.length) {
      section.items = items;
      parsed.push(section);
    }
  }
  parsed.sort((a, b) => a.key.localeCompare(b.key));
  return parsed;
}

function menuSheetToRows(sheet) {
  const xlsx = getXlsxLib();
  const ref = sheet["!ref"];
  if (!ref || !xlsx) return [];
  const range = xlsx.utils.decode_range(ref);
  const rows = [];
  for (let row = range.s.r; row <= range.e.r; row++) {
    const arr = [];
    for (let col = range.s.c; col <= range.e.c; col++) {
      const addr = xlsx.utils.encode_cell({ r: row, c: col });
      const cell = sheet[addr];
      arr[col] = menuCleanText(cell ? (cell.w ?? cell.v ?? "") : "");
    }
    rows.push(arr);
  }
  return rows;
}

function chooseAndParseMenuWorkbook(workbook) {
  let best = { name: "", data: [], score: -1 };
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rows = menuSheetToRows(sheet);
    const data = parseMenuRows(rows);
    const flat = rows.flat().join(" ");
    const score = data.reduce((sum, section) => sum + section.items.length, 0) * 100 + (flat.match(/급식일/g) || []).length * 10 + (flat.includes("요") && flat.includes("방법") ? 5 : 0);
    if (score > best.score) best = { name: sheetName, data, score };
  }
  return best;
}

function makeMenuPayload(data, fileName) {
  return JSON.stringify({ version: 5, savedAt: Date.now(), fileName: fileName || "", data });
}

function makeMenuPayloadObject(data, fileName) {
  return { version: 5, savedAt: Date.now(), fileName: fileName || "", data };
}

function parseMenuPayload(payload) {
  if (!payload) return null;
  if (String(payload).startsWith(MENU_WINDOW_PREFIX)) payload = String(payload).slice(MENU_WINDOW_PREFIX.length);
  try {
    const parsed = JSON.parse(payload);
    if (parsed && Array.isArray(parsed.data) && parsed.data.length) return parsed;
  } catch (error) {}
  return null;
}

function normalizeMenuPayloadObject(parsed, source) {
  const data = Array.isArray(parsed) ? parsed : parsed && parsed.data;
  if (!Array.isArray(data) || !data.length) return null;
  return {
    version: parsed.version || 5,
    savedAt: Number(parsed.savedAt || 0),
    fileName: parsed.fileName || "",
    data,
    source: source || parsed.source || ""
  };
}

function chooseNewestMenuPayload(current, candidate) {
  if (!candidate) return current;
  if (!current) return candidate;
  return Number(candidate.savedAt || 0) > Number(current.savedAt || 0) ? candidate : current;
}

async function loadRemoteMenuData() {
  if (!location.protocol.startsWith("http")) return null;
  try {
    const response = await fetch(MENU_REMOTE_URL, { cache: "no-cache" });
    if (!response.ok) return null;
    return normalizeMenuPayloadObject(await response.json(), "remote");
  } catch (error) {
    console.warn("remote menu load failed", error);
    return null;
  }
}

function getMenuGithubToken() {
  try {
    return localStorage.getItem(MENU_GITHUB_TOKEN_KEY) || "";
  } catch (error) {
    return "";
  }
}

function setMenuGithubSyncStatus(message, type) {
  const target = document.getElementById("menuGithubSyncStatus");
  if (!target) return;
  target.innerHTML = type ? `<span class="${type}">${menuEsc(message)}</span>` : menuEsc(message);
}

function loadMenuGithubTokenUI() {
  const input = document.getElementById("menuGithubTokenInput");
  if (!input) return;
  const token = getMenuGithubToken();
  if (token) {
    input.value = token;
    setMenuGithubSyncStatus("GitHub 동기화가 켜져 있습니다. 엑셀 업로드 시 PC와 모바일 공용 식단 파일도 갱신됩니다.", "ok");
  }
}

function saveMenuGithubToken() {
  const input = document.getElementById("menuGithubTokenInput");
  const token = input ? input.value.trim() : "";
  if (!token) {
    setMenuGithubSyncStatus("토큰을 입력해 주세요.", "error");
    return;
  }
  try {
    localStorage.setItem(MENU_GITHUB_TOKEN_KEY, token);
    setMenuGithubSyncStatus("토큰을 저장했습니다. 다음 엑셀 업로드부터 공용 식단 파일도 함께 갱신됩니다.", "ok");
  } catch (error) {
    setMenuGithubSyncStatus("토큰 저장에 실패했습니다. 브라우저 저장 권한을 확인해 주세요.", "error");
  }
}

function clearMenuGithubToken() {
  try {
    localStorage.removeItem(MENU_GITHUB_TOKEN_KEY);
  } catch (error) {}
  const input = document.getElementById("menuGithubTokenInput");
  if (input) input.value = "";
  setMenuGithubSyncStatus("토큰을 삭제했습니다. 엑셀 업로드 자료는 현재 브라우저에만 저장됩니다.");
}

function utf8ToBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

async function uploadMenuPayloadToGitHub(payloadObject) {
  const token = getMenuGithubToken();
  if (!token) return { ok: false, skipped: true, message: "GitHub 토큰 없음" };

  const headers = {
    "Accept": "application/vnd.github+json",
    "Authorization": `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28"
  };
  const current = await fetch(`${MENU_GITHUB_API_URL}?ref=${MENU_GITHUB_BRANCH}&v=${Date.now()}`, { headers, cache: "no-store" });
  if (!current.ok) {
    throw new Error("GitHub 공용 식단 파일 정보를 가져오지 못했습니다.");
  }
  const currentJson = await current.json();
  const body = {
    message: `Update menu data: ${payloadObject.fileName || "uploaded menu"}`,
    content: utf8ToBase64(JSON.stringify(payloadObject, null, 2) + "\n"),
    sha: currentJson.sha,
    branch: MENU_GITHUB_BRANCH
  };
  const response = await fetch(MENU_GITHUB_API_URL, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    let detail = "";
    try { detail = (await response.json()).message || ""; } catch (error) {}
    throw new Error(detail || "GitHub 공용 식단 파일 갱신에 실패했습니다.");
  }
  return { ok: true, message: "GitHub 공용 식단 파일 갱신 완료" };
}

function openMenuDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
    const request = indexedDB.open(MENU_DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(MENU_DB_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB open failed"));
  });
}

async function saveMenuToIndexedDB(payload) {
  const db = await openMenuDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MENU_DB_STORE, "readwrite");
    tx.objectStore(MENU_DB_STORE).put(payload, "latest");
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("IndexedDB save failed")); };
  });
}

async function loadMenuFromIndexedDB() {
  const db = await openMenuDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MENU_DB_STORE, "readonly");
    const request = tx.objectStore(MENU_DB_STORE).get("latest");
    request.onsuccess = () => { db.close(); resolve(request.result || null); };
    request.onerror = () => { db.close(); reject(request.error || new Error("IndexedDB load failed")); };
  });
}

async function saveUploadedMenuData(data, fileName) {
  const payloadObject = makeMenuPayloadObject(data, fileName);
  const payload = JSON.stringify(payloadObject);
  const methods = [];
  try {
    localStorage.setItem(MENU_STORAGE_KEY, payload);
    if (localStorage.getItem(MENU_STORAGE_KEY) === payload) methods.push("localStorage");
  } catch (error) { console.warn("localStorage save failed", error); }
  try {
    sessionStorage.setItem(MENU_STORAGE_KEY, payload);
    if (sessionStorage.getItem(MENU_STORAGE_KEY) === payload) methods.push("sessionStorage");
  } catch (error) { console.warn("sessionStorage save failed", error); }
  try {
    window.name = MENU_WINDOW_PREFIX + payload;
    if (window.name === MENU_WINDOW_PREFIX + payload) methods.push("window.name");
  } catch (error) { console.warn("window.name save failed", error); }
  try {
    await saveMenuToIndexedDB(payload);
    const back = parseMenuPayload(await loadMenuFromIndexedDB());
    if (back && back.data.length) methods.push("IndexedDB");
  } catch (error) { console.warn("IndexedDB save failed", error); }
  try {
    const githubResult = await uploadMenuPayloadToGitHub(payloadObject);
    if (githubResult.ok) {
      methods.push("GitHub");
      setMenuGithubSyncStatus("GitHub 공용 식단 파일을 갱신했습니다. 다른 기기에서는 새로고침하면 같은 식단이 표시됩니다.", "ok");
    } else if (githubResult.skipped) {
      setMenuGithubSyncStatus("GitHub 토큰이 없어 현재 브라우저에만 저장했습니다. 기기 간 동기화를 쓰려면 토큰을 저장해 주세요.");
    }
  } catch (error) {
    console.warn("GitHub sync failed", error);
    setMenuGithubSyncStatus(`GitHub 동기화 실패: ${error.message || error}`, "error");
  }
  return methods;
}

async function loadSavedMenuData(onLocalReady) {
  const remotePromise = loadRemoteMenuData();
  let obj = null;
  try {
    obj = chooseNewestMenuPayload(obj, parseMenuPayload(localStorage.getItem(MENU_STORAGE_KEY)));
    for (const key of MENU_LEGACY_STORAGE_KEYS) {
      obj = chooseNewestMenuPayload(obj, parseMenuPayload(localStorage.getItem(key)));
    }
  } catch (error) { console.warn("localStorage load failed", error); }
  try { obj = chooseNewestMenuPayload(obj, parseMenuPayload(await loadMenuFromIndexedDB())); } catch (error) { console.warn("IndexedDB load failed", error); }
  try { obj = chooseNewestMenuPayload(obj, parseMenuPayload(sessionStorage.getItem(MENU_STORAGE_KEY))); } catch (error) { console.warn("sessionStorage load failed", error); }
  try { obj = chooseNewestMenuPayload(obj, parseMenuPayload(window.name)); } catch (error) { console.warn("window.name load failed", error); }
  if (obj && typeof onLocalReady === "function") onLocalReady(obj);
  // Preserve the existing timestamp policy, including remote precedence on ties.
  return chooseNewestMenuPayload(await remotePromise, obj);
}

function formatMenuDateVariants(dateText) {
  const variants = [dateText];
  const match = String(dateText || "").match(/(\d{4})년\s*0?(\d{1,2})월\s*0?(\d{1,2})일\s*\(?([^)]*)\)?/);
  if (match) {
    const year = match[1];
    const month = String(Number(match[2]));
    const day = String(Number(match[3]));
    const weekday = (match[4] || "").replace(/요일/g, "").trim();
    const mm = month.padStart(2, "0");
    const dd = day.padStart(2, "0");
    const yy = year.slice(2);
    variants.push(`${year}년 ${month}월 ${day}일`, `${month}월 ${day}일`, `${month}월${day}일`, `${month}/${day}`, `${mm}/${dd}`, `${year}-${mm}-${dd}`, `${yy}-${mm}-${dd}`, `${year}.${mm}.${dd}`, `${month}.${day}`, `${weekday}요일`, weekday);
  }
  return variants.filter(Boolean).join(" ");
}

function normalizeMenuSearch(value) {
  return String(value || "").normalize("NFKC").toLowerCase().replace(/[()\[\]{}.,，·ㆍ:：\/\\\-–—_\s]+/g, " ").trim();
}

function compactMenuSearch(value) {
  return normalizeMenuSearch(value).replace(/\s+/g, "");
}

function matchMenuQuery(haystack, query) {
  const raw = String(query || "").trim();
  if (!raw) return true;
  const hayText = normalizeMenuSearch(haystack);
  const hayCompact = compactMenuSearch(haystack);
  const tokens = raw.split(/[\s,，]+/).filter(Boolean);
  return (tokens.length ? tokens : [raw]).every(token => {
    const tokenText = normalizeMenuSearch(token);
    const tokenCompact = tokenText.replace(/\s+/g, "");
    return (tokenText && hayText.includes(tokenText)) || (tokenCompact && hayCompact.includes(tokenCompact));
  });
}

function getKoreanTodayKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date()).reduce((acc, part) => {
    if (part.type !== "literal") acc[part.type] = part.value;
    return acc;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function formatKoreanTodayLabel() {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  }).format(new Date());
}

function getTodayMenuSection(data) {
  const key = getKoreanTodayKey();
  return (data || []).find(section => section.key === key) || null;
}

function renderHomeTodayMenu(data) {
  const dateEl = document.getElementById("homeTodayDate");
  const target = document.getElementById("homeTodayMenu");
  if (dateEl) dateEl.textContent = formatKoreanTodayLabel();
  if (!target) return;
  const section = getTodayMenuSection(data);
  if (!section) {
    const today = new Date();
    const day = today.getDay();
    if (day === 0 || day === 6) {
      target.innerHTML = `<p class="home-today-empty">오늘은 급식이 없어요.<br>다음 급식일 식단은 급식노트에서 확인할 수 있습니다.</p>`;
    } else {
      target.innerHTML = `<p class="home-today-empty">오늘 날짜의 식단이 아직 없습니다.<br>식단 탭에서 조리방법 조회 파일을 업로드하면 당일 식단만 홈에 표시됩니다.</p>`;
    }
    return;
  }
  const names = section.items.map(item => item.name);
  target.innerHTML = `
    <div class="menu-summary-v2">
      ${names.map(n => `<span class="menu-tag">${menuEsc(n)}</span>`).join("")}
    </div>
    <div class="home-today-list">
      ${section.items.map(item => `
        <article class="menu-card-v2 home-today-menu-card">
          <h3>${menuEsc(item.name)}</h3>
          <details class="materials-detail"><summary>사용재료 보기</summary><pre>${menuEsc(item.materials || "등록된 사용재료 없음")}</pre></details>
          <pre class="plain-method">${menuEsc(item.method || "등록된 조리방법 없음")}</pre>
        </article>
      `).join("")}
    </div>`;
}

let renderPendingMenuSections = null;

function renderTodayMenuV2(data) {
  currentMenuData = data || [];
  filterTodayMenuListV2();
  renderHomeTodayMenu(currentMenuData);
}

function updateTodayMenuHeader(data, fileName, statusMessage) {
  const title = document.getElementById("todayMenuTitle");
  const meta = document.getElementById("todayMenuMeta");
  const menuCount = (data || []).reduce((sum, section) => sum + section.items.length, 0);
  if (title) title.textContent = data && data.length ? "급식일별 조리방법 조회" : "엑셀 파일을 업로드해 주세요";
  if (meta) meta.textContent = data && data.length ? `${fileName || "업로드 자료"} · ${data.length}일 / ${menuCount}개 메뉴` : "업로드한 파일은 서버로 전송되지 않고 현재 브라우저에서만 읽습니다.";
  const status = document.getElementById("todayMenuStatus");
  if (status && statusMessage) status.innerHTML = statusMessage;
}

function filterTodayMenuListV2() {
  renderPendingMenuSections = null;
  const search = document.getElementById("menuSearchInput");
  const todaySection = document.getElementById("todayMenuTodaySection");
  const showAllWrap = document.getElementById("todayMenuShowAllWrap");
  const allSection = document.getElementById("todayMenuAllSection");
  const allSectionWrap = document.getElementById("todayMenuAllSectionWrap");
  const noResult = document.getElementById("todayMenuNoResult");
  const searchResult = document.getElementById("todayMenuSearchResult");

  const query = search ? (search.value || "").trim() : "";
  const data = currentMenuData || [];

  const renderSectionHTML = (section, customTitleLabel = null) => {
    const names = section.items.map(i => i.name);
    const meal = section.meal ? `<p class="meal-line-v2">${menuEsc(section.meal)}</p>` : "";
    const cards = section.items.map(item => `
      <article class="menu-card-v2">
        <h3>${menuEsc(item.name)}</h3>
        <details class="materials-detail"><summary>사용재료 보기</summary><pre>${menuEsc(item.materials || "등록된 사용재료 없음")}</pre></details>
        <pre class="plain-method${item.muted ? " muted" : ""}">${menuEsc(item.method || "등록된 조리방법 없음")}</pre>
      </article>`).join("");
    const badgeHtml = customTitleLabel ? `<span class="date-badge">${menuEsc(customTitleLabel)}</span>` : "";
    const h2Title = `${badgeHtml}${menuEsc(section.date)}`;
    return `
      <section class="date-section-v2">
        <div class="date-head-v2"><div><h2>${h2Title}</h2>${meal}</div></div>
        <div class="menu-summary-v2">
          ${names.map(n => `<span class="menu-tag">${menuEsc(n)}</span>`).join("")}
        </div>
        <div class="items-v2">${cards}</div>
      </section>`;
  };

  if (!query) {
    if (searchResult) { searchResult.innerHTML = ""; searchResult.style.display = "none"; }
    if (noResult) noResult.style.display = "none";
    if (allSectionWrap) allSectionWrap.classList.remove("is-searching", "open");
    if (allSection) allSection.style.display = "";
    
    if (todaySection && allSection) {
      if (data.length > 0) {
        const todayKey = (() => {
          const p = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
          }).formatToParts(new Date()).reduce((a, x) => { if (x.type !== "literal") a[x.type] = x.value; return a; }, {});
          return `${p.year}-${p.month}-${p.day}`;
        })();

        let startIndex = data.findIndex(s => s.key > todayKey);
        if (startIndex === -1) startIndex = Math.max(0, data.length - 1);

        const initialData = data.slice(startIndex, startIndex + 1);
        const remainingData = data.filter(s => !initialData.includes(s));

        let initialHtml = "";
        initialData.forEach((section, idx) => {
          let label = null;
          if (section.key > todayKey) label = `다음 식단`;
          initialHtml += renderSectionHTML(section, label);
        });
        todaySection.innerHTML = initialHtml;
        todaySection.style.display = "";

        if (remainingData.length > 0) {
          allSection.innerHTML = "";
          // Keep collapsed recipes as data until the user opens the full list.
          renderPendingMenuSections = () => {
            allSection.innerHTML = remainingData.map(s => renderSectionHTML(s)).join("");
            renderPendingMenuSections = null;
          };
          if (showAllWrap) showAllWrap.style.display = "";
          const showAllBtn = document.getElementById("todayMenuShowAllBtn");
          if (showAllBtn) {
            const wrap = document.getElementById("todayMenuAllSectionWrap");
            if (wrap && wrap.classList.contains("open")) showAllBtn.textContent = "전체 식단 접기";
            else showAllBtn.textContent = `전체 식단 보기`;
          }
        } else {
          allSection.innerHTML = "";
          if (showAllWrap) showAllWrap.style.display = "none";
        }
      } else {
        todaySection.innerHTML = '<p class="today-menu-no-data">업로드된 식단이 없습니다. 엑셀 파일을 업로드해 주세요.</p>';
        todaySection.style.display = "";
        allSection.innerHTML = "";
        if (showAllWrap) showAllWrap.style.display = "none";
      }
    }
    return;
  }

  if (showAllWrap) showAllWrap.style.display = "none";
  if (allSectionWrap) allSectionWrap.classList.remove("open", "is-searching");
  if (allSection) {
    allSection.innerHTML = "";
    allSection.style.display = "none";
  }
  const botWrap = document.getElementById("todayMenuShowAllWrapBottom");
  if (botWrap) botWrap.style.display = "none";

  let shownSections = 0;
  let html = "";

  data.forEach(section => {
    const dateTitle = section.date || "";
    const summary = section.items.map(i => i.name).join(", ");
    const sectionHaystack = [dateTitle, formatMenuDateVariants(dateTitle), summary].join(" ");
    const sectionMatched = matchMenuQuery(sectionHaystack, query);
    
    const filteredItems = section.items.filter(item => {
      const itemHaystack = [item.name, item.method || "", item.materials || ""].join(" ");
      return sectionMatched || matchMenuQuery(sectionHaystack + " " + itemHaystack, query);
    });

    if (filteredItems.length > 0) {
      shownSections++;
      const filteredSection = Object.assign({}, section, { items: filteredItems });
      html += renderSectionHTML(filteredSection);
    }
  });

  if (searchResult) {
    searchResult.innerHTML = "";
    searchResult.style.display = "none";
  }
  if (todaySection) {
    todaySection.innerHTML = html;
    todaySection.style.display = shownSections ? "" : "none";
  }
  if (noResult) {
    noResult.style.display = shownSections ? "none" : "block";
  }
}

function getXlsxLib() {
  if (window.XLSX && window.XLSX.read && window.XLSX.utils) return window.XLSX;
  if (typeof XLSX !== "undefined" && XLSX.read && XLSX.utils) return XLSX;
  return null;
}

async function handleTodayMenuUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const status = document.getElementById("todayMenuStatus");
  const search = document.getElementById("menuSearchInput");
  if (status) status.textContent = "엑셀 파일 읽는 중...";
  try {
    const xlsx = await ensureXlsxLib();
    const buffer = await file.arrayBuffer();
    const workbook = xlsx.read(buffer, { type: "array", cellDates: false });
    const best = chooseAndParseMenuWorkbook(workbook);
    if (!best.data.length) throw new Error("급식일/메뉴/조리방법을 찾지 못했습니다. 기존 조리방법 조회 엑셀 양식인지 확인해 주세요.");
    if (search) search.value = "";
    currentMenuData = best.data;
    currentMenuFileName = file.name;
    const savedMethods = await saveUploadedMenuData(best.data, file.name);
    renderTodayMenuV2(best.data);
    const menuCount = best.data.reduce((sum, section) => sum + section.items.length, 0);
    const syncText = savedMethods.includes("GitHub") ? " · 기기 간 동기화 완료" : (savedMethods.length ? " · 현재 브라우저 저장 완료" : " · 화면 적용 완료(저장은 브라우저 제한으로 실패)");
    updateTodayMenuHeader(best.data, file.name, `<span class="ok">${menuEsc(file.name)} 적용 완료 · ${best.data.length}일 / ${menuCount}개 메뉴${syncText}</span>`);
  } catch (error) {
    currentMenuData = [];
    currentMenuFileName = "";
    renderTodayMenuV2([]);
    updateTodayMenuHeader([], "", `<span class="error">업로드 실패: ${menuEsc(error.message || error)}</span>`);
  } finally {
    event.target.value = "";
  }
}

async function setupTodayMenu() {
  const fileInput = document.getElementById("menuExcelInput");
  const search = document.getElementById("menuSearchInput");
  const tokenSaveBtn = document.getElementById("menuGithubTokenSaveBtn");
  const tokenClearBtn = document.getElementById("menuGithubTokenClearBtn");
  const showAllBtn = document.getElementById("todayMenuShowAllBtn");
  const allSection = document.getElementById("todayMenuAllSection");

  if (fileInput) fileInput.addEventListener("change", handleTodayMenuUpload);
  if (search) search.placeholder = "";
  if (search) search.addEventListener("input", filterTodayMenuListV2);
  if (tokenSaveBtn) tokenSaveBtn.addEventListener("click", saveMenuGithubToken);
  if (tokenClearBtn) tokenClearBtn.addEventListener("click", clearMenuGithubToken);
  
  const allSectionWrap = document.getElementById("todayMenuAllSectionWrap");
  const showAllWrapBottom = document.getElementById("todayMenuShowAllWrapBottom");
  const showAllBtnBottom = document.getElementById("todayMenuShowAllBtnBottom");

  const toggleAccordion = () => {
    if (!allSectionWrap || !allSection) return;
    const isOpen = allSectionWrap.classList.contains("open");
    if (isOpen) {
      allSectionWrap.classList.remove("open");
      if (showAllWrapBottom) showAllWrapBottom.style.display = "none";
      if (showAllBtn) showAllBtn.textContent = `전체 식단 보기`;
    } else {
      if (renderPendingMenuSections) renderPendingMenuSections();
      allSectionWrap.classList.add("open");
      if (showAllWrapBottom) showAllWrapBottom.style.display = "";
      if (showAllBtn) showAllBtn.textContent = "전체 식단 접기";
    }
  };

  if (showAllBtn) showAllBtn.addEventListener("click", toggleAccordion);
  if (showAllBtnBottom) showAllBtnBottom.addEventListener("click", toggleAccordion);
  
  loadMenuGithubTokenUI();

  const status = document.getElementById("todayMenuStatus");
  if (status) status.textContent = "저장된 업로드 자료 확인 중...";
  const saved = await loadSavedMenuData(local => renderHomeTodayMenu(local.data));
  if (saved) {
    currentMenuFileName = saved.fileName || "";
    renderTodayMenuV2(saved.data);
    const menuCount = saved.data.reduce((sum, section) => sum + section.items.length, 0);
    const sourceText = saved.source === "remote" ? "공유 데이터 적용 중" : "마지막 업로드 자료 유지 중";
    updateTodayMenuHeader(saved.data, currentMenuFileName, `<span class="ok">${sourceText}${currentMenuFileName ? " · " + menuEsc(currentMenuFileName) : ""} · ${saved.data.length}일 / ${menuCount}개 메뉴</span>`);
  } else {
    renderTodayMenuV2([]);
    updateTodayMenuHeader([], "", "조리방법 조회 엑셀 파일을 선택하면 화면이 바뀌고 저장됩니다.");
  }
}

document.addEventListener("DOMContentLoaded", setupTodayMenu);

;

const RECIPE_STORAGE_KEY = "kkulkkoori_cheongsu_recipes_v3";
const originalRecipes = [{"name": "양념밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n멥쌀(현미) 3.3g\n영양강화제(채소칼슘) 7.15g\n참기름 1.1g\n후리카케(복합조미식품) 2.75g", "method": "", "notes": ""}, {"name": "과일-단감c", "ingredients": "감(단감) 41.24g", "method": "", "notes": ""}, {"name": "공룡하이스덮밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n찹쌀(백미) 0g\n당근/껍질제거(깐것) 10.46g\n양파/껍질제거(깐것) 12.66g\n감자/껍질제거(깐것) 7.71g\n브로콜리 8.26g\n피망(청피망) 0g\n호박(서양호박) 10.46g\n육우(설도)/깍둑썰기 20.36g\n한우(설도)/다진것 19.81g\n영양강화제(채소칼슘) 7.15g\n설탕(황설탕) 1.65g\n하이스가루 13.76g\n콩기름(대두유) 0g\n버터 1.1g\n소금(꽃소금) 0g\n토마토케첩 2.2g\n토마토페이스트/친환경 10.46g\n소주 3.85g\n너겟(고칼슘너겟)/친환경 69.9g", "method": "■ 전처리\n\n① 멥쌀과 찹쌀은 함께 세척 후 불려 취반 준비한다.\n\n② 당근, 브로콜리, 서양호박은 깨끗이 세척한다.\n\n③ 브로콜리는 한입 크기로 절단하여 준비한다.\n\n④ 당근, 양파, 감자, 서양호박은 깍둑썰기한다.\n\n⑤ 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n⑥ 고기는 핏물을 제거한 후 소주를 넣어 잡내를 제거한다.\n\n■ 조리방법\n\n① 멥쌀과 찹쌀을 혼합하여 밥을 짓는다.\n\n② 솥에 콩기름과 버터를 넣고 양파를 충분히 볶아 단맛과 풍미를 낸다.\n\n③ 고기를 넣고 센 불에서 볶아 표면이 익을 때까지 볶는다.\n\n④ 당근, 감자, 서양호박을 넣고 함께 볶아 재료에 기름이 고루 코팅되도록 한다.\n\n⑤ 토마토페이스트와 케첩을 넣고 볶아 신맛을 날린다.\n\n⑥ 물을 넣고 끓인 뒤 브로콜리를 넣어 채소가 충분히 익을 때까지 끓인다.\n\n⑦ 하이스가루를 물에 풀어 넣고 덩어리지지 않도록 저어가며 끓인다.\n\n⑧ 설탕과 소금으로 기본 간 후 필요 시 추가 간 조절한다.\n\n⑨ 마지막에 버터를 넣어 풍미를 더한다.\n\n⑩ 하이스소스는 눌어붙지 않도록 중약불에서 계속 저어가며 농도를 유지한다.\n\n⑪ 공룡너겟은 튀김솥 170~180℃에서 노릇하게 튀겨 기름을 충분히 제거한다.\n\n⑫ 밥 위에 공룡너겟을 함께 제공하고 하이스소스는 국칸에 배식한다. 배식 시간을 고려하여 소스 농도를 조절한다.", "notes": ""}, {"name": "찰보리밥c", "ingredients": "기능성찹쌀(칼슘강화) 7.71g\n멥쌀(백미) 44.03g\n보리(찰보리)/친환경 3.3g", "method": "■ 전처리\n① 쌀과 찰보리는 각각 이물 및 상태를 확인한다.\n② 쌀과 찰보리는 각각 깨끗이 세척하여 물기를 뺀다.\n③ 기능성찹쌀(칼슘강화)은 세척하지 않고 사용한다.\n\n■ 조리방법\n① 세척한 쌀과 찰보리에 기능성찹쌀을 넣어 골고루 혼합한다.\n② 밥솥에 나누어 담고 물을 맞춘다.\n③ 취사기를 이용하여 밥을 짓는다.\n④ 취사 전 쌀과 잡곡이 균일하게 섞이도록 한다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 저어준다.", "notes": ""}, {"name": "팟타이바베큐필라프c", "ingredients": "멥쌀(백미)/친환경 100g\n마늘/껍질제거(깐것), 꼭지제거 2g\n양파/껍질제거(깐것) 20g\n송이버섯 20g\n파프리카(미니파프리카) 7g\n고추(풋고추(청고추, 재래종)) 1g\n파(대파)/껍질제거(깐것) 2g\n피망(청피망) 7g\n호박(서양호박) 25g\n깨(참깨) 0.2g\n달걀 60g\n닭고기(넓적다리살)/친환경 50g\n올리브유 1g\n참기름 0.2g\n간장(양조간장) 0.3g\n굴소스 5g\n데리야끼소스 12g\n마요네즈 12g\n소금(꽃소금) 0.2g\n후추 0.01g", "method": "1. 필라프 전용 닭고기를 타공 호일에 적정량 배열한 후 190도 건열모드로 15분 관찰조리\n오븐을 사용하지 않을 시에는 볶음솥에서 닭을 바로 준비한 야채를 넣은 후 밥과 소스를 넣어 볶아서 완성\n\n2. 파프리카, 양파넣고 볶기\n3. 밥 넣고 볶기\n4. 계란후라이 아니면 스크램블\n\n\n자연품은 팟타이 바베큐 필라프 정육+안심 4:6 부정형 15g/국내산1등급닭고기 94.97% 또는 동급 이상", "notes": ""}, {"name": "버섯카로틴밥c", "ingredients": "기능성멥쌀(버섯카로틴) 3.3g\n멥쌀(백미)/친환경 44.03g\n영양강화제(채소칼슘) 6.6g", "method": "", "notes": ""}, {"name": "깐부치밥c", "ingredients": "멥쌀(백미) 44.03g\n멥쌀(현미) 3.85g\n양파/껍질제거(깐것) 6.6g\n김가루 0g\n달걀 23.67g\n영양강화제(채소칼슘) 7.71g\n덮밥소스(닭고기덮밥) 66.04g\n마요네즈(유정란) 3.85g", "method": "① 쌀은 씻은 후 취반기에 취사한다.\n\n② 양파는 채 썰어 준비한다.\n\n③ 계란은 풀어 소금으로 기본 간을 한 뒤 팬 또는 솥에서 눌어붙지 않도록 저어가며 부드럽게 스크램블에그를 만든다.\n\n④ 고기, 양파, 소스를 함께 넣어 골고루 버무린 후 팬에 적당량씩 고르게 팬닝한다.\n\n⑤ 컨벡션 오븐 180℃에서 20분간 관찰조리한다.\n\n⑥ 밥에 스크램블에그를 비비고 김가루를 곁들여 제공한다. 청초소스는 별도 제공하며, 저학년은 마요네즈로 대체하여 제공한다.\n\n⑦ 볶음김치와 함께 제공한다.", "notes": ""}, {"name": "압맥보리밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n보리(압맥) 1.65g\n보리(할맥) 1.65g\n영양강화제(채소칼슘) 7.71g", "method": "■ 전처리\n① 멥쌀, 할맥보리는 각각 세척한다.\n② 칼슘강화찹쌀은 세척하지 않고 사용한다.\n\n■ 조리방법\n① 세척한 멥쌀, 할맥보리와 칼슘강화찹쌀을 고루 혼합한다.\n② 취사기에 균일하게 분배하여 담는다.\n③ 취사기를 이용하여 취사한다.\n\n■ 참고\n할맥보리는 질길 수 있으므로 필요 시 충분히 불려 사용한다.", "notes": ""}, {"name": "햄야채볶음밥c", "ingredients": "멥쌀(백미)/친환경 41.24g\n당근/껍질제거(깐것) 7.73g\n양파/껍질제거(깐것) 7.73g\n피망(청피망) 2.06g\n호박(서양호박) 10.31g\n호박(애호박) 0g\n영양강화제(채소칼슘) 7.22g\n참기름 0.52g\n해바라기유 0.26g\n소금(꽃소금) 0.1g\n돼지고기햄/구이용 0g\n햄(쵸핑햄) 12.89g", "method": "1.햄과 야채들은 깍뚝썰기(0.5*0.5)로 잘게 썰어서놓고, 기름을 두른후 볶는다. \n2.밥과섞어서 볶은후 마지막에 참기름을 조금 넣어서 맛깔스럽게 만든다.", "notes": ""}, {"name": "병아리콩밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n찹쌀(백미) 0g\n병아리콩(발효병아리콩)/외국산 3.3g\n영양강화제(채소칼슘) 7.71g", "method": "", "notes": ""}, {"name": "한우불고기마요덮밥c", "ingredients": "멥쌀(백미)/친환경 43.81g\n마늘/껍질제거(깐것), 꼭지제거 0.52g\n생강/국산, 껍질제거(깐것) 0.52g\n양파/껍질제거(깐것) 12.89g\n깻잎 1.03g\n파(대파)/껍질제거(깐것) 1.03g\n김가루 2.06g\n달걀(전란) 20g\n육우(우둔)/불고기용 56.7g\n영양강화제(채소칼슘) 7.73g\n설탕(흑설탕) 5.15g\n전분(감자전분(칼슘강화)) 2.06g\n해바라기유 0.05g\n간장(양조간장) 0g\n데리야끼소스 14.95g\n마요네즈 5.15g", "method": "", "notes": ""}, {"name": "쇠고기야채죽c", "ingredients": "기능성찹쌀(칼슘강화) 22.01g\n멥쌀(백미)/친환경 11.01g\n찹쌀(백미) 0g\n당근/껍질제거(깐것) 7.71g\n호박(애호박) 8.81g\n육우(설도) 8.81g\n참기름 1.1g\n간장(양조간장) 0.55g", "method": "■ 전처리\n\n① 쌀은 이물 제거 후 깨끗이 세척하여 충분히 불린다.\n② 당근과 애호박은 세척 후 잘게 다진다.\n③ 설도 다짐육은 핏물 제거 후 준비한다.\n\n■ 조리방법\n\n① 불린 쌀에 물을 넣고 약불에서 끓이며 죽의 기본을 만든다.\n② 팬에 참기름을 두르고 다짐육을 먼저 볶아 잡내를 제거한다.\n③ 고기가 익으면 당근과 애호박을 넣고 함께 볶는다.\n④ 끓고 있는 죽에 볶은 재료를 넣고 저어가며 끓인다.\n⑤ 간장을 넣어 간을 맞추고 농도를 조절한다.\n\n■ 참고사항\n죽은 눌어붙기 쉬우므로 지속적으로 저어준다\n다짐육은 볶을 때 뭉치지 않도록 잘 풀어준다", "notes": ""}, {"name": "바지락칼국수c", "ingredients": "당근/껍질제거(깐것) 7.15g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 8.26g\n양파/껍질제거(깐것) 7.15g\n감자/껍질제거(깐것) 8.81g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박) 8.81g\n디포리/국산 1.1g\n멸치(큰멸치, 대멸) 1.1g\n명태(북어) 2.2g\n바지락살 19.81g\n다시마/말린것(건조) 1.1g\n칼국수 104.57g\n육수(멸치육수) 1.1g", "method": "■ 전처리\n\n① 바지락살은 흐르는 물에 가볍게 세척 후 체에 받쳐 물기 제거\n② 냉동 바지락살은 해동 후 세척하여 사용\n③ 멸치, 디포리, 북어머리, 다시마는 육수용으로 준비\n④ 감자, 당근, 애호박은 채썰기 / 양파는 얇게 썰기\n⑤ 대파는 어슷썰기, 마늘은 다지기\n\n■ 조리방법\n\n① 멸치, 디포리, 북어머리, 다시마를 넣고 육수를 충분히 우린다\n② 육수는 건더기를 제거하고 맑게 정리한다\n\n③ 육수에 감자, 당근을 먼저 넣고 끓인다\n④ 채소가 어느 정도 익으면 양파, 애호박을 넣는다\n\n⑤ 바지락살을 넣고 끓이며 거품을 제거한다\n\n⑥ 칼국수면을 넣고 서로 붙지 않도록 풀어주며 끓인다\n\n⑦ 면이 익으면 마늘, 대파를 넣어 마무리한다\n\n⑧ 부족한 간은 소금 또는 간장으로 연하게 조절한다 (초등 기준)", "notes": "멸치 육수는"}, {"name": "나가사끼짬뽕국c", "ingredients": "당근/껍질제거(깐것) 3.3g\n마늘/껍질제거(깐것), 꼭지제거 1.65g\n양파/껍질제거(깐것) 8.26g\n숙주나물 16.51g\n청경채 4.95g\n배추 6.6g\n고추(청양고추) 0.28g\n파(대파)/껍질제거(깐것) 1.1g\n새우 8.26g\n멸치(큰멸치, 대멸) 1.1g\n오징어 16.51g\n홍합살 5.5g\n다시마/말린것(건조) 1.1g\n돼지고기(뒷다리, 후지) 8.26g\n돼지등뼈 23.12g\n짬뽕소스(나가사키짬뽕소스) 11.01g", "method": "■ 전처리\n\n① 당근은 채 썬다.\n\n② 마늘은 다진다.\n\n③ 양파는 채 썬다.\n\n④ 숙주나물은 세척 후 물기를 제거한다.\n\n⑤ 청경채와 배추는 먹기 좋은 크기로 절단한다.\n\n⑥ 청양고추와 대파는 어슷썬다.\n\n⑦ 새우, 오징어, 홍합살은 해동 후 세척하여 준비한다.\n\n⑧ 오징어는 흐르는 물에 해동한다.\n\n⑨ 돼지등뼈는 핏물을 제거 후 세척하여 준비한다.\n\n\n■ 조리방법\n\n① 솥에 물을 넣고 돼지등뼈를 넣어 충분히 끓여 육수를 우린다.\n\n② 큰멸치와 다시마를 함께 넣어 육수 맛을 낸 뒤 건져낸다.\n\n③ 다른 솥 또는 팬에 돼지고기와 다진 마늘을 넣어 볶는다.\n\n④ 양파, 당근, 배추를 넣어 함께 볶는다.\n\n⑤ 육수에 볶은 재료를 넣고 나가사키짬뽕소스를 풀어 끓인다.\n\n⑥ 새우, 오징어, 홍합살을 넣고 해산물이 충분히 익을 때까지 끓인다.\n\n⑦ 숙주나물, 청경채, 대파, 청양고추를 넣고 한소끔 더 끓인다.\n\n⑧ 기본 간 후 필요 시 추가 간 조절한다.\n\n⑨ 채소 숨이 과하게 죽지 않도록 조절하여 배식한다.", "notes": ""}, {"name": "닭칼국수(다대기)c", "ingredients": "당근/껍질제거(깐것) 8.26g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 9.36g\n양파/껍질제거(깐것) 7.15g\n파(대파)/껍질제거(깐것) 1.1g\n호박(서양호박) 11.01g\n다시마/말린것(건조) 1.1g\n닭고기(성계) 38.53g\n닭발 16.51g\n칼국수/냉동 104.57g\n간장(양조간장) 0g\n고춧가루 0g\n소금(꽃소금) 0g\n육수(닭육수) 4.95g\n후추 0g", "method": "면사랑 밑국물 닭육수 1.8L 또는 동급 이상\n\n■ 전처리\n\n① 닭고기, 닭발은 세척 후 끓는 물에 데쳐 불순물 제거\n\n② 채소류는 세척 → 소독 → 헹굼\n\n③ 무, 감자, 호박, 당근 채썰기\n④ 양파 슬라이스, 대파 어슷썰기\n\n■ 조리방법 (실무 순서)\n\n① 다시마로 육수를 우린다.\n\n③ 닭고기, 닭발을 넣고 충분히 끓인다 (국물 베이스 형성)\n\n④ 닭육수 액기스를 넣어 기본 간과 풍미를 잡는다\n\n⑤ 무, 감자를 먼저 넣고 끓인다\n\n⑥ 양파, 애호박, 당근을 넣는다\n\n⑦ 다진 마늘 + 국간장으로 1차 간\n\n⑧ 칼국수면 투입 후 눌어붙지 않게 저어준다\n\n⑨ 소금으로 최종 간 조절\n\n⑩ 대파, 후추 넣고 마무리 후 배식\n\n<포인트>\n다시마는 끓기 전까지 사용 → 끓기 직전 제거\n액기스 과하지 않게 조절 “라면맛” 안나게 \n\n면은 마지막에 불지 않게 배식 직전 넣기\n\n닭발 사용 시 국물 훨씬 진해짐 (가능하면 오래 유지)\n\n간은 2~3번 나눠서 한 번에 넣으면 실패 확률 높음\n\n다시마로 깔끔하게, 액기스로 안정감", "notes": "① 다시마는 끓이면 쓴맛(떫은맛) 발생\n다시마는 60~80℃에서 감칠맛이 가장 잘 나옴\n100℃ 이상 끓으면 알긴산, 요오드 성분이 과다 용출\n\n② 국물이 탁해짐\n오래 끓이면 점액 성분이 나옴\n국물이 끈적 + 흐릿해짐\n깔끔한 국물 실패할 수 있음"}, {"name": "돈코츠라멘(훈제)c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 8.26g\n숙주나물 20g\n청경채 8.26g\n고추(청양고추) 0g\n파(대파)/껍질제거(깐것) 1.1g\n다시마/말린것(건조) 1.1g\n닭발 11.56g\n돼지등뼈 24.22g\n라면 100g\n된장 1.65g\n돈코츠소스 15.41g\n후추(검은통후추) 0.01g\n소주 1g\n돼지후지훈제 50g", "method": "풀무원 우리돼지 bbq차슈 슬라이스 돼지고기 93.65%국산, 뒷다리 또는 동급 이상\n\n■ 전처리\n\n① 숙주, 청경채는 세척 후 먹기 좋은 크기로 썬다.\n\n② 대파는 어슷 썬다.\n\n③ 양파, 생강은 세척 후 적당한 크기로 절단한다.\n\n④ 차슈는 봉지째 흐르는 물에 2시간 이상 완전히 해동한다.\n\n⑤ 돼지등뼈, 닭발은 핏물을 제거한다.\n\n⑥ 통후추, 월계수잎은 이물 여부를 확인하여 준비한다.\n\n■ 조리방법\n\n① 솥 2대를 사용한다.\n돼지등뼈, 닭발, 양파, 생강, 된장, 통후추, 월계수잎을 넣고 물을 충분히 부어 강불에서 끓인다.\n→ 끓기 시작하면 중불로 낮춰 장시간 우려낸다.\n→ 끓이는 중 거품과 기름은 수시로 제거한다.\n\n② 육수가 충분히 우러나면 체에 걸러 맑게 정리한다.\n\n③ 돈코츠 육수와 다시마물을 1:9 비율로 혼합하여 국물 농도를 맞춘다.\n→ 기본 간 후 필요 시 추가 간 조절한다.\n\n④ 대파는 육수에 먼저 넣어 충분히 익힌다.\n→ 배식 직전 숙주, 청경채를 넣어 숨이 죽을 정도로만 가열한다.\n\n⑤ 해동한 차슈는 오븐팬에 펼쳐 담는다.\n→ 콤비오븐 160℃, 습도 40%로 예열 후 5~6분간 재가열한다.\n→ 중심온도 75℃ 이상을 확인한다.\n\n⑥ 라멘 면은 끓는 물에 삶아 건져 물기를 제거하고 풀어둔다.\n→ 면이 불지 않도록 배식 직전에 삶는다.\n\n⑦ 식판에 면을 담고 차슈를 올린다.\n\n⑧ 면과 국물을 분리하여 제공한다.\n→ 초등학생 배식을 고려하여 뜨거운 국물 취급에 주의한다.\n→ 배식 직전 국물을 제공하거나 별도 배식한다.", "notes": ""}, {"name": "잔치국수c", "ingredients": "당근/껍질제거(깐것) 9.91g\n마늘/껍질제거(깐것), 꼭지제거 0.55g\n무(조선무)/껍질제거(깐것) 12.11g\n양파/껍질제거(깐것) 6.6g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박) 12.11g\n멸치(큰멸치, 대멸) 1.1g\n명태(북어) 2.2g\n다시마/말린것(건조) 1.1g\n달걀 0g\n달걀(전란) 12.11g\n소면 44.03g\n육수(멸치육수) 3.85g", "method": "■ 전처리\n\n① 무와 당근은 채 썰고, 애호박은 반달썰기한다.\n\n② 양파는 채 썰고 대파는 송송 썬다.\n\n③ 북어머리는 이물 여부를 확인하여 준비한다.\n\n④ 멸치, 북어머리, 다시마는 육수망에 넣어 준비한다.\n\n■ 조리방법\n\n① 국솥에 물을 충분히 붓고 멸치, 북어머리, 다시마를 넣어 육수를 우린다. 다시마는 먼저 건져내고 멸치와 북어머리는 충분히 우러날 때까지 끓인다.\n\n② 다른 솥 또는 팬에 달걀지단을 얇게 부쳐 식힌 후 채 썬다.\n\n③ 육수에 무, 양파, 당근을 넣고 충분히 끓인 뒤 애호박을 넣어 익힌다.\n\n④ 다진 마늘과 국간장을 넣어 기본 간을 하고 필요 시 소금으로 추가 간 조절한다.\n\n⑤ 마지막에 대파를 넣어 향을 더한다.\n\n⑥ 소면은 끓는 물에 삶아 충분히 익힌 후 찬물에 여러 번 헹궈 전분기를 제거한다.\n\n⑦ 삶은 소면은 물기를 충분히 제거한다.", "notes": ""}, {"name": "투움바파스타c", "ingredients": "양파/껍질제거(깐것) 11.01g\n페페론치노 0.01g\n양송이버섯 11.01g\n파(대파)/껍질제거(깐것) 3g\n파스타(크림스파게티) 82.55g\n파스타(페투치니) 9.91g\n분말(크림수프분말) 5.5g\n분말(파슬리분말) 0g\n올리브유 1.1g\n우유 11.01g\n치즈(파마산치즈) 2.75g\n고춧가루 0.17g\n소금(꽃소금) 0g\n베이컨 4.4g", "method": "청정원 투움바파스타 세트(투움바분말, 페투치니건면, 새우, 베이컨) 또는 동급 이상\n\n■ 전처리\n① 베이컨과 새우는 해동 후 물기를 제거한다.\n② 양파와 양송이버섯은 세척 후 적당한 크기로 절단한다.\n③ 대파는 세척 후 송송 썬다.\n④ 페페론치노는 이물 여부를 확인하여 준비한다.\n⑤ 파마산치즈가루와 크림스프분말은 계량하여 준비한다.\n\n■ 조리방법\n① 솥에 물을 충분히 넣고 끓인 후 소금을 넣어 간한다.\n② 파스타면을 넣고 약 10분간 삶은 후 물기를 제거한다.\n③ 팬에 오일을 두르고 대파를 먼저 볶아 향을 낸다.\n④ 양파, 양송이버섯, 베이컨, 새우를 넣고 충분히 볶는다.\n⑤ 투움바분말과 물을 1.5 : 4.5 비율로 희석하고, 필요 시 크림스프분말을 함께 넣어 농도와 풍미를 보완한다.\n⑥ 희석한 소스를 넣고 끓인 후 약불로 줄인다.\n⑦ 파마산치즈가루를 소량씩 나누어 넣으며 거품기로 빠르게 저어 녹인다.\n⑧ 자른 페페론치노와 고운 고춧가루를 아주 소량 넣어 풍미와 색감을 보완한다.\n⑨ 치즈가루가 뭉치지 않도록 충분히 저어가며 농도를 맞추고, 필요 시 뜨거운 물 또는 우유로 농도를 조절한다.", "notes": ""}, {"name": "에그타르트c", "ingredients": "에그타르트/생지 52.28g", "method": "싱싱플러스 솔티드에그타르트 살균우유 100%, 컵에그파이(쉘+베이스)-반제50g 또는 동등이상\n\n■ 전처리\n① 냉동된 베이스는 미온수에 담가 손으로 주물러 해동한다.\n② 쉘은 파손 여부 및 상태를 확인한다.\n\n■ 조리방법\n① 오븐팬에 쉘(호일 포함)을 약 1cm 간격으로 배열한다.\n② 쉘 안쪽에 해동한 베이스를 약 80% 수준으로 균일하게 채운다.\n③ 오븐(건열)을 180~190℃로 예열한다.\n④ 예열된 오븐에 넣고 20~25분간 굽는다. (15분 경과 시 상태를 확인, 관찰조리)\n⑤ 쉘이 노릇해지고 베이스 표면에 갈색 물방울이 생기면, 오븐팬의 위치를 앞뒤로 교체하여 5분 정도 추가로 굽는다.(관찰조리)\n\n■ 배식 및 주의사항\n① 과도하게 익지 않도록 색 변화를 확인하며 조리한다.\n② 배식 시 내용물이 흐르지 않도록 충분히 식힌 후 제공한다.", "notes": ""}, {"name": "심쿵하트버거c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.5g\n양파/껍질제거(깐것) 1.9g\n양상추 9.91g\n치즈(체다치즈) 2g\n데리야끼소스 1.9g\n마요네즈(유정란) 9.91g\n버거(햄버거) 143.09g", "method": "선진 심쿵하트버거 핑키핑키 심쿵버거,체다치즈소스,불고기소스,유산지 143g 또는 동급이상\n원플러스원 골드체다치즈(액상치즈) or 풀무원 더블치즈소스 체다&고다\n\n■ 전처리\n\n① 햄버거번은 자연해동하거나 오븐 130℃에서 가볍게 데워 준비한다.\n\n② 양상추, 양파, 마늘은 깨끗이 세척 후 소독한다.\n채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n③ 양상추는 물기를 충분히 제거한 뒤 잘게 썬다.\n\n④ 양파, 마늘은 다진다.\n\n⑤ 피클은 다진 후 마요네즈와 혼합한다.\n피클이 없을 경우 마요네즈만 준비한다.\n\n⑥ 패티는 오븐 팬에 겹치지 않게 배열하여 조리 준비한다.\n\n■ 조리방법\n\n① 햄버거 패티는 콤비스팀 오븐 160℃에서 중심까지 충분히 익도록 관찰조리한다.\n\n② 불고기소스, 데리야끼소스, 다진 양파, 다진 마늘은 팬이나 솥에 넣고 한 번 끓여 소스를 준비한다.\n\n③ 햄버거번 아래쪽에 마요네즈+다진피클을 고르게 펴 바른다.\n\n④양상추는 물기를 충분히 제거한 후 마요네즈 소량과 소금으로 가볍게 버무려 준비한다.\n\n⑤ 햄버거번 위에 버무린 양상추를 올린다.\n\n⑥ 조리된 패티를 올린다.\n\n⑦ 패티 위에 체다치즈소스를 뿌린다.\n\n⑧ 준비한 불고기 소스를 패티 위에 바른다.\n\n⑨ 햄버거번 윗부분을 덮는다.\n\n⑩ 유산지로 감싸 모양이 흐트러지지 않게 마무리한다.\n\n⑪ 배식 전까지 온도 유지에 유의하고 배식 시간을 고려하여 버거 세팅을 완료한다.", "notes": ""}, {"name": "트윈아이스슈c", "ingredients": "아이스슈 28g", "method": "아이푸드스쿨 우리밀투맛슈(트윈아이스슈) 25g 또는 동급 이상", "notes": ""}, {"name": "대파크림치즈파이c", "ingredients": "파이(갈릭파이) 0g", "method": "청아냉동 대파크림치즈파이 50g 또는 동급 이상\n\n■ 조리방법\n\n① 대파크림치즈파이는 해동하지 않고 냉동 상태 그대로 준비한다.\n\n② 오븐을 200℃로 예열한다.\n\n③ 예열된 오븐에 파이를 넣고 180~190℃에서 14~16분간 굽는다.\n\n④ 오븐과 제품 양에 따라 색이 고르게 나고 겉면이 바삭해질 때까지 관찰조리한다.\n\n⑤ 구운 후 타공팬으로 옮겨 한 김 식혀 모양이 무너지지 않도록 한다.", "notes": ""}, {"name": "노티드도넛c", "ingredients": "도넛(고구마찹쌀도넛) 50.08g", "method": "노티드 미니 시그니처 우유생크림도넛 50g 또는 동급 이상", "notes": ""}, {"name": "초코도넛c", "ingredients": "도넛(링도넛) 27g", "method": "롯데웰푸드 초코 아이스드 글레이즈드 27g 또는 동급 이상", "notes": ""}, {"name": "드리즐후프도넛c", "ingredients": "도넛(칼슘콩도넛) 34.12g", "method": "아이푸드스쿨 드리즐후프도넛 34g 또는 동급 이상", "notes": ""}, {"name": "생크림팬케이크c", "ingredients": "블루베리/냉동 5.5g\n포도(청포도)/일반 15g\n옥수수빵 62.89g", "method": "맘푸드 맘슐랭 프렌치 생크림 팬케이크 세트 3.02kg(메이플시럽소스)\n\n① 팬케이크는 냉동상태로 코팅팬에 겹치지 않게 세팅\n\n② 예열 후 콤비(습30%) 170℃ 약 7분 조리 후 한판 모두 사용하거나 1/2컷\n(가열 전 커팅하면 깨지니 주의)\n\n③ 한김 나간 후 생크림을 올리고\n과일(딸기, 바나나, 블루베리, 망고, 샤인머스캣 등)\n또는 견과류 등을 올린 후 메이플 소스를 뿌려서 배식", "notes": ""}, {"name": "브로콜리감자크림스프c", "ingredients": "양파/껍질제거(깐것) 0.55g\n감자/껍질제거(깐것) 17.06g\n브로콜리/일반 8.26g\n크래커 0g\n우유 19.26g\n치즈(눈꽃치즈) 0g\n치즈(파마산치즈) 0g\n크림(생크림) 4.95g\n후추 0.55g\n크림수프 14.86g", "method": "■ 조리 방법\n\n① 브로콜리는 깨끗이 세척하여 송이로 나누고, 끓는 물에 살짝 데친 후 찬물에 헹궈 색을 유지한다.\n\n② 감자는 껍질을 제거하고 큼직하게 썰어 삶은 뒤 부드럽게 으깨거나 믹서로 갈아 준비한다.\n\n③ 양파는 채썰어 버터 또는 기름에 볶아 단맛이 나도록 충분히 익힌다.\n\n④ 큰 솥에 물 또는 육수를 넣고 끓인 후, 감자와 볶은 양파를 넣어 함께 끓인다.\n\n⑤ 크림스프 분말을 물에 풀어 덩어리지지 않게 만든 후 넣고 잘 저어가며 끓인다.\n\n⑥ 데친 브로콜리를 넣고 한 번 더 끓인 뒤, 블렌더 또는 믹서로 곱게 간다.\n(식감 살리려면 일부는 남겨두어도 좋음)\n\n⑦ 우유와 생크림을 넣고 약불에서 눌어붙지 않게 저어가며 끓인다.\n\n⑧ 농도와 간을 맞추고, 후추를 약간 넣어 마무리한다.\n\n■ 급식 팁\n브로콜리는 너무 오래 끓이면 색이 탁해지므로 마지막에 넣는 것이 좋음\n감자 비율을 높이면 포만감 ↑, 크림은 줄여도 충분히 부드러움\n초등학생 기준으로 후추는 아주 소량만 사용", "notes": ""}, {"name": "얼갈이된장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.03g\n배추(얼갈이, 단배추)/친환경 19.07g\n파(대파)/껍질제거(깐것) 1.03g\n멸치(큰멸치, 대멸) 1.03g\n다시마/말린것(건조) 1.03g\n두부(칼슘두부) 9.28g\n고추장(영양강화(칼슘)) 1.03g\n된장 4.64g\n고춧가루 0.52g", "method": "■ 전처리\n① 얼갈이는 이물 및 상태를 확인한다.\n② 얼갈이는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 얼갈이는 먹기 좋은 크기로 썬다.\n④ 대파와 마늘은 세척 후 준비하여 대파는 썰고, 마늘은 다진다.\n⑤ 두부는 먹기 좋은 크기로 썬다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 된장과 고추장을 풀어 넣고 끓인다.\n③ 얼갈이를 넣고 충분히 끓인다.\n④ 두부를 넣고 한 번 더 끓인다.\n⑤ 다진 마늘과 대파, 고춧가루를 넣고 끓인다.\n⑥ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 된장은 체에 풀어 덩어리지지 않도록 한다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "감자탕c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 6.6g\n감자/껍질제거(깐것) 15.41g\n깻잎나물(깨나물) 2.2g\n배추(얼갈이, 단배추) 24.77g\n고추(청양고추) 0.55g\n고추(풋고추(청고추)) 0g\n파(쪽파)/껍질제거(깐것) 1.1g\n깨(들깨)/볶은것, 간것(가루, 분말) 2.75g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n돼지고기(뒷다리, 후지) 15.96g\n돼지등뼈 27.52g\n고추장(영양강화(칼슘)) 2.75g\n된장 3.3g\n고춧가루 0.55g", "method": "■ 전처리\n\n① 돼지등뼈와 돼지고기는 찬물에 2~3시간 담가 핏물을 제거한다\n② 감자는 껍질 제거 후 큼직하게 절단한다\n③ 얼갈이배추는 세척 후 먹기 좋은 크기로 절단한다\n④ 양파는 채썰고, 대파는 어슷썰기한다\n⑤ 청양고추는 어슷썰기한다\n⑥ 깨나물은 세척 후 적당한 길이로 절단한다\n⑦ 마늘은 다진다\n⑧ 멸치와 다시마는 육수용으로 준비한다\n\n■ 조리방법\n\n① 멸치와 다시마로 기본 육수를 충분히 우려낸다\n\n② 돼지등뼈는 끓는 물에 데쳐 불순물 제거 후 세척한다\n\n③ 육수에 돼지등뼈와 돼지고기를 넣고 충분히 삶는다\n\n④ 된장을 먼저 풀어 넣어 기본 간과 깊은 맛을 잡는다\n\n⑤ 감자와 양파를 넣고 끓인다\n\n⑥ 얼갈이배추를 넣고 충분히 끓인다\n\n⑦ 고추장을 풀고 고춧가루를 나누어 넣는다\n\n⑧ 다진 마늘과 청양고추를 넣는다\n\n⑨ 들깨가루를 풀어 넣어 국물 농도와 고소함을 살린다\n\n⑩ 마지막에 깨나물과 대파를 넣고 한 번 더 끓여 마무리한다\n\n■ 조리포인트\n들깨가루는 마지막에 넣어야 텁텁함 없음\n너무 오래 끓이면 들깨 비린맛 날 수 있음\n된장 → 고추장 → 들깨 순서 유지\n들깨 넣은 후 강하게 오래 끓이지 않기", "notes": "등뼈 삶을 때 1차 삶은 물 버리고 2차 육수 사용하면 잡내 확 줄어듦\n고춧가루는 2~3회 나누어 조절하며 넣기"}, {"name": "짬뽕수제비국c", "ingredients": "당근/껍질제거(깐것) 6.6g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/세척한것 11.01g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 13.76g\n양배추/껍질제거(깐것) 13.76g\n고추(풋고추(청고추)) 0.55g\n파(대파)/껍질제거(깐것) 2.2g\n호박(애호박) 8.26g\n새우살(백새우)/냉동 11.01g\n멸치(큰멸치, 대멸) 1.1g\n갑오징어/솔방울채 0g\n오징어 9.91g\n다시마/말린것(건조) 1.1g\n돼지고기(뒷다리, 후지)/다진것 9.91g\n수제비(우리밀감자수제비) 33.02g\n짬뽕소스 9.91g", "method": "*** 야채 염소소독 실시\n--- 해물을 오래 끓이면 질겨지니 배식시간에 맞춰 해물을 넣어주세요.\n1. 해물은 신선도 확인하고 깨끗이 씻어 전처리용기에 넣어 냉장고 보관한다. \n2. 돼지고기는 마늘,생강,간장,후추로 밑간하기\n3. 국멸치,다시마,무로 국물내고 \n4. 당근,양배추,양파, 호박은 굵게 채썰고  \n5. 솥에 기름을 두르고 따뜻해지면 불을 끄고 고춧가루를 넣어 고추기름에 고기와 야채, 해산물을 각각 볶아 놓고\n--- 고추기름을 만들어 야채를 볶기\n6. 국물이 끓으면 볶은 재료를 넣고 간을 맞춘다. \n-- 야채와 해산물도 볶은것이니 통에 담기 10분전에 넣어 끓는 육수에 넣어 어우러져 끓으면 통에 담도록 합니다.\n7. 수제비는 물에 씻어 타공팬에 담아 100도 5분 습열-- 온도 확인\n--- 많이 담으면 안돼요. 떡이 되어 버립니다.\n8. 통에 익힌 수제비를 담고 국을 담은 후 섞어줍니다.\n\n주의점 : 배식시간 10분전에 수제비를 넣어 너무 불지 않도록 한다. \n\n국의 염도는 염도계를 이용하여 측정한다.\n(1) 일반 맑은국 : 0.6%, 비빔밥이나 카레등 일품요리의 맑은국은 0.6%   \n(2) 된장,고추장을 이용한 찌개류 : 0.5~0.59% 이하\n(3) 우동 등 국수류(면을 넣기전) : 0.7% 이하\n\n돼지고기(뒷다리)/날것,채-50%", "notes": ""}, {"name": "호박고추장찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 9.91g\n감자/껍질제거(깐것) 8.26g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박)/친환경 0g\n호박(쥬키니(서양호박)) 16.51g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n두부(칼슘두부)/국산 11.56g\n간장(어간장) 0.99g\n간장(재래간장) 0.55g\n고추장(영양강화(칼슘)) 4.4g", "method": "■ 전처리\n① 애호박, 감자, 양파는 이물 및 상태를 확인한다.\n② 애호박은 반달썰기 하고, 감자와 양파는 먹기 좋은 크기로 썬다.\n③ 두부는 적당한 크기로 썬다.\n④ 대파는 세척 후 어슷 썰고, 마늘은 다진다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 감자를 먼저 넣고 익을 때까지 끓인다.\n③ 감자가 어느 정도 익으면 양파와 애호박을 넣어 함께 끓인다.\n④ 고추장을 풀어 넣어 잘 섞는다.\n⑤ 두부와 다진 마늘을 넣고 한 번 더 끓인다.\n⑥ 마지막에 대파를 넣고 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 고추장이 눌어붙지 않도록 저어가며 끓인다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "들깨수제비국c", "ingredients": "당근/껍질제거(깐것) 7.71g\n마늘/껍질제거(깐것), 꼭지제거 1.06g\n양파/껍질제거(깐것) 11g\n감자/껍질제거(깐것) 13g\n파(대파)/껍질제거(깐것) 1.06g\n호박(쥬키니(서양호박)) 11.56g\n멸치(큰멸치, 대멸) 1.06g\n다시마/말린것(건조) 1.06g\n수제비(우리밀감자수제비) 37g\n들깨가루/껍질제거(깐것) 7.95g", "method": "■ 전처리\n① 감자(나박썰기), 애호박(반달썰기), 양파(채썰기), 당근(채썰기), 대파(어슷썰기), 마늘(다지기)로 전처리한다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 감자, 양파, 당근을 넣고 끓인다.\n③ 수제비는 별도의 끓는 물에 삶아 찬물에 헹군 후 사용한다.\n(→ 전분 제거, 서로 붙지 않게 하기)\n④ 삶은 수제비를 육수에 넣고 끓인다.\n⑤ 애호박과 마늘을 넣어 익힌다.\n⑥ 들깨가루는 물에 풀어 배식 직전에 넣는다.\n(→ 너무 일찍 넣지 않기, 배식 끝나기 전까지 점도 급상승 방지)\n⑦ 대파를 넣어 마무리한다.\n\n■ 배식 및 주의사항\n① 들깨가루는 배식 직전에 넣어 농도가 급격히 걸쭉해지는 것을 방지한다.\n② 수제비가 퍼지지 않도록 배식 시간에 맞추어 조리한다.", "notes": ""}, {"name": "김치유부국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.65g\n유부 5.5g\n김치(맛김치)/숙성시킨것 27.52g", "method": "■ 전처리\n① 맛김치는 이물 및 상태를 확인한다.\n② 대파와 마늘은 세척 후 준비하여 대파는 썰고, 마늘은 다진다.\n③ 유부는 이물 및 상태를 확인한 후 필요 시 가볍게 헹궈 물기를 제거한다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 김치를 넣고 끓인다.\n③ 김치가 어느 정도 익으면 유부를 넣고 끓인다.\n④ 다진 마늘과 대파를 넣고 한 번 더 끓인다.\n⑤ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 유부가 퍼지지 않도록 과도하게 끓이지 않는다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "근대된장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n근대 27.52g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n두부(칼슘두부) 13.21g\n간장(양조간장) 1.1g\n고추장(영양강화(칼슘)) 2.75g\n된장 5.5g\n소금(꽃소금) 0g", "method": "■ 전처리\n① 근대는 이물 및 상태를 확인한 후 데쳐서 찬물에 씻어 물기를 제거하고 먹기 좋은 크기로 썬다.\n② 두부는 적당한 크기로 썬다.\n③ 대파는 세척 후 썰고, 마늘은 다진다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 된장과 고추장을 풀어 넣는다.\n③ 근대를 넣고 끓인다.\n④ 근대가 어느 정도 익으면 두부를 넣는다.\n⑤ 대파와 마늘을 넣고 간장으로 기본 간을 한 후 마지막에 간을 확인하여 맞춘다.", "notes": ""}, {"name": "낙지수제비국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 1.1g\n양파/껍질제거(깐것) 8.26g\n감자/껍질제거(깐것) 15.41g\n고추(붉은고추(홍고추)) 0.55g\n고추(청양고추) 0.55g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박) 0g\n호박(쥬키니(서양호박)) 11.01g\n새우(꽃새우)/말린것(건조) 0.55g\n디포리/국산 1.1g\n멸치(큰멸치, 대멸) 1.1g\n명태(북어) 0g\n낙지/외국산 18.71g\n다시마/말린것(건조) 1.1g\n수제비(우리밀감자수제비) 38g\n간장(재래간장) 0.99g\n소금(꽃소금) 0.28g\n후추 0.08g\n소주 1.1g", "method": "", "notes": ""}, {"name": "부대찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 9.36g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n돼지고기(뒷다리, 후지)/찌개용 11.56g\n두부(칼슘두부) 9.91g\n떡국떡 13.76g\n치즈(체다치즈) 3.3g\n간장(재래간장) 0g\n김치(맛김치)/숙성시킨것 19.26g\n고춧가루 0g\n맛술 0g\n소금(꽃소금) 0g\n육수(사골육수) 4.4g\n햄(부대찌개햄) 23.67g\n베이크드 빈스(콩통조림) 6.6g", "method": "■ 전처리\n\n① 마늘과 생강은 다진다.\n\n② 양파는 채 썬다.\n\n③ 대파는 어슷썬다.\n\n④ 김치는 먹기 좋은 크기로 절단한다.\n\n⑤ 햄은 먹기 좋은 크기로 절단한다.\n\n⑥ 두부는 깍둑썰기한다.\n\n■ 조리방법\n\n① 솥에 물을 넣고 큰멸치와 다시마를 넣어 육수를 우린 후 건져낸다.\n\n② 돼지고기, 다진 마늘, 생강을 넣고 볶다가 맛술을 넣어 잡내를 제거한다.\n\n③ 김치와 양파를 넣어 함께 볶는다.\n\n④ 육수와 사골육수를 넣고 끓인다.\n\n⑤ 햄, 베이크드빈스, 떡국떡을 넣고 끓인다.\n\n⑥ 두부와 체다치즈를 넣고 한소끔 더 끓인다.\n\n⑦ 대파를 넣고 고춧가루, 재래간장, 소금으로 기본 간 후 필요 시 추가 간 조절한다.\n\n⑧ 떡과 햄이 충분히 익도록 끓여 배식한다.", "notes": ""}, {"name": "감자미역국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 5.5g\n감자/껍질제거(깐것) 11.01g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n미역/말린것(건조) 2.2g\n간장(재래간장) 0g", "method": "1.국멸치로 국물을 우려낸다.\n2.감자는 반달썰기하고 양파는 채 썬다.\n3.건미역은 불려서 깨끗이 씻은 후 잘게 썬다.\n4.2,3를 넣고 푹 끓인다.\n5.마늘.간장을 넣고 간을 맞춘다.", "notes": ""}, {"name": "닭개장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 4.95g\n고사리/삶은것 5.5g\n숙주나물 8.26g\n느타리버섯 5.5g\n배추(얼갈이, 단배추) 9.36g\n파(대파)/껍질제거(깐것) 1.1g\n파(쪽파)/껍질제거(깐것) 0g\n다시마/말린것(건조) 1.1g\n닭고기(성계) 38.53g\n고춧가루 0.55g", "method": "■ 전처리\n\n① 닭고기는 깨끗이 세척 후 불순물 제거\n② 고사리는 4~5cm 길이로 절단\n③ 숙주나물은 깨끗이 씻어 물기 제거\n④ 느타리버섯은 손으로 찢기\n⑤ 배추는 먹기 좋은 크기로 절단\n⑥ 양파는 채썰기, 대파는 어슷썰기\n⑦ 마늘은 다지기\n⑧ 다시마는 이물 제거 후 준비\n\n■ 조리방법\n\n① 큰 솥에 물을 넣고 닭고기와 다시마를 넣어 육수를 끓인다\n→ 끓기 시작하면 다시마는 건져낸다\n\n② 닭고기가 익으면 건져 결대로 찢어준다\n\n③ 다른 솥 또는 동일 솥에 고춧가루와 마늘을 넣고 약불에서 볶아 고추기름을 낸다\n→ 타지 않게 주의\n\n④ 육수를 붓고 찢은 닭고기를 넣어 끓인다\n\n⑤ 고사리, 배추, 양파를 넣고 충분히 끓인다\n\n⑥ 숙주나물과 느타리버섯을 넣고 한 번 더 끓인다\n\n⑦ 국간장, 소금으로 간을 맞춘다\n\n⑧ 마지막에 대파를 넣고 마무리한다", "notes": "닭고기는 너무 잘게 찢지 말고 식감 살리기\n숙주는 너무 오래 끓이면 식감 저하 → 후반 투입\n국물은 맑기보다 약간 진한 붉은색 유지\n어린이용이므로 맵기 조절 필수 (고춧가루 과다 금지)"}, {"name": "연두부계란국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 9.36g\n양파/껍질제거(깐것) 3.85g\n고추(붉은고추(홍고추)) 0g\n파(대파)/껍질제거(깐것) 1.1g\n호박(쥬키니(서양호박)) 9.91g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n달걀 18.71g\n연두부 13.21g\n소금(꽃소금) 0g", "method": "① 육수 준비(무는 육수로 낸다)\n\n② 재료 손질\n양파와 애호박은 얇게 썬다.\n대파는 송송 썬다.\n마늘은 다진다.\n연두부는 큼직하게 절단한다.\n\n③ 채소 조리\n이후 양파, 애호박, 마늘을 넣어 충분히 익힌다.\n\n④ 연두부 투입\n채소가 익으면 연두부를 넣는다.\n두부가 부서지지 않도록 젓지 않고 가열한다.\n\n⑤ 간 맞추기\n소금으로 간을 맞춘다.\n\n⑥ 계란물 투입\n달걀을 풀어 준비한다.\n불을 중약불로 줄인 후 계란물을 원을 그리며 천천히 넣는다.\n바로 젓지 않는다.\n\n⑦ 마무리\n10초 정도 후 가볍게 저어 계란을 풀어준다.\n대파와 후추를 넣고 마무리한다.", "notes": ""}, {"name": "순살우거지탕c", "ingredients": "마늘 1.1g\n무(조선무)/껍질제거(깐것) 8.81g\n콩나물 4.95g\n배추(우거지) 13.76g\n파(대파) 1.65g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n한우(양지)/국용 18.16g\n된장 3.3g\n고춧가루 0.55g\n소금(꽃소금) 0.55g\n육수(사골육수) 6.6g", "method": "■ 전처리\n\n① 삶은 우거지는 흐르는 물에 헹군 후 물기를 충분히 제거하고 먹기 좋은 크기로 절단한다\n② 질긴 우거지는 겉껍질(섬유질)을 제거하여 식감을 부드럽게 한다\n③ 소고기는 핏물을 제거 후 적당한 크기로 절단한다\n④ 무는 세척 후 육수용으로 통 또는 대형 절단하여 준비한다\n⑤ 콩나물은 세척 후 물기를 제거한다\n⑥ 대파는 어슷썰기한다\n⑦ 멸치와 다시마는 육수용으로 준비한다\n\n■ 조리방법\n\n① 우거지에 된장, 다진 마늘, 고춧가루를 넣어 미리 조물조물 무쳐 밑간한다\n→ 우거지 속까지 간이 배도록 하는 핵심 공정\n\n② 솥에 참기름 또는 들기름(초등은 참기름)을 두르고 소고기를 충분히 볶는다\n→ 육즙이 올라올 때까지 볶아 깊은 맛 형성\n\n③ 쌀뜨물 + 멸치 + 다시마 + 무를 넣어 육수를 끓인다\n\n④ 육수가 끓기 시작하면 밑간한 우거지를 넣는다\n\n⑤ 중불에서 충분히 끓이며 우거지가 부드러워지도록 푹 익힌다\n\n⑥ 콩나물을 넣고 한소끔 끓인다\n\n⑦ 대파를 넣고 마무리 끓임\n\n⑧ 된장 및 소금으로 간을 맞추고 부족 시 사골육수로 농도 보완\n\n■ 배식 시 참고사항\n우거지와 콩나물이 고르게 섞이도록 충분히 저어 배식\n기름기 및 거품은 중간중간 제거하여 깔끔한 국물 유지\n\n■ 조리 핵심\n우거지 사전 밑간 여부 = 맛의 완성도 좌우 (필수)\n쌀뜨물 사용 시 된장의 텁텁함 감소 + 구수함 증가\n사골육수는 보충용으로 사용 (과다 사용 시 느끼함 주의)\n콩나물은 너무 오래 끓이면 질겨지므로 후반 투입\n된장은 한 번에 많이 넣지 말고 간 보며 나누어 넣기", "notes": ""}, {"name": "두부김치국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 4.4g\n파(대파)/껍질제거(깐것) 2.2g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n두부(칼슘두부) 12.66g\n김치(맛김치)/숙성시킨것 25.87g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 김치는 먹기 좋은 크기로 절단한다.\n② 두부는 주사위 모양(약 1.5~2cm)으로 절단한다.\n③ 대파는 어슷썬다.\n④ 양파는 채썬다.\n⑤ 멸치와 다시마는 이물 제거 후 준비한다.\n\n■ 조리방법\n① 멸치, 다시마로 육수를 우려낸다.\n\n② 육수에 김치를 먼저 넣고 끓여 김치가 충분히 풀어지고 신맛이 완화될 때까지 가열한다.\n\n③ 양파, 마늘을 넣고 끓이며 기본 간을 한다.\n\n④ 두부를 넣고 두부가 데워질 정도로만 끓인다. (두부 부서짐 방지)\n\n⑤ 대파를 넣고 한 번 더 끓인 후 소금으로 최종 간을 맞춘다.\n→ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 시 유의사항\n\n국물과 건더기가 균일하게 배식되도록 저어가며 배식한다.", "notes": ""}, {"name": "배추된장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.03g\n배추(얼갈이, 단배추) 25.77g\n파(대파)/껍질제거(깐것) 4.64g\n멸치(큰멸치, 대멸) 1.03g\n다시마/말린것(건조) 1.03g\n된장 14.95g\n고춧가루 1.03g", "method": "", "notes": ""}, {"name": "꽃이 핀 샤브샤브c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n무(조선무)/껍질제거(깐것) 8.26g\n숙주나물 11.01g\n느타리버섯 5.5g\n팽이버섯 8.26g\n배추 11.01g\n파(대파)/껍질제거(깐것) 3.3g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n돼지고기(뒷다리, 후지) 13.76g\n당면(자른당면) 8.26g\n멸치장국 0.99g\n육수본 33.02g", "method": "하이엔젤 꽃이핀 푸짐한 샤브샤브 대패고기 2mm(1등급, 국내산), 얼큰샤브소스, 사골농축액, 꽃분모자 또는 동급 이상\n하이엔젤 꽃 분모자 14g 또는 동급 이상\n\n■ 전처리\n\n① 대패고기는 흐르는 물에 데쳐 불순물 및 핏물을 제거한다\n② 꽃분모자는 해동 후 준비한다\n③ 채소(무, 배추, 버섯, 숙주, 호박 등)는 세척 후 먹기 좋은 크기로 손질한다\n\n■ 조리 방법\n\n① 다시마, 멸치와 함께 육수를 우려낸 후 건져낸다\n② 육수에 사골농축액과 얼큰샤브소스를 넣고 약 15배로 희석한다\n(얼큰샤브소스는 맵지 않도록 양을 조절한다)\n③ 육수를 끓인 후 데친 고기를 넣어 한 번 더 끓인다\n④ 채소를 넣고 충분히 익힌다\n⑤ 간을 확인하고 마무리한다\n\n■ 배식 방법\n\n① 꽃분모자는 따로 삶아 준비한다\n② 꽃분모자는 국에 담아서 1인 1개씩 배식한다.\n③ 샤브샤브 국물과 건더기를 함께 담아 배식한다\n\n■ 조리 팁\n\t•\t고기는 데쳐 사용해야 국물이 맑고 깔끔함\n\t•\t분모자는 국에 넣고 오래 끓이면 퍼지므로 반드시 별도 조리 후 배식\n\t•\t초등학생 기준으로 얼큰샤브소스는 자극적이지 않게 조절", "notes": "*멸치장국은 유치원용으로 사용"}, {"name": "클램차우더스프c", "ingredients": "당근/껍질제거(깐것) 5g\n마늘/껍질제거(깐것), 꼭지제거 0.2g\n양파/껍질제거(깐것) 15g\n감자/껍질제거(깐것) 27.52g\n파슬리 0.01g\n바지락 7g\n분말(크림수프분말) 9.17g\n해바라기유 0.06g\n버터 1.5g\n우유 71.55g\n크림(45% 유지방) 5.5g\n후추(흰색) 0.1g", "method": "전처리\n① 감자, 양파는 껍질 제거 상태 확인 후 세척·소독한다.\n② 감자는 작은 깍둑썰기, 양파는 작은 사각썰기 한다.\n③ 바지락은 해감 후 세척하여 준비한다.\n\n조리방법\n① 국솥에 버터를 녹인 후 다진 마늘과 양파를 넣어 볶아 향을 낸다.\n② 감자를 넣어 함께 볶는다.\n③ 바지락을 넣고 볶다가 치킨육수(또는 물)를 부어 감자가 충분히 무를 때까지 끓인다.\n④ 스프분말을 넣고 눌어붙지 않도록 저어가며 끓인다.\n⑤ 우유를 넣고 한소끔 끓인 후 생크림을 넣어 부드럽게 마무리한다.\n⑥ 소금, 흰후추로 간을 맞춘다.\n⑦ 마지막에 파슬리를 뿌려 완성한다.", "notes": "바지락은 초반에 넣어 육수 역할까지 같이 하게 하면 맛 좋아짐\n우유 → 생크림 순서 꼭 지키면 분리 방지됨\n스프분말 이미 간 있음 → 소금은 마지막에 소량만"}, {"name": "차돌된장찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 6.6g\n느타리버섯 2.2g\n감자/껍질제거(깐것) 8.26g\n고추(청양고추) 0.28g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박) 5.5g\n새우(꽃새우)/말린것(건조) 0g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n한우(양지)/불고기용 20.91g\n두부(칼슘두부) 11.56g\n된장 5.5g\n고춧가루 0.55g", "method": "■ 전처리\n\n① 마늘, 양파, 애호박, 감자, 대파, 청양고추는 세척 후 사용한다.\n② 감자와 애호박은 먹기 좋은 크기로 썬다.\n③ 양파는 채썰고, 대파와 청양고추는 어슷썬다.\n④ 마늘은 다진다.\n⑤ 느타리버섯은 먹기 좋게 찢는다.\n⑥ 한우(양지, 불고기용)는 필요 시 핏물을 제거한다.\n⑦ 두부는 먹기 좋은 크기로 깍둑썰기 한다.\n\n■ 조리방법\n\n① 냄비에 물, 멸치, 다시마를 넣어 육수를 우린 후 건져낸다.\n② 육수에 된장을 풀어 끓인다.\n③ 감자를 먼저 넣고 끓인다.\n④ 감자가 어느 정도 익으면 양파, 애호박, 버섯을 넣는다.\n⑤ 한우를 넣고 끓이며 거품을 제거한다.\n⑥ 두부를 넣고 끓인다.\n⑦ 마늘과 고춧가루를 넣어 맛을 더한다.\n⑧ 마지막에 대파와 청양고추를 넣어 마무리한다.\n\n■ 참고사항\n된장은 체에 풀어 사용하면 국물이 깔끔함\n감자를 먼저 넣어야 익는 시간 균일\n고기는 과도하게 끓이면 질겨질 수 있으므로 주의\n간은 된장으로 조절", "notes": ""}, {"name": "육개장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 11.01g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 7.15g\n고사리/삶은것 6.05g\n숙주나물 13.76g\n애느타리버섯 4.95g\n고추싹 0g\n배추(얼갈이, 단배추) 8.81g\n파(대파)/껍질제거(깐것) 3.3g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n달걀 9.91g\n육우(사태) 0g\n육우(설도) 16.51g\n참기름 0g\n간장(재래간장) 0g\n고춧가루 0.55g\n맛술 1.1g\n육수(사골육수) 4.95g", "method": "■ 전처리\n\n① 쇠고기는 핏물을 제거한 후 끓는 물에 데쳐 불순물을 제거한다\n\n② 무는 세척 후\n→ 육수용(2/3)은 통 또는 2~4등분으로 크게 절단\n→ 건지용(1/3)은 나박썰기 한다\n\n③ 애느타리는 먹기 좋게 찢고, 고사리는 세척 후 적당한 길이로 절단한다\n\n④ 대파는 길게 반갈라 5~6cm 정도로 썬다\n\n⑤ 숙주는 깨끗이 세척하여 물기를 제거한다\n\n⑥ 계란은 풀어 준비한다\n\n■ 조리방법\n\n① 냄비에 참기름과 식용유를 두르고 쇠고기, 다진 마늘, 고춧가루를 넣어 약불에서 타지 않게 볶는다\n\n② 물을 넣고 끓이며 거품을 제거한 뒤 사골액기스를 넣는다\n\n③ 육수용 무(2/3)와 고사리를 먼저 넣고 충분히 끓여 국물 맛을 낸다\n\n④ 볼에 쇠고기, 고사리, 애느타리를 넣고\n→ 고춧가루, 국간장, 다진 마늘, 참기름을 넣어 미리 무쳐 밑간한다\n\n⑤ 끓는 육수에 양념한 재료를 넣고 끓인다\n\n⑥ 건지용 무(1/3)를 넣고 끓인다\n\n⑦ 숙주와 대파를 넣고 한소끔 끓인다\n\n⑧ 국간장과 소금으로 간을 맞춘다\n\n⑨ 풀어둔 계란을 넣어 마무리한다\n\n⑩ 후추를 약간 넣어 풍미를 더한다\n\n■ 작업 시 유의사항\n사골액기스 사용 시 소금 사용량 반드시 감소 (염도 관리)\n사골액기스는 끓는 상태에서 투입\n무는 육수용 + 건지용으로 맛과 식감 확보\n숙주는 마지막 투입 (과숙 방지)\n고춧가루 볶을 때 약불 유지 (탄맛 방지)\n양념 무침은 골고루 충분히 버무려야 맛 균일 유지\n대파는 충분히 사용 시 국물 단맛과 시원한 맛 상승", "notes": ""}, {"name": "설렁탕c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.06g\n무(조선무)/껍질제거(깐것) 15.38g\n양파/껍질제거(깐것) 3.18g\n파(대파)/껍질제거(깐것) 1.06g\n멸치(큰멸치, 대멸) 1.06g\n다시마/말린것(건조) 1.06g\n달걀 0g\n소사골/국산 15.41g\n소잡뼈 15.41g\n육우(설도) 0g\n육우(양지) 15.38g\n소면 26.51g\n육수(사골육수) 5.3g\n후추 0g", "method": "① 소사골과 소잡뼈는 찬물에 담가 핏물을 충분히 제거한 후 끓는 물에 데쳐 불순물을 제거한다.\n\n② 데친 뼈는 깨끗이 세척하여 물을 넣고 장시간 끓여 육수를 우린다.\n\n③ 양지머리는 별도로 삶아 익힌 후 건져 결대로 찢어 준비한다.\n\n④ 육수에 무, 양파, 멸치, 다시마를 넣어 함께 끓여 깊은 맛을 낸다.\n\n⑤ 충분히 우러난 후 건더기는 건져내고 맑은 육수를 유지한다.\n\n⑦ 소면은 별도로 삶아 찬물에 헹군 후 물기를 제거한다.\n\n⑧ 배식 시 소면과 고기를 담고 육수를 부은 후 대파와 마늘을 넣는다.\n\n⑨ 소금과 후추로 간을 맞춰 배식한다.", "notes": "뽀얀 국물이 포인트"}, {"name": "꽃떡국(벛꽃)c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n김가루/조미한것 3.3g\n다시마/말린것(건조) 1.1g\n달걀 11.56g\n육우(목심, 장정)/국용 7.71g\n육우(앞다리, 전지)/국용 7.71g\n떡국떡(별속떡) 40g\n떡국떡(삼색) 38.53g\n참기름/외국산 0.55g\n간장(재래간장)/국산 0.55g\n육수(사골육수) 3.3g", "method": "쿠킹맘 벚꽃떡 멥쌀85.96% 또는 동급 이상\n\n■ 전처리\n① 달걀은 깨서 체에 내려 껍질 등 이물질이 들어가지 않도록 준비한다.\n② 대파는 세척 후 적당한 크기로 썬다.\n③ 떡은 이물 확인 후 필요 시 가볍게 헹궈 물기를 뺀다.\n(해동하지 않는다, 물에 담가두지도 않는다.)\n④ 소고기는 핏물을 제거한다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 우린 육수에 사골육수(액기스)를 넣고 끓인다.\n③ 끓는 육수에 소고기를 넣어 충분히 익히며 떠오르는 거품은 제거한다.\n④ 다진 마늘과 간장을 넣어 기본 간을 한다.\n⑤ 떡을 넣고 눌어붙지 않도록 저어가며 익힌다.\n⑥ 떡이 떠오르고 부드럽게 익으면 대파를 넣어 한 번 더 끓인다.\n⑦ 준비한 달걀물을 넣고 고루 풀어지도록 저어 익힌다.\n⑧ 마지막에 참기름을 넣고 간을 확인하여 맞춘다.\n\n*꽃색이 빠질 수 있으므로 너무 오래끓이지 말기\n마지막에 살짝 말랑말랑해질정도로만 끓여서 나가는게 이쁨\n\n■ 배식 및 주의사항\n① 김가루는 배식 중간중간 넣어 고명으로 제공한다.\n② 떡이 퍼지지 않도록 배식 시간에 맞추어 조리한다.\n③ 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "가지볶음c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n가지 23.67g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨) 0.55g\n물엿(황물엿) 2.2g\n설탕(황설탕) 0g\n참기름 0.55g\n해바라기유 0.06g\n간장(양조간장) 1.65g\n고춧가루/국산 0g\n굴소스 2.75g\n소금(꽃소금) 0g", "method": "\"파기름 + 굴소스 감칠맛 살린 가지볶음\"\n\n① 가지는 세척 후 꼭지 제거, 길게 반 갈라 0.5~0.7cm 어슷썰기\n\n② 양파는 채썰고, 대파는 송송 썬다\n\n③ 팬 또는 볶음솥에 식용유를 두르고 마늘 + 대파를 먼저 볶아 파기름을 낸다\n\n④ 양파를 넣고 살짝 볶아 단맛을 끌어낸다\n\n⑤ 가지를 넣고 중불에서 눌러가며 볶아 숨을 죽인다\n(※ 가지가 기름을 많이 먹으므로 추가 기름 사용 주의)\n\n⑥ 가지가 투명해지면 진간장 + 굴소스 + 올리고당을 넣고 빠르게 볶는다\n\n⑦ 불을 끄고 참기름, 소금 넣어 마무리\n\n■ 대량조리 포인트\n가지는 초반 강불 금지 → 중불 유지\n한 번에 많이 넣을 경우 솥 나눠 조리 권장\n완성 후 수분 과다 시 살짝 날림", "notes": ""}, {"name": "아이올리닭구이(지중해)c", "ingredients": "스테이크(치킨스테이크) 64g", "method": "착한치킨 아이올리칠리치킨 로스트염지닭,칠리소스,아이올리 소스 또는 동급 이상\n\n■ 조리방법\n① 오븐을 230℃로 충분히 예열한다.\n② 닭고기를 오븐팬에 겹치지 않게 배열한다.\n③ 180~200℃에서 20~30분간 굽는다 → 중심까지 완전히 익도록 관찰조리\n④ 구운 닭고기는 한김 식혀 육즙을 안정시킨다.\n⑤ 칠리소스에 버무린다.\n⑥ 아이올리소스는 따로 제공하여 찍어 먹을 수 있도록 배식한다.", "notes": ""}, {"name": "삼치데리야끼c", "ingredients": "레몬 0.2g\n마늘/껍질제거(깐것), 꼭지제거 1g\n생강/국산, 껍질제거(깐것) 0.4g\n양파/껍질제거(깐것) 3g\n깨(참깨) 0.2g\n삼치살 60g\n물엿(황물엿) 12g\n설탕(황설탕) 6g\n전분(감자전분(칼슘강화)) 6g\n간장(양조간장)/국산 2g\n데리야끼소스 4g", "method": "■ 전처리\n① 삼치살은 흐르는 물에 해동 후 세척하여 물기를 제거한다\n② 청주, 생강즙, 후추가루, 레몬즙으로 밑간하여 재워둔다\n③ 마늘, 생강, 양파는 세척 → 소독 → 헹굼 후 각각 다진다\n\n■ 조리방법\n① 밑간한 삼치살을 오븐에서 애벌구이하여 수분을 제거한다 (220℃, 건열, 각 학교 오븐 상황에 따라 조절)\n② 데리야끼소스, 핫소스, 미림, 우스터소스, 간장, 물엿, 설탕, 다진 양파를 넣고 끓여 소스를 만든다\n③ 농도 조절이 필요할 경우 전분을 물에 개어 넣어 농도를 맞춘다\n④ 애벌구이한 삼치에 소스를 바른 후 다시 오븐에 넣어 재벌구이한다", "notes": ""}, {"name": "한방보쌈c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 7.15g\n계피 0.17g\n월계수잎/말린것(건조) 0.05g\n파(대파)/껍질제거(깐것) 1.1g\n돼지고기(목살)/편육용 22.01g\n돼지고기(사태)/편육용 27.52g\n돼지고기(삼겹살)/편육용 33.02g\n돼지고기(앞다리, 전지)/편육용 0g\n커피(인스턴트커피) 0.28g\n된장 2.2g\n소주 0.99g", "method": "■ 전처리\n① 마늘, 생강, 양파, 대파는\n“채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.”\n② 마늘은 편 썰기 또는 으깨기, 생강은 편 썰기 또는 큼직하게 절단한다.\n③ 양파는 2~4등분 또는 통째로 사용한다.\n④ 대파는 4~5cm 길이로 절단한다.\n⑤ 돼지고기는 핏물 제거 후 덩어리 상태로 준비한다.\n\n■ 조리방법\n① 솥에 물을 충분히 넣고 강불에서 끓인다.\n\n② 끓는 물에 된장, 소주, 커피, 계피를 넣어 풀어준다.\n* 커피 향이 많이 나지 않도로 주의, 커피양이 많은 이유는 학교에서 커피를 사주지 않을 경우 두고 커피 타서 마시기 위함!\n\n③ 마늘, 생강, 양파, 대파, 월계수잎을 넣고 향을 우린다.\n\n④ 돼지고기를 넣고 강불에서 재가열 후 끓어오르면 중불로 낮춘다.\n\n⑤ 중불에서 삶는다. → 거품 및 불순물은 수시 제거\n\n⑥ 중심온도 75℃ 이상, 육질이 부드럽게 익은 상태 확인\n\n⑦ 삶은 고기는 건져 10분 정도 휴지 후 0.5~0.7cm 두께로 절단한다.\n\n⑧ 배식 직전 따뜻한 상태 유지하여 제공한다.\n→ 육수 소량 활용하여 건조 방지\n\n■ 배식 유의사항\n\n절단 후 장시간 방치 시 건조되므로 즉시 배식\n보온 유지 철저", "notes": ""}, {"name": "쇠고기메추리알장조림c", "ingredients": "당근/껍질제거(깐것) 5g\n마늘/껍질제거(깐것), 꼭지제거 2g\n생강/국산, 껍질제거(깐것) 0.1g\n양파/껍질제거(깐것) 15g\n감자/껍질제거(깐것) 30.7g\n고추(풋고추(청고추, 재래종)) 1g\n파(대파)/껍질제거(깐것) 1.5g\n깨(참깨) 0.2g\n메추리알/껍질제거(깐것) 60g\n한우(등심)/조림용 60g\n물엿(황물엿) 5g\n설탕(원당, 마스코바도) 2g\n설탕(흑설탕) 2g\n참기름 0.3g\n해바라기유 0g\n간장(양조간장) 10g\n소주 0.5g", "method": "", "notes": ""}, {"name": "숯불돈사태불고기c", "ingredients": "당근/껍질제거(깐것) 7.15g\n양파/껍질제거(깐것) 7.15g\n감자/껍질제거(깐것) 7.15g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨) 0.44g\n돼지고기(사태)/불고기용 82.55g\n물엿(황물엿) 1.65g\n설탕(황설탕) 1.65g\n떡(흰가래떡) 16.51g\n참기름 0.44g\n간장(양조간장) 2.2g\n후추 0.08g", "method": "푸드베이 숯불맛더한돈사태불고기 냉장 돼지고기사태(국내산) 소스 24%, 배퓨레, 사과퓨레 또는 동급 이상\n\n■ 조리방법\n\n① 양파, 당근은 적당한 크기로 썰고 감자는 얇게 썰어 준비한다.\n※ 고기 익는 속도가 빠르므로 감자는 얇게 썰어 사용한다.\n\n② 솥 또는 팬에 돈사태불고기를 넣고 센 불에서 볶는다.\n\n③ 고기에서 육즙이 나오기 시작하면 감자, 당근, 양파를 넣고 함께 볶는다.\n\n④ 감자가 부드럽게 익을 때까지 관찰조리한다. 필요 시 물을 소량 추가하여 조리한다.\n\n⑤ 조랭이떡은 뜨거운 물에 데쳐 말랑하게 준비한다.\n\n⑥ 데친 조랭이떡에 간장, 설탕, 물엿을 넣고 가볍게 버무려 양념이 배도록 한다.\n\n⑦ 채소와 고기가 충분히 익으면 양념한 조랭이떡을 넣고 골고루 섞는다.\n\n⑧ 전체 양념이 고기, 채소, 떡에 고르게 배도록 짧게 볶아 마무리한다.\n\n⑨ 돼지고기 중심온도 75℃ 이상을 확인한 후 배식한다.", "notes": ""}, {"name": "돼지갈비사태떡찜c", "ingredients": "당근/껍질제거(깐것) 4.4g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 1.1g\n양파/껍질제거(깐것) 7.15g\n표고버섯 3.3g\n파(대파)/껍질제거(깐것) 1.65g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.5g\n돼지고기(갈비)/찜용 35.77g\n돼지고기(앞다리, 전지) 30.27g\n설탕(황설탕) 1.1g\n떡볶이떡 19.26g\n분말(사천자장분말) 1.1g\n참기름 0.5g\n간장(양조간장) 4.4g\n청주 1g", "method": "① 돼지갈비는 흐르는 물에 담가 핏물을 제거한 후, 생강·청주·마늘·양파즙에 재워 둔다. 이후 간장·설탕·참기름·마늘을 넣어 양념한다.\n\n② 남겨 놓은 양파와 표고버섯은 넓적하게 썰고(채썰기x), 파는 어슷썰기한다.\n\n③ ①과 ②를 섞어 내부온도 75℃ 이상이 되도록 완전히 익힌 후, 떡을 넣고 간이 배도록 조린다.", "notes": ""}, {"name": "고기만두c", "ingredients": "만두(왕만두) 63.92g", "method": "담두원 손만두집 고기만두 40g 또는 동급 이상\n고학년 2개씩\n저학년 1개씩", "notes": ""}, {"name": "하와이안샐러드c", "ingredients": "망고 15.41g\n멜론(머스크멜론)/친환경 13.76g\n키위 7.15g\n파인애플 8.26g\n건포도 1.65g\n발효산양유(드링크요구르트) 8.26g\n잼(망고잼) 5.5g\n마요네즈(유정란) 3.3g\n후르츠칵테일통조림 11.01g", "method": "■ 전처리\n① 키위는 세척 후 야채소독액 농도 100~130ppm으로 소독하고, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n② 망고, 멜론, 키위, 파인애플은 먹기 좋은 크기로 절단한다.\n③ 절단한 과일은 채반에 받쳐 수분을 충분히 제거한 후 냉장 보관한다.\n④ 건포도는 이물 여부를 확인한다.\n\n■ 조리방법\n① 후르츠칵테일드레싱에 드링크요구르트, 망고잼, 마요네즈를 넣고 점도가 생기도록 충분히 혼합한다.\n② 준비된 망고, 멜론, 파인애플, 건포도를 혼합 용기에 담는다.\n③ 배식 직전에 드레싱을 넣고 가볍게 버무린다.\n④ 키위는 마지막에 넣어 과육이 무르지 않도록 빠르게 섞는다.\n⑤ 과일에서 수분이 많이 나오지 않도록 과도하게 혼합하지 않는다.\n\n■ 배식 및 주의사항\n① 차갑게 보관 후 배식한다.\n② 배식 직전에 버무려 수분 발생을 최소화한다.\n③ 장시간 보관 시 국물이 생기기 쉬우므로 소량씩 나누어 작업한다.", "notes": ""}, {"name": "과일샐러드(10월)c", "ingredients": "감(홍시, 대봉시) 14.31g\n배/친환경 13.21g\n사과 16.51g\n크랜베리/말린것(건조) 2.75g\n파인애플/껍질제거(깐것), 슬라이스 13.76g\n시럽(아가베시럽) 2.75g\n탄산음료(사이다) 0.83g\n마요네즈/튜브포장 9.91g\n파인애플통조림/청크포장 9.91g", "method": "아이스홍시 조각, 샐러드용, 20g, 탈피, 국내산 100%, 냉동, 당도 25Brix 이상 또는 동급 이상\n\n■ 전처리\n① 배와 사과는 세척 후 먹기 좋은 크기로 절단한다.\n② 파인애플은 먹기 좋은 크기로 절단한다.\n③ 파인애플통조림은 과도한 시럽만 제거한 후 준비한다.\n④ 아이스홍시는 완전 해동되지 않도록 반해동 상태로 준비한다.\n⑤ 배와 사과는 갈변되지 않도록 작업 후 바로 냉장 보관하며, 절단 후 발생한 수분은 최대한 체반에 받쳐 제거한다.\n⑥ 건크랜베리는 이물 여부를 확인한다.\n* 채소 및 과일은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n■ 조리방법\n① 볼에 마요네즈, 아가베시럽, 사이다를 넣고 고루 혼합하여 소스를 만든다.\n② 준비된 배, 사과, 파인애플, 파인애플통조림은 물기가 많지 않도록 확인 후 사용한다.\n③ 준비된 과일에 소스를 넣고 과일이 무르지 않도록 가볍게 버무린다.\n④ 아이스홍시와 건크랜베리를 마지막에 넣고 형태가 무너지지 않도록 짧게 섞는다.\n⑤ 배식 시간을 고려하여 배식 직전에 버무리며, 완성 후 냉장 보관하여 차갑게 배식한다.", "notes": ""}, {"name": "청포묵김가루무침c", "ingredients": "당근/껍질제거(깐것) 2.2g\n마늘 1.06g\n깨(참깨) 1.06g\n김가루/조미한것 3.71g\n설탕(백설탕) 0g\n묵(청포묵) 38.53g\n참기름/외국산 1.06g\n간장(양조간장) 0g", "method": "① 청포묵은 슬라이스된 상태 그대로 사용한다\n② 마늘은 곱게 다진다\n③ 김(김가루)은 준비한다\n\n■ 조리방법\n\n① 청포묵을 끓는 물에 살짝 데쳐 비린맛을 제거한 후 찬물에 헹궈 물기를 제거한다\n② 볼에 청포묵을 담고 다진 마늘을 넣는다\n③ 참기름을 넣어 고소하게 버무린다\n④ 간장으로 간을 맞춘다\n⑤ 김가루를 넣어 가볍게 버무린다\n⑥ 부족한 간은 소금으로 조절하여 마무리한다", "notes": "너무 세게 섞으면 부서짐 → 살살 버무리기 중요\n김가루는 마지막\n*고소한 맛을 위해 참기름을 추가해도 좋음"}, {"name": "도라지오이무침c", "ingredients": "도라지/국산, 껍질제거(깐것) 10.31g\n마늘/껍질제거(깐것), 꼭지제거 0.52g\n오이 18.04g\n깨(참깨) 2.06g\n설탕(백설탕) 6.7g\n젓(까나리액젓) 1.03g\n참기름 1.03g\n매실청 1.03g\n고춧가루 2.06g\n소금(꽃소금) 0.52g", "method": "① 도라지는 껍질 제거 후 가늘게 찢어 소금으로 주물러 쓴맛을 제거한 뒤 세척하고 물기를 제거한다.\n\n② 오이는 세척 후 어슷 썰거나 채 썰어 준비한다.\n\n③ 오이에 소금을 넣어 가볍게 절인 후 물기를 제거한다.\n\n④ 고춧가루를 먼저 넣어 색을 입힌다.\n\n⑤ 도라지, 오이, 마늘을 넣는다.\n\n⑥ 설탕, 매실청, 까나리액젓을 넣어 간을 맞춘다.\n\n⑦ 참기름과 참깨를 넣고 고루 버무린다.\n※ 도라지는 쓴맛 제거가 중요하며, 미리 무칠 경우 수분이 생기므로 배식 직전에 버무린다.", "notes": ""}, {"name": "콩나물파채무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.54g\n콩나물 32.4g\n파(대파)/껍질제거(깐것) 1.1g\n파(대파)/채썬것(세절) 10.8g\n깨(참깨) 0.8g\n참기름 0.8g\n간장(양조간장) 1.1g\n간장(양조간장)/국산 1.1g\n고춧가루 0.27g\n소금(꽃소금) 0.54g", "method": "■ 전처리\n\n① 야채는 세척 후 소독하고 깨끗이 헹군다.\n② 마늘은 다지고, 대파는 송송 썬다.\n③ 대파채는 준비한다.\n\n■ 조리방법\n\n① 콩나물은 소금을 넣고 데친 후 식힌다.\n\n② 대파채는 물에 담가 매운맛을 제거한 후 물기를 제거한다.\n\n③ 콩나물, 마늘, 대파, 대파채, 참깨, 참기름, 간장, 고춧가루를 넣고 고루 버무린다.", "notes": ""}, {"name": "무생채c", "ingredients": "무(조선무)/껍질제거(깐것) 25.98g\n깨(참깨) 0.53g\n젓(까나리액젓) 1.91g\n참기름 0.53g\n고춧가루 1.06g\n소금(꽃소금) 0g", "method": "① 무는 껍질을 제거하고 가늘게 채 썬다.\n\n② 채 썬 무에 소금을 넣어 가볍게 절인 후 물기를 제거한다.\n\n③ 고춧가루를 넣어 색이 고루 들도록 먼저 버무린다.\n\n④ 까나리액젓을 넣어 감칠맛을 더한다.\n\n⑤ 참기름과 참깨를 넣고 고루 버무린다.\n\n⑥ 완성된 무생채를 적정량 배식한다.\n\n※ 미리 무쳐둘 경우 수분이 생기므로 배식 직전에 버무리는 것이 좋다.", "notes": ""}, {"name": "양배추샐러드/흑임자드레싱c", "ingredients": "당근/껍질제거(깐것) 7.71g\n양배추/껍질제거(깐것) 17.61g\n깨(검정깨(흑임자))/볶은것 0.55g\n과채주스(레몬과즙) 0.28g\n드레싱(참깨흑임자드레싱) 10g\n마요네즈/튜브포장 1.65g\n파인애플통조림/청크포장 0g", "method": "■ 전처리\n\n① 양배추는 깨끗이 세척 후 곱게 채썰기 한다\n② 당근도 같은 길이로 가늘게 채썰기 한다\n③ 채소는 찬물에 담가 아삭하게 한 후 물기를 제거한다\n\n■ 조리방법\n\n① 볼에 참깨흑임자드레싱, 마요네즈, 레몬즙을 넣고 잘 섞는다\n\n② 검정깨를 넣어 고소함을 더한다\n(기호에 따라 갈아서 사용 가능)\n\n③ 물기 제거한 양배추와 당근을 밧드에 담는다\n\n④ 배식 직전에 드레싱을 넣고 가볍게 버무린다", "notes": "드레싱은 배식 직전에 혼합 (수분 발생 방지)\n레몬즙은 과하지 않게 조절\n검정깨는 갈아서 사용 시 풍미 증가"}, {"name": "블루베리과일샐러드c", "ingredients": "감(단감)/친환경 0g\n멜론(머스크멜론)/친환경 5.5g\n바나나/일반 13.54g\n블루베리/냉동 13.21g\n사과/친환경 0g\n파인애플 11.01g\n시럽(아가베시럽) 2g\n발효유(호상요구르트)/무가당 10.46g\n크림(생크림) 3.85g\n탄산음료(사이다) 0.5g\n마요네즈/튜브포장 0g\n파인애플통조림/청크포장 8.26g", "method": "■ 전처리\n① 멜론은 먹기 좋은 크기로 깍둑썰기 한다.\n② 바나나는 너무 작지 않게 큼직하게 썰어 뭉개짐을 방지한다.\n③ 블루베리는 냉장 해동 후 물기를 제거하고, 절반은 갈고 절반은 그대로 사용한다.\n④ 파인애플 통조림은 체에 밭쳐 가볍게 물기만 제거한다.\n⑤ 발효유(요거트), 생크림, 시럽을 계량해 둔다.\n\n■ 조리방법\n\n① 볼에 발효유(요거트), 생크림, 시럽을 넣고 섞어 드레싱을 만든다.\n(※ 시럽은 당도 조절하며 사용)\n\n② 갈아둔 블루베리를 드레싱에 넣어 색과 맛을 낸다.\n\n③ 멜론, 바나나, 블루베리(알), 파인애플을 넣는다.\n\n④ 파인애플에서 나오는 국물을 포함하여 전체 농도를 보며 부드럽게 버무린다.\n\n⑤ 마지막에 사이다로 농도 조절하며 가볍게 섞는다.", "notes": "블루베리 냉장 해동 필수 (식감, 물기 안정화)\n바나나 버무릴 때 뭉개지지 않도록 너무 작게 썰지 말기\n블루베리 반은 갈기 + 반은 샐러드에 넣기\n파인애플 국물 활용 → 자연 단맛\n버무리면서 농도 조절"}, {"name": "차돌박이샐러드/유자소스c", "ingredients": "사과 9.28g\n양파/껍질제거(깐것) 2.58g\n참나물/친환경 11.01g\n육우(양지)/얇은슬라이스 36.08g\n설탕(황설탕) 2.06g\n참기름 1.03g\n차(유자차) 18.04g\n탄산음료(사이다) 5.67g\n고춧가루 0.52g\n발사믹글레이즈 3.61g\n소금(구운소금) 0g\n식초(사과식초) 2.06g", "method": "■ 전처리\n\n① 참나물은 먹기 좋은 길이로 절단한다.\n② 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 양파는 얇게 채 썰어 찬물에 담가 매운맛을 제거한 뒤 물기를 제거한다.\n④ 사과는 갈변되지 않도록 배식 직전에 채 썰거나 얇게 편 썬다.\n\n■ 유자소스\n\n① 유자차, 사이다, 설탕, 식초, 소금을 섞어 유자소스를 만든다.\n② 기본 간 후 필요 시 추가 간 조절한다.\n③ 차돌박이를 찍어 먹을 수 있도록 소스통 또는 배식용 용기에 따로 준비한다.\n\n■ 조리방법\n\n① 참나물, 양파, 사과에 유자차, 식초, 참기름, 소금을 넣고 가볍게 버무린다.\n② 팬 또는 철판을 충분히 예열한 뒤 차돌박이를 펼쳐 센 불에서 빠르게 굽는다.\n③ 차돌박이는 핏기가 없어지고 표면이 노릇해질 때까지 익힌다.\n④ 배식 용기에 참나물샐러드를 담고 그 위에 구운 차돌박이를 올린다.\n⑤ 발사믹글레이즈를 지그재그로 뿌려 마무리한다.\n⑥ 유자소스는 따로 배식하여 차돌박이를 찍어 먹을 수 있도록 제공한다.\n\n■ 배식 시 유의사항\n\n① 참나물은 숨이 쉽게 죽으므로 배식 시간을 고려하여 직전에 버무린다.\n② 차돌박이는 식으면 기름이 굳을 수 있으므로 따뜻하게 보온하여 배식한다.\n③ 유자소스는 따로 배식하여 참나물이 물러지는 것을 방지한다.", "notes": ""}, {"name": "올방개묵무침c", "ingredients": "당근/껍질제거(깐것) 2.75g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(실파)/껍질제거(깐것) 1.1g\n깨(참깨) 0.55g\n김가루/조미한것 4.4g\n묵(올방개묵) 37.42g\n참기름 1.1g", "method": "■ 전처리\n① 올방개묵은 이물 및 상태를 확인한 후 물기를 제거한다.\n② 당근과 실파는 이물 및 상태를 확인한다.\n③ 당근과 실파, 마늘은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n④ 당근은 채 썰고, 실파는 송송 썬다.\n⑤ 마늘은 다져서 준비한다.\n\n■ 조리방법\n① 올방개묵에 당근, 실파, 다진 마늘을 넣는다.\n② 김가루를 넣는다.\n③ 참기름을 충분히 넣어 고루 버무린다.\n④ 간장과 소금을 넣어 간을 맞춘다.\n\n■ 배식 및 주의사항\n① 묵이 부서지지 않도록 가볍게 버무린다.\n② 배식 직전에 무쳐 수분 발생을 최소화한다.", "notes": ""}, {"name": "무말랭이무침c", "ingredients": "김치(무말랭이김치) 27.52g", "method": "", "notes": ""}, {"name": "참나물들깨볶음c", "ingredients": "당근/껍질제거(깐것) 3.3g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 2.2g\n참나물 19.81g\n파(대파)/껍질제거(깐것) 1.1g\n깨(들깨)/볶은것, 간것(가루, 분말) 2.2g\n들기름 1g\n소금(꽃소금) 0.2g", "method": "■ 전처리\n① 참나물은 이물 및 상태를 확인한다.\n② 참나물, 양파, 당근, 대파, 마늘은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 참나물은 먹기 좋은 길이로 썬다.\n④ 양파와 당근은 채 썰고, 대파는 썰고 마늘은 다진다.\n\n■ 조리방법\n① 팬에 들기름을 두르고 마늘을 먼저 볶아 향을 낸다.\n② 양파와 당근을 넣고 중불에서 볶는다.\n③ 참나물을 넣고 빠르게 볶는다.\n④ 들깨가루와 소금을 넣어 고루 섞으며 볶는다.\n⑤ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 참나물은 오래 볶지 않도록 빠르게 조리한다.\n② 수분이 과다하게 생기지 않도록 불 조절에 유의한다.", "notes": ""}, {"name": "브로콜리흑임자무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n브로콜리 28.62g\n깨(검정깨(흑임자))/볶은것 1g\n설탕(백설탕) 1.1g\n드레싱(참깨흑임자드레싱) 9.36g", "method": "■ 전처리\n① 브로콜리는 이물 및 상태를 확인한다.\n② 브로콜리와 마늘은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 브로콜리는 한 입 크기로 나누어 데친 후 건져 물기를 제거한다.\n④ 마늘은 다져서 준비한다.\n\n■ 조리방법\n① 데친 브로콜리에 다진 마늘을 넣는다.\n② 참깨흑임자드레싱과 설탕을 넣어 고루 버무린다.\n③ 흑임자참깨를 거칠게 갈아 넣어 섞는다.\n\n■ 배식 및 주의사항\n① 배식 직전에 무쳐 신선도를 유지한다.\n② 수분이 많지 않도록 물기를 충분히 제거한다.", "notes": "흑임자깨를 너무 곱게 갈면 떡짐 + 색만 진해짐"}, {"name": "노각무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n오이(늙은오이(노각))/껍질제거(깐것) 25.32g\n파(쪽파)/껍질제거(깐것) 0.55g\n깨(참깨) 2.2g\n설탕(황설탕) 0.55g\n참기름 0.55g", "method": "① 노각은 세척 후 속을 제거하고 반달 모양으로 썬다\n② 소금을 약간 넣어 절인 후 물기를 꼭 짠다\n③ 마늘은 다지고, 쪽파는 송송 썬다\n④ 노각에 마늘, 쪽파, 설탕을 넣어 버무린다\n⑤ 참기름과 깨를 넣어 골고루 무친다", "notes": ""}, {"name": "청경채나물c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n청경채 25.32g\n파(쪽파) 1.1g\n깨(참깨) 1.1g\n설탕(백설탕) 1.1g\n참기름 0.55g\n간장(재래간장) 1.1g", "method": "■ 전처리\n\n① 청경채, 마늘, 쪽파는 모두 100~130ppm 농도로 소독 후, 음용수로 냄새가 나지 않을 때까지 헹군다.\n② 청경채는 밑동을 정리하고 먹기 좋은 크기로 절단한다.\n③ 마늘은 다지고, 쪽파는 송송 썬다.\n\n■ 조리방법\n\n① 청경채는 끓는 물에 데친 후 건져 물기를 제거한다.\n② 데친 청경채를 먹기 좋게 정리한다.\n③ 마늘, 간장, 설탕을 넣어 먼저 무친다.\n④ 참기름과 쪽파를 넣고 골고루 무친다.\n⑤ 마지막에 참깨를 뿌려 마무리한다.\n\n■ 참고사항\n무침류는 가열 후에도 재오염 방지를 위해 전처리 소독 적용\n청경채는 과도하게 데치지 않아 색감을 유지\n물기를 충분히 제거해야 양념이 잘 배임\n참기름은 마지막에 넣어 향을 살린다", "notes": ""}, {"name": "사과오이초무침c", "ingredients": "사과 19.26g\n오이 6.6g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n설탕(황설탕) 2.2g\n고춧가루 0.39g\n식초(사과식초) 1.98g", "method": "■ 전처리\n\n① 오이는 세척 후 반달썰기한다.\n\n② 사과는 세척 후 껍질째 굵게 채썬다.\n\n③ 채소와 과일은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n④ 오이는 소금을 넣어 살짝 절인 후 물기를 제거한다.\n\n⑤ 식초, 설탕, 고춧가루를 혼합하여 양념장을 만든다.\n\n■ 조리방법\n\n① 큰 볼 또는 무침솥에 절인 오이와 사과를 넣는다.\n\n② 준비한 양념장을 넣고 가볍게 버무린다.\n\n③ 통깨를 넣어 고루 섞는다.\n\n④ 기본 간 후 필요 시 추가 간 조절한다.\n\n⑤ 사과에서 수분이 나오지 않도록 배식 시간을 고려하여 배식 직전에 버무려 배식한다.\n\n*안맵게 고춧가루는 살짝!", "notes": ""}, {"name": "상추(오이)c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n상추 11.01g\n고추(오이고추, 아삭이고추) 2.75g\n오이 8.26g\n파(쪽파)/껍질제거(깐것) 0.55g\n깨(참깨) 0.55g\n설탕(황설탕) 1.1g\n참기름 0.55g\n고추장(영양강화(칼슘)) 1.65g\n된장 5.5g\n쌈장(혼합장) 7.71g\n마요네즈 1.65g", "method": "■ 전처리\n① 상추, 오이는\n“채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.”\n\n② 상추는 물기 제거 후 담는다.\n\n③ 오이는 길이 5~6cm, 두께 일정하게 스틱 형태로 절단한다.\n\n■ 작업 유의사항\n\n오이는 너무 얇지 않게 절단하여 수분 유출 및 물러짐 방지", "notes": ""}, {"name": "숙주나물무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.5g\n숙주나물 24g\n파(쪽파)/껍질제거(깐것) 0.3g\n깨(참깨) 0.3g\n참기름 0.6g", "method": "", "notes": ""}, {"name": "얼갈이된장무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n배추(얼갈이, 단배추) 25.87g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨) 0.55g\n젓(새우액젓) 0.99g\n참기름 0.55g\n고추장(영양강화(칼슘)) 1.1g\n된장 2.2g\n고춧가루 0.55g", "method": "■ 전처리\n① 얼갈이는 이물 및 상태를 확인한다.\n② 채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 끓는 물에 살짝 데친 후 건져 물기를 제거하고 3~4cm 길이로 썬다.\n\n■ 조리방법\n① 데친 얼갈이에 쪽파, 마늘, 된장, 고추장, 고춧가루, 참깨, 참기름을 넣는다.\n② 전체 재료를 고루 버무린다.\n③ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 배식 직전에 무쳐 색과 식감을 유지한다.", "notes": ""}, {"name": "오이무침c", "ingredients": "당근/껍질제거(깐것) 4.4g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 4.4g\n오이 17.61g\n파(대파)/껍질제거(깐것) 1g\n깨(참깨) 0.55g\n설탕(황설탕) 1.1g\n젓(멸치액젓) 0.55g\n참기름 0.55g\n간장(양조간장) 0g\n고춧가루 0.55g\n소금(꽃소금) 0.55g", "method": "① 오이는 깨끗이 세척 후 어슷 썰거나 반달썰기로 준비한다.\n\n② 양파와 당근은 채 썰고, 마늘은 다진다.\n\n③ 오이에 소금을 넣어 가볍게 절인 후 물기를 제거한다.\n\n④ 고춧가루를 먼저 넣어 색을 입힌다.\n\n⑤ 양파, 당근, 마늘을 넣는다.\n\n⑥ 멸치액젓과 설탕을 넣어 간을 맞춘다.\n\n⑦ 참기름과 참깨를 넣고 고루 버무린다.\n※ 미리 무칠 경우 수분이 생기므로 배식 직전에 버무리는 것이 좋다.", "notes": "수분관리가 핵심 절임 후 물기 제거가 포인트"}, {"name": "머위들깨나물c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.06g\n머위/삶은것 26.51g\n고추(붉은고추(홍고추)) 0g\n파(대파)/껍질제거(깐것) 1.06g\n깨(들깨)/볶은것, 간것(가루, 분말) 3.71g\n깨(참깨)/볶은것 2.12g\n참기름 2.12g", "method": "■ 조리 방법\n\n① 머윗대는 삶은 것을 사용하여 겉의 껍질을 제거하고 손질한다.\n\n② 찬물에 약 30분 정도 담가 쓴맛을 제거한 후 물기를 꼭 짜고 10cm 길이로 자른다.\n\n③ 대파는 어슷 썰고, 마늘은 곱게 다진다.\n\n④ 들깨가루에 물을 넣어 고루 풀어 들깨물을 준비한다.\n\n⑤ 솥에 들깨물을 붓고 소금으로 간한 뒤 머윗대를 넣어 볶는다.\n\n⑥ 중간에 대파와 다진 마늘을 넣고 고소한 맛이 나도록 충분히 볶는다.\n\n⑦ 마지막에 참기름과 참깨를 넣어 마무리한다.", "notes": "쓴맛 제거 + 들깨 농도 조절이 핵심"}, {"name": "참치스크램블에그c", "ingredients": "당근/껍질제거(깐것) 7.73g\n양파/껍질제거(깐것) 2.06g\n파(쪽파)/껍질제거(깐것) 1.03g\n달걀(전란) 51.55g\n해바라기유 0.06g\n우유 5.15g\n베이컨 0g\n황다랑어통조림 12.89g", "method": "■ 전처리\n① 양파와 쪽파는 이물 및 상태를 확인한다.\n② 양파는 다지고, 쪽파는 송송 썬다.\n③ 당근은 세척 후 다져서 준비한다.\n④ 참치는 체에 밭쳐 기름을 일부 제거한다.\n\n■ 조리방법\n① 액상란과 우유를 넣어 잘 혼합한다.\n② 팬에 기름을 두르고 양파와 당근을 먼저 볶는다.\n③ 참치를 넣고 함께 볶는다.\n④ 액상란을 넣어 약불에서 저어가며 부드럽게 익힌다.\n⑤ 마지막에 쪽파를 넣어 섞는다.\n\n■ 배식 및 주의사항\n① 달걀은 과도하게 익히지 않도록 부드럽게 조리한다.\n② 배식 시 따뜻한 상태를 유지한다.", "notes": ""}, {"name": "해물볶음우동c", "ingredients": "당근/껍질제거(깐것) 11.01g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 1.1g\n양파/껍질제거(깐것) 4.95g\n청경채/친환경 9.91g\n새우살(백새우)/냉동 7.58g\n갑오징어/말린것(건조), 솔방울채 0g\n오징어 9.1g\n우동(사누끼우동면) 68.79g\n참기름/외국산 2.02g\n간장 2.02g\n가쓰오우동장국 0.91g\n굴소스/볶음용 5.05g\n청주 0.99g", "method": "■ 전처리\n① 새우살은 해동 후 이물 및 상태를 확인하고 세척하여 물기를 제거한다.\n② 오징어는 이물 및 상태를 확인한 후 먹기 좋은 크기로 썬다.\n③ 청경채, 당근, 양파, 마늘, 생강은 세척하여 준비한다.\n④ 당근과 양파는 채 썰고, 청경채는 먹기 좋은 크기로 썬다.\n⑤ 마늘과 생강은 다진다.\n⑥ 우동면은 조리 직전에 포장을 제거한 후 끓는 물에 살짝 데친 뒤 찬물에 헹궈 물기를 충분히 제거한다.\n\n■ 조리방법\n① 솥 또는 팬에 기름을 두르고 마늘과 생강을 넣어 볶아 향을 낸다.\n② 새우살과 오징어를 넣고 볶으며 청주를 넣어 비린내를 제거한다.\n③ 당근과 양파를 넣어 함께 볶는다.\n④ 굴소스, 간장, 가쓰오우동장국을 넣어 간을 맞춘다.\n⑤ 청경채를 넣고 한 번 더 볶는다.\n⑥ 마지막에 우동면을 넣고 짧은 시간 빠르게 볶는다.\n⑦ 참기름을 넣어 마무리한다.\n\n■ 배식 및 주의사항\n① 우동면은 미리 삶아 두지 않으며, 삶은 후 방치 시 면이 불 수 있으므로 즉시 사용한다.\n② 면은 물기를 충분히 제거한 후 사용하여 소스가 묽어지지 않도록 한다.\n③ 해산물은 질겨지지 않도록 과도한 가열을 피한다.\n④ 배식 직전에 조리하여 면이 불지 않도록 한다.", "notes": ""}, {"name": "찹쌀콩멸치볶음c", "ingredients": "파(실파)/껍질제거(깐것) 1.1g\n멸치(작은멸치, 가이리)/말린것(건조) 7.15g\n찹쌀콩(대두에 찹쌀가루를 입힌것) 11.01g\n물엿(황물엿) 0g", "method": "", "notes": ""}, {"name": "시래기들깨볶음c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무시래기/데친것 25.32g\n파(실파)/껍질제거(깐것) 1.1g\n깨(들깨)/볶은것, 간것(가루, 분말) 2.2g\n들기름 0.55g\n해바라기유 0.06g\n간장(재래간장) 0.5g", "method": "", "notes": ""}, {"name": "제육볶음c", "ingredients": "당근/껍질제거(깐것) 5.5g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 8.26g\n양배추/껍질제거(깐것) 12.66g\n깻잎 1.65g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨) 0g\n돼지고기(뒷다리, 후지)/불고기용 67.69g\n돼지고기(앞다리, 전지)/불고기용 0g\n올리고당 2.2g\n참기름 0g\n간장(양조간장) 0g\n고추장(영양강화(칼슘)) 4.4g", "method": "■ 전처리\n① 당근, 양파, 양배추, 깻잎, 대파는 세척 후 먹기 좋은 크기로 자른다.\n② 마늘, 생강은 다지거나 갈아 준비한다.\n\n■ 조리방법\n① 솥에 돼지고기를 넣고 중불에서 먼저 볶아 수분이 나오고 핏기가 사라질 때까지 가열한다.\n② 마늘, 생강을 넣어 타지 않도록 볶아 향을 낸다.\n③ 당근, 양파, 양배추를 넣고 함께 볶아 채소의 숨이 죽을 때까지 가열한다.\n④ 고추장, 불고기양념, 올리고당을 넣고 고루 섞어 중불에서 볶는다.\n⑤ 재료에 양념이 충분히 배도록 저어가며 볶아 수분이 적당히 졸아들 때까지 가열한다.\n⑥ 마지막에 대파, 깻잎을 넣고 한 번 더 섞어 향을 더한다.\n⑦ 간을 확인하여 필요 시 추가 간을 맞춘다.\n\n■ 배식 고려\n배식 직전 한 번 더 뒤집어 양념이 고르게 묻도록 한다.\n수분이 과다하지 않도록 조절하여 배식 시 흐르지 않게 한다.", "notes": ""}, {"name": "버섯들깨볶음c", "ingredients": "당근/껍질제거(깐것) 3.3g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 3.3g\n느타리버섯 9.91g\n송이버섯 0g\n큰느타리버섯(새송이버섯) 9.91g\n파(쪽파)/껍질제거(깐것) 1.1g\n깨(들깨)/볶은것, 간것(가루, 분말) 2.2g\n들기름 1g\n간장(재래간장) 1g", "method": "버섯을 끓는 물에 넣고 살짝 데쳐 줍니다.\n흐르는 물에 씻어 체에 건져줍니다.\n물기를 꽉 짠 버섯을 다진마늘,국간장으로 밑간을 해줍니다.\n들기름에 버섯을 볶다가 당근 양파를 넣어주고 쪽파를 넣어 살짝 볶아줍니다.\n들깨가루를 넣어 뭉치지 않도록 잘 섞이도록 볶아줍니다.", "notes": ""}, {"name": "돌자반c", "ingredients": "김자반/조미한것 15.13g", "method": "", "notes": ""}, {"name": "콩나물불고기c", "ingredients": "당근/껍질제거(깐것) 2.2g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 6.6g\n시소 2.2g\n콩나물 19.26g\n깻잎 4.4g\n파(대파)/껍질제거(깐것) 1.65g\n돼지고기(뒷다리, 후지) 33.02g\n돼지고기(앞다리, 전지) 33.02g\n설탕(황설탕) 1.65g\n떡볶이떡 13.76g\n간장(양조간장) 1.1g\n고추장(영양강화(칼슘)) 4.4g\n고춧가루 0.55g\n맛술 1.98g\n후추 0g", "method": "1. 고추장:고춧가루:미림:간장=1:1:1:1, 설탕, 다진마늘, 후추약간으로 양념장만들고\n2. 물따로 넣지 말고, 양념장 잘 졸여서 사용하기(콩나물때문)\n3. 양념장 다 넣지 말고 간 봐가면서 넣기\n4. 필요에 따라 참기름 추가\n깻잎은 마지막즈음에 넣기\n\n전지 대패 얇게 준비", "notes": ""}, {"name": "고사리들깨나물c", "ingredients": "당근/껍질제거(깐것) 2.75g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 4.95g\n고사리/삶은것 19.81g\n깨(들깨)/볶은것, 간것(가루, 분말) 2.2g\n들기름 0.55g\n소금(꽃소금) 0g", "method": "", "notes": ""}, {"name": "제육두반장볶음c", "ingredients": "당근/껍질제거(깐것) 5.15g\n마늘/껍질제거(깐것), 꼭지제거 0.52g\n생강/국산, 껍질제거(깐것) 0.52g\n양파/껍질제거(깐것) 8.25g\n양배추/껍질제거(깐것) 13g\n깻잎 2.06g\n파(대파)/껍질제거(깐것) 1.03g\n깨(참깨) 0g\n돼지고기(앞다리, 전지)/불고기용 61.86g\n물엿(황물엿) 10.31g\n떡볶이떡 25.26g\n참기름 0g\n간장(양조간장) 0g\n고추장(영양강화(칼슘)) 3.61g\n두반장소스 4.12g\n파인애플통조림 6.19g", "method": "", "notes": ""}, {"name": "사과소스미트볼c", "ingredients": "사과 7.15g\n미트볼(돼지고기미트볼) 38.53g\n소시지(칼집비엔나) 33.02g", "method": "미트볼 100도 20분 중탕\n깍둑썰기한 사과 미트볼 소스와 함께 버무리기\n\n소시지는 중탕해서 배식 시 올려주기", "notes": ""}, {"name": "불고기낙지볶음c", "ingredients": "당근/껍질제거(깐것) 4.4g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 9.36g\n느타리버섯 12.11g\n양배추 7.15g\n양배추/껍질제거(깐것) 7.15g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨) 0.13g\n새우 0g\n낙지/채썬것(세절) 30.27g\n육우(등심) 35.77g\n물엿(황물엿) 2.75g\n설탕(황설탕) 1.98g\n올리고당 3.3g\n떡볶이떡 5.5g\n당면(칼슘당면) 13.21g\n참기름 0.66g\n콩기름(대두유) 0g\n간장(양조간장) 2.75g\n고추장(영양강화(칼슘)) 4.4g\n고춧가루 0.55g\n맛술 0.99g\n후추 0.01g\n파인애플통조림 1.98g", "method": "■ 전처리\n\n① 낙지는 세척 후 먹기 좋은 크기로 절단한다\n② 소고기(등심)는 얇게 썬다\n③ 분모자는 세척 후 길면 절단하고 끓는 물에 데쳐 준비한다\n④ 양파, 양배추는 채썰고 당근은 얇게 썬다\n⑤ 느타리버섯은 찢는다\n⑥ 대파는 송송 썰고 마늘은 다진다\n⑦ 파인애플은 잘게 절단한다\n\n■ 양념\n간장, 고추장, 고춧가루\n설탕, 올리고당\n맛술, 다진 마늘\n\n→ 전체 혼합 후 1/3 + 2/3로 분할 사용\n\n■ 조리방법\n\n① 소고기에 양념장 1/3을 넣어 미리 버무린다\n\n② 팬에 콩기름을 두르고 대파를 넣어 파기름을 낸다\n\n③ 밑간한 소고기를 먼저 볶아 완전히 익힌 후 따로 보관\n\n④ 낙지는 끓는 물에 살짝 데쳐 물기를 제거한다\n\n⑤ 팬에 채소(양파 → 당근 → 양배추 → 버섯)를 넣고 볶는다\n\n⑥ 데친 낙지 + 남은 양념장(2/3)을 넣어 채소와 함께 버무린다\n\n⑦ 볶아둔 소고기를 다시 넣고 함께 볶는다\n\n⑧ 데친 분모자를 넣고 골고루 섞어 마무리 볶기\n\n⑨ 파인애플 투입 후 가볍게 섞는다\n\n⑩ 참기름, 후추, 참깨 넣어 마무리\n\n■ 조리 포인트\n고기 선양념 → 간 배임 + 잡내 제거 + 작업 효율↑\n낙지는 따로 데쳐 사용 → 수분 억제 / 식감 유지\n채소 + 양념 먼저 → 전체 간 균일화\n분모자는 마지막 → 퍼짐 방지 필수\n전체 공정은 강불·단시간 유지\n\nhttp://www.youtube.com/watch?v=ifF2sA6cNaQ", "notes": "파인애플 넣으면 좋은 점\n고기 연육 작용 → 소고기 부드러워짐\n단맛 추가 → 학생 입맛에 잘 맞음\n매운맛 완화 → 전체 맛이 부드러워짐"}, {"name": "스크램블에그c", "ingredients": "당근/껍질제거(깐것) 5.3g\n파슬리/말린것(건조) 0.05g\n파(쪽파)/껍질제거(깐것) 1.06g\n달걀(전란) 54.08g\n해바라기유 0g\n치즈(체다치즈) 10.6g\n옥수수통조림 13.79g", "method": "", "notes": ""}, {"name": "카레감자채볶음c", "ingredients": "당근/껍질제거(깐것) 8.81g\n양파/껍질제거(깐것) 7.71g\n감자/껍질제거(깐것) 42.93g\n피망(청피망) 1.65g\n피망(홍피망) 1.65g\n분말(카레분말)/순한맛 1.1g\n소금(꽃소금) 1.1g\n후추 0g", "method": "① 감자, 당근, 양파, 피망을 세척한다\n② 감자와 당근은 채썰고, 양파와 피망은 얇게 절단한다\n③ 모든 재료에 식용유, 카레분말, 소금, 후추를 넣어 골고루 버무린다\n④ 오븐 팬에 겹치지 않게 펼쳐 담는다\n⑤ 오븐 180℃에서 약 15~20분간 익힌다 (오븐 온도 및 시간은 학교 여건에 따라 조절)\n⑥ 중간에 한 번 뒤집어 고르게 익힌다\n⑦ 감자가 충분히 익으면 꺼내어 배식한다", "notes": ""}, {"name": "심쿵햄계란전c", "ingredients": "파(쪽파)/껍질제거(깐것) 2g\n달걀(전란) 20g\n돼지고기햄/식품첨가물 미첨가, 슬라이스 64g", "method": "선진 콩닥콩닥심쿵햄 28g 돼지고기(95.17%) 또는 동급 이상\n\n■ 조리방법\n\n① 심쿵햄은 포장 상태를 확인한 후 중탕으로 충분히 데운다.\n\n② 계란은 풀어 계란물을 준비하고, 쪽파는 chop 처리한다.\n\n③ 코팅된 오븐팬에 계란물 420g을 고르게 붓는다.\n※ 오븐팬 1판 기준: 계란 60g 7개 분량\n\n④ 계란물 위에 심쿵햄을 3줄×7줄, 총 21개씩 간격을 맞춰 올린다.\n\n⑤ 굽기 전 쪽파를 위에 골고루 뿌린다.\n\n⑥ 콤비스팀 오븐 습도 50~60%, 160~165℃로 설정하여 15분 내외 관찰조리한다.\n\n⑦ 계란물이 완전히 익고 햄이 고정되면 꺼내어 배식 크기에 맞게 정리한다.\n\n⑧ 배식 시 햄 모양이 흐트러지지 않도록 팬에서 조심히 분리하여 제공한다.", "notes": ""}, {"name": "두부스테이크c", "ingredients": "당근/껍질제거(깐것) 7g\n양파/껍질제거(깐것) 10g\n양송이버섯 7g\n호박(쥬키니(서양호박)) 10g\n달걀 8g\n두부(칼슘두부) 70g\n부침가루 5g\n전분(감자전분(칼슘강화)) 2g\n해바라기유 0.1g\n데미글라스소스 10g", "method": "두부는 물기를 쫙 빼고 준비해주세요. (으깨기) 다진 야채들과 부침가루,녹말가루, 달걀을 넣고 고루 섞어줍니다.", "notes": ""}, {"name": "더블함박c", "ingredients": "양파/껍질제거(깐것) 4.4g\n양송이버섯 4.4g\n스테이크(햄버그스테이크) 100g", "method": "참조은 수랏간더블함박 100g + 소스지원 돼지고기(국산)57%, 소고기(국산), 양파(국내산) 또는 동급 이상\n\n① 양파는 채썰고, 양송이버섯은 편썰기 한다.\n② 컨벡션 오븐 180도로 예열 후, 함박스테이크를 넣어 15분간 관찰 조리한다.\n③ 팬에 양파와 양송이버섯을 먼저 볶는다.\n④ 동봉된 소스를 넣고 함께 끓여 소스를 완성한다.\n⑤ 익힌 함박스테이크 위에 소스를 끼얹어 제공한다.", "notes": ""}, {"name": "새우튀김c", "ingredients": "해바라기유 0.06g\n깐쇼칠리소스 10g\n튀김(왕새우튀김) 44g", "method": "", "notes": ""}, {"name": "뿌링감자튀김c", "ingredients": "해바라기유 0.06g\n튀김(감자튀김(후렌치후라이)) 36.32g", "method": "spc 심쿵퐁당 하트볼 감자튀김+어니언시즈닝 또는 동급 이상\n\n오븐 180도 7-8분 관찰조리\n초등기준 인당 3-5개", "notes": ""}, {"name": "닭다리튀김c", "ingredients": "해바라기유 0.22g\n튀김(닭다리튀김) 99.06g", "method": "싱싱플러스 오븐 트리 북채 후라이드 북채(70%), 카놀라유물결무늬 파우더 입힌 것, 1등급 또는 동급 이상\n\n① 오븐을 180도로 예열한다.\n② 오븐팬에 재료를 겹치지 않게 펼쳐 놓는다.\n③ 예열된 오븐에서 180도 기준 약 15분 내외로 관찰하며 굽는다.\n→ 중간에 색 상태 확인하여 타지 않도록 조절\n⑤ 배식 직전에 뿌링클 가루를 고루 뿌려 제공한다.", "notes": ""}, {"name": "치킨마요덮밥c", "ingredients": "멥쌀(현미) 41.24g\n마늘/껍질제거(깐것), 꼭지제거 1.03g\n파(쪽파)/껍질제거(깐것) 0.52g\n깨(참깨) 0.52g\n김가루 4.12g\n달걀(전란) 25.77g\n영양강화제(채소칼슘) 7.22g\n물엿(황물엿) 5.15g\n설탕(황설탕) 1.03g\n해바라기유 0.52g\n간장(양조간장) 0g\n굴소스 0g\n데리야끼소스 11g\n마요네즈(유정란) 11g\n맛술 2.06g\n팝콘치킨 50g", "method": "마요네즈, 굴소스, 간장, 마늘, 설탕, 꿀, 참깨, 물엿을 넣고 소스 만듦\n계란은 스크램블 에그로 조리", "notes": ""}, {"name": "닭꼬치튀김c", "ingredients": "튀김가루 7.73g\n해바라기유 2.06g\n닭꼬치/냉장 69.59g", "method": "(파우더1 : 물1.7)물반죽 후 175~180도에서 노릇하게 튀겨낸다.\n염지 되어있어서 밑간X, 파우더에 양념 다 되어있습니다.\n튀김가루는 추가로 더 사용해서 튀김 양 늘리기", "notes": ""}, {"name": "군만두c", "ingredients": "해바라기유 0.06g\n만두(칼슘강화잡채만두) 76.5g", "method": "우리쌀 속이꽉찬호떡 군만두 50g, 바르미 또는 동급 이상", "notes": ""}, {"name": "치즈핫도그c", "ingredients": "핫도그/냉동 85g", "method": "바르미 명랑시대모짜렐라인더핫도그 85g  또는 동급 이상", "notes": ""}, {"name": "찹쌀김부각c", "ingredients": "부각(다시마부각) 20g", "method": "한옥마을 찹쌀 김부각 김(국내산)63% 또는 동급 이상", "notes": ""}, {"name": "카다이프새우튀김c", "ingredients": "튀김(새우튀김) 54g", "method": "① 튀김 조리 시 170℃에서 약 10분간 조리한다.\n② 오븐 조리 시 기름을 바른 후 200℃에서 약 15분간 관찰조리한다. (타공팬 추천)", "notes": ""}, {"name": "춘권c", "ingredients": "스위트칠리소스 15.38g\n춘권(채소춘권) 60g", "method": "야채춘권 4개씩", "notes": ""}, {"name": "야채튀김c", "ingredients": "해바라기유 0.53g\n튀김(채소튀김) 62.04g", "method": "튀김조리: 별도의 해동 없이 165-170 끓는 기름에 제품을 넣고 3-4분간 튀기기\n오븐조리: 별도의 해동 없이 150도 예열 후 12분간 관찰조리\n배식 중 눅눅해지지 않게 주의\n\n하이포크 K-수제야채튀김 58g 고구마31.88%, 당근22.5%, 돼지고기 국내산 또는 동급 이상\n알레르기 5.6.10.13.16 + 바질", "notes": ""}, {"name": "플라워왕새우튀김c", "ingredients": "해바라기유 0.11g\n잠발라야(잠발라)소스 11.01g\n튀김(감자말이새우튀김) 50g", "method": "원플러스원 플라워 왕새우튀김 50g 새우 베트남 50%, 덴뿌라 반죽, 블랙타이거새우 또는 동급 이상\n원플러스원 잠발라야순한소스 또는 동급 이상", "notes": ""}, {"name": "크런치오징어까스c", "ingredients": "양파/껍질제거(깐것) 9.91g\n양배추/껍질제거(깐것) 19.81g\n물엿(황물엿) 9.91g\n해바라기유 0.55g\n피칸테소스 10g\n튀김(오징어튀김) 70.45g", "method": "src 크런치 청파래 오징어까스 80g 오징어 21.56%[외국산(칠레,페루)] 또는 동급 이상\nsrc 피칸테소스\n\n1. 크런치 청파래오징어까스를 170°C 5~7분 튀겨준다.\n2. 양배추, 양파는 채썰어서 식용유에 숨이 죽을 때까지 볶아준다.\n   (피칸테 소스 넣기 전에 야채가 다 익을때까지 볶아야 함)\n3. 2에 피칸테소스, 물엿을 넣고 걸쭉해지도록 볶아준다.\n   (야채에서 나온 수분을 줄여주세요)\n4. 청파래오징어까스에 볶은 야채를 올려 완성한다.", "notes": ""}, {"name": "치토스치즈볼c", "ingredients": "채소치즈볼 41.28g", "method": "바른웰 치토스시즈닝+바삭쫀득퐁듀치즈볼(오븐) 25g 증정 또는 동급 이상", "notes": ""}, {"name": "현미크런치탕수강정c", "ingredients": "탕수육(두부탕수육) 67.14g", "method": "튀김 170도 4-5분\n\n배식시 끼얹어주거나 찍어주기\n버무려서 주면 눅눅해질 수 있음", "notes": ""}, {"name": "치킨까스/소스(랜치)c", "ingredients": "파슬리 0.15g\n해바라기유 3.82g\n드레싱(샐러드드레싱) 11.01g\n후추 0g\n치킨가스 80g\n파인애플통조림 0g", "method": "", "notes": ""}, {"name": "버터갈릭순살치킨c", "ingredients": "고추순살치킨 80.9g", "method": "청정원 버터갈릭순살치킨 25g 닭고기 41.19%(가슴살/국산) 오븐용 또는 동급 이상\n\n① 예열된 오븐에 170~180℃로 설정한다\n② 11~13분간 관찰하며 조리한다.", "notes": ""}, {"name": "삼겹살오븐구이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 8g\n파(대파)/껍질제거(깐것) 1.1g\n돼지고기(뒷다리살) 0g\n돼지고기(삼겹살)/구이용 38.53g\n돼지고기(앞다리, 전지)/슬라이스 33.02g\n참기름/외국산 0g\n된장 0g\n소금(꽃소금) 0g\n후추 0g", "method": "■ 전처리\n\n① 마늘은 다지고, 양파는 채썰기 한다\n② 대파는 어슷썰기 한다\n③ 모든 채소는 세척 → 소독 → 헹굼 후 사용한다\n\n■ 조리방법\n\n① 삼겹살에 소금, 후추로 밑간을 한다\n② 팬 또는 볼에 삼겹살, 마늘, 양파를 넣고 골고루 버무린다\n③ 오븐 팬에 겹치지 않게 펼쳐 담고 식용유를 살짝 코팅한다\n\n④ 예열된 오븐에 구워준다\n→ 기름을 빼고 겉면을 익히는 단계 (완전 익히는 단계 아님)\n⑤ 중간에 뒤집어주며 추가로 더 구워 속까지 충분히 익힌다 (관찰 조리)\n※ 오븐마다 화력이 다르므로 첫 판 테스트를 반드시 실시한다\n\n⑥ 마지막에 대파를 넣고 2~3분 정도 마무리 구이한다", "notes": ""}, {"name": "LA갈비구이c", "ingredients": "사과/친환경 6.6g\n마늘/껍질제거(깐것), 꼭지제거 4.4g\n양파/껍질제거(깐것) 9.91g\n파(대파)/껍질제거(깐것) 3.3g\n깨(참깨) 0.55g\n돼지고기(갈비)/구이용 34.67g\n돼지고기(등심)/구이용 33.02g\n설탕(황설탕) 1.1g\n떡볶이떡 13.76g\n참기름/외국산 0.55g\n해바라기유 0.06g\n매실농축액/국산 1.1g\n간장(양조간장) 0.55g\n돼지갈비양념 9.91g\n소주 1.1g", "method": "■ 전처리\n\n① 돼지갈비는 찬물에 담가 핏물을 제거한다\n② 끓는 물에 살짝 데쳐 불순물을 제거한 후 체에 받쳐 둔다\n③ 돼지등심은 핏물을 제거하고 먹기 좋은 크기로 절단한다\n④ 떡은 미리 불리거나 데쳐 준비한다\n⑤ 양파는 0.5cm 두께로 채썰고, 사과는 갈아서 준비한다\n⑥ 마늘은 다진마늘로 준비한다\n\n■ 양념 및 숙성\n\n① 완제양념에 간장, 설탕, 물엿, 매실청을 넣어 혼합한다\n\n② 사과, 양파(1/3), 마늘(70%)을 넣어 양념장을 완성한다\n\n③ 갈비를 넣고 3시간 이상 숙성한다 (전날 작업 권장)\n\n④ 등심은 양념 일부에 물 또는 육수를 섞어 간을 낮춘 후 1시간 이내로 숙성한다\n\n■ 조리 방법\n\n① 볶음솥에 식용유를 소량 두른다\n\n② 갈비를 나누어 넣고 센불에서 굽듯이 볶아 겉면을 먼저 익힌다\n\n③ 갈비 겉면이 익으면 양념을 넣고 볶는다\n\n④ 중불로 줄여 국물이 자작해졌다가 끈적해질 때까지 졸인다\n\n⑤ 떡과 양파(나머지)를 넣고 함께 볶는다\n\n⑥ 등심은 별도 솥 또는 공간에서 센불로 짧게 볶는다\n\n⑦ 갈비와 등심을 합친 후 남은 마늘을 넣고 한 번 더 볶는다\n\n⑧ 마지막에 참기름과 깨를 넣어 마무리한다", "notes": "■ 조리 시 주의사항\n\t•\t처음부터 양념을 넣지 않도록 한다 (찜이 되버림)\n\t•\t물을 추가하지 않도록 하며, 양념으로만 졸여 조리한다\n\t•\t등심은 반드시 별도로 조리 후 마지막에 혼합한다\n\t•\t완제양념을 그대로 사용할 경우 간이 강해질 수 있음"}, {"name": "닭봉, 윙 오븐구이c", "ingredients": "파슬리/말린것(건조) 0.2g\n닭고기(닭날개)/국산 30g\n닭고기(봉)/국산 40g\n소금(꽃소금) 1g\n후추 1g", "method": "① 수분을 제거 후 닭봉·닭날개에 쌀파우더를 고루 묻힌다.\n② 팬 또는 볼에 담아 식용유를 가볍게 코팅하듯 버무린다.\n③ 오븐 팬에 겹치지 않게 펼쳐 담는다.\n④ 오븐 180℃에서 7~8분간 관찰 조리한다.\n⑤ 중간에 한 번 뒤집어 골고루 노릇하게 익히며, 발생한 육즙을 제거한다.\n⑥ 추가로 오븐에 5~7분간 관찰 조리한다.\n⑦ 중심온도 75℃ 이상 확인 후 배식한다.\n\n<팁>\n쌀파우더는 너무 두껍지 않게 → 얇고 바삭하게 코팅\n유분 코팅이 있어야 → 튀김처럼 바삭한 식감 유지\n중간 육즙 제거 → 눅눅함 방지 및 바삭함 향상", "notes": ""}, {"name": "새우살멘보샤c", "ingredients": "해바라기유 0.06g\n완자(새우완자) 53g", "method": "src 새우살멘보샤 50g+소스지원 또는 동급 이상\n\n① 오븐을 180도로 충분히 예열한다.\n② 팬에 식재료를 겹치지 않게 펼쳐 담는다.\n③ 180도에서 약 12분간 굽되, 중간에 상태를 확인하며 관찰조리한다.\n④ 색이 노릇해지고 내부까지 충분히 익었는지 확인 후 꺼낸다.", "notes": ""}, {"name": "파파크래커치킨c", "ingredients": "치킨가스(치즈치킨가스) 63g", "method": "자연품은 파파크래커 치킨 세트(오븐용 라이스콘칩파우더) 뼈없는 사이(다리살) 60g 또는 동급 이상\n\n■ 조리방법\n① 오븐은 230℃에서 10분 이상 충분히 예열한다.\n② 닭고기에 파우더를 골고루 묻혀 코팅팬(또는 오븐팬)에 겹치지 않게 배열한다.\n③ 예열된 오븐에 넣어 230℃에서 20~25분간 굽는다.\n④ 중간에 한 번 뒤집어 색이 고르게 나도록 굽는다.\n⑤ 구워진 닭고기에 소스를 버무린다.\n⑥ 배식 직전에 파채 크래커(대파튀김)를 뿌려 제공한다.", "notes": ""}, {"name": "연어데리야끼구이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 6.05g\n연어살/구이용, 껍질제거(깐것) 64.06g\n올리브유 1.65g\n버터 2.2g\n데리야끼소스 11.01g\n소금(꽃소금) 0g\n후추 0g\n청주 1.1g", "method": "① 연어는 냉장 해동 후 흐르는 물에 살짝만 세척한다.\n\n② 소금, 후추, 청주로 밑간한 뒤 올리브유를 바르고 1차로 굽는다.\n\n③ 올리브유에 버터를 녹인 후 간마늘, 간양파, 데리야끼소스를 넣고 잘 섞이도록 끓여 소스를 만든다.\n\n④ 연어에 ③의 소스를 바른 후 2차로 굽는다.\n\n(예열 250℃ → 200℃ → 180℃ 약 20분)", "notes": ""}, {"name": "활짝핀떡갈비c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1g\n양파/껍질제거(깐것) 3.3g\n스테이크소스 8.26g\n떡갈비/매운맛 59.44g", "method": "선진 활짝핀떡갈비 50g(돼지고기: 갈비살) + 모짜렐라 보코치니 5g +소스 지원 또는 동급 이상\n\n■ 전처리\n① 양파, 마늘은 잘게 다져 준비한다.\n\n■ 조리방법\n① 떡갈비는 해동 후 겹치지 않게 코팅 오븐팬에 배열한다.\n② 모짜렐라 보코치니는 떡갈비 가운데 부분에 하나씩 조심스럽게 올린다.\n③ 혹시 치즈가 굴러떨어질 우려가 있을 경우(거의 그럴 일 없음), 떡갈비 가운데에 마요네즈를 아주 소량 바른 후 치즈를 올린다.\n④ 콤비스팀 오븐 180℃에서 8~10분간 관찰조리한다.\n⑤ 솥 또는 팬에 소스를 넣고 다진 양파와 다진마늘을 함께 넣어 약불로 끓인다.\n⑥ 양파가 충분히 익어 단맛이 나고 마늘 향이 어우러지면 불을 줄여 보온한다.\n⑦ 떡갈비가 충분히 익고 치즈가 살짝 녹으면서 납작하고 노릇해지면 꺼낸다.\n⑧ 배식 직전 떡갈비 위 또는 아래에 양파 소스를 곁들여 제공한다.\n⑨ 배식 시 치즈가 떨어지지 않도록 집게 사용에 주의하여 제공한다.\n\n■ 조리 시 유의사항\n떡갈비는 겹치지 않게 배열한다.\n치즈는 가운데에 올려 꽃모양이 잘 보이도록 한다.\n오븐 조리 중 치즈가 과하게 녹아 흘러내리지 않도록 관찰조리한다.\n다진 양파와 다진마늘은 충분히 끓여 매운맛이 남지 않도록 한다.\n소스는 꽃모양을 가리지 않게 배식", "notes": ""}, {"name": "햄구이c", "ingredients": "해바라기유 0.06g\n허니머스터드소스 8g\n돼지고기햄(등심) 60g", "method": "오븐에 굽고 뒤집어서 한번 더 굽기(너무 세게x)", "notes": ""}, {"name": "떡갈비c", "ingredients": "당근/껍질제거(깐것) 3.85g\n마늘/껍질제거(깐것), 꼭지제거 3.3g\n양파/껍질제거(깐것) 7.15g\n파(대파)/껍질제거(깐것) 1.1g\n돼지고기(뒷다리, 후지)/다진것 52.83g\n한우(목심, 장정)/다진것 5.5g\n물엿(황물엿) 1.06g\n설탕(황설탕) 1.06g\n떡볶이떡(구슬떡볶이떡) 16.51g\n빵가루(건식빵가루) 1.65g\n참기름 0.83g\n매실농축액/국산 0.53g\n간장(양조간장) 1.06g\n굴소스 2.2g\n스테이크소스 12.11g\n후추 0.08g\n소주 1.5g", "method": "■ 전처리\n① 돼지고기와 쇠고기는 다짐육 상태로 입고한다.\n② 양파, 당근, 대파는 곱게 다지고 마늘은 다진다.\n③ 구슬떡볶이떡은 냉동 상태로 절단기에 내려 잘게 다져 준비한다.\n\n■ 조리방법\n① 다짐육에 다진 채소, 다진 떡, 빵가루를 넣는다.\n② 간장, 설탕, 물엿, 매실농축액, 굴소스, 참기름, 후추와 함께 잡내 제거용 소주를 넣어 고루 치대어 점성이 생기도록 반죽한다.\n※ 빵가루는 반죽 결착력 및 수분 유지 목적이며, 기본 간 후 필요 시 마지막에 간을 확인하여 맞춘다.\n③ 반죽을 팬 또는 호텔팬에 일정 두께로 고르게 펼쳐 담는다.\n④ (선택) 마늘을 편으로 썰어 팬에 노릇하게 구운 후 떡갈비 위에 올린다.\n⑤ 콤비오븐 또는 오븐 180~190℃에서 속까지 완전히 익도록 관찰조리한다.\n⑥ 구운 후 일정 크기로 네모나게 절단한다.\n⑦ 스테이크소스는 배식 시 따로 준비한다.\n⑧ 배식 시 떡갈비 위에 소스를 얹어 제공한다.", "notes": ""}, {"name": "콘버터오븐구이c", "ingredients": "양파/껍질제거(깐것) 10.46g\n피망(청피망) 1.65g\n피망(홍피망) 1.65g\n설탕(황설탕) 0g\n파스타(마카로니) 3g\n게맛살(영양강화) 9.36g\n버터 2.2g\n치즈(모짜렐라치즈) 23.12g\n마요네즈(유정란) 11.01g\n햄(쵸핑햄(4mm)) 6.6g\n옥수수통조림 27.52g", "method": "■ 전처리\n① 옥수수콘은 체에 밭쳐 물기를 제거한다.\n② 양파, 홍피망, 청피망은 다져서 준비한다.\n③ 쵸핑햄은 그대로 사용하고, 게맛살은 먹기 좋은 크기로 썬다.\n\n■ 조리방법\n① 옥수수콘, 양파, 홍피망, 청피망, 쵸핑햄, 게맛살, 마요네즈, 버터, 설탕을 넣고 고루 섞는다.\n② 치즈를 넣어 다시 한 번 고루 혼합한다.\n③ 오븐팬에 담아 평평하게 펼친다.\n④ 오븐(건열) 180℃에서 10~15분간 굽는다. (관찰조리)\n⑤ 치즈가 녹고 표면이 노릇해지면 마무리한다.\n\n■ 배식 및 주의사항\n① 치즈가 굳기 전에 빠르게 배식한다.\n② 배식 시 따뜻한 상태를 유지한다.", "notes": ""}, {"name": "숯불닭꼬치c", "ingredients": "닭꼬치 73.17g", "method": "자담선 친환경 1등급 닭다리살 화이트 숯불닭꼬치 트러플향 67g 숯불비베큐,허니트러플소스 포함 또는 동급 이상\n\n① 200도 예열된 오븐에 160도에서 15~20분간 1차 관찰조리한다.\n② 숯불바베큐소스를 바른 후 오븐에 2~3분간 2차 관찰조리한다.\n③ 배식 전 허니트러플 소스를 뿌린 후 배식한다.", "notes": ""}, {"name": "가자미살버터구이c", "ingredients": "레몬 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n파슬리/말린것(건조) 0g\n가자미 69.9g\n밀가루 7.15g\n해바라기유 0.11g\n버터 3.85g\n소금(꽃소금) 0.55g\n후추 0g\n청주 2.2g", "method": "■ 전처리\n① 레몬과 생강은 세척 후 즙을 낸다.\n② 가자미살은 해동 후 물기를 충분히 제거하고 청주를 넣어 비린내를 제거한다.\n③ 가자미살에 소금, 후추, 레몬즙으로 밑간한다.\n\n■ 조리방법\n① 코팅팬에 식용유를 고루 바른다.\n② 밑간한 가자미살에 튀김가루를 고루 묻힌다.\n③ 오븐팬에 가자미살을 겹치지 않게 배열한다.\n④ 오븐(컨벡션) 195℃에서 20분간 굽는다. (관찰조리)\n⑤ 조리 중간에 뒤집고 위치를 바꿔 색이 고르게 나도록 한다.\n⑥ 버터를 중탕하여 녹인 후 후추, 파슬리 가루를 넣어 버터소스를 만든다.\n⑦ 구워낸 가자미살에 버터소스를 바른다.\n⑧ 오븐(컨벡션) 195℃에서 5분간 추가로 조리하여 버터가 스며들도록 한다. (관찰조리)\n\n■ 배식 및 주의사항\n① 수분이 남지 않도록 충분히 익혀 바삭한 식감을 유지한다.\n② 배식 시 따뜻한 상태를 유지한다.", "notes": ""}, {"name": "장어꿔바강정c", "ingredients": "붕장어살/냉동 64g\n조랭이떡 10g", "method": "델리쿡 오븐에굽는통장어 꿔바강정 약 21.2g 활장어(국산,통영산)71% + 직화데리야끼소스 또는 동급 이상\n\n■ 조리 방법\n\n① 오븐을 180~190℃로 충분히 예열한다\n\n② 팬에 장어를 겹치지 않게 올린다\n\n③ 예열된 오븐에서 10~15분간 건열 조리하되, 색과 익힘 상태를 보며 관찰 조리한다\n→ 튀김 조리 시 더욱 바삭하고 고소한 식감 구현 가능\n\n④ 구워진 장어에 조랭이떡과 소스를 넣고 골고루 버무린다\n\n⑤ 배식 직전에 혼합하여 제공한다", "notes": ""}, {"name": "훈제오리/쌈무c", "ingredients": "오리고기/불고기용 170g\n드레싱(허니머스터드드레싱) 0g", "method": "청정원 나주배 숙성훈제오리슬라이스+머스타드 포함+쌈무 증정 오리고기 국산 91.22% 또는 동급이상\n\n오븐 습 130도 4-5분\n중탕 끓는물 10~12분", "notes": ""}, {"name": "볶음김치c", "ingredients": "양파/껍질제거(깐것) 11.01g\n설탕(황설탕) 3.3g\n들기름 0g\n참기름 0.83g\n해바라기유 0.11g\n김치(맛김치)/숙성시킨것 46.78g\n고춧가루 0.55g", "method": "■ 전처리\n① 맛김치는 이물 및 상태를 확인한 후 잘게 썬다.\n② 양파는 세척 후 채 썰어 준비한다.\n\n■ 조리방법\n① 팬 또는 솥에 해바라기유를 두르고 김치에 참기름, 고춧가루, 설탕을 넣어 양념한 후 볶는다.\n② 김치가 충분히 볶아지면 양파를 넣어 한 번 더 볶는다.\n③ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 김치가 타지 않도록 중불에서 저어가며 볶는다.\n② 배식 시 따뜻한 상태를 유지한다.", "notes": ""}, {"name": "망고요거트드레싱c", "ingredients": "설탕(황설탕) 0.25g\n시럽(아가베시럽) 2.2g\n아이스망고 9.36g\n발효산양유(드링크요구르트) 13.76g\n탄산음료(사이다) 1.65g\n소금(꽃소금) 0.25g", "method": "■ 전처리\n\n① 아이스망고는 냉장 해동하여 준비한다.\n\n② 발효산양유(드링크요구르트)는 냉장 보관 상태를 유지한다.\n\n■ 조리방법\n\n① 아이스망고는 반은 따로 보관하고, 반은 곱게 간다.\n\n② 간 아이스 망고에 요거트와 시럽을 넣어 골고루 혼합하고 남겨둔 아이스 망고를 넣어 섞는다.\n\n③ 농도를 확인하며 탄산음료(사이다)를 넣어 가볍게 혼합한다.\n\n④ 완성된 드레싱은 냉장 보관한다.\n\n⑤ 배식 직전에 샐러드와 함께 제공한다.", "notes": ""}, {"name": "한우자장소스c", "ingredients": "당근/껍질제거(깐것) 9.36g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 31.37g\n감자/껍질제거(깐것) 15.41g\n양배추/껍질제거(깐것) 15.41g\n호박(쥬키니(서양호박)) 8.26g\n한우(우둔)/다진것 22g\n분말(사천자장분말) 12g\n전분(감자전분(칼슘강화)) 2.2g\n고추씨기름 0.3g\n해바라기유 0g\n춘장(볶음춘장(자장)) 10g\n굴소스 2.2g\n두반장소스 0g\n소주 0.99g\n옥수수통조림 3.85g", "method": "■ 전처리\n\n① 양파, 감자, 양배추, 호박, 당근은 자장용 크기로 깍둑썰기 한다.\n\n② 옥수수통조림은 체에 밭쳐 물기를 제거한다.\n\n③ 감자전분은 물에 개어 전분물을 준비한다.\n\n④ 다짐육은 소주를 넣어 밑간 후 준비한다.\n\n■ 조리방법\n\n① 볶음솥에 해바라기유와 고추씨기름을 두르고 한우 다짐육을 넣어 고기가 뭉치지 않도록 볶는다.\n→ 고기 핏기가 없어지고 수분이 날아갈 때까지 충분히 볶는다.\n\n② 양파를 넣어 투명해질 때까지 볶은 뒤 당근, 감자, 애호박, 양배추를 넣어 함께 볶는다.\n\n③ 볶음춘장을 넣어 재료와 충분히 섞으며 볶아 춘장 향을 낸다.\n\n④ 물을 넣고 끓인 뒤 사천자장분말과 굴소스를 넣어 풀어준다.\n→ 기본 간 후 필요 시 추가 간 조절한다.\n\n⑤ 감자와 채소가 충분히 익으면 옥수수통조림을 넣는다.\n\n⑥ 전분물을 조금씩 넣어가며 농도를 맞춘다.\n→ 너무 되직하지 않게 조절하며 배식 시간을 고려해 농도를 맞춘다.\n\n⑦ 완성된 자장소스는 보온 상태를 유지하여 배식한다.", "notes": ""}, {"name": "마시는요거트c", "ingredients": "발효유(드링크요구르트)/무가당 100g", "method": "풀무원 액티비아 부스트샷3 사과맛 또는 동급 이상", "notes": ""}, {"name": "오렌지주스c", "ingredients": "주스(오렌지주스)/무가당 101.82g", "method": "", "notes": ""}, {"name": "포도주스c", "ingredients": "주스(포도주스) 120g", "method": "빙그레 따옴 오가닉 적포도&청포도&당근&보라당근 유기농 주스 120ml 또는 동급 이상", "notes": ""}, {"name": "샐러드주스c", "ingredients": "주스(다채(그린비타민)주스) 100g", "method": "풀무원 샐러드주스 100ml 또는 동급 이상", "notes": ""}, {"name": "귤파인애플주스c", "ingredients": "주스(감귤주스) 150g", "method": "아이푸드스쿨 따옴 트위스트 150ml 귤 파인애플 감귤자몽파인애플시럽, 감귤농축액, 비타민C 또는 동급이상", "notes": ""}, {"name": "감귤주스c", "ingredients": "주스(감귤주스)/친환경 100g", "method": "", "notes": ""}, {"name": "그래놀라요거트c", "ingredients": "시리얼(그래놀라시리얼) 15g\n발효유(호상요구르트)/무가당 50g", "method": "소소마실 비건 그래놀라, 견과류 없는 것, 대용량 또는 동급 이상", "notes": ""}, {"name": "푸딩c", "ingredients": "푸딩(젤리푸딩) 50g", "method": "", "notes": ""}, {"name": "과일-오렌지c", "ingredients": "오렌지 41.28g", "method": "", "notes": ""}, {"name": "미니밥c", "ingredients": "멥쌀(백미) 33.02g\n영양강화제(채소칼슘) 3.3g", "method": "반찬칸에 배식", "notes": ""}, {"name": "갈비만두c", "ingredients": "참기름 1g\n만두(손만두) 56.19g", "method": "고기듬뿍 갈비만두 28g, 싱싱플러스, 돼지고기(국내산)30.6% 또는 동급 이상\n\n① 갈비만두는 냉동 상태 그대로 예열된 오븐 또는 찜솥에서 중심온도 75℃ 이상이 되도록 충분히 가열 조리한다.\n\n② 조리된 만두는 바트에 옮겨 담는다.\n\n③ 바트에 담을 때 참기름을 발라서 만두끼리 달라붙지 않도록 한다.\n\n④ 배식 시간까지 보온 관리하여 제공한다.", "notes": ""}, {"name": "찰옥수수c", "ingredients": "옥수수(찰옥수수) 50g\n소금(꽃소금) 1g", "method": "푸드랜드 미백 찰옥수수(국내산) 50g 뉴수가 지원 또는 동급 이상\n\n삶을 경우 10분정도 뉴수가, 소금 넣고 물을 채워서 넣고 삶기\n오븐조리 시 습을 주고 뉴수가, 소금을 물에 희석시켜 뿌리고 관찰조리", "notes": ""}, {"name": "새우까스/칠리소스c", "ingredients": "해바라기유 1.1g\n새우가스 63.84g", "method": "튀김 175도 10분 내외\n싱싱플러스 통새우패티(까스) 60g+칠리소스 새우 62%(베트남) 또는 동급 이상", "notes": ""}, {"name": "과일-골드파인애플조각c", "ingredients": "파인애플(골드파인애플)/껍질제거(깐것), 조각낸것 42.38g", "method": "", "notes": ""}, {"name": "과일-메론c", "ingredients": "멜론(머스크멜론)/일반 40g", "method": "", "notes": ""}, {"name": "과일-골드키위c", "ingredients": "키위(골드키위) 50g", "method": "", "notes": ""}, {"name": "과일-수박c", "ingredients": "수박 85.86g", "method": "", "notes": ""}, {"name": "과일-참외c", "ingredients": "참외/친환경 42.93g", "method": "", "notes": ""}, {"name": "과일-키위c", "ingredients": "키위 50g", "method": "", "notes": ""}, {"name": "아이스망고c", "ingredients": "망고/소포장 40g", "method": "src 아이스 망고 40g 또는 동급 이상", "notes": ""}, {"name": "청포도c", "ingredients": "포도(청포도(시들러스)) 40g", "method": "", "notes": ""}, {"name": "카스테라인절미c", "ingredients": "떡(카스텔라인절미) 40g", "method": "", "notes": ""}, {"name": "화전c", "ingredients": "떡(흑미찹쌀떡) 25g", "method": "", "notes": ""}, {"name": "초코아이스크림c", "ingredients": "아이스크림(컵) 50g", "method": "src 벨지움 리얼초코컵 50ml 또는 동급 이상", "notes": ""}, {"name": "큐브치즈샐러드c", "ingredients": "토마토(대추방울토마토)/친환경 6g\n당근/껍질제거(깐것) 1.3g\n다채(그린비타민)/친환경 1.1g\n양상추 8g\n근대(적근대)/친환경 1.5g\n상추(청상추)/친환경 1.5g\n치즈(구슬모양치즈) 5g", "method": "", "notes": ""}, {"name": "과일샐러드(9월)c", "ingredients": "멜론(머스크멜론) 13.76g\n바나나 22.01g\n사과 13.76g\n토마토(방울토마토(체리토마토)) 11.01g\n양상추 9.36g\n어린잎채소(베이비잎) 1.1g\n발효유(호상요구르트)/가당 9.91g\n마요네즈 6.6g\n복숭아황도통조림 19.26g", "method": "■ 전처리\n① 바나나는 껍질 제거 후 먹기 좋은 크기로 썬다.\n\n② 사과는 깨끗이 세척 후 껍질째 먹기 좋은 크기로 절단한다.\n\n③ 방울토마토는 꼭지를 제거 후 반으로 절단한다.\n\n④ 양상추와 어린잎채소는 먹기 좋은 크기로 준비한다.\n\n⑤ 채소와 생과일은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n⑥ 복숭아황도는 체에 밭쳐 시럽과 분리하여 준비한다.\n\n■ 조리방법\n① 발효유, 마요네즈, 황도 시럽을 혼합하여 드레싱을 만든다. 드레싱은 너무 묽지 않도록 농도를 조절한다.\n\n② 큰 볼에 바나나, 사과, 방울토마토, 양상추, 어린잎채소, 복숭아황도를 넣는다.\n\n③ 배식 직전에 드레싱을 넣고 가볍게 버무린다.\n\n④ 과일과 채소가 물러지지 않도록 과도한 혼합은 피하고, 차갑게 유지하여 배식한다.", "notes": ""}, {"name": "닭가슴살샐러드/오리엔탈드레싱c", "ingredients": "토마토(방울토마토(체리토마토)) 9.36g\n양배추/껍질제거(깐것) 5.5g\n양배추(적채, 붉은양배추) 1.1g\n양상추 5.5g\n치커리 1.1g\n치커리(적색치커리) 1.1g\n닭고기(가슴살, 안심살) 19.26g\n설탕(백설탕) 1.65g\n드레싱(오리엔탈드레싱) 9.91g\n후추 0.05g\n백포도주 5g\n튀김(양파링) 2.75g\n꿀(아카시아꿀) 3g", "method": "브랜드유통 튀긴 양파 후레이크 양파90% 또는 동급 이상\n\n■ 전처리\n① 양상추, 양배추, 적채, 치커리, 적색치커리, 방울토마토는 세척 후 먹기 좋은 크기로 손질한다.\n② 채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n(방울토마토는 학교 규모에 따라 400인 이하일 경우 2등분, 그 이상은 통으로 사용)\n③ 닭가슴살은 이물 확인 후 사용한다.\n\n■ 조리방법\n① 닭가슴살에 설탕, 꿀, 백포도주, 후추를 넣어 골고루 혼합 후 약 30분간 재운다.\n② 팬 또는 오븐을 사용하여 닭가슴살을 충분히 익힌다.\n(오븐 사용 시 180℃에서 10~15분 관찰조리 / 중심온도 75℃ 이상)\n③ 익힌 닭가슴살은 한 김 식힌다.\n④ 준비된 채소와 닭가슴살을 혼합한다.\n⑤ 배식 직전에 오리엔탈드레싱을 넣어 가볍게 버무린다.\n⑥ 양파링튀김은 배식 직전에 상단에 고명으로 올려 눅지 않도록 한다.\n\n■ 유의사항\n\n드레싱은 배식 직전에 혼합하여 수분 발생 및 숨 죽음을 방지한다.\n닭가슴살은 과도한 건조를 방지하도록 과조리하지 않는다.", "notes": ""}, {"name": "과일샐러드(꿀)c", "ingredients": "망고 25g\n멜론(머스크멜론) 9.43g\n바나나 9.43g\n사과 14.15g\n토마토(방울토마토(체리토마토)) 9.43g\n시럽(아가베시럽) 2.83g\n꿀(아카시아꿀) 2.83g", "method": "전처리\n사과 → 세척 후 한입 크기로 썰기\n바나나 → 껍질 제거 후 1.5cm 썰기 (변색 주의)\n멜론 → 한입 크기로 썰기\n방울토마토 → 세척 후 물기 제거\n냉동 망고 → 냉장 해동 후 물기 제거 (완전 해동 X, 살짝 차갑게 유지)\n\n 조리방법\n① 모든 과일은 배식 직전에 준비한다\n② 사과는 물기를 충분히 제거한다\n③ 망고는 배식시간을 고려하여 적당히 해동시켜둔다.\n(너무 차갑게 나가지 않도록 주의)\n④ 볼에 멜론, 사과, 방울토마토를 먼저 넣는다\n⑤ 아가베시럽과 꿀을 넣고 가볍게 버무린다\n⑥ 망고를 넣고 살살 섞는다\n⑦ 마지막에 바나나를 넣고 부서지지 않게 가볍게 혼합한다.", "notes": "마요네즈, 요거트 안쓰고 꿀, 아가베시럽으로 버무리니 깔끔하고 달콤"}, {"name": "생크림과일샐러드c", "ingredients": "멜론(레드멜론) 6.6g\n바나나 23.12g\n사과(부사, 후지) 11.01g\n토마토(노란대추방울토마토) 9.36g\n파인애플 7.15g\n발효유(호상요구르트)/무가당 8.81g\n잼(딸기잼)/국산 4.95g\n마요네즈(유정란) 3.85g\n감귤통조림 8.26g\n꿀 2.75g", "method": "■ 전처리\n① 멜론, 사과, 바나나, 방울토마토는 이물 및 상태를 확인한다.\n② 사과, 바나나, 방울토마토는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 멜론과 파인애플(절단과일)은 소독하지 않고 상태만 확인하여 사용한다.\n④ 멜론과 파인애플은 먹기 좋은 크기로 썬다.\n⑤ 사과는 껍질 제거 후 먹기 좋은 크기로 썬다.\n⑥ 바나나는 껍질을 제거하고 먹기 좋은 크기로 썬다.\n⑦ 방울토마토는 꼭지를 제거한다.\n⑧ 감귤통조림은 체에 밭쳐 물기를 제거한다.\n\n■ 조리방법\n① 호상요구르트에 딸기잼, 마요네즈, 꿀을 넣고 맛을 보며 농도와 단맛을 맞춰 소스를 만든다.\n② 준비된 과일과 감귤을 넣고 소스와 함께 고루 버무린다.\n\n■ 배식 및 주의사항\n① 배식 직전에 버무려 과일의 수분 발생을 최소화한다.\n② 차갑게 보관 후 제공한다.", "notes": ""}, {"name": "참치콘샐러드c", "ingredients": "당근/껍질제거(깐것) 4.95g\n양파/껍질제거(깐것) 4.95g\n양배추/껍질제거(깐것) 13.21g\n오이 8.81g\n설탕(황설탕) 1.65g\n과채주스(레몬과즙) 0.17g\n마요네즈(유정란) 11.01g\n후추 0.01g\n참다랑어유지통조림 24.77g\n홀커넬스타일옥수수통조림 8.26g", "method": "■ 전처리\n① 양배추는 깨끗이 씻은 후 0.5~0.7cm 정도 크기로 잘게 썬다.\n② 당근은 0.3~0.5cm 정도 크기로 잘게 깍둑썰기한다.\n③ 오이는 씨 부분을 일부 제거한 후 0.5cm 정도 크기로 잘게 깍둑썰기한다.\n④ 양파는 0.3~0.5cm 정도 크기로 잘게 깍둑썰기한 후 찬물에 잠시 담가 매운맛을 제거한 뒤 물기를 제거한다.\n⑤ 피망(청피망)은 씨를 제거한 후 0.3~0.5cm 정도 크기로 잘게 깍둑썰기한다.\n⑥ 참치캔은 체에 받쳐 기름을 충분히 제거한다.\n⑦ 옥수수콘은 체에 밭쳐 물기를 제거한다.\n⑧ 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n■ 조리방법\n① 준비된 양배추, 당근, 오이, 양파, 피망을 큰 볼에 넣는다.\n② 물기 제거한 참치와 옥수수콘을 넣어 고루 섞는다.\n③ 마요네즈를 넣고 재료가 골고루 섞이도록 버무린다.\n④ 레몬즙 또는 식초를 소량 넣어 느끼함을 잡아준다.\n⑤ 설탕은 아주 소량 넣어 맛을 정리한다.\n⑥ 후추는 생략하거나 최소량만 사용한다.\n⑦ 배식 직전에 버무려 배식한다.\n\n■ 팁\n① 오이에서 물이 나오지 않도록 수분 제거 후 사용\n② 양파는 찬물에 5분 정도 담갔다 사용\n③ 배식 직전에 버무려야 샐러드가 물 생기지 않음\n④ 레몬즙 or 식초 1~2방울 → 느끼함 잡아줌 (티 안 나게 중요 포인트)\n⑤ 설탕 아주 소량 → 급식 맛 살리는 포인트\n⑥ 후추는 생략 or 최소", "notes": ""}, {"name": "오이크래미샐러드c", "ingredients": "레몬 0g\n사과 8.48g\n오이 8.48g\n맛살/냉장 10.07g\n깐달걀 14.85g\n설탕(황설탕) 2.12g\n올리고당 0g\n과채주스(레몬과즙) 1.06g\n마요네즈 7.42g\n허니머스터드소스 2.12g\n후추(흰색) 0g", "method": "한성, 대림선, 동원/ 크래미/ 1kg/ 냉장/ 또는 동급사양 이상\n\n■ 전처리\n\n① 오이는 깨끗이 세척 후 얇게 채썰거나 반달썰기 한다\n② 오이는 소금을 약간 넣어 절인 후 물기를 꼭 짠다\n③ 사과는 껍질째 사용하며 채썰어 바로 사용한다\n④ 크래미를 준비한다\n⑤ 삶은 계란은 먹기 좋은 크기로 썬다\n\n■ 조리방법\n\n① 볼에 오이, 사과, 크래미를 넣고 가볍게 섞는다\n\n② 마요네즈, 허니머스터드소스(소량), 설탕을 넣어 버무린다\n\n③ 소금, 후추로 간을 맞춘다\n\n④ 마지막에 계란을 넣고 부서지지 않게 살살 섞는다\n\n■ 작업 포인트\n오이 수분 제거\n사과는 바로 버무려 갈변 방지", "notes": ""}, {"name": "치킨샐러드c", "ingredients": "토마토(대추방울토마토) 4.4g\n양배추(적채, 붉은양배추) 2.2g\n양상추 10.46g\n오이 4.95g\n크림(휘핑크림) 5.4g\n과채주스(레몬과즙) 0.5g\n마요네즈(유정란) 8.1g\n허니머스터드소스 10.8g\n치킨텐더 60g\n튀김(양파링) 3.85g\n감귤통조림 8.1g\n옥수수통조림 5.4g\n파인애플통조림 11.01g", "method": "전처리\n① 모든 채소류(양상추, 양배추, 오이, 방울토마토)는 세척 → 소독 → 충분히 헹군 후 준비한다\n② 양상추, 양배추는 먹기 좋은 크기로 절단한다\n③ 오이는 반달 또는 슬라이스, 방울토마토는 꼭지 제거 후 사용한다\n④ 감귤, 파인애플, 옥수수콘은 체반에 받쳐 물기를 제거한다\n⑤ 치킨텐더는 조리 직전까지 냉장 보관한다\n\n조리방법\n① 휘핑크림, 레몬과즙, 마요네즈, 허니머스터드를 혼합하여 드레싱을 만든다\n② 치킨텐더는 오븐 또는 튀김기로 완전히 익힌 후 한 김 식힌다\n③ 양상추, 양배추, 오이, 방울토마토, 감귤, 파인애플, 옥수수콘을 혼합한다\n④ 혼합한 채소를 배식 용기에 담고, 위에 치킨텐더를 1조각씩 올린다\n⑤ 드레싱은 별도로 제공한다", "notes": ""}, {"name": "쉬림프포테이토c", "ingredients": "크로켓(감자치즈크로켓) 55g", "method": "몰리스 쉬림프 포테이토 파이 55g 또는 동급 이상\n\n■ 조리방법\n\n① 오븐은 180~190℃로 충분히 예열한다.\n\n② 냉동 상태의 쉬림프 포테이토 파이를 팬에 겹치지 않게 배열한다.\n\n③ 예열된 오븐에 넣어 15분 내외 관찰조리한다.\n\n④ 제품 표면이 노릇해지고 속까지 충분히 가열되었는지 확인한다.\n\n⑤ 배식 시간에 맞추어 따뜻한 상태로 제공한다.\n\n* 알레르기 유발식품: 우유, 대두, 새우, 토마토, 오징어 함유", "notes": ""}, {"name": "황도샐러드/요거트드레싱c", "ingredients": "토마토(방울토마토(체리토마토)) 3.85g\n다채(그린비타민) 1.1g\n양배추(적채, 붉은양배추) 1.1g\n양상추 5.5g\n치커리(녹색치커리) 1.1g\n설탕(황설탕) 1g\n발효유(호상요구르트)/무가당 17.06g\n마요네즈 2.2g\n복숭아황도통조림 20g\n후르츠칵테일통조림 6.6g", "method": "", "notes": ""}, {"name": "요거트드레싱c", "ingredients": "발효산양유(드링크요구르트) 8.26g\n과채주스(레몬과즙) 0.55g\n탄산음료(사이다) 1.65g\n마요네즈 3.85g\n후르츠칵테일통조림 8.81g", "method": "■ 전처리\n\n① 후르츠칵테일은 체에 받쳐 물기를 제거한다\n② 사용 용기 및 기구는 세척·소독 후 사용한다\n\n■ 조리방법\n\n① 볼에 요거트와 마요네즈를 넣고 충분히 혼합한다\n② 레몬즙을 넣고 맛을 보며 골고루 섞는다\n③ 탄산음료를 넣어 농도를 조절하며 부드럽게 혼합한다\n④ 마지막으로 후르츠칵테일을 넣고 과육이 으깨지지 않도록 가볍게 섞는다\n\n■ 완성 Tip\n레몬즙은 한 번에 넣지 말고 나눠 넣어 산미 조절\n과일샐러드용은 너무 묽지 않게 만드는 것이 중요\n배식 직전에 버무리면 식감과 외관이 가장 좋음", "notes": ""}, {"name": "시금치두부무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n시금치 25.87g\n파(대파)/껍질제거(깐것) 1g\n깨(참깨) 0.55g\n두부(칼슘두부) 11.56g\n들깨가루/껍질제거(깐것) 0g\n간장(양조간장) 0.55g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 시금치는 이물 및 상태를 확인한다.\n② 시금치, 마늘, 대파는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 시금치는 끓는 물에 데친 후 건져 물기를 제거하고 적당한 길이로 썬다.\n④ 두부는 적당한 크기로 썰어 준비한다.\n⑤ 마늘은 다지고, 대파는 송송 썬다.\n\n■ 조리방법\n① 두부는 팬에 올려 앞뒤로 노릇하게 부친 후 식혀 적당한 크기로 자른다.\n② 데친 시금치와 두부를 함께 넣는다.\n③ 다진 마늘, 대파, 간장, 소금, 들깨가루, 참깨를 넣고 고루 버무린다.\n④ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 두부가 부서지지 않도록 가볍게 버무린다.\n② 배식 직전에 무쳐 수분 발생을 최소화한다.", "notes": ""}, {"name": "새우크림카레우동c", "ingredients": "당근/껍질제거(깐것) 9.36g\n마늘/껍질제거(깐것), 꼭지제거 2.2g\n양파/껍질제거(깐것) 16.51g\n양송이버섯 0g\n감자/껍질제거(깐것) 0g\n파슬리 0.08g\n호박(서양호박) 12.11g\n새우 22.01g\n우동 104.57g\n분말(카레분말(사과벌꿀함유)) 11.01g\n해바라기유 0.06g\n버터 3.85g\n크림(45% 유지방) 27.52g\n소금(꽃소금) 0g", "method": "■ 조리방법\n① 냉동새우는 해동 후 흐르는 물에 가볍게 헹궈 물기를 제거한다.\n② 양파, 당근, 애호박은 아이들이 먹기 좋은 크기로 일정하게 절단한다.\n③ 카레분말은 미지근한 물에 미리 풀어 덩어리지지 않도록 준비한다.\n④ 우동면은 별도의 솥에서 80~90% 정도 삶아 찬물에 헹군 후 물기를 제거하여 배식 직전까지 보관한다.\n⑤ 대형 솥에 버터와 해바라기유를 두르고 다진마늘과 양파를 넣어 중불에서 볶는다.\n⑥ 양파가 투명해지기 시작하면 당근을 넣어 함께 볶고, 이후 호박을 넣어 볶는다.\n⑦ 채소가 어느 정도 익으면 물 또는 육수를 넣고 끓인다.\n⑧ 끓기 시작하면 미리 풀어둔 카레를 넣고 바닥까지 충분히 저어가며 끓인다.\n⑨ 소스가 걸쭉해지기 시작하면 생크림을 넣고 약불로 조절하여 오래 끓이지 않는다.\n⑩ 새우를 넣어 붉은색으로 익을 때까지 가열한 후 기본 간을 하고 필요 시 추가 간을 조절한다.\n⑪ 배식 직전에 우동면 위에 크림카레소스를 충분히 담고 파슬리가루를 뿌려 배식한다.\n\n■ 조리 시 유의사항\n우동면은 소스를 빠르게 흡수하므로 소스 농도를 너무 되직하지 않게 조절한다.\n생크림이 들어간 소스는 눌어붙기 쉬우므로 바닥까지 충분히 저어가며 조리한다.", "notes": ""}, {"name": "닭다리*바베큐소스c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.03g\n파슬리/말린것(건조) 0.1g\n닭고기(다리, 북채)/국산 105.67g\n전분(감자전분(칼슘강화)) 0g\n바비큐소스/숯불맛 13.21g\n바비큐폭립소스 2.75g\n후추 0.52g\n소주 3.61g", "method": "염지닭(국내산, 100g 규격, 이취 잡내 없는 신선한 제품)\n\n① 재료 준비\n\n냉장 입고된 염지 닭다리는 검수 후 바로 사용한다.\n(이취, 점액, 색 이상 여부 확인 필수)\n마늘은 다지고, 파슬리는 준비한다.\n\n② 잡내 제거(간단 처리)\n\n염지된 닭다리에 청주, 다진 마늘, 후추를 넣고 가볍게 버무린다.\n(※ 세척 없이 진행)\n\n③ 1차 오븐 조리\n\n닭다리를 팬에 겹치지 않게 배열한다.\n열풍 180~200℃에서 20~25분 관찰조리한다.\n(중간 1회 뒤집기 / 중심온도 75℃ 이상 확인)\n\n④ 소스 버무림\n\n초벌된 닭다리에 바베큐소스 + 바비큐소스를 넣어 고루 버무린다.\n\n⑤ 2차 오븐 조리\n\n180℃에서 5~10분 추가 관찰조리하여 소스 코팅 및 색감 완성\n\n⑥ 마무리\n\n파슬리를 뿌려 마무리 후 배식한다.", "notes": ""}, {"name": "한국식마라탕c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.03g\n팽이버섯 5.15g\n청경채 7.73g\n배추(알배기) 5.15g\n파(대파)/껍질제거(깐것) 1.55g\n멸치(큰멸치, 대멸) 1.03g\n다시마/말린것(건조) 1.03g\n어묵(동그란어묵) 9.79g\n고춧가루 0.52g\n육수(사골육수) 5.15g\n육수(짬뽕육수) 68.04g", "method": "한국식마라탕세트/9kg*100인/맘푸드동급\n오징어볼어묵1kg*100개 맘푸드마라탕 동급", "notes": ""}, {"name": "떡갈비(반죽유-식수많을 때)c", "ingredients": "당근 2.2g\n당근/껍질제거(깐것) 3.3g\n마늘 2.2g\n마늘/껍질제거(깐것), 꼭지제거 2.2g\n양파 6.05g\n양파/껍질제거(깐것) 6.6g\n연근 0g\n파(대파)/국산 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n한우(목심, 장정)/다진것 0g\n물엿(황물엿) 1g\n설탕(백설탕) 1.1g\n설탕(황설탕) 1g\n떡볶이떡 14.86g\n떡볶이떡(구슬떡볶이떡) 11.01g\n빵가루(건식빵가루) 5.3g\n전분(감자전분(칼슘강화)) 0g\n참기름 1g\n참기름/외국산 1.1g\n매실농축액/국산 0g\n간장(양조간장) 1g\n스테이크소스 0g\n후추 1g\n소주 0g\n스테이크/양파떡갈비맛 55.04g", "method": "둥근 모양, 마늘 편으로 썰어서 가운데 올리기\n\n■ 전처리\n① 양파, 당근은 다지기 상태로 준비한다.\n② 구슬떡볶이떡은 냉동 상태로 절단기에 내려 다진다.\n③ 반죽육은 사용 직전까지 냉장 보관한다.\n\n■ 조리방법\n① 반죽육에 양파, 당근, 다진마늘, 다진 구슬떡, 빵가루를 넣는다.\n② 간장, 설탕, 물엿, 매실농축액, 참기름을 넣고 골고루 혼합한다.\n③ 오븐 팬에 평평하게 펼쳐 담아 두께가 일정하도록 정리한다.\n④ 오븐 180℃에서 15~20분 관찰 조리하여 속까지 완전히 익힌다.\n⑤ 구운 후 한 김 식힌 뒤 일정한 크기의 네모 모양으로 절단한다.\n⑥ 마지막에 후추를 뿌리고 기본 간 후 필요 시 추가 간을 조절한다.\n\n■ 배식 유의사항\n\n스테이크소스는 가열 후 별도로 배식한다.\n중심온도까지 충분히 가열하여 안전하게 배식한다.", "notes": ""}, {"name": "뉴욕핫도그c", "ingredients": "양파/껍질제거(깐것) 9.91g\n모닝빵 45g\n소시지(어육소시지) 60g\n겨자소스 9.91g\n스파게티소스(토마토소스) 14.86g", "method": "풀무원 브리오슈 핫도그번스 45g 또는 동급 이상\n풀무원 탱글뽀득후랑크소세지 60g 돼지고기 88.87%(국산/후지62.73%,돈지방 26.14%) 또는 동급 이상\n풀무원 구운갈릭&어니언토마토스파게티소스 또는 동급 이상\n하인즈 랠리쉬 오리지널맛 769ml 대용량 또는 동급 이상\n\n■ 전처리\n\n① 소시지는 냉장 해동하거나 봉지째 흐르는 물에 완전히 해동한다.\n\n② 양파는 다진다.\n\n■ 조리방법\n\n① 어니언토마토스파게티소스에 다진 양파를 넣고 솥에서 끓인다.\n→ 양파가 충분히 익을 때까지 가열한다.\n\n② 소시지는 중탕으로 충분히 가열한다.\n\n③ 봉지째 브리오슈번은 오븐에서 50~60℃로 돌려 배식 시까지 촉촉함을 유지한다.\n\n④ 핫도그번 안쪽에 어니언토마토스파게티소스를 고르게 바른다.\n\n⑤ 소시지를 넣는다.\n\n⑥ 하인즈 랠리쉬 소스를 위에 뿌려 완성한다.", "notes": ""}, {"name": "바질크림떡볶이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 10g\n양송이버섯 10g\n피망(홍피망) 10g\n떡볶이떡(고구마떡볶이떡) 155g\n크림(생크림) 8g", "method": "cj 바질크림츄볶이 세트(바질크림소스, 츄러스쌀떡, 베이컨) 또는 동급 이상\n\n■ 전처리\n\n① 양파는 채썰기한다.\n② 피망은 씨를 제거한 후 채썰기한다.\n③ 버섯은 세척 후 슬라이스한다.\n④ 마늘은 다져 준비한다.\n⑤ 베이컨은 먹기 좋은 크기로 절단한다.\n\n■ 조리방법\n\n① 오븐팬에 츄러스쌀떡을 겹치지 않게 펼쳐 담고 오븐(스팀모드) 180℃에서 약 12분간 관찰조리한다.\n\n② 베이컨은 오븐팬에 펼쳐 담아 오븐(건열모드) 180℃에서 약 10분간 관찰조리한다. 기름은 제거하여 준비한다.\n\n③ 솥 또는 팬에 식용유를 두르고 다진마늘을 먼저 볶아 향을 낸 후 양파, 피망, 버섯을 넣어 센 불에서 볶는다.\n\n④ 채소 숨이 죽으면 바질크림소스를 넣고 끓인다.\n\n⑤ 소스가 끓기 시작하면 오븐 조리한 츄러스쌀떡과 베이컨을 넣고 눌어붙지 않도록 저어가며 골고루 섞어 조리한다.\n\n⑥ 소스 농도가 너무 되직할 경우 물 또는 생크림을 소량 넣어 농도를 조절한다.\n\n⑦ 기본 간 후 필요 시 추가 간 조절한다.", "notes": ""}, {"name": "간장오리불고기c", "ingredients": "당근/껍질제거(깐것) 4.95g\n양파/껍질제거(깐것) 4.95g\n고구마 4.4g\n파(대파)/껍질제거(깐것) 1.1g\n오리고기/불고기용 19.26g\n오리고기(살코기)/냉장 67.14g\n떡볶이떡 19.26g", "method": "", "notes": ""}, {"name": "공덕동고기지짐c", "ingredients": "떡갈비/냉동 66.04g", "method": "전판조리\n\n오븐조리\n① 오븐을 180℃로 예열한다.\n② 오븐 팬(트레이) 바닥에 기름을 얇게 도포한다.\n③ 재료를 서로 겹치지 않게 펼쳐 올린다.\n④ 180℃에서 10~15분간 관찰조리한다.\n⑤ 중간에 한 번 뒤집으면서 중심부를 눌러 열이 골고루 전달되도록 한다.\n(수분감이 많음)\n⑥ 수분이 많으므로 표면이 노릇해질 때까지 상태를 보며 추가 조리한다.", "notes": ""}, {"name": "라바쉬치아바타c", "ingredients": "식빵(현미식빵) 48.98g", "method": "크로바 라바쉬 치아바타 90g, 터키 전통 무반죽 브래드 또는 동급이상\n\n① 냉동 상태의 라바쉬 치아바타는 실온에서 해동한다.\n\n② 오븐을 180℃로 예열한 뒤 치아바타를 겹치지 않게 팬에 올린다.\n\n③ 오븐 180℃에서 약 4분간 관찰 조리한다.\n\n④ 구운 치아바타는 반으로 잘라 위·아래 1조각씩 배식한다.\n\n⑤ 배식 시까지 마르지 않도록 덮개 또는 보온 상태로 촉촉하게 유지한다.\n\n글루텐 형성이 적은 전통 브래드\n고단백·저칼로리\n유네스코 세계문화유산 등재 전통 제빵법\n4무 제품(버터, 계란, 우유, 방부제 무첨가)", "notes": ""}, {"name": "과일화채(딸기청)c", "ingredients": "딸기(산딸기) 30g\n멜론(머스크멜론) 8.26g\n수박 24.77g\n포도(청포도(시들러스)) 8.26g\n얼음 30.27g\n연유 9.91g\n우유 90g\n우유(딸기우유) 0g\n복숭아황도통조림 13.76g\n후르츠칵테일통조림 13.76g", "method": "산내마을 딸기청(국내산 딸기 65%), 구연산, 3無(인공색소,인공향료,보존료) 또는 동급 이상\n\n■ 전처리\n\n① 모든 생과일(수박, 메론, 청포도)은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n② 수박과 메론은 먹기 좋은 크기로 깍둑썰기 한다.\n\n③ 청포도는 알을 떼어 이물 여부를 확인하고 물기를 제거한다.\n\n④ 복숭아황도통조림과 후르츠칵테일통조림은 체에 밭쳐 시럽을 제거한다.\n단, 단맛 보완용으로 사용할 경우 전체 시럽의 10~20% 이내만 준비한다.\n\n■ 조리방법\n\n① 딸기청에 우유를 소량 넣어 갈릴 수 있는 농도로 만든다.\n\n② 마늘다지기는 세척·소독 후 마늘 냄새가 남지 않도록 충분히 세척한 뒤, 딸기청과 우유를 넣어 곱게 분쇄한다.\n\n③ 채망에 걸러 우유에 넣는다.\n\n④ 채망에 남은 과육은 다시 마늘다지기에 투입하여 곱게 분쇄한 후 채망에 거른다.\n\n⑤ ③~④ 과정을 반복하여 딸기우유를 만든다.\n\n⑥ 큰 볼 또는 배식용 용기에 수박, 메론, 청포도, 황도, 후르츠칵테일을 넣고 과일이 으깨지지 않도록 가볍게 섞는다.\n\n⑦ 딸기우유를 넣어 전체적으로 혼합한다.\n\n⑧ 연유를 넣고 골고루 섞는다. 과일, 화채 간을 보면서 연유 양은 가감한다.\n\n⑨ 배식 직전에 얼음을 넣고 가볍게 섞어 마무리한다.\n얼음은 마지막에 넣어야 맛이 연해지지 않는다.\n\n■ 단맛 조절 기준\n\n① 기본 원칙은 통조림 시럽을 제거하고 사용하는 것이다.\n\n② 단맛이 부족할 경우 연유 양을 먼저 조절한다.\n\n③ 추가 보완이 필요한 경우에만 통조림 시럽을 소량 사용한다.\n이때 시럽은 전체의 약 10~20% 이내로 사용하고, 연유는 감량하여 당도 과다를 방지한다.\n\n④ 시럽을 과다 사용하면 맛이 무거워지고 텁텁해질 수 있으므로 딸기우유, 연유, 시럽을 동시에 과다 사용하지 않는다.\n\n■ 참고사항\n\n① 과일에서 수분이 나오므로 장시간 보관 시 맛이 희석될 수 있다.\n\n② 전체 단맛은 반드시 수박 당도를 기준으로 조절한다.\n\n③ 배식 시간을 고려하여 얼음은 반드시 배식 직전에 넣는다.", "notes": ""}, {"name": "레몬슬러쉬c", "ingredients": "과즙음료(레몬) 100g", "method": "", "notes": ""}, {"name": "후르츠화채c", "ingredients": "망고/비가식부위제거 71.55g\n블루베리/냉동 11.01g\n사과 11.01g\n수박 22.01g\n키위 8.26g\n얼음 27.52g\n탄산음료(사이다) 71.55g", "method": "윤이랑 쿨썸비치 후르츠세트(망고, 용과, 파파야, 망고베이스) 또는 동급 이상\n\n■ 전처리\n\n① 수박, 사과, 키위는 세척 후 먹기 좋은 크기로 절단한다.\n② 야채소독액 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 블루베리, 망고, 용과, 파파야(냉동)는 사용 전 냉장 해동 또는 실온에 잠시 두어 과도한 냉기를 제거한다.\n\n■ 조리방법\n\n① 사이다에 망고베이스를 넣고 충분히 혼합한다.\n\n② 망고, 용과, 파파야, 블루베리와 절단한 과일을 넣고 가볍게 혼합한다.\n\n③ 얼음을 넣어 전체를 고르게 섞어 제공한다.\n(냉동 과일이 과도하게 차갑게 제공되지 않도록 해동 상태를 확인한다)", "notes": ""}, {"name": "바게트c", "ingredients": "바게트 8g", "method": "유아푸드 우리쌀 바게트 슬라이스 8g 또는 동급 이상\n\n살짝 오븐에 구우면 바삭해집니다.", "notes": ""}, {"name": "한우카레라이스(야미추가)c", "ingredients": "멥쌀(백미)/친환경 44.03g\n당근/껍질제거(깐것) 15.41g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 13.76g\n감자/껍질제거(깐것) 13.76g\n피망(청피망) 3.85g\n호박(쥬키니(서양호박)) 11.01g\n한우(우둔) 20.36g\n영양강화제(채소칼슘) 7.71g\n분말(카레분말(영양강화)) 13.76g\n카레(인도카레) 4.4g\n소주 0g", "method": "① 마카니커리는 봉지째 중탕하여 따로 준비한다.\n② 일반 카레 분말을 물에 먼저 풀고, 총량 중 일부(25봉 중 5봉 약 20%)는 농도를 보며 나중에 추가한다.\n③ 감자, 당근, 양파 등 채소를 먹기 좋은 크기로 썰어 넣고 끓여 카레를 완성한다.", "notes": ""}, {"name": "아이스크림(밀크)c", "ingredients": "아이스크림/우유맛 30g", "method": "", "notes": ""}, {"name": "토마토마라부대볶음c", "ingredients": "목이버섯 1.42g\n팽이버섯 9.43g\n청경채 9.43g\n메추리알 7.15g\n돼지고기(삼겹살)/국산 18.87g\n당면/말린것(건조) 12.11g\n스파게티소스(볼로냐소스) 5g\n돼지고기햄(본인) 45.64g\n소시지(비엔나소시지) 5.5g", "method": "■ 조리방법\n① 마라부대볶음 구성품은 봉지째 유수 해동 후 내용물 상태를 확인한다.\n\n② 밀떡은 해동 후 찬물에 가볍게 헹궈 전분을 제거하고 체에 밭쳐 물기를 제거한다.\n(담가두지 않음 → 퍼짐 방지)\n\n③ 솥에 중국식 볶음소스와 물을 넣고 중불에서 끓이기 시작한다.\n→ 이때 미트토마토스파게티 소스를 함께 넣어 매운맛을 완화한다.\n\n④ 데워지기 시작할 때\n고기·햄·채소 → 밀떡 → 분모자 순으로 넣고 중불에서 볶듯이 조리한다.\n\n⑤ 재료가 익고 소스가 걸쭉해지면 불을 약하게 줄인다.\n\n⑥ 불을 끄기 직전에 마라향미유를 소량씩 나누어 넣어 맛을 확인하며 조절한다.\n→ “마라 향만 느껴질 정도”로 최소량 사용 (과다 사용 시 매움)\n\n— 핵심 정리 —\n\n****마라향미유: 마지막에 소량씩****\n토마토소스: 매운맛 완화 + 아이들 선호도 상승", "notes": ""}, {"name": "꽃게탕c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.45g\n무(조선무)/껍질제거(깐것) 9.65g\n양파/껍질제거(깐것) 4.83g\n쑥갓/친환경 1.45g\n파(대파)/껍질제거(깐것) 1.45g\n게(꽃게)/생것 48.26g\n멸치(큰멸치, 대멸) 0.97g\n다시마/말린것(건조) 0.97g\n된장 3.86g\n고춧가루 0.48g\n소금(꽃소금) 0g", "method": "1. 꽃게는 해동하여 깨끗이 씻는다.\n2. 무는 나박썰기 하고, 양파도 채썰어 놓는다.\n3. 다시마 국물을 낸 후, 위의 재료들과 된장, 고추가루, 마늘을 넣고 한소끔 끓인다.\n4. 거품을 걷어내고 파를 넣고 간을 맞춘다.", "notes": ""}, {"name": "양배추쌈c", "ingredients": "양배추/껍질제거(깐것) 34.12g", "method": "■ 전처리\n① 양배추는 세척 후 야채소독액 농도 100~130ppm으로 소독하고, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n② 양배추는 밑둥을 제거하고 4~6등분으로 자른다.\n\n■ 조리방법\n① 끓는 물에 양배추를 넣어 부드럽게 데친다.\n② 데친 양배추는 건져 식힌다.\n③ 식힌 양배추를 결 따라 펼쳐 먹기 좋게 정리한다.\n\n■ 배식 및 주의사항\n① 물기를 충분히 제거한 후 배식한다.", "notes": ""}, {"name": "소떡소떡c", "ingredients": "물엿(황물엿) 3.3g\n떡(흰가래떡) 44.03g\n고추장(영양강화(칼슘)) 1.1g\n양념치킨소스/순한맛 13.76g\n토마토케첩/친환경 2.75g\n소시지(비엔나소시지) 33.57g", "method": "■ 조리방법\n① 비엔나소시지와 떡을 혼합하여 오븐팬에 겹치지 않게 고르게 펼친다.\n\n② 오븐 180℃에서 10분 예열 후, 콤비모드(습도 50%) 175℃에서 약 10분간 관찰 조리한다.\n→ 소시지가 터지지 않도록 상태를 보며 조리한다.\n\n③ 양념장은 솥에 넣어 끓이며 충분히 혼합하고, 끓어오르면 약불로 유지하여 농도를 맞춘다.\n\n④ 조리된 소시지와 떡을 밧드에 담고 뜨거운 상태에서 양념장을 골고루 버무린다.\n\n⑤ 마지막에 간을 확인하여 맞춘다.\n\n⑥ 배식 직전에 버무려 퍼짐 및 불음 방지하며, 필요 시 소스는 따로 제공한다.", "notes": ""}, {"name": "종합어묵국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/국산 13.76g\n양파/껍질제거(깐것) 7.15g\n건고추 0.55g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n곤약 0g\n어묵(사각어묵) 7.15g\n어묵(종합어묵) 14.31g\n간장(재래간장) 1.1g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 무, 양파, 당근은 세척 후 먹기 좋은 크기로 자른다.\n② 어묵은 사각썰기, 봉어묵은 어슷썰기 한다.\n③ 대파는 송송 썰고, 마늘은 다진다.\n\n■ 조리방법\n① 솥에 물을 넣고 국멸치, 다시마, 마른고추를 넣어 끓여 육수를 우려낸다.\n② 육수 재료를 건져낸 후 무, 양파, 당근을 넣고 끓인다.\n③ 어묵을 넣고 함께 끓인다.\n④ 대파, 마늘을 넣고 국간장, 고춧가루로 기본 간을 한다.\n⑤ 재료가 충분히 익을 때까지 끓인 후 마지막에 간을 확인하여 맞춘다.", "notes": ""}, {"name": "한우미역국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n미역/말린것(건조) 2.2g\n한우(목심, 장정)/국산 17.06g\n참기름 0.55g\n간장(재래간장) 1.1g\n소금(꽃소금) 0.55g", "method": "① 건미역은 약 20분간 불린 후 먹기 좋은 크기로 자른다.\n② 소고기(국거리)는 핏물을 제거한다.\n③ 냄비에 참기름을 두르고 소고기를 먼저 볶는다.\n④ 고기 색이 변하면 미역을 넣고 1~2분간 함께 볶는다.\n⑤ 물을 넣고 끓인다.\n⑥ 끓기 시작하면 마늘을 넣고 충분히 끓인다.\n⑦ 국간장, 소금, 후추로 간을 맞춘다.", "notes": ""}, {"name": "건새우아욱국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n아욱 21.46g\n파(대파)/껍질제거(깐것) 1.65g\n새우(꽃새우)/말린것(건조), 머리제거(두절) 0.55g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n된장 6.05g\n고춧가루 0g", "method": "조리방법\n\n① 다시마는 깨끗이 씻어 물에 넣고 끓여 육수를 우린 후 건져낸다.\n\n② 건새우는 이물(티)을 제거하여 준비한다.\n\n③ 아욱은 소금을 약간 넣고 빡빡 주물러 씻어 아린맛과 풋내를 제거한 뒤, 깨끗이 헹궈 먹기 좋은 크기로 썬다.\n\n④ 준비된 다시마 육수에 된장을 풀어 넣고 끓인다.\n\n⑤ 국물이 끓기 시작하면 아욱과 건새우를 넣고 끓인다.\n\n⑥ 한소끔 끓으면 다진 마늘, 대파, 고춧가루를 넣고 간을 맞춘다.\n\n작업 시 유의사항\n아욱은 반드시 주물러 씻어 풋내 제거 (중요)\n건새우는 이물 확인 철저\n된장은 체에 풀어 덩어리 없이 사용", "notes": ""}, {"name": "회오리감자c", "ingredients": "콩기름(대두유) 0.55g\n튀김(감자튀김) 50g", "method": "", "notes": ""}, {"name": "사골떡만두국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/국산 4.95g\n양파/껍질제거(깐것) 3.85g\n파(실파)/껍질제거(깐것) 1.1g\n다시마(뿌리다시마)/말린것(건조) 1.1g\n달걀 6.6g\n소사골/국산 12.66g\n소잡뼈 12.66g\n한우(목심, 장정)/국용 0g\n한우(양지)/국용 9.91g\n떡국떡/친환경 24.77g\n조랭이떡/국산 0g\n참기름/국산 0.55g\n간장(재래간장)/국산 0g\n육수(사골육수) 9.36g\n만두(감자만두) 47g", "method": "① 사골과 잡뼈는 충분히 핏물을 뺀 후 찬물부터 넣고 끓여 첫물은 버린다.\n  다시 물을 받아 다시마, 통양파, 통무를 넣고 진하게 육수를 우려낸다.\n\n② 쇠고기는 핏물을 제거한 후 준비된 육수에 넣고 끓인다.\n\n③ 달걀은 풀어 소금과 청주를 넣고 지단을 얇게 부친 후 골패형(다이아몬드 모양)으로 일정하게 썬다.\n\n④ 사골국물 엑기스는 흐르는 물에 해동한 뒤 육수에 넣어 함께 끓인다.\n\n⑤ 송송 썬 실파와 간마늘을 넣고 끓인 후 국간장과 소금으로 간을 맞춘다.\n  마지막에 달걀지단을 넣는다.\n\n⑥ 만두는 오븐에 쪄낸 후 참기름을 살짝 바른다.\n\n⑦ 그릇에 만두를 담고 국물을 부어 배식한다.\n  (전체 수량을 고려하여 1인 제공량을 정한다.)\n\n바르미 굴림 고기 만두 28g 또는 동급 이상", "notes": "조리 시 유의사항\n간마늘은 과다 사용 시 사골의 고소한 맛을 해치므로 소량 사용한다.\n교실 배식 시 만두와 국물을 분리하여 제공한다."}, {"name": "고사리크림파스타c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.52g\n양파/껍질제거(깐것) 6.7g\n고사리 11.01g\n양송이버섯 0g\n고추(청양고추) 1.01g\n파스타(스파게티면) 104.57g\n파스타(페투치니) 0g\n분말(크림스파게티소스분말) 20g\n올리브유 4.55g\n버터 7.07g\n우유 9.6g\n치즈(파마산치즈(루)) 3.03g\n크림(휘핑크림) 5.05g\n후추(검은색) 0g\n베이컨/구운것 12.13g", "method": "■ 전처리\n① 고사리, 양파, 청양고추는 세척 후 먹기 좋게 절단한다\n→ 고사리는 2cm 길이로 절단한다\n② 베이컨은 적당한 크기로 절단한다\n\n■ 조리방법\n\n① 베이컨을 먼저 볶아 기름을 낸다\n② 양파, 고사리, 청양고추를 넣어 수분이 날아가도록 볶는다\n③ 버터를 넣어 풍미를 더한다\n④ 생크림을 넣고 끓인다\n⑤ 우유를 넣어 농도를 맞추며 한 번 더 끓인다\n⑥ 치즈를 넣고 약불에서 녹이며 마무리한다\n→ 우유, 버터, 생크림, 치즈를 기본으로 사용하며, 필요 시 크림스파게티 소스 분말을 추가하여 맛과 농도를 보완할 수 있다\n\n■ 면 조리\n\n① 스파게티면은 배식 시간을 고려하여 삶는다\n② 삶은 후 찬물에 헹궈 전분을 제거한다\n③ 물기를 제거하고 올리브유로 고루 버무려 둔다\n\n→ 배식 직전 면과 소스를 고루 버무린다", "notes": ""}, {"name": "마늘빵c", "ingredients": "마늘빵 25g", "method": "마늘스틱,25g, 반제, 벌크, 크로바 또는 동급 이상", "notes": ""}, {"name": "양념깻잎지c", "ingredients": "깻잎지절임 19.26g", "method": "", "notes": ""}, {"name": "콩비지찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 4.95g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n돼지고기(앞다리, 전지)/다진것 28.07g\n돼지등뼈/국산 18.71g\n비지/국산 33.02g\n김치(배추김치)/숙성시킨것 18.71g", "method": "① 백태는 잡티를 제거하고 깨끗이 씻은 후, 하루 전날 물에 불려둔다.\n\n② 불린 콩은 믹서기에 넣어 곱게 간다.\n\n③ 돼지 잡뼈는 찬물에 담가 핏물을 제거한 후, 한 번 끓인 물은 버리고 다시 찬물을 넣어 국물을 우려낸다.\n\n④ 국멸치와 다시마는 찬물부터 넣어 다시 국물을 우려낸다.\n\n⑤ 배추김치는 잘게 썰고, 양파는 깨끗이 씻어 채 썬다.\n\n⑥ 돼지고기 간 것은 청주, 마늘, 후추를 넣어 밑간한다.\n\n⑦ 돼지 잡뼈 육수가 충분히 우러나면 다시 국물과 섞은 후, 김치와 돼지고기를 넣고 끓이다가 콩비지를 넣어 함께 끓인다.\n\n⑧ 어느 정도 끓으면 양파, 대파, 마늘을 넣고 새우젓으로 간을 맞춘다. (간이 부족할 경우 소금 추가) 이후 충분히 끓여 배식한다.", "notes": ""}, {"name": "곤드레밥/양념장c", "ingredients": "멥쌀(백미) 44.03g\n보리/일반 3.3g\n당근/껍질제거(깐것) 9.36g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 9.36g\n곤드레(고려엉겅퀴)/말린것(건조), 삶은것 14.31g\n표고버섯/친환경 3.3g\n파(실파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것 0.55g\n다시마/말린것(건조) 1.1g\n한우(설도)/다진것 7.71g\n영양강화제(채소칼슘) 7.71g\n설탕(황설탕)/친환경 1.65g\n참기름 1.1g\n해바라기유 0g\n간장(양조간장) 4.4g\n고춧가루 0g\n소금(꽃소금) 0g\n후추 0g", "method": "① 곤드레나물은 깨끗이 씻어 2cm 길이로 자른 후 참기름으로 버무려 둔다.\n\n② 당근은 채썰고, 무도 채썰며, 건표고버섯은 물에 불려 물기를 꼭 짠다.\n\n③ 쇠고기는 간장, 후추, 마늘, 설탕으로 양념하여 볶는다.\n\n④ 다시마국물로 육수를 낸 후 식힌다.\n\n⑤ 쌀에 곤드레나물, 무, 당근, 표고버섯, 볶은 쇠고기를 골고루 섞은 후 육수를 부어 밥을 짓는다.\n(육수는 밥판당 냉면기 기준 약 8부 정도 넣기)\n\n⑥ 쪽파, 마늘, 간장, 참기름, 깨를 넣어 양념장을 만들어 따로 배식한다.\n\n⑦ 물은 끓여서 식힌 후 사용한다.\n\n⑧ 쪽파와 마늘은 염소소독(100-130ppm,  냄새가나지 않을때까지 세척) 후 마늘은 다지고 쪽파는 송송 썬다.", "notes": ""}, {"name": "어니언연어스테이크c", "ingredients": "모둠새싹 2.5g\n스테이크(연어스테이크) 53.38g", "method": "어니언연어스테이크, 연어(칠레산) 최고급은연어95%, 50g, 소스 지원, 씨엔아이 또는 동급이상", "notes": ""}, {"name": "애호박새우젓국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 7.15g\n고추(붉은고추(홍고추)) 0.55g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박)/친환경 13.76g\n멸치(큰멸치, 대멸) 1.1g\n다시마(뿌리다시마)/말린것(건조) 1.1g\n두부(칼슘두부) 12.11g\n젓(새우젓(육젓)) 2.2g", "method": "■ 전처리\n\n① 다시마, 국멸치는 찬물부터 넣어 다시국물을 우려낼 준비를 한다\n② 애호박은 길이로 4등분 후 나박썰기하여 은행잎 모양으로 썬다\n③ 두부는 깍둑모양으로 썬다\n④ 고추는 송송 썰어 씨를 제거한다\n⑤ 양파는 네모지게 썬다\n⑥ 새우젓은 갈아서 준비한다\n\n■ 조리방법\n\n① 다시마와 국멸치로 다시국물을 우려낸다\n② 애호박, 양파를 먼저 넣고 끓인다\n③ 두부, 마늘을 넣고 한소끔 끓인다\n④ 갈아놓은 새우젓을 넣어 간을 맞춘다\n⑤ 부족한 간은 소금으로 조절한다\n⑥ 마지막에 고추, 파를 넣고 마무리한다", "notes": ""}, {"name": "돈육불고기c", "ingredients": "당근/껍질제거(깐것) 7.01g\n마늘/껍질제거(깐것), 꼭지제거 1.4g\n생강/국산, 껍질제거(깐것) 0.47g\n양파/껍질제거(깐것) 5.61g\n양배추/껍질제거(깐것) 9.35g\n깻잎 0g\n파(대파)/껍질제거(깐것) 1.4g\n깨(참깨)/볶은것 0.47g\n돼지고기(앞다리, 전지)/불고기용 65.45g\n물엿(황물엿) 1.4g\n떡볶이떡 13.76g\n참기름 0.7g\n간장(양조간장) 3.74g\n맛술 0.84g\n후추(검은색) 0.07g", "method": "① 돼지고기는 핏물을 제거한다.\n\n② 양파, 당근은 채썰고, 대파는 어슷썰기 한다.\n\n③ 마늘과 생강은 다져 준비한다.\n\n④ 큰 용기에 고기와 간장, 설탕, 물엿, 맛술, 마늘, 생강, 후추를 넣고 잘 버무려 30분 이상 재운다.\n\n⑤ 대형 팬 또는 솥에 식용유를 두르고 재운 고기를 먼저 볶는다.\n\n⑥ 고기가 어느 정도 익으면 양파, 당근을 넣고 함께 볶는다.\n\n⑦ 마지막에 대파를 넣고 한 번 더 볶은 후 참기름을 넣어 마무리한다.", "notes": "고기 수분이 많을 경우 처음에 센불로 수분을 날려야 맛이 살아나요\n양파는 너무 일찍 넣으면 물이 많이 나오니 중간에 투입"}, {"name": "도토리묵김치무침c", "ingredients": "당근/껍질제거(깐것) 2.75g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n오이 4.4g\n파(실파)/껍질제거(깐것) 0.55g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n김가루 1.1g\n설탕(황설탕)/친환경 0.55g\n묵(칼슘강화도토리묵) 23.12g\n참기름 0.55g\n간장(양조간장) 1.1g\n김치(배추김치)/숙성시킨것 13.76g\n고춧가루 0g", "method": "① 도토리묵은 물에 살짝 데쳐낸 후 물기를 제거한다.\n② 오이, 당근은 염소 소독 후 채 썬다.\n③ 배추김치는 1.5cm 길이로 썬다.\n④ 실파는 염소 소독 후 잘게 썬다.\n⑤ 배식 직전에 도토리묵과 준비한 채소를 모두 넣고, 간장·고춧가루·마늘·참기름을 넣어 버무려 마무리한다.", "notes": ""}, {"name": "콩나물밥c", "ingredients": "멥쌀(백미)/친환경 44.41g\n보리(쌀보리)/친환경 3.3g\n당근/껍질제거(깐것) 7.15g\n마늘/껍질제거(깐것), 꼭지제거 0.94g\n콩나물/친환경 25.87g\n표고버섯/친환경 4.68g\n부추/친환경 1.87g\n파(실파)/껍질제거(깐것) 0.94g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.47g\n다시마/말린것(건조) 0.17g\n한우(우둔)/가는채 14.03g\n영양강화제(채소칼슘) 7.71g\n설탕(황설탕)/친환경 1.4g\n참기름 0.94g\n해바라기유 0.06g\n간장(양조간장)/국산 4.68g\n고춧가루 0.47g\n소금(꽃소금) 0.23g", "method": "전처리\n① 모든 채소류는 소독 후 흐르는 물로 세척한다\n② 부추는 1cm 길이로 절단한다\n③ 당근, 표고버섯은 얇게 채썰기 한다\n④ 쇠고기는 소금으로 밑간한다\n⑤ 콩나물은 준비한다\n\n 조리방법\n① 쌀과 찹쌀을 고슬하게 밥으로 짓는다\n② 쇠고기를 먼저 볶은 후 당근, 표고버섯을 넣어 함께 볶는다\n③ 콩나물은 소금을 약간 넣어 삶는다\n④ 삶은 콩나물에 파, 마늘, 참기름을 넣어 무친다\n⑤ 콩나물 무침에 쇠고기 채소 볶음을 넣어 버무린다\n⑥ 밥이 완성되면 준비된 재료를 넣어 고루 섞는다\n\n양념간장\n① 간장과 다시물을 넣어 끓인 후 식힌다\n② 식힌 양념간장에 고춧가루, 참깨, 참기름, 부추를 넣어 섞는다\n\n 배식 및 유의사항\n① 완성된 밥에 양념간장을 곁들여 배식한다\n② 시간 관리 철저히 준수한다\n③ 흰밥은 몇인분 정도 남긴다", "notes": ""}, {"name": "마카로니콘샐러드c", "ingredients": "당근/껍질제거(깐것) 2.75g\n오이 7.15g\n파스타(마카로니) 7.15g\n마요네즈(유정란) 11.56g\n옥수수통조림 13.76g", "method": "마카로니콘샐러드\n\n■ 전처리\n① 오이, 당근 등 채소는 이물 및 상태를 확인한다.\n② 모든 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 재료는 모두 사각으로 썬다.\n④ 오이는 소금을 넣어 살짝 절인 후 물기를 제거한다.\n⑤ 콘옥수수는 체에 밭쳐 물기를 제거한다.\n\n■ 조리방법\n① 준비된 모든 재료를 한데 넣어 고루 섞는다.\n② 마요네즈를 넣어 골고루 버무린다.\n③ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 배식 직전에 버무려 신선도를 유지한다.\n② 수분이 많아지지 않도록 재료의 물기를 충분히 제거한다.", "notes": ""}, {"name": "양송이크림스프c", "ingredients": "양파/껍질제거(깐것) 9.36g\n양송이버섯 9.36g\n감자/껍질제거(깐것) 9.91g\n파슬리/말린것(건조) 0.06g\n분말(크림수프분말) 13.76g\n후추(검은색) 0g", "method": "■ 전처리\n\n① 양송이버섯은 슬라이스한다.\n\n② 양파는 다지고 감자는 얇게 썬다.\n\n③ 감자 일부는 삶아 곱게 갈아 준비한다.\n\n■ 조리방법\n\n① 솥에 양파와 감자를 넣고 볶다가 양송이버섯을 넣어 함께 볶는다.\n\n② 물을 넣고 감자가 충분히 익을 때까지 끓인다.\n\n③ 삶아 갈아둔 감자를 넣어 골고루 풀어준다.\n\n④ 분말크림스프를 물에 풀어 덩어리지지 않도록 준비한다.\n\n⑤ 솥에 크림스프를 넣고 눌어붙지 않도록 저어가며 끓인다.\n\n⑥ 후추로 기본 간 후 필요 시 추가 간 조절한다.\n\n⑦ 마지막에 건파슬리를 넣어 마무리한다.\n\n⑧ 배식 시간 동안 농도가 짙어지지 않도록 보온 상태를 조절하여 제공한다.", "notes": ""}, {"name": "짬뽕국c", "ingredients": "당근/껍질제거(깐것) 4.4g\n마늘/껍질제거(깐것), 꼭지제거 1.65g\n무(조선무)/국산 2.75g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 9.36g\n시금치 7.15g\n파(대파)/껍질제거(깐것) 2.2g\n멸치(큰멸치, 대멸) 1.1g\n오징어/냉동 13.76g\n홍합살/국산 13.76g\n다시마/말린것(건조) 1.1g\n고춧가루/국산 0.55g\n소금(꽃소금) 0.55g\n짬뽕소스 5.5g\n후추(검은색) 0g\n죽순통조림(채) 0g", "method": "■ 전처리\n① 오징어는 해동 후 이물 및 상태를 확인하고 세척하여 물기를 제거한다.\n② 홍합살은 냉장 상태에서 이물 및 상태를 확인한 후 세척하여 물기를 제거한다.\n③ 당근, 무, 양파, 시금치, 대파, 마늘은 세척하여 준비한다.\n④ 당근과 무는 채 썰고, 양파는 채 썬다.\n⑤ 시금치는 먹기 좋은 크기로 썬다.\n⑥ 대파는 어슷 썰고, 마늘은 다진다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 별도 팬에서 기름과 고춧가루로 고추기름을 만든 후 육수에 넣는다.\n③ 육수에 오징어와 홍합살을 넣고 끓인다.\n④ 무, 당근, 양파를 넣고 끓인다.\n⑤ 짬뽕소스를 넣어 기본 간을 한다.\n⑥ 시금치와 대파를 넣고 한 번 더 끓인다.\n⑦ 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 해산물은 질겨지지 않도록 과도한 가열을 피한다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "한돈한우츠쿠네c", "ingredients": "떡갈비 73.2g", "method": "오븐 습 30% 160도 10분 관찰조리\n떡이 말랑하지 않으면 5분정도 더 돌리기", "notes": ""}, {"name": "목살스테이크c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 2.2g\n양파/껍질제거(깐것) 6.05g\n양송이버섯 7.15g\n고구마/맛탕용 13.76g\n돼지고기(목살)/스테이크용 66g\n물엿(쌀물엿) 2.75g\n전분(감자전분(칼슘강화)) 0g\n버터 1.65g\n데리야끼소스 4.95g\n스테이크소스 9.36g\n스테이크소스(갈릭스테이크소스) 2.75g\n우스터소스 1.1g\n토마토케첩 4.95g\n핫소스 0g\n후추(검은색) 0g\n청주 3.85g", "method": "① 돼지목살은 큐브 형태로 입고된 것을 사용한다.\n\n② 콤비오븐(습열 40%) 180도에서 20분간 1차 초벌구이 한다.\n\n③ 소스는 볶음솥에 갈은 양파를 넣어 끓인 후 전분으로 농도를 조절한다.\n\n④ 마늘은 편으로 썰어 콩기름에 버무린 후 코팅팬에서 노릇하게 구워낸다.\n\n⑤ 양송이버섯은 슬라이스하여 준비한다.\n\n⑥ 고구마는 물에 담가 전분기를 제거한 후 찌거나 오븐에 구워 익힌다.\n\n⑦ 1차 구이한 목살 위에 양송이버섯과 구운 마늘을 올리고 소스를 고루 바른다.\n\n⑧ 콤비오븐(습열 30%) 200도에서 10분간 2차 구이한다.\n※ 온도 및 시간은 학교 여건에 따라 조절한다.\n\n⑨ 완성된 목살스테이크와 고구마를 함께 배식한다.\n\n하송서안이가,우스타소스,1kg제품, 무첨가제품,국내산,유기농원재료,상응이상제품\n하송 스테이크소스 또는 동급 이상", "notes": ""}, {"name": "김말이c", "ingredients": "해바라기유 2.06g\n튀김(김말이튀김) 50g", "method": "튀김   또는 열풍오븐 160도 5분 ->조금 질김\n사옹원 김말이 25g 또는 동급 이상", "notes": ""}, {"name": "로제떡볶이c", "ingredients": "파슬리/말린것(건조) 0g\n메추리알 9.91g\n설탕(황설탕) 1.1g\n떡볶이떡/국산 39g\n당면(칼슘당면) 13.76g\n분말(마늘크림수프분말) 0g\n버터 3.85g\n우유 5.5g\n크림(생크림) 3.85g\n스파게티소스(로제소스) 9.36g\n베이컨/국산 3.85g\n소시지(비엔나소시지) 18.16g", "method": "① 떡볶이 분말은 물에 잘 풀어놓는다\n\n② 버터에 베이컨 썬 것과 소세지를 넣고 볶다가 로제(스파게티)소스(파르팜 투움바 로제소스)를 넣고 끓여준다\n\n③ 물에 풀어놓은 떡볶이 분말(오뚜기 로제분말)을 넣으면서 농도와 간을 본다\n(조금 매콤하므로 간을 보면서 끓인다)\n\n④ 휘핑크림과 우유를 넣어준다. 설탕도 추가하여 새콤한 맛을 없애준다\n\n⑤ 떡을 넣고 끓여준다\n\n⑥ 거의 익어가면 간을 마지막으로 보고, 마지막으로 파슬리가루를 넣어준다\n\n참고사항\n깨, 참기름, 파는 넣지 않는다\n양파 채썬 것을 넣지 않아야 더 깔끔함.", "notes": ""}, {"name": "미역레몬무침c", "ingredients": "레몬 3.03g\n당근/껍질제거(깐것) 0.22g\n마늘/껍질제거(깐것), 꼭지제거 0.55g\n양파/껍질제거(깐것) 0.55g\n오이 18.16g\n파(실파)/껍질제거(깐것) 1.1g\n깨(참깨) 0.55g\n미역/말린것(건조), 자른것 0.72g\n설탕(황설탕) 1.65g\n소금(꽃소금) 0.99g\n식초(사과식초) 2.31g", "method": "1. 미역을 불린다.\n2. 레몬, 오이는 소독한 후 부채모양으로 자르고 당근, 양파는 소독한 후 채썰기를 한다. \n3. 미역을 데친후 차게 식힌다.\n4. 미역을 양념과 함께 무친다.\n5. 레몬을 섞어 배식한다.\n\n요리팁(주의점) : 레몬을 요리 마지막에 넣어야 향이 강하다.", "notes": ""}, {"name": "북어두부국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.4g\n무(조선무)/껍질제거(깐것) 9.35g\n파(대파)/껍질제거(깐것) 1.4g\n멸치(큰멸치, 대멸) 0.94g\n명태(황태)/채썬것(세절) 2.81g\n다시마/말린것(건조) 0.94g\n달걀(전란) 7.01g\n두부/부침용 12.62g\n들기름/국산 0.47g\n간장(재래간장)/전통식품인증 0g\n소금(꽃소금) 0.47g\n후추 0g", "method": "■ 전처리\n\n① 북어채는 채썰어진 상태로 오며 이물 제거 후 물에 살짝 불려 물기를 제거한다\n② 무는 껍질을 제거하고 나박썰기 한다\n③ 대파는 어슷 썬다\n④ 멸치와 다시마는 육수용으로 준비한다\n⑤ 두부는 깍둑썰기 한다\n⑥ 달걀은 풀어서 준비한다\n\n■ 조리방법\n\n① 멸치와 다시마로 육수를 우려낸다\n② 육수에 무를 넣고 먼저 끓인다\n③ 불린 북어채를 넣고 끓인다\n④ 두부를 넣고 한소끔 끓인다\n⑤ 간장과 소금으로 간을 맞춘다\n⑥ 풀어둔 달걀을 넣어 부드럽게 익힌다\n⑦ 마지막에 대파를 넣고 마무리한다", "notes": "북어는 바로 쓰면 비린맛 날 수 있음 → 짧게 불리기 필수\n너무 오래 불리면 식감 없어짐 → 1~2분 정도만\n두부는 너무 일찍 넣으면 부서질 수 있음 → 중간 이후 투입"}, {"name": "오징어왕다리튀김c", "ingredients": "해바라기유 0.22g\n너겟(오징어너겟) 53g", "method": "씨앤아이 50g 왕다리짱 가라아케, 뿌링클가루", "notes": ""}, {"name": "시금치무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n시금치/친환경 25.87g\n고추(붉은고추(홍고추)) 0.55g\n파(실파)/껍질제거(깐것) 1.65g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n참기름 0.55g\n소금(꽃소금) 0.55g", "method": "1. 시금치는 데쳐서 썰어서 물기를 제거한다\n2. 양념 - 소금, 참기름, 실파,  깨, 마늘", "notes": ""}, {"name": "두부구이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(쪽파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것 0g\n물엿 1.65g\n설탕(황설탕) 0.55g\n두부(칼슘두부) 60.54g\n전분(고구마전분)/국산 0g\n참기름 0.55g\n콩기름(대두유) 0.55g\n간장(양조간장) 4.95g\n고춧가루 0.55g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 두부는 이물 및 상태를 확인한 후 깨끗이 씻어 납작하게 썬다.\n② 마늘과 대파는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 마늘은 다지고, 대파는 송송 썬다.\n\n■ 조리방법\n① 참기름, 다진 마늘, 고춧가루, 깨, 대파, 간장을 넣어 양념장을 만든다.\n② 두부는 소금으로 밑간한 후 전분을 고루 묻힌다.\n③ 오븐팬에 두부를 올려 오븐에서 노릇하게 굽는다. (관찰조리)\n④ 구워낸 두부에 양념장을 곁들여 제공한다.\n\n■ 배식 및 주의사항\n① 두부가 부서지지 않도록 취급에 주의한다.\n② 양념장은 별도로 제공하거나 배식 직전에 곁들인다.", "notes": "1.두부는 검수시 10도이하여야 하며 검식시 맛과 냄새에 이상이 없어야 한다.\n2.냉장고 보관"}, {"name": "열대모듬과일c", "ingredients": "망고/냉동 28.05g\n블루베리/냉동 4.68g\n시럽(아가베시럽) 4.68g", "method": "1. 냉동상태의 열대과일과 블루베리, 망고를 잘 혼합한후 시럽에 버무리기\n* 포장 소독 철저", "notes": ""}, {"name": "심쿵하트단무지c", "ingredients": "단무지(한입단무지) 28.05g", "method": "1박스 2kg -> 고형량 1.2kg 420±20개  1인 5개 정도", "notes": ""}, {"name": "달콘치킨c", "ingredients": "수제치킨텐더 71.55g", "method": "자연품은 달콘치킨 뼈없는사이M 다리살 60g(닭고기 국내산 94.6%), 크럼파우더, 그랩파우더, 옥수수 또는 동급 이상\n\n■ 조리방법\n\n① 닭고기에 크럼파우더를 골고루 묻힌다.\n\n② 오븐팬에 닭고기를 겹치지 않게 담고, 윗면에 식용유를 고르게 바른다.\n\n③ 오븐에서 노릇하게 구워 중심온도 75℃ 이상을 확인한다.\n\n④ 구워 나온 닭고기에 그랩파우더 1/3을 먼저 뿌린 후 살짝 식힌다.\n\n⑤ 나머지 그랩파우더 1/3은 배식 직전에 한 번 더 뿌려 제공한다.\n\n⑥ 옥수수는 냉동상태 그대로 오븐팬에 담고, 습 없이 건열 180℃에서 약 10분간 관찰조리한다.\n\n⑦ 구워낸 옥수수는 배식 직전에 그랩파우더 1/3을 골고루 뿌려 버무린다.", "notes": ""}, {"name": "연두부/양념장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.94g\n파(대파) 0.94g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.23g\n설탕(황설탕)/친환경 0.47g\n연두부 60.78g\n참기름 0.47g\n간장(양조간장) 4.68g\n고춧가루 0.47g", "method": "① 연두부는 개봉 후 형태가 유지되도록 조심히 바트에 담아 냉장 보관한다.\n\n② 배식 직전까지 냉장 상태를 유지한다.\n\n③ 쪽파는 염소소독(100ppm, 5분) 후 2회 헹군 뒤 송송 썬다.\n\n④ 마늘도 염소소독 후 헹궈 다진다.\n\n⑤ 양념장을 만든다.\n간장, 고춧가루, 참기름, 깨, 다진 마늘, 송송 썬 쪽파를 넣어 골고루 섞는다.\n\n⑥ 배식 시 바트에 담긴 연두부를 국자 또는 전용 스푼으로 떠서 제공한다.\n\n⑦ 연두부 위에 양념장을 얹어 제공한다.", "notes": ""}, {"name": "흑임자부추무침c", "ingredients": "부추 11.56g\n깨(검정깨(흑임자))/볶은것 0g\n참기름 0g\n드레싱(참깨흑임자드레싱) 11.01g", "method": "① 부추는 깨끗이 세척 후 3~4cm 길이로 절단한다.\n\n② 물기를 충분히 제거한다.\n\n③ 배식 직전에 부추에 흑임자드레싱을 넣고 고루 버무린다.\n\n④ 기호에 따라 참기름을 소량 넣어 마무리한다.\n\n참깨흑임자드레싱 신세계 또는 동급 이상, 땅콩알러지 없는 것", "notes": ""}, {"name": "숙주나물김무침c", "ingredients": "당근/껍질제거(깐것) 2.2g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n숙주나물 24.77g\n파(실파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n김가루 1.1g\n참기름 0.55g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n\n① 숙주나물은 세척 후 끓는 물에 소금을 넣어 데친 뒤 찬물에 헹구어 충분히 식힌다\n② 실파와 마늘은 세척 후 사용 용도에 따라 처리한다\n생으로 사용할 경우: 염소소독(100~130ppm) 후 냄새가 나지 않을 때까지 세척\n가열하여 사용할 경우: 소독 없이 조리 가능\n\n③ 실파는 송송 썰고, 마늘은 다진다\n\n■ 조리방법\n\n① 데친 숙주나물은 물기를 충분히 제거한다\n② 숙주나물에 실파, 마늘, 참깨, 참기름을 넣는다\n③ 간을 맞추어 고루 무친다\n④ 기호에 따라 실파와 마늘을 먼저 볶아 사용하면 풍미를 높일 수 있다", "notes": ""}, {"name": "쑥갓두부무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n쑥갓 13.76g\n파(실파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n설탕(황설탕)/친환경 0.55g\n두부/부침용 18.71g\n참기름 1.1g\n소금(꽃소금) 0.55g", "method": "① 쑥갓은 시든 잎을 제거하고 깨끗이 다듬어 준비한다\n② 두부는 세척 후 물기를 제거하고 곱게 다진다\n\n③ 끓는 물에 소금을 넣고 쑥갓을 넣어 색이 선명해지도록 데친다\n④ 데친 쑥갓은 찬물에 헹군 후 물기를 꼭 짠다\n\n⑤ 쑥갓, 다진 두부, 다진 파, 다진 마늘을 넣는다\n⑥ 고운 소금, 참기름, 흰깨를 넣어 골고루 무친다\n\n⑦ 배식 20분 전에 2회로 나누어 무쳐 제공한다", "notes": ""}, {"name": "팽이미소된장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 5.5g\n팽이버섯 16.51g\n파(실파)/껍질제거(깐것) 1.55g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n두부/찌개용 11.56g\n유부/슬라이스 4.4g\n된장(일본된장) 6.7g", "method": "■ 전처리\n① 무는 씻어서 나박썰기 한다.\n② 팽이버섯은 밑동을 제거하고 2~3cm 길이로 잘라 깨끗이 씻어 둔다\n③ 두부는 깍둑모양으로 썰어 둔다\n④ 실파는 송송 썰어 둔다\n\n■ 조리방법\n① 다시마로 국물을 우려낸다\n② 무를 넣고 한소끔 끓인다\n③ 된장을 풀어 넣는다\n④ 팽이버섯, 두부, 다진 마늘을 넣고 끓인다\n⑤ 마지막에 실파를 넣고 간을 맞춘다", "notes": ""}, {"name": "오이지무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.94g\n파(실파)/껍질제거(깐것) 0.94g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.23g\n물엿(황물엿) 0g\n설탕(황설탕)/친환경 0.47g\n참기름 0.47g\n장아찌(오이지) 28.05g\n고춧가루 0.23g", "method": "1. 채썰어진 오이지를 꼭 짠다.\n2. 분량의 양념에 무친다.오이지는 물을 잘 빼는게 맛을 좌우 합니다. 짠물을 너무 적게 우리면 음식이 짜지고, 너무 많이 우리면 싱거워 맛이 없습니다. 신경써주시고, 포장채 세척 소독 꼭 실시해주세요", "notes": ""}, {"name": "돈육김치찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 5.5g\n고추(풋고추(청고추)) 0.55g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n돼지고기(앞다리, 전지) 19.26g\n두부(칼슘두부) 13.76g\n김치(배추김치)/숙성시킨것 27.52g\n고춧가루 0.55g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 돼지고기는 이물 및 상태를 확인한 후 먹기 좋은 크기로 썬다.\n② 배추김치는 이물 및 상태를 확인한다.\n③ 양파, 대파, 마늘, 풋고추는 세척하여 준비한다.\n④ 양파는 채 썰고, 대파와 풋고추는 어슷 썬다.\n⑤ 마늘은 다지고, 두부는 먹기 좋은 크기로 썬다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 다른 솥 또는 팬에서 돼지고기를 먼저 볶다가 김치를 넣어 함께 볶고, 고춧가루를 넣어 색을 낸다.\n③ 볶은 재료를 육수에 넣고 끓인다.\n④ 양파를 넣고 끓인다.\n⑤ 두부와 풋고추를 넣고 한 번 더 끓인다.\n⑥ 마늘과 대파를 넣고 끓인 후 소금으로 간을 맞춘다.\n\n■ 배식 및 주의사항\n① 김치와 돼지고기를 충분히 볶아 깊은 맛을 낸다.\n② 두부가 부서지지 않도록 마지막에 넣는다.\n③ 국물과 건더기를 균일하게 배식한다.", "notes": "*콩나물 5g정도를 넣어도 좋다"}, {"name": "삼치카레구이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n삼치살 66.04g\n밀가루(중력분)/국산 0g\n분말(카레분말)/순한맛 1.65g\n전분(감자전분(칼슘강화)) 1.1g\n튀김가루 3.85g\n해바라기유 0.06g\n소금(꽃소금) 0.55g\n청주 1.1g", "method": "① 모든 재료는 신선도, 온도, 유통기한을 확인 후 입고한다.\n② 삼치는 세척 후 마늘, 생강, 청주, 소금으로 밑간하여 재워둔다.\n③ 튀김가루, 밀가루, 카레가루를 혼합한 가루를 삼치에 골고루 묻힌다.\n④ 오븐 석쇠에 삼치를 올리고 표면에 기름을 살짝 바른다.\n⑤ 열풍 오븐 210℃에서 약 25분간 조리한다.", "notes": "중심온도 확인 필수\n배식까지 온도 유지\n튀어오르는 기름 및 바닥의 미끄럼에 주의"}, {"name": "참치김치찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 7.15g\n감자/껍질제거(깐것) 9.91g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마(뿌리다시마)/말린것(건조) 1.1g\n고추장/전통식품인증 1.65g\n김치(맛김치)/숙성시킨것 30.27g\n청주 0.99g\n황다랑어유지통조림(참치) 22.01g", "method": "■ 전처리\n\n① 다시마와 멸치를 넣어 다시육수를 우려낸다\n② 김치는 먹기 좋은 크기로 썰고, 김치국물은 고운 체에 걸러 준비한다\n③ 감자는 도톰하게 썰고, 양파는 채썬다\n④ 참치 통조림은 체에 밭쳐 기름기를 제거한 후, 고추장·후추·마늘·청주를 넣어 버무려 비린내를 제거한다\n\n■ 조리방법\n\n① 다시육수에 김치를 넣고 먼저 끓인다\n② 감자와 참치를 넣고 함께 끓인다\n③ 양파, 간마늘, 대파를 넣는다\n④ 간을 보고 부족하면 소금을 추가한다\n⑤ 매운맛은 김치국물로 조절하고, 부족할 경우 고춧가루를 추가한다\n⑥ 충분히 끓여 완성 후 배식한다", "notes": ""}, {"name": "순살대파족발c", "ingredients": "양파/껍질제거(깐것) 9.91g\n느타리버섯 4.95g\n파(대파)/껍질제거(깐것) 4.95g\n돼지족발/친환경 59.99g", "method": "1. 버섯, 양파, 대파를 세척, 전처리 하여 준비한다.\n2. 대파, 버섯을 대파족발과 같이 오븐에 조리하여 준다.\n오븐: 160~170도(습도30%), 15분 관찰조리\n3. 양파는 가열솥에서 따로 볶아준다.\n*오븐에 같이 조리하면 금방 숨이 죽어 따로 조리\n4. 조리가 완료된 대파 족발+야채+양파를 같이 넣어 섞어준다.\n5. 잘 섞어준 대파 족발을 배식통에 담는다.", "notes": ""}, {"name": "부추순대국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.87g\n생강/국산, 껍질제거(깐것) 0.47g\n양파/껍질제거(깐것) 4.68g\n깻잎나물(깨나물) 4.68g\n고추(풋고추(청고추))/일반 0.94g\n부추/친환경 4.68g\n파(대파)/껍질제거(깐것) 1.87g\n깨(들깨)/볶은것, 간것(가루, 분말) 2.81g\n돼지고기(앞다리, 전지)/찌개용 11.69g\n소잡뼈 0g\n젓(새우젓(육젓)) 1.87g\n된장 3.27g\n고춧가루 0.94g\n사골엑기스 4.68g\n소금(꽃소금) 0.47g\n순대/슬라이스 46.75g", "method": "", "notes": ""}, {"name": "유자단무지무침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n피망(청피망)/친환경 1.65g\n피망(홍피망)/친환경 1.65g\n설탕(백설탕)/친환경 1.1g\n게맛살채 9.36g\n단무지(온달슬라이스단무지) 23.12g\n유자청 1.65g", "method": "■ 전처리\n\n① 청피망, 홍피망은 세척 후 곱게 채썬다.\n\n② 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n③ 게맛살채는 결대로 찢은 후 길이가 길 경우 먹기 좋게 절단한다.\n\n④ 단무지는 체에 밭쳐 물기를 충분히 제거한다.\n\n⑤ 유자청과 설탕을 혼합하여 양념을 만든다.\n\n■ 조리방법\n\n① 큰 볼 또는 무침솥에 물기를 제거한 단무지와 게맛살채를 넣는다.\n\n② 청피망, 홍피망을 넣고 고루 섞는다.\n\n③ 준비한 유자청 양념을 넣어 가볍게 버무린다.\n\n④ 단무지 자체 간을 고려하여 기본 간 후 필요 시 추가 간 조절한다.\n\n⑤ 배식 시간을 고려하여 너무 일찍 버무리지 않도록 하며, 배식 직전에 가볍게 재혼합하여 배식한다.", "notes": ""}, {"name": "혼합잡곡밥c", "ingredients": "멥쌀(백미) 46.78g\n혼합잡곡 3.3g\n영양강화제(채소칼슘) 7.71g", "method": "■ 전처리\n① 쌀과 혼합잡곡은 각각 이물 및 상태를 확인한다.\n② 쌀과 혼합잡곡은 각각 깨끗이 세척하여 물기를 뺀다.\n③ 기능성찹쌀(칼슘강화, 칼슘철분강화)은 세척하지 않고 사용한다.\n\n■ 조리방법\n① 세척한 쌀과 혼합잡곡에 기능성찹쌀을 함께 넣어 골고루 혼합한다.\n② 밥솥에 나누어 담고 물을 맞춘다.\n③ 취사기를 이용하여 밥을 짓는다.\n④ 취사 전 쌀과 잡곡이 균일하게 섞이도록 한다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 저어준다.", "notes": ""}, {"name": "쇠고기무국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.4g\n무(조선무)/국산 21.04g\n양파/껍질제거(깐것) 7.01g\n고추(붉은고추(홍고추)) 0g\n파(대파)/껍질제거(깐것) 1.4g\n다시마/말린것(건조) 0.94g\n한우(양지) 16.36g\n간장(어간장) 0.55g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n\n① 무, 양파, 마늘, 대파는 세척 후 사용한다.\n② 무는 나박썰기 또는 은행잎썰기로 썬다.\n③ 양파는 채썰고, 대파는 어슷썬다.\n④ 마늘은 다진다.\n⑤ 한우 양지는 핏물을 제거한다.\n\n■ 조리방법\n\n① 냄비에 물과 다시마를 넣어 육수를 우린 후 건져낸다.\n② 냄비에 양지를 넣고 끓여 거품을 제거한다.\n③ 무를 넣고 함께 끓인다.\n④ 무가 익으면 마늘과 양파를 넣는다.\n⑤ 간을 맞추고 충분히 끓인다.\n⑥ 마지막에 대파를 넣어 마무리한다.\n\n■ 참고사항\n거품 제거로 맑은 국물 유지\n무는 충분히 익혀 단맛을 끌어낸다", "notes": ""}, {"name": "토마토큐브치즈샐러드c", "ingredients": "아보카도 9.36g\n토마토(대추방울토마토) 9.36g\n모둠새싹/친환경 3.3g\n치즈(구슬모양치즈) 7.15g\n간장(양조간장) 4.4g\n매실청 1.65g\n발사믹글레이즈 2.75g", "method": "■ 전처리\n① 방울토마토, 모둠새싹은 야채소독액 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n② 냉동 아보카도는 배식 시간을 고려하여 사용 직전에 해동한다.\n③ 방울토마토는 반으로 자른다.\n④ 모둠새싹은 물기를 제거한다.\n\n■ 조리방법\n① 아보카도, 방울토마토, 모둠새싹, 큐브치즈를 볼에 담는다.\n② 간장, 매실청, 발사믹글레이즈를 혼합하여 드레싱을 만든다.\n③ 배식 직전에 드레싱을 넣고 가볍게 버무린다.\n\n■ 배식 고려\n아보카도는 해동 후 빠르게 사용하여 물러짐을 방지한다.\n드레싱은 배식 직전에 혼합하여 수분 발생을 최소화한다.", "notes": ""}, {"name": "쇠고기버섯죽c", "ingredients": "멥쌀(백미)/친환경 5.5g\n당근/껍질제거(깐것) 1.4g\n마늘/껍질제거(깐것), 꼭지제거 0.94g\n양파/껍질제거(깐것) 2.34g\n느타리버섯 4.68g\n표고버섯/친환경 4.68g\n부추/친환경 1.87g\n파(실파)/껍질제거(깐것) 1.87g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.23g\n멸치(큰멸치, 대멸) 0.94g\n김가루 0.94g\n다시마/말린것(건조) 0.94g\n한우(목심, 장정)/다진것 14.03g\n영양강화제(채소칼슘) 22.01g\n참기름 0.47g\n후추 0.07g", "method": "① 쌀은 씻어 충분히 불려 놓는다.\n② 다시마와 멸치를 넣고 끓여 육수를 만든다.\n③ 쇠고기는 잘 다져 준비한다.\n④ 당근, 양파, 버섯은 잘게 다지고, 부추와 실파는 잘게 썬다.\n⑤ 육수에 불린 쌀과 쇠고기, 채소를 넣고 잘 저어가며 끓인다.\n⑥ 죽이 눌어붙지 않도록 계속 저어가며 조리한다.\n⑦ 재료가 충분히 익으면 소금, 후추, 참기름으로 기본 간을 한다.\n(김가루에 간이 있으므로 간은 싱겁게 맞춘다.)\n⑧ 배식 직전에 김가루를 뿌려 제공한다.", "notes": ""}, {"name": "닭다리오븐구이c", "ingredients": "닭고기(다리, 북채)/커틀릿용 104.72g", "method": "", "notes": ""}, {"name": "순두부찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n생강/국산, 껍질제거(깐것) 0g\n양파/껍질제거(깐것) 4.4g\n파(대파)/껍질제거(깐것) 1.65g\n멸치(큰멸치, 대멸) 1.1g\n바지락살 4.4g\n다시마/말린것(건조) 1.1g\n달걀(전란) 4.4g\n돼지고기(앞다리, 전지)/찌개용 16.51g\n두부(순두부) 46.23g\n고추씨기름 0g\n콩기름(대두유) 0g\n간장(어간장)/친환경 0g\n간장(재래간장)/전통식품인증 0.55g\n김치(배추김치)/숙성시킨것 13.76g\n고춧가루 0.55g\n소금(꽃소금) 0g\n해산물소스 5.5g\n청주 1.1g", "method": "전처리실\n1.고춧가루를 고추기름을 낸 후 멸치,다시마 우린 물을 넣는다.\n2.배추김치 송송썰고 야채는 채썬다.(김치국물 따로 담아놓기)\n3. 계란 파각하기\n조리실\n1. 돼지고기를 볶다가 절반이상 익으면 김치를 넣고 볶는다. \n2. 육수에 1을 넣고 끓이다 순두부를 넣고 간하여 조갯살을 넣고 끓인다.\n3. 마지막에 달걀을 풀어 넣는다.", "notes": ""}, {"name": "콩나물무침c", "ingredients": "당근/껍질제거(깐것) 5.5g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n콩나물/친환경 20.91g\n파(실파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.25g\n참기름 0.25g\n간장(어간장) 0.2g\n소금(꽃소금) 0.37g", "method": "■ 전처리\n① 콩나물은 이물 및 상태를 확인한다.\n② 콩나물은 소금을 넣은 물에 삶는다.\n③ 대파와 마늘은 세척 후 준비하여 다진다.\n\n■ 조리방법\n① 삶은 콩나물은 찬물에 충분히 헹군다.\n② 물기를 제거한 후 소독된 용기에 담는다.\n③ 볶아 둔 파·마늘을 넣고 고루 무친다.\n④ 배식 시간에 맞추어 1, 2차로 무친다.", "notes": "수분이 생기지 않도록 콩나물의 물기를 충분히 제거한다."}, {"name": "15곡밥c", "ingredients": "멥쌀(백미)/친환경 42.08g\n혼합15곡 3.27g\n영양강화제(채소칼슘) 7.15g", "method": "■ 전처리\n① 멥쌀, 혼합15곡은 각각 세척한다.\n② 칼슘강화찹쌀은 세척하지 않고 사용한다.\n\n■ 조리방법\n① 세척한 멥쌀, 혼합15곡과 칼슘강화찹쌀을 고루 혼합한다.\n② 취사기에 균일하게 분배하여 담는다.\n③ 취사기를 이용하여 취사한다.\n\n■ 참고\n혼합15곡은 종류에 따라 식감 차이가 있으므로 필요 시 충분히 불려 사용한다.", "notes": ""}, {"name": "시래기된장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.4g\n무시래기/말린것(건조), 삶은것 21.04g\n파(대파)/껍질제거(깐것) 1.4g\n멸치(큰멸치, 대멸) 0.94g\n다시마/말린것(건조) 0.94g\n된장 6.08g\n소금(꽃소금) 0.23g", "method": "1. 다시마육수를 낸다.\n2. 무청은 콩가루와 찹쌀가루 버무리기\n3. 된장을 푼 물에 넣고 끓이기 6월 맛없음. 억새므로 꼭 껍질 제거해야 함.", "notes": ""}, {"name": "청국장찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n양파/껍질제거(깐것) 7.15g\n감자/껍질제거(깐것) 9.36g\n파(대파) 1.65g\n파(대파)/껍질제거(깐것) 1.65g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n한우(목심, 장정)/국용 7.15g\n두부(칼슘두부) 13.76g\n된장 5.5g\n청국장 6.05g\n김치(배추김치)/숙성시킨것 13.76g\n고춧가루 0g", "method": "■ 전처리\n① 맛김치는 이물 및 상태를 확인한다.\n② 대파와 마늘은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 대파는 썰고, 마늘은 다진다.\n④ 두부는 적당한 크기로 썬다.\n⑤ 소고기는 핏물을 제거한다.\n\n■ 조리방법\n① 솥에 물을 넣고 다시마와 멸치를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 청국장을 풀어 넣고 끓인다.\n③ 핏물을 제거한 고기를 넣고 끓이며 떠오르는 거품은 제거한다.\n④ 맛김치를 넣고 충분히 끓인다.\n⑤ 재료가 어느 정도 익으면 두부, 대파, 마늘을 넣는다.\n⑥ 한 번 더 끓인 후 마지막에 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 청국장은 타지 않도록 저어가며 끓인다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": "고기는 검수 후 바로 냉장고에 입고"}, {"name": "궁중떡볶이c", "ingredients": "당근/껍질제거(깐것) 4.95g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 9.36g\n표고버섯/친환경 4.95g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것, 껍질제거(깐것) 0g\n한우(우둔)/굵은채 11.56g\n물엿(쌀물엿) 1.65g\n설탕(황설탕)/친환경 0.55g\n조랭이떡/국산 46.78g\n참기름 0.55g\n간장(양조간장) 2.2g\n소갈비양념 18.71g\n소금(볶은소금) 0g\n후추(검은색) 0g", "method": "1. 떡볶이떡을 씻은 후 간장과 참기름을 바르면서 떼워놓는다.\n2. 쇠고기를 간장,마늘 다진하 청주 후추 설탕에 재워 놓는다. \n3. 느타리 표고는 살짝 데쳐 찢은 후 양념장(간장 마늘 파 후누 참기름)에 재워 놓는다.\n4. 당근과 양파는 나박썰기하고 양배추는 채썬다\n5. 모든재료를 일반팬에 담아 콤비(건.습열)180도에 18분간 조리한다.* 예열은 50정도 높게 잡는다.* 콤비 180도 18분", "notes": ""}, {"name": "슬림단무지c", "ingredients": "단무지(부채단무지) 26.42g", "method": "", "notes": ""}, {"name": "자장면c", "ingredients": "당근/껍질제거(깐것) 3.85g\n마늘/껍질제거(깐것), 꼭지제거 1.4g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 11.01g\n감자/껍질제거(깐것) 9.91g\n양배추/껍질제거(깐것) 11.01g\n파(대파)/껍질제거(깐것) 1.1g\n호박(애호박) 8.26g\n한우(우둔)/다진것 16.51g\n설탕(황설탕)/친환경 2.2g\n자장면/냉동 107.32g\n분말(자장분말) 8g\n해바라기유 0.06g\n춘장(볶음춘장(자장)) 7g\n소금(꽃소금) 0.47g\n후추 0g\n청주 0.84g", "method": "① 고기를 생강즙, 청주를 넣어 밑간한 후 냉장 보관한다.\n\n② 양파, 애호박, 양배추, 당근, 감자는 작은 깍둑썰기로 준비한다.\n\n③ 볶음솥에 콩기름을 두르고 준비한 채소를 각각 따로 볶는다.\n(소량의 소금 첨가 / 채소 → 고기 순서로 진행)\n\n④ 고기는 콩기름을 두르고 다진 마늘을 넣어 볶다가 고기를 넣어 충분히 익힌다.\n\n⑤ 춘장은 콩기름을 넉넉히 넣고 약한 불에서 충분히 볶는다.\n(쓴맛 제거 목적)\n→ 춘장이 거의 볶아졌을 때 황설탕을 넣어 섞는다.\n\n⑥ 국솥에 물을 넣고 끓으면\n볶아둔 채소, 돈육, 춘장, 굴소스를 넣어 끓인다.\n→ 전분물을 풀어 넣어 농도를 맞춘다.\n→ 싱거울 경우 소금으로 간을 맞춘다.\n\n⑦ 면은 냉동면을 끓는 물에 데친 후\n얼음물에 헹궈 물기를 제거한다.\n→ 올리브유를 소량 버무려 밥판에 담는다.", "notes": ""}, {"name": "통밀밥c", "ingredients": "멥쌀(백미) 46.78g\n통밀/친환경 3.3g\n영양강화제(채소칼슘) 7.15g", "method": "■ 조리방법\n① 쌀과 잡곡은 각각 깨끗이 세척한다.\n② 세척한 쌀과 잡곡을 밥팬에 골고루 나누어 담는다.\n③ 취사기를 이용하여 밥을 짓는다.\n④ 취사 전 쌀과 잡곡이 잘 혼합되도록 한다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "차조밥c", "ingredients": "멥쌀(백미) 44.03g\n차조 3.3g\n영양강화제(채소칼슘) 7.71g", "method": "■ 조리방법\n① 쌀과 잡곡(차조)은 각각 깨끗이 세척한다.\n② 세척한 쌀과 잡곡을 밥팬에 골고루 나누어 담는다.\n③ 취사기를 이용하여 밥을 짓는다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "돈육김치볶음&두부부침c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n돼지고기(삼겹살)/국산 30g\n물엿(황물엿) 2.75g\n설탕(황설탕)/친환경 1.65g\n두부/부침용 58.89g\n들기름/국산 0.55g\n참기름 0g\n해바라기유 0.28g\n간장(양조간장) 1.1g\n김치(배추김치)/숙성시킨것 62.19g\n고춧가루 0.55g\n청주 2.2g", "method": "두부는 검수시 온도 및 유통기한 확인하여 냉장고 입고(이상 있을시 반품조치)기타 공산품도 모두 유통기한 및 포장상태확인 후 입고1.두부는 깨끗이 씻어 납작하게 썰어 준비 (3kg-48쪽/60g) \n두부를 부치기 전에 소금간을 해서 물기를 빼면 두부가 단단해져서 잘 달라붙지 않아요 \n부침기이용시 부침기를 충분히 달군 후 식용유를 넣고 부쳐야 함 또는 오브에 부침조리 가능\n\n2. 김치는 먹기좋은 크기로 썬다.\n3. 돼지고기에 생강과 마늘 갈은것, 미림, 설탕을 넣고 재워둔다. (삼겹살은 끓는 물에 살짝 데쳐서 기름을 제거후 조리하여야 함)\n4. 김치와 재워둔 고기를 고루 섞는다.\n5. 볶음솥에 기름과 들기름을 넣고 삽겹살김치를 볶으며 대파를 넣는다. 거의 다 볶아지면 참깨를 뿌린다.", "notes": ""}, {"name": "초코라떼c", "ingredients": "두유(초코두유) 100g", "method": "청정원 미니초코라떼 100ml 1급A원유 30% 국산, 세균수기준 또는 동급 이상", "notes": ""}, {"name": "꽃비빔밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n보리(쌀보리)/친환경 3.3g\n찹쌀(현미)/친환경 3.3g\n당근/껍질제거(깐것) 9.36g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 9.36g\n식용꽃 4g\n콩나물/친환경 18.71g\n표고버섯/친환경 9.36g\n시금치/친환경 9.3g\n파(대파)/껍질제거(깐것) 3.3g\n호박(서양호박) 18.71g\n호박(애호박) 0g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n한우(우둔)/가는채 16.51g\n영양강화제(채소칼슘) 7.15g\n설탕(황설탕)/친환경 1.1g\n참기름 0.55g\n콩기름(대두유) 0g\n고추장(영양강화(칼슘)) 3.85g\n맛술 1.98g\n소금(꽃소금) 0.28g", "method": "■ 전처리\n① 콩나물, 시금치는 깨끗이 세척 후 먹기 좋은 길이로 절단한다.\n② 마늘, 대파는 다진다.\n③ 당근, 표고버섯, 서양호박, 양파는 채 썬다.\n④ 고기는 해동 후 핏물을 제거한다.\n⑤ 식용꽃은 이물 제거 후 흐르는 물에 가볍게 세척하여 물기를 제거한다.\n*채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n■ 조리방법\n① 솥에 물을 끓여 콩나물을 삶은 후 물기를 충분히 제거한다.\n\n② 시금치는 데친 후 냉수에 헹궈 물기를 제거한다.\n\n③ 팬 또는 솥에 식용유를 두르고 한우 우둔을 넣어 강불에서 볶는다.\n\n④ 고기가 80% 이상 익으면 간장, 설탕, 다진마늘을 넣고 볶아 완전히 익힌 후 수분을 날린다.\n마지막에 참기름, 후추를 넣고 마무리한 뒤 식혀둔다.\n\n⑤ 팬에 식용유를 두르고 당근, 표고버섯, 서양호박, 양파를 각각 나누어 볶아 소금으로 기본 간한다.\n(강불에서 빠르게 조리하여 수분 최소화)\n\n④ 콩나물, 시금치, 볶은 채소, 볶은 고기를 솥 또는 대형 볼에 넣고 소금, 참기름, 다진마늘, 깨소금을 넣어 혼합한다.\n(기본 간 후 필요 시 간 조절)\n\n⑤ 비빔장은 고추장, 물엿, 설탕, 다진마늘, 다진대파, 참기름, 물을 혼합하여 약불에서 살짝 끓인 후 식힌다.\n\n⑥ 배식 직전에 밥 위에 혼합 나물을 올려 제공한다.\n\n⑦ 비빔장은 따로 배식한다.\n\n■ 배식 및 중요사항\n\n* 고기 및 채소 수분을 충분히 날려 사용한다.\n* 나물은 배식 직전에 혼합\n* 비빔장은 개별 제공하여 기호 및 염도를 조절한다.\n* 식용꽃은 밥 위에 올려준다.\n(비빔장이 꽃을 덮지 않게 배식)", "notes": ""}, {"name": "로제찜닭c", "ingredients": "양파/껍질제거(깐것) 4.95g\n파슬리/말린것(건조) 0g\n메추리알/껍질제거(깐것) 20.91g\n닭고기(넓적다리)/껍질제거(깐것) 51.18g\n설탕(백설탕) 1.65g\n당면/말린것(건조) 18.71g\n분말(마늘크림수프분말) 1.1g\n버터 1.65g\n우유 6.05g\n크림(생크림) 4.95g\n떡볶이소스/매운맛 0g\n스파게티소스(로제소스) 9.36g", "method": "■ 전처리\n\n① 닭고기는 세척 후 물기 제거한다\n② 감자는 껍질 제거 후 먹기 좋은 크기로 절단한다\n③ 양파는 채썰기 한다\n④ 분모자는 해동 후 먹기 좋은 길이로 절단한다\n⑤ 파슬리는 마무리용으로 준비한다\n\n■ 조리방법\n\n① 닭고기를 먼저 볶아 표면을 익힌다\n\n② 감자와 양파를 넣고 함께 볶는다\n\n③ 물을 넣고 끓이며 감자와 닭이 충분히 익도록 조리한다\n\n④ 토마토소스를 넣어 기본 맛을 만든다\n\n⑤ 우유와 생크림을 넣어 로제소스를 완성한다\n\n⑥ 설탕으로 간을 맞춘다\n\n⑦ 분모자를 넣고 끓이며 말랑해질 때까지 조리한다\n\n⑧ 마지막에 버터를 넣어 풍미를 더한다\n\n⑨ 완성 후 파슬리를 뿌려 마무리한다\n\n■ 작업 포인트\n초등용 → 자극 없이 부드럽게 간 조절\n농도는 밥과 먹기 좋게 걸쭉하게 유지", "notes": ""}, {"name": "콩나물국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/껍질제거(깐것) 4.4g\n콩나물/친환경 18.16g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n간장(어간장) 1.1g\n간장(재래간장)/전통식품인증 1.1g\n소금(꽃소금) 0g", "method": "■ 전처리\n① 콩나물은 이물 및 상태를 확인한다.\n② 콩나물은 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n③ 콩나물은 필요 시 먹기 좋은 길이로 썬다.\n\n■ 조리방법\n① 솥에 물을 넣고 다시마와 멸치를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 콩나물을 넣고 끓인다.\n③ 국간장과 소금을 넣어 간을 맞춘다.\n\n■ 배식 및 주의사항\n① 콩나물이 비리지 않도록 충분히 끓인다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "취나물볶음c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.06g\n취나물 28.1g\n파(실파)/껍질제거(깐것) 1.06g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.53g\n설탕(황설탕)/친환경 0.53g\n들기름/국산 1.59g\n참기름 0g\n해바라기유 0.53g\n간장(재래간장)/전통식품인증 0.53g\n맛술 1.91g", "method": "■ 전처리\n① 취나물은 세척 후 먹기 좋은 길이(약 3cm)로 자른다.\n② 끓는 물에 데친 후 찬물에 헹궈 물기를 제거한다.\n③ 마늘, 실파는 다지거나 송송 썬다.\n\n■ 조리방법\n① 솥에 기름을 두르고 마늘, 실파를 넣어 중불에서 볶아 향을 낸다.\n② 취나물을 넣고 함께 볶는다.\n③ 간장, 맛술, 설탕을 넣어 고루 섞으며 볶는다.\n④ 수분이 적당히 날아가고 간이 배도록 충분히 볶는다.\n⑤ 들기름과 참깨를 넣어 마무리한다.\n⑥ 마지막에 간을 확인하여 필요 시 추가 간을 맞춘다.\n\n*수분이 많지 않도록 볶아 물이 생기지 않게 한다.", "notes": ""}, {"name": "꽃맛살샐러드c", "ingredients": "당근/껍질제거(깐것) 0g\n브로콜리/일반 7.15g\n양배추/껍질제거(깐것) 3.3g\n양배추(적채, 붉은양배추) 2.75g\n메추리알/껍질제거(깐것) 9.36g\n설탕(황설탕) 1.65g\n꽃맛살 18.71g\n마요네즈(유정란) 9.36g\n소금(꽃소금) 0g\n옥수수통조림 7.15g", "method": "", "notes": ""}, {"name": "통콘피자c", "ingredients": "피자(조각피자) 67g", "method": "풀무원 통콘 수제피자 65g 또는 동급 이상", "notes": ""}, {"name": "참외샐러드c", "ingredients": "레몬/일반 1.65g\n블루베리/국산 0g\n참외 23.12g\n다채(그린비타민)싹/친환경 4.4g\n올리브유 9.36g\n소금(꽃소금) 0.55g", "method": "① 참외는 깨끗이 세척 후 껍질 제거하고 씨를 제거한 뒤 한입 크기로 절단한다\n② 그린비타민은 세척 후 물기를 제거하고 먹기 좋은 크기로 절단한다\n③ 참외와 채소를 함께 담는다\n④ 올리브유, 레몬즙, 소금을 넣어 가볍게 버무린다\n⑤ 배식 직전에 혼합하여 제공한다", "notes": ""}, {"name": "열무김치말이국수c", "ingredients": "고추(붉은고추(홍고추)) 0.93g\n깨(참깨)/볶은것, 껍질제거(깐것) 1.4g\n김가루 2g\n소면/소(小), 말린것(건조) 55.04g\n참기름/국산 1.87g\n매실농축액 1.1g\n김치(열무김치) 32.68g\n육수(동치미육수) 150g", "method": "① 동치미육수는 해동 후 설탕과 매실농축액을 넣어 간을 맞추고, 살얼음 상태로 준비한다.\n② 열무김치는 먹기 좋은 크기로 썰어 참기름과 깨를 넣고 가볍게 버무린다.\n③ 끓는 물에 소면을 넣고 삶은 후 찬물에 2~3회 충분히 헹궈 전분기를 제거하고 물기를 뺀다.\n④ 배식용 용기에 면을 담고 양념한 열무김치를 올린다.\n⑤ 살얼음 상태의 동치미육수를 붓는다.\n⑥ 김가루를 마지막에 얹어 완성한다.", "notes": "육수는 약간 달큰하게 (아이들 선호도 ↑)\n얼음 충분히 → 시원해야 잘 먹음\n고추는 장식 수준만 (매운맛 제거)"}, {"name": "쭈꾸미돈육볶음c", "ingredients": "당근/껍질제거(깐것) 3.18g\n마늘/껍질제거(깐것), 꼭지제거 1.59g\n생강/국산, 껍질제거(깐것) 0.53g\n양파/껍질제거(깐것) 11.66g\n감자/껍질제거(깐것) 4.77g\n고추(풋고추(청고추)) 1.06g\n파(대파)/껍질제거(깐것) 1.59g\n호박(애호박) 4.77g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.53g\n주꾸미/냉동 65.22g\n돼지고기(뒷다리, 후지) 26.51g\n물엿(황물엿) 1.59g\n설탕(황설탕)/친환경 0.53g\n떡볶이떡(구멍떡볶이떡) 13.79g\n전분(감자전분(칼슘강화)) 0g\n참기름 0.53g\n해바라기유 0g\n간장(양조간장) 0.53g\n고추장(영양강화(칼슘)) 4.77g\n고춧가루 1.06g\n마요네즈/소포장 0g\n맛술 1.06g\n불고기양념 2g\n후추 0g\n청주 0.53g", "method": "■ 전처리\n\n① 주꾸미는 이물질 제거 후 세척하고 살짝 데친다.\n※ 과도한 가열 금지 (재가열 시 질겨짐)\n\n② 당근은 가늘게 채 썰고, 애호박은 1/4 은행잎 모양으로 썬다.\n\n③ 양파와 고추는 채 썰고, 대파는 송송 썬다.\n\n④ 마늘은 갈아 준비한다.\n\n⑤ 낙지볶음소스에 마늘, 올리고당을 혼합하여 양념장을 만든 후 주꾸미를 재워둔다.\n\n■ 조리 방법\n\n① 철판을 충분히 예열한 후 식용유를 두른다.\n\n② 돼지고기를 먼저 볶아 익힌다.\n\n③ 채소와 양념에 재운 주꾸미를 넣고 함께 볶는다.\n\n④ 떡과 대파 등 파란 채소는 마지막에 넣어 빠르게 볶는다.\n\n⑤ 마지막에 참기름을 넣어 마무리한다.\n\n알레르기 유발 식품\n돼지고기\n두족류(주꾸미)\n\n소스공방 낙지볶음소스 2kg 또는 동급 이상", "notes": ""}, {"name": "알감자버터구이c", "ingredients": "감자(알감자) 51.43g\n파슬리/말린것(건조) 0.01g\n설탕(황설탕)/친환경 3.3g\n버터 4.95g\n소금(꽃소금) 0.94g", "method": "① 알감자는 껍질째 깨끗이 세척한 후, 크기가 큰 것은 반으로 자른다.\n\n② 끓는 물에 소금을 약간 넣고 알감자를 삶는다. (젓가락이 부드럽게 들어갈 정도)\n\n③ 삶은 감자는 물기를 제거하고 팬에 버터를 녹인 후 넣어 중불에서 굴리듯이 볶는다.\n\n④ 감자 겉면이 노릇해지면 설탕과 소금을 넣어 골고루 버무린다.\n\n⑤ 불을 끄고 마지막에 파슬리를 뿌려 마무리한다.\n\n■ 조리 팁\n설탕은 마지막에 넣어야 타지 않고 코팅이 잘됨\n대량 조리 시 오븐(180℃)에서 10~15분 추가 구우면 더 바삭함", "notes": ""}, {"name": "초계국수c", "ingredients": "오이 14.03g\n깨(참깨)/친환경 0.94g\n설탕(황설탕)/친환경 0.94g\n무쌈/절단된것 4.68g\n식초(사과식초) 0.94g\n육수(닭뼈육수) 105g", "method": "파르팜 초계국수세트, 초계육수2kg, 증숙면4kg, 닭가슴살1kg 또는 동급 이상\n무쌈, 절단, 4절, 냉장, HACCP, 2.5~3kg(고형량 1.8kg 이상)\n\n1. 무를 썰어서 초절임(쌈무로 대체 1인 30g), 오이는 채를 썹니다(1인 20g)\n2. 파르팜 샐러드용 닭가슴살을 끓는물에 15분 중탕\n또는 오븐 스팀 조리하여 식힌 후 잘게 찢어 놓습니다.\n3. 중탕한 닭가슴살에 연겨자, 설탕, 식초, 통깨를 넣어 살짝 버무려 놓습니다.\n4. 증숙면은 상온 또는 봉지채 미온수에 담궈 완전해동 후 한줄씩 분리하고 끓는물에 7~8분 정도 삶은후 찬물에 충분히 헹궈 쫄깃한 식감을 살립니다. (삶기전보다 1.5배 증량)\n5. 육수는 물과 1:2~2.5 비율로 희석합니다다.(육수를 살짝 끓여 식힌 후 얼음을 띄웁니다)\nex) 육수 1팩(2kg)에 생수 5kg를 넣어 희석합니다.\n6. 셋팅한 면을 담고 초계육수, 준비한 야채를 올립니다.\n\n------------------------------------------------------------------\n\n면: 끓는물 7~8분 /\n초계육수:물=1:2~2.5", "notes": ""}, {"name": "과일요거트샐러드(가을)c", "ingredients": "감(홍시, 대봉시) 8.88g\n블루베리/냉동 4.68g\n사과 18.7g\n오렌지 14.03g\n키위 9.35g\n파인애플(골드파인애플)/껍질제거(깐것), 조각낸것 14.03g\n발효유(호상요구르트)/무가당 10g", "method": "", "notes": ""}, {"name": "전복미역국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.4g\n무(조선무)/껍질제거(깐것) 0g\n디포리/국산 0.94g\n멸치(큰멸치, 대멸) 0.94g\n전복/생것 16.36g\n다시마/말린것(건조) 0.94g\n미역/말린것(건조), 자른것 1.64g\n참기름/국산 0.47g\n간장(어간장) 0.7g\n간장(재래간장)/국산 0g\n청주 0.84g", "method": "1. 다시마, 멸치, 디포리는 찬물부터 넣고 다시국물을 우려낸후 건져내서 육수를 준비한다.\n2. 건미역은 물에 불린후 먹기 좋은 크기로 잘라논다.\n3. 전복살은  씻어 잘게 다지듯이 썰어 씻는다.-전복은 껍질채 들어왔을때는 숟가락으로 껍질을 제거하는데 손을 다치지 않도록 주의한다.\n4. 불린 건미역은 참기름, 간마늘을 넣고 볶다가 1의 다시국물에 넣고 끓인다.\n5. 전복살도 참기름, 청주, 후추, 마늘 넣고 볶아서 준비한다.-전복살 비린내 제거를 잘 하기\n6. 미역국이 푹 끓었을때 전복은 나중에 넣고 국간장, 어간장을 넣고 한소끔 끓인후 소금으로 간을 맞춘다.", "notes": ""}, {"name": "나박김치c", "ingredients": "김치(나박김치) 37.4g", "method": "", "notes": ""}, {"name": "김치콩나물국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n콩나물/친환경 11.56g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n간장(어간장)/친환경 0.99g\n간장(재래간장)/전통식품인증 0.99g\n김치(배추김치)/숙성시킨것 18.71g\n소금(굵은소금) 0.55g", "method": "① 모든 식품은 신선도 및 유통기한 확인 후 입고\n② 다시마, 다시멸치로 국물을 낸다.\n③ 김치는 가늘게 채썰어 놓는다.\n④ 씻어 놓은 콩나물은 소쿠리에 칼질하여 썰어 놓는다.\n⑤ ②에 ③, ④를 넣고 끓이다가 국간장과 소금을 넣어 간을 맞춘다.\n(김치국물을 쓰기 때문에 국간장과 소금은 가장 마지막에 사용한다.)", "notes": ""}, {"name": "훈제닭다리살c", "ingredients": "스테이크(통닭다리스테이크) 100g", "method": "유아푸드 참나무 훈제 순살 정육 100g 통다리 100% 국내산 1등급+홀그레인머스타드소스 지원 또는 동급이상\n\n오븐(건열모드) 180℃에서 약 15분간 관찰조리한다.", "notes": ""}, {"name": "귀리밥c", "ingredients": "귀리(쌀귀리) 3.85g\n멥쌀(백미) 44.03g\n영양강화제(채소칼슘) 7.15g", "method": "■ 조리방법\n① 쌀, 찹쌀, 잡곡(귀리)은 각각 깨끗이 세척한다.\n② 세척한 쌀과 잡곡을 골고루 혼합하여 밥솥에 나누어 담는다.\n③ 취사기를 이용하여 밥을 짓는다.\n④ 취사 전 쌀과 잡곡이 균일하게 섞이도록 한다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "하노이갈비살분짜c", "ingredients": "레몬 1.1g\n당근/껍질제거(깐것) 5.5g\n양파/껍질제거(깐것) 3.85g\n양상추/친환경 8.26g\n어린잎채소(베이비잎)/친환경 3.85g\n쌀국수/외국산 99.06g\n돼지고기(바비큐) 11.01g", "method": "하노이갈비살분짜세트 파르팜 또는 동급 이상\n불향가득 갈비살 간장돼지불고기(돼지고기 81.8%(국내산)) 파르팜 또는 동급 이상\n\n■ 전처리\n\n① 양상추, 베이비채소, 당근, 양파는 세척 후 먹기 좋은 크기로 절단한다.\n(당근 채썰기, 양파 슬라이스)\n\n② 채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n③ 양파는 찬물에 담가 매운맛을 제거한 후 물기를 제거한다.\n\n■ 조리방법\n\n① 돼지갈비살은 봉지째 미온수에서 약 30분 해동하고 고기가 뭉쳐있으니 자른다.\n\n② 오븐(컨벡션) 180℃에서 10~15분간 관찰조리한다.\n\n③ 분짜소스 농축액과 물을 1 : 0.3 비율로 희석한다.\n\n④ 소스에 레몬 슬라이스를 넣어 향을 더한다.\n\n■ 쌀국수 면\n\n① 쌀국수 면은 배식시간에 맞춰 늦게 삶는다.\n\n② 끓는 물에 소량씩 나누어 넣고 약 1분간 데친다.\n\n③ 건져서 찬물에 헹군 후 물기를 제거한다.\n\n■ 배식방법\n\n① 쌀국수를 1인분씩 담는다.\n\n② 채소와 돼지고기를 함께 담아 보기 좋게 담는다.\n\n③ 소스는 별도로 배식한다.", "notes": ""}, {"name": "이불덮은 깡총함박c", "ingredients": "기능성찹쌀(칼슘강화) 7.71g\n멥쌀(백미) 38.53g\n찹쌀(현미)/친환경 4.83g\n당근/껍질제거(깐것) 6.6g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 12.07g\n양송이버섯 5g\n감자/껍질제거(깐것) 9.65g\n파(대파)/껍질제거(깐것) 0.97g\n피망(청피망)/친환경 4.83g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.72g\n달걀(전란) 33.78g\n하이스가루 7.71g\n참기름 0.97g\n우유 4.34g\n간장(양조간장) 0g\n맛술 1.74g\n소금(꽃소금) 0.48g\n토마토케첩 3.3g\n스테이크(갈비스테이크) 63g\n햄(쵸핑햄(4mm)) 12.07g", "method": "하이포크 이불덮은 깡총함박 30g, 돼지고기: 국내산 또는 동급 이상\n\n① 쌀은 깨끗이 세척 후 물기를 제거한다.\n② 양파, 양송이버섯은 세척 후 적당한 크기로 절단한다.\n(양송이버섯은 하이스소스용으로 구분)\n③ 혼합채소는 세척 후 살균·소독된 절단기에서 작게 깍둑썰기한다.\n④ 계란은 풀어 우유와 다시물을 혼합한다.\n\n■ 조리방법\n\n① 솥에 쌀과 물을 넣어 고슬고슬하게 밥을 짓는다.\n\n② 볶음솥에 식용유를 두르고 혼합채소와 양파 일부를 넣어 중불에서 볶는다.\n(수분이 날아가고 향이 올라올 때까지)\n\n③ 밥을 넣고 고르게 섞는다.\n(약불에서 밥판 단위로 나누어 볶으면 품질 유지됨)\n\n④ 계란 혼합물을 코팅팬에 얇게 펴 오븐 150℃에서 약 7분간 건열 조리한다.\n(선풍기 기능 사용, 팬 1장 기준 18개 분할, 두껍지 않게 주의)\n\n⑤ 깡총함박은 식용유에 가볍게 버무린 후 팬에 겹치지 않게 배열한다.\n→ 오븐 180℃(예열), 습도 20%에서 약 10분 관찰 조리\n\n⑥ 솥 또는 팬에 식용유를 두르고 남은 양파와 양송이버섯을 넣어 중불에서 볶는다.\n(수분이 날아가며 향이 올라올 때까지)\n\n⑦ 물을 넣고 끓인 후 하이스분말과 케찹을 함께 넣어 풀어준다.\n(덩어리지지 않게 충분히 저어줌)\n\n⑧ 약불에서 3~5분간 끓여 농도를 맞춘다.\n→ 기본 간 후 필요 시 추가 간 조절\n\n⑨ 배식 시 볶음밥 → 깡총함박 → 지단 → 하이스소스 순으로 담아 완성한다.\n\n■ 작업 포인트\n볶음밥은 케찹 없이 담백하게\n케찹은 소스에만 소량 사용하여 단맛·산미 보완\n하이스소스는 밥과 비벼질 수 있는 농도로 조절\n지단은 얇게 조리하여 “이불 형태” 유지", "notes": ""}, {"name": "천혜향샤베트c", "ingredients": "아이스크림(귤아이스크림) 65g", "method": "", "notes": ""}, {"name": "밤밥c", "ingredients": "밤/껍질제거(깐것), 조각낸것 2.58g\n멥쌀(백미)/친환경 43.81g\n영양강화제(채소칼슘) 7.22g", "method": "1.쌀을 씻어 놓는다.\n2.전처리 해놓은 밤은 먹기 좋게 슬라이스 또는 6등분하여 썬다.\n3.쌀, 찹쌀, 밤을 잘 섞어 밥을 짓는다.밤은 야채절단기 내리지 마시고 칼로 듬성듬성 썰어주세요", "notes": "**밤은 깐밤을 사용한다.\n1.깐밤은 검수 시 온도 유통기한 확인한다. \n2.개봉 후 색깔 및 냄새의 이상유무를 확인한다."}, {"name": "배추겉절이c", "ingredients": "김치(배추겉절이) 27.52g", "method": "1. 김치는 원산지와 유통 기한을 확인한다.", "notes": ""}, {"name": "몽글순두부+양념장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.24g\n고추(붉은고추(홍고추)) 0.47g\n부추/국산 0.94g\n파(실파)/껍질제거(깐것) 0.98g\n깨(참깨)/볶은것 0.24g\n두부(손순두부) 56.68g\n참기름 0.47g\n간장(양조간장) 4.52g\n고춧가루 1.28g", "method": "\"1. 몽글순두부는 한번 끓여준다.\n\n2. 간장,고추가루, 부추(실파), 참깨, 참기름,마늘을 넣어 양념장을 만든다.\n\n3. 배식하면서 간장양념을 올려준다.\"", "notes": ""}, {"name": "과일-사과c", "ingredients": "사과(부사, 후지) 61.09g", "method": "1. 사과를 깨끗이 씻은 후 50ppm에서 10분간 염소소독을 실시한다. \n2. 흐르는 물에 헹구어 낸다. \n3. 6등분으로 자른다.", "notes": ""}, {"name": "쫄면야채무침c", "ingredients": "당근/껍질제거(깐것) 3.85g\n마늘/껍질제거(깐것), 꼭지제거 0.55g\n양파/껍질제거(깐것) 3.3g\n콩나물/두절 12.11g\n양배추/껍질제거(깐것) 8.81g\n오이 5.5g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것 0.55g\n물엿(황물엿) 1.65g\n설탕(황설탕)/친환경 1.1g\n쫄면/냉동 25.87g\n탄산음료(사이다) 0.83g\n고추장(영양강화(칼슘)) 5.5g\n소금(굵은소금) 0g\n소금(꽃소금) 0.55g\n식초(사과식초) 1.1g", "method": "1.쫄면은 4등분으로 절단하여 10시 30분 이후부터 삶는다.\n2.모든 야채는 채썰어 준비 \n3.고추장 소스에 버무린다.", "notes": ""}, {"name": "과일-방울토마토c", "ingredients": "토마토(노란대추방울토마토) 37.7g", "method": "방울토마토는 깨끗이 세척한 후 100~130ppm 소독하고, 먹는물로 염소 냄새가 나지 않을 때까지 충분히 헹군다.", "notes": ""}, {"name": "과일-바나나c", "ingredients": "바나나 70.01g", "method": "1. 바나나는 깨끗이 씻어 염소소독후 깨끗이 헹구어낸다. \n2. 바나나 1개를 1/2등분하여 배식한다.", "notes": ""}, {"name": "발아현미밥c", "ingredients": "멥쌀(발아현미) 3.85g\n멥쌀(백미) 44.03g\n영양강화제(채소칼슘) 7.15g", "method": "■ 전처리\n① 백미와 발아현미는 이물 및 상태를 확인한다.\n② 백미와 발아현미를 각각 충분히 세척 후 물에 불린다.\n③ 칼슘찹쌀은 세척하지 않고 계량하여 준비한다.\n\n■ 조리방법\n① 솥에 불린 백미와 발아현미를 넣고 적정량의 물을 맞춘다.\n② 칼슘찹쌀을 넣고 골고루 혼합한다.\n③ 취반 후 뜸을 충분히 들여 밥알이 고슬고슬한 상태가 되도록 한다.\n④ 배식 시 밥을 고루 섞어 배식한다.", "notes": ""}, {"name": "조각서리태콩밥c", "ingredients": "멥쌀(백미)/친환경 44.87g\n서리태(속청)/조각낸것 3.31g\n영양강화제(채소칼슘) 7.09g", "method": "■ 전처리\n① 곡류는 원산지, 포장상태, 냄새, 색깔, 이물질 혼합 여부 등을 확인한다.\n② 곡류는 변질되지 않도록 보관 상태를 유지한다. (식품창고 온도 25℃ 이하, 습도 50% 이하)\n③ 쌀, 찹쌀, 잡곡은 각각 깨끗이 세척한다.\n\n■ 조리방법\n① 세척한 쌀과 잡곡(서리태)을 골고루 혼합한다.\n② 밥솥에 나누어 담고 물을 맞춘다.\n③ 취사기를 이용하여 밥을 짓는다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "나주곰탕c", "ingredients": "파(대파)/껍질제거(깐것) 2.75g\n한우(설도)/얇은슬라이스 13.76g\n소면/소(小), 말린것(건조) 24.77g\n맛술 1.1g\n소금(꽃소금) 0.55g\n육수본(자연재료육수본) 20.36g\n후추 0g", "method": "① 한우는 핏물을 제거한 후 끓는 물에 살짝 데쳐 불순물을 제거한다.\n\n② 데친 고기는 깨끗이 세척하여 육수와 함께 넣고 충분히 끓인다.\n\n③ 끓이는 과정에서 거품을 제거하고 맛술을 넣어 잡내를 제거한다.\n\n④ 대파는 세척 후 어슷 썰어 육수에 함께 넣어 끓인다.\n\n⑤ 소면은 별도로 삶아 찬물에 헹군 후 물기를 제거한다.\n\n⑥ 배식 시 소면을 담고 고기와 육수를 함께 담아 제공한다.\n\n⑦ 소금과 후추로 간을 맞춰 배식한다.\n\n맑은곰탕육수 1kg, 자담선 또는 동급 이상", "notes": ""}, {"name": "찰현미밥c", "ingredients": "멥쌀(백미) 44.03g\n찹쌀(현미) 3.3g\n영양강화제(채소칼슘) 7.15g", "method": "■ 전처리\n① 쌀과 잡곡(찰현미)은 각각 깨끗이 세척하여 물기를 뺀다.\n② 칼슘찹쌀은 표면 코팅이 벗겨질 수 있으므로 세척하지 않는다.\n\n■ 조리방법\n① 세척한 쌀과 잡곡에 칼슘찹쌀을 함께 넣어 골고루 혼합한다.\n② 밥솥에 나누어 담고 물을 맞춘다.\n③ 취사기를 이용하여 밥을 짓는다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "마파두부c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0g\n양파 2.75g\n파(대파)/껍질제거(깐것) 1.1g\n한우(우둔)/다진것 10.46g\n물엿(황물엿) 1.1g\n설탕(황설탕)/친환경 0g\n두부/부침용 56.69g\n참기름 0g\n콩기름(대두유) 0g\n고추장(전통고추장) 0g\n두반장소스 8.26g\n맛술 1.1g\n소금(꽃소금) 0g\n후추 0g", "method": "■ 전처리\n① 두부는 깍둑썰기하여 소금을 뿌려 둔다\n② 모든 야채는 다진다\n③ 쇠고기는 파, 마늘, 후추, 생강즙에 재워 둔다\n\n■ 조리방법\n① 두부를 튀겨 노릇하게 익힌다\n② 재워둔 쇠고기를 먼저 볶는다\n③ 쇠고기가 익으면 다진 야채를 넣고 함께 볶는다\n④ 고추장, 두반장, 설탕, 물엿을 넣고 볶으며 물로 농도를 조절한다\n⑤ 튀긴 두부를 넣고 양념과 골고루 섞어 마무리한다", "notes": ""}, {"name": "치킨마요덮밥-원물c", "ingredients": "멥쌀(백미)/친환경 42.95g\n마늘/껍질제거(깐것), 꼭지제거 1.01g\n양파/껍질제거(깐것) 9.6g\n파(대파)/껍질제거(깐것) 1.01g\n파(실파)/껍질제거(깐것) 3.54g\n김가루/조미한것 4.55g\n달걀(전란) 35.37g\n닭고기(살코기)/껍질제거(깐것) 59.12g\n영양강화제(채소칼슘) 7.58g\n설탕(황설탕) 1.01g\n데리야끼소스 10.11g\n마요네즈 12.63g", "method": "1. 밥을 고슬슬하게 짓는다.\n2. 데리야끼소스에 다진 양파를 넣고 물을 약간 섞어 끓여 놓는다.\n(닭고기가 원물일 경우 볶음으로 조리)\n3. 치킨텐더는 튀겨서 4~5등분을 한다.\n4. 달걀은 스크랩블를 한다.\n5. 밥위에 2,3,4와 김가루를 얹고 데리야끼소스와 마요네즈를 얹어 배식한다.", "notes": ""}, {"name": "모듬캠핑구이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 2.2g\n양파/껍질제거(깐것) 9.36g\n큰느타리버섯(새송이버섯)/소(小) 5.5g\n돼지고기(목살)/국산 50.08g\n해바라기유 0.06g\n맛술 1.1g\n소금(꽃소금) 0.55g\n소금(솔트)/허브맛 0g\n후추(검은색) 0g\n청주 1.1g\n소시지(비엔나소시지) 13.76g\n소시지(수제소시지) 19.26g", "method": "■ 전처리\n① 마늘은 절반은 다지고, 절반은 세척 후 슬라이스한다.\n② 양파는 먹기 좋은 크기의 네모 모양으로 썬다.\n③ 큰느타리버섯은 길이로 반 갈라 2~3cm 크기로 썬다.\n④ 돼지고기는 절단된 냉장육 상태로 준비한다.\n⑤ 소시지는 한입 크기로 어슷 썬다.\n■ 조리방법\n① 돼지고기에 다진마늘, 청주, 소금, 후추를 넣어 밑간한다.\n② 코팅팬에 돼지고기, 양파, 큰느타리버섯, 소시지, 마늘을 고루 펼친다.\n③ 식용유를 골고루 뿌려 섞는다.\n④ 콤비스팀오븐에서 관찰조리한다(굽기).\n⑤ 중간에 한 번 섞어 전체가 고르게 익도록 한다.\n⑥ 돼지고기 중심온도 75℃ 이상 확인 후 마무리한다.\n\n■ 배식 및 주의사항\n① 배식 시간까지 과도하게 보온하지 않아 소시지 껍질이 터지지 않도록 한다.", "notes": "새송이는 너무 얇게 썰면 물 많이 나옴 → 두께감 있게 썰기 중요\n2~3cm + 두께 유지 → 식감 살리고 조리 후 형태 유지됨"}, {"name": "차수수밥c", "ingredients": "멥쌀(백미) 44.03g\n차수수(칼슘강화) 3.85g\n영양강화제(채소칼슘) 7.71g", "method": "■ 전처리\n① 쌀과 잡곡(차수수)은 각각 깨끗이 세척하여 물기를 뺀다.\n② 칼슘찹쌀은 표면 코팅이 벗겨질 수 있으므로 세척하지 않는다.\n\n■ 조리방법\n① 세척한 쌀과 잡곡에 칼슘찹쌀을 함께 넣어 골고루 혼합한다.\n② 밥솥에 나누어 담고 물을 맞춘다.\n③ 취사기를 이용하여 밥을 짓는다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "떡꼬치c", "ingredients": "떡꼬치떡/국산 63g\n해바라기유 0.06g", "method": "하늘빛 떡꼬치 40g 옛날 닭강정 소스 포함 세트 또는 동급 이상\n\n기름발라서 스팀으로 오븐에 굽기", "notes": ""}, {"name": "브로콜리베이컨볶음밥c", "ingredients": "멥쌀(백미)/친환경 45.13g\n당근/껍질제거(깐것) 5.5g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 8.26g\n브로콜리 9.36g\n파프리카(주황파프리카) 4.95g\n파(대파)/껍질제거(깐것) 1.65g\n피망(청피망) 4.95g\n깨(참깨)/볶은것 1.1g\n참기름 1.1g\n콩기름(대두유) 0.55g\n버터 1.1g\n후추(검은색) 0g\n베이컨/국산 16.51g\n옥수수통조림/국산 4.4g", "method": "1. 쌀을 깨끗이 씻어 밥을 짓는다\n2. 감자,당근, 양파는 깍둑썰기 한다.\n3. 닭고기는 깍뚝썰기한것은 청주와 후추을 가하여 볶는다.\n4. 2을 볶는다.\n5. 3과4를 끓이다가 카레가 넣고 덩어리지지않게 끓인다.\n7. 배식시 카레소스를 얹어가며 배식한다", "notes": ""}, {"name": "유자사과오이무침c", "ingredients": "사과/친환경 15.41g\n마늘/국산 1.1g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n깻잎/친환경 0.55g\n오이(백오이)/친환경 9.91g\n파(실파)/껍질제거(깐것) 1.1g\n설탕(백설탕) 1.1g\n참기름/국산 0.55g\n유자청 4.95g", "method": "■ 전처리\n\n① 오이, 사과, 당근, 양파, 마늘, 실파, 깻잎은 모두 100~130ppm 농도로 소독 후, 음용수로 헹군다.\n② 오이는 눈썹썰기하여 소금에 절인 후 물에 씻어 꼭 짠다.\n③ 사과는 먹기 좋게 썬다.\n④ 당근, 양파는 적당한 크기로 썬다.\n⑤ 마늘은 다지고, 실파는 송송 썬다.\n⑥ 깻잎은 채썰어 준비한다.\n\n■ 조리방법\n\n① 절인 오이에 마늘을 넣고 먼저 가볍게 섞는다.\n② 사과, 당근, 양파를 넣는다.\n③ 유자청을 넣어 단맛과 상큼한 맛을 맞춘다.\n④ 실파와 깻잎을 넣고 골고루 무친다.\n\n■ 참고사항\n생채류는 모든 채소 및 향신채까지 동일 소독 기준 적용\n사과는 갈변 방지를 위해 무침 직전에 절단\n오이는 충분히 탈수하여 수분 과다 방지", "notes": ""}, {"name": "닭다리살스테이크c", "ingredients": "닭고기(넓적다리)/친환경 108g", "method": "cj 크레잇 간장 퐁닭닭다리살 스테이크 108g 또는 동급 이상", "notes": ""}, {"name": "마시는요거트(아이러브요거트)c", "ingredients": "발효유(드링크요구르트) 100g", "method": "", "notes": ""}, {"name": "토스트c", "ingredients": "마늘토스트/생지 42.27g", "method": "① 오븐은 180℃에서 약 10분간 충분히 예열한다.\n\n② 제품을 오븐팬에 간격을 두고 가지런히 배열한다.\n\n③ 예열된 오븐에 넣어 170℃에서 약 15분간 관찰조리한다.\n\n④ 슈크림의 색깔이 연한 갈색이 될 때까지 바삭하게 구워낸다.\n\n⑤ 오븐 사양에 따라 조리시간이 달라질 수 있으므로 색상과 바삭한 정도를 확인하며 관찰조리한다.\n\n⑥ 구워낸 후 한김 식혀 반으로 절단한다.", "notes": ""}, {"name": "바나나우유(산양)c", "ingredients": "우유(고칼슘우유) 120.36g", "method": "", "notes": ""}, {"name": "김가루주먹밥c", "ingredients": "멥쌀(백미)/친환경 33.02g\n찹쌀(백미) 2.75g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n김가루 4.4g\n영양강화제(채소칼슘) 2.75g\n참기름 0.55g\n소금(꽃소금) 0g", "method": "■ 전처리\n① 쌀과 찹쌀은 이물 제거 후 충분히 세척하여 물기를 뺀다.\n\n■ 조리방법\n① 솥 또는 취반기에 쌀과 찹쌀을 섞어 질지 않게 밥을 짓는다.\n② 지은 밥은 뜨거울 때 김가루, 소금, 참기름, 깨를 넣고 고루 섞는다.\n③ 밥의 온도가 손으로 만질 수 있을 정도로 식으면 일정한 크기로 동그랗게 주먹밥을 만든다.\n\n■ 참고사항\n\n잔치국수 등 국수류와 함께 제공 시 적합한 메뉴", "notes": "손소독 철저"}, {"name": "고구마맛탕c", "ingredients": "깨(검정깨(흑임자))/볶은것 1.1g\n물엿(황물엿) 2.75g\n설탕(황설탕) 1.1g\n해바라기유 0.55g\n고구마맛탕 28.62g", "method": "■ 조리방법\n\n① 냉동 고구마는 해동하지 않고 그대로 오븐팬에 겹치지 않게 펼친다.\n\n② 오븐 180℃에서 12분 조리 후 뒤집고, 다시 10~12분 추가 조리한다.\n→ 중심까지 충분히 익고 겉면이 살짝 노릇한 상태 확인\n\n③ 팬 또는 솥에 설탕, 물엿, 간장, 식용유를 넣고 중불에서 가열한다.\n→ 설탕이 완전히 녹고 점도가 생기면 약불로 유지\n\n④ 구운 고구마를 넣고 빠르게 버무려 코팅한다.\n→ 장시간 가열하지 말고 코팅만 진행\n\n*고구마가 촉촉하고, 시럽이 고구마에 잘 스며들도록 조리\n\n⑤ 코팅 후 검은깨를 고루 뿌리고, 트레이에 넓게 펼쳐 서로 붙지 않도록 식힌다.", "notes": ""}, {"name": "현미찹쌀밥c", "ingredients": "멥쌀(백미)/친환경 43.81g\n찹쌀(현미)/친환경 3.61g\n영양강화제(채소칼슘) 3.61g", "method": "", "notes": ""}, {"name": "별과자떡볶이c", "ingredients": "파(대파)/껍질제거(깐것) 1.1g\n스낵(옥수수) 4.95g\n떡볶이떡(하트떡볶이떡) 50.08g\n분말(마늘크림수프분말) 1.1g\n어묵(사각어묵) 9.91g\n고추장 1.1g", "method": "", "notes": ""}, {"name": "옥수수밥c", "ingredients": "멥쌀(백미) 44.03g\n찰옥수수알/냉동 3.3g\n영양강화제(채소칼슘) 7.15g", "method": "■ 전처리\n① 백미는 이물 및 상태를 확인한다.\n② 백미를 충분히 세척 후 불린다.\n③ 칼슘찹쌀은 세척하지 않고 계량하여 준비한다.\n④ 냉동 찰옥수수알은 해동 후 물기를 제거한다.\n\n■ 조리방법\n① 솥에 불린 백미를 넣고 적정량의 물을 맞춘다.\n② 칼슘찹쌀과 찰옥수수알을 넣고 고루 섞는다.\n③ 취반 후 뜸을 충분히 들여 밥알이 고슬고슬한 상태가 되도록 한다.\n④ 배식 직전고루 섞어 배식한다.", "notes": ""}, {"name": "당고방울떡꼬치c", "ingredients": "떡(꿀떡)/국산 52.28g", "method": "① 오븐에서 습 100%로 5~6분간 쪄서 말랑하게 익힌다\n② 흑당 소스를 끓여 위생적으로 준비한다\n③ 익힌 떡꼬치에 소스를 골고루 발라 윤기나게 제공한다", "notes": ""}, {"name": "젤리(레몬)c", "ingredients": "레몬/GAP 43g", "method": "경남제약 레모나젤리 43g 비타민C, B2, B6 함유 또는 동급 이상", "notes": ""}, {"name": "기장밥c", "ingredients": "기능성기장(칼슘강화) 3.85g\n멥쌀(백미) 44.03g\n영양강화제(채소칼슘) 7.15g", "method": "", "notes": "1. 곡류는 원산지 표기 포장상태, 냄새, 색깔, 이물질 혼합 여부등을   확인한다.2. 곡류의 보관상 변질이 없도록 하여야한다.(식품창고온도 25℃ 이하, 습도 50%이하)"}, {"name": "배추김치c", "ingredients": "김치(배추김치) 25.32g", "method": "", "notes": ""}, {"name": "뿌링연근부각c", "ingredients": "연근/껍질제거(깐것), 슬라이스 41.75g\n분말(허니버터맛분말) 8.25g\n전분(감자전분(칼슘강화)) 0g\n치킨파우더 2.06g\n튀김가루 7.73g\n해바라기유 1.03g\n소금(꽃소금) 0.52g", "method": "", "notes": ""}, {"name": "오이소박이c", "ingredients": "김치(오이김치) 25.87g", "method": "", "notes": ""}, {"name": "장미꽃만두c", "ingredients": "해바라기유 0.06g\n만두(고기찐만두) 35g\n만두(부추만두) 14g", "method": "자담선 속이꽉찬장미꽃모양 만두(레드) 31~32g, 우리밀(국내산)34.37%, 돼지고기 22.66%(국내산) 또는 동급 이상\n속이꽉찬교자만두 13g 풀무원 동급 이상\n레드: 홍국색소\n옐로우: 치자황색소\n\n찜조리 7~10분간 찜한다.\n교직원 꽃만두 2개, 잎1개/ 학생은 꽃+잎 하나씩 동일", "notes": ""}, {"name": "탕수육c", "ingredients": "당근/껍질제거(깐것) 2.75g\n양파/껍질제거(깐것) 2.75g\n오이 2.2g\n콩기름(대두유) 0g\n탕수육 71.55g", "method": "", "notes": ""}, {"name": "강낭콩밥c", "ingredients": "멥쌀(백미)/친환경 42.38g\n강낭콩/말린것(건조) 3.3g\n영양강화제(채소칼슘) 7.15g", "method": "■ 전처리\n① 쌀과 찹쌀은 각각 깨끗이 세척한 후 충분히 불린다.\n② 강낭콩은 이물 및 상태를 확인한다.\n\n■ 조리방법\n① 불린 쌀과 찹쌀에 강낭콩을 넣고 골고루 섞는다.\n② 밥솥에 나누어 담고 물을 맞춘다.\n③ 취사기를 이용하여 밥을 짓는다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "보쌈김치c", "ingredients": "김치(보쌈김치) 28.3g", "method": "", "notes": ""}, {"name": "열무김치c", "ingredients": "김치(열무김치) 25.87g", "method": "김치의 길이가 길 경우 잘라 배식해주어야 합니다.", "notes": ""}, {"name": "한방삼계탕c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n무(조선무)/국산 8.26g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 3.3g\n대추/말린것(건조) 1.1g\n인삼 1.1g\n파(대파) 1.65g\n다시마(뿌리다시마)/말린것(건조) 1.1g\n닭고기(다리, 북채)/칼집낸것 100.17g\n닭발 19.26g\n맛술 1.1g\n소금(꽃소금) 0.55g\n육수(닭육수) 5.5g\n후추(검은색) 0g", "method": "① 닭 북채는 세척 후 이물 및 상태를 확인하고 소금, 후추로 밑간한다\n② 마늘, 생강, 대파, 양파는 세척 후 손질한다\n③ 솥에 물을 붓고 닭육수와 다시마를 넣어 육수를 낸다\n④ 육수가 우러나면 닭 북채, 한방재료(대추, 인삼 등), 양파, 생강, 마늘을 넣고 끓인다\n⑤ 끓기 시작하면 중불로 줄여 충분히 가열한다\n⑥ 닭이 익으면 소금으로 간을 맞춘다\n⑦ 대파를 넣어 마무리한다", "notes": ""}, {"name": "오색잡채c", "ingredients": "당근/껍질제거(깐것) 5g\n마늘/껍질제거(깐것), 꼭지제거 1.42g\n양파/껍질제거(깐것) 7.08g\n목이버섯/말린것(건조) 0.3g\n애느타리버섯 5g\n시금치/친환경 5g\n파(실파)/껍질제거(깐것) 1.42g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.5g\n돼지고기(등심)/가는채 10g\n설탕(흑설탕) 2.36g\n당면 13g\n참기름 1.1g\n해바라기유 0.06g\n간장(양조간장) 3.9g\n굴소스/상급품 1g\n소금(꽃소금) 0.2g\n후추 0.01g", "method": "⬛ 전처리실\n\n① 당면은 찬물에 30분 정도 불린다\n(삶을 경우: 당면은 간장, 설탕, 후추, 콩기름으로 간하여 다시 양념에 1시간 재워둔다)\n\n② 잡채용 돼지고기는 양념하여 살짝 볶는다\n\n③ 시금치는 데쳐내고(중심온도 확보 어려움 예상 → 생채소 소독 미리 실시), 당근·양파는 각각 볶는다\n\n④ 목이버섯은 삶아낸 후 설탕에 무쳐놓는다\n\n⬛ 조리실 (오븐 여유 없을 경우)\n\n⑤ 따로 볶은 재료는 2차로 알맞은 시간대에 무침기에서 혼합한다\n\n⬛ 조리실 [오븐 사용 시]\n\n① 당면은 미지근한 물에 1시간 이상 불린다 (건목이버섯도 함께 불림)\n\n② 양파·당근은 채썰고, 시금치는 소독 후 5cm 길이로 절단한다\n\n③ 버섯은 세척하여 준비한다\n\n④ 간장, 설탕, 콩기름, 마늘, 물을 혼합한 후 양파, 당근, 시금치, 버섯과 섞는다\n\n⑤ 밧드에 불린 당면을 깔고 ④의 채소를 위에 올려 오븐에 익힌다\n(예열 습 120℃ / 본조리 습열 110℃ 15분) -학교마다 관찰조리\n\n⑥ 완성 후 꺼내어 참기름과 깨를 넣고 섞어 배식한다", "notes": "오븐에서 꺼냈을 때 수분이 많아 보이나 버무리면 당면이 흡수하므로 문제 없음"}, {"name": "뮤즐리멸치볶음c", "ingredients": "깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n멸치(작은멸치, 소멸)/말린것(건조) 8.26g\n튀밥(튀긴쌀) 2.2g\n물엿(쌀물엿) 1.65g\n설탕(황설탕)/친환경 1.65g\n콩기름(대두유) 0.55g\n간장(양조간장) 0.55g\n맛술 1.1g", "method": "1. 멸치는 오븐에 굽는다. (건열 160도 5분)\n2. 콩기름, 물엿, 간장을 넣고 빠글장을 끓인다.\n3. 1의 멸치에 콩강정 고추를 2를 넣고 섞은 후 오븐에 가열(건열 160도 5분)", "notes": ""}, {"name": "오징어브로콜리숙회c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.47g\n브로콜리 16.51g\n파(실파)/껍질제거(깐것) 0.94g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.47g\n오징어/껍질있는것(안깐것), 링모양 33.02g\n물엿(황물엿) 1.42g\n설탕(황설탕)/친환경 0.94g\n매실농축액 1.42g\n탄산음료(사이다) 2.12g\n고추장(영양강화(칼슘)) 4.72g\n식초(사과식초) 0.85g", "method": "① 오징어는 소금물에 깨끗이 씻어 준비한다.\n\n② 브로콜리는 깨끗이 다듬어 씻고 벌레 유무를 철저히 확인한 후, 한입 크기로 썬다.\n→ 끓는 소금물에 데쳐낸다.\n→ (타공팬 사용 시 1kg씩 담아 스팀 130℃에서 예열 후 3분 조리)\n\n③ 오징어는 타공팬에 담아 습열 100℃에서 8분 조리한다.\n→ 오븐 조리 시, 브로콜리는 위 / 오징어는 아래에 넣어 브로콜리 4분 조리한다.\n\n④ 양념장\n→ 실파, 마늘은 깨끗이 씻는다.\n→ 실파는 송송 썰고, 마늘은 다진다.\n→ 고추장, 식초, 설탕, 엿, 사이다, 참깨를 넣고 골고루 섞어 소스통에 담는다.", "notes": ""}, {"name": "크리미라떼c", "ingredients": "우유(저지방우유) 100g", "method": "", "notes": ""}, {"name": "홍삼훈제삼겹c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n양배추/껍질제거(깐것) 4.4g\n전분(감자전분)/국산 0.55g\n갈릭레몬소스 15.41g\n홍삼돼지삼겹살훈제 68.79g", "method": "■ 전처리\n\n① 마늘은 가장 가는 채로 썬다\n② 양배추는 가장 작은 깍둑 모양으로 내린다\n\n■ 조리방법\n\n① 마늘에 기름을 넉넉히 버무려 오븐 팬에 펼친다\n② 90℃에서 약 30분간 구워 마늘 향을 날리며 익힌다 (상태에 따라 조절)\n③ 볶음솥에 구운 마늘과 양배추를 넣고 볶는다\n④ 적당히 볶아지면 소스를 넣고 끓인다\n⑤ 마지막에 설탕, 식초, 소금 약간을 넣고 끓여 마무리한다", "notes": "마늘을 저온에서 먼저 구우면 매운맛 ↓, 단맛 ↑\n양배추는 작게 썰수록 소스 흡수 잘됨 + 잔반 감소"}, {"name": "클로렐라밥c", "ingredients": "기능성멥쌀(클로렐라) 3.3g\n멥쌀(백미)/친환경 42.45g\n찹쌀(현미)/친환경 7.08g\n영양강화제(채소칼슘) 0g", "method": "1.쌀과 잡곡은 각기 잘 세척해 놓는다.\n2.씻어 놓은 쌀과 잡곡을 밥팬에 잘 분배하여 담는다.\n3.취사기를 이용하여 밥을 짓는다.잡곡은 전날 선입하여 씻어 놓으면 좋다. 쌀과 잡곡을 잘 혼합해 주세요.", "notes": ""}, {"name": "피카피카지파이c", "ingredients": "해바라기유 1g\n돈가스(등심돈가스) 100g", "method": "몰리스 피카 지파이 세트 미니미 60g + 라쿠라차소스 또는 동급 이상", "notes": ""}, {"name": "한우쌀국수c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.03g\n양파/껍질제거(깐것) 10.31g\n숙주나물 26.29g\n쑥갓 2.2g\n파(대파) 4.64g\n멸치(큰멸치, 대멸) 0g\n다시마/말린것(건조) 1.1g\n한우(양지)/얇은슬라이스 12.37g\n쌀국수(숙면) 99.06g\n육수(쇠고기육수) 20.62g", "method": "■ 전처리\n\n① 숙주, 쑥갓, 대파는 세척 후 먹기 좋은 크기로 절단한다.\n(쑥갓 3cm, 대파 송송)\n\n② 채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n③ 쇠고기는 세척 후 핏물을 제거하고 물기를 뺀다.\n\n■ 조리방법\n\n① 솥에 물을 끓여 국멸치와 다시마를 넣고 육수를 우려낸 후 건진다.\n\n② 쇠고기를 볶는다.\n(중불로, 수분이 날아가고 표면이 살짝 갈색이 될 때까지)\n\n③ 육수를 부어 끓인다.\n\n④ 간장, 마늘을 넣어 기본 간을 한다.\n\n⑤ 끓는 육수에 숙주를 넣어 살짝 익힌다.\n\n⑥ 마지막에 쑥갓, 대파를 넣고 바로 불을 끈다.\n\n⑦ 소금으로 마지막 간을 확인하여 맞춘다.\n\n■ 쌀국수 면\n\n① 쌀국수 면은 배식시간을 고려하여 늦게 삶는다.\n\n③ 삶은 후 건져서 찬물에 빠르게 헹구고 물기를 제거한다.\n(면은 말지 않는다 – 말면 풀어지지 않음)\n\n■ 배식방법\n\n① 쌀국수를 1인분씩 식판에 담는다.\n\n② 국물과 건더기(쇠고기, 채소)를 고루 섞어 균일하게 배식한다.\n\n③ (초등학교-기름기 있는 국물 흘림 및 넘어짐 예방)면과 국물을 같은 칸에 담지 않고 따로 배식한다.", "notes": ""}, {"name": "치즈카츠c", "ingredients": "양파/껍질제거(깐것) 2.58g\n양송이버섯/친환경 2.58g\n돈가스(치즈돈가스) 53.09g", "method": "■ 조리방법\n\n① 냉동 상태의 치즈카츠를 코팅팬에 겹치지 않게 배열한 후 약 1~2시간 자연해동한다.\n\n② 오븐을 충분히 예열한다.\n\n③ 오븐(건열모드) 160℃에서 약 10분간 1차 관찰조리한다.\n\n④ 겉면이 바삭해지도록 오븐(건열모드) 180℃에서 약 5~10분간 추가 관찰조리한다.\n\n⑤ 조리 후 약 5분간 오븐 잔열로 뜸 들여 내부까지 충분히 익힌다.\n\n■ 배식 및 주의사항\n\n① 오븐 기종 및 적재량에 따라 조리시간 차이가 있을 수 있으므로 반드시 관찰조리한다.\n\n② 마지막 조리 공정으로 진행하여 오븐에서 바로 꺼내 배식할 수 있도록 한다.\n\n③ 장시간 보관 시 튀김옷이 눅눅해질 수 있으므로 배식 시간을 고려하여 조리한다.", "notes": ""}, {"name": "뿌링클치킨c", "ingredients": "치킨튀김가루 7.15g\n순살치킨 79.8g", "method": "닭고기 1kg에 쌀과자 파우더 120g과 물 100g을 섞어 닭을 물반죽 한 뒤, 185℃ 튀겨낸다.\n\nTip : 닭의 양은 평소보다 ⅔ 정도씩 적게 튀겨주세요!\n→ 가루 묻힌 후 온장고에는 넣지 마세요!\n\n튀겨낸 닭고기에 프링클 파우더 ⅓ 뿌려 버무리고 나머지 ⅔는 배식전에 뿌려 버무린 후 크림소스 올려 나간다.\n\n※주의 : 쌀가루는 물에 약해 튀길양 만큼만 반죽해 버무려 주세요. 미리 만들어 놓으면 계육에서 물이 나와 반죽이 질어져서 튀기기 힘들어집니다.", "notes": ""}, {"name": "홍국쌀밥c", "ingredients": "기능성멥쌀(홍국균) 3.3g\n멥쌀(백미)/친환경 42.45g\n영양강화제(채소칼슘) 7.08g", "method": "", "notes": ""}, {"name": "누룽지c", "ingredients": "멥쌀(백미)/친환경 15g\n누룽지/친환경 10g", "method": "■ 조리방법\n① 솥에 쌀과 물을 넣어 평소보다 물을 약간 적게 잡아 고슬하게 밥을 짓는다.\n② 취사된 밥을 오븐팬에 얇고 고르게 펼친다.\n③ 오븐 180℃에서 건조·노릇하게 굽는다 → 중간에 뒤집어 색을 고르게 맞춘다.\n④ 완전히 건조되면 식혀서 보관한다.\n\n■ 수량 기준\n\n1바트 : 오븐팬 약 3판 생산\n1솥 : 약 6바트 생산\n국용 기준 : 약 12바트 생산 가능", "notes": ""}, {"name": "미트소스스파게티c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 26.97g\n양송이버섯 14.86g\n월계수잎 0.05g\n파슬리/말린것(건조) 0.06g\n피망(청피망) 8.26g\n돼지고기(뒷다리, 후지)/다진것 9.91g\n설탕(황설탕) 2.75g\n파스타(스파게티면) 100.17g\n하이스가루 2.2g\n해바라기유 0.55g\n치즈(파마산치즈) 1.1g\n소금(꽃소금) 1.1g\n스파게티소스(토마토소스) 14g\n토마토케첩 14.86g\n토마토페이스트/친환경 8.81g\n베이컨/국산 4.95g", "method": "", "notes": ""}, {"name": "모듬피클c", "ingredients": "피클(모둠피클) 27.52g", "method": "고형량,4색야채피클,천년풍미,풀무원 상응", "notes": ""}, {"name": "옥수수스프/크래커c", "ingredients": "양파/껍질제거(깐것) 3.85g\n감자/껍질제거(깐것) 9.36g\n크래커 15g\n분말(옥수수수프분말) 17.06g\n우유 7.15g\n크림(45% 유지방) 3.85g\n홀커넬스타일옥수수통조림 12.66g", "method": "■ 전처리\n\n① 검수 시 유통기한 및 포장상태 확인 후 입고, 채소는 신선도 확인 후 입고한다.\n\n② 양파는 쵸핑한다.\n\n③ 옥수수는 전체량의 2/3는 믹서로 곱게 갈고, 1/3은 알갱이 상태로 준비한다.\n\n■ 조리방법\n\n① 옥수수크림스프가루는 찬물에 충분히 풀어 덩어리지지 않도록 준비한다.\n\n② 솥에 스프 베이스를 넣고 약불에서 눌지 않도록 계속 저어가며 은근히 끓인다.\n\n③ 끓기 시작하면 양파와 갈아놓은 옥수수를 먼저 넣고 충분히 끓인다.\n\n④ 우유와 옥수수 알갱이를 넣어 농도를 맞추며 끓인다.\n\n⑤ 마지막에 생크림과 파슬리를 넣고 한소끔 더 끓인 후, 기본 간을 하고 필요 시 추가 간을 조절한다.", "notes": ""}, {"name": "모구모구c", "ingredients": "젤리음료/리치맛 320g", "method": "", "notes": ""}, {"name": "감자수제비국c", "ingredients": "당근/껍질제거(깐것) 8.26g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n감자/껍질제거(깐것) 13.76g\n파(대파)/껍질제거(깐것) 1.1g\n호박(서양호박) 12.11g\n디포리/국산 1.1g\n멸치(큰멸치, 대멸) 1.1g\n바지락살 11.01g\n다시마/말린것(건조) 1.1g\n달걀 0g\n수제비(우리밀감자수제비) 35.77g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 바지락살은 이물 및 상태를 확인한 후 소금을 넣어 씻고 물기를 제거하여 냉장 보관한다.\n② 감자와 애호박은 이물 및 상태를 확인한다.\n③ 대파와 마늘은 세척 후 준비한다.\n④ 감자는 두툼하게 썰고, 애호박은 반달썰기 한다.\n⑤ 달걀은 깨서 체에 내려 껍질 등 이물질이 들어가지 않도록 준비한다.\n\n■ 조리방법\n① 솥에 물을 넣고 다시마와 멸치를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 감자를 먼저 넣어 끓인다.\n③ 감자가 어느 정도 익으면 바지락살과 애호박을 넣고 끓인다.\n④ 수제비를 넣고 눌어붙지 않도록 저어가며 익힌다.\n⑤ 다진 마늘과 대파를 넣고 끓인다.\n⑥ 마지막에 달걀을 풀어 넣고 간을 맞춘다.\n\n■ 배식 및 주의사항\n① 수제비가 퍼지지 않도록 배식 시간에 맞추어 조리한다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "클로렐라쌀밥c", "ingredients": "기능성멥쌀(클로렐라) 4.67g\n멥쌀(백미)/친환경 42.45g\n영양강화제(채소칼슘) 7.08g", "method": "", "notes": ""}, {"name": "멸치주먹밥c", "ingredients": "멥쌀(백미)/친환경 38.53g\n멥쌀(흑미)/친환경 2g\n찹쌀(현미)/친환경 2g\n깨(참깨)/볶은것, 껍질제거(깐것) 1.4g\n멸치(작은멸치, 가이리)/말린것(건조) 4.95g\n김가루 4.4g\n참기름 1.4g\n소금(꽃소금) 0.2g", "method": "1. 쌀과 찹쌀을 깨끗이 씻어 따로 밥을 짓는다.(질지 않게)\n2. 지은 밥에 김 깨 소금 참기름으로 간을 하고 잘 섞어 준다.\n3. 동그랗게 주먹밥을 만든다.(잔치국수 등 부찬이 있을 경우)", "notes": "손소독 철저"}, {"name": "카라멜팝콘c", "ingredients": "팝콘/캐러멜맛 25g", "method": "이츠웰 포켓팝콘 크리미카라멜맛 25g 또는 동급 이상", "notes": ""}, {"name": "구슬아이스크림c", "ingredients": "아이스크림(구슬아이스크림) 50g", "method": "", "notes": ""}, {"name": "빅구슬아이스크림c", "ingredients": "아이스크림(빅구슬아이스크림) 36.87g", "method": "미니멜츠 빅구슬아이스크림 초코맛 37g/2차배송/드라이아이스 필수 또는 동급 이상", "notes": ""}, {"name": "푸팟퐁커리c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 2.53g\n양파/껍질제거(깐것) 15.16g\n고추(붉은고추(홍고추)) 2.53g\n파(실파)/껍질제거(깐것) 5.05g\n소프트쉘크랩 50.53g\n달걀 12.63g\n분말(카레분말)/매운맛(中) 5.05g\n전분(감자전분(칼슘강화)) 5.05g\n해바라기유 5.05g\n코코넛밀크 39.92g\n육수(멸치육수) 2.02g\n중화소스 1.52g", "method": "푸팟퐁커리: 초등 인당 60g\n저학년 한조각\n고학년, 교직원 2조각\n\n커리소스: 중화만능굴소스, 멸치육수골드, 코코넛밀크, 물\n\n1. 소프트크랩은 흐르는 물에 약 20~30분간 해동 후 4등분으로 컷팅해서 체에 받쳐 물기 제거 후 감자전분을 묻혀 170도로 예열해 주세요.\n2. 양파는 4cm 길이로 채썰고, 실파 4cm, 홍고추 어슷 썰고 계란은 풀어 주세요.\n3. 소프트크랩을 감자전분에 묻혀 튀김기 170도 4~5분간 튀겨 주세요.\n4. 팬에 오일→다진마늘→양파→홍고추를 넣고 볶은 후, 카레분말을 넣고 살짝 볶다가 뿌팟뽕커리소스를 넣고 한번 끓어오르면 실파를 넣고 약불에서 풀어놓은 계란을 천천히 넣어 줄알을 쳐주세요.\n5. 바삭하게 튀겨놓은 크랩과 소스를 접시에 배식해 주세요.\n\n팁\n1. 매콤하게 제공할 때는 고추기름이나 다진고추를 사용해도 좋습니다.\n2. 기호에 따라 전분물로 농도를 조절해도 좋습니다.", "notes": ""}, {"name": "밀크크림샌드쿠키c", "ingredients": "쿠키(버터쿠키) 9.94g", "method": "Cj 노티드 밀크크림샌드 랑그드샤 쿠키 9g 또는 동급 이상\n\n부서지지 않게 주의", "notes": ""}, {"name": "치폴레오리훈제c", "ingredients": "양파/껍질제거(깐것) 9.91g\n떡볶이떡 20.62g\n오리훈제 78.35g", "method": "싱싱플러스 치폴레에 빠진 오리훈제 꿀유자오리훈제 70%+치폴레소스 30% 또는 동급 이상", "notes": ""}, {"name": "콘소메맛연근부각c", "ingredients": "연근/껍질제거(깐것), 슬라이스 41.98g\n분말(브로콜리분말) 8g\n전분(감자전분(칼슘강화)) 0g\n치킨파우더 1.89g\n튀김가루 4.72g\n해바라기유 50.94g\n소금(꽃소금) 0.47g", "method": "", "notes": ""}, {"name": "솜사탕c", "ingredients": "사탕 9g", "method": "케어베어 슈가크러쉬 솜사탕 9G 또는 동급 이상", "notes": ""}, {"name": "애호박새송이볶음c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n양파/껍질제거(깐것) 3.85g\n큰느타리버섯(새송이버섯) 9.36g\n파(실파)/껍질제거(깐것) 0.55g\n호박(애호박) 18.16g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n참기름 0.55g\n해바라기유 0g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n\n① 애호박은 반달썰기하여 소금에 절인 후 물기를 꼭 짠다\n② 새우젓은 갈아서 준비한다\n③ 새송이버섯은 반달썰기 한다\n\n■ 조리방법 (볶음)\n\n① 기름을 두르고 새송이버섯과 애호박을 각각 볶는다\n② 볶은 재료를 함께 넣고 다시 볶는다\n③ 새우젓, 참기름, 참깨, 파, 마늘을 넣어 간을 맞추며 볶는다\n\n■ 조리방법 (오븐)\n\n① 썰어 놓은 재료에 소금, 후추, 새우젓을 넣어 간을 맞춘다\n② 기름을 넣어 골고루 버무린다\n③ 코팅팬에 담는다\n④ 콤비오븐 150℃, 습도 40%에서 5분간 조리한다", "notes": "호박은 절였다가 사용 → 수분 제거로 식감 유지\n새우젓은 갈아서 사용 → 아이들 거부감 감소\n볶음/오븐 둘 다 가능 → 상황에 맞게 선택"}, {"name": "보리밥c", "ingredients": "멥쌀(백미)/친환경 42.93g\n보리(쌀보리)/친환경 3.85g\n영양강화제(채소칼슘) 7.15g", "method": "1.쌀, 찹쌀, 보리는 각기 잘 세척해 놓는다.( 통보리를 사용할 경우 삶아서 사용한다 )\n2.씻어 놓은 쌀과 잡곡을 밥팬에 잘 분배하여 담는다.\n3.취사기를 이용하여 밥을 짓는다.보리는 전날 선입하여 씻어 놓으면 좋다. 쌀과 잡곡을 잘 혼합해 주세요.", "notes": ""}, {"name": "반짝별치킨카츠c", "ingredients": "치킨가스/친환경 66.04g", "method": "180도 10-15분(기름 없이) 오븐조리", "notes": ""}, {"name": "블랙알리오순살치킨c", "ingredients": "마늘/꼭지제거 3.3g\n데리야끼소스 4.95g\n닭가슴살치킨 66.04g", "method": "190도 20-25분 기름없이 오븐조리\n편마늘은 튀겨서 버무려 나가기\n\n스마일푸드 야미, 블랙알리오순살치킨 세트, 23-25g\n\n블랙알리오소스 다쓰지마시고 절반+데리야끼소스 섞기(초등 기준)", "notes": ""}, {"name": "명엽채조림c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.52g\n명태포/조미한것 11.86g\n물엿(쌀물엿) 3.09g\n설탕(황설탕)/친환경 1.03g\n참기름 0.52g\n콩기름(대두유) 0g\n간장(양조간장) 1.03g", "method": "① 명엽채는 배식하기 편하게 잘게 절단한다 (칼·도마·용기는 파란색 사용)\n② 팬에 식용유를 두르고 명엽채를 넣어 볶는다\n③ 중심온도 75℃ 이상이 되도록 충분히 가열한다 (3군데 이상 측정, 온도계 소독 철저)\n④ 간장을 넣고 색과 맛을 보며 가감하여 조린다\n⑤ 수분이 적당히 날아가고 윤기가 나면 마무리한다", "notes": ""}, {"name": "영양계란찜c", "ingredients": "당근/껍질제거(깐것) 2.53g\n파(실파)/껍질제거(깐것) 1.52g\n달걀(전란) 58.11g\n젓(새우젓(추젓)) 1.01g\n우유 7.07g\n소금(꽃소금) 0.2g", "method": "1. 계란은 깨뜨려 노른자와 흰자를 잘 섞이도록 풀어 놓는다.\n2. 새우젓은 곱게 다지고 파,당근은 잘게 다져 놓는다.\n3. 계란, 우유, 새우젓, 파, 당근은 소금을 잘 섞어 찐다.", "notes": ""}, {"name": "돼지갈비후라이드c", "ingredients": "돼지고기(뒷다리살)/커틀릿용 67.01g", "method": "바른웰 부산식 깡돼후 돼지갈비강정 35g 돼지고기 등심 국산 51.1% 또는 동급 이상", "notes": ""}, {"name": "문어솥밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n문어/자숙, 슬라이스 41.28g\n영양강화제(채소칼슘) 7.71g\n참기름/국산 1.03g\n소주 1g", "method": "■ 전처리\n① 솥밥소스는 해동한다.\n② 문어는 세척 후 청주에 담가 비린내를 제거한다.\n③ 쌀, 표고버섯과 톳은 가볍게 세척한다.\n\n■ 조리방법\n① 취반기에 씻은 쌀과 솥밥소스를 넣는다.\n② 문어, 표고버섯, 톳, 참기름을 함께 넣는다.\n③ 물은 일반 밥 짓는 기준 물량과 동일하게 맞춘다.\n(솥밥소스 포함 후 부족한 물은 물 또는 다시물로 보충)\n\n④ 취반한다.\n\n⑤ 밥이 완성되면 참기름을 넣어 고루 섞어 윤기를 낸다.\n\n작업 시 참고사항\n밥물에 재료(문어, 톳, 육수)를 모두 넣고 부족하면 물(다시물) 추가\n총 물량은 평소 밥물 기준과 동일하게 유지\n대량 조리 전 소량(1바트) 테스트 권장", "notes": ""}, {"name": "초당옥수수핫도그c", "ingredients": "핫도그/냉동 53g", "method": "선진 우리농가초당옥수수핫도그 국내산 돼지고기 84.21%, 초당옥수수가루, 옥수수크림소스 또는 동급 이상\n\n■ 조리방법\n① 콤비스팀 오븐은 160도로 예열한다.\n② 타공팬에 제품이 겹치지 않도록 고르게 올린다.\n③ 콤비스팀 오븐 160도에서 15분 이상 관찰조리한다.\n④ 중심온도 75℃ 이상 확인 후 제공한다.\n※ 튀김조리 시 튀김솥 160도에서 약 13분간 조리한다.", "notes": ""}, {"name": "삼겹살김치볶음밥c", "ingredients": "멥쌀(백미)/친환경 41.24g\n보리(쌀보리)/친환경 3.09g\n당근/껍질제거(깐것) 7g\n마늘/껍질제거(깐것), 꼭지제거 1.03g\n양파/껍질제거(깐것) 14g\n파(대파)/껍질제거(깐것) 1.03g\n피망(청피망)/친환경 4g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.52g\n돼지고기(삼겹살)/채썬것(세절) 43g\n영양강화제(채소칼슘) 7.73g\n참기름 0.52g\n김치(배추김치)/숙성시킨것 43g\n소금(꽃소금) 0.52g", "method": "1. 씻은 쌀로 고슬고슬하게 밥을 짓는다.\n2. 김치는 송송 썬다.(다믹서에 갈지 않는다)\n3. 채소류는 살균,소독된 절단기에서 작게 깍둑썰기 한다.\n4. 당근,양파,피망, 김치를 볶는다.\n5. 삼겹살도 작게 깍둑썰기해서 볶는다.\n5. 밥에 모든 재료를 넣고 주걱으로 고르게 섞는다. 볶음 솥에서 약한 불로 배식 분량(학급단위)씩 볶으면 좋다.", "notes": ""}, {"name": "달콤허니옥수수구이c", "ingredients": "튀김(옥수수튀김) 52.83g", "method": "오븐에 구워서 배식시 시즈닝 뿌리기", "notes": ""}, {"name": "시금치된장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n시금치/친환경 23.12g\n파(대파)/껍질제거(깐것) 1.1g\n새우(꽃새우)/말린것(건조) 0.55g\n디포리/국산 0.55g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n고추장(영양강화(칼슘)) 2.2g\n된장(전통된장)/전통식품인증 6.05g", "method": "1. 멸치, 다시마, 디포리는 티를 고른후 물에 넣고 끓여 육수를 우려낸다.\n2. 시금치는 깨끗이 다듬어 씻은 후 살짝 데쳐 썰어 놓는다.-시금치는 수산이 많으므로 반드시 데쳐서 넣는다.\n3. 건새우는 갈아서 국에 넣고 끓인다.\n4. 된장,고추장을 잘 풀고 끓인 후 시금치를 넣고 끓이다가 파,마늘을 넣어 끓인후 배식한다.", "notes": ""}, {"name": "흑미밥c", "ingredients": "멥쌀(백미) 38.53g\n멥쌀(흑미)/친환경 3.3g\n영양강화제(채소칼슘) 9.9g", "method": "■ 조리방법\n① 쌀, 찹쌀, 흑미는 각각 깨끗이 세척한다.\n② 세척한 쌀과 잡곡을 잘 혼합하여 밥솥에 골고루 나누어 담는다.\n③ 취사기를 이용하여 밥을 짓는다.\n④ 취사 전 쌀과 잡곡이 균일하게 섞이도록 한다.\n\n■ 배식 및 주의사항\n① 밥이 뭉치지 않도록 배식 전 고르게 풀어준다.", "notes": ""}, {"name": "크림파스타c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.65g\n양파/껍질제거(깐것) 7.15g\n양송이버섯 7.15g\n브로콜리 7.15g\n고추(청양고추) 1.1g\n파스타(스파게티면) 104.57g\n분말(크림스파게티소스분말) 28g\n올리브유 4.4g\n버터 7.15g\n우유 9.36g\n치즈(파마산치즈(루)) 3.3g\n크림(휘핑크림) 4.95g\n후추(검은색) 0g\n베이컨/구운것 12.11g", "method": "■ 전처리\n① 양파와 양송이버섯은 적당한 크기로 절단한다.\n② 브로콜리는 먹기 좋은 크기로 절단한다.\n③ 청양고추는 송송 썬다.\n④ 마늘은 다진다.\n⑤ 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n⑥ 스파게티면은 사용할 수 있도록 준비한다.\n\n■ 조리방법\n① 솥에 물을 충분히 넣고 끓인 후 소금을 약간 넣어 스파게티면을 삶는다.\n② 삶은 면은 물기를 제거한 후 버터와 올리브유 일부를 넣어 버무려 면이 서로 달라붙지 않도록 준비한다.\n③ 팬 또는 볶음솥에 올리브유와 버터를 넣고 녹인 후 마늘을 볶아 향을 낸다.\n④ 베이컨을 넣고 충분히 볶아 기름과 풍미를 낸다.\n⑤ 양파, 양송이버섯, 브로콜리, 청양고추를 넣고 함께 볶는다.\n⑥ 크림스파게티소스분말은 우유와 물에 미리 풀어 덩어리지지 않게 준비한 후 솥에 넣는다.\n⑦ 휘핑크림과 파마산치즈를 넣고 충분히 저어가며 끓인다.\n⑧ 후추로 기본 간을 하고 필요 시 추가 간을 조절한다.", "notes": ""}, {"name": "냉우동c", "ingredients": "레몬 5.15g\n무(조선무)/껍질제거(깐것) 5.15g\n파(실파)/껍질제거(깐것) 1.55g\n설탕(황설탕) 1.03g\n우동(사누끼우동면) 106.77g\n얼음 30.41g\n우동고명 3.09g\n콩기름(대두유) 4.64g\n생수 129.38g\n간장(참치액간장(쯔유)) 2.58g\n가쓰오우동소스 10.82g", "method": "① 실파는 송송 썰고 레몬은 슬라이스하며, 무는 갈아서 준비한다.\n② 우동고명은 오븐에 건열로 살짝 돌려 둔다.\n③ 생수에 가쓰오우동장국, 찍유, 설탕, 레몬즙, 우동을 넣고 간을 맞춘다.\n   *설탕은 미지근한 물(정수기물)로 녹이기*\n④ 얼음을 넣기 전 염도 2% 정도로 맞춘다.\n   *국물에 직접 먹는 메뉴이므로 간이 좀 세야함*\n   → 국물양 적게 배식함\n⑤ 우동면을 삶아서 찬물에 헹군다.\n⑥ 배식 직전에 육수에 얼음을 넣는다.\n   → 얼음 넣을 때 염도 1.8%정도 (맛을 염도 맞추기)\n⑦ 배식 직전\n   가. 면, 고명, 국물을 올려 배식한다.\n   나. 실파, 우동고명은 배식 중간중간에 조금씩 넣어가며 배식\n   다. 큰 배식국통에 전체 양 만들어 놓고 받드에 조금씩 덜어서 배식하기\n   → 중간점검 염도 체크하기", "notes": "우동 고명은 배식 직전에 담아 바삭한 식감을 유지하도록 하며, 배식 시간이 길어질 경우에는 중간중간 나누어 담는다."}, {"name": "허브치킨볶음밥c", "ingredients": "멥쌀(백미)/친환경 46.39g\n찹쌀(현미)/친환경 0g\n당근/껍질제거(깐것) 14.43g\n양파/껍질제거(깐것) 19.07g\n표고버섯/친환경 6.19g\n감자/껍질제거(깐것) 26.8g\n파프리카(적색파프리카) 4.12g\n피망(청피망)/친환경 8.76g\n영양강화제(채소칼슘) 7.22g\n참기름 1.03g\n해바라기유 1.03g\n굴소스/상급품 2.58g\n소금(꽃소금) 0.52g\n치킨치즈롤 29.9g\n홀커넬스타일옥수수통조림 8.76g", "method": "볶음밥에 들어가는 재료 11시 10분에 끝나도록 준비(일찍 끝내지 말아주세요) \n고슬고슬하게 지어진 밥과 볶음밥에 들어가는 재료는 잘 버무려주기 전에 손세척은 완벽하게 했는지, 앞치마까지 잘 세척 소독 했는지 확인바랍니다.\nCCP2에 들어가는 식단입니다.\n버무리기 시작하는 시간 준수 철저 바랍니다.\n\n하이포크 허브치킨플레로티 쵸핑, 6무 또는 동급 이상", "notes": ""}, {"name": "미역두부미소국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n팽이버섯 8.26g\n파(실파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마(뿌리다시마)/말린것(건조) 1.1g\n미역/말린것(건조), 자른것 0.55g\n두부/국용 13.21g\n된장(일본된장) 6.05g", "method": "■ 전처리\n① 국멸치와 다시마는 이물 및 상태를 확인한다.\n② 미역은 물에 충분히 불려 깨끗이 씻은 후 먹기 좋은 크기로 썬다.\n③ 두부는 약 1.5cm 크기의 깍둑모양으로 썬다.\n④ 팽이버섯은 밑둥을 제거하고 씻어 짧게 썬다.\n⑤ 실파와 마늘은 세척 후 준비한다.\n⑥ 마늘은 갈고, 실파는 송송 썬다.\n\n■ 조리방법\n① 솥에 물을 넣고 국멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 육수에 일본된장을 풀어 넣고 끓인다.\n③ 두부, 팽이버섯, 미역을 넣고 끓인다.\n④ 실파와 마늘을 넣고 한 번 더 끓인 후 배식한다.\n\n■ 배식 및 주의사항\n① 된장은 끓는 상태에서 풀어 덩어리지지 않도록 한다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "소시지c", "ingredients": "소시지(옛날소시지) 35g", "method": "", "notes": ""}, {"name": "후리가케주먹밥c", "ingredients": "멥쌀(백미)/친환경 30.75g\n찹쌀(백미) 0g\n영양강화제(채소칼슘) 7.42g\n후리카케 4.24g", "method": "", "notes": ""}, {"name": "참치마요삼각김밥c", "ingredients": "참기름 1.1g\n김밥(참치김밥) 100g", "method": "참기름 발라서 오븐에 굽기", "notes": ""}, {"name": "블루베리앤치즈c", "ingredients": "블루베리/냉동 36.87g\n애플민트 0g\n떡(인절미) 9.91g\n케이크(크림치즈케이크) 15.41g\n연유 4.4g", "method": "1. 냉동블루베리는 배식시간에 맞추어 적당히 해동한다. \n2. 연유를 섞는다. \n3. 배식용 받드에 망고를 넣고 4. 치즈 인당3개 얹어서 블루베리와 함께 배식한다", "notes": ""}, {"name": "로스팅통오리c", "ingredients": "양파/껍질제거(깐것) 12g\n오리고기(통오리) 82.55g", "method": "델리쿡 로스팅 숙성 통오리 오리고기 95.1% 국내산 + 허니머스타드소스 또는 동급 이상\n\n1. 오븐에서 210-220도 20-25분 껍질을 위로 1차로 구워준다(관찰조리)\n2. 뒤집어서 10-15분(온도조절 요망)\n오븐 로스 바비큐 조리 후 도톰하게 썰어서 준비\n조리량, 오븐 사양별 관찰 조리 필요\n오리 기름 받이용 팬을 꼭 넣어주세요\n3. 양파, 부추 등 살짝 익혀서 야채와 함께 곁들여준다.", "notes": ""}, {"name": "양고기스테이크c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 2.2g\n양파/껍질제거(깐것) 19.26g\n양송이버섯 9.36g\n고구마/맛탕용 9.36g\n피망(청피망)/친환경 4.4g\n피망(홍피망)/친환경 4.4g\n수입우(목심, 장정)/스테이크용 63.29g\n물엿(쌀물엿) 1.65g\n전분(감자전분(칼슘강화)) 0g\n버터 1.65g\n데리야끼소스 7.15g\n스테이크소스 7.71g\n스테이크소스(갈릭스테이크소스) 7.71g\n우스터소스 0g\n토마토케첩/친환경 5.5g\n후추(검은색) 0g\n청주 1.1g", "method": "■ 전처리\n① 양송이버섯은 세척 후 먹기좋은 크기로 썬다.\n② 양파는 갈아서 준비한다.\n③ 마늘은 편으로 절단(기계 사용) 후 세척한다.\n\n■ 조리방법\n① 콤비오븐(습도 30%) 180℃에서 양고기를 1차로 20분간 초벌구이한다.\n\n② 볶음솥에 갈은 양파를 넣고 끓이며, 소금·후추로 기본 간을 한 후 전분을 풀어 농도를 맞춰 소스를 완성한다.\n\n③ 편마늘은 콩기름에 버무린 후 코팅팬에서 노릇하게 구워낸다.\n\n④ 1차 구이된 양고기에 슬라이스 양송이버섯과 구운 마늘을 올리고 준비된 소스를 고루 바른다.\n\n⑤ 콤비오븐 건열 200℃에서 2차로 10분간 추가 구이한다.\n\n⑥ 파인애플은 별도로 오븐에 구워 함께 배식하거나, 고구마맛탕으로 대체하여 배식할 수 있다.", "notes": ""}, {"name": "콘크림팝콘c", "ingredients": "팝콘/치즈맛 20.1g", "method": "오뚜기 콘크림스프팝콘 20g 또는 동급 이상", "notes": ""}, {"name": "숯불갈비맛오리c", "ingredients": "당근/껍질제거(깐것) 8.26g\n양파/껍질제거(깐것) 7.15g\n양배추/껍질제거(깐것) 7.15g\n파(대파)/껍질제거(깐것) 1.1g\n떡볶이떡 13.76g\n오리불고기 62.19g", "method": "① 연잎가루를 넣은 생오리를 70% 애벌 볶은 후 오리기름은 소량 남긴 후 따라버린다.\n\n② 준비한 야채는 밑간하여 따로 볶는다. (오리기름을 사용하면 좋습니다.)\n\n③ 볶은 오리와 야채, 숯불소스를 넣고 양념이 고루 배도록 볶아준다.", "notes": ""}, {"name": "소불고기마요덮밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 12.66g\n깻잎 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n김가루 2.2g\n달걀(전란) 38.53g\n육우(우둔)/불고기용 55.04g\n영양강화제(채소칼슘) 7.71g\n설탕(흑설탕) 4.95g\n전분(감자전분(칼슘강화)) 2.2g\n해바라기유 0g\n간장(양조간장) 0g\n데리야끼소스 14.86g\n마요네즈 8g", "method": "① 쌀은 깨끗이 씻어 충분히 불린 후 밥을 짓는다.\n\n② 소고기는 핏물을 제거한 후 밑간한다.\n마늘, 생강, 간장, 후추, 청주(또는 맛술)\n\n③ 양파는 채썰고, 깻잎은 깨끗이 세척 후 채썬다.\n\n④ 대형 솥에 밑간한 소고기를 먼저 볶아 육즙을 잡는다.\n\n⑤ 양파를 넣어 함께 볶은 후 간장, 설탕, 데리야끼소스를 넣어 불고기를 완성한다.\n\n⑥ 달걀은 풀어서 스크램블 에그로 부드럽게 익힌다.\n\n⑦ 밥에 스크램블 에그와 김가루를 넣고 고루 비빈다.\n\n⑧ 배식 시 비벼진 밥 위에 불고기를 올린다.\n\n⑨ 마요네즈는 별도로 배식한다.\n\n⑩ 마지막으로 깻잎을 올려 마무리한다.", "notes": ""}, {"name": "치즈갈릭연어스테이크c", "ingredients": "모둠새싹 2.5g\n드레싱(발사믹드레싱) 5g\n스테이크(연어스테이크)/구이용 54g", "method": "델리쿡 크리미어니언 치즈갈릭 연어스테이크 세트 연어(칠레산) 96%\n콘디레발사믹크림 500g 또는 동급 이상", "notes": ""}, {"name": "치즈떡바c", "ingredients": "떡볶이떡(치즈떡볶이떡)/친환경 60.54g\n연유 4.95g", "method": "야미 스마일푸드 치즈떡바 58g 맵쌀(국산) 55%, 자연치즈 43%[모짜렐라치즈99%[외국산(덴마크산)]] 또는 동급 이상\n\n① 치즈떡바는 실온에서 완전히 자연 해동한다.\n\n② 팬 또는 오븐 트레이에 식용유를 얇게 코팅한다.\n\n③ 오븐(콤비스팀 50%)을 170℃로 예열한다.\n\n④ 치즈떡바를 넣고 약 5분간 먼저 조리한다.\n→ 치즈가 새지 않도록 초기 조리시간 준수\n\n⑤ 상태를 확인하며 1~3분 추가 조리한다.\n→ 총 5~8분 내에서 조절\n\n⑥ 조리 완료 후 바트에 담아 뚜껑을 닫아 보관한다.\n\n⑦ 배식 직전에 연유를 위에 뿌려 제공한다.", "notes": "반드시 자연 해동 후 조리 (냉동 상태 바로 조리 금지)\n과조리 시 치즈가 터져 나오므로 시간 점진적 조절\n조리 후 건조 방지를 위해 즉시 덮개 보관"}, {"name": "캐플주스c", "ingredients": "주스(당근주스) 100.17g", "method": "", "notes": ""}, {"name": "돈마호크c", "ingredients": "돼지고기(등갈비)/구이용 111.34g\n버터 5.15g\n파인애플통조림 3.09g", "method": "1.패닝하기\n   코팅팬에  녹인버터를 고기에 바르면서  팬닝하세요.\n2.고기굽기\n   180도에 15분(시간은 오븐마다다르니  보시면서 하시는게 중요해요) 건열로 구우세요\n    중심온도나오면 오븐을  끄고 오븐문을 닫아 (약10분정도) 여열로  좀더 익히세요.\n    돼지고기는 익으면 색깔이 하얀색이니깐  갈색이 날 때까지 하시면 절대 안되요. \n    색깔은  덜 나와도 중심온도 나오면  더이상 굽지 않는것이 포인트 !!\n3.소스 끓이기(1인량25프로 )                                                  \n   스테이크소스에  통조림 파인애플 갈은것, 핫소스(중고등) 버터, 조금 넣어서 끓이면  더 맛있어요~    \n4.셋팅\n   구운 돈마호크 기름을  따라버린 후  소스를 고기에 바른후 차곡차곡 쌓고  뚜껑을덮어(연육작용) 그대로 오븐을  데우기나 보온코스 또는  온장고에 넣고  따뜻하게 배식하세요~^^", "notes": ""}, {"name": "생크림와플c", "ingredients": "포도(청포도(시들러스)) 15.41g\n시럽(초코시럽) 3.85g\n와플 37g\n캐러멜소스 3.85g", "method": "맘스테이블 와플&생크림세트/ 1인분35g(와플30g+생크림5g:1봉32개) 또는 동급이상\n\n■ 전처리\n\n① 청포도는 알알이 떼어 소독, 세척 후 물기를 제거한다.\n\n② 와플은 해동하여 준비한다.\n\n③ 초코시럽과 캐러멜소스는 사용하기 좋게 준비한다.\n\n■ 조리방법\n\n① 와플은 오븐 또는 컨벡션에서 바삭하게 데워 준비한다.\n\n② 청포도를 올려 마무리한다.\n\n③ 와플 위에 초코시럽과 캐러멜소스를 뿌린다.\n\n④ 배식 직전에 제공하여 와플이 눅눅해지지 않도록 한다.", "notes": ""}, {"name": "트러플치즈갈릭연어스테이크c", "ingredients": "모둠새싹 3g\n연어 54g", "method": "트러플치즈갈릭연어스테이크, 소스 지원, 씨엔아이 또는 동급이상\n예열 후 190도 건열로 15분\n관찰조리 필수", "notes": ""}, {"name": "유부장국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n팽이버섯/친환경 12g\n쑥갓 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n유부/슬라이스 8g\n가쓰오우동소스 4.95g\n육수(멸치육수) 1.1g", "method": "■ 전처리\n① 팽이버섯은 밑동을 제거하고 먹기 좋게 절단한다.\n\n② 쑥갓은 이물 여부를 확인 후 3~4cm 길이로 절단한다.\n\n③ 대파는 송송 썬다.\n\n④ 마늘은 다져 준비한다.\n\n⑤ 멸치와 다시마는 육수망에 넣어 준비한다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 충분히 우려 육수를 만든다.\n\n② 육수에 멸치육수와 가쓰오우동소스를 넣어 기본 간을 한다.\n\n③ 팽이버섯과 다진 마늘을 넣고 끓인다.\n\n④ 유부슬라이스를 넣고 한소끔 끓인다.\n\n⑤ 마지막에 대파와 쑥갓을 넣고 색이 살아있을 정도로만 가열하여 마무리한다.", "notes": ""}, {"name": "치즈크러스트피자c", "ingredients": "피자(디럭스피자) 65.49g", "method": "선진 트리플치즈크러스트피자 485g 모짜렐라치즈 20.53% 또는 동급 이상\n\n제품을 개봉한다.\n오븐팬에 2판씩 올려둔다.\n오븐조리: 코팅팬 컨벡션 180도, 12분 관찰조리\n8등분으로 자른다.(초등기준)", "notes": ""}, {"name": "탄두리치킨c", "ingredients": "탄두리치킨 70.45g", "method": "스마일푸드야미 탄두리치킨 85g 닭다리살(국내산)75.03% 또는 동급 이상\n\n<오븐 조리>\n\n☆ 자연해동 후 배식 시간에 맞춰 바로 조리한다.\n☆ 해동 시 제품이 겹치지 않도록 펼쳐 놓는다.\n\n① 예열된 오븐에 제품이 겹치지 않도록 팬에 고르게 올린다.\n\n② 170℃에서 약 20~22분간 조리한다.\n\n③ 조리 중간에 1회 뒤집어 준다.\n\n④ 오븐별 차이가 있으므로 관찰 조리하며, 중심 온도를 확인한다.\n\n\n Tip\n샐러드 또는 상큼한 야채무침과 잘 어울림\n난, 마카니 커리와 함께 제공 시 인도식 메뉴 구성 가능", "notes": ""}, {"name": "두부갈릭미니번c", "ingredients": "번 42.93g", "method": "파르팜 속편한 두부갈릭 미니번 40g 강원도산 전두부 함유 또는 동급 이상\n오븐 180도 컨벡션 3-4분", "notes": ""}, {"name": "탱글두부c", "ingredients": "연두부/국산 68.79g\n드레싱(발사믹드레싱) 9.91g", "method": "파르팜 유산균이 들어간 잔다리마을 탱글두부 80g 대두(백태, 국산 100%) 또는 동급이상\n저학년은 바트에 판을 뒤집어서 담은 다음 발사믹 소스 뿌리기", "notes": ""}, {"name": "블랙타이거치즈새우c", "ingredients": "새우살(블랙타이거) 64.39g", "method": "하늘빛 블랙타이거 치즈새우 60g, 베트남, 또는 동급 이상\n컨벡션 200도 제품을 판에 배열하여 약 10-15분 관찰조리", "notes": ""}, {"name": "고구마베이컨피자c", "ingredients": "피자(고구마피자) 92.46g", "method": "", "notes": ""}, {"name": "로제훈제오리c", "ingredients": "당근/껍질제거(깐것) 6.05g\n양파/껍질제거(깐것) 10g\n파프리카(녹색파프리카) 3.3g\n메추리알/껍질제거(깐것) 7.15g\n당면(칼슘당면) 16.51g\n크림(20% 유지방) 4.4g\n오리훈제/불고기용 77.05g", "method": "푸드쿠키 로제퐁당 9무 훈제오리 오리고기93.74%(국내산), 로제소스-디에스 30% 또는 동급 이상\n소스 30%+고기 70%\n\n■ 전처리\n① 양파, 당근, 파프리카는 세척 후 먹기 좋은 크기로 채 썬다.\n\n② 당면은 물에 불린 후 먹기 좋은 크기로 자른다.\n\n■ 조리방법\n① 솥에 훈제오리를 넣고 중불에서 기름이 나오도록 볶는다.\n\n② 양파, 당근, 파프리카를 넣고 숨이 살짝 죽을 정도로 볶는다.\n\n③ 불린 당면을 넣고 오리에서 나온 기름과 채소 수분으로 볶아가며 익힌다. 필요 시 물을 소량 추가한다.\n\n④ 크림을 넣고 전체적으로 골고루 섞어 로제풍 색감과 농도가 나도록 볶는다.\n\n⑤ 기본 간 후 필요 시 추가 간 조절한다. 당면이 퍼지지 않도록 배식 시간을 고려하여 마무리한다.", "notes": ""}, {"name": "동태전c", "ingredients": "전(동태전) 45g", "method": "바르미 수제동태전 30g 동태(러시아산)78.2%, 무항생제 계란(국내산) 또는 동급 이상\n\n오븐 170도 7-10분", "notes": ""}, {"name": "사과배당근주스c", "ingredients": "과채주스(노란당근농축과즙) 100g", "method": "", "notes": ""}, {"name": "한입돼지갈비c", "ingredients": "돼지고기(갈비)/불고기용 68.79g\n떡볶이떡 19.26g", "method": "돈킹 피그럽한입갈비 냉동갈비(국산),까미소스+마늘간장소스 또는 동급 이상 18620\n\n1. 핏물 뺀 고기에 물을 붓고 15분 삶는다.\n2. 건져낸 고기에 소스1,2를 섞어 재운다.\n3. 불린 떡을 고기와 같이 코팅팬에 180도 10-15분 굽는다.(관찰조리)", "notes": ""}, {"name": "유기농초코우유c", "ingredients": "우유(초코우유) 124.93g", "method": "유기농 초코우유 125ml 유기농원유 90.9%,유기농코코아분말2% 또는 동급 이상", "notes": ""}, {"name": "두부라구크로켓c", "ingredients": "크로켓 75.4g", "method": "풀무원 두부라구크로켓 37g 또는 동급 이상\n200도 예열된 습도 20% 180도 10분 조리", "notes": ""}, {"name": "치킨퀘사디아c", "ingredients": "샌드위치(닭고기샌드위치) 90g", "method": "", "notes": ""}, {"name": "미역국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n멸치(큰멸치, 대멸) 1.1g\n미역/말린것(건조), 자른것 2.2g\n참기름 0.55g\n간장(어간장)/친환경 1.1g\n간장(재래간장)/전통식품인증 0.55g\n소금(꽃소금) 0.55g", "method": "■ 전처리\n① 미역은 찬물에 불린 후 먹기 좋은 크기로 썬다.\n② 마늘은 다진다.\n\n■ 조리방법\n① 불린 미역은 물기를 제거한다.\n② 솥에 참기름을 두르고 미역과 다진 마늘을 넣어 볶는다.\n③ 미역의 색이 진해지고 향이 올라올 때까지 약 1~2분간 볶는다.\n④ 물을 넣고 끓인다.\n⑤ 멸치를 넣어 함께 끓이며 육수를 우린다.\n⑥ 끓기 시작하면 간장을 넣고 중불에서 충분히 끓인다.\n⑦ 부족한 간은 소금으로 맞춘다.\n⑧ 멸치는 건져내고 배식한다.\n\n■ 배식 및 주의사항\n① 미역은 충분히 볶아야 비린내 없이 깊은 맛이 난다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": "미역은 충분히 볶아야 비린맛 제거 및 고소한 맛 증가\n간장은 처음부터 과하게 넣지 말고 마지막에 간 조절\n장시간 끓일수록 맛이 좋아짐"}, {"name": "타레카츠c", "ingredients": "돈가스(고칼슘돈가스)/친환경 63.84g", "method": "선진 오븐타레카츠 30g 돼지고기 굿산 54.20%+선진타레소스 증정 또는 동급 이상\n오븐: 냉동 상태 그대로의 제품을 예열된 컨벡션 오븐 180도 15분 이상 완전히 가열 조리 후 섭취\n튀김: 냉동 상태 그대로 제품을 예열된 180도 튀김유에서 4분 이상 완전히 가열조리 후 섭취", "notes": ""}, {"name": "화이트스테이크c", "ingredients": "파슬리/말린것(건조) 0.06g\n명태(북어)/구이용, 내장제거, 비가식부위제거, 절단된것 125.48g", "method": "① 오븐을 180℃로 예열한다.\n\n② 오븐팬에 식용유를 얇게 바른다.\n\n③ 명태필레는 해동하지 않고 냉동 상태로 팬에 겹치지 않게 올린다.\n\n④ 명태필레만 180℃ 오븐에서 7~8분 정도 1차로 조리한다.\n→ 수분이 나오면 따라 버린다.\n\n⑤ 명태 위에 모짜렐라치즈 → 스윗갈릭소스 순으로 올린다.\n\n⑥ 180℃ 오븐에서 약 8~10분간 관찰조리한다.\n→ 촉촉하게 나올 수 잇도록\n→ 중심온도 75℃ 이상 확인한다.\n\n⑦ 토마토살사소스는 별도 솥 또는 팬에 따뜻하게 데운다.\n\n⑧ 배식 시 토마토살사소스를 생선 아래에 깔고, 일부는 생선 위에 반 정도만 덮이도록 뿌린다.\n\n⑨ 파슬리를 뿌려 마무리한다.\n※ 선택: 올리브, 레몬을 곁들일 수 있다.", "notes": "주의사항\n명태필레는 반드시 냉동 상태로 사용 (해동 금지)\n치즈 과다 사용하지 않도록 주의\n생선 비린내 방지를 위해 조리 직전까지 냉동 보관\n소스는 반드시 따뜻하게 제공"}, {"name": "빠네허니달콤피자(고르곤졸라)c", "ingredients": "파슬리/말린것(건조) 0g\n피자(오곡피자) 62.74g\n꿀(아카시아꿀) 2.75g", "method": "참조은 빠네고르곤졸라피자 60g 빠네도우(오곡함유)57.38% 또는 동급 이상\n\n① (컨벡션) 오븐을 180도로 예열한다.\n② 냉동 상태의 피자를 팬에 올려 겹치지 않게 배열한다.\n③ (컨벡션) 180도에서 약 15분간 굽되, 중간 상태를 확인하며 관찰 조리한다.\n④ 치즈가 충분히 녹고 가장자리가 노릇해지면 꺼낸다.\n⑤ 제공 직전에 꿀 3g을 골고루 뿌린다.\n⑥ 파슬리가루를 뿌려 마무리한다.", "notes": ""}, {"name": "냉우동&새우튀김c", "ingredients": "레몬 5.15g\n무(조선무)/껍질제거(깐것) 5.15g\n파(실파)/껍질제거(깐것) 1.55g\n설탕(황설탕) 1.03g\n우동(사누끼우동면) 97.94g\n얼음 30.41g\n우동고명 3.09g\n해바라기유 4.64g\n생수 129.38g\n간장(참치액간장(쯔유)) 2.58g\n가쓰오우동소스 10.82g\n튀김(왕새우튀김) 40g", "method": "① 실파는 송송 썰고 레몬은 슬라이스하며, 무는 갈아서 준비한다.\n② 우동고명은 오븐에 건열로 살짝 돌려 둔다.\n③ 생수에 가쓰오우동장국, 찍유, 설탕, 레몬즙, 우동을 넣고 간을 맞춘다.\n   *설탕은 미지근한 물(정수기물)로 녹이기*\n④ 얼음을 넣기 전 염도 2% 정도로 맞춘다.\n   *국물에 직접 먹는 메뉴이므로 간이 좀 세야함*\n   → 국물양 적게 배식함\n⑤ 우동면을 삶아서 찬물에 헹군다.\n⑥ 배식 직전에 육수에 얼음을 넣는다.\n   → 얼음 넣을 때 염도 1.8%정도 (맛을 염도 맞추기)\n⑦ 배식 직전\n   가. 면, 고명, 국물, 튀김류 올려 배식한다.\n   나. 실파, 우동고명은 배식 중간중간에 조금씩 넣어가며 배식\n   다. 큰 배식국통에 전체 양 만들어 놓고 받드에 조금씩 덜어서 배식하기\n   → 중간점검 염도 체크하기", "notes": ""}, {"name": "일본식카레(아비꼬)c", "ingredients": "멥쌀(백미)/친환경 44.03g\n멥쌀(현미) 3.85g\n당근/껍질제거(깐것) 13.76g\n양파/껍질제거(깐것) 13.76g\n양송이버섯 4.95g\n파(대파)/껍질제거(깐것) 1.1g\n호박(쥬키니(서양호박)) 13.76g\n영양강화제(채소칼슘) 11.01g\n카레소스 119.98g\n튀김(마늘튀김)/슬라이스 14.86g", "method": "spc 아비꼬카레, 그랜드파더소스믹스(일본산) 12.38% 또는 동급 이상\nspc 아비꼬카레 마늘후레이크 또는 동급 이상\n\n■ 전처리\n\n① 당근, 양파, 호박은 적당한 크기로 썬다.\n② 양송이버섯은 슬라이스한다.\n③ 대파는 송송 썬다.\n④ 카레는 충분히 해동한다.\n\n■ 조리방법\n\n① 팬에 당근, 양파, 호박, 양송이버섯을 넣고 볶아 충분히 익힌다.\n\n② 솥에 해동한 카레를 넣고 눌어붙지 않도록 저어가며 끓인다.\n\n③ 카레가 끓기 시작하면 볶아둔 채소를 넣고 고루 섞는다.\n\n④ 대파를 넣고 짧게 끓여 향을 낸다.\n\n⑤ 카레 조리 시 뭉치며 몽글몽글해지는 부분은 자연스러운 현상으로, 끓이는 동안 계속 저어가며 풀어준다.\n\n⑥ 카레 농도가 묽을 경우 전분을 물에 풀어 조금씩 넣어가며 농도를 맞춘다.\n\n⑦ 밥 → 카레 → 마늘후레이크 순으로 배식한다.\n\n■ 조리팁\n\n① 호박은 너무 얇게 썰면 풀어질 수 있으므로 약간 도톰하게 썬다.\n\n② 양파는 너무 크게 보이지 않도록 작게 썬다.", "notes": ""}, {"name": "메밀소바c", "ingredients": "무(조선무) 9.91g\n파(대파)/껍질제거(깐것) 3.3g\n김가루 2.2g\n설탕(황설탕) 2.2g\n메밀국수 101.82g\n얼음 30.27g\n생수 148.6g\n가쓰오메밀장국 19.26g\n와사비페이스트 0.11g", "method": "① 쪽파는 송송 썰고 무는 갈아 체에 받친다.\n② 학교용 메밀면은 끓는 물에 넣고 40초간 삶은 후 찬물에 헹구어 둔다.\n③ 학교용 프리미엄 메밀장국과 얼음을 1:8 비율로 희석한다.\n④ 면을 그릇에 담고 미리 준비한 메밀장국, 간 무, 쪽파를 올려 마무리한다.\n⑤ 배식 시 면 → 육수 → 고명(김가루, 대파, 간 무) 순으로 제공한다.\n\n와사비는 제외하거나 별도 제공\n육수는 반드시 차갑게 유지해야 맛이 살아남\n\n*얼음 활용 시*\n육수 자체를 살짝 진하게 제작\n✔ 배식통에 얼음 투입해서 자연 희석", "notes": ""}, {"name": "망고용과샐러드c", "ingredients": "망고/냉동 36.32g\n블루베리/친환경 4.95g\n시럽(아가베시럽) 3.85g", "method": "유아푸드 망고야 열대과일 3종(망고, 파파야, 용과) + 망고소스 또는 동급 이상\n\n■ 전처리\n① 냉동 열대과일, 블루베리, 망고, 용과는 이물 및 상태를 확인한다.\n② 포장 상태를 점검하고, 포장 외부는 위생적으로 소독한다.\n③ 과일은 사용 전 냉장 해동(5℃ 이하) 또는 실온에서 배식시간을 고려하여 적정 상태로 해동한다. (완전 해동되지 않고 살짝 차가운 상태 유지)\n■ 조리방법\n① 해동된 과일(열대과일 믹스, 블루베리, 망고, 용과)을 대형 볼 또는 위생용 통에 넣고 고르게 혼합한다.\n② 시럽을 넣어 과일이 으깨지지 않도록 아래에서 위로 가볍게 버무린다.\n③ 버무린 과일은 냉장 보관하며, 배식 전 적당한 시간대에 실온에 두어 과도한 냉기를 제거한다.", "notes": "과일이 너무 물러지지 않도록 장시간 방치하지 않는다.\n위생장갑 및 전용 도구 사용하여 2차 오염 방지한다."}, {"name": "라자냐c", "ingredients": "치즈(자연치즈(피자치즈)) 80g", "method": "팬에 올리브오일을 살짝 두르고, 블로네제 토마토소스를 먼저 넣는다.\n라자냐시트를 넣고 위에 블로네즈 소스, (다진소고기, 베샤멜소스, 모짜렐라치즈)를 추가한다.\n총 3번 반복하여 완성 후 220℃에 20분 굽는다.", "notes": ""}, {"name": "콩부각c", "ingredients": "부각(감자부각) 14.86g", "method": "초록푸드 찹쌀 콩부각 15g 옥수수맛 백태(국산) 또는 동급 이상", "notes": ""}, {"name": "동파육계란덮밥c", "ingredients": "멥쌀(백미) 44.03g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n파(쪽파) 2.2g\n달걀(전란) 22.01g\n영양강화제(채소칼슘) 7.71g\n버터 2.2g\n돼지고기(바비큐)/친환경 50.08g", "method": "포크밸리 수비드 동파육 돼기고기(뒷다리/국내산)71.1% 또는 동급 이상\n\n① 동파육을 중탕 조리한 뒤 티공 밴드에 고기와 간장소스를 분리합니다.\n② 간장소스에 편마늘, 다진 대파를 넣어 끓여 향을 냅니다.\n③ 완성된 소스를 고기와 다시 섞어 배식합니다.\n④ 배식 시 쪽파를 올려 모양을 살린다.\n\n<중고등>\n※ 조리 후 오븐에 구운 야채를 곁들여 배식\n※ 주요 야채 : 청경채, 숙주나물, 팽이버섯, 양파 등", "notes": ""}, {"name": "커리콘마요훈제오리c", "ingredients": "양파/껍질제거(깐것) 9.91g\n떡볶이떡/국산 20.6g\n오리훈제/뼈제거 71.55g", "method": "푸드베이 스윗 콘마요 커리 훈제오리 국내산오리훈제 70%, 콘마요커리소스 30% 또는 동급 이상\n\n중탕권장 10-13분\n오븐조리: 콤비 180도에서 13~15분 관찰조리", "notes": ""}, {"name": "닭곰탕(다리살)c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n무(조선무)/국산 17.06g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 6.05g\n인삼 0.55g\n황기 0.55g\n파(대파)/껍질제거(깐것) 2.2g\n다시마(뿌리다시마)/말린것(건조) 1.65g\n닭고기(다리살)/친환경 41.28g\n닭발/냉장 12.11g\n닭뼈 12.11g\n소금(천일염) 0g\n육수(닭육수) 2.2g\n후추 0g\n청주 0.55g", "method": "① 닭뼈와 닭발은 씻어 찬물에 넣고 푹 끓여 육수를 우려낸다. (통생강, 통마늘-일부, 대파도 같이 넣고 끓인 후 건져낸다) 닭다리살도 삶아낸다.\n② 무, 양파는 네모지게 썬다.\n③ 실파는 송송 썰고, 마늘은 간다.\n④ 닭다리살은(10g 규격으로 썰어오도록 주문) 살짝 데쳐 밑간해 둔다. (마늘, 청주, 소금, 후추 등)\n⑤ 인삼은 머리를 떼고 갈아서 넣고, 황기는 따로 우려내어 닭곰탕 국물에 섞는다.\n⑥ 육수에 무를 넣고 끓이다가 적당히 익으면 양파와 닭고기살을 넣고 끓인다.\n⑦ 실파, 마늘을 넣고 소금, 후추로 간한 후 배식한다.\n\n육수양이 부족하면 맹물을 붓지 말고 닭뼈를 발라낸 것으로 육수를 우려내어 추가한다.\n뜨는 기름기는 충분히 걷어낸다.", "notes": ""}, {"name": "들기름막국수c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n오이(백오이) 9.91g\n파(실파)/껍질제거(깐것) 0.55g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n김가루 0.55g\n메밀국수/생것 9.9g\n들기름 1.1g\n장아찌(무장아찌) 45.13g", "method": "조이팜 솔선수범 메밀막국수 set 1.23kg(생면 1.08kg + 만능소스 150g) 또는 동급이상\n\n① 메밀면을 5~6분 끓인다.\n② 물이 끓어오르면 찬물을 1컵 붓고, 이를 3회 반복한 후 마지막에 팔팔 끓으면 불을 끄고 찬물에 바락바락 씻어준다.\n③ 오이는 최대한 잘게 채썰어준다.\n④ 소스가 부족할 경우 간장, 설탕, 물을 넣고 녹을 때까지 저어준다.\n⑤ 씻어놓은 메밀면에 양념장과 무장아찌를 넣고 골고루 섞어준다.\n⑦ 마무리로 들기름과 오이, 깨, 김가루를 넣어 무쳐준다.", "notes": ""}, {"name": "로제치즈볼c", "ingredients": "치즈볼 31.37g", "method": "바르미 로제치즈볼 30g 또는 동급 이상\n오븐 170도 7-8분 관찰조리", "notes": ""}, {"name": "키위젤리(참다래)c", "ingredients": "젤리(과일젤리) 75g", "method": "참다래젤리 키위퓌레5.602%(배합함량 키위 90% 국내산) 또는 동급 이상", "notes": ""}, {"name": "닭안심꿔바로우c", "ingredients": "당근/껍질제거(깐것) 5.15g\n양파/껍질제거(깐것) 5.15g\n오이 5.15g\n설탕(황설탕) 1.03g\n해바라기유 0g\n꿔바로우 67g", "method": "스마일푸드 야미 부드러운 닭안심 꿔바로우 25g + 소스지원 닭안심57.33% 또는 동급 이상\n\n<기름 없이 오븐 조리 / 튀김 가능>\n\n① 오븐을 190℃로 예열한 후, 기름 없이 15~20분간 조리한다.\n\n② 더욱 바삭한 식감을 원할 경우, 제품을 뒤집은 후\n    200℃에서 약 5분 추가 조리한다.\n\n③ 오븐 조리 시 코팅팬에 1봉지 반 정도만 담아 조리하는 것이 적절하다.\n\n④ 오븐마다 성능 차이가 있으므로 상태를 확인하며 관찰 조리한다.", "notes": ""}, {"name": "콘치즈돈까스c", "ingredients": "너겟(고칼슘너겟) 75g", "method": "스마일푸드야미 달콤 멜팅 콘치즈까스 100g + 소스 지원 돼지고기 등심 국내산 30.55, 콘치즈 25.37% 또는 동급 이상\n\n<기름 없이 오븐 조리>\n\n① 조리 1시간 전, 그릴팬에 제품을 미리 세팅하여 자연 해동한다.\n    (그릴팬이 없을 경우 코팅팬 사용 가능)\n\n② 오븐을 180℃로 예열한 후, 건열 상태에서 15~20분간 조리한다.\n\n③ 바삭한 식감을 원할 경우, 210~230℃에서 3~5분 추가 조리한다.\n\n*오븐별 온도 차이가 있으므로 반드시 상태를 확인하며 관찰 조리한다.\n\n⑤ 오븐에서 바로 꺼내어 배식한다.", "notes": ""}, {"name": "치즈함박c", "ingredients": "치즈(노란체다치즈) 18.16g\n스테이크(햄버거스테이크) 69.9g", "method": "맘푸드 시크릿 몽블랑함박 70g+스테이크소스 지원 돼지고기(국내산) 55% 또는 동급 이상\n서울우유 체다슬라이스 18g/ea 100개입 or 체다슬라이스 18g/ea 100개입(냉장/비닐 무)\n\n■ 조리방법\n① 함박은 오븐(건열) 180~190℃로 예열 후 15~20분간 굽는다. (관찰조리)\n② 구워진 함박 위에 치즈를 올려 잔열로 녹도록 한다.\n③ 스테이크 소스는 살짝 끓여 준비한다.\n④ 배식 직전에 소스를 뿌려 제공한다.\n\n■ 배식 및 주의사항\n① 치즈가 과도하게 녹지 않도록 잔열을 이용한다.\n② 배식 직전에 소스를 뿌려 식지 않도록 한다.", "notes": ""}, {"name": "치즈가래떡구이c", "ingredients": "파슬리/말린것(건조) 0.05g\n떡(흰가래떡) 35g\n버터 0.5g\n치즈(체다치즈) 6g\n꿀(아카시아꿀) 5g", "method": "■ 전처리\n① 가래떡은 길이 8cm, 지름 2cm 정도의 규격으로 온다.\n② 버터는 중탕하여 녹인다.\n\n■ 조리방법\n① 오븐팬에 녹인 버터를 바른 후 가래떡을 올린다.\n② 오븐에 넣어 가래떡을 굽는다. (관찰조리)\n③ 치즈는 반으로 잘라 가래떡 위에 올린다.\n④ 꿀을 뿌린 후 파슬리를 뿌려 마무리한다.\n\n■ 배식 및 주의사항\n① 떡이 굳지 않도록 온장고에 보관한다.\n② 배식 시 따뜻한 상태를 유지한다.", "notes": ""}, {"name": "버터떡c", "ingredients": "떡(카스텔라찹쌀떡) 26.14g\n연유 1.1g", "method": "쿠킹맘 버터떡 25g 원유(국내산), 곡류가공품(찹쌀/국산 100%) 또는 동급 이상\n\n오븐에 살짝 굽기 바삭하게", "notes": ""}, {"name": "김치전&오징어달래전c", "ingredients": "전(김치전) 30g\n전(해물전) 30g", "method": "사옹원 알찬김치전 30g 또는 동급 이상\n사옹원 오징어달래전 30g 달래 16.48%, 오징어 9.7% 또는 동급 이상\n\n오븐 160℃에서 약 15분간 조리하면 촉촉하게 완성됨 (1930식 기준)\n수분이 날아가지 않도록 마르지 않게 주의", "notes": ""}, {"name": "김치전&옥수수전c", "ingredients": "전(김치전) 20.36g\n전(옥수수전) 31.37g", "method": "사옹원 알찬김치전 30g 또는 동급 이상\n사옹원 옥수수전 30g 또는 동급 이상\n\n오븐조리 160도 15분정도로 조리 시 촉촉하게 나옴\n-> 1930식 기준, 마르지 않게 주의", "notes": ""}, {"name": "허니버터가자미구이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n파슬리/말린것(건조) 0.06g\n가자미 60.54g\n물엿(황물엿) 4.13g\n설탕(황설탕) 1.93g\n튀김가루 8.26g\n콩기름(대두유) 0.83g\n버터 3.85g\n간장(양조간장) 0.28g\n소금(꽃소금) 0.11g\n후추 0.11g\n소주 0.99g\n꿀 2.2g", "method": "■ 전처리\n① 가자미살은 세척 후 밑간을 한다\n② 생강, 마늘, 청주를 사용하여 잡내를 제거한다\n\n■ 조리방법\n① 가자미살에 튀김가루를 골고루 묻히고 기름을 발라 코팅팬에 올린다\n② 오븐에서 건열 195℃로 20분간 애벌(1회차 굽기)로 구워낸다 (각 학교 오븐 상황에 따라 조절)\n③ 간장, 꿀, 설탕, 물엿, 소금, 후추, 버터(버터 양 조절)를 혼합하여 중탕하듯 은근한 불에서 녹여 크리미한 허니버터 양념을 만든다\n④ 애벌구운 가자미살에 허니버터 양념을 바른다\n⑤ 재벌(2회차 굽기)로 소스가 생선에 잘 스며들도록 구워낸다\n⑥ 파슬리는 완성 후 뿌려 색을 살린다", "notes": "* 간장은 색을내기 위함이니 소스의 최종 간은 소금으로 맞춰주세요.\n* 재벌로 오랜시간 구울 경우 너무 바삭해질 수 있으니 주의(관찰조리 필수)"}, {"name": "뿌링감자부각c", "ingredients": "부각(감자부각(반제품)) 20g\n분말(허니버터맛분말) 3g", "method": "한옥마을 감자부각(국내산) 또는 동급 이상\n\n① 재료를 미지근한 물에 20~30분간 충분히 불린다\n(찬물보다 불림 속도가 빠르며, 충분히 불려야 튀겼을 때 바삭해짐)\n\n② 불린 재료를 건져 구멍 뚫린 채반에서 20~30분간 물기를 충분히 제거한다\n(물기를 오래 제거할수록 튀김 상태가 좋아짐)\n\n③ 물기가 충분히 빠진 것을 확인한 후, 기름 온도 190℃에서 소량씩 나누어 튀긴다\n(처음부터 많이 넣으면 감자가 물을 머금고 있어서 기름 온도가 떨어질 수 있음)\n\n④ 튀긴 후 설탕 또는 뿌링클 가루를 골고루 뿌려 마무리한다", "notes": ""}, {"name": "갈릭오일파스타c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 5g\n페페론치노 0.1g\n돼지고기(삼겹살)/국산 40.18g\n물엿(황물엿) 4g\n파스타(스파게티면) 80g\n올리브유 9g\n간장(양조간장) 6g\n굴소스 6g\n후추 0g", "method": "■ 전처리\n\n① 파스타면은 삶기 전 충분히 풀어 준비한다\n\n② 끓는 물에 소금을 소량 넣고 면을 70~80% 정도로 덜 익혀 삶은 후 체에 받쳐 둔다\n→ 면수는 일부 남겨둔다\n→ 삶은 면은 올리브오일을 소량 버무려 서로 달라붙지 않게 한다\n\n③ 마늘은 다지거나 편으로 준비한다\n\n④ 페페론치노는 초등 기준으로 극소량 사용하거나 생략한다\n→ 넣을 경우 느끼함을 줄이고 풍미를 더해줌\n\n■ 조리방법\n\n① 대형 볶음솥에 올리브오일을 두르고 약불에서 마늘을 넣어 천천히 볶아 향을 낸다\n\n② 고기와 페페론치노를 넣고 중불에서 충분히 익힌다\n\n③ 고기가 약 80% 익으면 간장, 굴소스, 물엿을 넣고 볶아 밑간을 한다\n\n④ 배식 직전에 삶아둔 파스타면을 넣고 고기와 고루 섞으며 볶는다\n\n⑤ 면수를 소량씩 나누어 넣어가며 전체가 촉촉하게 어우러지도록 볶는다\n\n⑥ 후추를 소량 넣고 마지막에 올리브오일을 둘러 윤기 있게 마무리한다\n\n■ 조리 포인트\n면은 70~80% 덜 익히기 (가장 중요)\n삶은 후 오일 코팅 필수 (면 붙음 + 퍼짐 방지)\n면수는 과다 사용 금지 / 분할 투입\n가능하면 분할 조리 (배식 시간 맞춰 나눠 볶기)\n완성 후 오래 보온 금지 → 즉시 배식\n고기 기름을 고려하여 오일 과다 사용 주의\n마늘은 타지 않도록 약불 유지", "notes": ""}, {"name": "수박슬러쉬c", "ingredients": "주스(수박주스) 110g", "method": "델리쿡 정직한 진짜 수박주스 110ml, 드라이아이스 넣어서 2차 배송, 얼려서 올 것 또는 동급 이상", "notes": ""}, {"name": "ABC주스c", "ingredients": "주스(녹황색채소주스) 100g", "method": "", "notes": ""}, {"name": "골드키위주스c", "ingredients": "주스(골드키위주스) 100g", "method": "", "notes": ""}, {"name": "사과주스c", "ingredients": "주스(사과주스) 100.17g", "method": "", "notes": ""}, {"name": "키위사과주스c", "ingredients": "혼합주스(키위사과주스) 100g", "method": "", "notes": ""}, {"name": "오렌지망고주스c", "ingredients": "혼합주스(오렌지망고주스) 100g", "method": "", "notes": ""}, {"name": "라임주스c", "ingredients": "과채주스(라임천연과즙) 100g", "method": "", "notes": ""}, {"name": "바나나우유c", "ingredients": "우유(바나나우유) 140g", "method": "cj 뽀로로바나나우유 140ml 또는 동급 이상", "notes": ""}, {"name": "쌈피&채소c", "ingredients": "당근/껍질제거(깐것) 4.95g\n파프리카(노랑파프리카) 5g\n피망(청피망) 5g\n또띠아(통밀, 8인치) 15g", "method": "■ 식재료손질\n\n① 쌈피는 6장 단위로 포장되어 있다\n② 1세트를 개봉한 후, 6장을 겹친 상태에서 한 번에 4등분한다\n③ 1세트(6장) 기준 총 24조각이 나오며,\n→ 1인당 6조각씩 제공한다\n\n■ 채소 준비\n\n① 피망, 파프리카는 썰어 생으로 준비한다\n② 교직원 배식 시에는 채소를 넉넉히 제공한다(학생 자율배식)", "notes": ""}, {"name": "초코아이스크림(바)c", "ingredients": "아이스크림(초콜릿) 70.45g", "method": "src 벨지움 초코스틱/드라이아이스 필수/2차 배송 또는 동급 이상", "notes": ""}, {"name": "망고슬러쉬c", "ingredients": "주스(망고주스) 100g", "method": "", "notes": ""}, {"name": "라임레몬주스c", "ingredients": "혼합주스(라임레몬주스) 130g", "method": "", "notes": ""}, {"name": "애플망고주스c", "ingredients": "주스(애플망고주스) 100g", "method": "", "notes": ""}, {"name": "초코우유c", "ingredients": "우유(강화우유) 140g", "method": "", "notes": ""}, {"name": "뿌링대파치킨구이c", "ingredients": "바비큐치킨/친환경 79.8g", "method": "해피트레이 뿌리잉대파크림치즈치킨세트 오븐전용 닭고기(국내산) 정육+가슴살 또는 동급 이상 또는 동급 이상\n\n■ 조리방법\n① 닭고기에 오븐베이크파우더를 고루 묻힌다.\n\n② 오븐팬에 타공 유산지를 깔고 닭고기를 겹치지 않게 배열한다.\n\n③ 분무기로 닭고기 표면에 물을 충분히 분사한다.\n\n④ 컨벡션 오븐 190℃로 예열 후 14~17분간 관찰 조리한다.\n→ 중간에 뒤집어 반대면에도 물을 분사하여 수분을 유지하며 굽는다.\n\n⑤ 구워낸 닭고기에 뿌링시즈닝의 1/2을 먼저 고루 뿌린다.\n\n⑥ 배식 직전에 남은 시즈닝을 추가로 뿌려 풍미를 살린다.\n\n⑦ 대파크림치즈소스는 배식 시 따로 제공하여 찍어 먹도록 한다.", "notes": ""}, {"name": "마크니커리(인도카레)c", "ingredients": "멥쌀(백미)/친환경 44.03g\n멥쌀(현미) 3.3g\n당근/껍질제거(깐것) 11.01g\n양파/껍질제거(깐것) 13.21g\n브로콜리 5.5g\n닭고기(넓적다리) 20g\n영양강화제(채소칼슘) 7.71g\n분말(카레분말)/친환경 16.51g\n해바라기유 0.11g\n버터 3.3g\n우유 3.85g\n크림(생크림) 9.91g", "method": "■ 전처리\n① 양파, 감자는 세척 후 최대한 작은 크기로 절단한다.\n② 브로콜리는 세척 후 잘게 다진다.\n\n■ 조리방법\n① 솥에 식용유를 두르고 닭고기, 양파, 감자, 브로콜리를 넣어 볶는다.\n(고기 약 90% 익을 때까지)\n② 카레분말은 별도로 물에 풀어 덩어리 없이 준비한다.\n③ ①에 카레 푼 물을 넣고 중불에서 저어가며 충분히 끓인다.\n④ 버터를 넣어 풍미를 더하고 전체적으로 농도가 나도록 끓인다.\n⑤ 불을 약하게 줄인 후 생크림을 넣고 섞는다. (끓인 후 넣기)\n⑥ 마지막에 간을 확인하여 맞춘다.\n\n■ 주의사항\n바닥에 눌어붙지 않도록 배식 전까지 간헐적으로 저어준다.", "notes": ""}, {"name": "옥수수스프c", "ingredients": "양파/껍질제거(깐것) 3.85g\n감자/껍질제거(깐것) 9.36g\n분말(옥수수수프분말) 17.06g\n우유 7.15g\n크림(45% 유지방) 3.85g\n홀커넬스타일옥수수통조림 12.66g", "method": "■ 전처리\n\n① 검수 시 유통기한 및 포장상태 확인 후 입고, 채소는 신선도 확인 후 입고한다.\n\n② 양파는 쵸핑한다.\n\n③ 옥수수는 전체량의 2/3는 믹서로 곱게 갈고, 1/3은 알갱이 상태로 준비한다.\n\n■ 조리방법\n\n① 옥수수크림스프가루는 찬물에 충분히 풀어 덩어리지지 않도록 준비한다.\n\n② 솥에 스프 베이스를 넣고 약불에서 눌지 않도록 계속 저어가며 은근히 끓인다.\n\n③ 끓기 시작하면 양파와 갈아놓은 옥수수를 먼저 넣고 충분히 끓인다.\n\n④ 우유와 옥수수 알갱이를 넣어 농도를 맞추며 끓인다.\n\n⑤ 마지막에 생크림과 파슬리를 넣고 한소끔 더 끓인 후, 기본 간을 하고 필요 시 추가 간을 조절한다.", "notes": ""}, {"name": "비빔밥c", "ingredients": "멥쌀(백미)/친환경 44.03g\n보리(쌀보리)/친환경 3.3g\n찹쌀(현미)/친환경 3.3g\n당근/껍질제거(깐것) 9.36g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 9.36g\n콩나물/친환경 18.71g\n표고버섯/친환경 9.36g\n시금치/친환경 0g\n파(대파)/껍질제거(깐것) 3.3g\n호박(서양호박) 18.71g\n호박(애호박) 0g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n한우(우둔)/가는채 16.51g\n영양강화제(채소칼슘) 7.15g\n설탕(황설탕)/친환경 1.1g\n참기름 0.55g\n콩기름(대두유) 0g\n고추장(영양강화(칼슘)) 3.85g\n맛술 1.98g\n소금(꽃소금) 0.28g", "method": "■ 전처리\n① 콩나물, 시금치는 깨끗이 세척 후 먹기 좋은 길이로 절단한다.\n② 마늘, 대파는 다진다.\n③ 당근, 표고버섯, 서양호박, 양파는 채 썬다.\n④ 고기는 해동 후 핏물을 제거한다.\n*채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n■ 조리방법\n① 솥에 물을 끓여 콩나물을 삶은 후 물기를 충분히 제거한다.\n\n② 시금치는 데친 후 냉수에 헹궈 물기를 제거한다.\n\n③ 팬 또는 솥에 식용유를 두르고 한우 우둔을 넣어 강불에서 볶는다.\n\n④ 고기가 80% 이상 익으면 간장, 설탕, 다진마늘을 넣고 볶아 완전히 익힌 후 수분을 날린다.\n마지막에 참기름, 후추를 넣고 마무리한 뒤 식혀둔다.\n\n⑤ 팬에 식용유를 두르고 당근, 표고버섯, 서양호박, 양파를 각각 나누어 볶아 소금으로 기본 간한다.\n(강불에서 빠르게 조리하여 수분 최소화)\n\n④ 콩나물, 시금치, 볶은 채소, 볶은 고기를 솥 또는 대형 볼에 넣고 소금, 참기름, 다진마늘, 깨소금을 넣어 혼합한다.\n(기본 간 후 필요 시 간 조절)\n\n⑤ 비빔장은 고추장, 물엿, 설탕, 다진마늘, 다진대파, 참기름, 물을 혼합하여 약불에서 살짝 끓인 후 식힌다.\n\n⑥ 배식 직전에 밥 위에 혼합 나물을 올려 제공한다.\n\n⑦ 비빔장은 따로 배식한다.\n\n■ 배식 및 중요사항\n\n* 고기 및 채소 수분을 충분히 날려 사용한다.\n* 나물은 배식 직전에 혼합\n* 비빔장은 개별 제공하여 기호 및 염도를 조절한다.", "notes": ""}, {"name": "지코불라볶음면c", "ingredients": "당근/껍질제거(깐것) 4.4g\n양파 5.5g\n깨(참깨)/볶은것, 껍질제거(깐것) 1.1g\n김가루 4.4g\n메추리알/껍질제거(깐것) 11.01g\n닭고기(넓적다리살)/친환경 60.54g\n떡볶이떡 5.5g\n당면(칼슘당면) 11.01g\n라면(라면사리) 74.3g", "method": "윤이랑 지코불라볶음면세트 오븐용 (초등 불닭소스+지코바숯불소스) 또는 동급이상\n고기 양 주문 시 세트 구성품 포함\n\n■ 전처리\n\n① 당근, 양파는 세척 후 먹기 좋은 크기로 절단한다.\n② 닭은 염지닭, 세척 후 밑간한다.\n③ 분모자는 물에 충분히 불린 후 1-2cm 길이로 절단하고 체에 밭쳐 물기를 제거한다.\n\n■ 조리방법\n\n① 닭을 밑간 후 콤비오븐 190℃에서 12~15분 구워준다.\n\n② 구운 닭을 솥에 옮겨 지코바숯불소스, 불닭볶음소스를 넣고 떡, 분모자, 메추리알, 당근, 양파, 참깨를 함께 넣어 양념이 충분히 배이도록 조린다.\n\n③ 라면은 끓는 물에 넣고 삶는다. (끓으면 바로 건진다.)\n\n⑤ 면 위에 지코바 치킨과 김가루를 함께 배식한다.", "notes": ""}, {"name": "자두슬러쉬c", "ingredients": "혼합음료(자두매실음료) 100g", "method": "", "notes": ""}, {"name": "김쏙현미c", "ingredients": "김(구운돌김)/친환경 4.95g", "method": "", "notes": ""}, {"name": "그린샐러드c", "ingredients": "토마토(대추방울토마토)/친환경 7.71g\n당근/껍질제거(깐것) 1.65g\n다채(그린비타민)/친환경 1.1g\n양상추 10.46g\n근대(적근대)/친환경 2.2g\n상추(청상추)/친환경 2.2g", "method": "■ 전처리\n\n① 양상추, 청상추, 적근대, 다채, 토마토는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n② 양상추와 청상추는 먹기 좋은 크기로 뜯는다.\n\n③ 적근대와 다채는 길이가 길 경우 먹기 좋게 절단한다.\n\n④ 토마토는 먹기 좋은 크기로 절단한다.\n\n⑤ 당근은 채 썬다.\n\n⑥ 세척한 채소는 물기를 제거하고 냉장 보관한다.\n\n■ 조리방법\n\n① 양상추, 청상추, 적근대, 다채, 당근을 골고루 혼합한다.\n\n② 토마토는 으깨지지 않도록 마지막에 넣어 가볍게 섞는다.\n\n③ 드레싱은 별도 제공하거나 배식 직전에 버무린다.\n\n④ 채소 숨이 죽지 않도록 차게 유지하여 배식한다.", "notes": ""}, {"name": "지코바치밥c", "ingredients": "양파/껍질제거(깐것) 8.26g\n깻잎 2.75g\n깨(참깨)/볶은것, 껍질제거(깐것) 0.55g\n김가루 4.4g\n달걀(전란) 27.52g\n닭고기(넓적다리)/냉장 66.04g\n떡볶이떡 5.5g\n당면(칼슘당면) 11.01g\n소금(꽃소금) 0.55g", "method": "윤이랑 지코바치밥세트 오븐용 정육(다리살/껍질유) 또는 동급 이상\n\n■ 전처리\n① 염지닭은 세척 후 소금으로 밑간한다.\n② 깻잎은 채 썬다.\n③ 분모자는 미지근한 물에 20~30분 불린 후 1~2cm 길이로 절단한다.\n→ 채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n■ 조리방법\n① 닭, 떡, 불린 분모자를 함께 솥 또는 오븐에 넣어 190℃에서 12~15분간 조리한다.\n(완전히 익을 때까지 관찰조리)\n\n② 솥에 구운 닭과 지코바소스를 넣고 중불에서 조리하여 양념이 충분히 배도록 한다.\n\n③ 계란은 소금을 소량 넣어 밑간 후 솥 또는 팬에서 스크램블하여 잘게 부숴 계란크럼블을 만든다.\n\n④ 밥에 계란크럼블, 김가루, 깻잎채, 참깨를 넣고 골고루 섞는다.\n\n⑤ 섞은 밥 위에 지코바 치킨을 올려 배식한다.", "notes": ""}, {"name": "참치마요c", "ingredients": "당근/껍질제거(깐것) 2.75g\n호박(쥬키니(서양호박)) 4.4g\n깨(참깨) 0.55g\n김가루 3.3g\n참기름 0.55g\n마요네즈 9.91g\n황다랑어통조림 22.01g", "method": "", "notes": ""}, {"name": "참치마요주먹밥c", "ingredients": "멥쌀(백미)/친환경 33.51g\n당근/껍질제거(깐것) 2.58g\n호박(애호박) 2.58g\n깨(참깨) 1.03g\n김가루 4.12g\n참기름 1.03g\n마요네즈 8.25g\n황다랑어통조림 15.41g", "method": "", "notes": ""}, {"name": "떡갈비(반죽유-식수적을 때)c", "ingredients": "당근/껍질제거(깐것) 3.3g\n마늘/껍질제거(깐것) 5g\n마늘/껍질제거(깐것), 꼭지제거 1g\n양파/껍질제거(깐것) 6.6g\n연근 0g\n파(대파)/껍질제거(깐것) 1.1g\n물엿(황물엿) 1g\n설탕(황설탕) 1g\n떡볶이떡(구슬떡볶이떡) 11.01g\n빵가루(건식빵가루) 5.3g\n전분(감자전분(칼슘강화)) 2g\n참기름 1g\n해바라기유 0g\n매실농축액/국산 0g\n간장(양조간장) 1g\n후추 1g\n스테이크/양파떡갈비맛 55.04g", "method": "편마늘/슬라이스/상품이상,썩거나 싹난 부분 없고 변색되지 않으며 쉰내가 나지 않는 것\n\n■ 전처리\n① 양파, 당근은 세척 후 다지기 상태로 준비한다.\n② 구슬떡볶이떡은 냉동 상태로 절단기에 내려 다진다.\n③ 마늘(다짐용)은 세척 후 다진다.\n④ 편마늘은 세척 후 물기를 제거한다.\n⑤ 반죽육은 사용 직전까지 냉장 보관한다.\n■ 조리방법\n① 반죽육에 양파, 당근, 다진 구슬떡, 다진 마늘, 빵가루를 넣는다.\n② 간장, 설탕, 물엿, 매실농축액, 참기름을 넣고 골고루 혼합한다.\n③ 일정량씩 둥글게 성형 후 납작하게 눌러 모양을 잡는다.\n④ 전판에 식용유를 두르고 중불에서 떡갈비를 올린다.\n⑤ 가운데에 편마늘을 올리고 앞뒤로 뒤집어가며 속까지 충분히 익힌다.\n⑥ 겉면이 노릇하게 구워지면 마지막에 후추를 뿌리고 기본 간 후 필요 시 추가 간을 조절한다.\n\n■ 배식 유의사항\n스테이크소스는 가열 후 별도로 배식한다.\n전판에서 바로 배식하거나 보온 시 마르지 않도록 덮개 사용한다.\n중심온도까지 충분히 가열하여 안전하게 배식한다.", "notes": ""}, {"name": "한돈짜조c", "ingredients": "춘권(고구마춘권) 53.94g", "method": "cj 튼튼스쿨 한돈 듬뿍 고기짜조 50g 돼지고기 국내산 31.32% 또는 동급 이상\n\n조리 후 온장고 보관 약간 촉촉해지면 맛있음", "notes": ""}, {"name": "지중해식샐러드(포케)c", "ingredients": "블루베리/냉동 8g\n토마토(방울토마토(체리토마토))/샐러드용 8g\n파인애플(골드파인애플)/껍질제거(깐것), 조각낸것 4g\n로메인 8g\n시럽(아가베시럽) 1.1g\n버터 3g\n드레싱(발사믹드레싱) 7.71g\n스테이크(찹스테이크) 52g", "method": "참조은 오리지널큐브스테이크 16g (돼지고기 국내산 또는 동급 이상)\n큐브스테이크 인당 평균 3개 제공\n\n■ 전처리\n① 로메인, 방울토마토 등\n“채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.”\n② 파인애플은 먹기 좋은 크기로 절단한다.\n③ 냉동 블루베리는 배식 시 너무 차갑지 않도록 미리 해동해둔다.\n\n■ 조리방법\n① 버터를 녹여 큐브스테이크와 버무린다.\n(큐브스테이크가 너무 크면 구운 후 절단 가능)\n\n② 큐브스테이크를 코팅팬에 겹치지 않게 펼쳐 굽는다.\n→ 겉면이 노릇하게 익고 중심까지 충분히 가열된 상태 확인\n→ 솥 사용 시 장시간 가열로 질겨질 수 있으므로 오븐 사용\n\n③ 구운 고기는 한김 식혀 육즙이 안정되도록 둔다.\n\n④ 준비된 채소, 과일, 스테이크는 배식 시간에 맞춰 최대한 늦게 혼합한다.\n\n⑤ 사워크림과 물엿을 혼합하여 소스를 만든다.\n→ 소스는 배식 시 상단에 뿌리거나 따로 제공한다.\n또는\n발사믹소스와 아가베시럽을 혼합하여 소스를 만든다.\n→ 소스는 배식 시 상단에 뿌리거나 따로 제공한다.", "notes": ""}, {"name": "연어가스덮밥(살몬동)c", "ingredients": "멥쌀(백미)/친환경 44.03g\n멥쌀(현미)/친환경 3.3g\n양파/껍질제거(깐것) 8g\n양배추(적채, 붉은양배추) 5g\n어린잎채소(베이비잎) 10g\n깐달걀 5g\n영양강화제(채소칼슘) 7.71g\n해바라기유 0.66g\n탄산음료(탄산수) 1g\n피클(오이피클) 5g\n마요네즈(유정란) 8g\n생선가스(연어가스) 63g", "method": "참조은 수랏간통살연어까스 60g+할라페뇨타르타르소스 또는 동급 이상\n\n■ 재료 : 연어까스, 어린잎채소10g, 양파5g\n■ 적채타르타르소스: 할라피뇨타르타르소스12g, 자색양배추5g, 양파3g, 삶은계란5g, 피클5g, 탄산수(농도조절용), 마요네즈 8g\n\n■ 조리방법\n① 연어까스를 바삭하게 유탕조리 후 기름을 빼고 한 입 크기로 슬라이스해서 바트에 담는다.\n(오븐조리: 연어까스에 기름코팅 → 건열 190℃ / 20~25분 조리)\n\n② 어린잎채소는 소독 세척하여 물기를 제거하여 준비한다.\n\n③ 양파는 토핑용으로 채썰어 소독세척 후 찬물에 담가 매운맛을 제거하고 물기를 제거하여 준비한다.\n\n< 소스 만들기 >\n④ 달걀은 다져서 준비한다.\n\n⑤ 자색양배추는 잘게 다져서 준비한다.\n\n⑥ 양파, 피클도 잘게 다져서 준비한다.\n\n⑦ 소스 재료 전체를 혼합하고 탄산수로 농도를 조절한다.\n(마요네즈를 첨가하여 부족한 간을 맞춘다)\n\n⑧ 어린잎채소와 양파채를 혼합하여 배식 바트에 담는다.\n\n⑨ 밥 → 어린잎채소·양파믹스 → 연어까스 → 적채타르타르소스 순으로 배식한다.", "notes": ""}, {"name": "전복버터비빔밥c", "ingredients": "기능성찹쌀(칼슘강화) 7.71g\n멥쌀(백미)/친환경 44.03g\n멥쌀(현미) 3.3g\n마늘/껍질제거(깐것), 꼭지제거 0.55g\n표고버섯 3.3g\n부추 2.75g\n전복 8.26g\n전복/냉동 16.51g\n다시마/말린것(건조) 1.1g\n설탕(황설탕) 0.55g\n참기름 2.48g\n버터 3.85g\n간장(양조간장) 3.3g\n고춧가루 0.28g\n맛술 0.99g\n소금(꽃소금) 0.22g\n식초(사과식초) 0.55g", "method": "src 자숙전복슬라이스(국내산)+전복내장(국내산) 비빔양념간장 세트 또는 동급 이상\n슬라이스 전복 냉장 국내산 / 위생 가공 슬라이스 / 이취 변색 없는 것\n\n<전복버터비빔밥>\n\n① 전복은 해동 후 상태를 확인한다.\n\n② 전복내장은 해동 후 상태를 확인하고 믹서에 곱게 갈아 맛술을 넣어 준비한다.\n\n③ 냉장 전복슬라이스는 이물 및 상태를 확인한다.\n\n④ ②와 불린 쌀, 표고버섯, 다시물을 함께 섞어 밥물을 맞춘다.\n\n⑤ 솥에 넣고 불 조절하여 밥을 짓는다.\n\n⑥ 전복슬라이스는 버터 1/4, 소금, 참기름을 넣고 팬에서 중불로 볶아 고명을 만든다.\n\n⑦ 완성된 밥에 남은 버터 3/4과 ⑥의 고명을 넣어 고루 섞은 후 배식한다.\n\n⑧ 전복버터비빔밥과 부추양념장을 함께 배식한다.\n\n<부추양념장>\n재료: 부추, 간장, 고춧가루, 다진 마늘, 참기름, 설탕, 식초, 소금\n\n■ 전처리\n① 부추는 이물 제거 후 0.5cm 길이로 잘게 절단한다.\n② 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n■ 조리방법\n① 양념 재료를 먼저 혼합하여 양념장을 만든다.\n② 부추를 넣고 가볍게 버무린다.", "notes": ""}, {"name": "석관동물쫄면c", "ingredients": "콩나물 5.5g\n양배추/껍질제거(깐것) 4.4g\n오이 4.4g\n깨(참깨)/볶은것, 껍질제거(깐것) 1.1g\n김가루 4.4g\n깐달걀 25g\n쫄면(당근쫄면) 101.82g", "method": "석관동 물쫄면 B세트 쫄면+황금비율쫄면소스+쫄면육수(육수는 얼려서 전날 선입) 또는 동급 이상\n\n■ 전처리\n① 양배추, 오이, 콩나물은\n“채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.”\n② 양배추, 오이는 채 썬다.\n③ 콩나물은 이물 제거, 먹기좋은 크기로 자른 후 준비한다.\n④ 쫄면은 충분히 해동 후 가닥가닥 풀어 준비한다.\n\n■ 조리방법\n① 솥에 물을 끓인 후 소금을 소량 넣고 콩나물을 2~3분 데친다 → 건져 찬물에 헹궈 아삭함 유지 후 물기 제거\n② 같은 솥에 쫄면을 넣고 4분 삶는다 → 삶은 후 찬물에 충분히 헹궈 전분 제거 후 물기 완전히 제거\n③ 냉면 육수는 해동 후 물쫄면 육수 2kg당 물 3L 비율로 희석하여 살얼음 상태로 준비\n④ 깐 달걀을 반 자른다.\n⑤ 면을 먼저 담고 양념장을 올린 뒤, 육수를 부어준다.\n⑥ 양배추·콩나물·오이·깐달걀·김가루·빻은 참깨를 고명으로 올린다.\n(또는 면, 양념장, 야채를 비벼서 배식하고 김가루, 계란, 육수는 따로 배식한다.)", "notes": ""}, {"name": "감자양파국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 13.76g\n감자/껍질제거(깐것) 19.26g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n다시마/말린것(건조) 1.1g\n간장(재래간장) 1.65g", "method": "■ 전처리\n① 감자와 양파는 이물 및 상태를 확인한다.\n② 감자와 양파는 깨끗이 세척 후 먹기 좋은 크기로 썬다.\n③ 대파는 세척 후 어슷 썬다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 감자를 먼저 넣어 끓여 감자의 전분과 단맛이 국물에 어우러지도록 한다.\n③ 감자가 어느 정도 익으면 양파를 넣어 함께 끓인다.\n④ 간장을 넣어 기본 간을 한다.\n⑤ 마지막에 대파를 넣고 한 번 더 끓인 후 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 감자가 부서지지 않도록 과도한 저어줌을 피한다.\n② 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "알리오올리오파스타c", "ingredients": "토마토(노란대추방울토마토) 30g\n마늘/껍질제거(깐것), 꼭지제거 10g\n브로콜리 10g\n새우 20g\n파스타(스파게티면) 100g\n올리브유 5.5g\n스파게티소스(알리오올리오) 30g", "method": "풀무원 알리오올리오스파게티소스 또는 동급 이상\n\n■ 전처리\n\n① 브로콜리는 세척 후 한입 크기로 절단한다.\n② 새우는 해동 후 물기를 제거한다.\n③ 방울토마토는 세척 후 반으로 절단한다.\n④ 마늘은 세척 후 다져 준비한다.\n\n■ 조리방법\n① 냉동스파게티면은 배식시간을 고려하여 가능한 늦게 삶는다.\n→ 소스와 함께 볶는 과정을 고려하여 약간 덜 익힌 상태로 삶는다.\n\n② 삶은 스파게티면은 찬물에 헹군 후 물기를 제거하고 올리브오일을 버무려 면이 달라붙지 않도록 준비한다.\n\n③ 브로콜리는 끓는 물에 살짝 데친 후 물기를 제거한다.\n\n④ 팬 또는 볶음솥에 다진마늘을 넣어 향이 나도록 볶는다.\n\n⑤ 새우를 넣고 익을 때까지 볶는다.\n\n⑥ 브로콜리를 넣고 함께 볶는다.\n\n⑦ 알리오올리오 스파게티소스와 방울토마토를 넣고 함께 볶아 소스를 완성한다.\n\n⑧ 완성된 소스 일부를 배식용으로 덜어 보관한다.\n\n⑨ 준비된 스파게티면을 넣고 나머지 소스와 함께 볶아 면에 소스가 고루 배도록 한다.\n\n⑩ 배식 시 스파게티 위에 덜어두었던 소스를 올려 제공한다.\n\n■ 유의사항\n* 냉동스파게티면은 소스와 함께 볶는 과정을 고려하여 약간 덜 익힌 상태로 삶는다.\n* 배식이 끝날 때까지 면이 불지 않도록 수시로 상태를 확인하며 관리한다.", "notes": ""}, {"name": "홍시앤치즈c", "ingredients": "아이스홍시 40g", "method": "바르미 아이스홍시앤치즈큐브, 벌크,  홍시 60%, 치즈케익(필라델피아카페큐브)40% 또는 동급 이상\n홍시 1개, 치즈 3개", "notes": ""}, {"name": "장어튀김c", "ingredients": "타르타르소스 9.91g\n생선튀김(붕장어튀김) 60g", "method": "바르미 명가 장어튀김 오븐용 붕장어(페루산 48%) 또는 동급 이상", "notes": ""}, {"name": "투움바떡볶이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 8.26g\n양송이버섯 3.85g\n새우살(칵테일새우)/냉동 5.5g\n메추리알/껍질제거(깐것) 5.5g\n떡볶이떡 35.77g\n당면(칼슘당면) 16.51g\n분말(마늘분말) 2.75g\n분말(크림스파게티소스분말) 11.01g\n분말(크림수프분말) 8.26g\n분말(파슬리분말) 0.08g\n버터 0.99g\n우유 33.02g\n치즈(체다치즈) 5.5g\n치즈(파마산치즈) 2.2g\n크림(38% 유지방) 1.49g\n고춧가루 0.99g\n소금(꽃소금) 0g\n후추 0g\n베이컨 4.95g", "method": "부드럽고 진한 크림분말 쉐프원 또는 동급이상\n\n■ 조리방법\n① 새우는 흐르는 찬물에서 유수해동 후, 물기를 충분히 제거한다.\n(해동 후 채반으로 수분 제거 → 기름 튐 방지)\n② 베이컨은 먹기 좋은 크기로 절단한다.\n③ 양파, 양송이버섯은 세척 후 슬라이스하고 마늘은 다져서 준비한다.\n④ 솥에 물을 끓여 당면을 삶아 물기를 제거한다.\n⑤ 대형 솥에 버터를 넣고 중불에서 녹인 후 마늘, 베이컨을 먼저 볶는다.\n⑥ 양파, 양송이버섯을 넣고 수분이 날아갈 때까지 충분히 볶는다.\n⑦ 새우를 넣고 강불에서 빠르게 볶아 표면만 익힌다. (과조리 금지)\n⑧ 우유, 생크림을 넣고 끓이며 분말소스를 넣어 크림소스를 만든다.\n⑨ 삶은 떡, 당면, 메추리알을 넣고 중불에서 섞는다.\n⑩ 치즈를 넣어 녹이고 고춧가루로 색과 맛을 조절한다.\n⑪ 기본 간 후 필요 시 소금, 후추로 간을 맞춘다.\n⑫ 배식 직전에 파슬리분말을 넣고 마지막에 버무린다.\n\n■ 추가 실무 팁\n\n새우는 완전 해동보다 80~90% 해동 상태에서 사용 → 식감 유지\n물기 제거 안 하면 → 기름 튐 + 소스 묽어짐\n새우 넣고 오래 끓이면 질겨짐 → 반드시 볶고 바로 소스 단계", "notes": ""}, {"name": "미나리김치전&참나물전c", "ingredients": "전(부추전) 30g\n전(파전) 30g", "method": "사옹원 미나리 김치전 30g, 김치 47.41%, 미나리 9.48% 또는 동급 이상\n사옹원 쫀득참나물전 30g 참나물(국산) 6.13% 또는 동급 이상\n\n오븐 160℃에서 약 15분간 조리하면 촉촉하게 완성됨 (1930식 기준)\n수분이 날아가지 않도록 마르지 않게 주의", "notes": ""}, {"name": "복주머니딤섬c", "ingredients": "딤섬 60g", "method": "cj 크레잇 꽉찬 복주머니 딤섬 20g 또는 동급 이상\n\n■ 조리방법\n① 오븐은 190도로 충분히 예열한다.\n② 딤섬은 표면이 마르지 않도록 오일을 얇게 발라 준비한다.\n③ 콤비모드(스팀 50%)에서 190도, 약 15분간 관찰 조리한다.\n④ 중심까지 충분히 가열되도록 상태를 확인하며 필요 시 시간 조절한다.\n\n※ 배식 직전까지 보온하여 건조되지 않도록 관리한다.", "notes": ""}, {"name": "딸기요거트바c", "ingredients": "아이스크림(소프트아이스크림) 70g", "method": "라라스윗 저당 딸기 생요거트바 70g 또는 동급 이상", "notes": ""}, {"name": "딸기아이스바c", "ingredients": "아이스크림(소프트아이스크림) 70.45g", "method": "아이푸드스쿨 라라스윗 저당 딸기 생요거트바 70g, 100일 기념 스티커 부착 또는 동급 이상", "notes": ""}, {"name": "한우소갈비탕c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.56g\n무(조선무)/세척한것 21.79g\n양파/껍질제거(깐것) 6.23g\n대추/말린것(건조), 슬라이스 0.57g\n인삼 1.56g\n파(대파)/껍질제거(깐것) 2.18g\n다시마(뿌리다시마)/말린것(건조) 1.56g\n한우(갈비)/탕용 2.83g\n한우(앞다리, 전지)/조림용 28.02g\n한우(양지) 6.23g\n당면(칼슘당면) 9.96g\n간장(재래간장) 0.81g\n맛술 1.56g\n소금(천일염) 0.31g", "method": "1. 갈비의 핏물을 빼고 끓는물에 데친 후 흐르는물에 깨끗하게 헹궈 준비한다.\n2. 달걀은 지단으로부쳐 얇게 채썬다.\n3. 다시마. 무, 대파 절반과, 양파를 넣고 끓여 육수를 낸다.\n4. 육수에 데친 소고기와 맛술을 넣고 푹 끓인다.\n5. 소고기와 무는 건져 따로 빼두고, 육수 재료는 걸러낸다.\n6. 육수에 4에서 건져낸 무를 먹기좋은 크기로 썰어 넣고,\n   국간장, 다진마늘, 후추, 대추, 인삼을 넣고 끓이다가 소금으로 간을 맞춘 뒤, \n   마지막에 계란지단과 쫑쫑 썬 대파를 넣어 완성한다.\n6. 당면은 따로 삶아 준비한다.\n\n**배식**\n1. 국 자리에 소고기와 당면을 담고 국물을 부어 배식\n7. 소고기와 당면에 국을 부어 배식한다.", "notes": "*소고기, 달걀 - 교차오염 주의\n*달걀알레르기 : 달걀을 넣기 전 미리 국물을 덜어 제거식 준비"}, {"name": "망고앤치즈c", "ingredients": "망고/껍질제거(깐것), 조각낸것 36.87g\n애플민트 0g\n떡(인절미) 10.46g\n케이크(크림치즈케이크) 15.41g\n연유 3.85g", "method": "① 망고는 배식 시간에 맞추어 적당히 해동한다.\n\n② 망고에 꿀을 넣고 고루 섞는다.\n\n③ 망고 위에 치즈를 올린다.\n\n④ 연유를 뿌리고 배식 직전에 버무려서 배식한다. (치즈 인당 3개 정도)\n\n※ 미리 버무릴 경우 녹아 떡져서 모양이 흐트러지므로 반드시 배식 직전에 혼합한다.\n\n■ 알레르기 유발 식품\n난류\n우유\n\n델리큐브치즈케이크판, 안심찬 동급 1.22kg(3.76g*324개)\n아워밀한입쏙인절미 또는 동급 이상", "notes": ""}, {"name": "감바스파스타/바게트c", "ingredients": "토마토(노란대추방울토마토) 11.01g\n마늘/껍질제거(깐것), 꼭지제거 5.5g\n브로콜리 11.01g\n파슬리/말린것(건조) 0.05g\n새우 9.91g\n파스타(스파게티면) 104.57g\n바게트 8.26g\n올리브유 7.71g\n해바라기유 0.77g\n버터 5.5g\n칠리페퍼 0.01g\n굴소스 2.2g\n맛술 1.98g\n소금(꽃소금) 0.55g\n후추 0.08g\n새우볼 46.78g", "method": "씨엔아이 감바스 알아히요 세트(칵테일새우, 감바스소스) 또는 동급 이상\n\n■ 전처리\n① 새우는 흐르는 찬물에 해동한 후 물기를 충분히 제거한다.\n② 브로콜리, 토마토 등 채소는 흐르는 물에 깨끗이 세척 후 먹기 좋은 크기로 손질한다.\n③ 마늘은 편썰기 또는 다져 준비한다.\n\n■ 조리방법\n\n① 면 삶기 (솥)\n솥에 물을 충분히 넣고 강불에서 끓인 후 소금을 소량 넣는다.\n물이 끓으면 파스타면을 넣어 8~9분 삶은 후 건져 물기를 제거한다.\n(※ 면수는 일부 남겨 농도 조절용으로 보관)\n\n② 브라운버터 소스 제조 (볶음솥)\n팬 또는 볶음솥에 버터를 넣고 중불에서 가열하여 갈색으로 변하며 고소한 향이 올라올 때까지 가열한다.\n버터 색이 변하면 즉시 올리브유를 넣어 온도를 낮춰 버터가 타는 것을 방지한 후, 마늘과 (필요 시 페퍼론치노 아주 살짝)를 넣어 마늘 향을 충분히 낸다.\n\n③ 새우 조리 및 1차 익힘\n굴소스를 넣고 새우를 투입한 후 약불로 줄인다.\n뚜껑을 덮고 약 2~3분간 익혀 새우가 속까지 익도록 한다.\n\n④ 면 혼합 및 마무리 조리\n삶은 파스타면을 넣고 강불에서 빠르게 볶아 소스를 골고루 입힌다.\n필요 시 면수를 소량 추가하여 농도를 조절한다.\n\n⑤ 배식 전 마무리\n파슬리가루를 넣어 마무리한다.\n배식 시간을 고려하여 마지막에 버무리고,\n면이 불지 않도록 소스를 여분으로 준비하여 배식 중 수시로 보충한다.\n\n■ 작업 유의사항\n\n버터는 색 변화 확인 후 즉시 다음 공정 진행 (탄내 발생 주의)\n대량조리 시 2회 이상 나누어 볶아 면 퍼짐 방지\n기본 간 후 필요 시 추가 간 조절", "notes": ""}, {"name": "우유크림팝콘c", "ingredients": "팝콘 20g", "method": "크로바 연세우유크림팝콘 20g 또는 동급 이상", "notes": ""}, {"name": "청포도앤치즈c", "ingredients": "포도(청포도(시들러스)) 67.23g\n애플민트 0g\n떡(인절미) 19g\n케이크(크림치즈케이크) 28g\n연유 7g", "method": "■ 전처리\n\n① 청포도는 상태를 확인하여 세척 후 물기를 충분히 제거한다.\n\n② 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n③ 치즈케이크 큐브는 냉장 해동하여 준비한다.\n\n■ 조리방법\n\n① 청포도에 꿀을 넣고 고루 버무린다.\n\n② 치즈케이크 큐브를 넣는다.\n\n③ 연유를 뿌린 후 배식 직전에 가볍게 혼합하여 배식한다.\n(치즈케이크 약 인당 3개 제공)\n\n④ 배식 시간까지 냉장 보관 후 차갑게 제공한다.\n\n■ 조리 시 유의사항\n\n치즈케이크는 오래 혼합하면 부서질 수 있으므로 가볍게 버무린다.\n청포도 수분이 많을 경우 물기를 충분히 제거하여 사용한다.\n미리 버무릴 경우 치즈케이크가 녹거나 떡져 모양이 흐트러질 수 있으므로 반드시 배식 직전에 혼합한다.", "notes": ""}, {"name": "한우카레라이스c", "ingredients": "멥쌀(백미)/친환경 44.03g\n멥쌀(현미) 3.85g\n당근/껍질제거(깐것) 13.76g\n마늘/껍질제거(깐것), 꼭지제거 1.1g\n양파/껍질제거(깐것) 13.76g\n감자/껍질제거(깐것) 13.76g\n호박(애호박) 0g\n호박(쥬키니(서양호박)) 9.91g\n육우(설도) 0g\n육우(우둔) 19.81g\n영양강화제(채소칼슘) 7.71g\n분말(카레분말) 14.86g\n버터 1.1g\n크림(생크림) 7.71g\n맛술 0g\n후추 0.55g", "method": "■ 전처리\n\n① 당근, 양파, 감자는 깍둑썰기한다.\n\n② 쥬키니호박은 반달 또는 깍둑썰기한다.\n\n③ 마늘은 다진다.\n\n④ 육우 우둔은 한입 크기로 절단 후 후추를 뿌려 준비한다.\n\n⑤ 쌀과 현미는 세척 후 충분히 불려 밥을 짓는다.\n\n■ 조리방법\n\n① 볶음솥에 버터를 넣어 녹인 후 마늘과 양파를 넣고 중불에서 충분히 볶아 단맛을 낸다.\n\n② 육우를 넣어 볶으며 고기의 붉은색이 없어질 때까지 익힌다.\n\n③ 당근, 감자, 쥬키니호박을 넣고 함께 볶는다.\n\n④ 물을 넣고 감자가 충분히 익을 때까지 끓인다.\n\n⑤ 카레분말은 물에 미리 풀어 덩어리지지 않게 준비한 뒤 솥에 넣고 잘 저어가며 끓인다.\n\n⑥ 생크림과 채소칼슘을 넣고 농도를 맞춘다.\n\n⑦ 바닥이 눋지 않도록 저어가며 끓이고 기본 간 후 필요 시 추가 간 조절한다.\n\n⑧ 완성 후 배식 시간을 고려하여 너무 되직하지 않게 농도를 유지한다.\n\n■ 배식 및 위생사항\n\n① 카레는 배식 직전 충분히 저어 내용물이 가라앉지 않도록 유지한다.\n\n② 완성된 카레는 75℃ 이상 유지하여 배식한다.", "notes": ""}, {"name": "뉴욕돼지곰탕c", "ingredients": "무(조선무) 11.01g\n파(쪽파)/껍질제거(깐것) 1.1g\n소면/소(小), 말린것(건조) 0g\n육수(갈비탕육수) 88g", "method": "이우스 곰탕용 전지 돼지고기 국산 95.37%, 진한채소육수 세트 또는 동급 이상\n\n■ 전처리\n① 무는 깨끗이 세척 후 얇게 나박썰기하여 준비한다.\n\n② 쪽파 또는 대파는 송송 썰어 고명용으로 준비한다.\n\n③ 소면은 배식 시간에 맞추어 삶을 수 있도록 준비한다.\n\n■ 조리방법\n① 솥에 물을 넣고 채소육수를 약 10배 비율로 희석한 뒤 준비한 무를 함께 넣어 약 5~10분간 끓여 무의 시원한 맛이 우러나도록 한다. 기본 간 후 필요 시 추가 간 조절한다.\n\n② 돼지고기는 두께가 매우 얇으므로 취급 시 찢어지지 않도록 주의한다. 오븐팬에 겹치지 않게 펼쳐 담아 150℃ 오븐에서 약 3~4분간 데워 준비한다. (중탕 10분 가능)\n\n③ 소면은 끓는 물에 넣어 약 2~3분간 삶은 뒤 찬물에 충분히 헹궈 전분기를 제거한다. 체에 밭쳐 물기를 빼고 배식 직전까지 소분 준비한다.\n\n④ 배식 시 그릇에 소면을 먼저 담고, ②의 돼지고기를 올린 뒤 뜨거운 무채소육수를 부어준다.\n\n⑤ 송송 썬 쪽파 또는 대파를 고명으로 올려 마무리한다.\n\n※ 육수의 뜨거운 온기로 얇게 썬 고기를 부드럽게 데워주는 조리법이므로, 고기와 육수를 함께 오래 끓이지 않는다. (고기 부서짐 주의)\n\n※ 소면은 미리 삶으면 불어서 식감이 떨어지므로 배식 시간을 고려하여 삶아 제공한다.", "notes": ""}, {"name": "포크타코c", "ingredients": "토마토 7.15g\n양파/껍질제거(깐것) 5.5g\n양상추 9.91g\n파프리카(노랑파프리카) 4.95g\n타코 72.65g", "method": "하이포크 포크타코 40g, 또띠아 6인치, 샤우어소스 세트 또는 동급 이상\n\n포크타코는 미온수에 담궈 해동한 뒤 볶음솥에 볶아준 뒤 식혀줍니다.\n\n또띠아는 160도 1분정도 굽거나 온장고에 넣어 데워줍니다.\n\n채소는 양상추 채썰기, 양파, 파프리카, 토마토 작은 깍뚝썰기\n\n배식 전 고기+채소+살사소스를 넣고 가볍게 버무려줍니다.\n\n배식시 또띠아 위에 버무린 고기를 올리고 샤우어소스를 뿌려 배식합니다.", "notes": ""}, {"name": "타코샐러드c", "ingredients": "토마토(노란대추방울토마토) 15.41g\n양상추 8.26g\n돼지고기(뒷다리살)/구이용 33.02g\n나쵸 22.01g\n치즈(모짜렐라치즈(슬라이스)) 5.5g\n사워크림소스 11.01g\n옥수수통조림 5.5g", "method": "하이포크 포크타코+살사 소스 지원 또는 동급 이상\n하이포크 샤우어소스 또는 동급 이상, 유제품이 함유된 제품으로 이취 변색이 없고 부드러운 점도를 유지한 냉장 제품\n\n■ 전처리\n\n① 양상추 등 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n\n② 소독한 채소는 물기를 제거한 뒤 포크타코용보다 조금 더 큼직하게 절단한다.\n\n③ 방울토마토는 세척 후 반으로 자른다.\n\n④ 양파는 다이스 모양으로 썬다.\n\n⑤ 포크타코는 포장 상태로 미온수에 담가 해동한다.\n\n⑥ 다이스한 양파와 할라피뇨는 살사소스에 버무려 준비한다.\n→ 초등은 간을 보며 맵기를 조절한다.\n\n■ 조리방법\n\n① 해동한 포크타코는 볶음솥에 넣고 중불에서 고루 볶아 중심까지 충분히 가열한다.\n\n② 가열한 포크타코는 한 김 식혀 준비한다.\n\n③ 배식 직전에 샐러드 채소와 포크타코를 가볍게 버무린다.\n→ 채소 숨이 죽지 않도록 오래 혼합하지 않는다.\n\n④  방울토마토를 곁들여 마무리한다.\n⑤ 샤우어소스는 샐러드 위에 배식 시 올려준다.\n⑥ 나초칩은 눅눅해지지 않도록 샐러드 옆에 따로 배식한다.", "notes": ""}, {"name": "우베요거트c", "ingredients": "발효유(액상요구르트)/플레인 79.8g", "method": "슬로우메이드 우베요거트세트(요거트:우베베이스리퀴드=10:1/냉장/대용량) 또는 동급 이상", "notes": ""}, {"name": "모듬버섯찌개c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.03g\n무(조선무)/껍질제거(깐것) 10.31g\n양파/껍질제거(깐것) 5.15g\n느타리버섯 3.85g\n양송이버섯 3.85g\n팽이버섯 6.19g\n배추 8.25g\n쑥갓 1.03g\n파(대파)/껍질제거(깐것) 1.55g\n멸치(큰멸치, 대멸) 1.03g\n다시마/말린것(건조) 1.03g\n돼지고기(뒷다리, 후지) 10.31g\n두부(칼슘두부) 7.73g\n된장 5.15g\n고춧가루 0.52g\n소금(꽃소금) 0.52g", "method": "■ 전처리\n① 무는 나박썰기한다.\n② 양파는 채썰고, 배추는 먹기 좋은 크기로 절단한다.\n③ 느타리버섯은 결대로 찢고, 양송이버섯은 편썰기한다.\n④ 팽이버섯은 밑동 제거 후 분리한다.\n⑤ 대파와 쑥갓은 세척 후 적당한 길이로 절단한다.\n⑥ 두부는 깍둑썰기한다.\n⑦ 돼지고기는 이물 및 상태를 확인한다.\n\n■ 조리방법\n① 솥에 물을 받고 멸치와 다시마를 넣어 육수를 우려낸 후 건져낸다.\n② 솥에 돼지고기와 마늘을 넣고 볶다가 된장을 풀어 함께 볶아 된장 향을 충분히 낸다.\n③ 육수를 넣고 무와 양파를 넣어 끓인다.\n④ 무가 투명해지기 시작하면 배추를 넣고 충분히 끓인다.\n⑤ 느타리버섯, 양송이버섯을 넣고 끓인다.\n⑥ 고춧가루를 넣고 기본 간 후 필요 시 소금으로 추가 간 조절한다.\n⑦ 두부와 팽이버섯을 넣고 한소끔 끓인다.\n(배식 시 버섯이 과하게 퍼지면 안됨)\n⑧ 대파와 쑥갓을 배식 직전에 넣어 마무리한다.\n\n■ 배식 시 유의사항\n① 팽이버섯과 두부는 오래 끓이지 않도록 한다.\n② 쑥갓은 배식 직전에 넣어 향과 색을 유지한다.", "notes": ""}, {"name": "순대돼지국밥c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/친환경, 껍질제거(깐것) 0.55g\n양파/친환경 8.26g\n부추/친환경 2.75g\n파(대파)/친환경 2.2g\n돼지고기(뒷다리, 후지)/불고기용 11.01g\n돼지머리고기 50g\n소사골/국산 16.51g\n젓(새우젓(육젓)) 2g\n고춧가루/국산 5g\n사골엑기스 10g\n소금(굵은소금) 0.5g\n후추 0.1g\n순대/국밥용 112g", "method": "푸짐한돼지국밥세트, 소예푸드, 돼지머리고기(국내산 99.97%)\n순대/국밥용- 포크밸리 고기순대 또는 동급 이상\n\n① 부추, 양파, 대파, 마늘은 다듬어서 씻는다.\n② 부추는 3cm 길이로 썰고, 대파는 어슷썰기, 양파는 채썰기, 마늘은 다진다.\n③ 소사골, 소잡뼈는 찬물에 담가 핏물을 제거한 후 데쳐 불순물을 제거한다.\n④ 솥에 소사골, 소잡뼈와 물을 넣고 강불에서 끓인 후 중불로 줄여 충분히 우려낸다.\n⑤ 육수가 뽀얗게 우러나면 체에 걸러 육수만 사용한다.\n⑥ 한우사골육수는 농축액 : 물 = 1:30~40 정도로 희석한다.\n⑦ ⑥의 국물에 다진 마늘, 새우젓, 소금으로 간을 맞춘다.\n⑧ 머리고기와 사태를 넣고 끓인다.\n⑨ 순대는 흐르는 찬물에 약 1시간 해동 후 중탕하여 데운다.(습도 100% 오븐조리) - 따로 빼주세요.\n⑩ 마지막에 양파, 대파를 넣어 끓인다.\n⑪ 고춧가루, 육수, 후추로 다대기 양념을 만든다.(대략적인 양만 잡아둠)", "notes": ""}, {"name": "후리카케주먹밥c", "ingredients": "멥쌀(백미)/친환경 37.63g\n깨(참깨) 1.03g\n영양강화제(채소칼슘) 7.22g\n참기름 1.03g\n후리카케(복합조미식품) 5.67g", "method": "", "notes": ""}, {"name": "임연수데리야끼c", "ingredients": "레몬 0.2g\n마늘/껍질제거(깐것), 꼭지제거 1g\n생강/국산, 껍질제거(깐것) 0.4g\n양파/껍질제거(깐것) 3g\n깨(참깨) 0.2g\n임연수/구이용 60g\n물엿(황물엿) 12g\n설탕(황설탕) 6g\n전분(감자전분(칼슘강화)) 6g\n간장(양조간장)/국산 2g\n데리야끼소스 4g", "method": "■ 전처리\n① 임연수는 흐르는 물에 해동 후 세척하여 물기를 제거한다\n② 청주, 생강즙, 후추가루, 레몬즙으로 밑간하여 재워둔다\n③ 마늘, 생강, 양파는 세척 → 소독 → 헹굼 후 각각 다진다\n\n■ 조리방법\n① 밑간한 임연수를 오븐에서 애벌구이하여 수분을 제거한다 (220℃, 건열, 각 학교 오븐 상황에 따라 조절)\n② 데리야끼소스, 핫소스, 미림, 우스터소스, 간장, 물엿, 설탕, 다진 양파를 넣고 끓여 소스를 만든다\n③ 농도 조절이 필요할 경우 전분을 물에 개어 넣어 농도를 맞춘다\n④ 애벌구이한 삼치에 소스를 바른 후 다시 오븐에 넣어 재벌구이한다", "notes": ""}, {"name": "저염쌈장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n양파/껍질제거(깐것) 7.71g\n파(대파)/껍질제거(깐것) 1.1g\n깨(참깨)/볶은것, 껍질제거(깐것) 0g\n멸치(큰멸치, 대멸) 0g\n다시마(뿌리다시마)/말린것(건조) 0g\n물엿(황물엿) 1.1g\n설탕(황설탕)/친환경 0.55g\n두부(칼슘두부)/국산 9.36g\n참기름/국산 0.55g\n현미유 0g\n고추장 2.2g\n된장(전통된장) 2.75g", "method": "1. 국멸치, 다시마로 육수 우리기 \n\n2. 양파, 대파, 마늘은 깨끗이 다듬어 씻어 잘게 다진다.\n\n3. 두부는 외피 세척 후 개봉하여 곱게 으깬다.\n\n4. 현미유에 양파, 대파, 마늘을 볶다가 준비한 다시물, 으깬 두부를 넣고 고추장, 된장, 설탕, 물엿, 참기름, 참깨를 고루 섞어 끓인 후, 간보고 소스통에 따로 배식", "notes": "* 다시물(반받드 한개 분량) - 넉넉히 섞어 짜지 않게 조리, 농도 너무 묽어지지 않도록 보면서 넣기"}, {"name": "보코치니토마토샐러드(바질함유)c", "ingredients": "크랜베리/말린것(건조) 0.99g\n토마토(완숙토마토) 24.77g\n포도(골덴마스컷) 4.95g\n포도(레드글로브) 4.95g\n바질(바실) 0.99g\n설탕(황설탕)/친환경 0.6g\n분말(파슬리분말) 0.03g\n올리브유 2.75g\n치즈(모짜렐라치즈(구슬형)) 8.81g\n과채주스(레몬과즙) 1.38g\n소금(천일염) 0.18g\n식초(발사믹식초) 2.75g", "method": "1. 바질, 토마토, 포도는 깨끗이 이물질 없이 깨끗이 세척 후 100ppm소독액에 약 5분간 침지 후 충분히 헹궈 준비한다.\n2. 바질은 줄기에서 잎만 떼어내고, 포도는 가지에서 포도알만 분리한다. - 각각 담아 냉장보관\n3. 토마토는 꼭지 제거 후 크기에 따라 6~8등분으로 절단하여 냉장보관한다.\n4. 레몬발사믹드레싱 만들기: 올리브유, 레몬즙, 발사믹식초, 소금, 바질잎(전체양의 1/2만 소스에 넣어 사용) 블렌더에 곱게 갈아 소스를 만든다.\n                                           식초. 소금, 설탕은 한번에 다 넣지 말고 간을 보면서 섞을 것\n5. 배식 직전 토마토, 포도, 보코치니치즈와 레몬발사믹드레싱을 섞어 버무린 후, 건조크랜베리, 파슬리가루, 바질잎(소스 만들고 남긴 양)을 고르게 올려 완성한다.\n\n*발사믹식초:*폰타나모데나발사믹식초골드라벨 250ml/포도농축액61.2%(포도100%,64.7Brix기준),발사믹식초(와인식초,포도농축액), 샘표 등\n*레몬과즙:수입(미국산) 골든크라운 레몬즙-레몬쥬스농축액21%,합성보존료,정제수", "notes": "* 모든 채소 및 과일류 - 염소소독 철저히\n* 혼합전까지 반드시 냉장보관\n* 시간엄수"}, {"name": "로제치즈옹볶이c", "ingredients": "양파/껍질제거(깐것) 9.96g\n파슬리/말린것(건조) 0.08g\n옹심이(감자옹심이) 110.07g\n크림(20% 유지방) 9.91g", "method": "1. 냉동비엔나는 끓는 물에 데쳐놓는다. \n2. 로제 소스는 끓는 물에 중탕해서 준비한다.\n3. 양파와 피망은 중간깍둑 크기로 썰어서 살짝 볶아둔다. \n4. 솥에 로제소스를 넣고 끓이다가 치즈옹심이를 넣고 저어 가며 끓이다가 채소와 비엔나소시지를 넣고 섞어서 마져 볶아 내부온도 75도 이상인지 확인한 후 배식하고 마지막에 파슬리가루를 뿌려준다.\n*저학년은 생크림으로 맵기 조절\n\ncj 매콤 로제치즈쏙옹볶이 세트(로제소스, 치즈쏙옹심이, 문어모양비엔나) 또는 동급이상", "notes": ""}, {"name": "상추/쌈장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n상추 11.01g\n고추(오이고추, 아삭이고추) 2.75g\n오이 8.26g\n파(쪽파)/껍질제거(깐것) 0.55g\n깨(참깨) 0.55g\n설탕(황설탕) 1.1g\n참기름 0.55g\n고추장(영양강화(칼슘)) 1.65g\n된장 5.5g\n쌈장(혼합장) 7.71g\n마요네즈 1.65g", "method": "■ 전처리\n① 상추, 오이, 쪽파는\n“채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.”\n\n② 상추는 물기 제거 후 담는다.\n\n③ 오이는 길이 5~6cm, 두께 일정하게 스틱 형태로 절단한다.\n\n④ 쪽파는 0.5cm 길이로 썬다.\n\n⑤ 마늘은 다진다.\n\n■ 조리방법\n① 팬 또는 솥에 쌈장, 된장, 고추장, 마요네즈, 황설탕을 넣고 약불에서 고루 섞는다.\n\n② 다진 마늘을 넣어 향을 내며 가볍게 끓인다.\n\n③ 불을 끄고 참기름, 참깨, 쪽파를 넣어 마무리한다.\n\n④ 쌈장은 충분히 식혀 별도 용기에 담아 배식한다.\n\n■ 작업 유의사항\n\n오이는 너무 얇지 않게 절단하여 수분 유출 및 물러짐 방지", "notes": ""}, {"name": "양배추쌈/쌈장c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1g\n양배추/껍질제거(깐것) 34.12g\n깨(참깨)/볶은것, 껍질제거(깐것) 0g\n물엿(황물엿) 0g\n참기름 0g\n고추장(영양강화(칼슘)) 2g\n된장 5g\n쌈장(혼합장) 7.71g", "method": "■ 전처리\n① 양배추는 세척 후 야채소독액 농도 100~130ppm으로 소독하고, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n② 양배추는 밑둥을 제거하고 4~6등분으로 자른다.\n\n■ 조리방법\n① 끓는 물에 양배추를 넣어 부드럽게 데친다.\n② 데친 양배추는 건져 식힌다.\n③ 식힌 양배추를 결 따라 펼쳐 먹기 좋게 정리한다.\n\n■ 쌈장 제조\n① 완제 쌈장에 다진 마늘, 설탕 또는 올리고당, 참기름, 참깨를 넣어 섞는다.\n② 된장과 고추장을 추가하여 농도와 맛을 맞춘다.\n③ 기호에 따라 다진 대파를 추가하여 섞는다.\n\n■ 배식 및 주의사항\n① 물기를 충분히 제거한 후 배식한다.", "notes": ""}, {"name": "꿀치즈토마토c", "ingredients": "토마토/친환경 33.02g\n어린잎채소(베이비잎) 1.11g\n치즈(눈꽃치즈) 3.17g\n치즈(모짜렐라치즈(구슬형)) 5.5g\n꿀(잡화꿀) 3.8g", "method": "1.토마토와 비타민베이비는 세척-소독후 3회이상 깨끗이 세척한후 조리후 받드에 담는다.\n2.토마토 잎을 자른후 한반에 1/6등분 조각내어 1인2개,\n3.배식 직전에 반별로 토마토와 비타민베이비 위에 꿀을 뿌리고 통을 흔들어 섞은 다음 치즈를 먹기좋게 뿌린후 뚜껑을 덮는다.", "notes": ""}, {"name": "진한망고주스c", "ingredients": "혼합주스(오렌지망고주스) 100g", "method": "", "notes": ""}, {"name": "조랭이떡국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n김가루/조미한것 3.3g\n다시마/말린것(건조) 1.1g\n달걀 11.56g\n육우(목심, 장정)/국용 7.71g\n육우(앞다리, 전지)/국용 7.71g\n조랭이떡 36.87g\n참기름/외국산 0.55g\n간장(재래간장)/국산 0.55g\n육수(사골육수) 3.3g", "method": "■ 전처리\n① 달걀은 깨서 체에 내려 껍질 등 이물질이 들어가지 않도록 준비한다.\n② 대파는 세척 후 적당한 크기로 썬다.\n③ 조랭이떡은 이물 확인 후 필요 시 가볍게 헹궈 물기를 뺀다.\n④ 소고기는 핏물을 제거한다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 우린 육수에 사골육수(액기스)를 넣고 끓인다.\n③ 끓는 육수에 소고기를 넣어 충분히 익히며 떠오르는 거품은 제거한다.\n④ 다진 마늘과 간장을 넣어 기본 간을 한다.\n⑤ 조랭이떡을 넣고 눌어붙지 않도록 저어가며 익힌다.\n⑥ 떡이 떠오르고 부드럽게 익으면 대파를 넣어 한 번 더 끓인다.\n⑦ 준비한 달걀물을 넣고 고루 풀어지도록 저어 익힌다.\n⑧ 마지막에 참기름을 넣고 간을 확인하여 맞춘다.\n\n■ 배식 및 주의사항\n① 김가루는 배식 중간중간 넣어 고명으로 제공한다.\n② 떡이 퍼지지 않도록 배식 시간에 맞추어 조리한다.\n③ 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "취나물크림파스타(부찬)c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.9g\n양파/껍질제거(깐것) 3.5g\n취나물/말린것(건조) 3g\n양송이버섯 3.5g\n브로콜리 3.5g\n고추(청양고추) 0.55g\n파스타(스파게티면) 50g\n분말(크림스파게티소스분말) 12g\n올리브유 2.2g\n버터 3.8g\n우유 5g\n치즈(파마산치즈(루)) 1.7g\n크림(휘핑크림) 2.5g\n후추(검은색) 0g\n베이컨/구운것 6.3g", "method": "src 동결건조 취나물 국산 100% 또는 동급 이상\n\n■ 전처리\n① 양파와 양송이버섯, 브로콜리는 적당한 크기로 절단한다.\n② 베이컨은 먹기 좋은 크기로 절단한다.\n③ 청양고추는 송송 썬다.\n④ 마늘은 다진다.\n⑤ 동결건조 취나물은 믹서로 작게 분쇄한 후 찬물에 담갔다가 물기를 제거하고, 다진마늘과 함께 물에 넣어 섞어둔다.\n⑥ 채소는 야채소독액 농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\n⑦ 스파게티면은 사용할 수 있도록 준비한다.\n\n■ 조리방법\n① 솥에 물을 충분히 넣고 끓인 후 소금을 약간 넣어 스파게티면을 삶는다.\n② 삶은 면은 물기를 제거한 후 버터와 올리브유 일부를 넣어 버무려 면이 서로 달라붙지 않도록 준비한다.\n③ 팬 또는 볶음솥에 올리브유와 버터를 넣고 녹인 후 마늘을 볶아 향을 낸다.\n④ 베이컨을 넣고 충분히 볶아 기름과 풍미를 낸다.\n⑤ 양파, 브로콜리, 청양고추를 넣고 함께 볶는다.\n⑥ 크림스파게티소스분말은 우유와 물에 미리 풀어 덩어리지지 않게 준비한 후 솥에 넣는다.\n⑦ 휘핑크림과 파마산치즈를 넣고 충분히 저어가며 끓인다.\n⑧ 소스가 끓기 시작하면 불린 취나물과 양송이버섯을 넣고 함께 끓인다.\n⑨ 후추로 기본 간을 하고 필요 시 추가 간을 조절한다.", "notes": ""}, {"name": "불고기쥬키니파스타c", "ingredients": "당근/세척한것 4.93g\n마늘/껍질제거(깐것), 꼭지제거 1.2g\n생강/국산, 껍질제거(깐것) 0.18g\n양파/껍질제거(깐것) 8.98g\n호박(쥬키니(서양호박))/친환경 11.98g\n돼지고기(앞다리, 전지)/얇은슬라이스 17.96g\n물엿(황물엿) 1.2g\n설탕(황설탕)/친환경 0.6g\n파스타(스파게티면) 19.76g\n분말(파슬리분말) 0.03g\n올리브유 2.4g\n해바라기유 0.06g\n현미유 0.3g\n간장(양조간장) 3.59g\n칠리페퍼 0.01g\n굴소스/국산 2.4g\n소금(천일염) 0.48g\n후추(검은색) 0.12g\n청주 0.48g", "method": "면 :  면사랑 몰리자나스파게티1.7mm(*테프론방식,건면)-듀럼휘트세몰리나100%(이탈리아산)\n  알레르기 : 6\n\n1. 채소는(쥬키니, 당근, 양파) 깨끗이 다듬어 씻은 후 굵게 채썬다. 마늘은 곱게 다진다.\n\n2. 쥬키니, 당근은 끓는물에 데치고, 양파는 현미유를 두르고 약간 노릇한 갈색이 돌 때 까지 충분히 볶는다.\n\n3. 돈채는 생강즙, 후추, 청주에 재워두었다가 따로 볶아둔다.\n\n4. 스파게티면은 소금과 식용유를 넣고 삶아 물기를 제거한 후(헹굼X) 올리브유에 버무린다.\n\n5. 소스 - 비율 : 간장6:굴소스4:올리고당2:설탕1/다진마늘, 후추)\n    간장, 굴소스, 올리고당, 설탕, 다진마늘, 후추 넣고 끓여 소스를 준비한다.\n\n6. 배식 전 소스에 볶은 돼지고기와 준비한 채소, 스파게티면에 소스를 넣고 간을 맞춰 볶아낸다.\n\n7. 소독된 바트에 담은 후 파슬리가루와 크러쉬드레드페퍼(굵은고춧가루)를 소량 뿌려 완성한다.", "notes": "*교차오염 주의 - 돼지고기"}, {"name": "베이컨크림떡볶이c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 0.55g\n양파/껍질제거(깐것) 5.99g\n떡볶이떡(구멍떡볶이떡) 68.86g\n분말(크림수프분말) 2.99g\n분말(파슬리분말) 0.03g\n올리브유 1.2g\n해바라기유 0.02g\n우유 29.99g\n크림(생크림) 9.58g\n소금(천일염) 0.3g\n후추(검은색) 0.06g\n베이컨/국산 4.19g", "method": "1. 모든 야채류 깨끗이 다듬어 씻어 마늘은곱게 다지고 양파-채썬다.\n\n2. 베이컨은 외피세척후 개봉하여 1cm간격으로 썬다.\n\n3. 올리브유를 두르고 마늘과 베이컨을 볶다가 양파 넣어 볶는다.\n\n4. 떡은 외피 제거 후 물에 한번 씻어 표면의 여분의 전분기를 씻어내고 한알씩 떼어내 둔다.\n\n5.  볶아진 채소에 생크림과 우유를 섞어 섞어 끓이다가, 소스가 끓어오르면 떡을 넣고, 끓어오르면 크림수프분말을 물에 개어 넣어 농도를 낸다. 소금과 후추로 간을 맞춘다.\n *** 소스에 물을 적당량 섞어 농도와 간을 부드럽게 할 것.**\n\n6. 받드에 담아 파슬리분말을 뿌려 완성", "notes": "* 베이컨 - 교차오염 방지\n\n* 소스는 식을수록 농도가 꾸덕해지므로, 끓고 있을 때 너무 과하게 농도를 내지 않도록 한다.\n\n* 소스재료 및 면 볶을 때 올리브유 사용\n\n* 소스제조시 떡의 전분과 크림스프 분말이 들어가 농도가 되직해질 수 있음 -> 물로 농도,양을 조절\n\n*크림소스 오래 가열 시 분리, 변질 위험 있으므로, 시간 맞춰 소스 만들기"}, {"name": "크러쉬알리오오리c", "ingredients": "당근/껍질제거(깐것) 8.26g\n양파/껍질제거(깐것) 8.26g\n양배추/껍질제거(깐것) 8.26g\n파(대파)/껍질제거(깐것) 1.1g\n오리고기(살코기)/친환경 62.19g\n떡볶이떡 16.51g", "method": "① 솥에 연잎가루를 넣은 생오리를 넣고 80% 정도 애벌 볶은 후, 나온 오리기름은 소량만 남기고 따라낸다.\n\n② 준비한 채소는 기본 밑간 후 따로 볶는다. 이때 남겨둔 오리기름을 사용하면 풍미가 좋다.\n\n③ 볶은 오리와 채소를 팬에 함께 넣고 크러쉬알리오소스를 넣어 양념이 고루 배도록 중불에서 볶는다.\n\n④ 배식 전 마늘튀김분태를 솔솔 뿌려 마무리한다.\n\nsrc 크러쉬알리오오리세트(생오리,알리오소스,마늘분태,연잎차) 또는 동급 이상", "notes": ""}, {"name": "포도치즈샐러드c", "ingredients": "레몬 2g\n크랜베리/말린것(건조) 0.8g\n포도(씨없는포도) 20g\n포도(청포도(시들러스)) 20g\n양파/껍질제거(깐것) 0.47g\n시럽(아가베시럽) 2g\n올리브유 3g\n치즈(모짜렐라치즈(구슬형)) 8g\n식초(화이트식초) 1g\n꿀(잡화꿀) 2g", "method": "1. 포도 씻어 알갱이 떼기\n2. 레몬은 깨끗이 씻어 레몬제스트 일부 만들기\n3. 올리브유, 꿀, 아가베시럽, 소금, 레몬즙, 화이트식초, 레몬제스트, 양파다진것 넣어 소스 만들기\n-소스가 분리되지 않도록 오래 젓기\n4. 모두 섞어서 제공", "notes": ""}, {"name": "쇠고기하이라이스c", "ingredients": "멥쌀(백미)/친환경 44.03g\n찹쌀(백미) 0g\n당근/껍질제거(깐것) 10.46g\n양파/껍질제거(깐것) 12.66g\n감자/껍질제거(깐것) 7.71g\n브로콜리 8.26g\n피망(청피망) 0g\n호박(서양호박) 10.46g\n육우(설도)/깍둑썰기 20.36g\n영양강화제(채소칼슘) 7.15g\n설탕(황설탕) 1.5g\n하이스가루 13.76g\n콩기름(대두유) 0g\n버터 1.1g\n소금(꽃소금) 0g\n토마토케첩 2.1g\n토마토페이스트/친환경 10.46g\n소주 3.85g", "method": "", "notes": ""}, {"name": "통오리바베큐c", "ingredients": "양파/껍질제거(깐것) 12g\n오리고기(통오리)/국산 100g", "method": "몰리스 베이징덕 숙성 통오리(바베큐 통오리, 겨자꿀소스) 또는 동급 이상\n\n1. 오븐에서 210-220도 20-25분 껍질을 위로 1차로 구워준다(관찰조리)\n2. 뒤집어서 10-15분(온도조절 요망)\n오븐 로스 바비큐 조리 후 도톰하게 썰어서 준비\n조리량, 오븐 사양별 관찰 조리 필요\n오리 기름 받이용 팬을 꼭 넣어주세요\n3. 양파, 부추 등 살짝 익혀서 야채와 함께 곁들여준다.", "notes": ""}, {"name": "제주고기국수c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n숙주나물 30g\n파(쪽파)/껍질제거(깐것) 1.1g\n돼지잡뼈 22.01g\n곤약우동국수 141.72g\n소금(꽃소금) 0g\n후추 0g", "method": "cj 제주면장 고기국수 세트 (돈사태수육 슬라이스 국산, 냉동소면, 사골농축액 국산) 또는 동급 이상\n\n■ 조리방법\n\n① 돈잡뼈는 흐르는 물에 세척 후 핏물을 제거한다.\n\n② 솥에 물을 충분히 받고 돈잡뼈, 마늘을 넣어 센 불에서 끓인다. 끓기 시작하면 불순물을 제거하며 장시간 충분히 우려 육수를 만든다.\n\n③ 우려낸 육수에 사골농축액을 넣고 끓인 후 소금으로 기본 간한다.\n*참고(시판 육수: 물 = 1: 15.2)\n\n④ 냉동 상태의 돈사태수육은 유수해동 후 중심온도 70℃ 이상에서 약 5분간 중탕 조리한다.\n\n⑤ 숙주나물은 끓는 물에 약 짧게 데친 후 찬물에 헹궈 물기를 제거한다.\n\n⑥ 냉동소면은 끓는 물에 짧게 데친 후 찬물에 충분히 헹궈 전분기를 제거하고 물기를 뺀다.\n\n⑦ 쪽파는 송송 슬라이스하여 준비한다.\n\n⑧ 소면과 수육은 따로 배식하고, 데친 숙주와 쪽파는 배식시간을 고려하여 육수에 넣어 제공한다.\n\n수육은 수량 확인 후 3-4장씩 배식", "notes": "■ 알레르기 유발식품\n\n② 돼지고기\n⑤ 밀\n⑥ 우유\n⑯ 쇠고기"}, {"name": "플라워떡국c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n파(대파)/껍질제거(깐것) 1.1g\n멸치(큰멸치, 대멸) 1.1g\n김가루/조미한것 3.3g\n다시마/말린것(건조) 1.1g\n달걀 11.56g\n육우(목심, 장정)/국용 7.71g\n육우(앞다리, 전지)/국용 7.71g\n떡국떡(삼색) 0g\n참기름/외국산 0.55g\n간장(재래간장)/국산 0.55g\n육수(사골육수) 3.3g", "method": "꽃떡국떡 1kg/멥쌀(국내산)85.96%,/HACCP인증,냉동, 쿠킹맘 또는 동등 이상\n\n■ 전처리\n① 달걀은 깨서 체에 내려 껍질 등 이물질이 들어가지 않도록 준비한다.\n② 대파는 세척 후 적당한 크기로 썬다.\n③ 떡은 이물 확인 후 필요 시 가볍게 헹궈 물기를 뺀다.\n(해동하지 않는다, 물에 담가두지도 않는다.)\n④ 소고기는 핏물을 제거한다.\n\n■ 조리방법\n① 솥에 물을 넣고 멸치와 다시마를 넣어 중불에서 육수를 우린 후 건더기는 건져낸다.\n② 우린 육수에 사골육수(액기스)를 넣고 끓인다.\n③ 끓는 육수에 소고기를 넣어 충분히 익히며 떠오르는 거품은 제거한다.\n④ 다진 마늘과 간장을 넣어 기본 간을 한다.\n⑤ 떡을 넣고 눌어붙지 않도록 저어가며 익힌다.\n⑥ 떡이 떠오르고 부드럽게 익으면 대파를 넣어 한 번 더 끓인다.\n⑦ 준비한 달걀물을 넣고 고루 풀어지도록 저어 익힌다.\n⑧ 마지막에 참기름을 넣고 간을 확인하여 맞춘다.\n\n*꽃색이 빠질 수 있으므로 너무 오래끓이지 말기\n마지막에 살짝 말랑말랑해질정도로만 끓여서 나가는게 이쁨\n\n■ 배식 및 주의사항\n① 김가루는 배식 중간중간 넣어 고명으로 제공한다.\n② 떡이 퍼지지 않도록 배식 시간에 맞추어 조리한다.\n③ 국물과 건더기를 균일하게 배식한다.", "notes": ""}, {"name": "케이준공룡치킨샐러드c", "ingredients": "양배추/껍질제거(깐것) 4.36g\n양배추(적채, 붉은양배추) 4.23g\n양상추/친환경 3.74g\n치커리 2.18g\n오이(백오이)/친환경 3.12g\n올리고당(쌀올리고당) 1.87g\n과채주스(레몬과즙) 0.59g\n드레싱(허니머스터드드레싱) 4.99g\n마요네즈 4.99g\n소금(천일염) 3.12g\n후추(검은색) 0.06g\n너겟(채소치킨너겟) 66.08g", "method": "* 너겟(고칼슘너겟) : 용가리치킨 1kg(20g*50ea) / 닭고기(국내산)56.83%,크루스토브레딩{캐나다산:영양강화밀가루,산도조절제,식물성유지,설탕,소금} / 냉동 *알레르기:1,2,5,6,15,16\n\n*용가리치킨\n\n1. 코팅팬에 겹치지않도록 셋팅 후 180℃로 예열한 오븐에 15분간 굽는다.\n\n* 샐러드 채소 << 생채소류가 들어가는 무침류 - 시간, 온도관리 철저(염소소독, 3회이상헹굼, 냉장보관, 혼합시간 엄수 철저 >>\n\n1. 모든 야채는 다듬어 씻어 염소소독후 양배추, 적채는 얇게 채로 내리고, 오이는 채칼로 밀어둔다(씨부분 제외).  양상치,치커리는 한입크기로 손으로 찢어 준비한다.\n\n2. 배식시간을 고려하여 준비된 야채를 고루 섞어 냉장보관\n\n* 소스 - 머스터드에 레몬즙, 마요네즈, 올리고당을 고루 섞어 소스통에 배식실시\n\n*배식 : 야채/소스를 따로 배식, 용가리치킨을 위에 올려주기\n            (배식 손이 여의치 않은 경우에만 야채와 소스를 혼합/용가리치킨 따로배식)", "notes": "*용가리치킨 - 교차오염방지\n\n* 야채는 섞기 전 완전히 물기를 제거후 배식하여 냉장보관.\n\n* 케이준샐러드 위에 용가리치킨을 올려 배식(식판 가운데 칸에 배식)"}, {"name": "돈바베큐폭찹c", "ingredients": "당근/세척한것 3.85g\n마늘/껍질제거(깐것), 꼭지제거 1.65g\n생강/국산, 껍질제거(깐것) 0.66g\n양파/껍질제거(깐것) 11.01g\n월계수잎/말린것(건조) 0.03g\n셀러리 1.1g\n파프리카(적색파프리카)/친환경 3.3g\n피망(청피망)/친환경 3.85g\n호박(쥬키니(서양호박))/친환경 4.95g\n돼지고기(뒷다리, 후지)/깍둑썰기 22.01g\n돼지고기(목살)/깍둑썰기 22.01g\n돼지고기(앞다리, 전지)/깍둑썰기 22.01g\n물엿(황물엿) 1.87g\n하이스가루 1.65g\n간장(양조간장) 2.2g\n소금(천일염) 0.28g\n스테이크소스 6.6g\n우스터소스 0.61g\n토마토케첩/파우치포장 1.82g\n토마토페이스트 1.73g\n후추(검은색) 0.08g\n청주 1.98g", "method": "* 고기사양규격 2*2*2cm 절단 큐브스테이크용\n\n1. 모든 채소는 깨끗이 다듬어 세척한다.\n - 마늘.생강: 곱게갈기\n - 소스용채소: 잘게 다지기 - 당근. 양파(1/2). 셀러리\n - 구움야채: 크게 썰기(약 3*3*1cm크기) - 양파(1/2). 파프리카. 피망. 쥬키니호박\n\n2.고기는 세척 후 생강즙, 청주, 소금, 후추에 재워둔다.\n\n3.물에 하이라이스가루를 넣고 거품기로 잘 풀어 놓는다.\n\n4.소스팬에 기름을 넣고 달군 후 다진양파, 다진마늘, 당근과 셀러리를 넣고 볶다가 모든 소스재료(간장,스테이크소스,우스터,케찹,페이스트) 넣고 끓이다가 물에 갠 하이스가루를 풀어 바베큐소스를 만든다.\n*재고 소스들 정리*\n\n5. 오븐은 열풍 200도에서 20분이상 예열후\n- 1차밑간한 돈육을 코팅팬에 셋팅하여, 열풍 170도로 다시 온도조절후, 오븐에 1차로 20분간 구워낸다.\n- 야채는 현미유, 소금으로 밑간하여 코팅팬에 넓게 펼친 후 190도에서 10~15분간 노릇한 색이 나도록 구워낸다. \n\n6. 배식 직전 구운 야채와 고기를 4의 소스와 함께 볶아 완성한다. \n\n* 오뚜기 하이라이스 : 알레르기정보-2,5,6,12,16,18\n* 오뚜기우스터소스 알레르기정보 5,6,12,16", "notes": "* 돈육 - 교차오염 방지\n\n* 예열:열풍-200도-20분이상\n\n  1차조리:열풍-165도-20분-코팅팬\n\n  2차조리:열풍-165도-10분-코팅팬-양념하여 팬위치 바꿔서."}, {"name": "갈치구이c", "ingredients": "생강/국산, 껍질제거(깐것) 0.31g\n갈치/구이용, 내장제거, 비가식부위제거, 절단된것 55g\n전분(감자전분(칼슘강화)) 6.23g\n튀김가루 12.45g\n해바라기유 0.19g\n맛술 1.56g\n소금(꽃소금) 0.62g\n후추(검은색) 0.31g\n청주 1.25g", "method": "순살(가시제거99%), 구이용, 50g 절단, 오만산, 두께가 일정하고 살이 단단하고 파손이 적은 것, 전날 선입 필수\n\n1. 갈치살은 어패류전용 무침통에서 흐르는 물에 깨끗이 씻어 생강즙, 청주, 소금,후추로 간한 후 냉장보관(생물전용 앞치마 사용, 용기분리, 바닥 즉시 세정)\n  - 갈치는 해동 후 생선살이 쉽게 부서지므로 소량씩 나누어 차가운물에서 50%정도만 해동, 입고 후 모두 물에 담궈 해동하지 말고 반드시 소량씩 나누어 작업할 것\n\n2. 튀김가루와 전분가루를 섞어둔다. \n\n3. 준비된 갈치살에 2의 가루를 묻혀 기름발라둔 코팅팬에 올리고, 윗면에도 기름을 발라둔다.\n\n4. 열풍 210도에서 20분 예열후 조리한 후, 팬 위치 바꿔 10분 추가\n    팬 위치를 돌려가며 전체적으로 색이 노릇하게 고르게 구워지도록 조리한다.\n\n\n* 모든 오븐조리 레시피는 오븐조리전 미리 검식용을 소량만 따로 조리하여, 간을 먼저 확인받을 것(볶음,구이,조림..등-가스렌지에 후라이팬 등 이용, 찜류-가스렌지에 중탕조리)", "notes": "* 갈치-교차오염 방지\n\n* 갈치는 완전 해동하지 않고 50%정도만 해동된 상태로 작업 실시(살이 쉽게 부서지므로 주의)\n\n* 수량이 부족할 경우에 대비해 미리 갯수파악하여 부족분 빨리 보고\n\n* 조리모드:1차)열풍-200도-20분-코팅팬(예열후 조리)\n               2차)팬 위치 바꿔 10분 추가(색 보며 가감하기, 전체적으로 노릇한 색이 나올 정도)\n\n*갈치 두께가 얇아 60G규격이 크기가 커 50G규격으로 조정요함, 표면적 넓어 분말사용량도 다른 생선구이보다 많은편"}, {"name": "치즈갈비삼각치밥c", "ingredients": "김밥 100g", "method": "굽네 오븐구이 삼각치밥 치즈갈비맛 100g 쌀(국산)41.11%, 닭가슴살(국산)12.65% 또는 동급 이상\n\n■ 조리방법\n\n① 오븐을 충분히 예열한다.\n\n② 냉동 상태의 삼각치밥을 오븐팬에 겹치지 않게 배열한다.\n\n③ 오븐(콤비스팀 50~80%) 180℃에서 약 20분간 관찰조리한다.\n\n스팀량 조절을 통해 누룽지 느낌의 겉바속촉 식감 또는 촉촉한 식감으로 조절 가능\n\n④ 조리 완료 후 참기름을 살짝 바른다.\n\n⑤ 배식 직전 오븐 또는 온장고에서 약 3~5분간 데워 따뜻하게 배식한다.\n\n■ 배식 및 주의사항\n\n① 배식 대기 시 온장고에 뚜껑을 덮어 보관하여 마름을 방지한다.\n\n② 필요 시 김가루 또는 마요네즈를 토핑하여 제공할 수 있다.", "notes": ""}, {"name": "크림짬뽕c", "ingredients": "당근/껍질제거(깐것) 4.4g\n마늘/껍질제거(깐것), 꼭지제거 1.65g\n양파/껍질제거(깐것) 13.21g\n양배추/껍질제거(깐것) 9.91g\n건고추 0.44g\n고추(풋고추(청고추)) 0.55g\n파(대파)/껍질제거(깐것) 4.4g\n파(쪽파)/껍질제거(깐것) 0.83g\n새우살(백새우)/국산 9.91g\n오징어/껍질있는것(안깐것), 채썬것(세절) 16.51g\n바지락살/냉장 4.95g\n홍합살/냉장 4.95g\n자장면/냉동 104.57g\n분말(크림스파게티소스분말) 15.41g\n콩기름(대두유) 0.55g\n우유 8.26g\n크림(20% 유지방) 19.26g\n간장(재래간장)/친환경 0.83g\n사골엑기스 1.65g\n소금(꽃소금) 0.28g\n짬뽕소스(나가사키짬뽕소스) 13.21g\n후추 0.08g\n청주 0.94g", "method": "1. 잡뼈는 세척후 끓는물에 데쳐 첫물은 버리고, 다시 물양을 넉넉히 잡아 국물을 우린다.\n2. 오징어, 새우살, 바지락살, 홍합살은 깨끗이 씻어 냉장보관.\n3. 모든 야채류 깨끗이 다듬어 씻어 양파와 양배추는 1cm두께로 손으로 채썰고, 당근은 반갈라 앏게 어슷썬다.\n4. 건홍고추는 세척후 씨제거후 채썰고, 풋고추도 씨제거후 얇게 채썰어 흐르는 물에 여러분 헹궈 매운맛을 제거해둔다.  대파는 어슷썰고, 마늘은 다진다.\n5. 달궈진 볶음솥에 극소량의 콩기름을 두르고 바지락홍합살, 새우살, 오징어를 살짝 볶아둔다.-각각 따로 볶고, 볶을때마다 채썬 건홍고추, 다진마늘,청주,후추 첨가\n6. 1의 국물에 뼈를 모두 건져낸 후에 짬뽕 소스, 볶아둔 해물과 3의 썰어둔 채소를 넣어 끓인다. - 마지막에 휘핑크림과 크림소스를 섞어 혼합하기 (물양 늘어나므로 처음 짬뽕 조리 시 물양 조절하기)\n7. 준비한 청양고추, 다진마늘을 넣고 소금으로 간맞춰 끓인다.\n8. 대파를 넣어 섞은후, 간보고 배식실시", "notes": ""}, {"name": "경양식돈까스c", "ingredients": "돈가스 64g", "method": "청정원 쁘띠 경양식 돈까스 60g[돼지고기 47.54%(등심/국내산)] + 경양식 돈까스 소스 세트 또는 동급 이상\n\n■ 조리방법\n\n① 냉동 상태의 경양식 돈까스는 해동하지 않고 사용한다.\n\n② 튀김솥의 기름을 170~180℃로 충분히 예열한다.\n\n③ 돈까스를 서로 겹치지 않게 넣고 170~180℃에서 약 6~8분간 노릇하게 튀긴다.\n\n제품 두께 및 튀김솥 상태에 따라 관찰조리한다.\n\n④ 중심온도 75℃ 이상을 확인한 후 기름을 충분히 제거한다.\n*튀김 후 오븐에 잠시 보관해도 많이 눅눅해지지 않음\n\n⑤ 배식 시간에 맞추어 적정 온도로 제공한다.", "notes": ""}, {"name": "돈코츠라멘c", "ingredients": "마늘/껍질제거(깐것), 꼭지제거 1.1g\n생강/국산, 껍질제거(깐것) 0.55g\n양파/껍질제거(깐것) 8.26g\n숙주나물 16.51g\n월계수잎/말린것(건조) 0g\n청경채 8.26g\n고추(청양고추) 0g\n파(대파)/껍질제거(깐것) 1.1g\n다시마/말린것(건조) 1.1g\n돼지고기(뒷다리, 후지) 20.91g\n돼지고기(삼겹살) 0g\n돼지고기(앞다리, 전지) 20.91g\n닭발 11.56g\n돼지등뼈 24.22g\n라면 104.57g\n된장 1.65g\n데리야끼소스 11.01g\n돈코츠소스 15.41g\n맛술 1g\n후추(검은통후추) 0.01g\n소주 1g", "method": "■ 전처리\n\n① 숙주, 청경채는\n\"채소는 염소농도 100~130ppm으로 소독 후, 먹는 물로 냄새가 나지 않을 때까지 충분히 씻는다.\"\n\n② 대파는 어슷 썬다.\n\n③ 양파, 생강은 세척 후 적당한 크기로 절단한다.\n\n④ 돼지고기(덩어리)는 적당한 크기로 절단한다.\n\n⑤ 돼지등뼈, 닭발은 핏물을 제거한다.\n\n⑥ 통후추, 월계수잎은 이물 여부를 확인하여 준비한다.\n\n■ 조리방법\n\n① 솥 2대를 사용한다.\n돼지등뼈, 닭발, 양파, 생강, 된장, 통후추, 월계수잎, 소주를 넣고 물을 충분히 부어 강불에서 끓인다.\n→ 끓기 시작하면 중불로 낮춰 장시간 우려낸다.\n→ 끓이는 중 거품과 기름은 수시로 제거한다.\n\n② 돈코츠라멘육수와 다시마물을 1:9 비율로 혼합하여 국물 농도를 맞춘다.\n→ 기본 간 후 필요 시 추가 간 조절한다.\n\n③ 대파는 육수에 먼저 넣어 충분히 익힌다.\n→ 이후 숙주, 청경채를 넣어 숨이 죽을 정도로만 가열한다.\n\n④ 돼지고기(덩어리)는 월계수잎, 생강, 통후추, 소주를 넣고 삶는다.\n→ 충분히 익으면 건져 식힌다.\n→ 데리야끼소스와 미림을 혼합하여 고기에 바른다.\n→ 오븐 180℃에서 관찰 조리하여 색을 낸다.\n→ 식힌 후 얇게 썰어 고명으로 준비한다.\n→ 삶은 육수는 체에 걸러 라멘 육수에 혼합한다.\n\n⑤ 라멘 면은 끓는 물에 삶아 건져 물기를 제거하고 풀어둔다.\n→ 면이 불지 않도록 배식 직전에 삶는다.\n\n⑥ 식판에 면을 담고 돼지고기 고명을 올린다.\n\n⑦ 면과 국물을 분리하여 제공한다.\n→ 초등학생 배식을 고려하여 뜨거운 국물 및 기름진 육수 취급에 주의한다.\n→ 배식 직전 국물을 부어 제공하거나 별도 배식한다.", "notes": ""}, {"name": "매실주스c", "ingredients": "매실음료 100g", "method": "풀무원 스위트 우리매실 100ml 또는 동급 이상", "notes": ""}, {"name": "청포도슬러쉬c", "ingredients": "넥타(포도넥타) 99.06g", "method": "cj 프리즈팝 청포도 슬러쉬 냉동 100ml 또는 동급 이상", "notes": ""}];
let recipes = loadRecipes();
let selectedIndex = recipes.length ? 0 : -1;

function normalizeText(value) {
  return String(value || "")
    .normalize("NFC")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function loadRecipes() {
  try {
    const saved = localStorage.getItem(RECIPE_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === originalRecipes.length) return parsed;
    }
  } catch(e) {}
  return JSON.parse(JSON.stringify(originalRecipes));
}

function persistRecipes() {
  localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipes));
}

function renderRecipeList() {
  const q = normalizeText(document.getElementById("recipeSearch")?.value || "");
  const list = document.getElementById("recipeList");
  if (!list) return;
  list.innerHTML = "";

  const filtered = recipes.map((r, i) => ({...r, index:i})).filter(r => {
    if (!q) return true;
    const target = normalizeText([r.name, r.ingredients, r.method, r.notes].join(" "));
    return target.includes(q);
  });

  document.getElementById("recipeCount").textContent = filtered.length + "개 표시";

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-result";
    empty.textContent = "검색 결과가 없습니다. 검색어를 줄여서 다시 입력해 주세요.";
    list.appendChild(empty);
    return;
  }

  filtered.forEach(r => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recipe-list-item" + (r.index === selectedIndex ? " active" : "");
    btn.textContent = r.name || "(식단명 없음)";
    btn.onclick = () => selectRecipe(r.index);
    list.appendChild(btn);
  });
}

function selectRecipe(index) {
  selectedIndex = index;
  const r = recipes[index];
  if (!r) return;
  document.getElementById("selectedRecipeTitle").textContent = r.name || "식단명 없음";
  document.getElementById("recipeName").value = r.name || "";
  document.getElementById("recipeIngredients").value = r.ingredients || "";
  document.getElementById("recipeMethod").value = r.method || "";
  document.getElementById("recipeNotes").value = r.notes || "";
  document.getElementById("recipeStatus").textContent = "수정 후 저장 버튼을 누르면 현재 브라우저에 저장됩니다.";
  renderRecipeList();
}

function saveRecipe() {
  if (selectedIndex < 0) return;
  recipes[selectedIndex] = {
    name: document.getElementById("recipeName").value.trim(),
    ingredients: document.getElementById("recipeIngredients").value,
    method: document.getElementById("recipeMethod").value,
    notes: document.getElementById("recipeNotes").value
  };
  persistRecipes();
  document.getElementById("recipeStatus").textContent = "수정 내용을 저장했습니다.";
  document.getElementById("selectedRecipeTitle").textContent = recipes[selectedIndex].name || "식단명 없음";
  renderRecipeList();
}

function resetRecipe() {
  if (selectedIndex < 0) return;
  const original = originalRecipes[selectedIndex];
  if (!original) return;
  recipes[selectedIndex] = JSON.parse(JSON.stringify(original));
  persistRecipes();
  selectRecipe(selectedIndex);
  document.getElementById("recipeStatus").textContent = "선택한 레시피를 원본으로 복원했습니다.";
}

function resetAllRecipes() {
  recipes = JSON.parse(JSON.stringify(originalRecipes));
  persistRecipes();
  selectedIndex = recipes.length ? 0 : -1;
  const search = document.getElementById("recipeSearch");
  if (search) search.value = "";
  renderRecipeList();
  if (selectedIndex >= 0) selectRecipe(selectedIndex);
  document.getElementById("recipeStatus").textContent = "전체 레시피 원본을 다시 불러왔습니다.";
}

document.addEventListener("DOMContentLoaded", () => {
  const search = document.getElementById("recipeSearch");
  if (!search) return;
  if (search) search.addEventListener("input", renderRecipeList);
  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== RECIPE_STORAGE_KEY) return;
    recipes = loadRecipes();
    if (selectedIndex >= recipes.length) selectedIndex = recipes.length ? 0 : -1;
    renderRecipeList();
    if (selectedIndex >= 0) selectRecipe(selectedIndex);
    const status = document.getElementById("recipeStatus");
    if (status) status.textContent = "다른 기기의 최신 레시피를 불러왔습니다.";
  });
  renderRecipeList();
  if (selectedIndex >= 0) selectRecipe(selectedIndex);
});

// Tab Switching Logic
// Prevent browser's native scroll restoration on refresh
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

const SIDEBAR_OPEN_KEY = "kkulkkoori_sidebar_open_v1";
const MOBILE_PAGE_TITLES = {
  home: "",
  daily: "일정",
  monthly: "일정",
  annual: "일정",
  "today-menu": "급식노트",
  complaints: "급식 소통·교육",
  bookmarks: "북마크",
  "promo-contacts": "업체 관리",
  staff: "조리종사원"
};

function stabilizeInitialNestedHash() {
  const initialHash = window.location.hash;
  const targetEl = initialHash ? document.querySelector(initialHash) : null;
  if (!targetEl || targetEl.classList.contains("page-section")) return;

  let cancelled = false;
  const timers = [];
  const cancel = () => {
    cancelled = true;
    timers.forEach(timer => window.clearTimeout(timer));
    cleanup();
  };
  const cleanup = () => {
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach(eventName => {
      window.removeEventListener(eventName, cancel);
    });
  };
  const restorePosition = () => {
    if (cancelled || window.location.hash !== initialHash || !targetEl.isConnected) return;
    targetEl.scrollIntoView({ behavior: "auto", block: "start" });
  };

  ["pointerdown", "touchstart", "wheel", "keydown"].forEach(eventName => {
    window.addEventListener(eventName, cancel, { passive: true, once: true });
  });

  [80, 260, 700, 1500, 3000].forEach(delay => {
    timers.push(window.setTimeout(restorePosition, delay));
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(restorePosition).catch(() => {});
  }
  window.addEventListener("load", restorePosition, { once: true });
  timers.push(window.setTimeout(cleanup, 3200));
}

function updateTabs() {
  const rawHash = window.location.hash;
  const requestedHash = rawHash || '#home';
  let hash = requestedHash;
  const targetEl = requestedHash ? document.querySelector(requestedHash) : null;
  if (targetEl && !targetEl.classList.contains("page-section")) {
    const parentSection = targetEl.closest(".page-section");
    if (parentSection) hash = `#${parentSection.id}`;
  }
  if (!hash || !document.querySelector(hash)) {
    hash = '#home';
  }
  document.querySelectorAll('.page-section').forEach(section => {
    if ('#' + section.id === hash) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });
  const mobilePageTitle = document.getElementById("mobilePageTitle");
  if (mobilePageTitle) {
    mobilePageTitle.textContent = MOBILE_PAGE_TITLES[hash.slice(1)] || "";
  }
  document.querySelectorAll('nav a, .drawer-nav a, .sidebar-nav a, .sidebar-subnav a').forEach(link => {
    const activeHash = link.closest('.sidebar-subnav') ? requestedHash : hash;
    if (link.getAttribute('href') === activeHash) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
  recordRecentPage(rawHash && targetEl ? rawHash : hash);
  
  if (targetEl && !targetEl.classList.contains("page-section")) {
    setTimeout(() => targetEl.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 10);
  }
}
window.addEventListener('hashchange', updateTabs);
document.addEventListener('DOMContentLoaded', () => {
  buildSidebarToc();
  updateTabs();
  stabilizeInitialNestedHash();
});

function setupUnsavedNavigationGuard() {
  if (window.__kkUnsavedGuardReady) return;
  window.__kkUnsavedGuardReady = true;

  const hasEditablePageContent = () => Boolean(document.querySelector('.editable-content[contenteditable="true"]'));
  const hasSectionEditMode = () => Boolean(document.querySelector(
    '.work-note-card.is-editing, .message-template-card.is-editing, .meal-committee-card.is-editing, #staff-notice.is-editing, #vendorNetworkPanel.is-editing, #promoContactPanel.is-editing, #complaints.is-editing, #bookmarks .edit-mode-card'
  ));
  window.hasUnsavedChanges = () => {
    const bookmarkUnsaved = (typeof window.isBookmarkEditMode === 'function' && window.isBookmarkEditMode());
    const workNoteUnsaved = (typeof window.isWorkNoteEditMode === 'function' && window.isWorkNoteEditMode());
    const messageTemplateUnsaved = (typeof window.isMessageTemplateEditMode === 'function' && window.isMessageTemplateEditMode());
    const mealCommitteeUnsaved = (typeof window.isMealCommitteeEditMode === 'function' && window.isMealCommitteeEditMode());
    const staffNoticeUnsaved = (typeof window.isStaffNoticeEditMode === 'function' && window.isStaffNoticeEditMode());
    const promoContactsUnsaved = (typeof window.isPromoContactsEditMode === 'function' && window.isPromoContactsEditMode());
    const complaintUnsaved = (typeof window.isComplaintEditMode === 'function' && window.isComplaintEditMode());
    const memoUnsaved = (typeof window.isMemoModalDirty === 'function' && window.isMemoModalDirty());
    return hasEditablePageContent() || hasSectionEditMode() || bookmarkUnsaved || workNoteUnsaved || messageTemplateUnsaved || mealCommitteeUnsaved || staffNoticeUnsaved || promoContactsUnsaved || complaintUnsaved || memoUnsaved;
  };

  window.clearUnsavedEditModes = () => {
    document.querySelectorAll('.editable-content[contenteditable="true"]').forEach(el => el.removeAttribute('contenteditable'));
    document.querySelectorAll('.fab-edit-btn.saving').forEach(btn => {
      btn.textContent = "수정";
      btn.classList.remove('saving');
    });
    if (typeof window.exitBookmarkEditMode === 'function') window.exitBookmarkEditMode();
    if (typeof window.exitWorkNoteEditMode === 'function') window.exitWorkNoteEditMode();
    if (typeof window.exitMessageTemplateEditMode === 'function') window.exitMessageTemplateEditMode();
    if (typeof window.exitMealCommitteeEditMode === 'function') window.exitMealCommitteeEditMode();
    if (typeof window.exitStaffNoticeEditMode === 'function') window.exitStaffNoticeEditMode();
    if (typeof window.exitPromoContactsEditMode === 'function') window.exitPromoContactsEditMode();
    if (typeof window.exitComplaintEditMode === 'function') window.exitComplaintEditMode();
    if (typeof window.exitMemoModalEditMode === 'function') window.exitMemoModalEditMode();
    document.querySelectorAll('.work-note-card.is-editing, .message-template-card.is-editing, .meal-committee-card.is-editing, #staff-notice.is-editing, #vendorNetworkPanel.is-editing, #promoContactPanel.is-editing, #complaints.is-editing').forEach(card => {
      card.classList.remove('is-editing');
    });
    document.querySelectorAll('#mealCommitteeEditSaveBtn, #workNoteEditSaveBtn, #messageTemplateEditSaveBtn, #promoContactsEditSaveBtn, #editBtnBookmarks').forEach(btn => {
      btn.textContent = "수정";
      btn.classList.remove('saving');
    });
  };

  const ensureUnsavedModal = () => {
    let modal = document.getElementById('unsavedModalOverlay');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'unsavedModalOverlay';
      modal.className = 'memo-modal-overlay unsaved-modal-overlay';
      modal.style.cssText = 'display:none;z-index:10000;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);align-items:center;justify-content:center;backdrop-filter:blur(4px);transition:opacity 0.2s;';
      modal.innerHTML = `
        <div class="memo-modal unsaved-modal">
          <button id="unsavedModalCloseBtn" class="unsaved-modal-close" type="button" aria-label="닫기">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
          <div class="unsaved-modal-body">
            <div class="unsaved-modal-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </div>
            <h3>저장하지 않은 내용</h3>
            <p>이 화면을 나가면 수정한 내용이<br>사라질 수 있습니다.</p>
            <div class="unsaved-modal-actions">
              <button id="unsavedModalConfirmBtn" class="unsaved-modal-confirm" type="button">저장하지 않고 나가기</button>
              <button id="unsavedModalCancelBtn" class="unsaved-modal-cancel" type="button">계속 작성하기</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    modal.classList.add('unsaved-modal-overlay');
    const panel = modal.querySelector('.memo-modal');
    if (panel) panel.classList.add('unsaved-modal');
    const body = modal.querySelector('.unsaved-modal-body') || panel?.querySelector(':scope > div:not(.memo-modal-header)');
    if (body) body.classList.add('unsaved-modal-body');
    const icon = modal.querySelector('.unsaved-modal-icon') || body?.querySelector(':scope > div:first-child');
    if (icon) icon.classList.add('unsaved-modal-icon');
    const actions = modal.querySelector('.unsaved-modal-actions') || body?.querySelector(':scope > div:last-child');
    if (actions) actions.classList.add('unsaved-modal-actions');
    const confirm = modal.querySelector('#unsavedModalConfirmBtn');
    const cancel = modal.querySelector('#unsavedModalCancelBtn');
    const close = modal.querySelector('#unsavedModalCloseBtn');
    if (confirm) confirm.classList.add('unsaved-modal-confirm');
    if (cancel) cancel.classList.add('unsaved-modal-cancel');
    if (close) close.classList.add('unsaved-modal-close');
    return modal;
  };

  const showUnsavedModal = targetHash => {
    const modal = ensureUnsavedModal();
    const closeBtn = modal.querySelector('#unsavedModalCloseBtn');
    const cancelBtn = modal.querySelector('#unsavedModalCancelBtn');
    const confirmBtn = modal.querySelector('#unsavedModalConfirmBtn');
    if (!closeBtn || !cancelBtn || !confirmBtn) return;

    const cleanupAndClose = () => {
      modal.style.opacity = '0';
      modal.style.pointerEvents = 'none';
      modal.classList.remove('active');
      window.setTimeout(() => { modal.style.display = 'none'; }, 180);
      closeBtn.removeEventListener('click', cleanupAndClose);
      cancelBtn.removeEventListener('click', cleanupAndClose);
      confirmBtn.removeEventListener('click', confirmNav);
    };

    const confirmNav = () => {
      if (typeof window.clearUnsavedEditModes === 'function') window.clearUnsavedEditModes();
      cleanupAndClose();
      window.location.hash = targetHash;
    };

    modal.style.display = 'flex';
    void modal.offsetWidth;
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
    modal.classList.add('active');
    closeBtn.addEventListener('click', cleanupAndClose);
    cancelBtn.addEventListener('click', cleanupAndClose);
    confirmBtn.addEventListener('click', confirmNav);
  };

  let lastAllowedHash = window.location.hash || '#home';
  let restoringBlockedHash = false;

  window.addEventListener('beforeunload', event => {
    if (!window.hasUnsavedChanges()) return;
    event.preventDefault();
    event.returnValue = '';
  });

  window.addEventListener('hashchange', () => {
    const targetHash = window.location.hash || '#home';
    if (restoringBlockedHash) {
      restoringBlockedHash = false;
      return;
    }
    if (!window.hasUnsavedChanges()) {
      lastAllowedHash = targetHash;
      return;
    }
    restoringBlockedHash = true;
    window.location.hash = lastAllowedHash;
    showUnsavedModal(targetHash);
  });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const targetHash = link.getAttribute('href');
    const currentHash = window.location.hash || '#home';
    if (!targetHash || targetHash === currentHash || !window.hasUnsavedChanges()) return;
    event.preventDefault();
    showUnsavedModal(targetHash);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupUnsavedNavigationGuard);
} else {
  setupUnsavedNavigationGuard();
}

const ANNUAL_SHEET_LINKS_KEY = "kkulkkoori_annual_sheet_links_v1";
const ANNUAL_SHEET_LINK_DEFAULTS = {
  allergy: "",
  milk: "https://docs.google.com/spreadsheets/d/1bRM1PMEMF8Ao87W8NnqHJ96TveR4VnFe4n28PSoqbuk/edit?ouid=114695235848074072880&usp=sheets_home&ths=true",
  parents: "https://docs.google.com/spreadsheets/d/1fuBRpc45q2dKf5oAsRzENVBFlpfDesOk0EegxtRsEY0/edit?gid=0#gid=0"
};

function readAnnualSheetLinks() {
  try {
    const saved = JSON.parse(localStorage.getItem(ANNUAL_SHEET_LINKS_KEY) || "{}");
    return { ...ANNUAL_SHEET_LINK_DEFAULTS, ...(saved && typeof saved === "object" ? saved : {}) };
  } catch (e) {
    return { ...ANNUAL_SHEET_LINK_DEFAULTS };
  }
}

function normalizeAnnualSheetUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function setupAnnualSheetLinks() {
  const card = document.getElementById("annualSheetLinks");
  if (!card) return;
  const desktopAnnualCard = document.querySelector("#annual .annual-desktop-card");
  if (desktopAnnualCard && desktopAnnualCard.nextElementSibling !== card) {
    desktopAnnualCard.insertAdjacentElement("afterend", card);
  }
  const status = document.getElementById("annualSheetLinkStatus");
  let links = readAnnualSheetLinks();

  const inlineTargets = {
    allergy: "알레르기 학생 조사",
    milk: "우유 수요 조사",
    parents: "학부모 봉사 모니터링 명단 취합 및 일정 편성"
  };

  const normalizeInlineTargetText = value => String(value || "")
    .replace(/[·,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const ensureInlineLinks = () => {
    document.querySelectorAll("#annual li").forEach(item => {
      const itemText = normalizeInlineTargetText(item.textContent);
      const key = Object.keys(inlineTargets).find(name => itemText.startsWith(inlineTargets[name]));
      if (!key) return;
      if (item.querySelector(`[data-annual-sheet-open="${key}"]`)) {
        if (!item.querySelector(`[data-annual-sheet-edit="${key}"]`)) {
          const editLink = document.createElement("a");
          editLink.className = "annual-inline-sheet-link annual-inline-sheet-edit";
          editLink.dataset.annualSheetEdit = key;
          editLink.href = "#annualSheetLinks";
          editLink.textContent = "링크 수정";
          item.append(" ", editLink);
        }
        return;
      }
      const link = document.createElement("a");
      link.className = "annual-inline-sheet-link";
      link.dataset.annualSheetOpen = key;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "스프레드시트";
      item.append(" ", link);
      const editLink = document.createElement("a");
      editLink.className = "annual-inline-sheet-link annual-inline-sheet-edit";
      editLink.dataset.annualSheetEdit = key;
      editLink.href = "#annualSheetLinks";
      editLink.textContent = "링크 수정";
      item.append(" ", editLink);
    });
  };

  const setStatus = message => {
    if (!status) return;
    status.textContent = message;
    window.clearTimeout(status._timer);
    status._timer = window.setTimeout(() => { status.textContent = ""; }, 1800);
  };

  const updateRow = row => {
    const key = row.dataset.annualSheet;
    const input = row.querySelector("input");
    const openLink = row.querySelector(".annual-sheet-open-btn");
    const value = normalizeAnnualSheetUrl(input ? input.value : links[key]);
    if (openLink) {
      openLink.href = value || "#";
      openLink.classList.toggle("is-disabled", !value);
      openLink.setAttribute("aria-disabled", value ? "false" : "true");
      openLink.tabIndex = value ? 0 : -1;
    }
    document.querySelectorAll(`[data-annual-sheet-open="${key}"]`).forEach(link => {
      link.href = value || "#";
      link.classList.toggle("is-disabled", !value);
      link.setAttribute("aria-disabled", value ? "false" : "true");
      link.tabIndex = value ? 0 : -1;
    });
  };

  const saveRow = row => {
    const key = row.dataset.annualSheet;
    const input = row.querySelector("input");
    const value = normalizeAnnualSheetUrl(input ? input.value : "");
    links[key] = value;
    if (input) input.value = value;
    try { localStorage.setItem(ANNUAL_SHEET_LINKS_KEY, JSON.stringify(links)); } catch (e) {}
    updateRow(row);
    row.classList.add("is-saved");
    window.setTimeout(() => row.classList.remove("is-saved"), 700);
    setStatus("스프레드시트 링크를 저장했습니다.");
  };

  ensureInlineLinks();
  const rows = [...card.querySelectorAll(".annual-sheet-link-row")];
  rows.forEach(row => {
    const key = row.dataset.annualSheet;
    const input = row.querySelector("input");
    const saveButton = row.querySelector(".annual-sheet-save-btn");
    const openLink = row.querySelector(".annual-sheet-open-btn");
    if (input) {
      input.value = links[key] || "";
      input.addEventListener("input", () => updateRow(row));
      input.addEventListener("keydown", event => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        saveRow(row);
      });
    }
    if (saveButton) saveButton.addEventListener("click", () => saveRow(row));
    if (openLink) {
      openLink.addEventListener("click", event => {
        if (openLink.classList.contains("is-disabled")) event.preventDefault();
      });
    }
    updateRow(row);
  });
  card.ownerDocument.querySelectorAll(".annual-inline-sheet-link").forEach(link => {
    link.addEventListener("click", event => {
      if (link.classList.contains("is-disabled")) event.preventDefault();
    });
  });
  card.ownerDocument.querySelectorAll(".annual-inline-sheet-edit").forEach(link => {
    link.addEventListener("click", () => {
      card.open = true;
      window.setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "start" }), 20);
    });
  });
  window.setTimeout(() => {
    ensureInlineLinks();
    rows.forEach(updateRow);
  }, 120);

  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== ANNUAL_SHEET_LINKS_KEY) return;
    links = readAnnualSheetLinks();
    rows.forEach(row => {
      const key = row.dataset.annualSheet;
      const input = row.querySelector("input");
      if (input) input.value = links[key] || "";
      updateRow(row);
    });
    setStatus("다른 기기의 최신 스프레드시트 링크를 불러왔습니다.");
  });

  const annualSection = document.getElementById("annual");
  if (annualSection) {
    new MutationObserver(() => {
      ensureInlineLinks();
      rows.forEach(updateRow);
    }).observe(annualSection, { childList: true, subtree: true });
  }
}

document.addEventListener("DOMContentLoaded", setupAnnualSheetLinks);


document.addEventListener('DOMContentLoaded', () => {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const drawerLinks = mobileDrawer ? mobileDrawer.querySelectorAll('.drawer-nav a') : [];
  const sidebar = document.getElementById("appSidebar");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const sidebarSearch = document.getElementById("sidebarSearch");
  const sidebarLinks = sidebar ? sidebar.querySelectorAll("a") : [];
  const logoLinks = document.querySelectorAll(".top .brand, .sidebar-logo-link");
  const mobileSidebarQuery = window.matchMedia("(max-width: 900px)");
  let sidebarTouchStartX = 0;
  let sidebarTouchStartY = 0;
  let sidebarOverlayHideTimer = 0;
  let sidebarFocusTimer = 0;

  function isSidebarOpen() {
    return Boolean(sidebar && sidebar.classList.contains("is-open"));
  }

  function isMemoModalOpen() {
    const memoModalOverlay = document.getElementById("memoModalOverlay");
    return Boolean(
      memoModalOverlay
      && (memoModalOverlay.classList.contains("active") || memoModalOverlay.style.display !== "none")
    );
  }

  function openDrawer() {
    if (mobileSidebarQuery.matches && isMemoModalOpen()) return;
    window.clearTimeout(sidebarOverlayHideTimer);
    document.body.classList.remove("sidebar-collapsed");
    if (sidebarOverlay && sidebarOverlay.hidden) {
      sidebarOverlay.hidden = false;
      // Establish the transparent state before starting the overlay fade.
      if (mobileSidebarQuery.matches) getComputedStyle(sidebarOverlay).opacity;
    }
    document.body.classList.add("sidebar-open");
    if (sidebar) sidebar.classList.add("is-open");
    if (sidebar) sidebar.setAttribute("aria-hidden", "false");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "true");
    if(mobileDrawer) mobileDrawer.classList.add('active');
    try { sessionStorage.setItem(SIDEBAR_OPEN_KEY, "1"); } catch(e) {}
    if (mobileSidebarQuery.matches && sidebarCloseBtn) {
      window.clearTimeout(sidebarFocusTimer);
      sidebarFocusTimer = window.setTimeout(() => {
        if (isSidebarOpen()) sidebarCloseBtn.focus({ preventScroll: true });
      }, 320);
    }
  }

  function closeDrawer(options = {}) {
    window.clearTimeout(sidebarFocusTimer);
    const restoreFocus = options.restoreFocus !== false;
    document.body.classList.remove("sidebar-open");
    if (sidebar) sidebar.classList.remove("is-open");
    if (sidebar && mobileSidebarQuery.matches) sidebar.setAttribute("aria-hidden", "true");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
    window.clearTimeout(sidebarOverlayHideTimer);
    sidebarOverlayHideTimer = window.setTimeout(() => {
      if (sidebarOverlay && !isSidebarOpen()) sidebarOverlay.hidden = true;
    }, 340);
    if (window.matchMedia("(min-width: 901px)").matches) {
      document.body.classList.add("sidebar-collapsed");
    }
    if(mobileDrawer) mobileDrawer.classList.remove('active');
    try { sessionStorage.setItem(SIDEBAR_OPEN_KEY, "0"); } catch(e) {}
    if (restoreFocus && mobileSidebarQuery.matches && mobileMenuBtn) {
      mobileMenuBtn.focus({ preventScroll: true });
    }
  }

  let shouldRestoreSidebar = false;

  if (shouldRestoreSidebar) {
    openDrawer();
  } else if (window.matchMedia("(min-width: 901px)").matches) {
    document.body.classList.add("sidebar-collapsed");
  } else if (sidebar) {
    sidebar.setAttribute("aria-hidden", "true");
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', openDrawer);
  }

  logoLinks.forEach(logoLink => {
    logoLink.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (mobileSidebarQuery.matches && logoLink.classList.contains("sidebar-logo-link")) {
        window.location.hash = "#home";
        closeDrawer({ restoreFocus: false });
        return;
      }
      if (!isSidebarOpen()) {
        openDrawer();
        return;
      }
      window.location.hash = "#home";
      if (mobileSidebarQuery.matches) closeDrawer();
    }, true);
  });

  if (closeDrawerBtn) {
    closeDrawerBtn.addEventListener('click', closeDrawer);
  }
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeDrawer);
  if (sidebarOverlay) sidebarOverlay.addEventListener("click", closeDrawer);

  document.addEventListener("touchstart", event => {
    if (!mobileSidebarQuery.matches || isMemoModalOpen() || event.touches.length !== 1) {
      sidebarTouchStartX = 0;
      sidebarTouchStartY = 0;
      return;
    }
    sidebarTouchStartX = event.touches[0].clientX;
    sidebarTouchStartY = event.touches[0].clientY;
  }, { passive: true });

  document.addEventListener("touchend", event => {
    if (
      !mobileSidebarQuery.matches
      || isMemoModalOpen()
      || !sidebarTouchStartX
      || event.changedTouches.length !== 1
    ) {
      sidebarTouchStartX = 0;
      sidebarTouchStartY = 0;
      return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - sidebarTouchStartX;
    const deltaY = touch.clientY - sidebarTouchStartY;
    sidebarTouchStartX = 0;
    sidebarTouchStartY = 0;
    if (Math.abs(deltaX) < 70 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return;
    if (deltaX > 0 && touch.clientX < window.innerWidth * 0.92) openDrawer();
    if (deltaX < 0 && isSidebarOpen()) closeDrawer();
  }, { passive: true });

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => closeDrawer({ restoreFocus: false }));
  });
  sidebarLinks.forEach(link => {
    link.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 900px)").matches) closeDrawer({ restoreFocus: false });
    });
  });
  buildSidebarToc();
  if (sidebar) {
    sidebar.addEventListener("click", event => {
      const link = event.target.closest("a[href]");
      if (link && window.matchMedia("(max-width: 900px)").matches) closeDrawer({ restoreFocus: false });
    });
  }
  document.addEventListener("keydown", event => {
    if (!mobileSidebarQuery.matches || !isSidebarOpen()) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key !== "Tab" || !sidebar) return;
    const focusable = [...sidebar.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(element => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  mobileSidebarQuery.addEventListener("change", event => {
    if (!sidebar) return;
    if (event.matches) {
      sidebar.setAttribute("aria-hidden", isSidebarOpen() ? "false" : "true");
      return;
    }
    sidebar.setAttribute("aria-hidden", "false");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
  setupSidebarSearch(sidebarSearch, closeDrawer);
  renderRecentPages();
});

const RECENT_PAGE_KEY = "kkulkkoori_recent_pages_v1";
const HIDDEN_RECENT_LABELS = new Set(["첫 출근 조회 및 인사말 정리", "상세 안내문"]);

function getPageLabel(hash) {
  const link = document.querySelector(`.sidebar-nav a[href="${hash}"], .desktop-nav a[href="${hash}"]`);
  if (link) return link.textContent.trim();
  const target = document.querySelector(hash);
  if (target && !target.classList.contains("page-section")) {
    const title = target.querySelector("h2, summary, h3");
    if (title) {
      const clone = title.cloneNode(true);
      clone.querySelectorAll(".num, button, .staff-notice-actions").forEach(element => element.remove());
      return clone.textContent.trim().replace(/\s+/g, " ");
    }
  }
  const title = document.querySelector(`${hash} .hero h1`);
  return title ? title.textContent.trim() : hash.replace("#", "");
}

function recordRecentPage(hash) {
  if (!hash || hash === "#home" || !document.querySelector(hash)) return;
  const item = { hash, label: getPageLabel(hash), time: Date.now() };
  if (HIDDEN_RECENT_LABELS.has(item.label)) return;
  let list = [];
  try { list = JSON.parse(localStorage.getItem(RECENT_PAGE_KEY) || "[]"); } catch(e) {}
  list = [item, ...list.filter(saved => saved.hash !== hash)]
    .filter(saved => !HIDDEN_RECENT_LABELS.has(saved.label))
    .slice(0, 18);
  try { localStorage.setItem(RECENT_PAGE_KEY, JSON.stringify(list)); } catch(e) {}
  renderRecentPages();
}

function renderRecentPages() {
  const wrap = document.getElementById("sidebarRecentList");
  if (!wrap) return;
  let list = [];
  try { list = JSON.parse(localStorage.getItem(RECENT_PAGE_KEY) || "[]"); } catch(e) {}
  const visible = list.filter(item => !HIDDEN_RECENT_LABELS.has(item.label)).slice(0, 3);
  wrap.innerHTML = visible.length ? "" : `<span class="sidebar-empty">최근 항목이 없습니다.</span>`;
  visible.forEach(item => {
    const a = document.createElement("a");
    a.href = item.hash;
    a.textContent = item.label;
    wrap.appendChild(a);
  });
}

function shouldHideSidebarTocItem(pageId, text, card) {
  return pageId === "home" && (Boolean(card && card.classList.contains("daily-kkul-card")) || text === "오늘의 꿀꿀이" || text === "꿀꿀이");
}

function ensureSidebarTargetId(selector, fallbackId) {
  const element = document.querySelector(selector);
  if (!element) return "";
  if (!element.id) element.id = fallbackId;
  return element.id;
}

function getSidebarCustomHeadings(groupName) {
  if (groupName === "schedule") {
    return [
      { id: ensureSidebarTargetId("#daily main section.card:nth-of-type(1)", "daily-item-1"), text: "하루 일정표" },
      { id: ensureSidebarTargetId("#daily main section.card:nth-of-type(2)", "daily-item-2"), text: "금요일 확인" },
      { id: ensureSidebarTargetId("#monthly main section.card:nth-of-type(1)", "monthly-item-1"), text: "한 달 일정표" },
      { id: ensureSidebarTargetId("#monthly main section.card:nth-of-type(2)", "monthly-item-2"), text: "학사일정" },
      { id: ensureSidebarTargetId("#annual main section.annual-desktop-card", "annual-item-2"), text: "연간 일정표" },
      { id: ensureSidebarTargetId("#annual main section.card:nth-of-type(3)", "annual-item-3"), text: "학기별 일정" }
    ].filter(item => item.id);
  }
  if (groupName === "vendors") {
    return [
      { id: "vendorNetworkPanel", text: "업체 연락망" },
      { id: "promoContactPanel", text: "홍보업체 · 전자단가" }
    ].filter(item => document.getElementById(item.id));
  }
  return null;
}

function buildSidebarToc() {
  const nav = document.getElementById("sidebarNav");
  if (!nav || nav.dataset.ready) return;
  const links = [...nav.querySelectorAll(":scope > a")];
  links.forEach(link => {
    const pageId = link.dataset.page;
    const customGroup = link.dataset.tocGroup;
    const section = document.getElementById(pageId);
    const group = document.createElement("div");
    group.className = "sidebar-nav-group";
    group.appendChild(link);
    const headings = getSidebarCustomHeadings(customGroup) || (pageId === "today-menu"
      ? [
        { id: "todayMenuCooking", text: "조리방법 조회" },
        { id: "mealCommittee", text: "학교급식소위원회" },
        { id: "workNotes", text: "생각서랍" },
        { id: "messageTemplates", text: "문자내용 정리" },
        { id: "nutritionQuizHub", text: "오늘의 영양 퀴즈" },
        { href: "school-lunch-tv.html?v=20260909_009", text: "급식TV", newTab: true }
      ].filter(item => item.href || document.getElementById(item.id))
      : pageId === "complaints" ? []
      : section ? [...section.querySelectorAll(":scope main section.card h2, :scope main section.card summary")]
      .map((heading, index) => {
        if (heading.closest("#staffNoticeList")) return null;
        const card = heading.closest("section.card");
        if (!card) return null;
        if (!card.id) card.id = `${pageId}-item-${index + 1}`;
        const clone = heading.cloneNode(true);
        clone.querySelectorAll(".num, button, .staff-notice-actions").forEach(element => element.remove());
        const text = clone.textContent.trim().replace(/\s+/g, " ");
        return { id: card.id, text, card };
      })
      .filter(item => item && item.text && !shouldHideSidebarTocItem(pageId, item.text, item.card))
      .filter((item, index, items) => {
        const duplicateItems = items.filter(candidate => candidate.text === item.text);
        const preferredIndex = duplicateItems.some(candidate => candidate.card.classList.contains("annual-desktop-card"))
          ? items.findIndex(candidate => candidate.text === item.text && candidate.card.classList.contains("annual-desktop-card"))
          : items.findIndex(candidate => candidate.text === item.text);
        return index === preferredIndex;
      }) : []);
    if (headings.length) {
      const sub = document.createElement("div");
      sub.className = "sidebar-subnav";
      headings.forEach(item => {
        const a = document.createElement("a");
        a.href = item.href || `#${item.id}`;
        a.textContent = item.text;
        if (item.newTab) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        sub.appendChild(a);
      });
      group.appendChild(sub);
    }
    nav.appendChild(group);
  });
  nav.dataset.ready = "true";
}

let siteSearchIndexCache = null;
let siteSearchIndexBuiltAt = 0;

function normalizeSiteSearchText(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐‒–—―-]/g, "-")
    .replace(/[^\p{L}\p{N}\s@./:#?&=+\-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSiteSearchCompactText(value) {
  return normalizeSiteSearchText(value).replace(/[\s\-./:#?&=+]/g, "");
}

function getSiteSearchPhoneText(value) {
  return String(value || "").replace(/\D/g, "");
}

function getCleanHeadingText(element) {
  if (!element) return "";
  const clone = element.cloneNode(true);
  clone.querySelectorAll(".num, button, svg, input, select, textarea, script, style").forEach(node => node.remove());
  return clone.textContent.trim().replace(/\s+/g, " ");
}

function getSiteSearchPageLabel(section) {
  const labels = {
    home: "홈",
    daily: "하루 일정",
    monthly: "한 달 일정",
    annual: "연간 일정",
    "today-menu": "급식노트",
    complaints: "급식 소통·교육",
    bookmarks: "북마크",
    "promo-contacts": "업체 연락처",
    staff: "조리종사원"
  };
  return labels[section && section.id] || getCleanHeadingText(section && section.querySelector(".hero h1")) || (section && section.id) || "포털";
}

function escapeSiteSearchHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[char]));
}

function getSiteSearchSnippet(text, query, maxLength = 92) {
  const source = String(text || "").replace(/\s+/g, " ").trim();
  if (!source) return "";
  const plainQuery = String(query || "").trim();
  const lower = source.toLowerCase();
  const index = plainQuery ? lower.indexOf(plainQuery.toLowerCase()) : -1;
  const start = index > 28 ? Math.max(0, index - 28) : 0;
  const snippet = source.slice(start, start + maxLength).trim();
  return `${start > 0 ? "…" : ""}${snippet}${start + maxLength < source.length ? "…" : ""}`;
}

function highlightSiteSearchMatch(text, query) {
  const escaped = escapeSiteSearchHtml(text);
  const rawQuery = String(query || "").trim();
  if (!rawQuery) return escaped;
  const terms = rawQuery.split(/\s+/).map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean);
  if (!terms.length) return escaped;
  return escaped.replace(new RegExp(`(${terms.join("|")})`, "gi"), "<mark>$1</mark>");
}

function invalidateSiteSearchIndex() {
  siteSearchIndexCache = null;
  siteSearchIndexBuiltAt = 0;
  try {
    window.dispatchEvent(new CustomEvent("kknutrition:site-search-index-invalidated"));
  } catch(e) {}
}

function makeSiteSearchEntry(entry) {
  const title = String(entry.title || "").replace(/\s+/g, " ").trim();
  const context = String(entry.context || "").replace(/\s+/g, " ").trim();
  const group = String(entry.group || "포털").replace(/\s+/g, " ").trim();
  const haystackSource = `${title} ${context} ${group}`;
  return {
    href: entry.href || "#home",
    targetId: entry.targetId || String(entry.href || "#home").replace(/^#/, ""),
    title,
    context,
    group,
    source: entry.source || "dom",
    haystack: normalizeSiteSearchText(haystackSource),
    compactHaystack: getSiteSearchCompactText(haystackSource),
    phoneHaystack: getSiteSearchPhoneText(haystackSource)
  };
}

function collectSiteSearchStorageEntries(pushEntry) {
  const safeStorageSources = [
    { key: "kknutrition_memo", group: "메모장", href: "#homeMemoCard" },
    { key: "kkulkkoori_work_notes_v1", group: "생각서랍", href: "#workNotes" },
    { key: "kkulkkoori_message_templates_v1", group: "문자내용 정리", href: "#messageTemplates" },
    { key: "kkulkkoori_complaint_records_v1", group: "급식 소통·교육", href: "#complaints" },
    { key: "cookingMethodUploadedData_v5", group: "조리방법 자료", href: "#todayMenuCooking" },
    { key: "kkulkkoori_cheongsu_recipes_v3", group: "급식노트", href: "#today-menu" },
    { key: "kkulkkoori_academic_events_v1", group: "학사일정", href: "#monthly-item-2" },
    { key: "kkulkkoori_annual_sheet_links_v1", group: "연간 일정", href: "#annual" },
    { key: "kkulkkoori_vendor_network_v1", group: "업체 연락망", href: "#vendorNetworkPanel" },
    { key: "kkulkkoori_promo_contacts_v1", group: "홍보업체 · 전자단가", href: "#promoContactPanel" },
    { key: "kkulkkoori_staff_notices_v1", group: "조리종사원 전달사항", href: "#staff-notice" },
    { key: "kknutrition_bookmarks_v4", group: "북마크", href: "#bookmarks" },
    { key: "kkulkkoori_service_sheet_link", group: "조리종사원", href: "#service-sheet" }
  ];
  const blockedFieldPattern = /(password|token|auth|api.?key|secret|credential|firebase|github)/i;

  function flattenValue(value, parts = [], depth = 0) {
    if (value == null || depth > 4) return parts;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      const text = String(value).trim();
      if (text) parts.push(text);
      return parts;
    }
    if (Array.isArray(value)) {
      value.forEach(item => flattenValue(item, parts, depth + 1));
      return parts;
    }
    if (typeof value === "object") {
      Object.entries(value).forEach(([key, item]) => {
        if (blockedFieldPattern.test(key)) return;
        flattenValue(item, parts, depth + 1);
      });
    }
    return parts;
  }

  safeStorageSources.forEach(source => {
    let raw = "";
    try {
      raw = localStorage.getItem(source.key) || "";
    } catch(e) {}
    if (!raw) return;
    let parsed = raw;
    try {
      parsed = JSON.parse(raw);
    } catch(e) {}
    const items = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.items) ? parsed.items : null;
    if (items) {
      items.forEach((item, index) => {
        const text = flattenValue(item).join(" ");
        if (!text) return;
        const title = String(item.title || item.name || item.company || item.school || item.date || `${source.group} ${index + 1}`).trim();
        pushEntry({
          href: source.href,
          title,
          context: text,
          group: source.group,
          source: "storage"
        });
      });
      return;
    }
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      Object.entries(parsed).forEach(([key, value]) => {
        if (blockedFieldPattern.test(key)) return;
        const text = flattenValue(value).join(" ");
        if (!text) return;
        pushEntry({
          href: source.href,
          title: key,
          context: text,
          group: source.group,
          source: "storage"
        });
      });
      return;
    }
    const text = String(parsed || "").trim();
    if (text) {
      pushEntry({
        href: source.href,
        title: source.group,
        context: text,
        group: source.group,
        source: "storage"
      });
    }
  });
}

function buildSiteSearchIndex(options = {}) {
  if (!options.force && siteSearchIndexCache) return siteSearchIndexCache;

  const entries = [];
  const seen = new Set();
  const pushEntry = (entry) => {
    const normalized = makeSiteSearchEntry(entry);
    if (!normalized.href || !normalized.title) return;
    const key = `${normalized.href}|${normalized.group}|${normalized.title}|${normalized.context.slice(0, 80)}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push(normalized);
  };

  document.querySelectorAll(".sidebar-nav a, .sidebar-subnav a, .desktop-nav a, .drawer-nav a").forEach(link => {
    pushEntry({
      href: link.getAttribute("href"),
      title: link.textContent.trim(),
      group: "메뉴"
    });
  });

  document.querySelectorAll(".page-section").forEach(section => {
    const pageTitle = getSiteSearchPageLabel(section);
    const pageSubtitle = getCleanHeadingText(section.querySelector(".hero .subtitle"));
    pushEntry({
      href: `#${section.id}`,
      title: pageTitle,
      context: pageSubtitle,
      group: "페이지"
    });

    section.querySelectorAll("section.card, details.card, article.card, .bookmark-card, .work-note-toc-item, .message-template-item, .complaint-card, .vendor-accordion-card, .promo-contact-card").forEach((card, index) => {
      if (card.closest("#auth-screen")) return;
      const heading = card.querySelector("h2, summary, h3, strong, .work-note-toc-title, .message-template-title, .complaint-card-title, .bookmark-title");
      const title = getCleanHeadingText(heading);
      if (!title) return;
      if (!card.id) card.id = `${section.id}-search-${index + 1}`;
      const bodyText = card.textContent.trim().replace(/\s+/g, " ").slice(0, 420);
      pushEntry({
        href: `#${card.id}`,
        targetId: card.id,
        title,
        context: bodyText,
        group: pageTitle
      });
    });
  });

  collectSiteSearchStorageEntries(pushEntry);
  siteSearchIndexCache = entries;
  siteSearchIndexBuiltAt = Date.now();
  return entries;
}

function doesSiteSearchEntryMatch(entry, query) {
  if (!query.normalized) return false;
  if (entry.haystack.includes(query.normalized)) return true;
  if (query.compact && entry.compactHaystack.includes(query.compact)) return true;
  return Boolean(query.phone && query.phone.length >= 3 && entry.phoneHaystack.includes(query.phone));
}

function rankSiteSearchEntry(entry, query) {
  const title = normalizeSiteSearchText(entry.title);
  const group = normalizeSiteSearchText(entry.group);
  if (title === query.normalized) return 0;
  if (title.includes(query.normalized)) return 10;
  if (group.includes(query.normalized)) return 20;
  if (entry.haystack.includes(query.normalized)) return 30;
  if (query.compact && entry.compactHaystack.includes(query.compact)) return 40;
  if (query.phone && entry.phoneHaystack.includes(query.phone)) return 45;
  return 80;
}

function getSiteSearchQuery(value) {
  const normalized = normalizeSiteSearchText(value);
  return {
    raw: String(value || "").trim(),
    normalized,
    compact: getSiteSearchCompactText(value),
    phone: getSiteSearchPhoneText(value)
  };
}

function performSiteSearch(value, options = {}) {
  const query = getSiteSearchQuery(value);
  if (!query.normalized) return [];
  return buildSiteSearchIndex(options)
    .filter(entry => doesSiteSearchEntryMatch(entry, query))
    .sort((a, b) => rankSiteSearchEntry(a, query) - rankSiteSearchEntry(b, query) || a.title.length - b.title.length)
    .slice(0, options.limit || 50);
}

function highlightSiteSearchTarget(target) {
  if (!target) return;
  target.classList.remove("site-search-jump-highlight");
  void target.offsetWidth;
  target.classList.add("site-search-jump-highlight");
  window.setTimeout(() => target.classList.remove("site-search-jump-highlight"), 1600);
}

function closeSiteSearchMobileChrome() {
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const sidebarCloseBtn = document.getElementById("sidebarCloseBtn");
  if (document.body.classList.contains("mobile-drawer-open") && closeDrawerBtn) closeDrawerBtn.click();
  if (document.body.classList.contains("sidebar-open") && sidebarCloseBtn) sidebarCloseBtn.click();
}

function goToSiteSearchEntry(entry) {
  if (!entry || !entry.href) return;
  closeSiteSearchMobileChrome();
  const hash = entry.href.startsWith("#") ? entry.href : `#${entry.href}`;
  const scrollToTarget = () => {
    const target = document.getElementById(entry.targetId) || document.querySelector(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    highlightSiteSearchTarget(target);
  };
  if (window.location.hash !== hash) {
    window.location.hash = hash;
  } else if (typeof updateTabs === "function") {
    updateTabs();
  }
  window.setTimeout(scrollToTarget, 140);
  window.setTimeout(scrollToTarget, 420);
}

function setupSidebarSearch(sidebarSearch, closeDrawer) {
  if (!sidebarSearch) return;
  sidebarSearch.placeholder = "사이트 검색";

  const wrap = sidebarSearch.closest(".sidebar-search-wrap");
  const results = document.createElement("div");
  results.className = "sidebar-search-results";
  results.hidden = true;
  results.setAttribute("aria-live", "polite");
  if (wrap) wrap.insertAdjacentElement("afterend", results);

  const navGroups = () => document.querySelectorAll(".sidebar-nav-group");

  const renderResults = () => {
    const query = normalizeSiteSearchText(sidebarSearch.value);
    results.innerHTML = "";
    results.hidden = !query;
    navGroups().forEach(group => {
      const text = normalizeSiteSearchText(group.textContent);
      group.hidden = Boolean(query) && !text.includes(query);
    });
    if (!query) return [];

    const matches = performSiteSearch(sidebarSearch.value, { limit: 8 });

    if (!matches.length) {
      results.innerHTML = `<div class="sidebar-search-empty">검색 결과가 없습니다.</div>`;
      return [];
    }

    matches.forEach(item => {
      const link = document.createElement("a");
      link.href = item.href;
      link.className = "sidebar-search-result";
      link.innerHTML = `<span class="sidebar-search-result-title"></span><span class="sidebar-search-result-meta"></span>`;
      link.querySelector(".sidebar-search-result-title").textContent = item.title;
      link.querySelector(".sidebar-search-result-meta").textContent = item.group;
      link.addEventListener("click", () => {
        goToSiteSearchEntry(item);
        sidebarSearch.value = "";
        renderResults();
        if (window.matchMedia("(max-width: 900px)").matches) closeDrawer();
      });
      results.appendChild(link);
    });
    return matches;
  };

  sidebarSearch.addEventListener("input", renderResults);
  sidebarSearch.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    const [first] = renderResults();
    if (!first) return;
    event.preventDefault();
    goToSiteSearchEntry(first);
    sidebarSearch.value = "";
    renderResults();
    if (window.matchMedia("(max-width: 900px)").matches) closeDrawer();
  });
}

function setupHomeGlobalSearch() {
  const input = document.getElementById("homeGlobalSearchInput");
  const clearBtn = document.getElementById("homeGlobalSearchClear");
  const results = document.getElementById("homeGlobalSearchResults");
  if (!input || !clearBtn || !results) return;

  let activeIndex = -1;
  let currentMatches = [];
  let showAll = false;
  let renderTimer = 0;

  const syncClearButton = () => {
    clearBtn.hidden = !getSiteSearchQuery(input.value).raw;
  };

  const closeResults = () => {
    results.hidden = true;
    results.innerHTML = "";
    activeIndex = -1;
    input.setAttribute("aria-expanded", "false");
  };

  const setActiveIndex = index => {
    activeIndex = index;
    results.querySelectorAll(".home-search-result").forEach((item, itemIndex) => {
      const selected = itemIndex === activeIndex;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) item.scrollIntoView({ block: "nearest" });
    });
  };

  const render = () => {
    const query = getSiteSearchQuery(input.value);
    syncClearButton();
    input.setAttribute("aria-expanded", query.raw ? "true" : "false");
    results.innerHTML = "";
    showAll = showAll && Boolean(query.raw);
    if (!query.normalized) {
      closeResults();
      return;
    }

    currentMatches = performSiteSearch(input.value, { limit: showAll ? 30 : 11 });
    results.hidden = false;

    if (!currentMatches.length) {
      results.innerHTML = `<div class="home-search-empty">검색 결과가 없습니다. 다른 검색어로 찾아보세요.</div>`;
      activeIndex = -1;
      return;
    }

    const visibleMatches = showAll ? currentMatches.slice(0, 30) : currentMatches.slice(0, 10);
    visibleMatches.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "home-search-result";
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", "false");
      const snippet = getSiteSearchSnippet(item.context || item.title, query.raw);
      button.innerHTML = `
        <span class="home-search-result__group">${highlightSiteSearchMatch(item.group, query.raw)}</span>
        <strong class="home-search-result__title">${highlightSiteSearchMatch(item.title, query.raw)}</strong>
        <span class="home-search-result__snippet">${highlightSiteSearchMatch(snippet || item.context || item.title, query.raw)}</span>
      `;
      button.addEventListener("mouseenter", () => setActiveIndex(index));
      button.addEventListener("click", () => {
        goToSiteSearchEntry(item);
        closeResults();
      });
      results.appendChild(button);
    });

    if (!showAll && currentMatches.length > 10) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "home-search-more";
      more.textContent = "검색 결과 더보기";
      more.addEventListener("click", () => {
        showAll = true;
        render();
      });
      results.appendChild(more);
    }
    setActiveIndex(Math.min(Math.max(activeIndex, -1), visibleMatches.length - 1));
  };

  const scheduleRender = () => {
    window.clearTimeout(renderTimer);
    renderTimer = window.setTimeout(render, 80);
  };

  input.addEventListener("input", () => {
    activeIndex = -1;
    showAll = false;
    syncClearButton();
    scheduleRender();
  });
  input.addEventListener("focus", () => {
    if (input.value.trim()) render();
  });
  input.addEventListener("keydown", event => {
    const resultButtons = [...results.querySelectorAll(".home-search-result")];
    if (event.key === "Escape") {
      closeResults();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!resultButtons.length) render();
      setActiveIndex(Math.min(activeIndex + 1, Math.max(resultButtons.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(Math.max(activeIndex - 1, 0));
      return;
    }
    if (event.key === "Enter") {
      const target = currentMatches[activeIndex >= 0 ? activeIndex : 0];
      if (!target) return;
      event.preventDefault();
      goToSiteSearchEntry(target);
      closeResults();
    }
  });
  clearBtn.addEventListener("click", event => {
    event.preventDefault();
    input.value = "";
    closeResults();
    syncClearButton();
    input.focus();
  });
  document.addEventListener("click", event => {
    if (event.target === input || results.contains(event.target) || clearBtn.contains(event.target)) return;
    closeResults();
  });
  document.addEventListener("keydown", event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    input.focus();
    input.select();
    render();
  });
  window.addEventListener("kknutrition:site-search-index-invalidated", () => {
    if (input.value.trim()) render();
  });
  syncClearButton();
}

window.addEventListener("kknutrition:local-data-changed", invalidateSiteSearchIndex);
window.addEventListener("kknutrition:cloud-data-applied", () => {
  window.setTimeout(invalidateSiteSearchIndex, 80);
});
window.addEventListener("storage", invalidateSiteSearchIndex);
document.addEventListener("DOMContentLoaded", () => {
  setupHomeGlobalSearch();
});

// Promo contacts table
const VENDOR_NETWORK_KEY = "kkulkkoori_vendor_network_v1";
const VENDOR_NETWORK_USAGE_KEY = "kkulkkoori_vendor_contact_usage_v1";
const VENDOR_FREQUENT_LIMIT = 4;
const VENDOR_GROUPS_KEY = "kkulkkoori_vendor_groups_v1";
const VENDOR_GROUPS_DEFAULT = ["농산물", "축산물", "수산물", "공산품", "우유", "소모품", "기타"];
const VENDOR_NETWORK_DEFAULT = [
  { group: "공산", company: "", phone: "", email: "" },
  { group: "농산", company: "", phone: "", email: "" },
  { group: "수산", company: "", phone: "", email: "" },
  { group: "축산", company: "", phone: "", email: "" },
  { group: "김치", company: "", phone: "", email: "" },
  { group: "쌀", company: "", phone: "", email: "" }
];
const PROMO_CONTACTS_KEY = "kkulkkoori_promo_contacts_v1";
const PROMO_CONTACT_USAGE_KEY = "kkulkkoori_promo_contact_usage_v1";
const PROMO_CONTACTS_DEFAULT = [
  { company: "아미", phone: "123-456-789", link: "", memo: "큐알코드(9-11월단가표)" },
  { company: "오뚜기", phone: "010-1234-5678", link: "", memo: "" },
  { company: "이우스", phone: "010-4568-5125", link: "", memo: "" },
  { company: "자담선", phone: "123-456-7990", link: "", memo: "" },
  { company: "청정원", phone: "", link: "gongyou.jungone.com/home.sf", memo: "" },
  { company: "풀무원", phone: "", link: "pulstory.pulmuone.com/", memo: "" },
  { company: "하이포크", phone: "010-1000-2000", link: "", memo: "" },
  { company: "한결", phone: "", link: "", memo: "" },
  { company: "cj 제당", phone: "010-40000-10000", link: "", memo: "" }
];

function normalizePromoContact(row) {
  return {
    company: String(row && row.company || ""),
    phone: String(row && row.phone || ""),
    link: String(row && row.link || ""),
    memo: String(row && row.memo || "")
  };
}

function normalizeVendorNetwork(row) {
  return {
    group: String(row && row.group || ""),
    company: String(row && row.company || ""),
    phone: String(row && row.phone || ""),
    email: String(row && row.email || "")
  };
}

function readVendorNetwork() {
  try {
    const parsed = JSON.parse(localStorage.getItem(VENDOR_NETWORK_KEY) || "null");
    if (Array.isArray(parsed)) return parsed.map(normalizeVendorNetwork);
  } catch(e) {}
  return VENDOR_NETWORK_DEFAULT.map(normalizeVendorNetwork);
}

function saveVendorNetwork(rows, options = {}) {
  try {
    const value = JSON.stringify(rows.map(normalizeVendorNetwork));
    localStorage.setItem(VENDOR_NETWORK_KEY, value);
    if (options.sync !== false) notifyNoteDataChanged(VENDOR_NETWORK_KEY, value);
  } catch(e) {}
}

function getVendorUsageKey(row) {
  const group = String(row && row.group || "").trim().toLowerCase();
  const company = String(row && row.company || "").trim().toLowerCase();
  if (company) return `${group}|${company}`;
  const phone = String(row && row.phone || "").trim().toLowerCase();
  const email = String(row && row.email || "").trim().toLowerCase();
  return `${group}|${phone}|${email}`;
}

function readVendorNetworkUsage() {
  try {
    const parsed = JSON.parse(localStorage.getItem(VENDOR_NETWORK_USAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch(e) {}
  return {};
}

function saveVendorNetworkUsage(usage) {
  try {
    const value = JSON.stringify(usage || {});
    localStorage.setItem(VENDOR_NETWORK_USAGE_KEY, value);
    notifyNoteDataChanged(VENDOR_NETWORK_USAGE_KEY, value);
  } catch(e) {}
}

function recordVendorNetworkUse(row) {
  const key = getVendorUsageKey(row);
  if (!key) return;
  const usage = readVendorNetworkUsage();
  const entry = usage[key] && typeof usage[key] === "object" ? usage[key] : {};
  usage[key] = {
    company: String(row && row.company || "").trim(),
    count: Math.min((Number(entry.count) || 0) + 1, 9999),
    lastUsedAt: Date.now()
  };
  saveVendorNetworkUsage(usage);
}

function readPromoContacts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROMO_CONTACTS_KEY) || "null");
    if (Array.isArray(parsed)) return parsed.map(normalizePromoContact);
  } catch(e) {}
  return PROMO_CONTACTS_DEFAULT.map(normalizePromoContact);
}

function savePromoContacts(rows, options = {}) {
  try {
    const value = JSON.stringify(rows.map(normalizePromoContact));
    localStorage.setItem(PROMO_CONTACTS_KEY, value);
    if (options.sync !== false) notifyNoteDataChanged(PROMO_CONTACTS_KEY, value);
  } catch(e) {}
}

function getPromoUsageKey(row) {
  return String(row && row.company || "").trim().toLowerCase();
}

function readPromoContactUsage() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROMO_CONTACT_USAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch(e) {}
  return {};
}

function savePromoContactUsage(usage) {
  try {
    const value = JSON.stringify(usage || {});
    localStorage.setItem(PROMO_CONTACT_USAGE_KEY, value);
    notifyNoteDataChanged(PROMO_CONTACT_USAGE_KEY, value);
  } catch(e) {}
}

function recordPromoContactUse(row) {
  const key = getPromoUsageKey(row);
  if (!key) return;
  const usage = readPromoContactUsage();
  const entry = usage[key] && typeof usage[key] === "object" ? usage[key] : {};
  usage[key] = {
    company: String(row.company || "").trim(),
    count: Math.min((Number(entry.count) || 0) + 1, 9999),
    lastUsedAt: Date.now()
  };
  savePromoContactUsage(usage);
}

function copyTextValue(text, statusEl) {
  const value = String(text || "").trim();
  if (!value) {
    if (statusEl) statusEl.textContent = "복사할 내용이 없습니다.";
    return;
  }
  const done = () => {
    if (statusEl) {
      statusEl.textContent = "복사했습니다: " + value;
      window.clearTimeout(statusEl._timer);
      statusEl._timer = window.setTimeout(() => { statusEl.textContent = ""; }, 1800);
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(done).catch(() => fallbackCopyText(value, done));
  } else {
    fallbackCopyText(value, done);
  }
}

function openPhoneDialer(phone, statusEl) {
  const displayPhone = String(phone || "").trim();
  const dialPhone = displayPhone.replace(/[^\d+*#,;]/g, "");
  if (!dialPhone) {
    if (statusEl) statusEl.textContent = "전화할 연락처가 없습니다.";
    return false;
  }
  if (statusEl) statusEl.textContent = "전화 앱을 엽니다: " + displayPhone;
  window.location.href = `tel:${dialPhone}`;
  return true;
}

function fallbackCopyText(value, done) {
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  try { document.execCommand("copy"); } catch(e) {}
  document.body.removeChild(area);
  done();
}

function withUrlProtocol(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : "https://" + value;
}

document.addEventListener("DOMContentLoaded", () => {
  const tableBody = document.getElementById("promoContactTableBody");
  const vendorBody = document.getElementById("vendorNetworkTableBody");
  const promoEditBtn = document.getElementById("promoContactsEditSaveBtn");
  if ((!tableBody && !vendorBody) || !promoEditBtn) return;

  const addBtn = document.getElementById("promoAddRowBtn");
  const vendorAddBtn = document.getElementById("vendorNetworkAddRowBtn");
  const vendorCategoryManageBtn = document.getElementById("vendorCategoryManageBtn");
  const vendorCategoryManager = document.getElementById("vendorCategoryManager");
  const vendorCategoryAddBtn = document.getElementById("vendorCategoryAddBtn");
  const vendorCategoryList = document.getElementById("vendorCategoryList");
  const vendorFullscreenBtn = document.getElementById("vendorNetworkFullscreenBtn");
  const vendorAccordion = document.getElementById("vendorNetworkAccordion");
  const fullscreenBtn = document.getElementById("promoFullscreenBtn");
  const promoMobileList = document.getElementById("promoMobileList");
  const vendorPanel = document.getElementById("vendorNetworkPanel");
  const panel = document.getElementById("promoContactPanel");
  const emptyState = document.getElementById("promoEmptyState");
  const statusEl = document.getElementById("promoContactStatus");
  let rows = readPromoContacts();
  let vendorRows = readVendorNetwork();
  let vendorGroups = readVendorGroups();
  const openVendorGroups = new Set();
  let promoEditMode = false;
  let promoDirty = false;

  function markPromoDirty() {
    promoDirty = true;
  }

  function setPromoStatus(message) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    window.clearTimeout(statusEl._timer);
    if (message) statusEl._timer = window.setTimeout(() => { statusEl.textContent = ""; }, 1800);
  }

  async function savePromoEditingData() {
    setPromoStatus("\uC800\uC7A5 \uC911\uC785\uB2C8\uB2E4...");
    saveVendorGroups(vendorGroups, { sync: false });
    saveVendorNetwork(vendorRows, { sync: false });
    savePromoContacts(rows, { sync: false });
    if (window.KKNutritionCloudSync && typeof window.KKNutritionCloudSync.saveKey === "function") {
      const savedAt = Date.now();
      try {
        await Promise.all([
          window.KKNutritionCloudSync.saveKey(VENDOR_GROUPS_KEY, localStorage.getItem(VENDOR_GROUPS_KEY) || "", savedAt, false),
          window.KKNutritionCloudSync.saveKey(VENDOR_NETWORK_KEY, localStorage.getItem(VENDOR_NETWORK_KEY) || "", savedAt, false),
          window.KKNutritionCloudSync.saveKey(PROMO_CONTACTS_KEY, localStorage.getItem(PROMO_CONTACTS_KEY) || "", savedAt, false)
        ]);
      } catch (error) {
        console.error("Promo contacts save failed:", error);
        promoDirty = true;
        setPromoStatus("\uC800\uC7A5\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4. \uC778\uD130\uB137 \uC5F0\uACB0\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        return;
      }
    }
    promoDirty = false;
    setPromoStatus("\uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4.");
  }

  function syncPromoEditControls() {
    if (vendorPanel) vendorPanel.classList.toggle("is-editing", promoEditMode);
    if (panel) panel.classList.toggle("is-editing", promoEditMode);
    promoEditBtn.textContent = promoEditMode ? "\uC800\uC7A5" : "\uC218\uC815";
    promoEditBtn.classList.toggle("saving", promoEditMode);
    [addBtn, vendorAddBtn, vendorCategoryManageBtn, vendorCategoryAddBtn].forEach(button => {
      if (!button) return;
      button.style.display = promoEditMode ? "" : "none";
      button.disabled = !promoEditMode;
    });
    document.querySelectorAll("#vendorNetworkPanel .promo-cell-input, #promoContactPanel .promo-cell-input").forEach(input => {
      input.disabled = !promoEditMode;
    });
    document.querySelectorAll("#vendorNetworkPanel .promo-delete-btn, #promoContactPanel .promo-delete-btn, #vendorNetworkPanel .vendor-category-delete-btn").forEach(button => {
      button.style.display = promoEditMode ? "" : "none";
      button.disabled = !promoEditMode;
    });
    if (vendorCategoryManager && !promoEditMode) {
      vendorCategoryManager.hidden = true;
      if (vendorCategoryManageBtn) vendorCategoryManageBtn.setAttribute("aria-expanded", "false");
    }
  }
  window.isPromoContactsEditMode = () => promoEditMode;
  window.exitPromoContactsEditMode = () => {
    if (!promoEditMode && !promoDirty) return;
    promoEditMode = false;
    promoDirty = false;
    rows = readPromoContacts();
    vendorRows = readVendorNetwork();
    vendorGroups = readVendorGroups();
    renderVendorCategoryManager();
    renderVendorNetwork();
    renderPromoContacts();
    syncPromoEditControls();
    setPromoStatus("");
  };

  function getVendorGroupLabel(value) {
    const group = String(value || "").trim();
    if (group && vendorGroups.includes(group)) return group;
    const fallback = vendorGroups.includes("기타") ? "기타" : (vendorGroups[0] || "기타");
    if (!group) return fallback;
    if (/농|채소|과일|쌀|김치/.test(group)) return vendorGroups.includes("농산물") ? "농산물" : fallback;
    if (/우유|유제품|요구르트|치즈/.test(group)) return vendorGroups.includes("우유") ? "우유" : fallback;
    if (/축|육|고기|돈|계육|닭|달걀|계란/.test(group)) return vendorGroups.includes("축산물") ? "축산물" : fallback;
    if (/수|생선|해산|어패|건어/.test(group)) return vendorGroups.includes("수산물") ? "수산물" : fallback;
    if (/공|가공|냉동|양념|소스|김|떡|면|빵/.test(group)) return vendorGroups.includes("공산품") ? "공산품" : fallback;
    if (/소모|세제|장갑|위생|용품|비품/.test(group)) return vendorGroups.includes("소모품") ? "소모품" : fallback;
    return fallback;
  }

  function getPreferredVendorAddGroup() {
    return Array.from(openVendorGroups).find(group => vendorGroups.includes(group)) || vendorGroups[0] || "기타";
  }

  function makeUniqueVendorGroupName(base) {
    const clean = String(base || "새 카테고리").trim() || "새 카테고리";
    if (!vendorGroups.includes(clean)) return clean;
    let index = 2;
    while (vendorGroups.includes(`${clean} ${index}`)) index += 1;
    return `${clean} ${index}`;
  }

  function addVendorNetworkRow(group) {
    if (!promoEditMode) return;
    const targetGroup = group || getPreferredVendorAddGroup();
    vendorRows.push({ group: targetGroup, company: "", phone: "", email: "" });
    markPromoDirty();
    openVendorGroups.add(targetGroup);
    renderVendorNetwork();
    const groupSection = vendorAccordion
      ? Array.from(vendorAccordion.querySelectorAll(".vendor-accordion-group")).find(section => section.dataset.group === targetGroup)
      : null;
    const cards = groupSection ? groupSection.querySelectorAll(".vendor-accordion-card") : [];
    const lastCard = cards.length ? cards[cards.length - 1] : null;
    const last = lastCard
      ? lastCard.querySelector("[data-vendor-field='company']")
      : (vendorBody ? vendorBody.querySelector("tr:last-child [data-vendor-field='company']") : null);
    if (last) last.focus();
  }

  function renderVendorCategoryManager() {
    if (!vendorCategoryList) return;
    vendorCategoryList.innerHTML = "";
    vendorGroups.forEach((group, index) => {
      const item = document.createElement("div");
      item.className = "vendor-category-item";
      item.draggable = true;
      item.dataset.categoryIndex = String(index);
      item.innerHTML = `
        <button class="vendor-category-drag-handle" type="button" aria-label="카테고리 순서 변경" title="순서 변경">
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M8 7h8M8 12h8M8 17h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
        </button>
        <input class="promo-cell-input vendor-category-name-input" type="text" aria-label="카테고리 이름" value="">
        <button class="icon-only-btn vendor-category-delete-btn" type="button" aria-label="카테고리 삭제" title="카테고리 삭제">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      `;
      const input = item.querySelector(".vendor-category-name-input");
      const deleteBtn = item.querySelector(".vendor-category-delete-btn");
      input.value = group;
      input.addEventListener("change", () => {
        if (!promoEditMode) return;
        const next = input.value.trim();
        if (!next || (vendorGroups.includes(next) && next !== group)) {
          input.value = group;
          return;
        }
        vendorGroups[index] = next;
        vendorRows.forEach(row => {
          if (getVendorGroupLabel(row.group) === group || row.group === group) row.group = next;
        });
        if (openVendorGroups.has(group)) {
          openVendorGroups.delete(group);
          openVendorGroups.add(next);
        }
        markPromoDirty();
        renderVendorCategoryManager();
        renderVendorNetwork();
      });
      deleteBtn.addEventListener("click", () => {
        if (!promoEditMode) return;
        if (vendorGroups.length <= 1) return;
        const fallback = vendorGroups.find(item => item !== group) || "기타";
        vendorGroups = vendorGroups.filter(item => item !== group);
        vendorRows.forEach(row => {
          if (getVendorGroupLabel(row.group) === group || row.group === group) row.group = fallback;
        });
        openVendorGroups.delete(group);
        openVendorGroups.add(fallback);
        markPromoDirty();
        renderVendorCategoryManager();
        renderVendorNetwork();
      });
      item.addEventListener("dragstart", event => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
        item.classList.add("is-dragging");
      });
      item.addEventListener("dragend", () => {
        item.classList.remove("is-dragging");
      });
      item.addEventListener("dragover", event => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        item.classList.add("is-drop-target");
      });
      item.addEventListener("dragleave", () => {
        item.classList.remove("is-drop-target");
      });
      item.addEventListener("drop", event => {
        event.preventDefault();
        item.classList.remove("is-drop-target");
        const fromIndex = Number(event.dataTransfer.getData("text/plain"));
        const toIndex = index;
        if (!Number.isInteger(fromIndex) || fromIndex === toIndex || fromIndex < 0 || fromIndex >= vendorGroups.length) return;
        const [moved] = vendorGroups.splice(fromIndex, 1);
        vendorGroups.splice(toIndex, 0, moved);
        markPromoDirty();
        renderVendorCategoryManager();
        renderVendorNetwork();
      });
      vendorCategoryList.appendChild(item);
    });
  }

  function focusNextPromoCell(current) {
    const cells = Array.from(document.querySelectorAll(".promo-contact-table .promo-cell-input"));
    const index = cells.indexOf(current);
    if (index >= 0 && cells[index + 1]) {
      cells[index + 1].focus();
      if (typeof cells[index + 1].select === "function") cells[index + 1].select();
    }
  }

  function bindPromoCellKeyboard(root) {
    root.querySelectorAll(".promo-cell-input").forEach(input => {
      input.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
        event.preventDefault();
        focusNextPromoCell(input);
      });
    });
  }

  function renderVendorNetwork() {
    const filtered = vendorRows.map((row, index) => ({ row, index }));

    if (vendorBody) {
      vendorBody.innerHTML = "";
      filtered.forEach(({ row, index }) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><input class="promo-cell-input" data-vendor-field="group" aria-label="업체군" value=""></td>
          <td><input class="promo-cell-input" data-vendor-field="company" aria-label="업체명" value=""></td>
          <td><div class="vendor-copy-field"><input class="promo-cell-input" data-vendor-field="phone" aria-label="전화번호" value=""><button class="vendor-copy-btn copy-icon-btn" type="button" data-vendor-copy-field="phone" aria-label="전화번호 복사" title="복사"></button></div></td>
          <td><div class="vendor-copy-field"><input class="promo-cell-input" data-vendor-field="email" aria-label="이메일" value=""><button class="vendor-copy-btn copy-icon-btn" type="button" data-vendor-copy-field="email" aria-label="이메일 복사" title="복사"></button></div></td>
          <td class="promo-row-tools"><button class="promo-delete-btn delete-icon-btn" type="button" aria-label="업체 연락망 행 삭제" title="삭제"></button></td>
        `;
        bindVendorInputs(tr, index, row);
        tr.querySelector(".promo-delete-btn").addEventListener("click", () => {
          if (!promoEditMode) return;
          vendorRows.splice(index, 1);
          markPromoDirty();
          renderVendorNetwork();
        });
        vendorBody.appendChild(tr);
      });
    }

    renderVendorNetworkAccordion(filtered);
    syncPromoEditControls();
  }

  function bindVendorInputs(root, index, row) {
    root.querySelectorAll("[data-vendor-field]").forEach(input => {
      const field = input.getAttribute("data-vendor-field");
      input.value = row[field] || "";
      input.addEventListener("input", () => {
        if (!promoEditMode) return;
        vendorRows[index][field] = input.value;
        markPromoDirty();
      });
      if (field === "group") {
        input.addEventListener("change", renderVendorNetwork);
      }
    });
    root.querySelectorAll("[data-vendor-copy-field]").forEach(button => {
      const field = button.getAttribute("data-vendor-copy-field");
      const input = root.querySelector(`[data-vendor-field="${field}"]`);
      const syncDisabled = () => { button.disabled = !String(input ? input.value : "").trim(); };
      syncDisabled();
      if (input) input.addEventListener("input", syncDisabled);
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        copyTextValue(input ? input.value : row[field], statusEl);
        recordVendorNetworkUse(row);
        window.requestAnimationFrame(renderVendorNetwork);
      });
    });
    const phoneButton = root.querySelector("[data-vendor-phone-action]");
    if (phoneButton) {
      const phoneInput = root.querySelector('[data-vendor-field="phone"]');
      const mobilePhoneQuery = window.matchMedia("(max-width: 900px)");
      const syncPhoneMode = () => {
        const isMobilePhone = mobilePhoneQuery.matches;
        phoneButton.setAttribute("aria-label", isMobilePhone ? "전화번호로 전화 걸기" : "전화번호 복사");
        phoneButton.title = isMobilePhone ? "전화 걸기" : "복사";
      };
      const syncPhoneDisabled = () => {
        phoneButton.disabled = !String(phoneInput ? phoneInput.value : row.phone || "").trim();
      };
      syncPhoneMode();
      window.requestAnimationFrame(syncPhoneMode);
      const handlePhoneModeChange = () => {
        if (!phoneButton.isConnected) {
          if (typeof mobilePhoneQuery.removeEventListener === "function") {
            mobilePhoneQuery.removeEventListener("change", handlePhoneModeChange);
          } else if (typeof mobilePhoneQuery.removeListener === "function") {
            mobilePhoneQuery.removeListener(handlePhoneModeChange);
          }
          return;
        }
        syncPhoneMode();
      };
      if (typeof mobilePhoneQuery.addEventListener === "function") {
        mobilePhoneQuery.addEventListener("change", handlePhoneModeChange);
      } else if (typeof mobilePhoneQuery.addListener === "function") {
        mobilePhoneQuery.addListener(handlePhoneModeChange);
      }
      syncPhoneDisabled();
      if (phoneInput) phoneInput.addEventListener("input", syncPhoneDisabled);
      phoneButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const phone = phoneInput ? phoneInput.value : row.phone;
        if (mobilePhoneQuery.matches) openPhoneDialer(phone, statusEl);
        else copyTextValue(phone, statusEl);
        recordVendorNetworkUse(row);
        window.requestAnimationFrame(renderVendorNetwork);
      });
    }
    bindPromoCellKeyboard(root);
  }

  function getPinnedVendorNetwork(filtered) {
    const usage = readVendorNetworkUsage();
    const ranked = filtered
      .filter(({ row }) => {
        if (!String(row && row.company || "").trim()) return false;
        const entry = usage[getVendorUsageKey(row)];
        return entry && (Number(entry.count) > 0 || Number(entry.lastUsedAt) > 0);
      })
      .sort((a, b) => {
        const aUsage = usage[getVendorUsageKey(a.row)] || {};
        const bUsage = usage[getVendorUsageKey(b.row)] || {};
        const countGap = (Number(bUsage.count) || 0) - (Number(aUsage.count) || 0);
        if (countGap) return countGap;
        return (Number(bUsage.lastUsedAt) || 0) - (Number(aUsage.lastUsedAt) || 0);
      })
      .slice(0, VENDOR_FREQUENT_LIMIT);
    const selectedIndexes = new Set(ranked.map(({ index }) => index));

    if (ranked.length < VENDOR_FREQUENT_LIMIT) {
      for (const item of filtered) {
        if (ranked.length >= VENDOR_FREQUENT_LIMIT) break;
        if (!String(item.row && item.row.company || "").trim() || selectedIndexes.has(item.index)) continue;
        ranked.push(item);
        selectedIndexes.add(item.index);
      }
    }

    return ranked;
  }

  function createVendorFrequentCard(row, index) {
    const details = document.createElement("details");
    details.className = "vendor-frequent-card";
    details.innerHTML = `
      <summary class="vendor-frequent-summary">
        <span class="vendor-frequent-main">
          <strong class="vendor-frequent-company"></strong>
          <span class="vendor-frequent-meta"></span>
        </span>
        <span class="vendor-frequent-actions">
          <button class="vendor-copy-btn copy-icon-btn phone-action-btn vendor-frequent-phone-summary-action" type="button" data-vendor-phone-action aria-label="전화번호 복사" title="복사"></button>
          <button class="vendor-copy-btn copy-icon-btn vendor-frequent-email-summary-copy" type="button" data-vendor-copy-field="email" aria-label="이메일 복사" title="복사"></button>
        </span>
      </summary>
      <div class="vendor-frequent-detail">
        <label><span>업체군</span><input class="promo-cell-input" data-vendor-field="group" value=""></label>
        <label><span>업체명</span><input class="promo-cell-input" data-vendor-field="company" value=""></label>
        <label><span>전화번호</span><div class="vendor-copy-field"><input class="promo-cell-input" data-vendor-field="phone" value=""><button class="vendor-copy-btn copy-icon-btn vendor-frequent-phone-detail-copy" type="button" data-vendor-copy-field="phone" aria-label="전화번호 복사" title="복사"></button></div></label>
        <label><span>이메일</span><div class="vendor-copy-field"><input class="promo-cell-input" data-vendor-field="email" value=""><button class="vendor-copy-btn copy-icon-btn vendor-frequent-email-detail-copy" type="button" data-vendor-copy-field="email" aria-label="이메일 복사" title="복사"></button></div></label>
        <div class="vendor-accordion-tools"><button class="promo-delete-btn delete-icon-btn" type="button" aria-label="업체 연락망 행 삭제" title="삭제"></button></div>
      </div>
    `;

    const company = details.querySelector(".vendor-frequent-company");
    const meta = details.querySelector(".vendor-frequent-meta");
    const syncSummary = () => {
      company.textContent = row.company || "업체명 없음";
      meta.textContent = [getVendorGroupLabel(row.group), row.phone]
        .map(value => String(value || "").trim())
        .filter(Boolean)
        .join(" · ");
    };
    bindVendorInputs(details, index, row);
    details.querySelectorAll("[data-vendor-field]").forEach(input => {
      input.addEventListener("input", syncSummary);
    });
    details.querySelector(".promo-delete-btn").addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (!promoEditMode) return;
      vendorRows.splice(index, 1);
      markPromoDirty();
      renderVendorNetwork();
    });
    syncSummary();
    return details;
  }

  function renderVendorNetworkAccordion(filtered) {
    if (!vendorAccordion) return;
    vendorAccordion.innerHTML = "";
    const pinned = getPinnedVendorNetwork(filtered);
    if (pinned.length) {
      const frequentSection = document.createElement("section");
      frequentSection.className = "vendor-frequent-section";
      frequentSection.innerHTML = `
        <h3 class="vendor-frequent-title">자주 쓰는 업체</h3>
        <div class="vendor-frequent-list"></div>
      `;
      const frequentList = frequentSection.querySelector(".vendor-frequent-list");
      pinned.forEach(({ row, index }) => {
        frequentList.appendChild(createVendorFrequentCard(row, index));
      });
      vendorAccordion.appendChild(frequentSection);
    }
    const groups = new Map(vendorGroups.map(group => [group, []]));
    filtered.forEach(item => {
      const label = getVendorGroupLabel(item.row.group);
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(item);
    });
    Array.from(groups.entries()).forEach(([label, items]) => {
      const isOpen = openVendorGroups.has(label);
      const section = document.createElement("section");
      section.className = `vendor-accordion-group${isOpen ? " is-open" : ""}`;
      section.dataset.group = label;
      section.innerHTML = `
        <button class="vendor-accordion-toggle" type="button" aria-expanded="${isOpen ? "true" : "false"}">
          <span>${label}</span>
          <em>${items.length}</em>
        </button>
        <div class="vendor-accordion-panel" ${isOpen ? "" : "hidden"}></div>
      `;
      const toggle = section.querySelector(".vendor-accordion-toggle");
      const panel = section.querySelector(".vendor-accordion-panel");
      toggle.addEventListener("click", () => {
        if (openVendorGroups.has(label)) openVendorGroups.delete(label);
        else openVendorGroups.add(label);
        renderVendorNetwork();
      });

      if (items.length) {
        items.forEach(({ row, index }) => {
          const card = document.createElement("div");
          card.className = "vendor-accordion-card";
          card.innerHTML = `
            <label><span>업체군</span><input class="promo-cell-input" data-vendor-field="group" value=""></label>
            <label><span>업체명</span><input class="promo-cell-input" data-vendor-field="company" value=""></label>
            <label><span>전화번호</span><div class="vendor-copy-field"><input class="promo-cell-input" data-vendor-field="phone" value=""><button class="vendor-copy-btn copy-icon-btn phone-action-btn" type="button" data-vendor-phone-action aria-label="전화번호 복사" title="복사"></button></div></label>
            <label><span>이메일</span><div class="vendor-copy-field"><input class="promo-cell-input" data-vendor-field="email" value=""><button class="vendor-copy-btn copy-icon-btn" type="button" data-vendor-copy-field="email" aria-label="이메일 복사" title="복사"></button></div></label>
            <div class="vendor-accordion-tools"><button class="promo-delete-btn delete-icon-btn" type="button" aria-label="업체 연락망 행 삭제" title="삭제"></button></div>
          `;
          bindVendorInputs(card, index, row);
          card.querySelector(".promo-delete-btn").addEventListener("click", () => {
            if (!promoEditMode) return;
            vendorRows.splice(index, 1);
            markPromoDirty();
            renderVendorNetwork();
          });
          panel.appendChild(card);
        });
      } else {
        const empty = document.createElement("p");
        empty.className = "vendor-accordion-empty";
        empty.textContent = "등록된 업체가 없습니다.";
        panel.appendChild(empty);
      }
      const addWrap = document.createElement("div");
      addWrap.className = "vendor-accordion-add-row";
      addWrap.innerHTML = `
        <button class="vendor-category-row-add-btn" type="button" aria-label="${label} 업체 추가" title="${label} 업체 추가">
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
          <span>${label} 업체 추가</span>
        </button>
      `;
      addWrap.querySelector("button").addEventListener("click", () => addVendorNetworkRow(label));
      panel.appendChild(addWrap);

      vendorAccordion.appendChild(section);
    });
  }

  function persistAndRender() {
    markPromoDirty();
    renderPromoContacts();
  }

  function renderPromoContacts() {
    const filtered = rows.map((row, index) => ({ row, index }));

    tableBody.innerHTML = "";
    if (emptyState) emptyState.hidden = filtered.length > 0;

    filtered.forEach(({ row, index }) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><input class="promo-cell-input" data-field="company" aria-label="업체명" value=""></td>
        <td>
          <div class="promo-copy-field">
            <input class="promo-cell-input" data-field="phone" aria-label="홍보 영양사님 연락처" value="">
            <button class="promo-copy-btn copy-icon-btn" type="button" data-copy-field="phone" aria-label="연락처 복사" title="복사"></button>
          </div>
        </td>
        <td>
          <div class="promo-copy-field">
            <input class="promo-cell-input" data-field="link" aria-label="전자 단가 링크" value="">
            <button class="promo-copy-btn copy-icon-btn" type="button" data-copy-field="link" aria-label="전자 단가 링크 복사" title="복사"></button>
            <a class="promo-open-link open-icon-btn" href="#" target="_blank" rel="noopener" aria-label="전자 단가 링크 열기" title="열기"></a>
          </div>
        </td>
        <td><textarea class="promo-cell-input" data-field="memo" aria-label="메모"></textarea></td>
        <td class="promo-row-tools"><button class="promo-delete-btn delete-icon-btn" type="button" aria-label="홍보 업체 연락처 행 삭제" title="삭제"></button></td>
      `;

      tr.querySelectorAll("[data-field]").forEach(input => {
        const field = input.getAttribute("data-field");
        input.value = row[field] || "";
        input.addEventListener("input", () => {
          if (!promoEditMode) return;
          rows[index][field] = input.value;
          markPromoDirty();
          if (field === "link") updateOpenLink(tr, rows[index].link);
        });
      });
      bindPromoCellKeyboard(tr);

      tr.querySelectorAll("[data-copy-field]").forEach(btn => {
        btn.addEventListener("click", () => {
          const field = btn.getAttribute("data-copy-field");
          copyTextValue(rows[index][field], statusEl);
          recordPromoContactUse(rows[index]);
          renderPromoMobileContacts(filtered);
        });
      });

      tr.querySelector(".promo-delete-btn").addEventListener("click", () => {
        if (!promoEditMode) return;
        rows.splice(index, 1);
        persistAndRender();
      });

      updateOpenLink(tr, row.link);
      const openLink = tr.querySelector(".promo-open-link");
      if (openLink) {
        openLink.addEventListener("click", () => {
          recordPromoContactUse(rows[index]);
          renderPromoMobileContacts(filtered);
        });
      }
      tableBody.appendChild(tr);
    });
    renderPromoMobileContacts(filtered);
    syncPromoEditControls();
  }

  function getPinnedPromoContacts(filtered) {
    const usage = readPromoContactUsage();
    return filtered
      .filter(({ row }) => {
        const entry = usage[getPromoUsageKey(row)];
        return entry && (Number(entry.count) > 0 || Number(entry.lastUsedAt) > 0);
      })
      .sort((a, b) => {
        const aUsage = usage[getPromoUsageKey(a.row)] || {};
        const bUsage = usage[getPromoUsageKey(b.row)] || {};
        const countGap = (Number(bUsage.count) || 0) - (Number(aUsage.count) || 0);
        if (countGap) return countGap;
        return (Number(bUsage.lastUsedAt) || 0) - (Number(aUsage.lastUsedAt) || 0);
      })
      .slice(0, 4);
  }

  function renderPromoMobileContacts(filtered) {
    if (!promoMobileList) return;
    promoMobileList.innerHTML = "";
    promoMobileList.classList.remove("has-pinned");
    if (!filtered.length) return;

    const pinned = getPinnedPromoContacts(filtered);
    promoMobileList.classList.toggle("has-pinned", pinned.length > 0);
    const pinnedIndexes = new Set(pinned.map(item => item.index));
    if (pinned.length) {
      promoMobileList.appendChild(createPromoMobileSection("자주 쓰는 업체", pinned, true));
    }
    const regular = filtered.filter(item => !pinnedIndexes.has(item.index));
    if (regular.length) {
      promoMobileList.appendChild(createPromoMobileSection("", regular, false));
    }
  }

  function createPromoMobileSection(title, items, pinned) {
    const section = document.createElement("section");
    section.className = `promo-mobile-section${pinned ? " is-pinned" : ""}`;
    if (title) {
      const heading = document.createElement("h3");
      heading.className = "promo-mobile-section-title";
      heading.textContent = title;
      section.appendChild(heading);
    }
    items.forEach(({ row, index }) => {
      section.appendChild(createPromoMobileCard(row, index, pinned));
    });
    return section;
  }

  function createPromoMobileCard(row, index, pinned) {
    const details = document.createElement("details");
    details.className = `promo-mobile-card${pinned ? " is-pinned" : ""}`;
    details.innerHTML = `
      <summary class="promo-mobile-summary">
        <span class="promo-mobile-main">
          <strong class="promo-mobile-company"></strong>
          <span class="promo-mobile-meta"></span>
        </span>
        <span class="promo-mobile-actions">
          <button class="promo-copy-btn phone-action-btn" type="button" data-phone-action aria-label="연락처로 전화 걸기" title="전화 걸기"></button>
          <a class="promo-open-link open-icon-btn" href="#" target="_blank" rel="noopener" aria-label="전자 단가 링크 열기" title="열기"></a>
        </span>
      </summary>
      <div class="promo-mobile-detail">
        <label><span>업체명</span><input class="promo-cell-input" data-field="company" value=""></label>
        <label><span>연락처</span><div class="promo-copy-field promo-mobile-copy-field"><input class="promo-cell-input" data-field="phone" value=""><button class="promo-copy-btn copy-icon-btn" type="button" data-copy-field="phone" aria-label="연락처 복사" title="복사"></button></div></label>
        <label><span>전자 단가</span><div class="promo-copy-field promo-mobile-copy-field"><input class="promo-cell-input" data-field="link" value=""><button class="promo-copy-btn copy-icon-btn" type="button" data-copy-field="link" aria-label="전자 단가 링크 복사" title="복사"></button></div></label>
        <label><span>메모</span><textarea class="promo-cell-input" data-field="memo"></textarea></label>
        <div class="promo-mobile-tools">
          <button class="promo-delete-btn delete-icon-btn" type="button" aria-label="홍보 업체 연락처 행 삭제" title="삭제"></button>
        </div>
      </div>
    `;

    const company = details.querySelector(".promo-mobile-company");
    const meta = details.querySelector(".promo-mobile-meta");
    company.textContent = row.company || "업체명 없음";
    meta.textContent = [row.phone, row.memo].map(value => String(value || "").trim()).filter(Boolean).join(" · ");

    details.querySelectorAll("[data-field]").forEach(input => {
      const field = input.getAttribute("data-field");
      input.value = row[field] || "";
      input.addEventListener("input", () => {
        if (!promoEditMode) return;
        rows[index][field] = input.value;
        markPromoDirty();
        if (field === "link") updateOpenLink(details, rows[index].link);
        if (field === "company") company.textContent = rows[index].company || "업체명 없음";
        if (field === "phone" || field === "memo") {
          meta.textContent = [rows[index].phone, rows[index].memo].map(value => String(value || "").trim()).filter(Boolean).join(" · ");
        }
      });
    });

    const phoneButton = details.querySelector("[data-phone-action]");
    if (phoneButton) {
      phoneButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        if (!openPhoneDialer(rows[index].phone, statusEl)) return;
        recordPromoContactUse(rows[index]);
      });
    }

    details.querySelectorAll("[data-copy-field]").forEach(btn => {
      btn.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const field = btn.getAttribute("data-copy-field");
        copyTextValue(rows[index][field], statusEl);
        recordPromoContactUse(rows[index]);
      });
    });

    const openLink = details.querySelector(".promo-open-link");
    if (openLink) {
      openLink.addEventListener("click", event => {
        event.stopPropagation();
        recordPromoContactUse(rows[index]);
        renderPromoContacts();
      });
    }

    details.querySelector(".promo-delete-btn").addEventListener("click", () => {
      if (!promoEditMode) return;
      rows.splice(index, 1);
      persistAndRender();
    });

    updateOpenLink(details, row.link);
    return details;
  }

  function updateOpenLink(tr, link) {
    const anchor = tr.querySelector(".promo-open-link");
    const href = withUrlProtocol(link);
    if (href) {
      anchor.href = href;
      anchor.style.display = "inline-flex";
    } else {
      anchor.removeAttribute("href");
      anchor.style.display = "none";
    }
  }

  if (vendorCategoryManageBtn && vendorCategoryManager) {
    vendorCategoryManageBtn.setAttribute("aria-expanded", "false");
    vendorCategoryManageBtn.addEventListener("click", () => {
      if (!promoEditMode) return;
      vendorCategoryManager.hidden = !vendorCategoryManager.hidden;
      vendorCategoryManageBtn.setAttribute("aria-expanded", vendorCategoryManager.hidden ? "false" : "true");
      if (!vendorCategoryManager.hidden) renderVendorCategoryManager();
    });
  }
  if (vendorCategoryAddBtn) {
    vendorCategoryAddBtn.addEventListener("click", () => {
      if (!promoEditMode) return;
      const name = makeUniqueVendorGroupName("새 카테고리");
      vendorGroups.push(name);
      markPromoDirty();
      openVendorGroups.add(name);
      renderVendorCategoryManager();
      renderVendorNetwork();
      const inputs = vendorCategoryList ? vendorCategoryList.querySelectorAll(".vendor-category-name-input") : [];
      const input = inputs[inputs.length - 1];
      if (input) {
        input.focus();
        input.select();
      }
    });
  }
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      if (!promoEditMode) return;
      rows.unshift({ company: "", phone: "", link: "", memo: "" });
      persistAndRender();
      const firstInput = tableBody.querySelector("[data-field='company']");
      if (firstInput) firstInput.focus();
    });
  }
  if (vendorAddBtn) {
    vendorAddBtn.addEventListener("click", () => {
      if (!promoEditMode) return;
      addVendorNetworkRow(getPreferredVendorAddGroup());
    });
  }
  const togglePromoEditMode = async () => {
    if (!promoEditMode) {
      promoEditMode = true;
      syncPromoEditControls();
      setPromoStatus("\uC218\uC815 \uBAA8\uB4DC\uC785\uB2C8\uB2E4.");
      return;
    }
    await savePromoEditingData();
    if (!promoDirty) {
      promoEditMode = false;
      renderVendorCategoryManager();
      renderVendorNetwork();
      renderPromoContacts();
      syncPromoEditControls();
    }
  };
  promoEditBtn.addEventListener("click", togglePromoEditMode);
  if (vendorFullscreenBtn && vendorPanel) {
    vendorFullscreenBtn.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (vendorPanel.requestFullscreen) {
          await vendorPanel.requestFullscreen();
        } else {
          vendorPanel.classList.toggle("is-expanded");
        }
      } catch (e) {
        vendorPanel.classList.toggle("is-expanded");
      }
    });
  }
  if (fullscreenBtn && panel) {
    fullscreenBtn.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (panel.requestFullscreen) {
          await panel.requestFullscreen();
        } else {
          panel.classList.toggle("is-expanded");
        }
      } catch(e) {
        panel.classList.toggle("is-expanded");
      }
    });
    document.addEventListener("fullscreenchange", () => {
      fullscreenBtn.setAttribute("aria-label", document.fullscreenElement ? "기본화면" : "전체화면 보기");
    });
  }

  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail) return;
    if (promoEditMode || promoDirty) return;
    if (event.detail.key === PROMO_CONTACTS_KEY) {
      rows = readPromoContacts();
      renderPromoContacts();
      if (statusEl) statusEl.textContent = "다른 기기의 최신 홍보 업체 연락처를 불러왔습니다.";
    }
    if (event.detail.key === VENDOR_NETWORK_KEY) {
      vendorRows = readVendorNetwork();
      renderVendorNetwork();
      if (statusEl) statusEl.textContent = "다른 기기의 최신 업체 연락망을 불러왔습니다.";
    }
    if (event.detail.key === VENDOR_NETWORK_USAGE_KEY) {
      renderVendorNetwork();
      if (statusEl) statusEl.textContent = "다른 기기의 자주 쓰는 업체를 불러왔습니다.";
    }
    if (event.detail.key === PROMO_CONTACT_USAGE_KEY) {
      renderPromoContacts();
      if (statusEl) statusEl.textContent = "다른 기기의 자주 쓰는 홍보업체를 불러왔습니다.";
    }
    if (event.detail.key === VENDOR_GROUPS_KEY) {
      vendorGroups = readVendorGroups();
      renderVendorCategoryManager();
      renderVendorNetwork();
      if (statusEl) statusEl.textContent = "다른 기기의 최신 업체 카테고리를 불러왔습니다.";
    }
  });

  renderVendorNetwork();
  renderPromoContacts();
});

// Monthly academic calendar
const ACADEMIC_EVENTS_KEY = "kkulkkoori_academic_events_v1";
const ACADEMIC_FIXED_DAYS = {
  "01-01": [{ title: "신정", type: "holiday" }],
  "03-01": [{ title: "삼일절", type: "holiday" }],
  "04-05": [{ title: "식목일", type: "anniversary" }],
  "05-05": [{ title: "어린이날", type: "holiday" }],
  "05-08": [{ title: "어버이날", type: "anniversary" }],
  "05-15": [{ title: "스승의 날", type: "anniversary" }],
  "06-06": [{ title: "현충일", type: "holiday" }],
  "06-25": [{ title: "6.25 전쟁일", type: "anniversary" }],
  "07-17": [{ title: "제헌절", type: "anniversary" }],
  "08-15": [{ title: "광복절", type: "holiday" }],
  "10-03": [{ title: "개천절", type: "holiday" }],
  "10-09": [{ title: "한글날", type: "holiday" }],
  "12-25": [{ title: "성탄절", type: "holiday" }]
};

const ACADEMIC_YEAR_DAYS = {
  "2025-01-28": [{ title: "설날 연휴", type: "holiday" }],
  "2025-01-29": [{ title: "설날", type: "holiday" }],
  "2025-01-30": [{ title: "설날 연휴", type: "holiday" }],
  "2025-03-03": [{ title: "삼일절 대체공휴일", type: "holiday" }],
  "2025-05-01": [{ title: "근로자의 날", type: "anniversary" }],
  "2025-05-05": [{ title: "어린이날·부처님오신날", type: "holiday" }],
  "2025-05-06": [{ title: "대체공휴일", type: "holiday" }],
  "2025-05-31": [{ title: "단오", type: "anniversary" }],
  "2025-10-05": [{ title: "추석 연휴", type: "holiday" }],
  "2025-10-06": [{ title: "추석", type: "holiday" }],
  "2025-10-07": [{ title: "추석 연휴", type: "holiday" }],
  "2025-10-08": [{ title: "추석 대체공휴일", type: "holiday" }],
  "2026-02-16": [{ title: "설날 연휴", type: "holiday" }],
  "2026-02-17": [{ title: "설날", type: "holiday" }],
  "2026-02-18": [{ title: "설날 연휴", type: "holiday" }],
  "2026-03-02": [{ title: "삼일절 대체공휴일", type: "holiday" }],
  "2026-05-01": [{ title: "근로자의 날", type: "anniversary" }],
  "2026-05-24": [{ title: "부처님오신날", type: "holiday" }],
  "2026-05-25": [{ title: "대체공휴일", type: "holiday" }],
  "2026-06-19": [{ title: "단오", type: "anniversary" }],
  "2026-08-17": [{ title: "광복절 대체공휴일", type: "holiday" }],
  "2026-09-24": [{ title: "추석 연휴", type: "holiday" }],
  "2026-09-25": [{ title: "추석", type: "holiday" }],
  "2026-09-26": [{ title: "추석 연휴", type: "holiday" }],
  "2026-10-05": [{ title: "개천절 대체공휴일", type: "holiday" }],
  "2027-02-06": [{ title: "설날 연휴", type: "holiday" }],
  "2027-02-07": [{ title: "설날", type: "holiday" }],
  "2027-02-08": [{ title: "설날 연휴", type: "holiday" }],
  "2027-02-09": [{ title: "설날 대체공휴일", type: "holiday" }],
  "2027-05-13": [{ title: "부처님오신날", type: "holiday" }],
  "2027-06-09": [{ title: "단오", type: "anniversary" }],
  "2027-09-14": [{ title: "추석 연휴", type: "holiday" }],
  "2027-09-15": [{ title: "추석", type: "holiday" }],
  "2027-09-16": [{ title: "추석 연휴", type: "holiday" }]
};

function padAcademicDate(value) {
  return String(value).padStart(2, "0");
}

function makeAcademicKey(date) {
  return `${date.getFullYear()}-${padAcademicDate(date.getMonth() + 1)}-${padAcademicDate(date.getDate())}`;
}

function parseAcademicKey(key) {
  const parts = String(key || "").split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatAcademicDate(key, includeWeekday = true) {
  const date = parseAcademicKey(key);
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const base = `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
  return includeWeekday ? `${base} (${weekdays[date.getDay()]})` : base;
}

function formatAcademicWeekDate(key) {
  const date = parseAcademicKey(key);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

function createAcademicSeriesId() {
  return `academic-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeAcademicEvents(events) {
  const nextEvents = {};
  let changed = false;
  Object.keys(events || {}).forEach(key => {
    const value = events[key];
    const entries = Array.isArray(value) ? value : (value ? [value] : []);
    nextEvents[key] = entries.map(event => {
      if (!event || typeof event !== "object" || event.seriesId) return event;
      changed = true;
      return { ...event, seriesId: createAcademicSeriesId() };
    });
  });
  return { events: nextEvents, changed };
}

function readAcademicEvents() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ACADEMIC_EVENTS_KEY) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const normalized = normalizeAcademicEvents(parsed);
      if (normalized.changed) localStorage.setItem(ACADEMIC_EVENTS_KEY, JSON.stringify(normalized.events));
      return normalized.events;
    }
  } catch(e) {}
  return {};
}

function cloneAcademicEvents(events) {
  try {
    return JSON.parse(JSON.stringify(events || {}));
  } catch(e) {
    return {};
  }
}

function getUserAcademicEventsForKey(userEvents, key) {
  const value = userEvents[key];
  const events = Array.isArray(value) ? value : (value ? [value] : []);
  return events.filter(event => event && typeof event === "object");
}

function setUserAcademicEventsForKey(userEvents, key, events) {
  const nextEvents = events.filter(event => event && (event.title || event.memo || event.url));
  if (nextEvents.length) {
    userEvents[key] = nextEvents;
  } else {
    delete userEvents[key];
  }
}

function getAcademicEventEndKey(startKey, event) {
  const endKey = String(event && event.endDate || "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(endKey) && endKey >= startKey ? endKey : startKey;
}

function getAcademicRepeatType(event) {
  const repeat = String(event && event.repeat || "none");
  return repeat === "monthly" || repeat === "yearly" ? repeat : "none";
}

function addAcademicDays(key, amount) {
  const date = parseAcademicKey(key);
  date.setDate(date.getDate() + amount);
  return makeAcademicKey(date);
}

function getAcademicDaySpan(startKey, endKey) {
  const start = parseAcademicKey(startKey);
  const end = parseAcademicKey(endKey);
  return Math.max(0, Math.round((end - start) / 86400000));
}

function makeAcademicRepeatCandidate(year, month, day) {
  const date = new Date(year, month, day);
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    ? makeAcademicKey(date)
    : "";
}

function getAcademicOccurrenceRange(startKey, event, key) {
  const originalEndKey = getAcademicEventEndKey(startKey, event);
  const repeat = getAcademicRepeatType(event);
  if (repeat === "none") {
    return startKey <= key && key <= originalEndKey
      ? { occurrenceStartKey: startKey, occurrenceEndKey: originalEndKey }
      : null;
  }

  const originalStart = parseAcademicKey(startKey);
  const target = parseAcademicKey(key);
  const span = getAcademicDaySpan(startKey, originalEndKey);
  const stepDays = repeat === "monthly" ? 28 : 365;
  const candidateCount = Math.ceil(span / stepDays) + 2;

  for (let offset = 0; offset < candidateCount; offset += 1) {
    let candidate = "";
    if (repeat === "monthly") {
      const monthDate = new Date(target.getFullYear(), target.getMonth() - offset, 1);
      candidate = makeAcademicRepeatCandidate(monthDate.getFullYear(), monthDate.getMonth(), originalStart.getDate());
    } else {
      candidate = makeAcademicRepeatCandidate(target.getFullYear() - offset, originalStart.getMonth(), originalStart.getDate());
    }
    if (!candidate || candidate < startKey) continue;
    const candidateEnd = addAcademicDays(candidate, span);
    if (candidate <= key && key <= candidateEnd) {
      return { occurrenceStartKey: candidate, occurrenceEndKey: candidateEnd };
    }
  }
  return null;
}

function isAcademicNonWorkingDay(key) {
  const day = parseAcademicKey(key).getDay();
  if (day === 0 || day === 6) return true;
  return getBuiltInAcademicEvents(key).some(event => event.type === "holiday");
}

function getUserAcademicEventOccurrencesForKey(userEvents, key) {
  const day = parseAcademicKey(key).getDay();
  const isWeekend = day === 0 || day === 6;
  const occurrences = [];
  Object.keys(userEvents || {}).sort().forEach(startKey => {
    getUserAcademicEventsForKey(userEvents, startKey).forEach((event, userIndex) => {
      if (!(event.title || event.memo || event.url)) return;
      if (isWeekend && !event.includeWeekends) return;
      const range = getAcademicOccurrenceRange(startKey, event, key);
      if (!range) return;
      const skipDates = Array.isArray(event.skipDates) ? event.skipDates : [];
      if (!skipDates.includes(key)) {
        occurrences.push({
          event,
          userIndex,
          startKey,
          endKey: range.occurrenceEndKey,
          occurrenceStartKey: range.occurrenceStartKey
        });
      }
    });
  });
  return occurrences;
}

function saveAcademicEvents(events) {
  try {
    localStorage.setItem(ACADEMIC_EVENTS_KEY, JSON.stringify(events));
  } catch(e) {}
}

function getBuiltInAcademicEvents(key) {
  const fixedKey = key.slice(5);
  return [
    ...(ACADEMIC_FIXED_DAYS[fixedKey] || []),
    ...(ACADEMIC_YEAR_DAYS[key] || [])
  ];
}

function getAcademicEventsForKey(key, userEvents) {
  const events = getBuiltInAcademicEvents(key).map(event => ({ ...event, source: "built-in" }));
  getUserAcademicEventOccurrencesForKey(userEvents, key).forEach(({ event: user, userIndex, startKey, endKey, occurrenceStartKey }) => {
    events.push({
      title: user.title || "사용자 일정",
      memo: user.memo || "",
      url: user.url || "",
      endDate: endKey,
      done: Boolean(user.done),
      color: user.color || "blue",
      weight: user.weight || "normal",
      repeat: getAcademicRepeatType(user),
      type: "user",
      source: "user",
      userIndex,
      startKey,
      occurrenceStartKey,
      seriesId: user.seriesId || ""
    });
  });
  return events;
}

function normalizeAcademicUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function escapeAcademicHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("academicCalendarGrid");
  if (!grid) return;

  const monthLabel = document.getElementById("academicMonthLabel");
  const prevBtn = document.getElementById("academicPrevMonthBtn");
  const nextBtn = document.getElementById("academicNextMonthBtn");
  const todayBtn = document.getElementById("academicTodayBtn");
  const modal = document.getElementById("academicModal");
  const appContent = document.getElementById("app-content");
  if (modal && appContent && modal.parentElement !== appContent) appContent.appendChild(modal);
  const modalCloseBtn = document.getElementById("academicModalCloseBtn");
  const fullscreenBtn = document.getElementById("academicFullscreenBtn");
  const titleInput = document.getElementById("academicEventTitle");
  const dateInput = document.getElementById("academicEventDate");
  const endDateInput = document.getElementById("academicEventEndDate");
  const applyScope = document.getElementById("academicApplyScope");
  const applyScopeInputs = applyScope ? applyScope.querySelectorAll("input[name='academicApplyScope']") : [];
  const doneInput = document.getElementById("academicEventDone");
  const includeWeekendsInput = document.getElementById("academicEventIncludeWeekends");
  const repeatInputs = modal ? modal.querySelectorAll(".academic-repeat-option input[type='checkbox']") : [];
  const colorInput = document.getElementById("academicEventColor");
  const colorButtons = modal ? modal.querySelectorAll("[data-academic-color]") : [];
  const memoInput = document.getElementById("academicEventMemo");
  const urlInput = document.getElementById("academicEventUrl");
  const saveBtn = document.getElementById("academicSaveBtn");
  const clearBtn = document.getElementById("academicClearBtn");
  const statusEl = document.getElementById("academicStatus");
  const weekList = document.getElementById("academicWeekList");
  const today = new Date();
  let state = {
    year: today.getFullYear(),
    month: today.getMonth(),
    selectedKey: makeAcademicKey(today),
    selectedSourceKey: makeAcademicKey(today),
    selectedUserEventIndex: null,
    selectedOccurrenceKey: makeAcademicKey(today),
    prefillEvent: null,
    originalStartKey: null,
    originalEndKey: null
  };
  let userEvents = readAcademicEvents();
  let modalScrollY = 0;
  let modalScrollLocked = false;
  let modalHtmlOverflow = "";
  let modalBodyOverflow = "";
  let memoTooltip = null;
  const academicWeekCollapsed = {};
  let academicDragState = null;
  let suppressAcademicClickUntil = 0;

  function isAcademicEditMode() {
    const monthlySection = document.getElementById("monthly");
    return Boolean(monthlySection && monthlySection.classList.contains("is-page-editing"));
  }

  window.enterAcademicCalendarEditMode = function enterAcademicCalendarEditMode() {
    userEvents = cloneAcademicEvents(readAcademicEvents());
    renderAll();
    setStatus("학사일정 수정 모드입니다.");
  };

  window.saveAcademicCalendarEditMode = function saveAcademicCalendarEditMode() {
    saveAcademicEvents(userEvents);
    userEvents = readAcademicEvents();
    renderAll();
    closeAcademicModal();
    setStatus("학사일정을 저장했습니다.");
    return true;
  };

  window.exitAcademicCalendarEditMode = function exitAcademicCalendarEditMode() {
    cleanupAcademicDrag();
    closeAcademicModal();
    userEvents = readAcademicEvents();
    renderAll();
  };

  function ensureAcademicMemoTooltip() {
    if (memoTooltip) return memoTooltip;
    memoTooltip = document.createElement("div");
    memoTooltip.className = "academic-memo-tooltip";
    memoTooltip.setAttribute("role", "tooltip");
    memoTooltip.hidden = true;
    document.body.appendChild(memoTooltip);
    return memoTooltip;
  }

  function showAcademicMemoTooltip(target) {
    const memo = target && target.getAttribute("data-academic-memo");
    if (!memo) return;
    const tooltip = ensureAcademicMemoTooltip();
    tooltip.textContent = memo;
    tooltip.hidden = false;
    tooltip.classList.add("is-visible");
    const rect = target.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const left = Math.min(Math.max(14, rect.left), window.innerWidth - tooltipRect.width - 14);
    const top = rect.bottom + tooltipRect.height + 12 > window.innerHeight
      ? Math.max(14, rect.top - tooltipRect.height - 8)
      : rect.bottom + 8;
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function hideAcademicMemoTooltip() {
    if (!memoTooltip) return;
    memoTooltip.classList.remove("is-visible");
    memoTooltip.hidden = true;
  }

  function getAcademicMemoTarget(event) {
    return event.target.closest("[data-academic-memo]");
  }

  function lockAcademicModalScroll() {
    if (modalScrollLocked) return;
    modalScrollY = window.scrollY;
    modalScrollLocked = true;
    modalHtmlOverflow = document.documentElement.style.overflow;
    modalBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }

  function unlockAcademicModalScroll() {
    if (!modalScrollLocked) return;
    document.documentElement.style.overflow = modalHtmlOverflow;
    document.body.style.overflow = modalBodyOverflow;
    modalScrollLocked = false;
    window.scrollTo({ top: modalScrollY, left: 0, behavior: "instant" });
  }

  function setStatus(message) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    window.clearTimeout(statusEl._timer);
    if (message) statusEl._timer = window.setTimeout(() => { statusEl.textContent = ""; }, 1800);
  }

  function setAcademicColor(value) {
    const nextColor = value || "blue";
    if (colorInput) colorInput.value = nextColor;
    colorButtons.forEach(button => {
      const isSelected = button.getAttribute("data-academic-color") === nextColor;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  function getAcademicRepeat() {
    const selected = Array.from(repeatInputs).find(input => input.checked);
    return selected ? selected.value : "none";
  }

  function setAcademicRepeat(value) {
    const nextRepeat = value === "monthly" || value === "yearly" ? value : "none";
    Array.from(repeatInputs).forEach(input => {
      input.checked = input.value === nextRepeat;
    });
  }

  function getSelectedAcademicEvent() {
    if (!Number.isInteger(state.selectedUserEventIndex)) return null;
    const events = getUserAcademicEventsForKey(userEvents, state.selectedSourceKey);
    const event = events[state.selectedUserEventIndex];
    return event && typeof event === "object" ? event : null;
  }

  function getAcademicApplyScope() {
    const selected = Array.from(applyScopeInputs).find(input => input.checked);
    return selected ? selected.value : "single";
  }

  function setAcademicApplyScope(value) {
    Array.from(applyScopeInputs).forEach(input => {
      input.checked = input.value === value;
    });
  }

  function syncAcademicDatesForScope(scope) {
    const event = getSelectedAcademicEvent();
    if (!event || !dateInput || !endDateInput) return;
    const originalStart = state.originalStartKey || state.selectedSourceKey;
    const originalEnd = state.originalEndKey || getAcademicEventEndKey(originalStart, event);
    if (scope === "single") {
      dateInput.value = state.selectedOccurrenceKey;
      endDateInput.value = state.selectedOccurrenceKey;
      return;
    }
    dateInput.value = originalStart;
    endDateInput.value = originalEnd;
  }

  function updateAcademicApplyScope(event) {
    const isEditing = Boolean(event);
    if (applyScope) applyScope.hidden = !isEditing;
    if (!isEditing) return;
    const originalStart = state.originalStartKey || state.selectedSourceKey;
    const originalEnd = state.originalEndKey || getAcademicEventEndKey(originalStart, event);
    const isRange = originalEnd > originalStart;
    const isRepeating = getAcademicRepeatType(event) !== "none";
    setAcademicApplyScope(isRepeating ? "single" : (isRange ? "series" : "single"));
    if (isRepeating) syncAcademicDatesForScope("single");
  }

  function removeAcademicEventAt(sourceKey, index) {
    const events = getUserAcademicEventsForKey(userEvents, sourceKey);
    if (!events[index]) return null;
    const [removed] = events.splice(index, 1);
    setUserAcademicEventsForKey(userEvents, sourceKey, events);
    return removed;
  }

  function addAcademicSkipDate(event, key) {
    const skipDates = Array.isArray(event.skipDates) ? event.skipDates : [];
    if (!skipDates.includes(key)) event.skipDates = [...skipDates, key].sort();
  }

  function reorderAcademicEventsForKey(key, fromIndex, toIndex) {
    const nextEvents = getUserAcademicEventsForKey(userEvents, key);
    if (!nextEvents[fromIndex] || !nextEvents[toIndex] || fromIndex === toIndex) return false;
    const [moved] = nextEvents.splice(fromIndex, 1);
    nextEvents.splice(toIndex, 0, moved);
    setUserAcademicEventsForKey(userEvents, key, nextEvents);
    return true;
  }

  function getAcademicDragTarget(clientX, clientY, key) {
    const target = document.elementFromPoint(clientX, clientY);
    const pill = target && target.closest ? target.closest(".academic-pill[data-academic-date]") : null;
    if (!pill || pill.getAttribute("data-academic-date") !== key) return null;
    const index = Number(pill.getAttribute("data-academic-user-index"));
    return Number.isInteger(index) ? { pill, index } : null;
  }

  function clearAcademicDragTarget() {
    document.querySelectorAll(".academic-pill.is-drag-target").forEach(element => element.classList.remove("is-drag-target"));
  }

  function cleanupAcademicDrag() {
    if (academicDragState && academicDragState.pill) {
      academicDragState.pill.classList.remove("is-dragging");
    }
    clearAcademicDragTarget();
    academicDragState = null;
  }

  function startAcademicPillDrag(event, pill, academicEvent, key) {
    if (!isAcademicEditMode()) return;
    if (!academicEvent || academicEvent.source !== "user" || academicEvent.startKey !== key) return;
    if (getUserAcademicEventsForKey(userEvents, key).length < 2) return;
    academicDragState = {
      key,
      fromIndex: academicEvent.userIndex,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
      targetIndex: academicEvent.userIndex,
      pill
    };
    if (pill.setPointerCapture && event.pointerId !== undefined) {
      try { pill.setPointerCapture(event.pointerId); } catch(e) {}
    }
  }

  function moveAcademicPillDrag(event) {
    if (!academicDragState || academicDragState.pointerId !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - academicDragState.startX, event.clientY - academicDragState.startY);
    if (!academicDragState.dragging && distance < 8) return;
    academicDragState.dragging = true;
    academicDragState.pill.classList.add("is-dragging");
    event.preventDefault();
    const target = getAcademicDragTarget(event.clientX, event.clientY, academicDragState.key);
    clearAcademicDragTarget();
    if (target && target.index !== academicDragState.fromIndex) {
      academicDragState.targetIndex = target.index;
      target.pill.classList.add("is-drag-target");
    } else {
      academicDragState.targetIndex = academicDragState.fromIndex;
    }
  }

  function endAcademicPillDrag(event) {
    if (!academicDragState || academicDragState.pointerId !== event.pointerId) return;
    const dragState = academicDragState;
    if (dragState.dragging) {
      event.preventDefault();
      event.stopPropagation();
      suppressAcademicClickUntil = Date.now() + 350;
      if (reorderAcademicEventsForKey(dragState.key, dragState.fromIndex, dragState.targetIndex)) {
        renderAll();
        setStatus("일정 순서를 변경했습니다.");
      }
    }
    cleanupAcademicDrag();
  }

  function getMonthGridDates() {
    const first = new Date(state.year, state.month, 1);
    const start = new Date(state.year, state.month, 1 - first.getDay());
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
  }

  function selectDate(key, userEventIndex = null, sourceKey = key, prefillEvent = null) {
    state.selectedKey = key;
    state.selectedSourceKey = sourceKey || key;
    state.selectedUserEventIndex = Number.isInteger(userEventIndex) ? userEventIndex : null;
    state.selectedOccurrenceKey = key;
    state.prefillEvent = prefillEvent || null;
    const userEventList = getUserAcademicEventsForKey(userEvents, state.selectedSourceKey);
    const current = prefillEvent || (state.selectedUserEventIndex !== null ? (userEventList[state.selectedUserEventIndex] || {}) : {});
    const selectedEvent = getSelectedAcademicEvent();
    const editingEvent = selectedEvent || (state.selectedUserEventIndex !== null ? current : null);
    state.originalStartKey = editingEvent ? state.selectedSourceKey : null;
    state.originalEndKey = editingEvent ? getAcademicEventEndKey(state.selectedSourceKey, editingEvent) : null;
    if (titleInput) titleInput.value = current.title || "";
    if (dateInput) dateInput.value = editingEvent ? state.originalStartKey : key;
    if (endDateInput) endDateInput.value = editingEvent ? state.originalEndKey : key;
    if (doneInput) doneInput.checked = Boolean(current.done);
    if (includeWeekendsInput) includeWeekendsInput.checked = Boolean(current.includeWeekends);
    setAcademicRepeat((editingEvent && editingEvent.repeat) || current.repeat || "none");
    setAcademicColor(current.color || "blue");
    if (memoInput) memoInput.value = current.memo || "";
    if (urlInput) urlInput.value = current.url || "";
    updateAcademicApplyScope(editingEvent);
    renderCalendar();
  }

  function toggleAcademicDayDone(key) {
    if (!isAcademicEditMode()) return;
    const occurrences = getUserAcademicEventOccurrencesForKey(userEvents, key);
    if (!occurrences.length) return;
    const nextDone = !occurrences.every(({ event }) => Boolean(event.done));

    occurrences.forEach(({ event, startKey, endKey, occurrenceStartKey }) => {
      if (Boolean(event.done) === nextDone) return;
      const isRepeatingOccurrence = getAcademicRepeatType(event) !== "none" || occurrenceStartKey !== startKey;
      if (!isRepeatingOccurrence && startKey === endKey) {
        event.done = nextDone;
        return;
      }

      addAcademicSkipDate(event, key);
      const dayEvents = getUserAcademicEventsForKey(userEvents, key);
      dayEvents.push({
        ...event,
        endDate: key,
        done: nextDone,
        repeat: "none",
        skipDates: [],
        seriesId: createAcademicSeriesId(),
        parentSeriesId: event.seriesId || ""
      });
      setUserAcademicEventsForKey(userEvents, key, dayEvents);
    });

    state.selectedKey = key;
    renderAll();
    setStatus(nextDone ? "해당 날짜의 일정을 모두 완료했습니다." : "해당 날짜의 일정 완료를 모두 해제했습니다.");
  }

  function openAcademicModal(key, userEventIndex = null, sourceKey = key, prefillEvent = null) {
    if (!isAcademicEditMode()) {
      selectDate(key, userEventIndex, sourceKey, prefillEvent);
      return;
    }
    hideAcademicMemoTooltip();
    selectDate(key, userEventIndex, sourceKey, prefillEvent);
    if (modal) {
      lockAcademicModalScroll();
      modal.hidden = false;
      document.body.classList.add("modal-open");
    }
    if (titleInput) {
      window.setTimeout(() => titleInput.focus({ preventScroll: true }), 30);
    }
  }

  function closeAcademicModal() {
    if (modal) modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (modal) modal.classList.remove("is-expanded");
    unlockAcademicModalScroll();
  }

  function renderCalendar() {
    const dates = getMonthGridDates();
    if (monthLabel) monthLabel.textContent = `${state.year}년 ${state.month + 1}월`;
    grid.innerHTML = "";

    dates.forEach(date => {
      const key = makeAcademicKey(date);
      const events = getAcademicEventsForKey(key, userEvents);
      const userOccurrences = getUserAcademicEventOccurrencesForKey(userEvents, key);
      const isCurrentMonth = date.getMonth() === state.month;
      const isToday = key === makeAcademicKey(today);
      const isSelected = key === state.selectedKey;
      const hasHoliday = events.some(event => event.type === "holiday");
      const day = date.getDay();
      const button = document.createElement("button");
      button.type = "button";
      button.className = [
        "academic-day",
        isCurrentMonth ? "" : "is-other-month",
        isToday ? "is-today" : "",
        isSelected ? "is-selected" : "",
        hasHoliday ? "is-holiday" : "",
        day === 0 ? "is-sunday" : "",
        day === 6 ? "is-saturday" : ""
      ].filter(Boolean).join(" ");
      button.setAttribute("aria-label", formatAcademicDate(key));
      button.innerHTML = `
        <div class="academic-date-line">
          <span class="academic-date-num">${date.getDate()}</span>
          ${events.length ? `<span class="academic-pill-count">${events.length}</span>` : ""}
        </div>
      `;
      const pillCount = button.querySelector(".academic-pill-count");
      if (pillCount && userOccurrences.length && isAcademicEditMode()) {
        const allDone = userOccurrences.every(({ event }) => Boolean(event.done));
        pillCount.classList.add("is-actionable");
        pillCount.title = allDone ? "이 날짜 일정 전체 완료 해제" : "이 날짜 일정 전체 완료";
        pillCount.addEventListener("click", clickEvent => {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          toggleAcademicDayDone(key);
        });
      }
      events.slice(0, 3).forEach(event => {
        const pill = document.createElement("span");
        pill.className = `academic-pill ${event.type} ${event.color ? `color-${event.color}` : ""} ${event.done ? "is-done" : ""} ${event.weight === "bold" ? "is-bold" : ""}`;
        pill.textContent = event.title;
        if (event.source === "user" && event.startKey === key && getUserAcademicEventsForKey(userEvents, key).length > 1) {
          pill.classList.add("is-sortable");
          pill.setAttribute("data-academic-date", key);
          pill.setAttribute("data-academic-user-index", String(event.userIndex));
          pill.setAttribute("aria-label", `${event.title} 일정 순서 바꾸기`);
          pill.addEventListener("pointerdown", pointerEvent => startAcademicPillDrag(pointerEvent, pill, event, key));
          pill.addEventListener("pointermove", moveAcademicPillDrag);
          pill.addEventListener("pointerup", endAcademicPillDrag);
          pill.addEventListener("pointercancel", cleanupAcademicDrag);
        }
        if (event.memo) {
          pill.setAttribute("data-academic-memo", event.memo);
          pill.setAttribute("title", event.memo);
        }
        pill.addEventListener("click", clickEvent => {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
          if (Date.now() < suppressAcademicClickUntil) return;
          if (event.source !== "user") return;
          if (!isCurrentMonth) {
            state.year = date.getFullYear();
            state.month = date.getMonth();
          }
          openAcademicModal(key, event.userIndex, event.startKey, event);
          renderWeeklyTable();
        });
        button.appendChild(pill);
      });
      if (events.length > 3) {
        const more = document.createElement("span");
        more.className = "academic-pill anniversary";
        more.textContent = `+${events.length - 3}개 더`;
        more.addEventListener("click", clickEvent => {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
        });
        button.appendChild(more);
      }
      button.addEventListener("click", () => {
        if (Date.now() < suppressAcademicClickUntil) return;
        if (!isCurrentMonth) {
          state.year = date.getFullYear();
          state.month = date.getMonth();
        }
        openAcademicModal(key);
        renderWeeklyTable();
      });
      grid.appendChild(button);
    });
  }

  function getWeeks() {
    const dates = getMonthGridDates();
    return [0, 7, 14, 21, 28, 35].map((startIndex, index) => {
      const weekDates = dates.slice(startIndex, startIndex + 7);
      return {
        label: `${index + 1}주차`,
        dates: weekDates,
        range: `${weekDates[0].getMonth() + 1}/${weekDates[0].getDate()} ~ ${weekDates[6].getMonth() + 1}/${weekDates[6].getDate()}`
      };
    });
  }

  function renderWeeklyTable() {
    if (!weekList) return;
    const todayKey = makeAcademicKey(new Date());
    weekList.innerHTML = "";

    getWeeks().forEach(week => {
      const weekEvents = [];
      const visibleWeekDates = week.dates.filter(date => {
        if (date.getMonth() !== state.month) return false;
        return makeAcademicKey(date) >= todayKey;
      });
      if (!visibleWeekDates.length) return;

      visibleWeekDates.forEach(date => {
        const key = makeAcademicKey(date);
        const events = getAcademicEventsForKey(key, userEvents);
        events.forEach(event => weekEvents.push({ key, event }));
      });

      const group = document.createElement("section");
      group.className = "academic-week-group";
      const weekId = `${state.year}-${padAcademicDate(state.month + 1)}-${week.label}`;
      const isCurrentWeek = week.dates.some(date => makeAcademicKey(date) === todayKey);
      const hasManualState = Object.prototype.hasOwnProperty.call(academicWeekCollapsed, weekId);
      const isCollapsed = hasManualState ? academicWeekCollapsed[weekId] : !isCurrentWeek;
      group.classList.toggle("is-collapsed", isCollapsed);
      group.innerHTML = `
        <button class="academic-week-range" type="button" aria-expanded="${isCollapsed ? "false" : "true"}">
          <span class="academic-week-range-text">${week.range}</span>
          <span class="academic-week-toggle" aria-hidden="true"></span>
        </button>
        <div class="academic-week-items" ${isCollapsed ? "hidden" : ""}></div>
      `;
      const rangeButton = group.querySelector(".academic-week-range");
      const items = group.querySelector(".academic-week-items");
      rangeButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const nextCollapsed = !group.classList.contains("is-collapsed");
        academicWeekCollapsed[weekId] = nextCollapsed;
        group.classList.toggle("is-collapsed", nextCollapsed);
        rangeButton.setAttribute("aria-expanded", nextCollapsed ? "false" : "true");
        items.hidden = nextCollapsed;
      });
      if (weekEvents.length) {
        weekEvents.forEach(({ key, event }) => {
          const row = document.createElement("button");
          row.type = "button";
          row.className = [
            "academic-week-row",
            event.color ? `color-${event.color}` : "",
            event.done ? "is-done" : ""
          ].filter(Boolean).join(" ");
          const memoPreview = event.memo ? `<small class="academic-week-memo">${escapeAcademicHtml(event.memo)}</small>` : "";
          const statusBadge = event.done ? `<em class="academic-week-status">완료</em>` : "";
          row.innerHTML = `
            <span class="academic-week-date">${formatAcademicWeekDate(key)}</span>
            <span class="academic-week-content">
              <strong>${escapeAcademicHtml(event.title)}</strong>
              ${memoPreview}
            </span>
            ${statusBadge}
          `;
          if (event.memo) {
            row.setAttribute("data-academic-memo", event.memo);
            row.setAttribute("title", event.memo);
          }
          row.addEventListener("click", () => {
            if (!isAcademicEditMode()) {
              selectDate(key);
              return;
            }
            openAcademicModal(
              key,
              event.source === "user" ? event.userIndex : null,
              event.source === "user" ? event.startKey : key,
              event.source === "user" ? event : null
            );
          });
          items.appendChild(row);
        });
      } else {
        items.innerHTML = `<span class="academic-empty">등록된 일정 없음</span>`;
      }
      weekList.appendChild(group);
    });
  }

  function renderAll() {
    renderCalendar();
    renderWeeklyTable();
  }

  window.addEventListener("kknutrition:cloud-data-applied", event => {
    if (!event.detail || event.detail.key !== ACADEMIC_EVENTS_KEY) return;
    if (isAcademicEditMode()) {
      setStatus("수정 중이라 외부 학사일정 갱신은 저장 후 반영됩니다.");
      return;
    }
    userEvents = readAcademicEvents();
    renderAll();
    setStatus("다른 기기의 최신 학사일정을 불러왔습니다.");
  });

  function saveSelectedDate() {
    if (!isAcademicEditMode()) return;
    const key = dateInput && dateInput.value ? dateInput.value : state.selectedKey;
    const endKey = endDateInput && endDateInput.value && endDateInput.value >= key ? endDateInput.value : key;
    const original = getSelectedAcademicEvent();
    const originalStartKey = state.originalStartKey || state.selectedSourceKey;
    const originalEndKey = original ? (state.originalEndKey || getAcademicEventEndKey(originalStartKey, original)) : key;
    const scope = original ? getAcademicApplyScope() : "new";
    const entry = {
      title: titleInput ? titleInput.value.trim() : "",
      memo: memoInput ? memoInput.value.trim() : "",
      url: urlInput ? urlInput.value.trim() : "",
      endDate: endKey,
      done: doneInput ? doneInput.checked : false,
      includeWeekends: includeWeekendsInput ? includeWeekendsInput.checked : false,
      repeat: getAcademicRepeat(),
      weight: "normal",
      color: colorInput ? colorInput.value : "blue",
      seriesId: original && original.seriesId ? original.seriesId : createAcademicSeriesId()
    };
    const hasContent = Boolean(entry.title || entry.memo || entry.url);
    if (!hasContent) {
      setStatus("일정 제목, 메모 또는 URL 중 하나를 입력해 주세요.");
      if (titleInput) titleInput.focus({ preventScroll: true });
      return;
    }

    if (!original) {
      if (hasContent) {
        const nextEvents = getUserAcademicEventsForKey(userEvents, key);
        nextEvents.push(entry);
        setUserAcademicEventsForKey(userEvents, key, nextEvents);
      }
    } else if (scope === "single") {
      const isRange = originalEndKey > originalStartKey;
      const isRepeating = getAcademicRepeatType(original) !== "none";
      if (isRepeating) {
        addAcademicSkipDate(original, state.selectedOccurrenceKey);
        setUserAcademicEventsForKey(userEvents, originalStartKey, getUserAcademicEventsForKey(userEvents, originalStartKey));
        if (hasContent) {
          const nextEvents = getUserAcademicEventsForKey(userEvents, state.selectedOccurrenceKey);
          nextEvents.push({
            ...entry,
            endDate: state.selectedOccurrenceKey,
            repeat: "none",
            seriesId: createAcademicSeriesId(),
            parentSeriesId: original.seriesId || ""
          });
          setUserAcademicEventsForKey(userEvents, state.selectedOccurrenceKey, nextEvents);
        }
      } else if (!isRange) {
        removeAcademicEventAt(originalStartKey, state.selectedUserEventIndex);
        if (hasContent) {
          entry.endDate = key;
          const nextEvents = getUserAcademicEventsForKey(userEvents, key);
          nextEvents.push(entry);
          setUserAcademicEventsForKey(userEvents, key, nextEvents);
        }
      } else {
        addAcademicSkipDate(original, state.selectedOccurrenceKey);
        setUserAcademicEventsForKey(userEvents, originalStartKey, getUserAcademicEventsForKey(userEvents, originalStartKey));
        if (hasContent) {
          const nextEvents = getUserAcademicEventsForKey(userEvents, state.selectedOccurrenceKey);
          nextEvents.push({ ...entry, endDate: state.selectedOccurrenceKey, seriesId: createAcademicSeriesId(), parentSeriesId: original.seriesId || "" });
          setUserAcademicEventsForKey(userEvents, state.selectedOccurrenceKey, nextEvents);
        }
      }
    } else if (scope === "series") {
      const originalEvents = getUserAcademicEventsForKey(userEvents, originalStartKey);
      entry.endDate = originalEndKey;
      entry.seriesId = original.seriesId || entry.seriesId;
      if (hasContent) {
        originalEvents[state.selectedUserEventIndex] = entry;
      } else {
        originalEvents.splice(state.selectedUserEventIndex, 1);
      }
      setUserAcademicEventsForKey(userEvents, originalStartKey, originalEvents);
    } else {
      removeAcademicEventAt(originalStartKey, state.selectedUserEventIndex);
      if (hasContent) {
        const nextEvents = getUserAcademicEventsForKey(userEvents, key);
        nextEvents.push({ ...entry, seriesId: original.seriesId || entry.seriesId });
        setUserAcademicEventsForKey(userEvents, key, nextEvents);
      }
    }
    state.selectedKey = key;
    state.selectedSourceKey = key;
    state.selectedUserEventIndex = null;
    state.prefillEvent = null;
    state.originalStartKey = null;
    state.originalEndKey = null;
    const nextDate = parseAcademicKey(key);
    state.year = nextDate.getFullYear();
    state.month = nextDate.getMonth();
    renderAll();
    setStatus("수정 내용이 임시 반영되었습니다.");
    closeAcademicModal();
  }

  if (prevBtn) prevBtn.addEventListener("click", () => {
    state.month -= 1;
    if (state.month < 0) {
      state.month = 11;
      state.year -= 1;
    }
    state.selectedKey = makeAcademicKey(new Date(state.year, state.month, 1));
    selectDate(state.selectedKey);
    renderWeeklyTable();
  });

  if (nextBtn) nextBtn.addEventListener("click", () => {
    state.month += 1;
    if (state.month > 11) {
      state.month = 0;
      state.year += 1;
    }
    state.selectedKey = makeAcademicKey(new Date(state.year, state.month, 1));
    selectDate(state.selectedKey);
    renderWeeklyTable();
  });

  if (todayBtn) todayBtn.addEventListener("click", () => {
    state.year = today.getFullYear();
    state.month = today.getMonth();
    selectDate(makeAcademicKey(today));
    renderWeeklyTable();
  });

  colorButtons.forEach(button => {
    button.addEventListener("click", () => {
      setAcademicColor(button.getAttribute("data-academic-color") || "blue");
    });
  });

  Array.from(repeatInputs).forEach(input => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      Array.from(repeatInputs).forEach(other => {
        if (other !== input) other.checked = false;
      });
    });
  });

  applyScopeInputs.forEach(input => {
    input.addEventListener("change", () => {
      if (input.checked) syncAcademicDatesForScope(input.value);
    });
  });

  if (saveBtn) saveBtn.addEventListener("click", saveSelectedDate);
  if (clearBtn) clearBtn.addEventListener("click", () => {
    if (!isAcademicEditMode()) return;
    if (titleInput) titleInput.value = "";
    if (memoInput) memoInput.value = "";
    if (urlInput) urlInput.value = "";
    if (endDateInput) endDateInput.value = dateInput && dateInput.value ? dateInput.value : state.selectedKey;
    if (doneInput) doneInput.checked = false;
    if (includeWeekendsInput) includeWeekendsInput.checked = false;
    setAcademicColor("blue");
    const original = getSelectedAcademicEvent();
    if (original) {
      const originalEndKey = state.originalEndKey || getAcademicEventEndKey(state.selectedSourceKey, original);
      if (originalEndKey > state.selectedSourceKey && state.selectedOccurrenceKey !== state.selectedSourceKey) {
        addAcademicSkipDate(original, state.selectedOccurrenceKey);
        setUserAcademicEventsForKey(userEvents, state.selectedSourceKey, getUserAcademicEventsForKey(userEvents, state.selectedSourceKey));
      } else {
        removeAcademicEventAt(state.selectedSourceKey, state.selectedUserEventIndex);
      }
      state.selectedUserEventIndex = null;
      state.prefillEvent = null;
      state.originalStartKey = null;
      state.originalEndKey = null;
    }
    renderAll();
    setStatus("수정 내용이 임시 반영되었습니다.");
    closeAcademicModal();
  });
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeAcademicModal);
  if (modal) {
    modal.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
    });
  }
  if (fullscreenBtn && modal) {
    fullscreenBtn.addEventListener("click", () => {
      modal.classList.toggle("is-expanded");
    });
  }
  [grid, weekList].forEach(container => {
    if (!container) return;
    container.addEventListener("mouseover", event => {
      const target = getAcademicMemoTarget(event);
      if (target) showAcademicMemoTooltip(target);
    });
    container.addEventListener("mouseout", event => {
      const target = getAcademicMemoTarget(event);
      if (target && (!event.relatedTarget || !target.contains(event.relatedTarget))) hideAcademicMemoTooltip();
    });
    container.addEventListener("focusin", event => {
      const target = getAcademicMemoTarget(event);
      if (target) showAcademicMemoTooltip(target);
    });
    container.addEventListener("focusout", event => {
      const target = getAcademicMemoTarget(event);
      if (target) hideAcademicMemoTooltip();
    });
  });
  window.addEventListener("scroll", hideAcademicMemoTooltip, { passive: true });
  if (dateInput && endDateInput) {
    dateInput.addEventListener("change", () => {
      if (!endDateInput.value || endDateInput.value < dateInput.value) endDateInput.value = dateInput.value;
    });
  }
  [titleInput, memoInput, urlInput, dateInput, endDateInput].forEach(input => {
    if (input) input.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") saveSelectedDate();
    });
  });

  selectDate(state.selectedKey);
  renderWeeklyTable();
});

function initHomeHeroKkulMotion() {
  const hero = document.querySelector("#home.page-section > main.wrap > .hero");
  const image = document.querySelector("#home .hero img.hero-asset");
  const shadow = document.querySelector("#home .hero .home-kkul-shadow");
  if (!hero || !image || !shadow) return;

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion && reduceMotion.matches) return;

  const period = 6400;
  const lift = 7;
  let frameId = 0;
  let isVisible = false;
  let scale = 1;
  let isCompact = false;

  function readScale() {
    const style = getComputedStyle(image);
    const explicit = parseFloat(style.getPropertyValue("--home-kkul-float-scale"));
    if (Number.isFinite(explicit)) return explicit;
    const heroScale = parseFloat(style.getPropertyValue("--kkul-hero-scale"));
    return Number.isFinite(heroScale) ? heroScale : 1;
  }

  function tick(now) {
    frameId = 0;
    if (!isVisible || document.hidden || (reduceMotion && reduceMotion.matches)) return;
    const x = isCompact ? "-50%" : "0px";
    const phase = (1 - Math.cos((now % period) / period * Math.PI * 2)) / 2;
    const y = (isCompact ? 4 : 18) - phase * lift;
    const shadowScaleX = 0.9 + phase * 0.22;
    const shadowScaleY = 0.82 + phase * 0.16;
    const shadowOpacity = 0.2 + phase * 0.12;

    image.style.setProperty("transform", `translateX(${x}) translateY(${y.toFixed(2)}px) scale(${scale})`, "important");
    shadow.style.opacity = shadowOpacity.toFixed(3);
    shadow.style.transform = `translateX(-50%) scaleX(${shadowScaleX.toFixed(3)}) scaleY(${shadowScaleY.toFixed(3)})`;
    frameId = window.requestAnimationFrame(tick);
  }

  function updateMotion() {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    if (!isVisible || document.hidden || (reduceMotion && reduceMotion.matches)) return;
    isCompact = window.innerWidth <= 620;
    scale = isCompact ? 1.34 : readScale();
    frameId = window.requestAnimationFrame(tick);
  }

  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
      updateMotion();
    });
    observer.observe(hero);
  } else {
    isVisible = true;
    updateMotion();
  }
  document.addEventListener("visibilitychange", updateMotion);
  window.addEventListener("resize", updateMotion, { passive: true });
  window.addEventListener("pageshow", updateMotion);
  if (reduceMotion && reduceMotion.addEventListener) reduceMotion.addEventListener("change", updateMotion);
  window.addEventListener("pagehide", () => {
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  });
}

function normalizeVendorGroups(groups) {
  const result = [];
  (Array.isArray(groups) ? groups : []).forEach(group => {
    const value = String(group || "").trim();
    if (value && !result.includes(value)) result.push(value);
  });
  return result.length ? result : VENDOR_GROUPS_DEFAULT.slice();
}

function readVendorGroups() {
  try {
    const parsed = JSON.parse(localStorage.getItem(VENDOR_GROUPS_KEY) || "null");
    if (Array.isArray(parsed)) return normalizeVendorGroups(parsed);
  } catch(e) {}
  return VENDOR_GROUPS_DEFAULT.slice();
}

function saveVendorGroups(groups, options = {}) {
  try {
    const value = JSON.stringify(normalizeVendorGroups(groups));
    localStorage.setItem(VENDOR_GROUPS_KEY, value);
    if (options.sync !== false) notifyNoteDataChanged(VENDOR_GROUPS_KEY, value);
  } catch(e) {}
}

document.addEventListener("DOMContentLoaded", initHomeHeroKkulMotion);


