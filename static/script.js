// ==============================
// Expense Tracker - JavaScript
// ==============================

const API_URL = "/transactions/";


// انتخاب عناصر HTML
const transactionForm = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("total-income");
const expenseElement = document.getElementById("total-expense");


// فرمت کردن مبلغ
function formatAmount(amount) {
    return Number(amount).toLocaleString("fa-IR") + " تومان";
}


// جلوگیری از ورود HTML مخرب به صفحه
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}


// نمایش پیام خطا
function showError(message) {
    alert(message);
}


// بررسی پاسخ سرور
async function checkResponse(response) {
    if (!response.ok) {
        throw new Error("خطا در ارتباط با سرور");
    }

    return response.json();
}


// ==============================
// دریافت خلاصه وضعیت مالی
// ==============================

async function loadSummary() {
    try {
        const response = await fetch(API_URL + "summary");

        const data = await checkResponse(response);

        balanceElement.textContent = formatAmount(data.balance);
        incomeElement.textContent = formatAmount(data.total_income);
        expenseElement.textContent = formatAmount(data.total_expense);

    } catch (error) {
        console.error("Summary Error:", error);
    }
}


// ==============================
// دریافت تراکنش‌ها
// ==============================

async function loadTransactions() {
    try {
        const response = await fetch(API_URL);

        const transactions = await checkResponse(response);

        displayTransactions(transactions);

    } catch (error) {
        console.error("Transactions Error:", error);

        transactionList.innerHTML = `
            <p class="empty-message">
                دریافت تراکنش‌ها با مشکل مواجه شد.
            </p>
        `;
    }
}


// ==============================
// نمایش تراکنش‌ها
// ==============================

function displayTransactions(transactions) {

    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <p class="empty-message">
                هنوز تراکنشی ثبت نشده است.
            </p>
        `;

        return;
    }

    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>شناسه</th>
                    <th>عنوان</th>
                    <th>دسته‌بندی</th>
                    <th>نوع</th>
                    <th>مبلغ</th>
                    <th>عملیات</th>
                </tr>
            </thead>

            <tbody>
    `;

    transactions.forEach(function (item) {

        const isIncome = item.type === "income";

        const typeText = isIncome ? "درآمد" : "هزینه";

        const category = item.category || "other";

        tableHTML += `
            <tr>
                <td>${item.id}</td>

                <td>${escapeHTML(item.title)}</td>

                <td>${escapeHTML(category)}</td>

                <td class="${isIncome ? "income-text" : "expense-text"}">
                    ${typeText}
                </td>

                <td>${formatAmount(item.amount)}</td>

                <td>
                    <button
                        class="delete-button"
                        data-id="${item.id}"
                        type="button"
                    >
                        حذف
                    </button>
                </td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
    `;

    transactionList.innerHTML = tableHTML;
}


// ==============================
// ثبت تراکنش جدید
// ==============================

transactionForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const transactionData = {
        title: document.getElementById("title").value.trim(),

        amount: Number(document.getElementById("amount").value),

        type: document.getElementById("type").value,

        category: "other"
    };

    if (!transactionData.title || transactionData.amount <= 0) {
        showError("لطفاً اطلاعات تراکنش را صحیح وارد کنید.");
        return;
    }

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(transactionData)

        });

        await checkResponse(response);

        transactionForm.reset();

        await loadTransactions();

        await loadSummary();

    } catch (error) {

        console.error("Create Error:", error);

        showError("ثبت تراکنش انجام نشد. اتصال سرور را بررسی کنید.");

    }

});


// ==============================
// حذف تراکنش
// ==============================

transactionList.addEventListener("click", async function (event) {

    const button = event.target.closest(".delete-button");

    if (!button) {
        return;
    }

    const transactionId = button.dataset.id;

    const confirmation = confirm("آیا از حذف این تراکنش مطمئن هستید؟");

    if (!confirmation) {
        return;
    }

    try {

        const response = await fetch(
            API_URL + transactionId,
            {
                method: "DELETE"
            }
        );

        await checkResponse(response);

        await loadTransactions();

        await loadSummary();

    } catch (error) {

        console.error("Delete Error:", error);

        showError("حذف تراکنش انجام نشد.");

    }

});


// ==============================
// اجرای اولیه برنامه
// ==============================

async function initializeApp() {

    await loadTransactions();

    await loadSummary();

}

initializeApp();