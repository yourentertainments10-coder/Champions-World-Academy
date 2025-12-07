// Basic JavaScript for Champions’ World Academy Website
// Handles simple form submissions and interactivity

// Function to handle contact form submission
function handleContactForm(event) {
    event.preventDefault(); // Prevent default form submission
    alert('Thank you for contacting us! We will get back to you soon.');
    // In a real app, send data to server here
}

// Function to handle registration form submission
function handleRegistrationForm(event) {
    event.preventDefault();
    alert('Registration submitted! We will contact you for the test slot.');
}

// Add event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    const registrationForm = document.getElementById('registration-form');
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistrationForm);
    }
});
