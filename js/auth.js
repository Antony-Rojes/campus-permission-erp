window.currentUserData = null;

function isInIframe() {
  try { return window.self !== window.top; } catch(e) { return true; }
}

function initAuthListener() {
  auth.onAuthStateChanged(async (user) => {
    if (!user) return;
    try {
      const snap = await db.collection("users").where("email","==",user.email).limit(1).get();
      if (snap.empty) return;
      window.currentUserData = snap.docs[0].data();
      window.currentUserData.docId = snap.docs[0].id;
      window.location.replace("erp-shell.html");
    } catch(e) { console.error("Auth error:", e); }
  });
}

function requireAuth(expectedRole) {
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      if (!isInIframe()) window.location.replace("login.html");
      return;
    }
    try {
      let userData = window.currentUserData;
      if (!userData && isInIframe()) {
        try { userData = window.parent.currentUserData; } catch(e) {}
      }
      if (!userData) {
        const snap = await db.collection("users").where("email","==",user.email).limit(1).get();
        if (snap.empty) { if (!isInIframe()) window.location.replace("login.html"); return; }
        userData = snap.docs[0].data();
        userData.docId = snap.docs[0].id;
      }
      window.currentUserData = userData;

      const role = userData.role;
      const allowedRoles = Array.isArray(expectedRole) ? expectedRole : (expectedRole ? [expectedRole] : null);
      if (allowedRoles && !allowedRoles.includes(role)) {
        if (!isInIframe()) {
          if (role === "mentor") window.location.replace("mentor-dashboard.html");
          else if (role === "hod") window.location.replace("hod-dashboard.html");
          else window.location.replace("student-dashboard.html");
        }
        return;
      }
      if (typeof onAuthReady === "function") onAuthReady(user, userData);
    } catch(e) {
      console.error("requireAuth error:", e);
      if (!isInIframe()) window.location.replace("login.html");
    }
  });
}