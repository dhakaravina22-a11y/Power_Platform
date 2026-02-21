function sendEmailUsingHttpTrigger(PrimaryControl) {

    let formContext = PrimaryControl;

    var reason = prompt("Enter reason here");

    if (!reason || reason.trim() == "") {
        formContext.ui.setFormNotification(
            "Reason cannot be empty.",
            "ERROR",
            "reason_error"
        );
        return;
    }

    let recordId = formContext.data.entity.getId();
    recordId = recordId.replace("{", "").replace("}", "");

    let flowUrl = "https://92dd86952854e8769ac86f7a832fd6.d7.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/ef762fae42514fac85f82d423a6d87e2/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=IHrZaTtDvdjL4X03EiaUdjyt-5uPR0h63mj-XBxehvM";
    let data = {
        recordId: recordId,
        reason: reason
    };
    //fetch() is used to make an HTTP request.
    fetch(flowUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (response.ok) {
            alert("email sent.");
        } else {
            alert("Error sending email.");
        }
    })
    .catch(error => {
        alert("Error: " + error.message);
    });
}
