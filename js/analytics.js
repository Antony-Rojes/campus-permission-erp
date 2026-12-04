async function loadAnalyticsData() {
  try {
    const snapshot = await db.collection("late_requests").get();
    const all = snapshot.docs.map(d => d.data());

    const total    = all.length;
    const approved = all.filter(r => r.status === "approved").length;
    const rejected = all.filter(r => r.status === "rejected").length;
    const pending  = all.filter(r => r.status === "pending").length;

    const reasons = {};
    all.forEach(r => {
      if (r.reason) reasons[r.reason] = (reasons[r.reason] || 0) + 1;
    });

    const monthlyData = {};
    all.forEach(r => {
      if (r.date) {
        const month = r.date.substring(0, 7); // YYYY-MM
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      }
    });

    const sortedMonths = Object.keys(monthlyData).sort().slice(-6);
    const monthlyLabels = sortedMonths.map(m => {
      const [y, mo] = m.split("-");
      return new Date(y, mo - 1).toLocaleString("en-IN", { month: "short", year: "2-digit" });
    });
    const monthlyValues = sortedMonths.map(m => monthlyData[m]);

    return { total, approved, rejected, pending, reasons, monthlyLabels, monthlyValues };
  } catch (e) {
    console.error("Analytics error:", e);
    return null;
  }
}

function renderCharts(data) {
  new Chart(document.getElementById("statusChart").getContext("2d"), {
    type: "doughnut",
    data: {
      labels: ["Approved", "Rejected", "Pending"],
      datasets: [{
        data: [data.approved, data.rejected, data.pending],
        backgroundColor: ["#10b981", "#ef4444", "#f59e0b"],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: "bottom" } },
      cutout: "65%"
    }
  });

  new Chart(document.getElementById("reasonChart").getContext("2d"), {
    type: "bar",
    data: {
      labels: Object.keys(data.reasons),
      datasets: [{
        label: "Requests",
        data: Object.values(data.reasons),
        backgroundColor: ["#ff8c50", "#7c3aed", "#10b981", "#3b82f6", "#f59e0b"],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });

  new Chart(document.getElementById("trendChart").getContext("2d"), {
    type: "line",
    data: {
      labels: data.monthlyLabels,
      datasets: [{
        label: "Late Requests",
        data: data.monthlyValues,
        borderColor: "#ff8c50",
        backgroundColor: "rgba(255,140,80,0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#ff8c50",
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });
}