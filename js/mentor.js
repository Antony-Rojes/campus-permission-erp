const LC_THRESHOLD = 3;

function sortByTimestamp(docs) {
  return docs.sort((a, b) => {
    const ta = a.timestamp ? (a.timestamp.toDate ? a.timestamp.toDate() : new Date(a.timestamp)) : new Date(0);
    const tb = b.timestamp ? (b.timestamp.toDate ? b.timestamp.toDate() : new Date(b.timestamp)) : new Date(0);
    return tb - ta;
  });
}

async function loadPendingRequests() {
  try {
    const [normalSnap, facultySnap] = await Promise.all([
      db.collection("late_requests").where("status", "==", "pending").get(),
      db.collection("late_requests").where("mentor_pending", "==", true).get()
    ]);

    const map = {};
    [...normalSnap.docs, ...facultySnap.docs].forEach(doc => {
      map[doc.id] = { id: doc.id, ...doc.data() };
    });

    return sortByTimestamp(Object.values(map));
  } catch (e) {
    console.error("Error loading pending requests:", e);
    return [];
  }
}

async function loadAllRequests() {
  try {
    const snapshot = await db.collection("late_requests").get();
    return sortByTimestamp(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  } catch (e) {
    console.error("Error loading all requests:", e);
    return [];
  }
}

async function approveRequest(docId, studentEmail, isFacultyLC) {
  try {
    if (isFacultyLC) {
      await db.collection("late_requests").doc(docId).update({
        mentor_pending: false,
        reviewed_at: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else {
      await db.collection("late_requests").doc(docId).update({
        status:        "approved",
        penalty:       false,
        mentor_pending: false,
        reviewed_at:   firebase.firestore.FieldValue.serverTimestamp()
      });
    }
    return true;
  } catch (e) {
    console.error("Approve error:", e);
    return false;
  }
}

async function rejectRequest(docId, studentEmail, isFacultyLC) {
  try {
    await db.collection("late_requests").doc(docId).update({
      status:        "rejected",
      penalty:       true,
      mentor_pending: false,
      reviewed_at:   firebase.firestore.FieldValue.serverTimestamp()
    });
    await incrementLateCount(studentEmail);
    return true;
  } catch (e) {
    console.error("Reject error:", e);
    return false;
  }
}

async function removePenalty(docId, studentEmail) {
  try {
    const now      = new Date();
    const deadline = new Date();
    deadline.setHours(9, 15, 0, 0);

    if (now > deadline) {
      return { success: false, message: "Penalty removal deadline (9:15 AM) has passed." };
    }

    await db.collection("late_requests").doc(docId).update({
      penalty:            false,
      penalty_removed:    true,
      penalty_removed_at: firebase.firestore.FieldValue.serverTimestamp()
    });
    await decrementLateCount(studentEmail);
    return { success: true };
  } catch (e) {
    console.error("Remove penalty error:", e);
    return { success: false, message: "Error removing penalty." };
  }
}

async function incrementLateCount(email) {
  try {
    const snapshot = await db.collection("users").where("email", "==", email).limit(1).get();
    if (snapshot.empty) return;

    const docRef   = snapshot.docs[0].ref;
    const data     = snapshot.docs[0].data();
    const newCount = (data.late_count || 0) + 1;

    await docRef.update({ late_count: newCount });

    if (newCount > LC_THRESHOLD) {
      await addToLCList(email, data.name, data.roll_no || "", newCount);
    }
  } catch (e) {
    console.error("incrementLateCount error:", e);
  }
}

async function decrementLateCount(email) {
  try {
    const snapshot = await db.collection("users").where("email", "==", email).limit(1).get();
    if (snapshot.empty) return;

    const docRef   = snapshot.docs[0].ref;
    const data     = snapshot.docs[0].data();
    const newCount = Math.max((data.late_count || 0) - 1, 0);

    await docRef.update({ late_count: newCount });

    if (newCount <= LC_THRESHOLD) {
      await removeFromLCList(email);
    }
  } catch (e) {
    console.error("decrementLateCount error:", e);
  }
}

async function addToLCList(email, name, roll_no, late_count) {
  try {
    const existing = await db.collection("lc_list").where("email", "==", email).get();
    if (existing.empty) {
      await db.collection("lc_list").add({
        email, name, roll_no, late_count,
        added_at: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else {
      await existing.docs[0].ref.update({ late_count });
    }
  } catch (e) {
    console.error("addToLCList error:", e);
  }
}

async function removeFromLCList(email) {
  try {
    const snapshot = await db.collection("lc_list").where("email", "==", email).get();
    for (const doc of snapshot.docs) await doc.ref.delete();
  } catch (e) {
    console.error("removeFromLCList error:", e);
  }
}

async function loadLCList() {
  try {
    const snapshot = await db.collection("lc_list").get();
    return snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => (b.late_count || 0) - (a.late_count || 0));
  } catch (e) {
    console.error("loadLCList error:", e);
    return [];
  }
}

function statusBadge(status) {
  const map = {
    pending:  ["#fef3c7", "#92400e", "Pending"],
    approved: ["#d1fae5", "#065f46", "Approved"],
    rejected: ["#fff0f0", "#c0726a", "Rejected"]
  };
  const [bg, color, label] = map[status] || map.pending;
  return `<span style="background:${bg};color:${color};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;">${label}</span>`;
}

function formatTime(ts) {
  if (!ts) return "-";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}