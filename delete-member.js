function deleteMember(memberId) {

    let members = JSON.parse(
        localStorage.getItem("velorielleMembers") || "[]"
    );

    const updatedMembers = members.filter(function (member) {
        return String(member.id) !== String(memberId);
    });

    if (updatedMembers.length === members.length) {
        alert("Member could not be found.");
        return;
    }

    localStorage.setItem(
        "velorielleMembers",
        JSON.stringify(updatedMembers)
    );

    const selectedMember = JSON.parse(
        localStorage.getItem("selectedMember") || "null"
    );

    if (selectedMember && String(selectedMember.id) === String(memberId)) {
        localStorage.removeItem("selectedMember");
    }

    alert("Member successfully deleted!");

    window.location.reload();

}
