document.addEventListener('DOMContentLoaded', function() {
    // Initialisation du thème et du menu utilisateur
    initializeTheme();
    initializeUserMenu();
    initializeLogout();

    // Gestion de la période de rapport
    const reportPeriod = document.getElementById('reportPeriod');
    const customDates = document.getElementById('customDates');
    const generateReport = document.getElementById('generateReport');

    reportPeriod.addEventListener('change', function() {
        if (this.value === 'custom') {
            customDates.style.display = 'flex';
        } else {
            customDates.style.display = 'none';
        }
    });

    generateReport.addEventListener('click', function() {
        const period = reportPeriod.value;
        let startDate, endDate;

        if (period === 'custom') {
            startDate = document.getElementById('startDate').value;
            endDate = document.getElementById('endDate').value;
            
            if (!startDate || !endDate) {
                alert('Veuillez sélectionner une période personnalisée complète.');
                return;
            }
        } else {
            // Calculer les dates basées sur la période sélectionnée
            endDate = new Date();
            startDate = new Date();
            startDate.setDate(startDate.getDate() - parseInt(period));
        }

        generateCharts(period, startDate, endDate);
    });

    // Gestion des boutons de graphiques
    const chartButtons = document.querySelectorAll('.chart-btn');
    chartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const chartType = this.getAttribute('data-chart');
            
            // Mettre à jour les boutons actifs
            this.parentElement.querySelectorAll('.chart-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            this.classList.add('active');
            
            // Changer le type de graphique
            switchChartType(chartType);
        });
    });

    // Gestion du type de corrélation
    const correlationType = document.getElementById('correlationType');
    correlationType.addEventListener('change', function() {
        updateCorrelationChart(this.value);
    });

    // Gestion des boutons d'export
    const exportButtons = document.querySelectorAll('.export-btn');
    exportButtons.forEach(button => {
        button.addEventListener('click', function() {
            const type = this.classList[1]; // pdf, excel, print
            exportReport(type);
        });
    });

    // Générer les graphiques par défaut
    generateCharts('30', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), new Date());
});

function generateCharts(period, startDate, endDate) {
    console.log(`Génération des rapports pour la période: ${period}, du ${startDate} au ${endDate}`);
    
    // Ici, vous récupéreriez les données réelles depuis votre API
    // Pour l'instant, nous utilisons des données simulées
    
    // Mettre à jour les cartes de résumé
    updateSummaryCards();
    
    // Générer les graphiques
    generateSugarTrendChart();
    generateCaffeineTrendChart();
    updateCorrelationChart('sugar-symptoms');
}

function updateSummaryCards() {
    // Simuler la mise à jour des données des cartes
    const cards = document.querySelectorAll('.card-value');
    if (cards.length >= 4) {
        cards[0].textContent = '1.15 g/L'; // Moyenne sucre
        cards[1].textContent = '145 mg/jour'; // Moyenne caféine
        cards[2].textContent = '78%'; // Objectifs atteints
        cards[3].textContent = '85%'; // Stabilité
    }
}

function generateSugarTrendChart() {
    const ctx = document.getElementById('sugarTrendChart').getContext('2d');
    
    // Détruire le graphique existant s'il y en a un
    if (window.sugarTrendChart) {
        window.sugarTrendChart.destroy();
    }
    
    window.sugarTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['01/11', '05/11', '10/11', '15/11', '20/11', '25/11', '30/11'],
            datasets: [{
                label: 'Moyenne quotidienne (g/L)',
                data: [1.25, 1.18, 1.32, 1.15, 1.08, 1.22, 1.15],
                borderColor: '#28a745',
                backgroundColor: 'rgba(40, 167, 69, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }, {
                label: 'Plage cible',
                data: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
                borderColor: '#6c757d',
                borderWidth: 1,
                borderDash: [5, 5],
                fill: false
            }, {
                label: 'Plage cible',
                data: [1.4, 1.4, 1.4, 1.4, 1.4, 1.4, 1.4],
                borderColor: '#6c757d',
                borderWidth: 1,
                borderDash: [5, 5],
                fill: false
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
}

function generateCaffeineTrendChart() {
    const ctx = document.getElementById('caffeineTrendChart').getContext('2d');
    
    if (window.caffeineTrendChart) {
        window.caffeineTrendChart.destroy();
    }
    
    window.caffeineTrendChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
            datasets: [{
                label: 'Caféine (mg)',
                data: [180, 220, 150, 190, 240, 120, 80],
                backgroundColor: '#FB5607',
                borderColor: '#FB5607',
                borderWidth: 1
            }, {
                label: 'Limite recommandée',
                data: [200, 200, 200, 200, 200, 200, 200],
                type: 'line',
                borderColor: '#ff4646',
                borderWidth: 2,
                borderDash: [5, 5],
                fill: false,
                pointRadius: 0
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
}

function switchChartType(chartType) {
    // Cette fonction changerait le type de graphique affiché
    // Pour l'instant, nous simulons juste le comportement
    console.log(`Changement vers le graphique: ${chartType}`);
    
    if (chartType.includes('sugar')) {
        if (chartType === 'sugar-distribution') {
            // Changer pour un graphique de distribution
            alert('Affichage du graphique de distribution du sucre');
        }
    } else if (chartType.includes('caffeine')) {
        if (chartType === 'caffeine-sources') {
            // Changer pour un graphique des sources de caféine
            alert('Affichage du graphique des sources de caféine');
        }
    }
}

function updateCorrelationChart(type) {
    const ctx = document.getElementById('correlationChart').getContext('2d');
    
    if (window.correlationChart) {
        window.correlationChart.destroy();
    }
    
    let data, labels, title;
    
    switch (type) {
        case 'sugar-symptoms':
            labels = ['Fatigue', 'Maux tête', 'Nausée', 'Vertiges'];
            data = [65, 45, 30, 25];
            title = 'Corrélation Sucre vs Symptômes';
            break;
        case 'caffeine-sleep':
            labels = ['< 16h', '16h-18h', '18h-20h', '> 20h'];
            data = [85, 70, 45, 25];
            title = 'Impact Caféine sur Sommeil (%)';
            break;
        case 'meals-impact':
            labels = ['Petit-déj', 'Déjeuner', 'Dîner', 'Collation'];
            data = [15, 35, 30, 20];
            title = 'Impact des Repas sur Glycémie';
            break;
    }
    
    window.correlationChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: title,
                data: data,
                backgroundColor: [
                    'rgba(40, 167, 69, 0.8)',
                    'rgba(251, 86, 7, 0.8)',
                    'rgba(0, 123, 255, 0.8)',
                    'rgba(108, 117, 125, 0.8)'
                ],
                borderColor: [
                    '#28a745',
                    '#FB5607',
                    '#007bff',
                    '#6c757d'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: title
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function exportReport(type) {
    switch (type) {
        case 'pdf':
            alert('Génération du PDF en cours...');
            // Ici, vous généreriez un PDF avec jsPDF ou enverriez une requête au serveur
            break;
        case 'excel':
            alert('Export Excel en cours...');
            // Ici, vous généreriez un fichier Excel
            break;
        case 'print':
            window.print();
            break;
    }
}

// Les fonctions initializeTheme, initializeUserMenu, initializeLogout sont identiques aux fichiers précédents