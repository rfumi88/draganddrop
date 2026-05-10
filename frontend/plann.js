const addBtn = document.getElementById('addTaskBtn');

const input = document.getElementById('taskInput');

const zones = document.querySelectorAll('.drop-zone');

const message = document.getElementById('message');

const counter = document.getElementById('counter');

const filter = document.getElementById('filterSelect');



addBtn.addEventListener('click', function () {

  if (input.value === '') {

    showMessage('Введите задачу');

    return;
  }

  createTask(input.value);

  input.value = '';

  saveTasks();

  updateCounter();

  showMessage('Задача добавлена');
});



function createTask(text, customId = null) {

  const task = document.createElement('div');

  task.className = 'task';

  task.draggable = true;

  task.id = customId || 'task-' + Date.now();

  task.innerHTML = `
    <span>${text}</span>

    <div class="task-buttons">

      <button class="edit-btn">
        Изменить
      </button>

      <button class="delete-btn">
        Удалить
      </button>

    </div>
  `;



  task.addEventListener('dragstart', function (event) {

    task.classList.add('dragging');

    event.dataTransfer.setData(
      'text/plain',
      task.id
    );
  });



  task.addEventListener('dragend', function () {

    task.classList.remove('dragging');
  });



  task.querySelector('.delete-btn')
    .addEventListener('click', function () {

      task.remove();

      saveTasks();

      updateCounter();

      showMessage('Задача удалена');
    });



  task.querySelector('.edit-btn')
    .addEventListener('click', function () {

      const newText = prompt(
        'Изменить задачу',
        task.querySelector('span').textContent
      );

      if (!newText) return;

      task.querySelector('span').textContent =
        newText;

      saveTasks();

      showMessage('Задача изменена');
    });



  document
    .getElementById('todo')
    .appendChild(task);
}



zones.forEach(function (zone) {

  zone.addEventListener('dragover', function (event) {

    event.preventDefault();

    zone.classList.add('hover');
  });



  zone.addEventListener('dragleave', function () {

    zone.classList.remove('hover');
  });



  zone.addEventListener('drop', function (event) {

    event.preventDefault();

    const id = event.dataTransfer.getData(
      'text/plain'
    );

    const task = document.getElementById(id);

    zone.appendChild(task);

    zone.classList.remove('hover');

    saveTasks();

    showMessage('Статус задачи изменён');
  });
});



function showMessage(text) {

  message.textContent = text;

  setTimeout(function () {

    message.textContent = '';

  }, 2000);
}



function updateCounter() {

  const count =
    document.querySelectorAll('.task').length;

  counter.textContent =
    'Всего задач: ' + count;
}



function saveTasks() {

  const tasks = [];

  document.querySelectorAll('.task')
    .forEach(function (task) {

      tasks.push({

        id: task.id,

        text: task.querySelector('span')
          .textContent,

        status: task.parentElement.id
      });
    });

  localStorage.setItem(
    'admin_board',
    JSON.stringify(tasks)
  );
}



function loadTasks() {

  const saved = JSON.parse(
    localStorage.getItem('admin_board')
  );

  if (!saved) return;

  saved.forEach(function (item) {

    const task = document.createElement('div');

    task.className = 'task';

    task.draggable = true;

    task.id = item.id;

    task.innerHTML = `
      <span>${item.text}</span>

      <div class="task-buttons">

        <button class="edit-btn">
          Изменить
        </button>

        <button class="delete-btn">
          Удалить
        </button>

      </div>
    `;



    task.addEventListener(
      'dragstart',
      function (event) {

        task.classList.add('dragging');

        event.dataTransfer.setData(
          'text/plain',
          task.id
        );
      }
    );



    task.addEventListener(
      'dragend',
      function () {

        task.classList.remove('dragging');
      }
    );



    task.querySelector('.delete-btn')
      .addEventListener('click', function () {

        task.remove();

        saveTasks();

        updateCounter();
      });



    task.querySelector('.edit-btn')
      .addEventListener('click', function () {

        const newText = prompt(
          'Изменить задачу',
          task.querySelector('span').textContent
        );

        if (!newText) return;

        task.querySelector('span').textContent =
          newText;

        saveTasks();
      });



    document
      .getElementById(item.status)
      .appendChild(task);
  });

  updateCounter();
}



filter.addEventListener('change', function () {

  const value = filter.value;

  document.querySelectorAll('.task')
    .forEach(function (task) {

      if (value === 'all') {

        task.style.display = 'block';
      }

      else if (
        task.parentElement.id === value
      ) {

        task.style.display = 'block';
      }

      else {

        task.style.display = 'none';
      }
    });
});



loadTasks();

updateCounter();