document.addEventListener('DOMContentLoaded', function() {

    const locations = {
        jakarta: { lat: -6.20, lng: 106.84, bortle: 8, intensity: [1200, 2800, 3100, 2500, 800] },
        medan: { lat: 3.59, lng: 98.67, bortle: 9, intensity: [1500, 3500, 4200, 3000, 1000] },
        bandung: { lat: -6.91, lng: 107.61, bortle: 6, intensity: [600, 1400, 1900, 1100, 400] }
    };

    let chart;
    let skyState = 'dashboard';

    // --- ANIMASI BINTANG (CANVAS) ---
    const canvas = document.getElementById('sky-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class Star {
        constructor() {
            this.init();
        }
        init() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.2 + 0.2;
            this.speed = Math.random() * 0.4 + 0.1;
            this.opacity = Math.random() * 0.6 + 0.2;
        }
        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        update() {
            // Perubahan kecepatan berdasarkan menu
            if (skyState === 'dashboard') {
                this.y += this.speed * 0.5; // Santai
            } else if (skyState === 'analysis') {
                this.x -= this.speed * 4; // Warp horizontal
            } else if (skyState === 'action') {
                this.y -= this.speed * 3; // Melayang naik
            }

            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
        }
    }

    for(let i=0; i<100; i++) particles.push(new Star());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();

    // --- LOGIKA NAVIGASI ---
    window.showPage = (id, el) => {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        el.classList.add('active');
        skyState = id; // Ubah state animasi
    };

    // --- SISTEM DATA ---
    setInterval(() => {
        document.getElementById('current-time').innerText = new Date().toLocaleTimeString('id-ID');
    }, 1000);

    function updateChart(data) {
        if (chart) chart.destroy();
        const chartCtx = document.getElementById('lightChart').getContext('2d');
        chart = new Chart(chartCtx, {
            type: 'line',
            data: {
                labels: ['18:00', '21:00', '00:00', '03:00', '06:00'],
                datasets: [{
                    data: data,
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(59, 130, 246, 0.05)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#8b949e', font: { size: 10 } } },
                    y: { display: false }
                }
            }
        });
    }

    function refreshData(cityKey) {
        const city = locations[cityKey];
        document.getElementById('lat').innerText = city.lat;
        document.getElementById('long').innerText = city.lng;
        document.getElementById('bortle-num').innerText = city.bortle;
        document.getElementById('meter-fill').style.width = (city.bortle * 11) + "%";
        
        const list = document.getElementById('action-list');
        list.innerHTML = `
            <li>Redupkan penerangan luar gedung (dimming 40%) pada jam krusial.</li>
            <li>Implementasikan sensor gerak di area parkir dan taman publik.</li>
            <li>Matikan seluruh lampu papan reklame (neon/LED) di atas jam 22:00.</li>
            <li>Pasang 'full-cutoff shield' pada lampu jalan untuk arah cahaya bawah.</li>
        `;
        updateChart(city.intensity);
    }

    document.getElementById('location-select').addEventListener('change', (e) => refreshData(e.target.value));
    refreshData('jakarta');
});