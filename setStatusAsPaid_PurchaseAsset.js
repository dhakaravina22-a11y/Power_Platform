var PurchaseAsset = PurchaseAsset || {};

PurchaseAsset.markAsPaid = async function (primaryControl) {

    try {

        var grid = primaryControl.getGrid();
        var selectedRows = grid.getSelectedRows();

        var promises = [];

        selectedRows.forEach(function (row) {

            var entity = row.getData().getEntity();
            var recordId = entity.getId().replace("{", "").replace("}", "");
            var entityName = entity.getEntityName();

            var data = {
                "ravi_pricepaid": true   
            };

            promises.push(
                Xrm.WebApi.updateRecord(entityName, recordId, data)
            );
        });
        
        //wait here finish all the update
        //Create ONE new Promise that finishes only when ALL promises finish
        await Promise.all(promises);
        
        //then execute this line 
        Xrm.Navigation.openAlertDialog({ text: "Selected records marked as Paid successfully." });

        primaryControl.refresh();

    } catch (error) {
        console.log(error.message);
        Xrm.Navigation.openAlertDialog({ text: "Error: " + error.message });
    }
};
