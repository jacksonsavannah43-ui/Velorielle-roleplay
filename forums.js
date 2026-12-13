document.addEventListener("DOMContentLoaded", function () {

    const createButton = document.getElementById("createDiscussionButton");
    const discussionList = document.getElementById("discussionList");

    const pageName = window.location.pathname.split("/").pop();

    const categoryPages = {
        "announcements.html": "Announcements",
        "introductions.html": "Introductions",
        "general-discussion.html": "General Discussion",
        "writing-corner.html": "Writing Corner",
        "questions-help.html": "Questions & Help",
        "roleplay-discussions.html": "Roleplay Discussions"
    };

    const pageCategory = categoryPages[pageName] || null;

    function getDiscussions() {
        return JSON.parse(
            localStorage.getItem("velorielleDiscussions") || "[]"
        );
    }

    function saveDiscussions(discussions) {
        localStorage.setItem(
            "velorielleDiscussions",
            JSON.stringify(discussions)
        );
    }

    function addNotification(memberId, title, message) {

        if (!memberId) return;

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

    // Create discussion form
    if (createButton) {

        createButton.addEventListener("click", function () {

            if (document.getElementById("discussionForm")) return;

            const discussionForm = document.createElement("div");
            discussionForm.id = "discussionForm";

            discussionForm.innerHTML = `
                <h3>Create a Discussion</h3>

                <label>Discussion Title</label>
                <input type="text" id="discussionTitle"
                    placeholder="Enter a title">

                ${pageCategory ? "" : `
                    <label>Category</label>
                    <select id="discussionCategory">
                        <option value="Announcements">Announcements</option>
                        <option value="Introductions">Introductions</option>
                        <option value="General Discussion">General Discussion</option>
                        <option value="Writing Corner">Writing Corner</option>
                        <option value="Questions & Help">Questions & Help</option>
                        <option value="Roleplay Discussions">Roleplay Discussions</option>
                    </select>
                `}

                <label>Your Post</label>
                <textarea id="discussionContent"
                    placeholder="Write your discussion..."></textarea>

                <button id="saveDiscussion">Post Discussion</button>
                <button id="cancelDiscussion">Cancel</button>
            `;

            createButton.parentElement.appendChild(discussionForm);
            createButton.disabled = true;

            document.getElementById("cancelDiscussion").addEventListener("click", function () {
                discussionForm.remove();
                createButton.disabled = false;
            });

            document.getElementById("saveDiscussion").addEventListener("click", function () {

                const title = document.getElementById("discussionTitle").value.trim();
                const content = document.getElementById("discussionContent").value.trim();

                const category = pageCategory ||
                    document.getElementById("discussionCategory").value;

                if (!title || !content) {
                    alert("Please fill in the title and post.");
                    return;
                }

                const currentMember = JSON.parse(
                    localStorage.getItem("selectedMember") || "null"
                );

                if (!currentMember) {
                    alert("Please register or select a member first.");
                    return;
                }

                const discussions = getDiscussions();

                discussions.push({
                    id: Date.now(),
                    title: title,
                    category: category,
                    content: content,
                    author: currentMember.username,
                    authorId: currentMember.id,
                    date: new Date().toLocaleString(),
                    replies: []
                });

                saveDiscussions(discussions);

                discussionForm.remove();
                createButton.disabled = false;

                displayDiscussions();
            });

        });
    }

    // Display discussions
    function displayDiscussions() {

        if (!discussionList) return;

        const discussions = getDiscussions();

        discussionList.innerHTML = "";

        const visibleDiscussions = pageCategory
            ? discussions.filter(function (discussion) {
                return discussion.category === pageCategory;
            })
            : discussions;

        if (visibleDiscussions.length === 0) {
            discussionList.textContent =
                "No discussions have been posted yet.";
            return;
        }

        visibleDiscussions.forEach(function (discussion) {

            if (!Array.isArray(discussion.replies)) {
                discussion.replies = [];
            }

            const post = document.createElement("div");
            post.className = "home-card";

            const title = document.createElement("h3");
            title.textContent = discussion.title;

            const content = document.createElement("p");
            content.textContent = discussion.content;

            const author = document.createElement("small");
            author.textContent =
                "Posted by " + discussion.author + " • " + discussion.date;

            const replyHeading = document.createElement("h4");
            replyHeading.textContent = "Replies";

            const replyList = document.createElement("div");

            discussion.replies.forEach(function (reply) {

                const replyBox = document.createElement("div");
                replyBox.className = "forum-reply";

                const replyAuthor = document.createElement("strong");
                replyAuthor.textContent = reply.author;

                const replyContent = document.createElement("p");
                replyContent.textContent = reply.content;

                const replyDate = document.createElement("small");
                replyDate.textContent = reply.date;

                replyBox.appendChild(replyAuthor);
                replyBox.appendChild(replyContent);
                replyBox.appendChild(replyDate);

                replyList.appendChild(replyBox);
            });

            const replyInput = document.createElement("textarea");
            replyInput.placeholder = "Write a reply...";

            const replyButton = document.createElement("button");
            replyButton.textContent = "Post Reply";

            replyButton.addEventListener("click", function () {

                const replyText = replyInput.value.trim();

                if (!replyText) {
                    alert("Please write a reply first.");
                    return;
                }

                const currentMember = JSON.parse(
                    localStorage.getItem("selectedMember") || "null"
                );

                if (!currentMember) {
                    alert("Please register or select a member first.");
                    return;
                }

                const allDiscussions = getDiscussions();

                const selectedDiscussion = allDiscussions.find(function (item) {
                    return String(item.id) === String(discussion.id);
                });

                if (!selectedDiscussion) return;

                if (!Array.isArray(selectedDiscussion.replies)) {
                    selectedDiscussion.replies = [];
                }

                selectedDiscussion.replies.push({
                    id: Date.now(),
                    author: currentMember.username,
                    authorId: currentMember.id,
                    content: replyText,
                    date: new Date().toLocaleString()
                });

                saveDiscussions(allDiscussions);

                // Notify the discussion author, but not when replying to your own post.
                if (
                    String(selectedDiscussion.authorId) !==
                    String(currentMember.id)
                ) {
                    addNotification(
                        selectedDiscussion.authorId,
                        "New Forum Reply!",
                        currentMember.username +
                        " replied to your discussion: " +
                        selectedDiscussion.title
                    );
                }

                displayDiscussions();
            });

            post.appendChild(title);
            post.appendChild(content);
            post.appendChild(author);
            post.appendChild(replyHeading);
            post.appendChild(replyList);
            post.appendChild(replyInput);
            post.appendChild(replyButton);

            discussionList.appendChild(post);
        });

        saveDiscussions(discussions);
    }

    displayDiscussions();

});