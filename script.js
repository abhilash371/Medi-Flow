 // Global Variables
 let currentUser = null;
 let isLoginMode = true;
 let currentTheme = 'light';
 let reminderIntervals = [];

 // Sample Data
 const doctors = [
     { id: 1, name: "Dr. Sarah Johnson", department: "cardiology", experience: "15 years", specialization: "Heart Surgery" },
     { id: 2, name: "Dr. Michael Chen", department: "dermatology", experience: "12 years", specialization: "Skin Disorders" },
     { id: 3, name: "Dr. Emily Rodriguez", department: "neurology", experience: "18 years", specialization: "Brain & Nervous System" },
     { id: 4, name: "Dr. David Kim", department: "orthopedics", experience: "10 years", specialization: "Bone & Joint Care" },
     { id: 5, name: "Dr. Lisa Thompson", department: "pediatrics", experience: "14 years", specialization: "Child Healthcare" },
     { id: 6, name: "Dr. Robert Wilson", department: "psychiatry", experience: "16 years", specialization: "Mental Health" }
 ];

 const sampleRecords = [
     {
         id: 1,
         date: "2024-01-15",
         type: "Checkup",
         doctor: "Dr. Sarah Johnson",
         diagnosis: "Regular health checkup - All vitals normal",
         prescription: "Continue current medications, follow-up in 6 months"
     },
     {
         id: 2,
         date: "2024-01-10",
         type: "Lab Results",
         doctor: "Dr. Michael Chen",
         diagnosis: "Blood work results - Cholesterol slightly elevated",
         prescription: "Dietary changes recommended, recheck in 3 months"
     },
     {
         id: 3,
         date: "2024-01-05",
         type: "Consultation",
         doctor: "Dr. Emily Rodriguez",
         diagnosis: "Headache evaluation - Tension headaches",
         prescription: "Stress management techniques, pain relief as needed"
     }
 ];

 // Initialize App
 document.addEventListener('DOMContentLoaded', function() {
     initializeApp();
     setupEventListeners();
     loadUserData();
 });

 function initializeApp() {
     // Check if user is logged in
     const savedUser = localStorage.getItem('mediflow_user');
     if (savedUser) {
         currentUser = JSON.parse(savedUser);
         showMainApp();
     } else {
         showAuthSection();
     }

     // Load theme
     const savedTheme = localStorage.getItem('mediflow_theme') || 'light';
     setTheme(savedTheme);

     // Initialize sections
     renderDoctors();
     renderMedicalRecords();
     updateDashboard();
 }

 function setupEventListeners() {
     // Navigation
     document.querySelectorAll('.nav-item').forEach(item => {
         item.addEventListener('click', (e) => {
             e.preventDefault();
             const section = item.getAttribute('data-section');
             showSection(section);
         });
     });

     // Mobile menu
     document.getElementById('mobileMenuBtn').addEventListener('click', toggleMobileMenu);

     // Theme toggle
     document.getElementById('themeToggle').addEventListener('click', toggleTheme);

     // Auth form
     document.getElementById('authForm').addEventListener('submit', handleAuth);
     document.getElementById('authSwitchLink').addEventListener('click', switchAuthMode);

     // Search and filter
     document.getElementById('doctorSearch').addEventListener('input', filterDoctors);
     document.getElementById('departmentFilter').addEventListener('change', filterDoctors);

     // Forms
     document.getElementById('appointmentForm').addEventListener('submit', bookAppointment);
     document.getElementById('reminderForm').addEventListener('submit', addReminder);
     document.getElementById('contactForm').addEventListener('submit', handleContactForm);

     // Set minimum date for appointments
     const today = new Date().toISOString().split('T')[0];
     document.getElementById('appointmentDate').setAttribute('min', today);
 }

 // Authentication Functions
 function handleAuth(e) {
     e.preventDefault();
     const email = document.getElementById('email').value;
     const password = document.getElementById('password').value;
     const fullName = document.getElementById('fullName').value;

     if (isLoginMode) {
         // Login
         const users = JSON.parse(localStorage.getItem('mediflow_users') || '[]');
         const user = users.find(u => u.email === email && u.password === password);
         
         if (user) {
             currentUser = user;
             localStorage.setItem('mediflow_user', JSON.stringify(user));
             showNotification('Login successful!', 'success');
             showMainApp();
         } else {
             showNotification('Invalid credentials!', 'error');
         }
     } else {
         // Register
         if (!fullName) {
             showNotification('Please enter your full name!', 'error');
             return;
         }

         const users = JSON.parse(localStorage.getItem('mediflow_users') || '[]');
         
         if (users.find(u => u.email === email)) {
             showNotification('Email already registered!', 'error');
             return;
         }

         const newUser = {
             id: Date.now(),
             fullName,
             email,
             password,
             registeredAt: new Date().toISOString()
         };

         users.push(newUser);
         localStorage.setItem('mediflow_users', JSON.stringify(users));
         
         currentUser = newUser;
         localStorage.setItem('mediflow_user', JSON.stringify(newUser));
         
         showNotification('Registration successful!', 'success');
         showMainApp();
     }
 }

 function switchAuthMode(e) {
     e.preventDefault();
     isLoginMode = !isLoginMode;
     
     const title = document.getElementById('authTitle');
     const submitBtn = document.getElementById('authSubmit');
     const switchLink = document.getElementById('authSwitchLink');
     const nameGroup = document.getElementById('nameGroup');

     if (isLoginMode) {
         title.textContent = 'Login to Medi Flow';
         submitBtn.textContent = 'Login';
         switchLink.textContent = 'Register here';
         nameGroup.style.display = 'none';
         document.querySelector('.auth-switch p').innerHTML = 'Don\'t have an account? <a href="#" id="authSwitchLink">Register here</a>';
     } else {
         title.textContent = 'Register for Medi Flow';
         submitBtn.textContent = 'Register';
         switchLink.textContent = 'Login here';
         nameGroup.style.display = 'block';
         document.querySelector('.auth-switch p').innerHTML = 'Already have an account? <a href="#" id="authSwitchLink">Login here</a>';
     }

     // Re-attach event listener
     document.getElementById('authSwitchLink').addEventListener('click', switchAuthMode);
 }

 function logout() {
     localStorage.removeItem('mediflow_user');
     currentUser = null;
     showAuthSection();
     showNotification('Logged out successfully!', 'success');
 }

 function showAuthSection() {
     document.getElementById('auth').classList.add('active');
     document.querySelectorAll('.section:not(#auth)').forEach(section => {
         section.classList.remove('active');
     });
     document.getElementById('userInfo').style.display = 'none';
 }

 function showMainApp() {
     document.getElementById('auth').classList.remove('active');
     document.getElementById('home').classList.add('active');
     document.getElementById('userInfo').style.display = 'flex';
     document.getElementById('userName').textContent = currentUser.fullName;
     
     // Update navigation
     document.querySelectorAll('.nav-item').forEach(item => {
         item.classList.remove('active');
     });
     document.querySelector('[data-section="home"]').classList.add('active');

     loadUserData();
     startReminderChecks();
 }

 // Navigation Functions
 function showSection(sectionName) {
     document.querySelectorAll('.section').forEach(section => {
         section.classList.remove('active');
     });
     document.getElementById(sectionName).classList.add('active');

     document.querySelectorAll('.nav-item').forEach(item => {
         item.classList.remove('active');
     });
     document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

     // Update data when switching sections
     if (sectionName === 'appointments') {
         renderAppointments();
     } else if (sectionName === 'reminders') {
         renderReminders();
     } else if (sectionName === 'dashboard') {
         updateDashboard();
     }
 }

 function toggleMobileMenu() {
     document.getElementById('navMenu').classList.toggle('active');
 }

 // Theme Functions
 function toggleTheme() {
     currentTheme = currentTheme === 'light' ? 'dark' : 'light';
     setTheme(currentTheme);
 }

 function setTheme(theme) {
     currentTheme = theme;
     document.documentElement.setAttribute('data-theme', theme);
     document.getElementById('themeToggle').textContent = theme === 'light' ? '🌙' : '☀️';
     localStorage.setItem('mediflow_theme', theme);
 }

 // Doctor and Appointment Functions
 function renderDoctors() {
     const grid = document.getElementById('doctorsGrid');
     grid.innerHTML = doctors.map(doctor => `
         <div class="doctor-card" onclick="openAppointmentModal(${doctor.id})">
             <div class="doctor-info">
                 <h3>${doctor.name}</h3>
                 <div class="doctor-department">${doctor.department.charAt(0).toUpperCase() + doctor.department.slice(1)}</div>
                 <div class="doctor-experience">${doctor.experience} experience</div>
                 <p style="margin-top: 0.5rem; color: var(--dark-gray);">${doctor.specialization}</p>
             </div>
         </div>
     `).join('');
 }

 function filterDoctors() {
     const searchTerm = document.getElementById('doctorSearch').value.toLowerCase();
     const department = document.getElementById('departmentFilter').value;

     const filtered = doctors.filter(doctor => {
         const matchesSearch = doctor.name.toLowerCase().includes(searchTerm) || 
                             doctor.specialization.toLowerCase().includes(searchTerm);
         const matchesDepartment = !department || doctor.department === department;
         return matchesSearch && matchesDepartment;
     });

     const grid = document.getElementById('doctorsGrid');
     grid.innerHTML = filtered.map(doctor => `
         <div class="doctor-card" onclick="openAppointmentModal(${doctor.id})">
             <div class="doctor-info">
                 <h3>${doctor.name}</h3>
                 <div class="doctor-department">${doctor.department.charAt(0).toUpperCase() + doctor.department.slice(1)}</div>
                 <div class="doctor-experience">${doctor.experience} experience</div>
                 <p style="margin-top: 0.5rem; color: var(--dark-gray);">${doctor.specialization}</p>
             </div>
         </div>
     `).join('');
 }

 function openAppointmentModal(doctorId) {
     const doctor = doctors.find(d => d.id === doctorId);
     document.getElementById('selectedDoctor').value = doctor.name;
     document.getElementById('appointmentModal').classList.add('active');
 }

 function closeModal(modalId) {
     document.getElementById(modalId).classList.remove('active');
 }

 function bookAppointment(e) {
     e.preventDefault();
     
     const appointment = {
         id: Date.now(),
         userId: currentUser.id,
         doctor: document.getElementById('selectedDoctor').value,
         patientName: document.getElementById('patientName').value,
         date: document.getElementById('appointmentDate').value,
         time: document.getElementById('appointmentTime').value,
         reason: document.getElementById('reason').value,
         status: 'confirmed',
         bookedAt: new Date().toISOString()
     };

     const appointments = JSON.parse(localStorage.getItem('mediflow_appointments') || '[]');
     appointments.push(appointment);
     localStorage.setItem('mediflow_appointments', JSON.stringify(appointments));

     closeModal('appointmentModal');
     document.getElementById('appointmentForm').reset();
     showNotification('Appointment booked successfully!', 'success');
     renderAppointments();
     updateDashboard();
 }

 function renderAppointments() {
     const appointments = JSON.parse(localStorage.getItem('mediflow_appointments') || '[]')
         .filter(apt => apt.userId === currentUser.id)
         .sort((a, b) => new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time));

     const container = document.getElementById('appointmentsList');
     
     if (appointments.length === 0) {
         container.innerHTML = '<p style="text-align: center; color: var(--dark-gray); padding: 2rem;">No appointments booked yet.</p>';
         return;
     }

     container.innerHTML = appointments.map(apt => `
         <div class="appointment-item">
             <div>
                 <h4 style="color: var(--primary-blue); margin-bottom: 0.25rem;">${apt.doctor}</h4>
                 <p style="margin-bottom: 0.25rem;"><strong>Patient:</strong> ${apt.patientName}</p>
                 <p style="color: var(--dark-gray); font-size: 0.9rem;">${formatDate(apt.date)} at ${formatTime(apt.time)}</p>
                 ${apt.reason ? `<p style="color: var(--dark-gray); font-size: 0.9rem; margin-top: 0.25rem;"><strong>Reason:</strong> ${apt.reason}</p>` : ''}
             </div>
             <div class="appointment-status status-${apt.status}">${apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}</div>
         </div>
     `).join('');
 }

 // Medical Records Functions
 function renderMedicalRecords() {
     const container = document.getElementById('recordsGrid');
     container.innerHTML = sampleRecords.map(record => `
         <div class="record-card">
             <div class="record-header">
                 <div>
                     <h3 style="color: var(--primary-blue); margin-bottom: 0.25rem;">${record.doctor}</h3>
                     <div class="record-date">${formatDate(record.date)}</div>
                 </div>
                 <div class="record-type">${record.type}</div>
             </div>
             <div>
                 <h4 style="margin-bottom: 0.5rem; color: var(--text-dark);">Diagnosis:</h4>
                 <p style="margin-bottom: 1rem; color: var(--dark-gray);">${record.diagnosis}</p>
                 <h4 style="margin-bottom: 0.5rem; color: var(--text-dark);">Prescription:</h4>
                 <p style="color: var(--dark-gray);">${record.prescription}</p>
             </div>
         </div>
     `).join('');
 }

 // Medicine Reminder Functions
 function addReminder(e) {
     e.preventDefault();
     
     const reminder = {
         id: Date.now(),
         userId: currentUser.id,
         medicineName: document.getElementById('medicineName').value,
         dosage: document.getElementById('dosage').value,
         time: document.getElementById('reminderTime').value,
         frequency: document.getElementById('frequency').value,
         active: true,
         createdAt: new Date().toISOString()
     };

     const reminders = JSON.parse(localStorage.getItem('mediflow_reminders') || '[]');
     reminders.push(reminder);
     localStorage.setItem('mediflow_reminders', JSON.stringify(reminders));

     document.getElementById('reminderForm').reset();
     showNotification('Reminder added successfully!', 'success');
     renderReminders();
     updateDashboard();
 }

 function renderReminders() {
     const reminders = JSON.parse(localStorage.getItem('mediflow_reminders') || '[]')
         .filter(reminder => reminder.userId === currentUser.id && reminder.active);

     const container = document.getElementById('remindersList');
     
     if (reminders.length === 0) {
         container.innerHTML = '<p style="text-align: center; color: var(--dark-gray); padding: 2rem;">No active reminders.</p>';
         return;
     }

     container.innerHTML = reminders.map(reminder => `
         <div class="reminder-item">
             <div class="reminder-info">
                 <h4>${reminder.medicineName}</h4>
                 <p style="color: var(--dark-gray); margin-bottom: 0.25rem;">${reminder.dosage}</p>
                 <div class="reminder-time">${formatTime(reminder.time)} - ${reminder.frequency}</div>
             </div>
             <button class="delete-btn" onclick="deleteReminder(${reminder.id})">🗑️</button>
         </div>
     `).join('');
 }

 function deleteReminder(reminderId) {
     const reminders = JSON.parse(localStorage.getItem('mediflow_reminders') || '[]');
     const updatedReminders = reminders.map(reminder => 
         reminder.id === reminderId ? { ...reminder, active: false } : reminder
     );
     localStorage.setItem('mediflow_reminders', JSON.stringify(updatedReminders));
     
     showNotification('Reminder deleted successfully!', 'success');
     renderReminders();
     updateDashboard();
 }

 function startReminderChecks() {
     // Clear existing intervals
     reminderIntervals.forEach(interval => clearInterval(interval));
     reminderIntervals = [];

     const reminders = JSON.parse(localStorage.getItem('mediflow_reminders') || '[]')
         .filter(reminder => reminder.userId === currentUser.id && reminder.active);

     reminders.forEach(reminder => {
         const interval = setInterval(() => {
             const now = new Date();
             const reminderTime = new Date();
             const [hours, minutes] = reminder.time.split(':');
             reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

             // Check if it's time for the reminder (within 1 minute)
             const timeDiff = Math.abs(now - reminderTime);
             if (timeDiff < 60000) { // Within 1 minute
                 showMedicineNotification(reminder);
             }
         }, 60000); // Check every minute

         reminderIntervals.push(interval);
     });
 }

 function showMedicineNotification(reminder) {
     if (Notification.permission === 'granted') {
         new Notification('Medicine Reminder', {
             body: `Time to take ${reminder.medicineName} - ${reminder.dosage}`,
             icon: '🏥'
         });
     } else {
         alert(`Medicine Reminder: Time to take ${reminder.medicineName} - ${reminder.dosage}`);
     }
 }

 // Health Functions
 function simulateHeartRate() {
     const heartRateElement = document.getElementById('heartRate');
     const dashHeartRate = document.getElementById('dashHeartRate');
     
     // Simulate measuring
     heartRateElement.textContent = 'Measuring...';
     
     setTimeout(() => {
         const rate = Math.floor(Math.random() * (85 - 60) + 60); // Random between 60-85
         heartRateElement.textContent = rate;
         dashHeartRate.textContent = rate;
         showNotification('Heart rate measured successfully!', 'success');
     }, 2000);
 }

 function calculateBMI() {
     const weight = parseFloat(document.getElementById('weight').value);
     const height = parseFloat(document.getElementById('height').value);

     if (!weight || !height) {
         showNotification('Please enter both weight and height!', 'error');
         return;
     }

     const heightInMeters = height / 100;
     const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
     
     const resultDiv = document.getElementById('bmiResult');
     const dashBMI = document.getElementById('dashBMI');
     
     let category, className;
     if (bmi < 18.5) {
         category = 'Underweight';
         className = 'bmi-underweight';
     } else if (bmi < 25) {
         category = 'Normal';
         className = 'bmi-normal';
     } else if (bmi < 30) {
         category = 'Overweight';
         className = 'bmi-overweight';
     } else {
         category = 'Obese';
         className = 'bmi-obese';
     }

     resultDiv.innerHTML = `
         <div class="metric-value" style="font-size: 1.5rem;">${bmi}</div>
         <div class="metric-label">${category}</div>
     `;
     resultDiv.className = `bmi-result ${className}`;
     resultDiv.style.display = 'block';
     
     dashBMI.textContent = bmi;
     showNotification('BMI calculated successfully!', 'success');
 }

 // Dashboard Functions
 function updateDashboard() {
     if (!currentUser) return;

     const appointments = JSON.parse(localStorage.getItem('mediflow_appointments') || '[]')
         .filter(apt => apt.userId === currentUser.id);
     
     const reminders = JSON.parse(localStorage.getItem('mediflow_reminders') || '[]')
         .filter(reminder => reminder.userId === currentUser.id && reminder.active);

     // Update upcoming appointments count
     const now = new Date();
     const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
     const upcomingAppointments = appointments.filter(apt => {
         const aptDate = new Date(apt.date);
         return aptDate >= now && aptDate <= oneWeekFromNow;
     });

     document.getElementById('upcomingCount').textContent = upcomingAppointments.length;
     document.getElementById('totalAppointments').textContent = appointments.length;
     document.getElementById('pendingAppointments').textContent = 
         appointments.filter(apt => apt.status === 'pending').length;
     document.getElementById('activeReminders').textContent = reminders.length;
 }

 // Contact Form
 function handleContactForm(e) {
     e.preventDefault();
     
     // Simulate sending message
     showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
     document.getElementById('contactForm').reset();
 }

 // Utility Functions
 function showNotification(message, type = 'success') {
     const notification = document.createElement('div');
     notification.className = `notification ${type}`;
     notification.textContent = message;
     
     document.body.appendChild(notification);
     
     setTimeout(() => {
         notification.remove();
     }, 3000);
 }

 function formatDate(dateString) {
     const date = new Date(dateString);
     return date.toLocaleDateString('en-US', { 
         year: 'numeric', 
         month: 'long', 
         day: 'numeric' 
     });
 }

 function formatTime(timeString) {
     const [hours, minutes] = timeString.split(':');
     const date = new Date();
     date.setHours(parseInt(hours), parseInt(minutes));
     return date.toLocaleTimeString('en-US', { 
         hour: 'numeric', 
         minute: '2-digit',
         hour12: true 
     });
 }

 function loadUserData() {
     if (!currentUser) return;
     
     renderAppointments();
     renderReminders();
     updateDashboard();
 }

 // Request notification permission
 if ('Notification' in window && Notification.permission === 'default') {
     Notification.requestPermission();
 }

 // Close modals when clicking outside
 window.addEventListener('click', function(e) {
     if (e.target.classList.contains('modal')) {
         e.target.classList.remove('active');
     }
 });