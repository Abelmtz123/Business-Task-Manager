"use strict";

let taskBank = {
    main: [],
    emergency: [],
    middle: [],
    quick: []
};

let activeTasks = {
    main: [],
    emergency: [],
    middle: [],
    quick: []
};

let completedTasks = [];

let dailyCounts = {
    date: "",
    main: 0,
    emergency: 0,
    middle: 0,
    quick: 0
};

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");
}

function getTodayKey() {
    return new Date().toLocaleDateString();
}

function showTodayDate() {
    const today = new Date();

    const dateText = today.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    document.getElementById("todayDate").textContent = "Today: " + dateText;
}

function checkDailyReset() {
    const today = getTodayKey();

    if (dailyCounts.date !== today) {
        dailyCounts = {
            date: today,
            main: 0,
            emergency: 0,
            middle: 0,
            quick: 0
        };
    }
}

function displayDailyCounter() {
    const counter = document.querySelector(".daily-counter");

    counter.innerHTML =
        "<span>Main: " + dailyCounts.main + "</span>" +
        "<span>Emergency: " + dailyCounts.emergency + "</span>" +
        "<span>Middle: " + dailyCounts.middle + "</span>" +
        "<span>Quick: " + dailyCounts.quick + "</span>";
}

function addTaskToBank(category) {
    const input = document.getElementById(category + "Input");
    const taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter a task.");
        return;
    }

    taskBank[category].push(taskText);
    input.value = "";

    fillActiveTasks();
    saveData();
    displayTaskBank();
    displayActiveTasks();
}

function fillActiveTasks() {
    fillCategory("main", 1);
    fillCategory("emergency", 1);
    fillCategory("middle", 3);
    fillCategory("quick", 5);
}

function fillCategory(category, maxActive) {
    while (activeTasks[category].length < maxActive && taskBank[category].length > 0) {
        const nextTask = taskBank[category].shift();
        activeTasks[category].push(nextTask);
    }
}

function completeTask(category, index) {
    const finishedTask = activeTasks[category].splice(index, 1)[0];

    completedTasks.push({
        text: finishedTask,
        category: category,
        date: getTodayKey()
    });

    dailyCounts[category]++;

    fillActiveTasks();
    saveData();
    displayActiveTasks();
    displayTaskBank();
    displayCompletedTasks();
    displayDailyCounter();
}

function displayActiveTasks() {
    displayActiveCategory("main", "mainTaskSlot");
    displayActiveCategory("emergency", "emergencyTaskSlot");
    displayActiveCategory("middle", "middleTaskSlots");
    displayActiveCategory("quick", "quickTaskSlots");
}

function displayActiveCategory(category, elementId) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";

    if (activeTasks[category].length === 0) {
        container.textContent = "No " + category + " task assigned";
        return;
    }

    activeTasks[category].forEach((task, index) => {
        const taskDiv = document.createElement("div");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.classList.add("task-checkbox");

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                completeTask(category, index);
            }
        });

        const label = document.createElement("span");
        label.textContent = " " + task;

        taskDiv.appendChild(checkbox);
        taskDiv.appendChild(label);
        container.appendChild(taskDiv);
    });
}

function displayCompletedTasks() {
    const container = document.getElementById("completedTasks");
    container.innerHTML = "";

    if (completedTasks.length === 0) {
        container.textContent = "No completed tasks yet";
        return;
    }

    completedTasks.forEach(task => {
        const taskDiv = document.createElement("div");
        taskDiv.textContent =
            task.date + " - " + task.category.toUpperCase() + ": " + task.text;

        container.appendChild(taskDiv);
    });
}

function displayTaskBank() {
    displayCategoryBank("main");
    displayCategoryBank("emergency");
    displayCategoryBank("middle");
    displayCategoryBank("quick");
}

function displayCategoryBank(category) {
    const list = document.getElementById(category + "Bank");
    list.innerHTML = "";

    taskBank[category].forEach((task, index) => {
        const li = document.createElement("li");
        li.classList.add("bank-task");

        const taskText = document.createElement("span");
        taskText.textContent = task;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const newTask = prompt("Edit task:", task);

            if (newTask !== null && newTask.trim() !== "") {
                taskBank[category][index] = newTask.trim();
                saveData();
                displayTaskBank();
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            const confirmDelete = confirm("Delete this task?");

            if (confirmDelete) {
                taskBank[category].splice(index, 1);
                saveData();
                displayTaskBank();
            }
        });

        li.appendChild(taskText);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        list.appendChild(li);
    });
}

function saveData() {
    localStorage.setItem("taskBank", JSON.stringify(taskBank));
    localStorage.setItem("activeTasks", JSON.stringify(activeTasks));
    localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
    localStorage.setItem("dailyCounts", JSON.stringify(dailyCounts));
}

function loadData() {
    const savedBank = localStorage.getItem("taskBank");
    const savedActive = localStorage.getItem("activeTasks");
    const savedCompleted = localStorage.getItem("completedTasks");
    const savedCounts = localStorage.getItem("dailyCounts");

    if (savedBank !== null) {
        taskBank = JSON.parse(savedBank);
    }

    if (savedActive !== null) {
        activeTasks = JSON.parse(savedActive);
    }

    if (savedCompleted !== null) {
        completedTasks = JSON.parse(savedCompleted);
    }

    if (savedCounts !== null) {
        dailyCounts = JSON.parse(savedCounts);
    }
}

showTodayDate();
loadData();
checkDailyReset();
fillActiveTasks();
saveData();
displayTaskBank();
displayActiveTasks();
displayCompletedTasks();
displayDailyCounter();