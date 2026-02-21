//primary control passes the form context to the JS.
//used when button is on form-> commandBar(mainForm)

function openDescriptionPopup(primaryControl) {

    var formContext = primaryControl;

    var input = prompt("Enter description:");

    if (input && input.trim() !== "") {
        formContext.getAttribute("ravi_description").setValue(input);

        // Save the record
        formContext.data.save();
    }
}
