
document.addEventListener("DOMContentLoaded", function () {

    const usernameDisplay = document.getElementById("conversationUsername");
    const statusDisplay = document.getElementById("conversationStatus");
    const history = document.getElementById("conversationHistory");
    const messageInput = document.getElementById("conversationMessage");
    const sendButton = document.getElementById("sendConversationMessage");

    const selectedMember = JSON.parse(
        localStorage.getItem("selectedConversation") || "null"
    );

    const currentMember = JSON.parse(
        localStorage.getItem("loggedInMember") ||
        localStorage.getItem("selectedMember") ||
        "null"
    );

    if (!selectedMember) {
        usernameDisplay.textContent = "No Conversation Selected";
        history.textContent = "Please return to Messages and select a member.";
        sendButton.disabled = true;
        return;
    }

    if (!currentMember) {
        usernameDisplay.textContent = selectedMember.username;
        history.textContent = "Please log in to use private messages.";
        sendButton.disabled = true;
        messageInput.disabled = true;
        return;
    }

    usernameDisplay.textContent = selectedMember.username;

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const recipient = members.find(function (member) {
        return String(member.id) === String(selectedMember.id);
    });

    function isBlocked() {
        const blocks = JSON.parse(
            localStorage.getItem("velorielleBlocks") || "[]"
        );

        return blocks.some(function (block) {
            return (
                (String(block.blockerId) === String(currentMember.id) &&
                 String(block.blockedId) === String(selectedMember.id)) ||
                (String(block.blockerId) === String(selectedMember.id) &&
                 String(block.blockedId) === String(currentMember.id))
            );
        });
    }

    function getMessagePrivacy() {
        return recipient && recipient.privacySettings
            ? recipient.privacySettings.messages || "everyone"
            : "everyone";
    }

    function canSendMessage() {

        if (isBlocked()) {
            return {
                allowed: false,
                reason: "Private messaging is unavailable because one of these members has blocked the other."
            };
        }

        if (!recipient) {
            return {
                allowed: false,
                reason: "This member account could not be found."
            };
        }

        const privacy = getMessagePrivacy();

        if (privacy === "nobody") {
            return {
                allowed: false,
                reason: "This member is not accepting private messages."
            };
        }

        if (privacy === "followers") {

            const follows = JSON.parse(
                localStorage.getItem("velorielleFollows") || "[]"
            );

            const isFollower = follows.some(function (follow) {
                return (
                    String(follow.followerId) === String(selectedMember.id) &&
                    String(follow.followingId) === String(currentMember.id)
                );
            });

            if (!isFollower) {
                return {
                    allowed: false,
                    reason: "Only this member's followers can send private messages."
                };
            }
        }

        return {
            allowed: true,
            reason: ""
        };
    }

    function updatePrivacyDisplay() {

        const permission = canSendMessage();

        if (statusDisplay) {
            statusDisplay.textContent = permission.allowed
                ? "Status: " + (recipient.status || "Offline")
                : "Messaging unavailable";
        }

        if (!permission.allowed) {
            messageInput.disabled = true;
            sendButton.disabled = true;
            history.textContent = permission.reason;
            return false;
        }

        messageInput.disabled = false;
        sendButton.disabled = false;

        return true;
    }

    function addNotification(memberId, title, message) {

        const notifications = JSON.parse(
            localStorage.getItem("velorielleNotifications") || "[]"
        );

        notifications.push({
            id: Date.now() + Math.random(),
            memberId: memberId,
            title: title,
            message: message,
            date: new Date().toLocaleString(),
            read: false
        });

        localStorage.setItem(
            "velorielleNotifications",
            JSON.stringify(notifications)
        );
    }

    function displayMessages() {

        if (!updatePrivacyDisplay()) {
            return;
        }

        const messages = JSON.parse(
            localStorage.getItem("veloriellePrivateMessages") || "[]"
        );

        const conversationMessages = messages
            .map(function (message, index) {
                return { message: message, index: index };
            })
            .filter(function (item) {
                return String(item.message.memberId) ===
                    String(selectedMember.id);
            });

        history.innerHTML = "";

        localStorage.setItem(
            "readConversation_" + selectedMember.id,
            "true"
        );

        if (conversationMessages.length === 0) {
            history.textContent = "No messages yet.";
            return;
        }

        conversationMessages.forEach(function (item) {

            const message = item.message;

            const messageBox = document.createElement("div");
            messageBox.className = "message-box";

            const sender = document.createElement("strong");
            sender.textContent = message.sender;

            const content = document.createElement("p");
            content.textContent = message.text;

            const date = document.createElement("small");
            date.textContent = message.date || "";

            messageBox.appendChild(sender);
            messageBox.appendChild(content);
            messageBox.appendChild(date);

            if (message.sender === currentMember.username) {

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete Message";

                deleteButton.addEventListener("click", function () {

                    const allMessages = JSON.parse(
                        localStorage.getItem("veloriellePrivateMessages") || "[]"
                    );

                    allMessages.splice(item.index, 1);

                    localStorage.setItem(
                        "veloriellePrivateMessages",
                        JSON.stringify(allMessages)
                    );

                    displayMessages();
                });

                messageBox.appendChild(deleteButton);
            }

            history.appendChild(messageBox);
        });
    }

    sendButton.addEventListener("click", function () {

        const permission = canSendMessage();

        if (!permission.allowed) {
            updatePrivacyDisplay();
            return;
        }

        const text = messageInput.value.trim();

        if (!text) return;

        const messages = JSON.parse(
            localStorage.getItem("veloriellePrivateMessages") || "[]"
        );

        messages.push({
            memberId: selectedMember.id,
            sender: currentMember.username,
            text: text,
            date: new Date().toLocaleString()
        });

        localStorage.setItem(
            "veloriellePrivateMessages",
            JSON.stringify(messages)
        );

        addNotification(
            selectedMember.id,
            "New Private Message!",
            currentMember.username + " sent you a private message."
        );

        messageInput.value = "";

        displayMessages();
    });

    displayMessages();

});
