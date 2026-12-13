document.addEventListener("DOMContentLoaded", function () {

    const notificationList = document.getElementById("notificationList");
    const clearButton = document.getElementById("clearNotificationsButton");
    const notificationCount = document.getElementById("notificationCount");

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    function loadNotifications() {

        let allNotifications = JSON.parse(
            localStorage.getItem("velorielleNotifications") || "[]"
        );

        if (!loggedInMember) {
            if (notificationList) {
                notificationList.textContent =
                    "Please log in to view your notifications.";
            }

            if (notificationCount) {
                notificationCount.style.display = "none";
            }

            return;
        }

        // Mark this member's notifications as read.
        allNotifications = allNotifications.map(
            function (notification) {

                if (
                    String(notification.memberId) ===
                    String(loggedInMember.id)
                ) {
                    notification.read = true;
                }

                return notification;
            }
        );

        localStorage.setItem(
            "velorielleNotifications",
            JSON.stringify(allNotifications)
        );

        const memberNotifications = allNotifications.filter(
            function (notification) {
                return String(notification.memberId) ===
                    String(loggedInMember.id);
            }
        );

        const unreadNotifications = memberNotifications.filter(
            function (notification) {
                return notification.read !== true;
            }
        );

        if (notificationCount) {
            notificationCount.textContent = unreadNotifications.length;
            notificationCount.style.display =
                unreadNotifications.length > 0 ? "inline-block" : "none";
        }

        if (!notificationList) return;

        notificationList.innerHTML = "";

        if (memberNotifications.length === 0) {
            notificationList.textContent =
                "You don't have any notifications yet.";
            return;
        }

        memberNotifications.slice().reverse().forEach(
            function (notification) {

                const card = document.createElement("div");
                card.className = "home-card";

                const heading = document.createElement("h3");
                heading.textContent = notification.title;

                const content = document.createElement("p");
                content.textContent = notification.message;

                const date = document.createElement("small");
                date.textContent = notification.date;

                const status = document.createElement("small");
                status.textContent = "Read";

                card.appendChild(heading);
                card.appendChild(content);
                card.appendChild(date);
                card.appendChild(document.createElement("br"));
                card.appendChild(status);

                notificationList.appendChild(card);
            }
        );
    }

    if (clearButton) {
        clearButton.addEventListener("click", function () {

            if (!loggedInMember) return;

            const allNotifications = JSON.parse(
                localStorage.getItem("velorielleNotifications") || "[]"
            );

            const remainingNotifications = allNotifications.filter(
                function (notification) {
                    return String(notification.memberId) !==
                        String(loggedInMember.id);
                }
            );

            localStorage.setItem(
                "velorielleNotifications",
                JSON.stringify(remainingNotifications)
            );

            loadNotifications();
        });
    }

    loadNotifications();

});