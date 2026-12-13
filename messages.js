
document.addEventListener("DOMContentLoaded", function () {

    const conversationList = document.getElementById("conversationList");
    const recipientInput = document.getElementById("messageRecipient");
    const startButton = document.getElementById("startConversation");

    const selectedConversations = new Set();

    function displayConversations() {

        const conversations = JSON.parse(
            localStorage.getItem("velorielleMessages") || "[]"
        );

        conversationList.innerHTML = "";

        if (conversations.length === 0) {
            conversationList.textContent = "No conversations yet.";
            return;
        }

        conversations.forEach(function (conversation) {

            const container = document.createElement("div");
            container.className = "conversation-container";

            // Selection checkbox
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";

            checkbox.addEventListener("change", function () {
                if (checkbox.checked) {
                    selectedConversations.add(String(conversation.memberId));
                } else {
                    selectedConversations.delete(String(conversation.memberId));
                }

                updateDeleteButton();
            });

            // Conversation button
            const button = document.createElement("button");
            button.className = "conversation-preview";

            const username = document.createElement("strong");
            username.textContent = conversation.username;

            // Latest message preview
            const messages = JSON.parse(
                localStorage.getItem("veloriellePrivateMessages") || "[]"
            );

            const recentMessage = messages
                .filter(function (message) {
                    return String(message.memberId) === String(conversation.memberId);
                })
                .slice(-1)[0];

            const preview = document.createElement("p");
            preview.textContent = recentMessage
                ? recentMessage.sender + ": " + recentMessage.text
                : "No messages yet.";

            // Unread indicator
            const unread = document.createElement("span");

            const isRead = localStorage.getItem(
                "readConversation_" + conversation.memberId
            );

            if (isRead !== "true") {
                unread.textContent = " • NEW";
                unread.style.color = "#D4AF65";
                unread.style.fontWeight = "bold";
            }

            button.appendChild(username);
            button.appendChild(unread);
            button.appendChild(preview);

            button.addEventListener("click", function () {

                localStorage.setItem(
                    "selectedConversation",
                    JSON.stringify({
                        id: conversation.memberId,
                        username: conversation.username
                    })
                );

                window.location.href = "conversation.html";
            });

            container.appendChild(checkbox);
            container.appendChild(button);

            conversationList.appendChild(container);

        });

        updateDeleteButton();
    }

    // Delete selected conversations button
    let deleteSelectedButton = document.getElementById("deleteSelectedConversations");

    if (!deleteSelectedButton) {
        deleteSelectedButton = document.createElement("button");
        deleteSelectedButton.id = "deleteSelectedConversations";
        deleteSelectedButton.textContent = "Delete Selected";
        conversationList.parentElement.appendChild(deleteSelectedButton);
    }

    function updateDeleteButton() {
        deleteSelectedButton.textContent =
            "Delete Selected (" + selectedConversations.size + ")";

        deleteSelectedButton.disabled = selectedConversations.size === 0;
    }

    deleteSelectedButton.addEventListener("click", function () {

        if (selectedConversations.size === 0) return;

        const updatedConversations = JSON.parse(
            localStorage.getItem("velorielleMessages") || "[]"
        ).filter(function (conversation) {
            return !selectedConversations.has(String(conversation.memberId));
        });

        localStorage.setItem(
            "velorielleMessages",
            JSON.stringify(updatedConversations)
        );

        selectedConversations.clear();
        displayConversations();

    });

// Start a new conversation
startButton.addEventListener("click", function () {

    const username = recipientInput.value.trim();

    if (!username) return;

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const member = members.find(function (item) {
        return item.username.toLowerCase() === username.toLowerCase();
    });

    if (!member) {
        conversationList.textContent = "Member not found.";
        return;
    }

    const conversations = JSON.parse(
        localStorage.getItem("velorielleMessages") || "[]"
    );

    const exists = conversations.some(function (item) {
        return String(item.memberId) === String(member.id);
    });

    if (!exists) {
        conversations.push({
            memberId: member.id,
            username: member.username
        });

        localStorage.setItem(
            "velorielleMessages",
            JSON.stringify(conversations)
        );
    }

    localStorage.setItem(
        "selectedConversation",
        JSON.stringify({
            id: member.id,
            username: member.username
        })
    );

    window.location.href = "conversation.html";

});

    displayConversations();

});
