function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

async function loadStudentHistory(email) {
  try {
    const snapshot = await db.collection("late_requests")
      .where("email", "==", email)
      .get();

    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    docs.sort((a, b) => {
      const ta = a.timestamp ? (a.timestamp.toDate ? a.timestamp.toDate() : new Date(a.timestamp)) : new Date(0);
      const tb = b.timestamp ? (b.timestamp.toDate ? b.timestamp.toDate() : new Date(b.timestamp)) : new Date(0);
      return tb - ta;
    });

    return docs;
  } catch (error) {
    console.error("Error loading history:", error);
    return [];
  }
}

async function getStudentLateCount(email) {
  try {
    const snapshot = await db.collection("users")
      .where("email", "==", email)
      .limit(1)
      .get();
    if (!snapshot.empty) {
      return snapshot.docs[0].data().late_count || 0;
    }
  } catch (e) {
    console.error(e);
  }
  return 0;
}

async function hasTodayRequest(email) {
  const today = getTodayDate();
  const snapshot = await db.collection("late_requests")
    .where("email", "==", email)
    .where("date", "==", today)
    .get();
  return !snapshot.empty;
}

function statusBadge(status) {
  const colors = {
    pending:  { bg: "#fef3c7", color: "#92400e", label: "Pending"  },
    approved: { bg: "#d1fae5", color: "#065f46", label: "Accepted" }, 
    rejected: { bg: "#fee2e2", color: "#991b1b", label: "Rejected" }
  };
  const s = colors[status] || colors.pending;
  return `<span style="background:${s.bg};color:${s.color};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;">${s.label}</span>`;
}