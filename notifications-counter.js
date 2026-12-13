document.addEventListener("DOMContentLoaded", function () {

    const notificationCount = document.getElementById("notificationCount");

    if (!notificationCount) return;

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    if (!loggedInMember) {
        notificationCount.style.display = "none";
        return;
    }

    const allNotifications = JSON.parse(
        localStorage.getItem("velorielleNotifications") || "[]"
    );

    const unreadNotifications = allNotifications.filter(
        function (notification) {

            return (
                String(notification.memberId) ===
                String(loggedInMember.id) &&
                notification.read !== true
            );

        }
    );

    notificationCount.textContent = unreadNotifications.length;

    notificationCount.style.display =
        unreadNotifications.length > 0 ? "inline-block" : "none";

});