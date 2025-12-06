// 1. Select the theme toggle button and the body element
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// 2. Function to update the theme and image
function updateTheme(isDark) {
    const sunIconPath = './images/icon-sun.svg';
    const moonIconPath = './images/icon-moon.svg';
    const toggleImg = themeToggle.querySelector('img');

    if (isDark) {
        // Switch to Dark Theme
        body.classList.add('dark-theme');
        toggleImg.src = sunIconPath; // Show sun icon to indicate switch to LIGHT mode is possible
        toggleImg.alt = 'Toggle Light Mode';
    } else {
        // Switch to Light Theme
        body.classList.remove('dark-theme');
        toggleImg.src = moonIconPath; // Show moon icon to indicate switch to DARK mode is possible
        toggleImg.alt = 'Toggle Dark Mode';
    }
    // Save the current theme preference (e.g., in localStorage)
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// 3. Check for saved theme on load (to persist the theme)
function initializeTheme() {
    // Default to dark mode if no preference is saved (common design pattern)
    const savedTheme = localStorage.getItem('theme') || 'dark'; 
    updateTheme(savedTheme === 'dark'); 
}

// 4. Add event listener to the toggle button
themeToggle.addEventListener('click', () => {
    // Check if the body currently has the 'dark-theme' class
    const isDark = body.classList.contains('dark-theme');
    // Toggle the theme (pass the opposite of the current state)
    updateTheme(!isDark);
});

// Run the initialization function when the script loads
initializeTheme();
// --- Core Todo App Logic ---

// 1. Initial Data Structure
let todos = []; // Start with an empty array.

// 2. Element Selection
const todoList = document.getElementById('todo-list');
const newTodoForm = document.querySelector('.todo-input-form');
const newTodoInput = document.getElementById('new-todo-input');
const activeCountSpan = document.getElementById('active-count');
const filterButtons = document.querySelectorAll('.filter-desktop button, .filter-mobile button');
const clearCompletedBtn = document.getElementById('clear-completed');

let currentFilter = 'all'; // Default filter state
// Function to update the displayed count of active todos
function updateActiveCount() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    activeCountSpan.textContent = activeCount;
}

// Function to generate the HTML for a single todo item
function renderTodoItem(todo) {
    const listItem = document.createElement('li');
    listItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    listItem.setAttribute('data-id', todo.id);
    listItem.setAttribute('draggable', true); // For drag and drop bonus

    listItem.innerHTML = `
        <div class="todo-content">
            <input type="checkbox" class="todo-check" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${todo.text}</span>
        </div>
        <button class="delete-btn">
            <img src="./images/icon-cross.svg" alt="Delete">
        </button>
    `;
    return listItem;
}

// Main function to display the list based on the filter
function renderTodos() {
    // 1. Filter the todos based on the currentFilter
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    // 2. Clear the existing list items
    todoList.innerHTML = '';

    // 3. Render the filtered list items
    filteredTodos.forEach(todo => {
        const itemElement = renderTodoItem(todo);
        todoList.appendChild(itemElement);
    });

    // 4. Update the items left count
    updateActiveCount();
}
// Function to add a new todo item
function addTodo(text) {
    if (!text) return; // Don't add empty todos

    const newTodo = {
        id: Date.now(), // Use a unique timestamp as a simple ID
        text: text,
        completed: false
    };

    todos.push(newTodo);
    renderTodos(); // Re-render the list to show the new item
    newTodoInput.value = ''; // Clear the input field
}

// Event listener for the form submission
newTodoForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Stop the form from causing a page refresh
    addTodo(newTodoInput.value.trim());
});
todoList.addEventListener('click', (e) => {
    const listItem = e.target.closest('.todo-item');
    if (!listItem) return; // If the click wasn't inside a todo item

    const todoId = parseInt(listItem.getAttribute('data-id'));
    const clickedElement = e.target;

    // 1. Handle Delete Button Click
    if (clickedElement.closest('.delete-btn')) {
        // Filter the 'todos' array to keep only items that do NOT match the ID
        todos = todos.filter(todo => todo.id !== todoId);
        renderTodos(); // Re-render the list
    }

    // 2. Handle Checkbox Toggle
    if (clickedElement.classList.contains('todo-check')) {
        // Find the specific todo object in the array
        const todoIndex = todos.findIndex(todo => todo.id === todoId);
        if (todoIndex !== -1) {
            // Toggle the 'completed' status
            todos[todoIndex].completed = !todos[todoIndex].completed;
            renderTodos(); // Re-render to update classes and count
        }
    }
});
// Event listener for all filter buttons (All, Active, Completed)
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const filterType = button.getAttribute('data-filter');
        currentFilter = filterType;

        // Update active class on all filter groups
        document.querySelectorAll('.active-filter').forEach(btn => {
            btn.classList.remove('active-filter');
        });
        document.querySelectorAll(`[data-filter="${filterType}"]`).forEach(btn => {
            btn.classList.add('active-filter');
        });

        renderTodos(); // Re-render the list with the new filter
    });
});

// Event listener for the 'Clear Completed' button
clearCompletedBtn.addEventListener('click', () => {
    // Keep only the todos that are NOT completed
    todos = todos.filter(todo => !todo.completed);
    renderTodos();
});
// --- Initialization ---

// Optionally load todos from localStorage if you want persistence
function initializeApp() {
    // For now, let's just render the initial empty state
    renderTodos();
}

initializeApp();
let currentDraggedItem = null; // New global variable to store the item being dragged
// --- Drag and Drop Logic ---

todoList.addEventListener('dragstart', (e) => {
    const listItem = e.target.closest('.todo-item');
    if (listItem) {
        // Set the currently dragged item
        currentDraggedItem = listItem;
        // Add a visual class to the dragged item
        setTimeout(() => listItem.classList.add('dragging'), 0); 
    }
});

todoList.addEventListener('dragend', (e) => {
    const listItem = e.target.closest('.todo-item');
    if (listItem) {
        // Remove the dragging class after the drag is complete
        listItem.classList.remove('dragging');
        currentDraggedItem = null;
    }
});

todoList.addEventListener('dragover', (e) => {
    // Prevent default to allow dropping
    e.preventDefault(); 
    
    const dragOverItem = e.target.closest('.todo-item');
    
    if (dragOverItem && dragOverItem !== currentDraggedItem) {
        // Find the element that is directly below the mouse
        const afterElement = getDragAfterElement(todoList, e.clientY);
        
        if (afterElement == null) {
            // If the mouse is below all list items, append it to the end
            todoList.appendChild(currentDraggedItem);
        } else {
            // Insert the dragged item before the element below it
            todoList.insertBefore(currentDraggedItem, afterElement);
        }
    }
});

todoList.addEventListener('drop', (e) => {
    e.preventDefault();
    if (currentDraggedItem) {
        // The DOM has been visually reordered. Now, update the data array!
        updateDataOrder(); 
    }
});
// Helper function to find the element that the dragged item should be placed before
function getDragAfterElement(container, y) {
    // Get all list items that are NOT the one currently being dragged
    const draggableElements = [...container.querySelectorAll('.todo-item:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2; // Distance from the center of the element
        
        // Find the element with the smallest, positive offset (i.e., the first element below the cursor)
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
// Function to sync the JS 'todos' array with the new DOM order
function updateDataOrder() {
    const newOrderIds = [...todoList.children]
        .map(item => parseInt(item.getAttribute('data-id')));
    
    // Create a new array, ensuring items are in the order they appear in the DOM
    const sortedTodos = newOrderIds.map(id => 
        todos.find(todo => todo.id === id)
    );

    todos = sortedTodos;
    
    // Re-render to ensure any current filtering/display is correct, although the DOM is already updated
    renderTodos(); 
}