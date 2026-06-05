const STORAGE_KEYS = {
  assets: "smartAssetManager.assets",
  rentalHistory: "smartAssetManager.rentalHistory",
  initialized: "smartAssetManager.initialized"
};

const STATUS = {
  available: "利用可能",
  rented: "貸出中"
};

let assets = [];
let rentalHistory = [];

const elements = {
  tabButtons: document.querySelectorAll(".tab-button"),
  tabPanels: document.querySelectorAll(".tab-panel"),
  totalAssets: document.getElementById("totalAssets"),
  rentedAssets: document.getElementById("rentedAssets"),
  availableAssets: document.getElementById("availableAssets"),
  overdueAssets: document.getElementById("overdueAssets"),
  assetForm: document.getElementById("assetForm"),
  editingAssetId: document.getElementById("editingAssetId"),
  assetName: document.getElementById("assetName"),
  assetCategory: document.getElementById("assetCategory"),
  assetMaker: document.getElementById("assetMaker"),
  assetModelNumber: document.getElementById("assetModelNumber"),
  assetSerialNumber: document.getElementById("assetSerialNumber"),
  assetPurchaseDate: document.getElementById("assetPurchaseDate"),
  assetLocation: document.getElementById("assetLocation"),
  assetNote: document.getElementById("assetNote"),
  submitAssetButton: document.getElementById("submitAssetButton"),
  cancelEditButton: document.getElementById("cancelEditButton"),
  formModeBadge: document.getElementById("formModeBadge"),
  keywordSearch: document.getElementById("keywordSearch"),
  statusFilter: document.getElementById("statusFilter"),
  assetTableBody: document.getElementById("assetTableBody"),
  historyTableBody: document.getElementById("historyTableBody"),
  resetButton: document.getElementById("resetButton"),
  rentalDialog: document.getElementById("rentalDialog"),
  rentalForm: document.getElementById("rentalForm"),
  rentalAssetId: document.getElementById("rentalAssetId"),
  rentalTargetName: document.getElementById("rentalTargetName"),
  rentalUserName: document.getElementById("rentalUserName"),
  rentalDepartment: document.getElementById("rentalDepartment"),
  rentalEmail: document.getElementById("rentalEmail"),
  rentalDate: document.getElementById("rentalDate"),
  rentalDueDate: document.getElementById("rentalDueDate"),
  rentalNote: document.getElementById("rentalNote"),
  closeRentalDialog: document.getElementById("closeRentalDialog"),
  cancelRentalButton: document.getElementById("cancelRentalButton"),
  assetDetailDialog: document.getElementById("assetDetailDialog"),
  detailAssetTitle: document.getElementById("detailAssetTitle"),
  detailBasicInfo: document.getElementById("detailBasicInfo"),
  detailUsageInfo: document.getElementById("detailUsageInfo"),
  closeDetailDialog: document.getElementById("closeDetailDialog"),
  detailEditButton: document.getElementById("detailEditButton"),
  detailRentButton: document.getElementById("detailRentButton"),
  detailReturnButton: document.getElementById("detailReturnButton"),
  detailCloseButton: document.getElementById("detailCloseButton")
};

function createSampleAssets() {
  const today = getTodayString();
  const overdueDate = addDays(today, -3);
  const futureDate = addDays(today, 14);

  return [
    {
      id: "A001",
      name: "ノートPC",
      category: "PC",
      maker: "Dell",
      modelNumber: "Latitude 5440",
      serialNumber: "SN123456",
      purchaseDate: "2025-04-01",
      location: "本社 保管棚A",
      status: STATUS.rented,
      currentUser: "山田 花子",
      currentDepartment: "営業部",
      currentEmail: "yamada@example.com",
      dueDate: overdueDate,
      note: "期限超過表示の確認用サンプル",
      createdAt: today,
      updatedAt: today
    },
    {
      id: "A002",
      name: "モニター",
      category: "ディスプレイ",
      maker: "EIZO",
      modelNumber: "FlexScan EV2480",
      serialNumber: "MN2480001",
      purchaseDate: "2025-06-12",
      location: "本社 保管棚B",
      status: STATUS.available,
      currentUser: "",
      currentDepartment: "",
      currentEmail: "",
      dueDate: "",
      note: "",
      createdAt: today,
      updatedAt: today
    },
    {
      id: "A003",
      name: "iPad",
      category: "タブレット",
      maker: "Apple",
      modelNumber: "iPad Air",
      serialNumber: "IPAD2026001",
      purchaseDate: "2026-01-20",
      location: "東京支社 受付",
      status: STATUS.rented,
      currentUser: "佐藤 一郎",
      currentDepartment: "企画部",
      currentEmail: "sato@example.com",
      dueDate: futureDate,
      note: "",
      createdAt: today,
      updatedAt: today
    },
    {
      id: "A004",
      name: "ワイヤレスマウス",
      category: "周辺機器",
      maker: "Logicool",
      modelNumber: "M650",
      serialNumber: "MOUSE65001",
      purchaseDate: "2025-11-05",
      location: "本社 保管棚C",
      status: STATUS.available,
      currentUser: "",
      currentDepartment: "",
      currentEmail: "",
      dueDate: "",
      note: "予備あり",
      createdAt: today,
      updatedAt: today
    },
    {
      id: "A005",
      name: "Webカメラ",
      category: "会議機器",
      maker: "Anker",
      modelNumber: "PowerConf C200",
      serialNumber: "CAMC20001",
      purchaseDate: "2025-09-15",
      location: "会議室A",
      status: STATUS.available,
      currentUser: "",
      currentDepartment: "",
      currentEmail: "",
      dueDate: "",
      note: "オンライン会議用",
      createdAt: today,
      updatedAt: today
    }
  ];
}

function createSampleHistory() {
  const today = getTodayString();
  return [
    {
      rentalId: "R001",
      assetId: "A001",
      assetName: "ノートPC",
      userName: "山田 花子",
      department: "営業部",
      email: "yamada@example.com",
      rentalDate: addDays(today, -17),
      dueDate: addDays(today, -3),
      returnDate: "",
      status: STATUS.rented,
      note: "サンプル貸出履歴",
      createdAt: today,
      updatedAt: today
    },
    {
      rentalId: "R002",
      assetId: "A003",
      assetName: "iPad",
      userName: "佐藤 一郎",
      department: "企画部",
      email: "sato@example.com",
      rentalDate: today,
      dueDate: addDays(today, 14),
      returnDate: "",
      status: STATUS.rented,
      note: "",
      createdAt: today,
      updatedAt: today
    }
  ];
}

function initializeData() {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.initialized);

  if (!isInitialized) {
    assets = createSampleAssets();
    rentalHistory = createSampleHistory();
    saveData();
    localStorage.setItem(STORAGE_KEYS.initialized, "true");
    return;
  }

  assets = JSON.parse(localStorage.getItem(STORAGE_KEYS.assets) || "[]");
  rentalHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.rentalHistory) || "[]");
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.assets, JSON.stringify(assets));
  localStorage.setItem(STORAGE_KEYS.rentalHistory, JSON.stringify(rentalHistory));
}

function getTodayString() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function isOverdue(asset) {
  return asset.status === STATUS.rented && asset.dueDate && asset.dueDate < getTodayString();
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getAssetIcon(asset) {
  const text = `${asset.name} ${asset.category}`.toLowerCase();

  if (text.includes("pc") || text.includes("ノート") || text.includes("パソコン")) {
    return "💻";
  }

  if (text.includes("モニター") || text.includes("ディスプレイ")) {
    return "🖥️";
  }

  if (text.includes("ipad") || text.includes("タブレット")) {
    return "📱";
  }

  if (text.includes("マウス")) {
    return "🖱️";
  }

  if (text.includes("カメラ")) {
    return "📷";
  }

  return "📦";
}

function getCurrentRental(assetId) {
  return [...rentalHistory]
    .reverse()
    .find(history => history.assetId === assetId && history.status === STATUS.rented && !history.returnDate);
}

function getAssetStatusBadge(asset) {
  if (isOverdue(asset)) {
    return '<span class="status-badge status-overdue">期限超過</span>';
  }

  const statusClass = asset.status === STATUS.available ? "status-available" : "status-rented";
  return `<span class="status-badge ${statusClass}">${escapeHtml(asset.status)}</span>`;
}

function createDetailRows(rows) {
  return rows.map(row => `
    <dt>${escapeHtml(row.label)}</dt>
    <dd>${row.html || escapeHtml(row.value) || "-"}</dd>
  `).join("");
}

function generateNextId(items, fieldName, prefix) {
  const maxNumber = items.reduce((max, item) => {
    const rawId = item[fieldName] || "";
    const number = Number(rawId.replace(prefix, ""));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 0);

  return `${prefix}${String(maxNumber + 1).padStart(3, "0")}`;
}

function renderDashboard() {
  elements.totalAssets.textContent = assets.length;
  elements.rentedAssets.textContent = assets.filter(asset => asset.status === STATUS.rented).length;
  elements.availableAssets.textContent = assets.filter(asset => asset.status === STATUS.available).length;
  elements.overdueAssets.textContent = assets.filter(isOverdue).length;
}

function renderAssetTable() {
  const keyword = elements.keywordSearch.value.trim().toLowerCase();
  const status = elements.statusFilter.value;

  const filteredAssets = assets.filter(asset => {
    const searchableText = [
      asset.name,
      asset.category,
      asset.maker,
      asset.modelNumber,
      asset.currentUser,
      asset.location
    ].join(" ").toLowerCase();

    const matchesKeyword = !keyword || searchableText.includes(keyword);
    const matchesStatus = status === "すべて" || asset.status === status;
    return matchesKeyword && matchesStatus;
  });

  if (filteredAssets.length === 0) {
    elements.assetTableBody.innerHTML = '<tr><td colspan="8" class="empty-message">該当する備品がありません。</td></tr>';
    return;
  }

  elements.assetTableBody.innerHTML = filteredAssets.map(asset => {
    const overdue = isOverdue(asset);
    const dueDateText = asset.dueDate || "-";
    const overdueLabel = overdue ? '<span class="overdue-label">期限超過</span>' : "";
    const rentalButton = asset.status === STATUS.available
      ? `<button type="button" class="btn btn-warning" data-action="rent" data-id="${asset.id}">貸出</button>`
      : `<button type="button" class="btn btn-return" data-action="return" data-id="${asset.id}">返却</button>`;

    return `
      <tr class="clickable-row ${overdue ? "overdue-row" : ""}" data-id="${asset.id}" tabindex="0" aria-label="${escapeHtml(asset.name)} の詳細を表示">
        <td>${escapeHtml(asset.id)}</td>
        <td>
          <span class="asset-name-cell">
            <span class="asset-icon" aria-hidden="true">${getAssetIcon(asset)}</span>
            ${escapeHtml(asset.name)}
          </span>
        </td>
        <td>${escapeHtml(asset.category)}</td>
        <td>${getAssetStatusBadge(asset)}</td>
        <td>${escapeHtml(asset.currentUser) || "-"}</td>
        <td>${escapeHtml(asset.location) || "-"}</td>
        <td>${escapeHtml(dueDateText)} ${overdueLabel}</td>
        <td>
          <div class="actions">
            <button type="button" class="btn btn-edit" data-action="edit" data-id="${asset.id}">編集</button>
            ${rentalButton}
            <button type="button" class="btn btn-delete" data-action="delete" data-id="${asset.id}">削除</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderHistoryTable() {
  if (rentalHistory.length === 0) {
    elements.historyTableBody.innerHTML = '<tr><td colspan="11" class="empty-message">貸出履歴はまだありません。</td></tr>';
    return;
  }

  const sortedHistory = [...rentalHistory].sort((a, b) => b.rentalId.localeCompare(a.rentalId));

  elements.historyTableBody.innerHTML = sortedHistory.map(history => `
    <tr>
      <td>${escapeHtml(history.rentalId)}</td>
      <td>${escapeHtml(history.assetId)}</td>
      <td>${escapeHtml(history.assetName)}</td>
      <td>${escapeHtml(history.userName)}</td>
      <td>${escapeHtml(history.department) || "-"}</td>
      <td>${escapeHtml(history.email) || "-"}</td>
      <td>${escapeHtml(history.rentalDate)}</td>
      <td>${escapeHtml(history.dueDate)}</td>
      <td>${escapeHtml(history.returnDate) || "-"}</td>
      <td><span class="status-badge ${history.status === STATUS.rented ? "status-rented" : "status-available"}">${escapeHtml(history.status)}</span></td>
      <td>${escapeHtml(history.note) || "-"}</td>
    </tr>
  `).join("");
}

function renderApp() {
  renderDashboard();
  renderAssetTable();
  renderHistoryTable();
}

function switchTab(tabId) {
  elements.tabButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tabId);
  });

  elements.tabPanels.forEach(panel => {
    panel.classList.toggle("active", panel.id === tabId);
  });
}

function openAssetDetailDialog(assetId) {
  const asset = assets.find(item => item.id === assetId);
  if (!asset) {
    return;
  }

  const currentRental = getCurrentRental(asset.id);
  elements.assetDetailDialog.dataset.assetId = asset.id;
  elements.detailAssetTitle.textContent = `${asset.id} / ${asset.name}`;

  elements.detailBasicInfo.innerHTML = createDetailRows([
    { label: "備品ID", value: asset.id },
    { label: "備品名", value: asset.name },
    { label: "カテゴリ", value: asset.category },
    { label: "メーカー", value: asset.maker },
    { label: "型番", value: asset.modelNumber },
    { label: "シリアル番号", value: asset.serialNumber },
    { label: "購入日", value: asset.purchaseDate },
    { label: "保管場所", value: asset.location },
    { label: "ステータス", html: getAssetStatusBadge(asset) },
    { label: "備考", value: asset.note }
  ]);

  elements.detailUsageInfo.innerHTML = createDetailRows([
    { label: "利用者名", value: asset.currentUser },
    { label: "所属", value: asset.currentDepartment },
    { label: "メールアドレス", value: asset.currentEmail },
    { label: "貸出日", value: currentRental ? currentRental.rentalDate : "" },
    { label: "返却予定日", value: asset.dueDate }
  ]);

  const isAvailable = asset.status === STATUS.available;
  elements.detailRentButton.classList.toggle("hidden", !isAvailable);
  elements.detailReturnButton.classList.toggle("hidden", isAvailable);

  if (typeof elements.assetDetailDialog.showModal === "function") {
    elements.assetDetailDialog.showModal();
  } else {
    alert("お使いのブラウザでは詳細ダイアログに対応していません。最新版のブラウザで開いてください。");
  }
}

function closeAssetDetailDialog() {
  elements.assetDetailDialog.close();
}

function clearAssetForm() {
  elements.assetForm.reset();
  elements.editingAssetId.value = "";
  elements.submitAssetButton.textContent = "登録";
  elements.formModeBadge.textContent = "新規登録";
  elements.cancelEditButton.classList.add("hidden");
}

function getAssetFormValue() {
  const now = new Date().toISOString();
  return {
    name: elements.assetName.value.trim(),
    category: elements.assetCategory.value.trim(),
    maker: elements.assetMaker.value.trim(),
    modelNumber: elements.assetModelNumber.value.trim(),
    serialNumber: elements.assetSerialNumber.value.trim(),
    purchaseDate: elements.assetPurchaseDate.value,
    location: elements.assetLocation.value.trim(),
    note: elements.assetNote.value.trim(),
    updatedAt: now
  };
}

function handleAssetSubmit(event) {
  event.preventDefault();

  const editingId = elements.editingAssetId.value;
  const formValue = getAssetFormValue();

  if (editingId) {
    assets = assets.map(asset => (
      asset.id === editingId
        ? { ...asset, ...formValue }
        : asset
    ));
  } else {
    const now = new Date().toISOString();
    assets.push({
      id: generateNextId(assets, "id", "A"),
      ...formValue,
      status: STATUS.available,
      currentUser: "",
      currentDepartment: "",
      currentEmail: "",
      dueDate: "",
      createdAt: now,
      updatedAt: now
    });
  }

  saveData();
  clearAssetForm();
  renderApp();
}

function startEditAsset(assetId) {
  const asset = assets.find(item => item.id === assetId);
  if (!asset) {
    return;
  }

  switchTab("asset-form");
  elements.editingAssetId.value = asset.id;
  elements.assetName.value = asset.name;
  elements.assetCategory.value = asset.category;
  elements.assetMaker.value = asset.maker;
  elements.assetModelNumber.value = asset.modelNumber;
  elements.assetSerialNumber.value = asset.serialNumber;
  elements.assetPurchaseDate.value = asset.purchaseDate;
  elements.assetLocation.value = asset.location;
  elements.assetNote.value = asset.note;
  elements.submitAssetButton.textContent = "編集";
  elements.formModeBadge.textContent = `${asset.id} を編集中`;
  elements.cancelEditButton.classList.remove("hidden");
  elements.assetName.focus();
}

function deleteAsset(assetId) {
  const asset = assets.find(item => item.id === assetId);
  if (!asset) {
    return;
  }

  if (!confirm(`${asset.name}（${asset.id}）を削除しますか？`)) {
    return;
  }

  assets = assets.filter(item => item.id !== assetId);
  rentalHistory = rentalHistory.filter(history => history.assetId !== assetId);
  saveData();
  clearAssetForm();
  renderApp();
}

function openRentalDialog(assetId) {
  const asset = assets.find(item => item.id === assetId);
  if (!asset) {
    return;
  }

  elements.rentalForm.reset();
  elements.rentalAssetId.value = asset.id;
  elements.rentalTargetName.textContent = `${asset.id} / ${asset.name}`;
  elements.rentalDate.value = getTodayString();
  elements.rentalDueDate.value = addDays(getTodayString(), 14);

  if (typeof elements.rentalDialog.showModal === "function") {
    elements.rentalDialog.showModal();
  } else {
    alert("お使いのブラウザでは貸出ダイアログに対応していません。最新版のブラウザで開いてください。");
  }
}

function closeRentalDialog() {
  elements.rentalDialog.close();
}

function handleRentalSubmit(event) {
  event.preventDefault();

  const assetId = elements.rentalAssetId.value;
  const asset = assets.find(item => item.id === assetId);

  if (!asset) {
    return;
  }

  const now = new Date().toISOString();
  const userName = elements.rentalUserName.value.trim();
  const department = elements.rentalDepartment.value.trim();
  const email = elements.rentalEmail.value.trim();
  const rentalDate = elements.rentalDate.value;
  const dueDate = elements.rentalDueDate.value;
  const note = elements.rentalNote.value.trim();

  asset.status = STATUS.rented;
  asset.currentUser = userName;
  asset.currentDepartment = department;
  asset.currentEmail = email;
  asset.dueDate = dueDate;
  asset.updatedAt = now;

  rentalHistory.push({
    rentalId: generateNextId(rentalHistory, "rentalId", "R"),
    assetId: asset.id,
    assetName: asset.name,
    userName,
    department,
    email,
    rentalDate,
    dueDate,
    returnDate: "",
    status: STATUS.rented,
    note,
    createdAt: now,
    updatedAt: now
  });

  saveData();
  closeRentalDialog();
  renderApp();
}

function returnAsset(assetId) {
  const asset = assets.find(item => item.id === assetId);
  if (!asset || asset.status !== STATUS.rented) {
    return;
  }

  if (!confirm(`${asset.name}（${asset.id}）を返却済みにしますか？`)) {
    return;
  }

  const now = new Date().toISOString();
  const activeHistory = getCurrentRental(assetId);

  asset.status = STATUS.available;
  asset.currentUser = "";
  asset.currentDepartment = "";
  asset.currentEmail = "";
  asset.dueDate = "";
  asset.updatedAt = now;

  if (activeHistory) {
    activeHistory.returnDate = getTodayString();
    activeHistory.status = "返却済み";
    activeHistory.updatedAt = now;
  }

  saveData();
  renderApp();
}

function resetToSampleData() {
  if (!confirm("保存済みデータを削除し、サンプルデータに戻しますか？")) {
    return;
  }

  localStorage.removeItem(STORAGE_KEYS.assets);
  localStorage.removeItem(STORAGE_KEYS.rentalHistory);
  localStorage.removeItem(STORAGE_KEYS.initialized);
  initializeData();
  clearAssetForm();
  renderApp();
}

function handleAssetTableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (button) {
    const action = button.dataset.action;
    const assetId = button.dataset.id;

    if (action === "edit") {
      startEditAsset(assetId);
    }

    if (action === "delete") {
      deleteAsset(assetId);
    }

    if (action === "rent") {
      openRentalDialog(assetId);
    }

    if (action === "return") {
      returnAsset(assetId);
    }

    return;
  }

  const row = event.target.closest("tr[data-id]");
  if (row) {
    openAssetDetailDialog(row.dataset.id);
  }
}

function handleAssetTableKeyDown(event) {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  const row = event.target.closest("tr[data-id]");
  if (!row) {
    return;
  }

  event.preventDefault();
  openAssetDetailDialog(row.dataset.id);
}

function handleDetailAction(action) {
  const assetId = elements.assetDetailDialog.dataset.assetId;
  if (!assetId) {
    return;
  }

  closeAssetDetailDialog();

  if (action === "edit") {
    startEditAsset(assetId);
  }

  if (action === "rent") {
    openRentalDialog(assetId);
  }

  if (action === "return") {
    returnAsset(assetId);
  }
}

function closeDialogOnBackdropClick(event) {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
}

function addEventListeners() {
  elements.tabButtons.forEach(button => {
    button.addEventListener("click", () => switchTab(button.dataset.tab));
  });
  elements.assetForm.addEventListener("submit", handleAssetSubmit);
  elements.cancelEditButton.addEventListener("click", clearAssetForm);
  elements.keywordSearch.addEventListener("input", renderAssetTable);
  elements.statusFilter.addEventListener("change", renderAssetTable);
  elements.assetTableBody.addEventListener("click", handleAssetTableClick);
  elements.assetTableBody.addEventListener("keydown", handleAssetTableKeyDown);
  elements.resetButton.addEventListener("click", resetToSampleData);
  elements.rentalForm.addEventListener("submit", handleRentalSubmit);
  elements.closeRentalDialog.addEventListener("click", closeRentalDialog);
  elements.cancelRentalButton.addEventListener("click", closeRentalDialog);
  elements.rentalDialog.addEventListener("click", closeDialogOnBackdropClick);
  elements.closeDetailDialog.addEventListener("click", closeAssetDetailDialog);
  elements.detailCloseButton.addEventListener("click", closeAssetDetailDialog);
  elements.detailEditButton.addEventListener("click", () => handleDetailAction("edit"));
  elements.detailRentButton.addEventListener("click", () => handleDetailAction("rent"));
  elements.detailReturnButton.addEventListener("click", () => handleDetailAction("return"));
  elements.assetDetailDialog.addEventListener("click", closeDialogOnBackdropClick);
}

initializeData();
addEventListeners();
renderApp();
