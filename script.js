// DOM元素
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const addHighBtn = document.getElementById('addHighBtn');
const addMediumBtn = document.getElementById('addMediumBtn');
const addLowBtn = document.getElementById('addLowBtn');

// 任务列表数据
let tasks = [];

// 初始化应用
function init() {
    // 从本地存储加载任务
    loadTasks();
    // 渲染任务列表
    renderTasks();
    // 更新统计信息
    updateStats();
    // 添加事件监听器
    addEventListeners();
}

// 添加事件监听器
function addEventListeners() {
    // 优先级按钮点击事件
    addHighBtn.addEventListener('click', () => addTaskWithPriority('high'));
    addMediumBtn.addEventListener('click', () => addTaskWithPriority('medium'));
    addLowBtn.addEventListener('click', () => addTaskWithPriority('low'));
    // 输入框回车键事件 - 默认添加中优先级任务
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTaskWithPriority('medium');
        }
    });
    // 清空已完成任务按钮点击事件
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    // 全部清空按钮点击事件
    clearAllBtn.addEventListener('click', clearAllTasks);

}

// 添加带优先级的任务
function addTaskWithPriority(priority) {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('请输入任务内容！');
        return;
    }

    // 创建新任务对象
    const newTask = {
        id: Date.now(), // 使用时间戳作为唯一ID
        text: taskText,
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString()
    };

    // 添加到任务列表
    tasks.push(newTask);
    // 保存到本地存储
    saveTasks();
    // 渲染任务列表
    renderTasks();
    // 更新统计信息
    updateStats();
    // 清空输入框
    taskInput.value = '';

    // 聚焦输入框
    taskInput.focus();
}

// 渲染任务列表
function renderTasks() {
    // 清空任务列表
    taskList.innerHTML = '';

    // 如果没有任务，显示提示信息
    if (tasks.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'task-item';
        emptyMessage.style.textAlign = 'center';
        emptyMessage.style.color = '#999';
        emptyMessage.style.padding = '40px 20px';
        emptyMessage.innerHTML = `
            <div style="font-size: 64px; margin-bottom: 15px;">✨</div>
            <div style="font-size: 20px; font-weight: 500; margin-bottom: 10px;">暂无任务</div>
            <div style="font-size: 14px; line-height: 1.5;">点击上方输入框添加你的第一个任务吧！</div>
            <div style="font-size: 12px; margin-top: 10px; color: #bbb;">设置优先级，轻松管理你的任务</div>
        `;
        taskList.appendChild(emptyMessage);
        return;
    }

    // 渲染每个任务
    tasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = 'task-item';
        taskItem.dataset.id = task.id;

        // 设置任务优先级默认值
        const taskPriority = task.priority || 'medium';

        taskItem.innerHTML = `
            <div class="task-left">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
                <span class="priority-tag ${taskPriority}">${taskPriority === 'high' ? '高' : taskPriority === 'medium' ? '中' : '低'}</span>
            </div>
            <div class="task-actions">
                <button class="edit-btn">编辑</button>
                <button class="delete-btn">删除</button>
            </div>
        `;

        // 添加事件监听器
        const checkbox = taskItem.querySelector('.task-checkbox');
        const editBtn = taskItem.querySelector('.edit-btn');
        const deleteBtn = taskItem.querySelector('.delete-btn');

        checkbox.addEventListener('change', () => toggleTask(task.id));
        editBtn.addEventListener('click', () => startEditTask(task.id, taskItem));
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        taskList.appendChild(taskItem);
    });
}

// 切换任务完成状态
function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// 删除任务
function deleteTask(id) {
    // 确认删除
    if (confirm('确定要删除这个任务吗？')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// 更新统计信息
function updateStats() {
    const pending = tasks.filter(task => !task.completed).length;
    const completed = tasks.filter(task => task.completed).length;

    pendingCount.textContent = `未完成: ${pending}`;
    completedCount.textContent = `已完成: ${completed}`;
}

// 清空已完成任务
function clearCompletedTasks() {
    const completedTasks = tasks.filter(task => task.completed).length;

    if (completedTasks === 0) {
        alert('没有已完成的任务可以清空！');
        return;
    }

    if (confirm(`确定要清空${completedTasks}个已完成的任务吗？`)) {
        // 过滤掉已完成的任务
        tasks = tasks.filter(task => !task.completed);
        // 保存到本地存储
        saveTasks();
        // 渲染任务列表
        renderTasks();
        // 更新统计信息
        updateStats();
    }
}

// 保存任务到本地存储
function saveTasks() {
    localStorage.setItem('todos', JSON.stringify(tasks));
}

// 从本地存储加载任务
function loadTasks() {
    const storedTasks = localStorage.getItem('todos');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
        // 确保ID是数字类型
        tasks.forEach(task => {
            task.id = Number(task.id);
            // 为旧任务添加默认优先级
            if (!task.priority) {
                task.priority = 'medium';
            }
        });
    }
}

// 开始编辑任务
function startEditTask(id, taskItemElement) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;

    // 创建编辑模式的HTML
    const editHTML = `
        <div class="task-left">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} disabled>
            <input type="text" class="edit-input" value="${escapeHtml(task.text)}" maxlength="100">
            <select class="priority-select edit-priority">
                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>高优先级</option>
                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>中优先级</option>
                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>低优先级</option>
            </select>
        </div>
        <div class="task-actions">
            <button class="edit-btn save-btn">保存</button>
            <button class="delete-btn cancel-btn">取消</button>
        </div>
    `;

    // 保存原始HTML，用于取消编辑
    taskItemElement.dataset.originalHtml = taskItemElement.innerHTML;

    // 切换到编辑模式
    taskItemElement.innerHTML = editHTML;

    // 聚焦输入框
    const editInput = taskItemElement.querySelector('.edit-input');
    editInput.focus();
    editInput.select();

    // 添加保存和取消按钮的事件监听器
    const saveBtn = taskItemElement.querySelector('.save-btn');
    const cancelBtn = taskItemElement.querySelector('.cancel-btn');
    const editPriority = taskItemElement.querySelector('.edit-priority');

    saveBtn.addEventListener('click', () => saveEditTask(id, taskItemElement, editInput.value, editPriority.value));
    cancelBtn.addEventListener('click', () => cancelEditTask(taskItemElement));

    // 输入框回车键保存，ESC键取消
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEditTask(id, taskItemElement, editInput.value, editPriority.value);
        }
    });

    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cancelEditTask(taskItemElement);
        }
    });
}

// 保存编辑的任务
function saveEditTask(id, taskItemElement, newText, newPriority) {
    const trimmedText = newText.trim();

    if (trimmedText === '') {
        alert('任务内容不能为空！');
        return;
    }

    const task = tasks.find(task => task.id === id);
    if (task) {
        task.text = trimmedText;
        task.priority = newPriority;

        // 保存到本地存储
        saveTasks();
        // 重新渲染任务列表
        renderTasks();
        // 更新统计信息
        updateStats();
    }
}

// 取消编辑任务
function cancelEditTask(taskItemElement) {
    // 恢复原始HTML
    taskItemElement.innerHTML = taskItemElement.dataset.originalHtml;
    delete taskItemElement.dataset.originalHtml;

    // 重新添加事件监听器
    const taskId = Number(taskItemElement.dataset.id);
    const checkbox = taskItemElement.querySelector('.task-checkbox');
    const editBtn = taskItemElement.querySelector('.edit-btn');
    const deleteBtn = taskItemElement.querySelector('.delete-btn');

    checkbox.addEventListener('change', () => toggleTask(taskId));
    editBtn.addEventListener('click', () => startEditTask(taskId, taskItemElement));
    deleteBtn.addEventListener('click', () => deleteTask(taskId));
}

// 全部清空任务
function clearAllTasks() {
    if (tasks.length === 0) {
        alert('没有任务可以清空！');
        return;
    }

    if (confirm(`确定要清空${tasks.length}个任务吗？此操作不可恢复！`)) {
        // 清空任务列表
        tasks = [];
        // 保存到本地存储
        saveTasks();
        // 渲染任务列表
        renderTasks();
        // 更新统计信息
        updateStats();
    }
}

// HTML转义函数，防止XSS攻击
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', init);