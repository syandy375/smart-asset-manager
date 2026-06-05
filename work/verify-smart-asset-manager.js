const fs = require("fs");
const vm = require("vm");

function createElement(id) {
  return {
    id,
    value: "",
    textContent: "",
    innerHTML: "",
    dataset: {},
    listeners: {},
    classList: {
      values: new Set(),
      add(name) {
        this.values.add(name);
      },
      remove(name) {
        this.values.delete(name);
      },
      contains(name) {
        return this.values.has(name);
      },
      toggle(name, force) {
        const shouldAdd = force === undefined ? !this.values.has(name) : Boolean(force);
        if (shouldAdd) {
          this.values.add(name);
        } else {
          this.values.delete(name);
        }
        return shouldAdd;
      }
    },
    addEventListener(type, handler) {
      this.listeners[type] = handler;
    },
    focus() {},
    reset() {},
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    }
  };
}

const ids = [
  "totalAssets", "rentedAssets", "availableAssets", "overdueAssets",
  "assetForm", "editingAssetId", "assetName", "assetCategory", "assetMaker",
  "assetModelNumber", "assetSerialNumber", "assetPurchaseDate", "assetLocation",
  "assetNote", "submitAssetButton", "cancelEditButton", "formModeBadge",
  "keywordSearch", "statusFilter", "assetTableBody", "historyTableBody",
  "resetButton", "rentalDialog", "rentalForm", "rentalAssetId",
  "rentalTargetName", "rentalUserName", "rentalDepartment", "rentalEmail",
  "rentalDate", "rentalDueDate", "rentalNote", "closeRentalDialog",
  "cancelRentalButton", "assetDetailDialog", "detailAssetTitle",
  "detailBasicInfo", "detailUsageInfo", "closeDetailDialog",
  "detailEditButton", "detailRentButton", "detailReturnButton",
  "detailCloseButton"
];

const elementMap = Object.fromEntries(ids.map(id => [id, createElement(id)]));
const tabButtons = ["asset-list", "asset-form", "rental-history"].map(tabId => {
  const button = createElement(`tab-${tabId}`);
  button.dataset.tab = tabId;
  if (tabId === "asset-list") {
    button.classList.add("active");
  }
  return button;
});
const tabPanels = ["asset-list", "asset-form", "rental-history"].map(tabId => {
  const panel = createElement(tabId);
  if (tabId === "asset-list") {
    panel.classList.add("active");
  }
  return panel;
});
elementMap.statusFilter.value = "すべて";
elementMap.assetForm.reset = () => {
  for (const id of [
    "assetName", "assetCategory", "assetMaker", "assetModelNumber",
    "assetSerialNumber", "assetPurchaseDate", "assetLocation", "assetNote"
  ]) {
    elementMap[id].value = "";
  }
};
elementMap.rentalForm.reset = () => {
  for (const id of [
    "rentalUserName", "rentalDepartment", "rentalEmail", "rentalDate",
    "rentalDueDate", "rentalNote"
  ]) {
    elementMap[id].value = "";
  }
};

const storage = {};
const context = {
  console,
  document: {
    getElementById(id) {
      if (!elementMap[id]) {
        throw new Error(`Missing fake element: ${id}`);
      }
      return elementMap[id];
    },
    querySelectorAll(selector) {
      if (selector === ".tab-button") {
        return tabButtons;
      }
      if (selector === ".tab-panel") {
        return tabPanels;
      }
      return [];
    }
  },
  localStorage: {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null;
    },
    setItem(key, value) {
      storage[key] = String(value);
    },
    removeItem(key) {
      delete storage[key];
    }
  },
  confirm() {
    return true;
  },
  alert(message) {
    throw new Error(message);
  }
};

vm.createContext(context);
vm.runInContext(fs.readFileSync("script.js", "utf8"), context, { filename: "script.js" });

function run(code) {
  return vm.runInContext(code, context);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

assert(run("assets.length") === 5, "初回サンプルデータが5件ではありません");
run("switchTab('asset-form')");
assert(tabButtons[1].classList.contains("active"), "タブボタンのactive切り替えに失敗しました");
assert(tabPanels[1].classList.contains("active"), "タブパネルのactive切り替えに失敗しました");
run("switchTab('asset-list')");
assert(run("assets.filter(isOverdue).length") >= 1, "期限超過サンプルがありません");
assert(elementMap.assetTableBody.innerHTML.includes("期限超過"), "期限超過ラベルが表示されていません");

elementMap.assetName.value = "検証用プロジェクター";
elementMap.assetCategory.value = "会議機器";
elementMap.assetMaker.value = "Epson";
elementMap.assetModelNumber.value = "EB-W06";
elementMap.assetSerialNumber.value = "TEST001";
elementMap.assetPurchaseDate.value = "2026-06-01";
elementMap.assetLocation.value = "本社 会議室B";
elementMap.assetNote.value = "自動検証";
run("handleAssetSubmit({ preventDefault() {} })");
assert(run("assets.some(asset => asset.name === '検証用プロジェクター')"), "備品登録に失敗しました");

run("startEditAsset('A006')");
elementMap.assetLocation.value = "本社 会議室C";
run("handleAssetSubmit({ preventDefault() {} })");
assert(run("assets.find(asset => asset.id === 'A006').location") === "本社 会議室C", "備品編集に失敗しました");

run("openRentalDialog('A006')");
elementMap.rentalUserName.value = "田中 太郎";
elementMap.rentalDepartment.value = "総務部";
elementMap.rentalEmail.value = "tanaka@example.com";
elementMap.rentalDate.value = "2026-06-04";
elementMap.rentalDueDate.value = "2026-06-20";
elementMap.rentalNote.value = "検証貸出";
run("handleRentalSubmit({ preventDefault() {} })");
assert(run("assets.find(asset => asset.id === 'A006').status") === "貸出中", "貸出登録に失敗しました");
assert(run("rentalHistory.some(history => history.assetId === 'A006' && history.status === '貸出中')"), "貸出履歴の登録に失敗しました");

run("returnAsset('A006')");
assert(run("assets.find(asset => asset.id === 'A006').status") === "利用可能", "返却登録に失敗しました");
assert(run("rentalHistory.find(history => history.assetId === 'A006').returnDate !== ''"), "返却日が履歴に記録されていません");

elementMap.keywordSearch.value = "iPad";
elementMap.statusFilter.value = "貸出中";
run("renderAssetTable()");
assert(elementMap.assetTableBody.innerHTML.includes("iPad"), "検索またはステータス絞り込みに失敗しました");

run("deleteAsset('A006')");
assert(!run("assets.some(asset => asset.id === 'A006')"), "備品削除に失敗しました");

assert(storage["smartAssetManager.assets"], "localStorageに備品データが保存されていません");
run("resetToSampleData()");
assert(run("assets.length") === 5, "リセット後にサンプルデータへ戻っていません");

console.log("All Smart Asset Manager checks passed");
