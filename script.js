let totalIncome = 0;
let totalExpense = 0;

let operations = [];

function formatMoney(amount) {
  return amount.toLocaleString("ru-RU") + " ₸";
}

function updateDashboard() {
  const balance = totalIncome - totalExpense;

  document.getElementById("balance").textContent = formatMoney(balance);
  document.getElementById("income").textContent = formatMoney(totalIncome);
  document.getElementById("expense").textContent = formatMoney(totalExpense);
  document.getElementById("profit").textContent = formatMoney(balance);

  const table = document.getElementById("operations");

  if (operations.length === 0) {
    table.innerHTML = '<tr><td colspan="3" class="empty">Әзірге операция жоқ</td></tr>';
    return;
  }

  table.innerHTML = operations.map(operation => `
    <tr>
      <td>${operation.name}</td>
      <td>${operation.type === "income" ? "Кіріс" : "Шығыс"}</td>
      <td style="color:${operation.type === "income" ? "#35c98a" : "#ff7417"}">
        ${operation.type === "income" ? "+" : "-"}${formatMoney(operation.amount)}
      </td>
    </tr>
  `).join("");
}

function addOperation() {
  const name = prompt("Операция атауын енгіз:");
  if (!name || !name.trim()) return;

  const type = prompt("Түрін таңда:\n1 — Кіріс\n2 — Шығыс");

  if (type !== "1" && type !== "2") {
    alert("1 немесе 2 енгіз!");
    return;
  }

  const amount = Number(prompt("Сомасын теңгемен енгіз:"));

  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Дұрыс соманы енгіз!");
    return;
  }

  const operation = {
    name: name.trim(),
    type: type === "1" ? "income" : "expense",
    amount: amount
  };

  operations.unshift(operation);

  if (operation.type === "income") {
    totalIncome += amount;
  } else {
    totalExpense += amount;
  }

  updateDashboard();
}

updateDashboard();
