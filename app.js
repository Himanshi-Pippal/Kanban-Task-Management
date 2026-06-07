// Multiple boards data
const boards = [
    {
        name: "Platform Launch",
        columns: [
            {
                name: "Todo",
                color: "#635fc7",
                tasks: [
                    { title: "Build UI for onboarding flow", subtasks: '0 of 3 subtasks' },
                    { title: "Build UI for search", subtasks: '1 of 1 subtasks' },
                    { title: "Build settings UI", subtasks: '2 of 2 subtasks' },
                    { title: "QA and test all major user journeys", subtasks: '2 of 2 subtasks' }
                ]
            },
            {
                name: "Doing",
                color: "#49c4e5",
                tasks: [
                    { title: "Design settings and search pages", subtasks: '1 of 3 subtasks' },
                    { title: "Add account management endpoints", subtasks: '2 of 2 subtasks' },
                    { title: "Design onboarding flow", subtasks: '1 of 3 subtasks' },
                    { title: "Add search enpoints", subtasks: '2 of 2 subtasks' },
                    { title: "Add authentication endpoints", subtasks: '1 of 2 subtasks' },
                    { title: "Research pricing points of various competitors and trial different business models", subtasks: '1 of 3 subtasks' }
                ]
            },
            {
                name: "Done",
                color: "#67e2ae",
                tasks: [
                    { title: "Conduct 5 wireframe tests", subtasks: '1 of 1 subtasks' },
                    { title: "Create wireframe prototype", subtasks: '1 of 1 subtasks' },
                    { title: "Review results of usability tests and iterate", subtasks: '3 of 3 subtasks' },
                    { title: "Create paper prototypes and conduct 10 usability tests with potential customers", subtasks: '2 of 2 subtasks' },
                    { title: "Market discovery", subtasks: '1 of 1 subtasks' },
                    { title: "Competitor analysis", subtasks: '2 of 2 subtasks' },
                    { title: "Research the market", subtasks: '2 of 2 subtasks' }
                ]
            }
        ]
    },
    {
        name: "Marketing Plan",
        columns: [
            {
                name: "Todo",
                color: "#635fc7",
                tasks: [
                    { title: "Define target audience", subtasks: '0 of 2 subtasks' },
                    { title: "Research competitors", subtasks: '1 of 2 subtasks' }
                ]
            },
            {
                name: "Doing",
                color: "#49c4e5",
                tasks: [
                    { title: "Draft marketing copy", subtasks: '1 of 1 subtasks' }
                ]
            },
            {
                name: "Done",
                color: "#67e2ae",
                tasks: [
                    { title: "Set marketing budget", subtasks: '2 of 2 subtasks' }
                ]
            }
        ]
    },
    {
        name: "Roadmap",
        columns: [
            {
                name: "Todo",
                color: "#635fc7",
                tasks: [
                    { title: "Gather requirements", subtasks: '0 of 1 subtasks' }
                ]
            },
            {
                name: "Doing",
                color: "#49c4e5",
                tasks: [
                    { title: "Draft roadmap document", subtasks: '0 of 2 subtasks' }
                ]
            },
            {
                name: "Done",
                color: "#67e2ae",
                tasks: [
                    { title: "Review with stakeholders", subtasks: '1 of 1 subtasks' }
                ]
            }
        ]
    }
];

const STORAGE_KEY = 'kanbanBoardsState';
let currentBoardIdx = 0;
let boardData = boards[currentBoardIdx];

const boardEl = document.querySelector('.kanban-board');
const addTaskBtn = document.querySelector('.add-task');
const modalOverlay = document.querySelector('.modal-overlay');

function saveAppState() {
    const state = {
        boards,
        currentBoardIdx
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadAppState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
        const state = JSON.parse(saved);
        if (state && Array.isArray(state.boards) && state.boards.length) {
            boards.length = 0;
            boards.push(...state.boards);
            currentBoardIdx = Number.isInteger(state.currentBoardIdx) && state.currentBoardIdx >= 0 && state.currentBoardIdx < boards.length ? state.currentBoardIdx : 0;
            boardData = boards[currentBoardIdx];
        }
    } catch (error) {
        console.warn('Failed to load saved board state:', error);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    loadAppState();
    updateSidebarBoards();
    renderBoard();
    // Sidebar navigation (real board switching)
    document.querySelectorAll('.sidebar-nav li').forEach((li, idx) => {
        if (!li.classList.contains('create-board')) {
            li.onclick = function() {
                switchBoard(idx);
            };
        } else {
            li.onclick = showAddBoardModal;
        }
    });
    // Theme toggle (real)
    document.querySelector('.toggle-theme').onchange = function() {
        document.body.classList.toggle('light-theme');
    };
    addTaskBtn.onclick = () => showAddTaskModal();
    // Hide sidebar
    document.querySelector('.hide-sidebar').onclick = function() {
        document.querySelector('.sidebar').classList.toggle('sidebar-hidden');
        document.querySelector('.main-content').classList.toggle('sidebar-collapsed');
    };
});

// Kanban board data structure with column colors
// let boardData = {
//     columns: [
//         {
//             name: "Todo",
//             color: "#635fc7",
//             tasks: [
//                 { title: "Build UI for onboarding flow" },
//                 { title: "Build UI for search" },
//                 { title: "Build settings UI" },
//                 { title: "QA and test all major user journeys" }
//             ]
//         },
//         {
//             name: "Doing",
//             color: "#49c4e5",
//             tasks: [
//                 { title: "Design settings and search pages" },
//                 { title: "Add account management endpoints" },
//                 { title: "Design onboarding flow" },
//                 { title: "Add search enpoints" },
//                 { title: "Add authentication endpoints" },
//                 { title: "Research pricing points of various competitors and trial different business models" }
//             ]
//         },
//         {
//             name: "Done",
//             color: "#67e2ae",
//             tasks: [
//                 { title: "Conduct 5 wireframe tests" },
//                 { title: "Create wireframe prototype" },
//                 { title: "Review results of usability tests and iterate" },
//                 { title: "Create paper prototypes and conduct 10 usability tests with potential customers" },
//                 { title: "Market discovery" },
//                 { title: "Competitor analysis" },
//                 { title: "Research the market" }
//             ]
//         }
//     ]
// };

function renderBoard() {
    boardEl.innerHTML = '';
    boardData.columns.forEach((col, colIdx) => {
        const colDiv = document.createElement('div');
        colDiv.className = 'kanban-column';
        colDiv.dataset.col = colIdx;
        colDiv.innerHTML = `
            <div class="kanban-column-header"><span class="col-dot" style="background:${col.color}"></span>${col.name.toUpperCase()} <span class="col-count">(${col.tasks.length})</span></div>
            <div class="kanban-tasks"></div>
        `;
        const tasksDiv = colDiv.querySelector('.kanban-tasks');
        col.tasks.forEach((task, taskIdx) => {
            const taskDiv = document.createElement('div');
            taskDiv.className = 'kanban-task';
            taskDiv.draggable = true;
            taskDiv.innerHTML = `
                <div class="task-header">
                    <div class="task-title">${task.title}</div>
                    <button class="task-delete" title="Delete task"><i class="fa-solid fa-trash"></i></button>
                </div>
                <div class="task-subtasks">${task.subtasks || '0 of 0 subtasks'}</div>
            `;
            taskDiv.dataset.task = taskIdx;
            taskDiv.dataset.col = colIdx;
            addTaskDnDEvents(taskDiv);
            const deleteBtn = taskDiv.querySelector('.task-delete');
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                deleteTask(colIdx, taskIdx);
            };
            tasksDiv.appendChild(taskDiv);
        });
        boardEl.appendChild(colDiv);
    });
    // Add new column button
    const addColDiv = document.createElement('div');
    addColDiv.className = 'add-column';
    addColDiv.innerHTML = '<img src="icon-board.svg" class="icon-board" alt="board icon"><i class="fa-solid fa-plus"></i> New Column';
    addColDiv.onclick = showAddColumnModal;
    boardEl.appendChild(addColDiv);
}

function deleteTask(colIdx, taskIdx) {
    boardData.columns[colIdx].tasks.splice(taskIdx, 1);
    saveAppState();
    renderBoard();
}

function addTaskDnDEvents(taskDiv) {
    taskDiv.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', JSON.stringify({
            fromCol: taskDiv.dataset.col,
            fromTask: taskDiv.dataset.task
        }));
        setTimeout(() => taskDiv.classList.add('dragging'), 0);
    });
    taskDiv.addEventListener('dragend', (e) => {
        taskDiv.classList.remove('dragging');
    });
}

boardEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    const colDiv = e.target.closest('.kanban-column');
    if (colDiv) colDiv.classList.add('drag_over');
});
boardEl.addEventListener('dragleave', (e) => {
    const colDiv = e.target.closest('.kanban-column');
    if (colDiv) colDiv.classList.remove('drag_over');
});
boardEl.addEventListener('drop', (e) => {
    e.preventDefault();
    const colDiv = e.target.closest('.kanban-column');
    if (!colDiv) return;
    colDiv.classList.remove('drag_over');
    const { fromCol, fromTask } = JSON.parse(e.dataTransfer.getData('text/plain'));
    const toCol = colDiv.dataset.col;
    if (fromCol === toCol) return;
    const task = boardData.columns[fromCol].tasks.splice(fromTask, 1)[0];
    boardData.columns[toCol].tasks.push(task);
    saveAppState();
    renderBoard();
});

function showAddTaskModal(colIdx = 0) {
    modalOverlay.innerHTML = `
        <div class="modal">
            <h2>Add New Task</h2>
            <input type="text" id="task-title" placeholder="Task title" autofocus />
            <select id="task-col">
                ${boardData.columns.map((col, i) => `<option value="${i}">${col.name}</option>`).join('')}
            </select>
            <button id="save-task">Add Task</button>
        </div>
    `;
    modalOverlay.style.display = 'flex';
    document.getElementById('save-task').onclick = () => {
        const title = document.getElementById('task-title').value.trim();
        const col = +document.getElementById('task-col').value;
        if (title) {
            boardData.columns[col].tasks.push({ title });
            saveAppState();
            closeModal();
            renderBoard();
        }
    };
    modalOverlay.onclick = (e) => { if (e.target === modalOverlay) closeModal(); };
}

function showAddColumnModal() {
    modalOverlay.innerHTML = `
        <div class="modal">
            <h2>Add New Column</h2>
            <input type="text" id="col-title" placeholder="Column name" autofocus />
            <input type="color" id="col-color" value="#635fc7" style="margin-bottom:12px;" />
            <button id="save-col">Add Column</button>
        </div>
    `;
    modalOverlay.style.display = 'flex';
    document.getElementById('save-col').onclick = () => {
        const name = document.getElementById('col-title').value.trim();
        const color = document.getElementById('col-color').value;
        if (name) {
            boardData.columns.push({ name, color, tasks: [] });
            saveAppState();
            closeModal();
            renderBoard();
        }
    };
    modalOverlay.onclick = (e) => { if (e.target === modalOverlay) closeModal(); };
}

function showAddBoardModal() {
    modalOverlay.innerHTML = `
        <div class="modal">
            <h2>Create New Board</h2>
            <input type="text" id="board-title" placeholder="Board name" autofocus />
            <button id="save-board">Add Board</button>
        </div>
    `;
    modalOverlay.style.display = 'flex';
    document.getElementById('save-board').onclick = () => {
        const name = document.getElementById('board-title').value.trim();
        if (name) {
            boards.push({ name, columns: [
                { name: "Todo", color: "#635fc7", tasks: [] },
                { name: "Doing", color: "#49c4e5", tasks: [] },
                { name: "Done", color: "#67e2ae", tasks: [] }
            ] });
            saveAppState();
            updateSidebarBoards();
            switchBoard(boards.length - 1);
            closeModal();
        }
    };
    modalOverlay.onclick = (e) => { if (e.target === modalOverlay) closeModal(); };
}

function closeModal() {
    modalOverlay.style.display = 'none';
    modalOverlay.innerHTML = '';
}

function updateSidebarBoards() {
    const sidebarList = document.querySelector('.sidebar-nav ul');
    sidebarList.innerHTML = '';
    boards.forEach((board, idx) => {
        const li = document.createElement('li');
        if (idx === currentBoardIdx) li.classList.add('active');

        const boardLine = document.createElement('div');
        boardLine.className = 'board-line';
        boardLine.innerHTML = `<img src="icon-board.svg" class="icon-board" alt="board icon"><span>${board.name}</span>`;
        li.appendChild(boardLine);

        const editBtn = document.createElement('button');
        editBtn.className = 'edit-board';
        editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
        editBtn.title = 'Edit board name';
        editBtn.onclick = (e) => {
            e.stopPropagation();
            showEditBoardModal(idx);
        };
        li.appendChild(editBtn);

        li.onclick = () => switchBoard(idx);
        sidebarList.appendChild(li);
    });
    // Add the create board button
    const createLi = document.createElement('li');
    createLi.className = 'create-board';
    createLi.innerHTML = '<img src="icon-board.svg" class="icon-board" alt="board icon"><i class="fa-solid fa-plus"></i> <span>Create New Board</span>';
    createLi.onclick = showAddBoardModal;
    sidebarList.appendChild(createLi);
    // Update board count label
    document.querySelector('.sidebar-label').textContent = `ALL BOARDS (${boards.length})`;
}

function showEditBoardModal(idx) {
    modalOverlay.innerHTML = `
        <div class="modal">
            <h2>Edit Board Name</h2>
            <input type="text" id="edit-board-title" value="${boards[idx].name}" autofocus />
            <button id="save-board-name">Save</button>
        </div>
    `;
    modalOverlay.style.display = 'flex';
    document.getElementById('save-board-name').onclick = () => {
        const name = document.getElementById('edit-board-title').value.trim();
        if (name) {
            boards[idx].name = name;
            saveAppState();
            if (idx === currentBoardIdx) {
                document.querySelector('.main-header h1').textContent = name;
            }
            updateSidebarBoards();
            closeModal();
        }
    };
    modalOverlay.onclick = (e) => { if (e.target === modalOverlay) closeModal(); };
}

function switchBoard(idx) {
    currentBoardIdx = idx;
    boardData = boards[currentBoardIdx];
    saveAppState();
    renderBoard();
    updateSidebarBoards();
    document.querySelector('.main-header h1').textContent = boardData.name;
}
