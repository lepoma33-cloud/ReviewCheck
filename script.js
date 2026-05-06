const suspiciousWords = [
  "скидка",
  "огонь",
  "топ",
  "советую",
  "лучший",
  "идеально",
  "супер",
  "рекомендую"
];

const detailMarkers = [
  "день",
  "дня",
  "неделю",
  "месяц",
  "размер",
  "см",
  "мм",
  "кг",
  "час",
  "заряд",
  "батар",
  "доставка",
  "упаков",
  "материал",
  "цвет",
  "шов",
  "экран"
];

let lastAnalysis = null;

document.addEventListener("DOMContentLoaded", () => {
  const analyzeButton = document.getElementById("analyzeButton");
  const truthfulButton = document.getElementById("truthfulButton");
  const clearButton = document.getElementById("clearButton");

  if (analyzeButton) {
    analyzeButton.addEventListener("click", analyzeReview);
  }

  if (truthfulButton) {
    truthfulButton.addEventListener("click", generateTruthfulReview);
  }

  if (clearButton) {
    clearButton.addEventListener("click", clearForm);
  }
});

function showError(message) {
  const error = document.getElementById("errorMessage");
  error.textContent = message;
  error.style.display = "block";
}

function hideError() {
  const error = document.getElementById("errorMessage");
  error.textContent = "";
  error.style.display = "none";
}

function analyzeReview() {
  hideError();
  const text = document.getElementById("reviewInput").value.trim();

  if (!text) {
    showError("Введите текст отзыва для проверки.");
    return null;
  }

  let fakeRisk = 0;
  const criteria = [];
  const lowerText = text.toLowerCase();

  const exclamationCount = (text.match(/!/g) || []).length;
  if (exclamationCount > 2) {
    fakeRisk += 10;
    criteria.push({
      name: "Слишком много восклицательных знаков",
      value: "+10%"
    });
  }

  const hasNumbers = /\d/.test(text);
  const hasDetailMarkers = detailMarkers.some(marker => lowerText.includes(marker));

  if (!hasNumbers && !hasDetailMarkers) {
    fakeRisk += 20;
    criteria.push({
      name: "Нет конкретных деталей использования",
      value: "+20%"
    });
  }

  const letters = text.replace(/[^а-яa-z]/gi, "");
  const upperLetters = text.replace(/[^А-ЯA-Z]/g, "");
  const uppercaseRatio = letters.length > 0 ? upperLetters.length / letters.length : 0;

  if (uppercaseRatio >= 0.8 && letters.length > 5) {
    fakeRisk += 15;
    criteria.push({
      name: "Отзыв почти полностью написан заглавными буквами",
      value: "+15%"
    });
  }

  const foundWords = suspiciousWords.filter(word => lowerText.includes(word));
  if (foundWords.length > 0) {
    const wordRisk = foundWords.length * 5;
    fakeRisk += wordRisk;
    criteria.push({
      name: "Найдены рекламные маркеры: " + foundWords.join(", "),
      value: `+${wordRisk}%`
    });
  }

  if (text.length < 25) {
    fakeRisk += 10;
    criteria.push({
      name: "Отзыв слишком короткий",
      value: "+10%"
    });
  }

  fakeRisk = Math.min(fakeRisk, 95);
  const sincerity = Math.max(5, 100 - fakeRisk);

  lastAnalysis = {
    text,
    fakeRisk,
    sincerity,
    foundWords,
    criteria
  };

  updateResult(sincerity, fakeRisk, criteria);
  highlightSuspiciousText(text, foundWords);

  return lastAnalysis;
}

function updateResult(sincerity, fakeRisk, criteria) {
  const score = document.getElementById("sincerityScore");
  const speedometer = document.getElementById("speedometer");
  const riskLabel = document.getElementById("riskLabel");
  const summary = document.getElementById("summary");
  const criteriaList = document.getElementById("criteriaList");

  score.textContent = sincerity + "%";

  const degrees = Math.round((sincerity / 100) * 360);
  speedometer.style.background = `conic-gradient(#22c55e 0deg, #22c55e ${degrees}deg, #e5e7eb ${degrees}deg)`;

  riskLabel.className = "risk-label";

  if (fakeRisk < 25) {
    riskLabel.classList.add("risk-low");
    riskLabel.textContent = "Низкий риск накрутки";
    summary.textContent = "Отзыв выглядит достаточно естественным: выраженных признаков искусственности не обнаружено.";
  } else if (fakeRisk < 55) {
    riskLabel.classList.add("risk-medium");
    riskLabel.textContent = "Средний риск накрутки";
    summary.textContent = "В отзыве присутствуют отдельные признаки рекламности или недостаточной конкретики.";
  } else {
    riskLabel.classList.add("risk-high");
    riskLabel.textContent = "Высокий риск накрутки";
    summary.textContent = "Отзыв содержит несколько признаков искусственного продвижения товара.";
  }

  if (criteria.length === 0) {
    criteriaList.innerHTML = `<div class="criteria-item"><span>Критерии риска не сработали</span><span>0%</span></div>`;
    return;
  }

  criteriaList.innerHTML = criteria.map(item => `
    <div class="criteria-item">
      <span>${item.name}</span>
      <span>${item.value}</span>
    </div>
  `).join("");
}

function highlightSuspiciousText(text, foundWords) {
  let result = escapeHtml(text);

  foundWords.forEach(word => {
    const regex = new RegExp(`(${escapeRegExp(word)})`, "gi");
    result = result.replace(regex, "<mark>$1</mark>");
  });

  result = result.replace(/!{2,}/g, match => `<mark>${match}</mark>`);

  document.getElementById("highlightedReview").innerHTML = result;
  document.getElementById("truthfulReview").classList.add("hidden");
}

function generateTruthfulReview() {
  hideError();
  const text = document.getElementById("reviewInput").value.trim();

  if (!text) {
    showError("Сначала вставьте текст отзыва.");
    return;
  }

  if (!lastAnalysis || lastAnalysis.text !== text) {
    analyzeReview();
  }

  let rewritten = text;

  const replacements = [
    [/\bогонь\b/gi, "хороший по качеству"],
    [/\bтоп\b/gi, "соответствует ожиданиям"],
    [/\bсупер\b/gi, "достаточно удобный"],
    [/\bлучший\b/gi, "хороший"],
    [/\bидеально\b/gi, "подошло для моей задачи"],
    [/всем\s+советую/gi, "могу рекомендовать после личного использования"],
    [/\bсоветую\b/gi, "могу рекомендовать"],
    [/\bрекомендую\b/gi, "могу рекомендовать"],
    [/\bскидка\b/gi, "цена на момент покупки была приемлемой"]
  ];

  replacements.forEach(([pattern, replacement]) => {
    rewritten = rewritten.replace(pattern, replacement);
  });

  rewritten = rewritten
    .replace(/!+/g, ".")
    .replace(/\.{2,}/g, ".")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  rewritten = rewritten.charAt(0).toUpperCase() + rewritten.slice(1);

  if (!/[.!?]$/.test(rewritten)) {
    rewritten += ".";
  }

  const addition = " Пользовался товаром несколько дней, поэтому оценка основана на личном опыте. Из плюсов можно отметить соответствие описанию, из минусов — перед покупкой стоит внимательно проверить характеристики.";

  const truthfulBlock = document.getElementById("truthfulReview");
  truthfulBlock.classList.remove("hidden");
  truthfulBlock.textContent = "Более естественная версия отзыва:\n" + rewritten + addition;
  truthfulBlock.scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearForm() {
  hideError();
  document.getElementById("reviewInput").value = "";
  document.getElementById("sincerityScore").textContent = "—";
  document.getElementById("speedometer").style.background = "conic-gradient(#22c55e 0deg, #e5e7eb 0deg)";
  document.getElementById("riskLabel").className = "risk-label risk-wait";
  document.getElementById("riskLabel").textContent = "Ожидает проверки";
  document.getElementById("summary").textContent = "После проверки здесь появится краткий вывод о степени доверия к отзыву.";
  document.getElementById("criteriaList").innerHTML = "";
  document.getElementById("highlightedReview").textContent = "Пока нет данных для отображения.";
  document.getElementById("truthfulReview").classList.add("hidden");
  lastAnalysis = null;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
