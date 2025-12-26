// --- Particle Animation Logic ---
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

// --- Customization ---
const particleCount = 70;
const particleColor = 'rgba(255, 255, 255, 0.8)';
const lineColor = 'rgba(255, 255, 255, 0.1)';
const particleSpeed = 0.5;
const connectionDistance = 200;
// --- End Customization ---

let particles = [];

// set date to id
document.getElementById('date').textContent = new Date().getFullYear();

function setCanvasSize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * particleSpeed;
        this.vy = (Math.random() - 0.5) * particleSpeed;
        this.radius = Math.random() * 1.5 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = particleColor;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = lineColor;
                ctx.lineWidth = 1 - distance / connectionDistance; // Lines are thinner further away
                ctx.stroke();
            }
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    connectParticles();
    requestAnimationFrame(animate);
}

// Initial setup and event listeners for the animation
setCanvasSize();
initParticles();
animate();

window.addEventListener('resize', () => {
    setCanvasSize();
    initParticles(); // Re-initialize particles for new screen size
});


// --- To-Do List Application Logic ---
// This part is completely unchanged from before.
document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element Selectors ---
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');

    // --- State Management ---
    let todos = loadTodosFromCookies();

    // --- Cookie Handling Functions ---
    function saveTodosToCookies() {
        const todosJSON = JSON.stringify(todos);
        document.cookie = `todos=${encodeURIComponent(todosJSON)};max-age=31536000;path=/`;
    }

    function loadTodosFromCookies() {
        const cookieString = document.cookie;
        const cookies = cookieString.split('; ');
        const todoCookie = cookies.find(cookie => cookie.startsWith('todos='));

        if (todoCookie) {
            const todosJSON = decodeURIComponent(todoCookie.split('=')[1]);
            try {
                return JSON.parse(todosJSON);
            } catch (error) {
                console.error("Error parsing todos from cookie:", error);
                return [];
            }
        }
        return [];
    }

    // --- Core Application Logic ---
    function renderTodos() {
        todoList.innerHTML = '';
        if (todos.length === 0) {
            todoList.innerHTML = '<li class="empty-list">No tasks yet. Add one!</li>';
            return;
        }

        todos.forEach(todo => {
            const li = document.createElement('li');
            li.setAttribute('data-id', todo.id);
            if (todo.completed) {
                li.classList.add('completed');
            }
            const taskTextSpan = document.createElement('span');
            taskTextSpan.className = 'task-text';
            taskTextSpan.textContent = todo.text;
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '×';
            li.appendChild(taskTextSpan);
            li.appendChild(deleteBtn);
            todoList.appendChild(li);
        });
    }

    // --- Event Handlers ---
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const taskText = todoInput.value.trim();
        if (taskText) {
            const newTodo = { id: Date.now(), text: taskText, completed: false };
            todos.push(newTodo);
            saveTodosToCookies();
            renderTodos();
            todoInput.value = '';
            todoInput.focus();
        }
    });

    todoList.addEventListener('click', (e) => {
        const target = e.target;
        const parentLi = target.closest('li');
        if (!parentLi) return;
        const todoId = Number(parentLi.getAttribute('data-id'));

        if (target.classList.contains('delete-btn')) {
            todos = todos.filter(todo => todo.id !== todoId);
        } else if (target.classList.contains('task-text')) {
            const todo = todos.find(todo => todo.id === todoId);
            if (todo) todo.completed = !todo.completed;
        }
        saveTodosToCookies();
        renderTodos();
    });

    // --- Initial Render ---
    renderTodos();
});