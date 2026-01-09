document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');
    const messageDiv = document.getElementById('message');

    // Data for cascading dropdowns
    const data = {
        USA: {
            California: ['Los Angeles', 'San Francisco', 'San Diego'],
            Texas: ['Houston', 'Dallas', 'Austin'],
            NewYork: ['New York City', 'Buffalo', 'Albany']
        },
        India: {
            Maharashtra: ['Mumbai', 'Pune', 'Nagpur'],
            Karnataka: ['Bangalore', 'Mysore', 'Mangalore'],
            Delhi: ['New Delhi', 'Delhi']
        },
        UK: {
            England: ['London', 'Manchester', 'Birmingham'],
            Scotland: ['Edinburgh', 'Glasgow', 'Aberdeen'],
            Wales: ['Cardiff', 'Swansea', 'Newport']
        }
    };

    // Disposable email domains
    const disposableDomains = ['tempmail.com', '10minutemail.com', 'guerrillamail.com'];

    // Country codes
    const countryCodes = {
        USA: '+1',
        India: '+91',
        UK: '+44'
    };

    // Elements
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const email = document.getElementById('email');
    const phoneNumber = document.getElementById('phoneNumber');
    const age = document.getElementById('age');
    const genderCheckboxes = document.querySelectorAll('input[name="gender"]');
    const address = document.getElementById('address');
    const country = document.getElementById('country');
    const state = document.getElementById('state');
    const city = document.getElementById('city');
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    const terms = document.getElementById('terms');

    // Error elements
    const errors = {
        firstName: document.getElementById('firstNameError'),
        lastName: document.getElementById('lastNameError'),
        email: document.getElementById('emailError'),
        phoneNumber: document.getElementById('phoneNumberError'),
        age: document.getElementById('ageError'),
        gender: document.getElementById('genderError'),
        address: document.getElementById('addressError'),
        country: document.getElementById('countryError'),
        state: document.getElementById('stateError'),
        city: document.getElementById('cityError'),
        password: document.getElementById('passwordError'),
        confirmPassword: document.getElementById('confirmPasswordError'),
        terms: document.getElementById('termsError')
    };

    // Password strength element
    const passwordStrength = document.getElementById('passwordStrength');

    // Event listeners
    firstName.addEventListener('input', validateFirstName);
    lastName.addEventListener('input', validateLastName);
    email.addEventListener('input', validateEmail);
    phoneNumber.addEventListener('input', validatePhoneNumber);
    age.addEventListener('input', validateAge);
    genderCheckboxes.forEach(cb => cb.addEventListener('change', validateGender));
    address.addEventListener('input', validateAddress);
    country.addEventListener('change', handleCountryChange);
    state.addEventListener('change', handleStateChange);
    password.addEventListener('input', validatePassword);
    confirmPassword.addEventListener('input', validateConfirmPassword);
    terms.addEventListener('change', validateTerms);

    form.addEventListener('submit', handleSubmit);

    // Validation functions
    function validateFirstName() {
        const value = firstName.value.trim();
        if (value === '') {
            setError('firstName', 'First Name is required');
            return false;
        }
        clearError('firstName');
        return true;
    }

    function validateLastName() {
        const value = lastName.value.trim();
        if (value === '') {
            setError('lastName', 'Last Name is required');
            return false;
        }
        clearError('lastName');
        return true;
    }

    function validateEmail() {
        const value = email.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (value === '') {
            setError('email', 'Email is required');
            return false;
        }
        if (!emailRegex.test(value)) {
            setError('email', 'Invalid email format');
            return false;
        }
        const domain = value.split('@')[1];
        if (disposableDomains.includes(domain)) {
            setError('email', 'Disposable email domains are not allowed');
            return false;
        }
        clearError('email');
        return true;
    }

    function validatePhoneNumber() {
        const value = phoneNumber.value.trim();
        const selectedCountry = country.value;
        if (value === '') {
            setError('phoneNumber', 'Phone Number is required');
            return false;
        }
        if (selectedCountry && !value.startsWith(countryCodes[selectedCountry])) {
            setError('phoneNumber', `Phone number must start with ${countryCodes[selectedCountry]}`);
            return false;
        }
        // Basic phone validation
        const phoneRegex = /^\+\d{1,3}\d{6,14}$/;
        if (!phoneRegex.test(value)) {
            setError('phoneNumber', 'Invalid phone number format');
            return false;
        }
        clearError('phoneNumber');
        return true;
    }

    function validateAge() {
        const value = age.value;
        if (value && (value < 1 || value > 120)) {
            setError('age', 'Age must be between 1 and 120');
            return false;
        }
        clearError('age');
        return true;
    }

    function validateGender() {
        const checked = Array.from(genderCheckboxes).some(cb => cb.checked);
        if (!checked) {
            setError('gender', 'Gender is required');
            return false;
        }
        clearError('gender');
        return true;
    }

    function validateAddress() {
        // Address is optional, no validation needed
        return true;
    }

    function validatePassword() {
        const value = password.value;
        let strength = 0;
        if (value.length >= 8) strength++;
        if (/[a-z]/.test(value)) strength++;
        if (/[A-Z]/.test(value)) strength++;
        if (/[0-9]/.test(value)) strength++;
        if (/[^A-Za-z0-9]/.test(value)) strength++;

        passwordStrength.className = 'password-strength';
        if (strength <= 2) {
            passwordStrength.classList.add('weak');
        } else if (strength <= 4) {
            passwordStrength.classList.add('medium');
        } else {
            passwordStrength.classList.add('strong');
        }

        // Password is optional, but if provided, should be strong
        if (value && strength < 3) {
            setError('password', 'Password is too weak');
            return false;
        }
        clearError('password');
        return true;
    }

    function validateConfirmPassword() {
        const passValue = password.value;
        const confirmValue = confirmPassword.value;
        if (passValue && confirmValue && passValue !== confirmValue) {
            setError('confirmPassword', 'Passwords do not match');
            return false;
        }
        clearError('confirmPassword');
        return true;
    }

    function validateTerms() {
        if (!terms.checked) {
            setError('terms', 'You must agree to the Terms & Conditions');
            return false;
        }
        clearError('terms');
        return true;
    }

    function handleCountryChange() {
        const selectedCountry = country.value;
        state.innerHTML = '<option value="">Select State</option>';
        city.innerHTML = '<option value="">Select City</option>';
        if (selectedCountry && data[selectedCountry]) {
            Object.keys(data[selectedCountry]).forEach(stateName => {
                const option = document.createElement('option');
                option.value = stateName;
                option.textContent = stateName;
                state.appendChild(option);
            });
        }
        validatePhoneNumber(); // Re-validate phone number
    }

    function handleStateChange() {
        const selectedCountry = country.value;
        const selectedState = state.value;
        city.innerHTML = '<option value="">Select City</option>';
        if (selectedCountry && selectedState && data[selectedCountry][selectedState]) {
            data[selectedCountry][selectedState].forEach(cityName => {
                const option = document.createElement('option');
                option.value = cityName;
                option.textContent = cityName;
                city.appendChild(option);
            });
        }
    }

    function setError(field, message) {
        errors[field].textContent = message;
        document.getElementById(field).classList.add('error');
    }

    function clearError(field) {
        errors[field].textContent = '';
        document.getElementById(field).classList.remove('error');
    }

    function checkFormValidity() {
        const isValid = validateFirstName() && validateLastName() && validateEmail() &&
                        validatePhoneNumber() && validateAge() && validateGender() &&
                        validateAddress() && validatePassword() && validateConfirmPassword() &&
                        validateTerms();
        submitBtn.disabled = !isValid;
    }

    // Add input listeners for real-time validation
    [firstName, lastName, email, phoneNumber, age, address, password, confirmPassword].forEach(field => {
        field.addEventListener('input', checkFormValidity);
    });
    genderCheckboxes.forEach(cb => cb.addEventListener('change', checkFormValidity));
    terms.addEventListener('change', checkFormValidity);

    function handleSubmit(e) {
        e.preventDefault();
        if (checkFormValidity()) {
            // Simulate submission
            messageDiv.innerHTML = '<div class="success">✅ Registration Successful!<br>Your profile has been submitted successfully.</div>';
            form.reset();
            passwordStrength.className = 'password-strength';
            checkFormValidity();
        } else {
            messageDiv.innerHTML = '<div class="error-msg">❌ Please fix the errors above.</div>';
        }
    }

    // Initial check
    checkFormValidity();
});