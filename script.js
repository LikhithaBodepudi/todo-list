// DOM Elements
const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('todo-list');
const prioritySelect = document.getElementById("priority-select");
const filterAllBtn = document.getElementById("filter-all");
const filterActiveBtn = document.getElementById("filter-active");
const filterCompletedBtn = document.getElementById("filter-completed");

let currentFilter = "all";

// Filter buttons
filterAllBtn.addEventListener("click", () => { currentFilter="all"; setActiveButton("filter-all"); render(); });
filterActiveBtn.addEventListener("click", () => { currentFilter="active"; setActiveButton("filter-active"); render(); });
filterCompletedBtn.addEventListener("click", () => { currentFilter="completed"; setActiveButton("filter-completed"); render(); });

function setActiveButton(id) {
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

// Load todos
const saved = localStorage.getItem('todos');
const todos = saved ? JSON.parse(saved) : [];

function saveTodos() { localStorage.setItem('todos', JSON.stringify(todos)); }

// Create todo DOM node
function createTodoNode(todo, index) {
    const li = document.createElement('li');
    li.draggable = true;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;

    // Priority badge
    const prioritySpan = document.createElement('span');
    prioritySpan.classList.add("priority-badge");
    prioritySpan.classList.add(todo.priority);
    prioritySpan.textContent = todo.priority;

    const textSpan = document.createElement('span');
    textSpan.classList.add("todo-text");
    textSpan.textContent = todo.text;

    // Checkbox toggle
    checkbox.addEventListener("change", () => {
        todo.completed = checkbox.checked;
        saveTodos();
        render(); // re-render to reorder completed todos
    });

    // Double click edit
    textSpan.addEventListener("dblclick", () => {
        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.value = todo.text;
        li.replaceChild(editInput, textSpan);
        editInput.focus();

        function finishEdit() {
            const trimmed = editInput.value.trim();
            if(trimmed!=="") { todo.text = trimmed; saveTodos(); render(); }
            else render();
        }

        editInput.addEventListener("blur", finishEdit);
        editInput.addEventListener("keydown", e => { if(e.key==="Enter") finishEdit(); });
    });

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.classList.add("delete-btn");
    delBtn.addEventListener("click", () => { todos.splice(index,1); saveTodos(); render(); });

    // Append elements: checkbox, priority badge, text, delete
    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(prioritySpan);
    li.appendChild(delBtn);

    // Drag & drop
    li.addEventListener("dragstart", e => { e.dataTransfer.setData("text/plain", index); li.classList.add("dragging"); });
    li.addEventListener("dragend", () => li.classList.remove("dragging"));

    return li;
}

// Sort todos: incomplete first, then priority
function sortTodos() {
    const priorityOrder = { high:0, medium:1, low:2 };
    todos.sort((a,b)=>{
        if(a.completed!==b.completed) return a.completed-b.completed;
        return priorityOrder[a.priority]-priorityOrder[b.priority];
    });
}

// Render todos
function render() {
    list.innerHTML = '';
    sortTodos();

    todos.forEach((todo,index)=>{
        // Apply filter
        if(currentFilter==="active" && todo.completed) return;
        if(currentFilter==="completed" && !todo.completed) return;

        const node = createTodoNode(todo,index);

        node.addEventListener("dragover", e=> e.preventDefault());
        node.addEventListener("drop", e=>{
            e.preventDefault();
            const fromIndex = e.dataTransfer.getData("text/plain");
            const movedItem = todos.splice(fromIndex,1)[0];
            todos.splice(index,0,movedItem);
            saveTodos();
            render();
        });

        if(todo.completed) node.classList.add("completed");

        list.appendChild(node);
    });
}

// Add todo
function addTodo() {
    const text = input.value.trim();
    if(!text) return;
    todos.push({text, completed:false, priority:prioritySelect.value});
    input.value='';
    saveTodos();
    render();
    input.focus();
}

// Event listeners
addBtn.addEventListener("click", addTodo);
input.addEventListener("keydown", e=> { if(e.key==="Enter") addTodo(); });

// Initial render
render();
