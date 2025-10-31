document.addEventListener('DOMContentLoaded', function() {
    // Initialisation du thème (identique à dashboard.js)
    initializeTheme();

    // Gestion du menu utilisateur (identique à dashboard.js)
    initializeUserMenu();

    // Gestion de la déconnexion (identique à dashboard.js)
    initializeLogout();

    // Gestion du formulaire de mesure
    const measureForm = document.getElementById('measureForm');
    const measureType = document.getElementById('measureType');
    const valueUnit = document.getElementById('valueUnit');

    // Changement d'unité selon le type de mesure
    measureType.addEventListener('change', function() {
        if (this.value === 'sugar') {
            valueUnit.textContent = 'g/L';
        } else if (this.value === 'caffeine') {
            valueUnit.textContent = 'mg';
        } else {
            valueUnit.textContent = '';
        }
    });

    // Soumission du formulaire
    measureForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const measure = {
            type: formData.get('measureType'),
            value: formData.get('measureValue'),
            date: formData.get('measureDate'),
            context: formData.get('measureContext'),
            notes: formData.get('measureNotes')
        };

        // Ici, vous enverriez les données au serveur
        console.log('Nouvelle mesure:', measure);
        
        // Ajouter à l'historique
        addMeasureToHistory(measure);
        
        // Réinitialiser le formulaire
        measureForm.reset();
        valueUnit.textContent = 'g/L';
        
        // Afficher un message de succès
        alert('Mesure enregistrée avec succès!');
    });

    // Filtrage de l'historique
    const filterButtons = document.querySelectorAll('.filter-btn');
    const dateRange = document.getElementById('dateRange');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Mettre à jour les boutons actifs
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filtrer l'historique
            filterMeasures(filter, dateRange.value);
        });
    });
    
    dateRange.addEventListener('change', function() {
        const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
        filterMeasures(activeFilter, this.value);
    });

    // Charger l'historique au démarrage
    loadMeasuresHistory();
});

function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    const themeText = themeToggle.querySelector('.theme-text');
    
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.body.classList.add('dark-mode');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Mode Clair';
    }
    
    themeToggle.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        
        if (document.body.classList.contains('dark-mode')) {
            themeIcon.textContent = '☀️';
            themeText.textContent = 'Mode Clair';
            localStorage.setItem('theme', 'dark');
        } else {
            themeIcon.textContent = '🌙';
            themeText.textContent = 'Mode Sombre';
            localStorage.setItem('theme', 'light');
        }
    });
}

function initializeUserMenu() {
    const userToggle = document.getElementById('userToggle');
    const userDropdown = document.getElementById('userDropdown');
    const dropdownArrow = userToggle.querySelector('.dropdown-arrow');
    
    userToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
        dropdownArrow.style.transform = userDropdown.classList.contains('show') ? 'rotate(180deg)' : 'rotate(0)';
    });
    
    document.addEventListener('click', function() {
        userDropdown.classList.remove('show');
        dropdownArrow.style.transform = 'rotate(0)';
    });
    
    userDropdown.addEventListener('click', function(e) {
        e.stopPropagation();
    });
}

function initializeLogout() {
    const logoutBtn = document.querySelector('.logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                window.location.href = 'login.html';
            }
        });
    }
}

function addMeasureToHistory(measure) {
    // Récupérer l'historique existant
    let measures = JSON.parse(localStorage.getItem('measures')) || [];
    
    // Ajouter la nouvelle mesure
    measures.push({
        ...measure,
        id: Date.now(),
        timestamp: new Date().toISOString()
    });
    
    // Sauvegarder
    localStorage.setItem('measures', JSON.stringify(measures));
    
    // Recharger l'historique
    loadMeasuresHistory();
}

function loadMeasuresHistory() {
    const measuresGrid = document.querySelector('.measures-grid');
    const noData = document.getElementById('noData');
    let measures = JSON.parse(localStorage.getItem('measures')) || [];
    
    // Trier par date (plus récent en premier)
    measures.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (measures.length === 0) {
        measuresGrid.innerHTML = '';
        measuresGrid.appendChild(noData);
        noData.style.display = 'block';
        return;
    }
    
    noData.style.display = 'none';
    
    // Afficher les mesures
    measuresGrid.innerHTML = '';
    measures.forEach(measure => {
        const measureCard = createMeasureCard(measure);
        measuresGrid.appendChild(measureCard);
    });
}

function createMeasureCard(measure) {
    const card = document.createElement('div');
    card.className = 'measure-card';
    card.dataset.type = measure.type;
    card.dataset.id = measure.id;
    
    const typeLabel = measure.type === 'sugar' ? '🍬 Sucre' : '☕ Caféine';
    const unit = measure.type === 'sugar' ? 'g/L' : 'mg';
    
    card.innerHTML = `
        <div class="measure-info">
            <span class="measure-type ${measure.type}">${typeLabel}</span>
            <div>
                <div class="measure-value">${measure.value} ${unit}</div>
                <div class="measure-details">
                    ${new Date(measure.date).toLocaleString()} • ${measure.context}
                </div>
            </div>
        </div>
        <div class="measure-actions">
            <button class="action-btn edit">Modifier</button>
            <button class="action-btn delete">Supprimer</button>
        </div>
    `;
    
    // Gestion des boutons
    card.querySelector('.delete').addEventListener('click', function() {
        deleteMeasure(measure.id);
    });
    
    card.querySelector('.edit').addEventListener('click', function() {
        editMeasure(measure);
    });
    
    return card;
}

function deleteMeasure(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette mesure ?')) {
        let measures = JSON.parse(localStorage.getItem('measures')) || [];
        measures = measures.filter(measure => measure.id !== id);
        localStorage.setItem('measures', JSON.stringify(measures));
        loadMeasuresHistory();
    }
}

function editMeasure(measure) {
    // Remplir le formulaire avec les données de la mesure
    document.getElementById('measureType').value = measure.type;
    document.getElementById('measureValue').value = measure.value;
    document.getElementById('measureDate').value = measure.date.replace(' ', 'T').substring(0, 16);
    document.getElementById('measureContext').value = measure.context;
    document.getElementById('measureNotes').value = measure.notes;
    
    // Mettre à jour l'unité
    document.getElementById('valueUnit').textContent = measure.type === 'sugar' ? 'g/L' : 'mg';
    
    // Supprimer l'ancienne mesure
    deleteMeasure(measure.id);
    
    // Faire défiler jusqu'au formulaire
    document.getElementById('measureForm').scrollIntoView();
}

function filterMeasures(type, days) {
    const measuresGrid = document.querySelector('.measures-grid');
    const measures = JSON.parse(localStorage.getItem('measures')) || [];
    
    let filteredMeasures = measures;
    
    // Filtrer par type
    if (type !== 'all') {
        filteredMeasures = filteredMeasures.filter(measure => measure.type === type);
    }
    
    // Filtrer par date
    if (days && days !== 'all') {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));
        filteredMeasures = filteredMeasures.filter(measure => new Date(measure.date) >= cutoffDate);
    }
    
    // Afficher les mesures filtrées
    measuresGrid.innerHTML = '';
    if (filteredMeasures.length === 0) {
        const noData = document.getElementById('noData');
        measuresGrid.appendChild(noData);
        noData.style.display = 'block';
    } else {
        filteredMeasures.forEach(measure => {
            const measureCard = createMeasureCard(measure);
            measuresGrid.appendChild(measureCard);
        });
    }
}