const storageKey = "taskData";

function addTask() {
  const taskText = document.getElementById('taskInput').value.trim();
  const priority = document.getElementById('prioritySelect').value;

  if (taskText === "") return;

  const task = createTaskElement(taskText, priority, "todoTasks");
  document.getElementById('todoTasks').appendChild(task);
  saveTasks();

  document.getElementById('taskInput').value = "";
}

function createTaskElement(text, priority, columnId) {
  const task = document.createElement('div');
  task.className = `task ${priority}`;
  task.innerText = text;
  task.setAttribute("draggable", "true");
  task.dataset.priority = priority;

  task.addEventListener("dragstart", () => {
    task.classList.add("dragging");
  });

  task.addEventListener("dragend", () => {
    task.classList.remove("dragging");
    saveTasks();
  });

  return task;
}

function searchTasks() {
  const searchValue = document.getElementById('searchInput').value.toLowerCase();
  const tasks = document.querySelectorAll('.task');

  tasks.forEach(task => {
    const matches = task.innerText.toLowerCase().includes(searchValue);
    task.style.display = matches ? "block" : "none";
  });
}

const taskLists = document.querySelectorAll('.task-list');

taskLists.forEach(list => {
  list.addEventListener("dragover", e => {
    e.preventDefault();
    list.classList.add("drag-over");
    const draggingTask = document.querySelector('.dragging');
    const afterElement = getDragAfterElement(list, e.clientY);
    if (afterElement == null) {
      list.appendChild(draggingTask);
    } else {
      list.insertBefore(draggingTask, afterElement);
    }
  });

  list.addEventListener("dragleave", () => {
    list.classList.remove("drag-over");
  });

  list.addEventListener("drop", () => {
    list.classList.remove("drag-over");
    saveTasks();
  });
});

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.task:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function saveTasks() {
  const data = {
    todo: [],
    inprogress: [],
    done: []
  };

  document.querySelectorAll('#todoTasks .task').forEach(task => {
    data.todo.push({ text: task.innerText, priority: task.dataset.priority });
  });
  document.querySelectorAll('#inprogressTasks .task').forEach(task => {
    data.inprogress.push({ text: task.innerText, priority: task.dataset.priority });
  });
  document.querySelectorAll('#doneTasks .task').forEach(task => {
    data.done.push({ text: task.innerText, priority: task.dataset.priority });
  });

  localStorage.setItem(storageKey, JSON.stringify(data));
}

function loadTasks() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return;

  const data = JSON.parse(saved);

  data.todo.forEach(task => {
    const el = createTaskElement(task.text, task.priority, "todoTasks");
    document.getElementById('todoTasks').appendChild(el);
  });

  data.inprogress.forEach(task => {
    const el = createTaskElement(task.text, task.priority, "inprogressTasks");
    document.getElementById('inprogressTasks').appendChild(el);
  });

  data.done.forEach(task => {
    const el = createTaskElement(task.text, task.priority, "doneTasks");
    document.getElementById('doneTasks').appendChild(el);
  });
}

window.onload = loadTasks;
