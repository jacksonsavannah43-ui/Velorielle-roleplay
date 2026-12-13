
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("privacySettingsForm");
    const message = document.getElementById("privacyMessage");

    const messagePrivacy = document.getElementById("messagePrivacy");
    const followPrivacy = document.getElementById("followPrivacy");
    const statusPrivacy = document.getElementById("statusPrivacy");
const profilePrivacy = document.getElementById("profilePrivacy");
  const characterPrivacy = document.getElementById("characterPrivacy");
    const loggedInMember = JSON.parse(
        localStorage.getItem("loggedInMember") || "null"
    );

    if (!loggedInMember) {
        message.textContent = "Please log in to change your privacy settings.";
        form.style.display = "none";
        return;
    }

    let members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    let member = members.find(function (item) {
        return String(item.id) === String(loggedInMember.id);
    });

    if (!member) {
        message.textContent = "Your member account could not be found.";
        form.style.display = "none";
        return;
    }

    const privacy = member.privacySettings || {};

    messagePrivacy.value = privacy.messages || "everyone";
    followPrivacy.value = privacy.follows || "everyone";
    statusPrivacy.value = privacy.onlineStatus || "visible";
  profilePrivacy.value = privacy.profile || "everyone";
  characterPrivacy.value = privacy.characters || "everyone";

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const updatedMembers = JSON.parse(
            localStorage.getItem("velorielleMembers") || "[]"
        );

        const memberIndex = updatedMembers.findIndex(function (item) {
            return String(item.id) === String(loggedInMember.id);
        });

        if (memberIndex === -1) {
            message.textContent = "Your account could not be found.";
            return;
        }

        updatedMembers[memberIndex].privacySettings = {
    messages: messagePrivacy.value,
    follows: followPrivacy.value,
    onlineStatus: statusPrivacy.value,
    profile: profilePrivacy.value,
    characters: characterPrivacy.value
};

        localStorage.setItem(
            "velorielleMembers",
            JSON.stringify(updatedMembers)
        );

        const updatedMember = updatedMembers[memberIndex];

        localStorage.setItem(
            "loggedInMember",
            JSON.stringify({
                ...loggedInMember,
                privacySettings: updatedMember.privacySettings
            })
        );

        message.textContent = "Your privacy settings have been saved!";
    });

});
