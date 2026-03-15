async function markAsPaid(primaryControl) {

    try {

        var rows = primaryControl.getGrid().getSelectedRows();
        var updatePromises = [];

        rows.forEach(function (row) {

            var entity = row.getData().getEntity();
            var id = entity.getId().replace("{", "").replace("}", "");
            var name = entity.getEntityName();

            updatePromises.push(
                Xrm.WebApi.updateRecord(name, id, {
                    ravi_pricepaid: true
                })
            );
        });

        await Promise.all(updatePromises);
        
        //openAlrtDialog return a promise when user click ok then promise will resolve and we can refresh the grid after that
        await Xrm.Navigation.openAlertDialog({
            text: "Selected records marked as Paid successfully."
        });

        primaryControl.refresh();

    } catch (error) {

        Xrm.Navigation.openAlertDialog({
            text: "Error: " + error.message
        });
    }
}

function purchaseAsset(executionContext) {

    var formContext = executionContext.getFormContext();

    var hasRole = userHasRole("IT - AMS- User");

    if (hasRole) {
        hideSection(formContext);
    }
}

function userHasRole(roleNameToCheck) {

    var roles = Xrm.Utility.getGlobalContext().userSettings.roles;

    for (var i = 0; i < roles.length; i++) {
        if (roles[i].name.toLowerCase() === roleNameToCheck.toLowerCase()) {
            return true;
        }
    }

    return false;
}


function hideSection(formContext) {

    var tabName = "general";
    var sectionName = "null_section_3";

    var tab = formContext.ui.tabs.get(tabName);

    if (tab) {
        var section = tab.sections.get(sectionName);

        if (section) {
            section.setVisible(false);
        }
    }
}

function hideFieldBasedOnCondition(executionContext) {

    var formContext = executionContext.getFormContext();

    var assetAttribute = formContext.getAttribute("ravi_assets");


    var asset_value = assetAttribute.getValue();


    console.log("Asset value:", asset_value);

    if (asset_value) {

        var assetId = asset_value[0].id.replace("{", "").replace("}", "");

        if (assetId.toLowerCase() === "0da68f21-4e07-f111-8406-6045bdac29ec") {

            formContext.getControl("statecode").setVisible(false);
            console.log("Statecode field hidden");

        } else {

            formContext.getControl("statecode").setVisible(true);
            console.log("Statecode field shown");
        }
    }

    var pricePaidAttr = formContext.getAttribute("ravi_pricepaid");

    if (pricePaidAttr) {
        var field = pricePaidAttr.getValue();
        console.log("Price Paid value:", field);

        if (field === true) {
            formContext.getControl("statecode1").setVisible(false);
            console.log("Statecode hidden");
        } else {
            formContext.getControl("statecode1").setVisible(true);
            console.log("Statecode shown");
        }
    }
}