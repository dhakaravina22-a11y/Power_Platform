//if user selects an external asset, then create a purchase record and link it to the asset
function createPurchaseIfExternal(executionContext) {
    console.log(" create purchase Function triggered");
    
    var formContext = executionContext.getFormContext();
    console.log(formContext);
    
    //This gets the asset lookup field from the form.
    var assetField = formContext.getAttribute("cra7c_assets");
    if (!assetField || assetField.getValue() == null)
        return;

    //Lookup fields return an array
    var assetLookup = assetField.getValue()[0];
    var assetId = assetLookup.id.replace("{", "").replace("}", "");
    var assetName = assetLookup.name;

    Xrm.WebApi.retrieveRecord("cra7c_assets", assetId, "?$select=cra7c_isexternaldevice")
        .then(function (result) {
            console.log("retrive record",result);

            if (result.cra7c_isexternaldevice === true) {
                console.log("Asset is an external device. Creating purchase record.");

                var purchaseRecord = {
                    "cra7c_name": assetName,
                    "ravi_assets@odata.bind": "/cra7c_assetses(" + assetId + ")"

                    
                };

                Xrm.WebApi.createRecord("cra7c_purchaseasset", purchaseRecord)
                    .then(function (response) {
                        console.log("Purchase record created successfully");
                        console.log("Record ID:", response.id);
                    })
                    .catch(function (error) {
                        console.log("Error while creating record:");
                        console.log(error.message);
                    });
            }
        })
        .catch(function (error) {
            console.log(error.message);
        });
}

//prevent manual stage change in BPF
function preventStageChange(executionContext) {
    
    var formContext = executionContext.getFormContext();

    //process represntts the bpf here
    if (formContext.data.process) {

        formContext.data.process.addOnPreStageChange(function (context) {
            var eventArgs = context.getEventArgs();

            // Stop the stage change
            eventArgs.preventDefault();

            // Show error messaged
            formContext.ui.setFormNotification(
                "You cannot move stages manually. The process is controlled automatically.",
                "ERROR",
                "stage_lock"
            );
        });
    }
}



function filterAssetsBasedOnUserRole(executionContext) {

    var formContext = executionContext.getFormContext();
    var assetControl = formContext.getControl("cra7c_assets");

    console.log("OnLoad triggered");

    if (!assetControl) {
        console.log("Asset control NOT found");
        return;
    }

    console.log("Asset control found");

    var departmentValue;

    if (userHasRole("2df5e992-60a3-4645-814e-9b0323032a63")) {//IT - user role id 
        departmentValue = 880660000;//IT
        console.log("IT role detected");
    } else {
        departmentValue = 880660001;//Accounts
        console.log("Non IT role detected");
    }

    assetControl.addPreSearch(function () {

        console.log("PreSearch fired");

        var filterXml =
            "<filter type='and'>" +
                "<condition attribute='ravi_department' operator='eq' value='" + departmentValue + "' />" +
            "</filter>";

        console.log("Filter XML:", filterXml);

        assetControl.addCustomFilter(filterXml);
    });
}
function userHasRole(roleIdToCheck) {

    var roles = Xrm.Utility.getGlobalContext().userSettings.roles.getAll();

    console.log("User roles:", roles);

    roleIdToCheck = roleIdToCheck.toLowerCase();

    for (var i = 0; i < roles.length; i++) {

        if (roles[i].id.toLowerCase() === roleIdToCheck) {
            return true;
        }
    }

    return false;
}

function validateAssetAvailability(executionContext) {

    var formContext = executionContext.getFormContext();

    // Get asset lookup field
    var assetField = formContext.getAttribute("cra7c_assets");

    // If no asset selected, clear notification and exit
    if (!assetField || assetField.getValue() == null) {
        formContext.getControl("cra7c_assets")
            .clearNotification("asset_unavailable");
        return;
    }

    // Get asset guid ID from lookup
    var assetId = assetField.getValue()[0].id
        .replace("{", "")
        .replace("}", "");

    // Retrieve asset availability
    Xrm.WebApi.retrieveRecord(
        "cra7c_assets",
        assetId,
        "?$select=cra7c_availability"
    ).then(function (result) {

        var availability = result.cra7c_availability;

        // If asset not available, show error
        if (availability === false) {
            formContext.getControl("cra7c_assets")
                .setNotification(
                    "Asset is not available",
                    "asset_unavailable"
                );
        } else {
            // Clear error if available
            formContext.getControl("cra7c_assets")
                .clearNotification("asset_unavailable");
        }

    }).catch(function (error) {
        console.error(error.message);
    });
}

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

let flowUrl = "";

// Get Flow URL from Environment Variable
Xrm.WebApi.retrieveMultipleRecords(
    "environmentvariablevalue",
    "?$select=value&$expand=EnvironmentVariableDefinitionId&$filter=EnvironmentVariableDefinitionId/schemaname eq 'ravi_SendEmailFlowUrl'"
).then(function (result) {
    console.log(result);

    if (result.entities.length > 0 && result.entities[0].value) {
        flowUrl = result.entities[0].value;

        let data = {
            recordId: recordId,
            reason: reason
        };

        //fetch will make the call to browser to call the flow URL and pass the data
        //Post sends data
        fetch(flowUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
        
        .then(response => {
            console.log("Flow response:", response);
            if (response.ok) {
                Xrm.Navigation.openAlertDialog(
                { text: "Email sent successfully." },
                { height: 120, width: 260 }
        );
            } else {
                Xrm.Navigation.openAlertDialog(
                { text: "Error sending email." },
                { height: 120, width: 260 }
                );
            }
        })
        .catch(error => {
            alert("Error: " + error.message);
        });

    } else {
        alert("Flow URL not configured.");
    }

});
}


function openDescriptionPopup(primaryControl) {

    var formContext = primaryControl;

    var input = prompt("Enter description:");

    if (input && input.trim() !== "") {
        formContext.getAttribute("ravi_description").setValue(input);

        // Save the record
        formContext.data.save();
    }
}
