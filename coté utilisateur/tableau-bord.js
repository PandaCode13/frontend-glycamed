// Gestion du changement de thème
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    const themeText = themeToggle.querySelector('.theme-text');
    
    // Vérifier le thème sauvegardé ou la préférence système
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.body.classList.add('dark-mode');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Mode Clair';
    }
    
    // Gestion du clic sur le bouton de thème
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
    
    // Menu utilisateur déroulant
    const userToggle = document.getElementById('userToggle');
    const userDropdown = document.getElementById('userDropdown');
    const dropdownArrow = userToggle.querySelector('.dropdown-arrow');
    
    userToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
        dropdownArrow.style.transform = userDropdown.classList.contains('show') ? 'rotate(180deg)' : 'rotate(0)';
    });
    
    // Fermer le menu déroulant en cliquant ailleurs
    document.addEventListener('click', function() {
        userDropdown.classList.remove('show');
        dropdownArrow.style.transform = 'rotate(0)';
    });
    
    // Empêcher la fermeture quand on clique dans le menu
    userDropdown.addEventListener('click', function(e) {
        e.stopPropagation();
    });
    
    // Gestion de la déconnexion
    const logoutBtn = document.querySelector('.logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                // Redirection vers la page de connexion
                window.location.href = 'login.html';
            }
        });
    }
    
    // Filtrage des entrées du tableau
    const filterButtons = document.querySelectorAll('.filter-btn');
    const tableRows = document.querySelectorAll('.data-table tbody tr');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Mettre à jour les boutons actifs
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filtrer les lignes du tableau
            tableRows.forEach(row => {
                if (filter === 'all') {
                    row.style.display = '';
                } else if (row.classList.contains(`${filter}-entry`)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    });
    
    // Boutons de période des graphiques
    const chartButtons = document.querySelectorAll('.chart-btn');
    chartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const period = this.getAttribute('data-period');
            
            // Mettre à jour les boutons actifs
            this.parentElement.querySelectorAll('.chart-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            
            // Ici, vous pourriez recharger les données du graphique selon la période
            console.log(`Changement de période: ${period}`);
            // updateChartData(period);
        });
    });
    
    // Initialisation des graphiques
    const sugarCtx = document.getElementById('sugarChart').getContext('2d');
    const sugarChart = new Chart(sugarCtx, {
        type: 'line',
        data: {
            labels: ['00h', '04h', '08h', '12h', '16h', '20h', '00h'],
            datasets: [{
                label: 'Sucre (g/L)',
                data: [1.0, 0.9, 1.1, 1.4, 1.2, 1.1, 1.0],
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 0.5,
                    max: 2.0
                }
            }
        }
    });
    
    const caffeineCtx = document.getElementById('caffeineChart').getContext('2d');
    const caffeineChart = new Chart(caffeineCtx, {
        type: 'bar',
        data: {
            labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
            datasets: [{
                label: 'Caféine (mg)',
                data: [120, 180, 90, 150, 200, 250, 80],
                backgroundColor: '#FB5607',
                borderColor: '#FB5607',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
    
    // Gestion des boutons de suppression
    const deleteButtons = document.querySelectorAll('.action-btn.delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const row = this.closest('tr');
            const type = row.querySelector('.entry-type').textContent;
            const value = row.cells[2].textContent;
            
            if (confirm(`Êtes-vous sûr de vouloir supprimer cette entrée : ${type} - ${value} ?`)) {
                row.remove();
                // Ici, vous ajouteriez la logique pour supprimer de la base de données
            }
        });
    });

    // Gestion des boutons d'action rapide
    const actionButtons = document.querySelectorAll('.actions-grid .action-btn');
    actionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const actionType = this.querySelector('.action-text').textContent;
            alert(`Action: ${actionType} - Cette fonctionnalité sera implémentée prochainement.`);
        });
    });
});