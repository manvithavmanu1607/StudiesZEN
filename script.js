// ==================================
// STUDYZEN - DATA STRUCTURES PROJECT
// ==================================

// Subjects
let subjects = [
    "Data Structures",
    "LDCO",
    "operating system"
];

const DEFAULT_SUBJECTS = [...subjects];

// Task data
let tasks = [];

let currentFilter = "All";


// ==================================
// DATA STRUCTURE 1: LINKED LIST
// ==================================

class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class TaskLinkedList {
    constructor() {
        this.head = null;
    }

    add(data) {
        const newNode = new Node(data);

        if (this.head === null) {
            this.head = newNode;
            return;
        }

        let current = this.head;

        while (current.next !== null) {
            current = current.next;
        }

        current.next = newNode;
    }

    getAll() {
        let result = [];
        let current = this.head;

        while (current !== null) {
            result.push(current.data);
            current = current.next;
        }

        return result;
    }
}


// ==================================
// DATA STRUCTURE 2: PRIORITY QUEUE
// ==================================

class PriorityQueue {
    constructor() {
        this.items = [];
    }

    enqueue(task) {
        this.items.push(task);

        const priorityValue = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        this.items.sort((a, b) => {
            return (priorityValue[a.priority] || 99) -
                   (priorityValue[b.priority] || 99);
        });
    }

    dequeue() {
        return this.items.shift();
    }

    getAll() {
        return this.items;
    }
}


// ==================================
// LOCAL STORAGE
// ==================================

function saveData() {
    localStorage.setItem(
        "studyzenSubjects",
        JSON.stringify(subjects)
    );

    localStorage.setItem(
        "studyzenDefaultSubjects",
        JSON.stringify(DEFAULT_SUBJECTS)
    );

    localStorage.setItem(
        "studyzenTasks",
        JSON.stringify(tasks)
    );
}

function loadData() {
    const savedSubjects = localStorage.getItem("studyzenSubjects");
    const savedDefaults = localStorage.getItem("studyzenDefaultSubjects");
    const savedTasks = localStorage.getItem("studyzenTasks");

    if (savedTasks) {
        try {
            const parsedTasks = JSON.parse(savedTasks);
            if (Array.isArray(parsedTasks)) {
                tasks = parsedTasks;
            }
        } catch (error) {
            console.warn("Could not parse saved tasks:", error);
        }
    }

    if (savedSubjects) {
        try {
            const parsedSubjects = JSON.parse(savedSubjects);
            if (Array.isArray(parsedSubjects)) {
                if (savedDefaults) {
                    const parsedDefaults = JSON.parse(savedDefaults);
                    if (JSON.stringify(parsedDefaults) !== JSON.stringify(DEFAULT_SUBJECTS)) {
                        const preserved = parsedSubjects.filter(
                            subject =>
                                !parsedDefaults.includes(subject) ||
                                tasks.some(task => task.subject === subject)
                        );
                        subjects = [...new Set([...DEFAULT_SUBJECTS, ...preserved])];
                        saveData();
                    } else {
                        subjects = parsedSubjects;
                    }
                } else {
                    const usedSubjects = parsedSubjects.filter(subject =>
                        tasks.some(task => task.subject === subject)
                    );
                    subjects = [...new Set([...DEFAULT_SUBJECTS, ...usedSubjects])];
                    saveData();
                }
            }
        } catch (error) {
            console.warn("Could not parse saved subjects:", error);
        }
    }
}


// ==================================
// DISPLAY SUBJECTS
// ==================================

function displaySubjects() {
    const subjectList = document.getElementById("subjectList");
    const taskSubject = document.getElementById("taskSubject");

    subjectList.innerHTML = "";
    taskSubject.innerHTML = '<option value="">Select subject</option>';

    subjects.forEach((subject, index) => {

        const card = document.createElement("div");
        card.className = "subject-card";

        const name = document.createElement("span");
        name.textContent = subject;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteSubject(index);
        });

        card.appendChild(name);
        card.appendChild(deleteButton);

        subjectList.appendChild(card);

        const option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;

        taskSubject.appendChild(option);
    });
}


// ==================================
// ADD SUBJECT
// ==================================

document.getElementById("subjectForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const input = document.getElementById("subjectInput");
        const subject = input.value.trim();

        if (subject === "") return;

        if (subjects.some(s => s.toLowerCase() === subject.toLowerCase())) {
            alert("This subject already exists!");
            return;
        }

        subjects.push(subject);

        saveData();
        displaySubjects();

        input.value = "";
    });


// ==================================
// DELETE SUBJECT
// ==================================

function deleteSubject(index) {

    const subject = subjects[index];

    const hasTasks = tasks.some(task => task.subject === subject);

    if (hasTasks) {
        alert("Delete or reassign this subject's tasks first.");
        return;
    }

    subjects.splice(index, 1);

    saveData();
    displaySubjects();
}


// ==================================
// ADD TASK
// ==================================

document.getElementById("taskForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("taskInput").value.trim();
        const subject = document.getElementById("taskSubject").value;
        const priority = document.getElementById("taskPriority").value;
        const date = document.getElementById("taskDate").value;

        if (!name || !subject || !date) {
            alert("Please fill all the task details.");
            return;
        }

        const task = {
            id: Date.now(),
            name: name,
            subject: subject,
            priority: priority,
            date: date,
            completed: false
        };

        tasks.push(task);

        saveData();
        displayTasks();
        updateDashboard();
        displayDeadlines();

        this.reset();
    });


// ==================================
// DISPLAY TASKS USING LINKED LIST
// ==================================

function displayTasks() {

    const taskList = document.getElementById("taskList");

    taskList.innerHTML = "";

    // Create linked list and group tasks by subject
    const linkedList = new TaskLinkedList();

    subjects.forEach(subject => {
        const subjectTasks = tasks.filter(
            task => task.subject === subject
        );

        linkedList.add({
            subject: subject,
            tasks: subjectTasks
        });
    });

    const otherTasks = tasks.filter(
        task => !subjects.includes(task.subject)
    );
    if (otherTasks.length > 0) {
        linkedList.add({
            subject: "Other",
            tasks: otherTasks
        });
    }

    const groupedTasks = linkedList.getAll();

    let displayedTasks = [];

    groupedTasks.forEach(group => {
        displayedTasks.push(...group.tasks);
    });

    // Priority queue
    const priorityQueue = new PriorityQueue();

    displayedTasks.forEach(task => {
        priorityQueue.enqueue(task);
    });

    displayedTasks = priorityQueue.getAll();

    // Apply filters
    if (currentFilter === "Pending") {
        displayedTasks = displayedTasks.filter(
            task => !task.completed
        );
    }

    if (currentFilter === "Completed") {
        displayedTasks = displayedTasks.filter(
            task => task.completed
        );
    }

    // Search
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    displayedTasks = displayedTasks.filter(task =>
        task.name.toLowerCase().includes(search) ||
        task.subject.toLowerCase().includes(search)
    );

    if (displayedTasks.length === 0) {
        taskList.innerHTML = "<p>No tasks found.</p>";
        return;
    }

    displayedTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.className = "task-name";
        title.textContent = task.name;

        const details = document.createElement("p");
        details.textContent =
            task.subject + " | " +
            task.priority + " Priority | Due: " +
            task.date;

        info.appendChild(title);
        info.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.type = "button";

        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        card.appendChild(info);
        card.appendChild(actions);

        taskList.appendChild(card);
    });
}


// ==================================
// COMPLETE OR UNDO TASK
// ==================================

function toggleTask(id) {

    const task = tasks.find(task => task.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    saveData();
    displayTasks();
    updateDashboard();
    displayDeadlines();
}


// ==================================
// DELETE TASK
// ==================================

function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    displayTasks();
    updateDashboard();
    displayDeadlines();
}


// ==================================
// FILTER TASKS
// ==================================

function filterTasks(filter) {

    currentFilter = filter;

    displayTasks();
}


// ==================================
// SEARCH TASKS
// ==================================

document.getElementById("searchInput")
    .addEventListener("input", displayTasks);


// ==================================
// UPDATE DASHBOARD
// ==================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;
}


// ==================================
// UPCOMING DEADLINES
// ==================================

function displayDeadlines() {

    const deadlineList = document.getElementById("deadlineList");

    deadlineList.innerHTML = "";

    const pendingTasks = tasks
        .filter(task => !task.completed)
        .sort((a, b) => a.date.localeCompare(b.date));

    if (pendingTasks.length === 0) {
        deadlineList.textContent = "No upcoming deadlines!";
        return;
    }

    pendingTasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "deadline-card";

        card.textContent =
            task.name + " - " +
            task.subject + " - " +
            task.date;

        deadlineList.appendChild(card);
    });
}


// ==================================
// SHOW TODAY'S DATE
// ==================================

function showDate() {

    const today = new Date();

    document.getElementById("today").textContent =
        today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}


// ==================================
// INITIALIZE WEBSITE
// ==================================

function initializeStudyZen() {

    loadData();

    showDate();

    displaySubjects();

    displayTasks();

    updateDashboard();

    displayDeadlines();
}

initializeStudyZen();