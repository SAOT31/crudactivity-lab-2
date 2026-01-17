// I store the HTML elements I need to manipulate in variables
// so I don't have to search for them repeatedly.
const form = document.getElementById('checkInForm');
const btnReset = document.getElementById('btnReset');

// These are the elements where I will show the final result to the user.
const outputArea = document.getElementById('outputArea');
const decisionLabel = document.getElementById('decisionLabel');
const riskScoreDisplay = document.getElementById('riskScoreDisplay');
const explanationMsg = document.getElementById('explanationMsg');

// Simple function to verify if the person is of legal age.
function isAdult(age) {
    return age >= 18;
}

// Here I calculate the risk score by adding or subtracting points
// depending on the hours, role, and age of the user.
function calculateRiskScore(user) {
    let score = 0;
    
    if (user.hours < 2) score++;
    if (user.role === "visitor") score++;
    if (user.age >= 18 && user.age <= 20) score++;
    
    // Coders who stay for a long time are more trustworthy, so I reduce risk.
    if (user.role === "coder" && user.hours >= 4) score--;
    
    // I make sure the score is never negative.
    if (score < 0) score = 0;
    return score;
}

// This function makes the final decision based on strict rules
// and the risk score calculated earlier.
function makeDecision(user, score) {
    // If they don't accept the rules or are under age, immediate rejection.
    if (!user.acceptedRules) return "DENY";
    if (!isAdult(user.age)) return "DENY";
    
    // If they meet the rules but have high risk, I send them for review.
    if (score >= 2) return "REVIEW";
    
    return "ALLOW";
}

// generate the message that the user will see so they understand why they were accepted or rejected
function generateExplanation(decision, user, score) {
    if (decision === "DENY") {
        if (!user.acceptedRules) return "Rules were not accepted.";
        if (!isAdult(user.age)) return "User is under 18.";
        return "Criteria not met.";
    } 
    if (decision === "REVIEW") {
        return `High risk score detected (${score}). Manual check required.`;
    }
    return `Welcome ${user.name}! Access granted as ${user.role}.`;
}

// I listen for the form submit event to process the data
// just when the user clicks the Check In button.
form.addEventListener('submit', function(event) {
    
    // I prevent the page from reloading automatically so I don't lose
    // the data the user just typed.
    event.preventDefault();

    // I create an object with all the information captured from the inputs
    // and make sure to convert numbers and checkboxes correctly.
    const user = {
        name: document.getElementById('fullName').value.trim(),
        age: Number(document.getElementById('age').value),
        role: document.getElementById('role').value, 
        hours: Number(document.getElementById('hours').value),
        acceptedRules: document.getElementById('acceptRules').checked
    };

    // I show the captured data in the console to verify everything is going well.
    console.log("Captured Data:", user);

    // I do a quick validation to ensure the age is real.
    if (isNaN(user.age) || user.age <= 0) {
        alert("Please enter a valid age.");
        return;
    }

    // I execute the main logic by calling my functions.
    const riskScore = calculateRiskScore(user);
    const decision = makeDecision(user, riskScore);
    const explanation = generateExplanation(decision, user, riskScore);

    // I call the function responsible for updating the screen with the result.
    renderBootstrapResult(decision, riskScore, explanation);

    // I save the data in the browser so it persists if the tab is closed.
    localStorage.setItem('lastCheckIn', JSON.stringify(user));
});

// This function handles painting the alert and changing colors
// using Bootstrap classes based on the decision made.
function renderBootstrapResult(decision, score, text) {
    // I make the results box visible by removing the class that hides it.
    outputArea.classList.remove('d-none');
    
    // I update the text with the processed information.
    decisionLabel.textContent = decision;
    riskScoreDisplay.textContent = score;
    explanationMsg.textContent = text;

    // I clear previous colors so they don't mix.
    outputArea.classList.remove('alert-success', 'alert-warning', 'alert-danger');

    // I assign the correct color: Green to allow, Yellow to review, Red to deny.
    if (decision === "ALLOW") {
        outputArea.classList.add('alert-success');
    } else if (decision === "REVIEW") {
        outputArea.classList.add('alert-warning');
    } else {
        outputArea.classList.add('alert-danger');
    }
}

// I configure the reset button to clear the form and hide the result.
btnReset.addEventListener('click', function() {
    form.reset();
    outputArea.classList.add('d-none');
});

// When the page loads, I check if there is previously saved data
// in localStorage and restore it in the form.
window.addEventListener('load', function() {
    const savedData = localStorage.getItem('lastCheckIn');
    
    if (savedData) {
        const user = JSON.parse(savedData);
        // I fill the inputs with the recovered information.
        document.getElementById('fullName').value = user.name;
        document.getElementById('age').value = user.age;
        document.getElementById('role').value = user.role;
        document.getElementById('hours').value = user.hours;
        document.getElementById('acceptRules').checked = user.acceptedRules;
    }
});