// Firebase Configuration and Initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, GithubAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, query, where, getDocs, doc, setDoc } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyApn_UDGQUcxAH74ezBExKikaa2zTL_kTA",
    authDomain: "cnic-form.firebaseapp.com",
    projectId: "cnic-form",
    storageBucket: "cnic-form.firebasestorage.app",
    messagingSenderId: "950909220755",
    appId: "1:950909220755:web:14a64612f71e7197971a66"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize providers
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

// Configure providers
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

githubProvider.setCustomParameters({
    allow_signup: 'true'
});

// Social Authentication Functions
async function signInWithGoogle() {
    try {
        console.log('Starting Google sign-in...');
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        console.log('Google sign-in successful:', user);

        // Check if user exists in Firestore
        const userQuery = query(collection(db, "users"), where("uid", "==", user.uid));
        const userSnapshot = await getDocs(userQuery);

        if (userSnapshot.empty) {
            // New user - create profile
            const userData = {
                uid: user.uid,
                firstName: user.displayName ? user.displayName.split(' ')[0] : 'User',
                lastName: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
                email: user.email,
                provider: 'google',
                photoURL: user.photoURL,
                createdAt: new Date(),
                lastLogin: new Date()
            };

            await setDoc(doc(db, "users", user.uid), userData);
            showNotification('Account created successfully with Google!', 'success');
        } else {
            // Existing user - update last login
            const userDoc = userSnapshot.docs[0];
            await setDoc(doc(db, "users", userDoc.id), {
                ...userDoc.data(),
                lastLogin: new Date()
            });
            showNotification('Welcome back! Signed in with Google.', 'success');
        }

        // Optional: Redirect or show dashboard
        setTimeout(() => {
            console.log("User signed in with Google:", user.email);
        }, 2000);

    } catch (error) {
        console.error('Google sign-in error:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);

        let errorMessage = 'Google sign-in failed. Please try again.';

        if (error.code === 'auth/popup-closed-by-user') {
            errorMessage = 'Sign-in was cancelled.';
        } else if (error.code === 'auth/popup-blocked') {
            errorMessage = 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
        } else if (error.code === 'auth/account-exists-with-different-credential') {
            errorMessage = 'An account already exists with this email using a different sign-in method.';
        } else if (error.code === 'auth/invalid-api-key') {
            errorMessage = 'Invalid Firebase API key. Please check your Firebase configuration.';
        } else if (error.code === 'auth/app-not-authorized') {
            errorMessage = 'This domain is not authorized for OAuth operations. Please add it to Firebase Console.';
        } else if (error.code === 'auth/operation-not-allowed') {
            errorMessage = 'Google sign-in is not enabled. Please enable it in Firebase Console.';
        }

        showNotification(errorMessage, 'error');
    }
}

async function signInWithGithub() {
    try {
        const result = await signInWithPopup(auth, githubProvider);
        const user = result.user;

        // Check if user exists in Firestore
        const userQuery = query(collection(db, "users"), where("uid", "==", user.uid));
        const userSnapshot = await getDocs(userQuery);

        if (userSnapshot.empty) {
            // New user - create profile
            const userData = {
                uid: user.uid,
                firstName: user.displayName ? user.displayName.split(' ')[0] : 'User',
                lastName: user.displayName ? user.displayName.split(' ').slice(1).join(' ') : '',
                email: user.email,
                provider: 'github',
                photoURL: user.photoURL,
                createdAt: new Date(),
                lastLogin: new Date()
            };

            await setDoc(doc(db, "users", user.uid), userData);
            showNotification('Account created successfully with GitHub!', 'success');
        } else {
            // Existing user - update last login
            const userDoc = userSnapshot.docs[0];
            await setDoc(doc(db, "users", userDoc.id), {
                ...userDoc.data(),
                lastLogin: new Date()
            });
            showNotification('Welcome back! Signed in with GitHub.', 'success');
        }

        // Optional: Redirect or show dashboard
        setTimeout(() => {
            console.log("User signed in with GitHub:", user.email);
        }, 2000);

    } catch (error) {
        console.error('GitHub sign-in error:', error);
        let errorMessage = 'GitHub sign-in failed. Please try again.';

        if (error.code === 'auth/popup-closed-by-user') {
            errorMessage = 'Sign-in was cancelled.';
        } else if (error.code === 'auth/popup-blocked') {
            errorMessage = 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
        } else if (error.code === 'auth/account-exists-with-different-credential') {
            errorMessage = 'An account already exists with this email using a different sign-in method.';
        }

        showNotification(errorMessage, 'error');
    }
}

// Notification system (moved outside DOMContentLoaded for social functions)
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 12px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;

    // Set background color based on type
    switch (type) {
        case 'success':
            notification.style.background = 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
            break;
        case 'error':
            notification.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
            break;
        case 'info':
            notification.style.background = 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
            break;
    }

    // Add to DOM
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // Remove after 4 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 4000);
}

// Form Switching Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get all necessary elements
    const loginForm = document.querySelector('.login-form');
    const registerForm = document.querySelector('.register-form');
    const loginPanel = document.querySelector('.login-panel');
    const registerPanel = document.querySelector('.register-panel');
    const switchBtns = document.querySelectorAll('.switch-btn');
    const passwordToggles = document.querySelectorAll('.password-toggle');
    const loginFormElement = document.getElementById('loginForm');
    const registerFormElement = document.getElementById('registerForm');

    // Switch between login and register forms
    switchBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.getAttribute('data-target');
            
            if (target === 'register') {
                // Switch to register form
                loginForm.classList.remove('active');
                registerForm.classList.add('active');
                loginPanel.classList.remove('active');
                registerPanel.classList.add('active');
            } else if (target === 'login') {
                // Switch to login form
                registerForm.classList.remove('active');
                loginForm.classList.add('active');
                registerPanel.classList.remove('active');
                loginPanel.classList.add('active');
            }
        });
    });

    // Password visibility toggle
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            
            if (input.type === 'password') {
                input.type = 'text';
                this.classList.add('show-password');
            } else {
                input.type = 'password';
                this.classList.remove('show-password');
            }
        });
    });

    // Form validation
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    function validatePassword(password) {
        return password.length >= 8;
    }

    function showError(input, message) {
        const formGroup = input.closest('.form-group');
        formGroup.classList.add('error');
        formGroup.classList.remove('success');
        
        let errorElement = formGroup.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
    }

    function showSuccess(input) {
        const formGroup = input.closest('.form-group');
        formGroup.classList.remove('error');
        formGroup.classList.add('success');
        
        const errorElement = formGroup.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    function clearValidation(input) {
        const formGroup = input.closest('.form-group');
        formGroup.classList.remove('error', 'success');
        
        const errorElement = formGroup.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // Login form validation
    loginFormElement.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email');
        const password = document.getElementById('login-password');
        let isValid = true;

        // Clear previous validation
        clearValidation(email);
        clearValidation(password);

        // Validate email
        if (!email.value.trim()) {
            showError(email, 'Email is required');
            isValid = false;
        } else if (!validateEmail(email.value)) {
            showError(email, 'Please enter a valid email address');
            isValid = false;
        } else {
            showSuccess(email);
        }

        // Validate password
        if (!password.value) {
            showError(password, 'Password is required');
            isValid = false;
        } else if (password.value.length < 6) {
            showError(password, 'Password must be at least 6 characters');
            isValid = false;
        } else {
            showSuccess(password);
        }

        if (isValid) {
            // Show loading state
            const submitBtn = this.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.classList.add('loading');
            submitBtn.textContent = 'Signing In...';

            // Firebase Sign In
            signInWithEmailAndPassword(auth, email.value, password.value)
                .then((userCredential) => {
                    submitBtn.classList.remove('loading');
                    submitBtn.textContent = originalText;
                    
                    // Show success message
                    showNotification('Success! You are now logged in.', 'success');
                    
                    // Reset form
                    this.reset();
                    clearValidation(email);
                    clearValidation(password);
                    
                    // Optional: Redirect or show dashboard
                    setTimeout(() => {
                        console.log("User logged in:", userCredential.user.email);
                    }, 2000);
                })
                .catch((error) => {
                    submitBtn.classList.remove('loading');
                    submitBtn.textContent = originalText;
                    
                    // Handle errors
                    let errorMessage = 'Login failed. Please try again.';
                    if (error.code === 'auth/user-not-found') {
                        errorMessage = 'No account found with this email.';
                    } else if (error.code === 'auth/wrong-password') {
                        errorMessage = 'Incorrect password.';
                    } else if (error.code === 'auth/invalid-email') {
                        errorMessage = 'Invalid email address.';
                    }
                    
                    showNotification(errorMessage, 'error');
                });
        }
    });

    // Register form validation
    registerFormElement.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('register-firstname');
        const lastName = document.getElementById('register-lastname');
        const email = document.getElementById('register-email');
        const password = document.getElementById('register-password');
        const confirmPassword = document.getElementById('register-confirm');
        const termsCheckbox = this.querySelector('input[type="checkbox"]');
        let isValid = true;

        // Clear previous validation
        clearValidation(firstName);
        clearValidation(lastName);
        clearValidation(email);
        clearValidation(password);
        clearValidation(confirmPassword);

        // Validate first name
        if (!firstName.value.trim()) {
            showError(firstName, 'First name is required');
            isValid = false;
        } else if (firstName.value.trim().length < 2) {
            showError(firstName, 'First name must be at least 2 characters');
            isValid = false;
        } else {
            showSuccess(firstName);
        }

        // Validate last name
        if (!lastName.value.trim()) {
            showError(lastName, 'Last name is required');
            isValid = false;
        } else if (lastName.value.trim().length < 2) {
            showError(lastName, 'Last name must be at least 2 characters');
            isValid = false;
        } else {
            showSuccess(lastName);
        }

        // Validate email
        if (!email.value.trim()) {
            showError(email, 'Email is required');
            isValid = false;
        } else if (!validateEmail(email.value)) {
            showError(email, 'Please enter a valid email address');
            isValid = false;
        } else {
            showSuccess(email);
        }

        // Validate password
        if (!password.value) {
            showError(password, 'Password is required');
            isValid = false;
        } else if (!validatePassword(password.value)) {
            showError(password, 'Password must be at least 8 characters');
            isValid = false;
        } else {
            showSuccess(password);
        }

        // Validate confirm password
        if (!confirmPassword.value) {
            showError(confirmPassword, 'Please confirm your password');
            isValid = false;
        } else if (password.value !== confirmPassword.value) {
            showError(confirmPassword, 'Passwords do not match');
            isValid = false;
        } else {
            showSuccess(confirmPassword);
        }

        // Validate terms checkbox
        if (!termsCheckbox.checked) {
            showNotification('Please accept the Terms & Conditions', 'error');
            isValid = false;
        }

        if (isValid) {
            // Show loading state
            const submitBtn = this.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.classList.add('loading');
            submitBtn.textContent = 'Creating Account...';

            // Firebase Create User
            createUserWithEmailAndPassword(auth, email.value, password.value)
                .then((userCredential) => {
                    // User created successfully, now add user data to Firestore
                    const userId = userCredential.user.uid;
                    
                    // Store user data in Firestore
                    addDoc(collection(db, "users"), {
                        uid: userId,
                        firstName: firstName.value,
                        lastName: lastName.value,
                        email: email.value,
                        createdAt: new Date(),
                        lastLogin: new Date()
                    })
                    .then(() => {
                        submitBtn.classList.remove('loading');
                        submitBtn.textContent = originalText;
                        
                        // Show success message
                        showNotification('Account created successfully! Please check your email to verify.', 'success');
                        
                        // Reset form
                        registerFormElement.reset();
                        clearValidation(firstName);
                        clearValidation(lastName);
                        clearValidation(email);
                        clearValidation(password);
                        clearValidation(confirmPassword);
                        
                        // Switch to login form after successful registration
                        setTimeout(() => {
                            registerForm.classList.remove('active');
                            loginForm.classList.add('active');
                            registerPanel.classList.remove('active');
                            loginPanel.classList.add('active');
                        }, 2000);
                    })
                    .catch((firestoreError) => {
                        submitBtn.classList.remove('loading');
                        submitBtn.textContent = originalText;
                        showNotification('Error saving user data: ' + firestoreError.message, 'error');
                    });
                })
                .catch((error) => {
                    submitBtn.classList.remove('loading');
                    submitBtn.textContent = originalText;
                    
                    // Handle errors
                    let errorMessage = 'Registration failed. Please try again.';
                    if (error.code === 'auth/email-already-in-use') {
                        errorMessage = 'This email is already registered.';
                    } else if (error.code === 'auth/weak-password') {
                        errorMessage = 'Password is too weak. Use at least 6 characters.';
                    } else if (error.code === 'auth/invalid-email') {
                        errorMessage = 'Invalid email address.';
                    }
                    
                    showNotification(errorMessage, 'error');
                });
        }
    });

    // Real-time validation
    const inputs = document.querySelectorAll('input[type="email"], input[type="password"], input[type="text"]');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim()) {
                if (this.type === 'email') {
                    if (validateEmail(this.value)) {
                        showSuccess(this);
                    } else {
                        showError(this, 'Please enter a valid email address');
                    }
                } else if (this.type === 'password') {
                    if (this.id.includes('confirm')) {
                        const passwordField = document.getElementById(this.id.replace('-confirm', ''));
                        if (this.value === passwordField.value && this.value.length >= 8) {
                            showSuccess(this);
                        } else if (this.value !== passwordField.value) {
                            showError(this, 'Passwords do not match');
                        } else {
                            showError(this, 'Password must be at least 8 characters');
                        }
                    } else {
                        if (validatePassword(this.value)) {
                            showSuccess(this);
                        } else {
                            showError(this, 'Password must be at least 8 characters');
                        }
                    }
                } else if (this.type === 'text') {
                    if (this.value.trim().length >= 2) {
                        showSuccess(this);
                    } else {
                        showError(this, 'This field must be at least 2 characters');
                    }
                }
            }
        });

        input.addEventListener('input', function() {
            if (this.closest('.form-group').classList.contains('error') || 
                this.closest('.form-group').classList.contains('success')) {
                clearValidation(this);
            }
        });
    });

    // Social login handlers
    const socialBtns = document.querySelectorAll('.social-btn');
    socialBtns.forEach(btn => {
        btn.addEventListener('click', async function() {
            // Add loading state to button
            const originalText = this.textContent;
            this.style.pointerEvents = 'none';
            this.style.opacity = '0.7';

            try {
                if (this.classList.contains('google')) {
                    await signInWithGoogle();
                } else if (this.classList.contains('github')) {
                    await signInWithGithub();
                }
            } catch (error) {
                console.error('Social sign-in error:', error);
            } finally {
                // Reset button state
                this.style.pointerEvents = 'auto';
                this.style.opacity = '1';
            }
        });
    });

    // Forgot password handler
    const forgotLink = document.querySelector('.forgot-link');
    if (forgotLink) {
        forgotLink.addEventListener('click', function(e) {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            if (email && validateEmail(email)) {
                showNotification(`Password reset link sent to ${email}`, 'success');
            } else {
                showNotification('Please enter a valid email address first', 'error');
                document.getElementById('login-email').focus();
            }
        });
    }

    // Terms link handler
    const termsLinks = document.querySelectorAll('.terms-link');
    termsLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showNotification('Terms & Conditions would open in a modal or new page', 'info');
        });
    });

    // Notification system
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            border-radius: 12px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
        `;

        // Set background color based on type
        switch (type) {
            case 'success':
                notification.style.background = 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
                break;
            case 'error':
                notification.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
                break;
            case 'info':
                notification.style.background = 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
                break;
        }

        // Add to DOM
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after 4 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 4000);
    }

    // Add keyboard navigation
    document.addEventListener('keydown', function(e) {
        // Tab key navigation enhancement
        if (e.key === 'Tab') {
            const focusableElements = document.querySelectorAll(
                'input, button, a, [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (e.shiftKey && document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }

        // Escape key to close notifications
        if (e.key === 'Escape') {
            const notification = document.querySelector('.notification');
            if (notification) {
                notification.remove();
            }
        }
    });

    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';

    // Initialize focus on first input
    const firstInput = document.querySelector('.form-wrapper.active input');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 500);
    }
});

// Add loading animation for page load
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});
