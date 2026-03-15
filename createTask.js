function createTask(primaryControl) {

    var formContext = primaryControl;
    var recordId = formContext.data.entity.getId().replace("{", "").replace("}", "");

    var request = {
        //Everything outside getMetadata() becomes the request body.
        entity: {
            id: recordId,
            entityType: "cra7c_assetallocation"
        },
        getMetadata: function () {
            return {
                boundParameter: "entity",
                parameterTypes: {
                    "entity": {
                        typeName: "mscrm.cra7c_assetallocation",
                        structuralProperty: 5
                    }
                },
                operationType: 0,//0-> Action → POST
                operationName: "ravi_createTask"
            };
        }
    };
    //You didn’t write the URL.It builds it using metadata.
    //your request object defines everything needed for an HTTP call, 
    //but Xrm.WebApi.execute() converts it into the actual POST/GET request with headers and authentication.

    Xrm.WebApi.execute(request).then(
        function (response) {
            if (response.ok) {
                Xrm.Navigation.openAlertDialog({ text: "3 Tasks created successfully" });
                formContext.data.refresh();
            }
        },
        function (error) {
            Xrm.Navigation.openErrorDialog({ message: error.message });
        }
    );
}