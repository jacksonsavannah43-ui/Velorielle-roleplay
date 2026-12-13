
document.addEventListener("DOMContentLoaded", function () {

    console.log("View Character Script Loaded");

    const characterName = document.getElementById("characterName");

    // CHECK SELECTED CHARACTER

    const savedCharacter = localStorage.getItem("selectedCharacter");

    if (!savedCharacter) {
        characterName.textContent = "Character Not Found";
        return;
    }

    const character = JSON.parse(savedCharacter);

    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    const members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const follows = JSON.parse(
        localStorage.getItem("velorielleFollows") || "[]"
    );

    // FIND CHARACTER OWNER

    const owner = members.find(function (member) {
        return String(member.id) === String(character.memberId);
    });

    // CHARACTER VISIBILITY PRIVACY

    if (owner) {

        const isOwnCharacter =
            loggedInMember &&
            String(loggedInMember.id) === String(owner.id);

        const characterPrivacy =
            owner.privacySettings &&
            owner.privacySettings.characters
                ? owner.privacySettings.characters
                : "everyone";

        const isFollower = loggedInMember && follows.some(
            function (follow) {
                return (
                    String(follow.followerId) ===
                        String(loggedInMember.id) &&
                    String(follow.followedId) ===
                        String(owner.id)
                );
            }
        );

        const canViewCharacter =
            isOwnCharacter ||
            characterPrivacy === "everyone" ||
            (
                characterPrivacy === "followers" &&
                isFollower
            );

        if (!canViewCharacter) {

            const main = document.querySelector("main");

            if (main) {
                main.innerHTML = `
                    <section class="home-card">
                        <h2>✧ Character Unavailable ✧</h2>
                        <p>
                            This character is not available for you to view.
                        </p>
                    </section>
                `;
            }

            return;
        }
    }

    // DISPLAY CHARACTER INFORMATION

    characterName.textContent =
        character.name || "Unnamed Character";

    document.getElementById("characterAlias").textContent =
        "Aliases: " + (character.alias || "None");

    document.getElementById("species").textContent =
        "Species: " + (character.species || "Not provided");

    document.getElementById("age").textContent =
        "Age: " + (character.age || "Not provided");

    document.getElementById("pronouns").textContent =
        "Pronouns: " + (character.pronouns || "Not provided");

    document.getElementById("occupation").textContent =
        "Occupation: " + (character.occupation || "Not provided");

    document.getElementById("appearance").textContent =
        character.appearance || "No appearance provided.";

    document.getElementById("personality").textContent =
        character.personality || "No personality provided.";

    document.getElementById("abilities").textContent =
        character.abilities || "No abilities provided.";

    document.getElementById("history").textContent =
        character.history || "No history provided.";

    document.getElementById("relationships").textContent =
        character.relationships || "No relationships provided.";

    document.getElementById("trivia").textContent =
        character.trivia || "No trivia provided.";

});
