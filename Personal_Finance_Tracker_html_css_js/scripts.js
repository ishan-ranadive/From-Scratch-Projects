
'use strict';

// ==========================================
// 1. ELEMENT REFERENCES
// ==========================================

const STORAGE_KEY = 'expenses';
const VALID_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Other'];

const expenseTable = document.getElementById('expense-table');
const totalExpenseDisplay = document.getElementById('total-expense');
const categoryFilter = document.getElementById('category-filter');
const addExpenseButton = document.getElementById('add-expense');

const expenseName = document.getElementById('expense-name');
const expenseAmount = document.getElementById('expense-amount');
const expenseCategory = document.getElementById('expense-category');
const expenseDate = document.getElementById('expense-date');

const editName = document.getElementById('edit-expense-name');
const editAmount = document.getElementById('edit-expense-amount');
const editCategory = document.getElementById('edit-expense-category');
const editDate = document.getElementById('edit-expense-date');

let expenses = loadExpenses();
let editingExpenseId = null;
let deletingExpenseId = null;


// ==========================================
// 2. LOAD EXPENSES FROM LOCAL STORAGE
// ==========================================

function loadExpenses() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '[]'
        );

        if (!Array.isArray(saved)) return [];

        return saved.filter(item =>
            item &&
            item.id !== undefined &&
            typeof item.name === 'string' &&
            Number.isFinite(Number(item.amount)) &&
            typeof item.category === 'string' &&
            typeof item.date === 'string'
        ).map(item => ({
            id: item.id,
            name: item.name,
            amount: Number(item.amount),
            category: item.category,
            date: item.date
        }));

    } catch (error) {
        console.error('Could not read saved expenses:', error);

        alert(
            'Your saved expenses could not be read. ' +
            'Check whether browser storage is available.'
        );

        return [];
    }
}


// ==========================================
// 3. SAVE EXPENSES TO LOCAL STORAGE
// ==========================================

function saveExpenses() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(expenses)
        );

        return true;

    } catch (error) {
        console.error('Could not save expenses:', error);

        alert(
            'Could not save this expense. ' +
            'Your browser storage may be full or unavailable.'
        );

        return false;
    }
}


// ==========================================
// 4. FILTER EXPENSES
// ==========================================

function getVisibleExpenses() {

    const selectedCategory = categoryFilter.value;

    return selectedCategory === 'All'
        ? expenses
        : expenses.filter(expense =>
            expense.category === selectedCategory
        );
}


// ==========================================
// 5. FORMAT AMOUNT
// ==========================================

function formatAmount(amount) {
    return Number(amount).toFixed(2);
}


// ==========================================
// 6. UPDATE WEBSITE UI
// ==========================================

function updateUI() {

    const visibleExpenses = getVisibleExpenses();

    expenseTable.replaceChildren();

    if (visibleExpenses.length === 0) {

        const row = document.createElement('tr');

        const cell = document.createElement('td');

        cell.colSpan = 5;
        cell.className = 'empty-table-message';

        cell.textContent = expenses.length === 0
            ? 'No expenses recorded.'
            : 'No expenses found in this category.';

        row.appendChild(cell);

        expenseTable.appendChild(row);

    } else {

        visibleExpenses.forEach(expense => {

            const row = document.createElement('tr');

            const nameCell = document.createElement('td');
            nameCell.textContent = expense.name;

            const amountCell = document.createElement('td');
            amountCell.textContent =
                `$${formatAmount(expense.amount)}`;

            const categoryCell = document.createElement('td');
            categoryCell.textContent = expense.category;

            const dateCell = document.createElement('td');
            dateCell.textContent = expense.date;

            const actionCell = document.createElement('td');
            actionCell.className = 'actions';

            // Edit button
            const editButton = document.createElement('button');

            editButton.type = 'button';
            editButton.className = 'edit-btn';
            editButton.textContent = 'Edit';

            editButton.dataset.action = 'edit';
            editButton.dataset.id = String(expense.id);

            // Delete button
            const deleteButton = document.createElement('button');

            deleteButton.type = 'button';
            deleteButton.className = 'delete-btn';
            deleteButton.textContent = 'Delete';

            deleteButton.dataset.action = 'delete';
            deleteButton.dataset.id = String(expense.id);

            actionCell.append(editButton, deleteButton);

            row.append(
                nameCell,
                amountCell,
                categoryCell,
                dateCell,
                actionCell
            );

            expenseTable.appendChild(row);

        });
    }

    // Calculate total only for currently visible expenses
    const visibleTotal = visibleExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    totalExpenseDisplay.textContent =
        formatAmount(visibleTotal);
}


// ==========================================
// 7. VALIDATE EXPENSE INPUTS
// ==========================================

function validateExpense(name, amountValue, category, date) {

    const amount = Number(amountValue);

    if (!name) {
        alert('Please enter an expense name.');
        return null;
    }

    if (
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert('Please enter an amount greater than zero.');
        return null;
    }

    if (!VALID_CATEGORIES.includes(category)) {
        alert('Please select a valid category.');
        return null;
    }

    if (!date) {
        alert('Please select a date.');
        return null;
    }

    return {
        name,
        amount,
        category,
        date
    };
}


// ==========================================
// 8. ENABLE / DISABLE ADD EXPENSE BUTTON
// ==========================================

function checkInputs() {

    const nameIsValid =
        expenseName.value.trim().length > 0;

    const amount = Number(expenseAmount.value);

    const amountIsValid =
        expenseAmount.value !== '' &&
        Number.isFinite(amount) &&
        amount > 0;

    const categoryIsValid =
        VALID_CATEGORIES.includes(expenseCategory.value);

    const dateIsValid =
        expenseDate.value !== '';

    addExpenseButton.disabled = !(
        nameIsValid &&
        amountIsValid &&
        categoryIsValid &&
        dateIsValid
    );
}


// Listen for changes in input fields

[
    expenseName,
    expenseAmount,
    expenseCategory,
    expenseDate
].forEach(input => {

    input.addEventListener('input', checkInputs);

    input.addEventListener('change', checkInputs);

});


// ==========================================
// 9. ADD NEW EXPENSE
// ==========================================

addExpenseButton.addEventListener('click', () => {

    const data = validateExpense(
        expenseName.value.trim(),
        expenseAmount.value,
        expenseCategory.value,
        expenseDate.value
    );

    if (!data) return;

    const expense = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        ...data
    };

    expenses.push(expense);

    if (!saveExpenses()) {

        expenses.pop();

        return;
    }

    // Clear input fields

    expenseName.value = '';
    expenseAmount.value = '';
    expenseCategory.value = '';
    expenseDate.value = '';

    checkInputs();

    updateUI();

});


// ==========================================
// 10. OPEN EDIT EXPENSE MODAL
// ==========================================

function openEditModal(id) {

    const expense = expenses.find(
        item => String(item.id) === String(id)
    );

    if (!expense) return;

    editName.value = expense.name;
    editAmount.value = expense.amount;
    editCategory.value = expense.category;
    editDate.value = expense.date;

    editingExpenseId = expense.id;

    openModal('edit-modal');
}


// ==========================================
// 11. OPEN DELETE EXPENSE MODAL
// ==========================================

function openDeleteModal(id) {

    const expense = expenses.find(
        item => String(item.id) === String(id)
    );

    if (!expense) return;

    deletingExpenseId = expense.id;

    openModal('delete-modal');
}


// ==========================================
// 12. HANDLE EDIT AND DELETE BUTTON CLICKS
// ==========================================

expenseTable.addEventListener('click', event => {

    const button = event.target.closest(
        'button[data-action]'
    );

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === 'edit') {
        openEditModal(id);
    }

    if (button.dataset.action === 'delete') {
        openDeleteModal(id);
    }

});


// ==========================================
// 13. SAVE EDITED EXPENSE
// ==========================================

document.getElementById('confirm-edit')
    .addEventListener('click', () => {

        const data = validateExpense(
            editName.value.trim(),
            editAmount.value,
            editCategory.value,
            editDate.value
        );

        if (!data) return;

        const index = expenses.findIndex(
            item =>
                String(item.id) === String(editingExpenseId)
        );

        if (index === -1) {

            alert(
                'This expense could not be found. ' +
                'Please refresh the page and try again.'
            );

            closeModal('edit-modal');

            return;
        }

        const previousExpense = expenses[index];

        expenses[index] = {
            id: previousExpense.id,
            ...data
        };

        if (!saveExpenses()) {

            expenses[index] = previousExpense;

            return;
        }

        closeModal('edit-modal');

        editingExpenseId = null;

        updateUI();

    });


// ==========================================
// 14. CONFIRM DELETE EXPENSE
// ==========================================

document.getElementById('confirm-delete')
    .addEventListener('click', () => {

        const index = expenses.findIndex(
            item =>
                String(item.id) === String(deletingExpenseId)
        );

        if (index === -1) {

            closeModal('delete-modal');

            return;
        }

        const [deletedExpense] = expenses.splice(index, 1);

        if (!saveExpenses()) {

            expenses.splice(index, 0, deletedExpense);

            return;
        }

        deletingExpenseId = null;

        closeModal('delete-modal');

        updateUI();

    });


// ==========================================
// 15. OPEN MODAL
// ==========================================

function openModal(modalId) {

    const modal = document.getElementById(modalId);

    if (modal) {
        modal.style.display = 'flex';
    }

}


// ==========================================
// 16. CLOSE MODAL
// ==========================================

function closeModal(modalId) {

    const modal = document.getElementById(modalId);

    if (modal) {
        modal.style.display = 'none';
    }

}


// ==========================================
// 17. MODAL CANCEL BUTTONS
// ==========================================

document.querySelectorAll('[data-close-modal]')
    .forEach(button => {

        button.addEventListener('click', () => {

            closeModal(button.dataset.closeModal);

        });

    });


// Close modal when clicking outside its content

document.querySelectorAll('.modal')
    .forEach(modal => {

        modal.addEventListener('click', event => {

            if (event.target === modal) {
                closeModal(modal.id);
            }

        });

    });


// Close modal using Escape key

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

        document.querySelectorAll('.modal')
            .forEach(modal => {

                closeModal(modal.id);

            });

    }

});


// ==========================================
// 18. FILTER BY CATEGORY
// ==========================================

categoryFilter.addEventListener('change', () => {

    updateUI();

});


// ==========================================
// 19. INITIAL WEBSITE LOAD
// ==========================================

updateUI();

checkInputs();
