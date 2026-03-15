function openCustomTask(primaryControl){

var formContext=primaryControl;

var id=formContext.data.entity.getId();
var name=formContext.data.entity.getPrimaryAttributeValue();
var entity=formContext.data.entity.getEntityName();

var pageInput = {
    pageType: "webresource",
    webresourceName: "ravi_new_addcustomtask",
    data: "id=" + id + "&name=" + name + "&entity=" + entity
};

var navigationOptions={
    target:2,
    width:700,
    height:600,
    position:1
};

Xrm.Navigation.navigateTo(pageInput,navigationOptions);

}