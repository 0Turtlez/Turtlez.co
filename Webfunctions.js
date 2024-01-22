function changeTheme() {
    var element = document.getElementById("pageTheme");
    if (element.className == "theme-light"){
        document.getElementById("myHeading").innerHTML = "Dark Mode";
        element.className = "theme-dark";
        document.getElementById("modeButton").src = "Images/Moon-removebg-preview.png"
    } else {
        document.getElementById("myHeading").innerHTML = "Light Mode";
        element.className = "theme-light";
        document.getElementById("modeButton").src = "Images/Moon light.png"
    }
}