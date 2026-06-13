console.log("EcoPulse Pro Loaded");
if(
    localStorage.getItem("loggedIn")
    !== "true"
){
    location.href = "login.html";
}

let globalData = [];
let chart = null;
let trendChart = null;
let buildingChart = null;

// LOAD DATA
fetch("http://127.0.0.1:8080")
    .then(res => res.json())
    .then(data => {

        globalData = data;

        renderDashboard(data);
        initSearch();

    })
    .catch(err => console.log(err));


// =======================
// DASHBOARD
// =======================
function renderDashboard(data) {

    const container = document.getElementById("data");
    const summary = document.getElementById("summary");
    const alerts = document.getElementById("alerts");
    const leaderboard = document.getElementById("leaderboard");

    if(container) container.innerHTML = "";
    if(alerts) alerts.innerHTML = "";
    if(leaderboard) leaderboard.innerHTML = "";

    let total = 0;
    let high = 0;

    let buildingTotals = {};

    data.forEach(log => {

        const energy = Number(log.energy_used);
        total += energy;

        // BUILDING TOTALS (for best/worst)
        buildingTotals[log.building_name] =
            (buildingTotals[log.building_name] || 0) + energy;

        // ALERTS
        if (energy > 150) {
            high++;

            if(alerts){
                alerts.innerHTML += `
                    <div class="alert-card">
                        <h3>${log.building_name} - Room ${log.room_id}</h3>
                        <p>⚠ High Energy (${energy} kWh)</p>
                    </div>
                `;
            }
        }

        // CARDS
        if(container){
            container.innerHTML += `
                <div class="card">
                    <h3>${log.building_name}</h3>
                    <p>Room: ${log.room_id}</p>
                    <p>⚡ ${energy} kWh</p>

                    <div class="progress">
                        <div class="progress-fill"
                            style="width:${(energy / 200) * 100}%">
                        </div>
                    </div>

                    <p class="${energy > 150 ? 'badge-red' : 'badge-green'}">
                        ${energy > 150 ? 'High' : 'Normal'}
                    </p>

                    <p>${new Date(log.log_date).toLocaleDateString()}</p>
                </div>
            `;
        }
    });

    // AVG
    const avg = (data.length > 0)
        ? (total / data.length).toFixed(2)
        : 0;

    const avgEl = document.getElementById("avgEnergy");
    if(avgEl) avgEl.innerText = avg + " kWh";

    // BEST & WORST
    let best = "-";
    let worst = "-";

    if(Object.keys(buildingTotals).length > 0){

        const sorted = Object.entries(buildingTotals)
            .sort((a,b) => b[1] - a[1]);

        best = sorted[0][0] + " (" + sorted[0][1] + " kWh)";
        worst = sorted[sorted.length - 1][0] + " (" + sorted[sorted.length - 1][1] + " kWh)";
    }

    document.getElementById("bestBuilding").innerText = best;
    document.getElementById("worstBuilding").innerText = worst;

    // NO ALERTS
    if(alerts && alerts.innerHTML === ""){
        alerts.innerHTML = `<p style="color:#22c55e">✅ No Critical Alerts</p>`;
    }

    // SUMMARY
    if(summary){
        summary.innerHTML = `
            <div class="card">
                <h3>Total Rooms</h3>
                <p>${data.length}</p>
            </div>

            <div class="card">
                <h3>Total Energy</h3>
                <p>${total} kWh</p>
            </div>

            <div class="card">
                <h3>High Usage</h3>
                <p>${high}</p>
            </div>
        `;
    }

    renderChart(data);
    renderTrendChart();
    loadBuildingAnalytics();
}


// =======================
// MAIN CHART
// =======================
function renderChart(data){

    const canvas = document.getElementById("energyChart");
    if(!canvas) return;

    const labels = data.map(
        item => `${item.building_name} R${item.room_id}`
    );

    const values = data.map(
        item => Number(item.energy_used)
    );

    if(chart) chart.destroy();

    chart = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Energy Usage",
                data: values,
                backgroundColor: "#3b82f6"
            }]
        }
    });
}


// =======================
// TREND CHART
// =======================
function renderTrendChart(){

    const ctx = document.getElementById("trendChart");
    if(!ctx) return;

    if(trendChart) trendChart.destroy();

    trendChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: ["Jan","Feb","Mar","Apr","May","Jun"],
            datasets: [{
                label: "Monthly Trend",
                data: [110,125,140,160,180,200],
                borderWidth: 3,
                tension: 0.4
            }]
        }
    });
}


// =======================
// SEARCH
// =======================
function initSearch(){

    const search = document.getElementById("search");
    if(!search) return;

    search.addEventListener("input", (e) => {

        const value = e.target.value.toLowerCase();

        const filtered = globalData.filter(item =>
            item.building_name.toLowerCase().includes(value)
        );

        renderDashboard(filtered);
    });
}


// =======================
// ADD RECORD
// =======================
const addBtn = document.getElementById("addBtn");

if(addBtn){
    addBtn.addEventListener("click", () => {

        fetch("http://127.0.0.1:8080/add-energy", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                room_id: document.getElementById("roomId").value,
                building_id: document.getElementById("buildingId").value,
                energy_used: document.getElementById("energyUsed").value,
                log_date: document.getElementById("logDate").value
            })
        })
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            location.reload();
        })
        .catch(err => {
            console.log(err);
            alert("Error adding record");
        });
    });
}


// =======================
// BUILDING ANALYTICS
// =======================
function loadBuildingAnalytics(){

    fetch("http://127.0.0.1:8080/building-analytics")
        .then(res => res.json())
        .then(data => {

            const ctx = document.getElementById("buildingChart");
            if(!ctx) return;

            if(buildingChart) buildingChart.destroy();

            buildingChart = new Chart(ctx, {
                type: "bar",
                data: {
                    labels: data.map(d => d.building_name),
                    datasets: [{
                        label: "Total Energy",
                        data: data.map(d => Number(d.total_energy)),
                        backgroundColor: "#10b981"
                    }]
                }
            });
        });
        renderBuildingCards(data);
}
function renderBuildingCards(data){

    const container = document.getElementById("buildingCards");

    if(!container) return;

    container.innerHTML = "";

    data.forEach(item => {

        container.innerHTML += `
            <div class="building-card">
                <h3>${item.building_name}</h3>
                <p>⚡ ${item.total_energy} kWh</p>
            </div>
        `;
    });
}
function logout(){

    localStorage.removeItem("loggedIn");

    window.location.href = "login.html";

}
setInterval(() => {

    fetch("http://127.0.0.1:8080")
    .then(res => res.json())
    .then(data => {

        globalData = data;

        renderDashboard(data);

    })
    .catch(err => console.log(err));

}, 5000);