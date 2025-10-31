document.addEventListener('DOMContentLoaded', function() {
    // Initialisation du thème et du menu utilisateur (identique)
    initializeTheme();
    initializeUserMenu();
    initializeLogout();

    // Gestion des boutons d'action rapide
    const quickActionButtons = document.querySelectorAll('.quick-actions .action-btn');
    const journalFormSection = document.getElementById('journalFormSection');
    const journalForm = document.getElementById('journalForm');
    const formTitle = document.getElementById('formTitle');
    const dynamicFields = document.getElementById('dynamicFields');
    const cancelForm = document.getElementById('cancelForm');

    quickActionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            showJournalForm(type);
        });
    });

    cancelForm.addEventListener('click', function() {
        hideJournalForm();
    });

    // Changement du type d'entrée
    const entryType = document.getElementById('entryType');
    entryType.addEventListener('change', function() {
        updateDynamicFields(this.value);
    });

    // Soumission du formulaire
    journalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const entry = {
            type: formData.get('entryType'),
            date: formData.get('entryDate'),
            notes: formData.get('entryNotes')
        };

        // Récupérer les champs dynamiques
        const dynamicInputs = dynamicFields.querySelectorAll('input, select, textarea');
        dynamicInputs.forEach(input => {
            entry[input.name] = input.value;
        });

        // Sauvegarder l'entrée
        saveJournalEntry(entry);
        
        // Cacher le formulaire et recharger la timeline
        hideJournalForm();
        loadJournalTimeline();
    });

    // Filtrage de la timeline
    const filterButtons = document.querySelectorAll('.filter-btn');
    const journalDate = document.getElementById('journalDate');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            filterTimeline(filter, journalDate.value);
        });
    });
    
    journalDate.addEventListener('change', function() {
        const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
        filterTimeline(activeFilter, this.value);
    });

    // Charger la timeline au démarrage
    loadJournalTimeline();
});

function showJournalForm(type) {
    const journalFormSection = document.getElementById('journalFormSection');
    const formTitle = document.getElementById('formTitle');
    const entryType = document.getElementById('entryType');
    
    // Définir le type et mettre à jour les champs
    entryType.value = type;
    updateDynamicFields(type);
    
    // Afficher le formulaire
    journalFormSection.style.display = 'block';
    
    // Définir le titre
    const titles = {
        meal: 'Nouveau Repas',
        symptom: 'Nouveau Symptôme',
        activity: 'Nouvelle Activité',
        note: 'Nouvelle Note'
    };
    formTitle.textContent = titles[type] || 'Nouvelle Entrée';
    
    // Faire défiler jusqu'au formulaire
    journalFormSection.scrollIntoView({ behavior: 'smooth' });
}

function hideJournalForm() {
    const journalFormSection = document.getElementById('journalFormSection');
    journalFormSection.style.display = 'none';
    journalForm.reset();
}

function updateDynamicFields(type) {
    const dynamicFields = document.getElementById('dynamicFields');
    
    let fieldsHTML = '';
    
    switch (type) {
        case 'meal':
            fieldsHTML = `
                <div class="form-group">
                    <label for="mealType">Type de repas</label>
                    <select id="mealType" name="mealType" required>
                        <option value="">Sélectionnez</option>
                        <option value="breakfast">Petit-déjeuner</option>
                        <option value="lunch">Déjeuner</option>
                        <option value="dinner">Dîner</option>
                        <option value="snack">Collation</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="mealContent">Contenu du repas</label>
                    <textarea id="mealContent" name="mealContent" rows="3" placeholder="Décrivez ce que vous avez mangé..." required></textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="sugarEstimate">Sucre estimé (g)</label>
                        <input type="number" id="sugarEstimate" name="sugarEstimate" step="1" min="0">
                    </div>
                    <div class="form-group">
                        <label for="caffeineEstimate">Caféine estimée (mg)</label>
                        <input type="number" id="caffeineEstimate" name="caffeineEstimate" step="1" min="0">
                    </div>
                </div>
            `;
            break;
            
        case 'symptom':
            fieldsHTML = `
                <div class="form-group">
                    <label for="symptomType">Type de symptôme</label>
                    <select id="symptomType" name="symptomType" required>
                        <option value="">Sélectionnez</option>
                        <option value="fatigue">Fatigue</option>
                        <option value="headache">Mal de tête</option>
                        <option value="nausea">Nausée</option>
                        <option value="dizziness">Vertiges</option>
                        <option value="other">Autre</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="symptomIntensity">Intensité</label>
                        <select id="symptomIntensity" name="symptomIntensity" required>
                            <option value="">Sélectionnez</option>
                            <option value="mild">Légère</option>
                            <option value="moderate">Modérée</option>
                            <option value="severe">Sévère</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="symptomDuration">Durée (minutes)</label>
                        <input type="number" id="symptomDuration" name="symptomDuration" step="1" min="0">
                    </div>
                </div>
            `;
            break;
            
        case 'activity':
            fieldsHTML = `
                <div class="form-group">
                    <label for="activityType">Type d'activité</label>
                    <select id="activityType" name="activityType" required>
                        <option value="">Sélectionnez</option>
                        <option value="walking">Marche</option>
                        <option value="running">Course</option>
                        <option value="cycling">Vélo</option>
                        <option value="swimming">Natation</option>
                        <option value="gym">Salle de sport</option>
                        <option value="other">Autre</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="activityDuration">Durée (minutes)</label>
                        <input type="number" id="activityDuration" name="activityDuration" step="1" min="0" required>
                    </div>
                    <div class="form-group">
                        <label for="activityIntensity">Intensité</label>
                        <select id="activityIntensity" name="activityIntensity" required>
                            <option value="">Sélectionnez</option>
                            <option value="light">Légère</option>
                            <option value="moderate">Modérée</option>
                            <option value="intense">Intense</option>
                        </select>
                    </div>
                </div>
            `;
            break;
            
        case 'note':
            fieldsHTML = `
                <div class="form-group">
                    <label for="noteTitle">Titre</label>
                    <input type="text" id="noteTitle" name="noteTitle" required>
                </div>
            `;
            break;
    }
    
    dynamicFields.innerHTML = fieldsHTML;
}

function saveJournalEntry(entry) {
    let journalEntries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    entry.id = Date.now();
    entry.timestamp = new Date().toISOString();
    
    journalEntries.push(entry);
    localStorage.setItem('journalEntries', JSON.stringify(journalEntries));
}

function loadJournalTimeline() {
    const timeline = document.getElementById('journalTimeline');
    let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    // Trier par date (plus récent en premier)
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (entries.length === 0) {
        timeline.innerHTML = '<p class="no-data">Aucune entrée dans le journal pour le moment.</p>';
        return;
    }
    
    // Grouper les entrées par date
    const groupedEntries = groupEntriesByDate(entries);
    
    // Construire la timeline
    timeline.innerHTML = '';
    
    for (const [date, dayEntries] of Object.entries(groupedEntries)) {
        const dayElement = createDayElement(date, dayEntries);
        timeline.appendChild(dayElement);
    }
}

function groupEntriesByDate(entries) {
    const grouped = {};
    
    entries.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString();
        if (!grouped[date]) {
            grouped[date] = [];
        }
        grouped[date].push(entry);
    });
    
    return grouped;
}

function createDayElement(dateString, entries) {
    const dayElement = document.createElement('div');
    dayElement.className = 'timeline-day';
    
    const today = new Date().toLocaleDateString();
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString();
    
    let displayDate = dateString;
    if (dateString === today) {
        displayDate = 'Aujourd\'hui';
    } else if (dateString === yesterday) {
        displayDate = 'Hier';
    }
    
    dayElement.innerHTML = `<h4 class="timeline-date">${displayDate}</h4>`;
    
    entries.forEach(entry => {
        const entryElement = createTimelineItem(entry);
        dayElement.appendChild(entryElement);
    });
    
    return dayElement;
}

function createTimelineItem(entry) {
    const item = document.createElement('div');
    item.className = `timeline-item ${entry.type}`;
    item.dataset.id = entry.id;
    
    const time = new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    let contentHTML = '';
    
    switch (entry.type) {
        case 'meal':
            contentHTML = `
                <div class="timeline-header">
                    <span class="entry-type meal">🍽️ Repas</span>
                    <span class="timeline-title">${getMealTypeLabel(entry.mealType)}</span>
                </div>
                <div class="timeline-details">
                    <p><strong>Contenu:</strong> ${entry.mealContent}</p>
                    ${entry.sugarEstimate ? `<p><strong>Sucre estimé:</strong> ${entry.sugarEstimate}g</p>` : ''}
                    ${entry.caffeineEstimate ? `<p><strong>Caféine:</strong> ${entry.caffeineEstimate}mg</p>` : ''}
                </div>
            `;
            break;
            
        case 'symptom':
            contentHTML = `
                <div class="timeline-header">
                    <span class="entry-type symptom">🤒 Symptôme</span>
                    <span class="timeline-title">${getSymptomTypeLabel(entry.symptomType)}</span>
                </div>
                <div class="timeline-details">
                    <p><strong>Intensité:</strong> ${getIntensityLabel(entry.symptomIntensity)}</p>
                    ${entry.symptomDuration ? `<p><strong>Durée:</strong> ${entry.symptomDuration} minutes</p>` : ''}
                    ${entry.notes ? `<p>${entry.notes}</p>` : ''}
                </div>
            `;
            break;
            
        case 'activity':
            contentHTML = `
                <div class="timeline-header">
                    <span class="entry-type activity">💪 Activité</span>
                    <span class="timeline-title">${getActivityTypeLabel(entry.activityType)}</span>
                </div>
                <div class="timeline-details">
                    <p><strong>Durée:</strong> ${entry.activityDuration} minutes</p>
                    <p><strong>Intensité:</strong> ${getIntensityLabel(entry.activityIntensity)}</p>
                    ${entry.notes ? `<p>${entry.notes}</p>` : ''}
                </div>
            `;
            break;
            
        case 'note':
            contentHTML = `
                <div class="timeline-header">
                    <span class="entry-type note">📝 Note</span>
                    <span class="timeline-title">${entry.noteTitle}</span>
                </div>
                <div class="timeline-details">
                    <p>${entry.notes}</p>
                </div>
            `;
            break;
    }
    
    item.innerHTML = `
        <div class="timeline-time">${time}</div>
        <div class="timeline-content">
            ${contentHTML}
            <div class="timeline-actions">
                <button class="action-btn edit">Modifier</button>
                <button class="action-btn delete">Supprimer</button>
            </div>
        </div>
    `;
    
    // Gestion des boutons
    item.querySelector('.delete').addEventListener('click', function() {
        deleteJournalEntry(entry.id);
    });
    
    item.querySelector('.edit').addEventListener('click', function() {
        editJournalEntry(entry);
    });
    
    return item;
}

function getMealTypeLabel(type) {
    const labels = {
        breakfast: 'Petit-déjeuner',
        lunch: 'Déjeuner',
        dinner: 'Dîner',
        snack: 'Collation'
    };
    return labels[type] || type;
}

function getSymptomTypeLabel(type) {
    const labels = {
        fatigue: 'Fatigue',
        headache: 'Mal de tête',
        nausea: 'Nausée',
        dizziness: 'Vertiges',
        other: 'Autre'
    };
    return labels[type] || type;
}

function getActivityTypeLabel(type) {
    const labels = {
        walking: 'Marche',
        running: 'Course',
        cycling: 'Vélo',
        swimming: 'Natation',
        gym: 'Salle de sport',
        other: 'Autre'
    };
    return labels[type] || type;
}

function getIntensityLabel(intensity) {
    const labels = {
        mild: 'Légère',
        moderate: 'Modérée',
        severe: 'Sévère',
        light: 'Légère',
        intense: 'Intense'
    };
    return labels[intensity] || intensity;
}

function deleteJournalEntry(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
        let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
        entries = entries.filter(entry => entry.id !== id);
        localStorage.setItem('journalEntries', JSON.stringify(entries));
        loadJournalTimeline();
    }
}

function editJournalEntry(entry) {
    showJournalForm(entry.type);
    
    // Remplir le formulaire avec les données existantes
    setTimeout(() => {
        document.getElementById('entryType').value = entry.type;
        document.getElementById('entryDate').value = entry.date.replace(' ', 'T').substring(0, 16);
        document.getElementById('entryNotes').value = entry.notes || '';
        
        // Remplir les champs dynamiques
        for (const [key, value] of Object.entries(entry)) {
            const field = document.querySelector(`[name="${key}"]`);
            if (field) {
                field.value = value;
            }
        }
        
        // Supprimer l'ancienne entrée
        deleteJournalEntry(entry.id);
    }, 100);
}

function filterTimeline(type, date) {
    let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    // Filtrer par type
    if (type !== 'all') {
        entries = entries.filter(entry => entry.type === type);
    }
    
    // Filtrer par date
    if (date) {
        const selectedDate = new Date(date).toLocaleDateString();
        entries = entries.filter(entry => 
            new Date(entry.date).toLocaleDateString() === selectedDate
        );
    }
    
    // Reconstruire la timeline
    const timeline = document.getElementById('journalTimeline');
    timeline.innerHTML = '';
    
    if (entries.length === 0) {
        timeline.innerHTML = '<p class="no-data">Aucune entrée correspondante.</p>';
        return;
    }
    
    const groupedEntries = groupEntriesByDate(entries);
    for (const [date, dayEntries] of Object.entries(groupedEntries)) {
        const dayElement = createDayElement(date, dayEntries);
        timeline.appendChild(dayElement);
    }
}

// Les fonctions initializeTheme, initializeUserMenu, initializeLogout sont identiques à celles de mesures.js