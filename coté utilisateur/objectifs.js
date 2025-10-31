document.addEventListener('DOMContentLoaded', function() {
    // Initialisation du thème et du menu utilisateur
    initializeTheme();
    initializeUserMenu();
    initializeLogout();

    // Gestion des onglets
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Mettre à jour les boutons actifs
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Afficher le contenu correspondant
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });

    // Gestion des formulaires d'objectifs
    const sugarGoalsForm = document.getElementById('sugarGoalsForm');
    const caffeineGoalsForm = document.getElementById('caffeineGoalsForm');

    sugarGoalsForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveSugarGoals();
    });

    caffeineGoalsForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveCaffeineGoals();
    });

    // Gestion des interrupteurs d'habitudes
    const habitSwitches = document.querySelectorAll('.switch input');
    habitSwitches.forEach(switchInput => {
        switchInput.addEventListener('change', function() {
            const habit = this.closest('.habit-item').querySelector('h5').textContent;
            const enabled = this.checked;
            
            saveHabitPreference(habit, enabled);
        });
    });

    // Gestion des rappels
    const addReminderBtn = document.getElementById('addReminderBtn');
    const remindersList = document.querySelector('.reminders-list');

    addReminderBtn.addEventListener('click', function() {
        addNewReminder();
    });

    // Charger les objectifs sauvegardés
    loadSavedGoals();
    loadSavedHabits();
    loadSavedReminders();
});

function saveSugarGoals() {
    const formData = new FormData(document.getElementById('sugarGoalsForm'));
    const goals = {
        min: formData.get('sugarTargetMin'),
        max: formData.get('sugarTargetMax'),
        measurements: formData.get('sugarMeasurements')
    };

    localStorage.setItem('sugarGoals', JSON.stringify(goals));
    alert('Objectifs sucre enregistrés avec succès!');
    updateProgressCards();
}

function saveCaffeineGoals() {
    const formData = new FormData(document.getElementById('caffeineGoalsForm'));
    const goals = {
        dailyLimit: formData.get('caffeineDailyLimit'),
        cutoffTime: formData.get('caffeineCutoffTime')
    };

    localStorage.setItem('caffeineGoals', JSON.stringify(goals));
    alert('Objectifs caféine enregistrés avec succès!');
    updateProgressCards();
}

function saveHabitPreference(habit, enabled) {
    let habits = JSON.parse(localStorage.getItem('habits')) || {};
    habits[habit] = enabled;
    localStorage.setItem('habits', JSON.stringify(habits));
    
    const status = enabled ? 'activée' : 'désactivée';
    console.log(`Habitude "${habit}" ${status}`);
}

function addNewReminder() {
    const time = prompt('Heure du rappel (HH:MM):', '09:00');
    if (!time) return;

    const title = prompt('Titre du rappel:', 'Mesure de sucre');
    if (!title) return;

    const description = prompt('Description:', 'Rappel quotidien') || 'Rappel quotidien';

    const reminder = {
        id: Date.now(),
        time: time,
        title: title,
        description: description
    };

    saveReminder(reminder);
    displayReminder(reminder);
}

function saveReminder(reminder) {
    let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    reminders.push(reminder);
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

function displayReminder(reminder) {
    const remindersList = document.querySelector('.reminders-list');
    
    const reminderItem = document.createElement('div');
    reminderItem.className = 'reminder-item';
    reminderItem.dataset.id = reminder.id;
    
    reminderItem.innerHTML = `
        <div class="reminder-content">
            <div class="reminder-time">${reminder.time}</div>
            <div class="reminder-details">
                <h5>${reminder.title}</h5>
                <p>${reminder.description}</p>
            </div>
        </div>
        <div class="reminder-actions">
            <button class="action-btn edit">Modifier</button>
            <button class="action-btn delete">Supprimer</button>
        </div>
    `;
    
    // Gestion des boutons
    reminderItem.querySelector('.delete').addEventListener('click', function() {
        deleteReminder(reminder.id);
        reminderItem.remove();
    });
    
    reminderItem.querySelector('.edit').addEventListener('click', function() {
        editReminder(reminder);
    });
    
    remindersList.appendChild(reminderItem);
}

function deleteReminder(id) {
    let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    reminders = reminders.filter(reminder => reminder.id !== id);
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

function editReminder(reminder) {
    const newTime = prompt('Nouvelle heure (HH:MM):', reminder.time);
    if (!newTime) return;

    const newTitle = prompt('Nouveau titre:', reminder.title);
    if (!newTitle) return;

    const newDescription = prompt('Nouvelle description:', reminder.description) || reminder.description;

    // Supprimer l'ancien rappel
    deleteReminder(reminder.id);
    
    // Créer le nouveau rappel
    const updatedReminder = {
        id: Date.now(),
        time: newTime,
        title: newTitle,
        description: newDescription
    };
    
    saveReminder(updatedReminder);
    
    // Recharger la liste
    loadSavedReminders();
}

function loadSavedGoals() {
    const sugarGoals = JSON.parse(localStorage.getItem('sugarGoals'));
    const caffeineGoals = JSON.parse(localStorage.getItem('caffeineGoals'));

    if (sugarGoals) {
        document.getElementById('sugarTargetMin').value = sugarGoals.min;
        document.getElementById('sugarTargetMax').value = sugarGoals.max;
        document.getElementById('sugarMeasurements').value = sugarGoals.measurements;
    }

    if (caffeineGoals) {
        document.getElementById('caffeineDailyLimit').value = caffeineGoals.dailyLimit;
        document.getElementById('caffeineCutoffTime').value = caffeineGoals.cutoffTime;
    }
}

function loadSavedHabits() {
    const habits = JSON.parse(localStorage.getItem('habits')) || {};
    
    const habitItems = document.querySelectorAll('.habit-item');
    habitItems.forEach(item => {
        const habitName = item.querySelector('h5').textContent;
        const switchInput = item.querySelector('input[type="checkbox"]');
        
        if (habits.hasOwnProperty(habitName)) {
            switchInput.checked = habits[habitName];
        }
    });
}

function loadSavedReminders() {
    const reminders = JSON.parse(localStorage.getItem('reminders')) || [];
    const remindersList = document.querySelector('.reminders-list');
    
    remindersList.innerHTML = '';
    
    reminders.forEach(reminder => {
        displayReminder(reminder);
    });
}

function updateProgressCards() {
    // Cette fonction mettrait à jour les cartes de progression
    // en fonction des objectifs et des données réelles
    console.log('Mise à jour des cartes de progression...');
    
    // Simulation de mise à jour
    const progressCards = document.querySelectorAll('.progress-percentage');
    if (progressCards.length >= 3) {
        progressCards[0].textContent = '82%'; // Sucre
        progressCards[1].textContent = '65%'; // Caféine
        progressCards[2].textContent = '75%'; // Mesures
    }
}

// Les fonctions initializeTheme, initializeUserMenu, initializeLogout sont identiques aux fichiers précédents