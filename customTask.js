function openCustomTaskForm(primaryControl) {

    var formContext = primaryControl;
    var requestId = formContext.data.entity.getId().replace("{", "").replace("}", "");
    var requestName = formContext.data.entity.getPrimaryAttributeValue();

    var entityFormOptions = {
        entityName: "task",
        useQuickCreateForm: true,
        
    };

    var formParameters = {
        "regardingobjectid": requestId,
        "regardingobjectidname": requestName,
        "regardingobjectidtype": "cra7c_assetallocation"
    };

    Xrm.Navigation.openForm(entityFormOptions, formParameters);
}