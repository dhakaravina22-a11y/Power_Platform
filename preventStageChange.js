//executionContext -> it will be callled from form event in power apps.
//It receives a parameter called executionContext.
//executionContext contains object,form info,event,process(bpf)
//it is a container of everything happening to form.
function preventStageChange(executionContext) {
    //from inside the executionContext get the formContext only and store it in formContext variable.
    var formContext = executionContext.getFormContext();

    //process represntts the bpf here
    //it checks if there is any bpf present on this form
    if (formContext.data.process) {

        //this run before the manual stage change
        //built in function
        //its like user is trying to change the stage and we are running this before and giving error
        formContext.data.process.addOnPreStageChange(function (context) {
            //eventArgs control what happens to stage change
            //context - contains detail about event
            //getEventArgs() - give access to : Stage moment, cancelling the stage change
            var eventArgs = context.getEventArgs();

            // Stop the stage change
            eventArgs.preventDefault();

            // Show error message
            formContext.ui.setFormNotification(
                "You cannot move stages manually. The process is controlled automatically.",
                "ERROR",
                "stage_lock"
            );
        });
    }
}
