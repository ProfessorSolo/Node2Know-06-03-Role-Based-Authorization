function requireAuth(req, res, next) {
    // If Passport confirms identity, allow them to proceed to the controller
    if (req.isAuthenticated?.() && req.user) {
        return next();
    }

    // If anonymous, aggressively divert them to the public login gate
    console.log("User is not authenticated");
    console.log("req.isAuthenticated(): ", req.isAuthenticated());
    console.log("req.user: ", req.user);
    console.log("req.session: ", req.session);
    console.log("requested URL: ", req.originalUrl);
    return res.redirect("/admin/login");
}

// Layer 2: The dynamic Role Authorization Guard
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        // Failsafe: If no user context exists, bounce them
        if (!req.user) return res.redirect("/admin/login");

        // Evaluate if the user's role string actively matches the allowed array
        if (allowedRoles.includes(req.user.role)) {
            return next();
        }

        // Explicit Authorization Failure
        return res
            .status(403)
            .send("Access Denied: You do not possess the required capabilities.");
    };
}

module.exports = { requireAuth, requireRole };