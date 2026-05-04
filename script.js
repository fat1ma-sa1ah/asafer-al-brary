// Veterinary Clinic Booking System JavaScript

// Data storage
let appointments = [];
let doctors = [];
let currentSection = 'booking';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadDoctors();
    loadAppointments();
    setupEventListeners();
    setMinDate();
    showSection('booking');
}

// Set minimum date to today
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointment-date').min = today;
    document.getElementById('filter-date').min = today;
}

// Load doctors data
function loadDoctors() {
    doctors = [
        {
            id: 1,
            name: 'د. أحمد محمد',
            specialization: 'جراحة الحيوانات',
            experience: '10 سنوات',
            available: true,
            image: 'https://picsum.photos/seed/doctor1/200/200.jpg'
        },
        {
            id: 2,
            name: 'د. فاطمة علي',
            specialization: 'طب الحيوانات الداخلي',
            experience: '8 سنوات',
            available: true,
            image: 'https://picsum.photos/seed/doctor2/200/200.jpg'
        },
        {
            id: 3,
            name: 'د. محمود حسن',
            specialization: 'أمراض الحيوانات المعدية',
            experience: '12 سنة',
            available: false,
            image: 'https://picsum.photos/seed/doctor3/200/200.jpg'
        }
    ];
    
    populateDoctorSelect();
    renderDoctors();
}

// Populate doctor select dropdown
function populateDoctorSelect() {
    const doctorSelect = document.getElementById('doctor-select');
    doctorSelect.innerHTML = '<option value="">اختر الطبيب</option>';
    
    doctors.filter(doc => doc.available).forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor.id;
        option.textContent = `${doctor.name} - ${doctor.specialization}`;
        doctorSelect.appendChild(option);
    });
}

// Render doctors in doctors section
function renderDoctors() {
    const doctorsList = document.getElementById('doctors-list');
    doctorsList.innerHTML = '';
    
    doctors.forEach(doctor => {
        const doctorCard = document.createElement('div');
        doctorCard.className = 'doctor-card card-hover rounded-lg shadow-lg p-6 text-white';
        doctorCard.innerHTML = `
            <div class="text-center">
                <img src="${doctor.image}" alt="${doctor.name}" 
                    class="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-white shadow-lg">
                <h3 class="text-xl font-bold mb-2">${doctor.name}</h3>
                <p class="text-sm opacity-90 mb-1">${doctor.specialization}</p>
                <p class="text-xs opacity-80 mb-4">خبرة: ${doctor.experience}</p>
                <div class="doctor-info rounded-lg p-3">
                    <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        doctor.available 
                            ? 'bg-green-500 text-white' 
                            : 'bg-red-500 text-white'
                    }">
                        ${doctor.available ? 'متاح' : 'غير متاح'}
                    </span>
                </div>
            </div>
        `;
        doctorsList.appendChild(doctorCard);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Booking form submission
    document.getElementById('booking-form').addEventListener('submit', handleBookingSubmit);
    
    // Date change event
    document.getElementById('appointment-date').addEventListener('change', updateAvailableTimes);
    
    // Doctor change event
    document.getElementById('doctor-select').addEventListener('change', updateAvailableTimes);
}

// Handle booking form submission
function handleBookingSubmit(e) {
    e.preventDefault();
    
    const formData = {
        id: Date.now(),
        ownerName: document.getElementById('owner-name').value,
        ownerPhone: document.getElementById('owner-phone').value,
        petName: document.getElementById('pet-name').value,
        petType: document.getElementById('pet-type').value,
        petAge: document.getElementById('pet-age').value,
        doctorId: parseInt(document.getElementById('doctor-select').value),
        date: document.getElementById('appointment-date').value,
        time: document.getElementById('appointment-time').value,
        reason: document.getElementById('visit-reason').value,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    // Validate form data
    if (!validateBookingForm(formData)) {
        return;
    }
    
    // Add appointment
    appointments.push(formData);
    saveAppointments();
    
    // Show success modal
    showSuccessModal();
    
    // Reset form
    document.getElementById('booking-form').reset();
    
    // Update appointments list
    renderAppointments();
}

// Validate booking form
function validateBookingForm(data) {
    if (!data.ownerName || !data.ownerPhone || !data.petName || !data.petType || 
        !data.doctorId || !data.date || !data.time) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return false;
    }
    
    // Check if time slot is already booked
    const isBooked = appointments.some(apt => 
        apt.doctorId === data.doctorId && 
        apt.date === data.date && 
        apt.time === data.time &&
        apt.status !== 'cancelled'
    );
    
    if (isBooked) {
        showNotification('هذا الموعد محجوز بالفعل، يرجى اختيار وقت آخر', 'error');
        return false;
    }
    
    return true;
}

// Update available time slots
function updateAvailableTimes() {
    const doctorId = parseInt(document.getElementById('doctor-select').value);
    const date = document.getElementById('appointment-date').value;
    const timeSelect = document.getElementById('appointment-time');
    
    if (!doctorId || !date) {
        timeSelect.innerHTML = '<option value="">اختر الوقت</option>';
        return;
    }
    
    const timeSlots = generateTimeSlots();
    const bookedTimes = appointments
        .filter(apt => apt.doctorId === doctorId && apt.date === date && apt.status !== 'cancelled')
        .map(apt => apt.time);
    
    timeSelect.innerHTML = '<option value="">اختر الوقت</option>';
    
    timeSlots.forEach(time => {
        if (!bookedTimes.includes(time)) {
            const option = document.createElement('option');
            option.value = time;
            option.textContent = time;
            timeSelect.appendChild(option);
        }
    });
}

// Generate time slots
function generateTimeSlots() {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            slots.push(time);
        }
    }
    return slots;
}

// Show section
function showSection(section) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.add('hidden');
    });
    
    // Show selected section
    document.getElementById(`${section}-section`).classList.remove('hidden');
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('bg-blue-700');
    });
    
    // Update content based on section
    if (section === 'appointments') {
        renderAppointments();
    } else if (section === 'doctors') {
        renderDoctors();
    }
    
    currentSection = section;
}

// Render appointments
function renderAppointments(filterDate = null) {
    const appointmentsList = document.getElementById('appointments-list');
    const countElement = document.getElementById('appointments-count');
    
    let filteredAppointments = appointments;
    
    if (filterDate) {
        filteredAppointments = appointments.filter(apt => apt.date === filterDate);
    }
    
    // Sort by date and time
    filteredAppointments.sort((a, b) => {
        const dateTimeA = new Date(`${a.date} ${a.time}`);
        const dateTimeB = new Date(`${b.date} ${b.time}`);
        return dateTimeA - dateTimeB;
    });
    
    countElement.textContent = filteredAppointments.length;
    
    if (filteredAppointments.length === 0) {
        appointmentsList.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-calendar-times text-4xl mb-4"></i>
                <p>لا توجد مواعيد محجوزة</p>
            </div>
        `;
        return;
    }
    
    appointmentsList.innerHTML = '';
    
    filteredAppointments.forEach(appointment => {
        const doctor = doctors.find(doc => doc.id === appointment.doctorId);
        const appointmentCard = document.createElement('div');
        appointmentCard.className = `appointment-card card-hover bg-white rounded-lg shadow-md p-6 fade-in ${
            appointment.status === 'confirmed' ? 'confirmed' : 
            appointment.status === 'cancelled' ? '' : ''
        }`;
        
        appointmentCard.innerHTML = `
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="flex items-center mb-2">
                        <i class="fas fa-user-md text-blue-600 ml-2"></i>
                        <span class="font-semibold">${doctor.name}</span>
                        <span class="status-badge status-${appointment.status} mr-2">
                            ${getStatusText(appointment.status)}
                        </span>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                            <i class="fas fa-user text-gray-500 ml-1"></i>
                            <span class="text-gray-700">المالك: ${appointment.ownerName}</span>
                        </div>
                        <div>
                            <i class="fas fa-phone text-gray-500 ml-1"></i>
                            <span class="text-gray-700">${appointment.ownerPhone}</span>
                        </div>
                        <div>
                            <i class="fas fa-paw text-gray-500 ml-1"></i>
                            <span class="text-gray-700">${appointment.petName} (${getPetTypeText(appointment.petType)})</span>
                        </div>
                        <div>
                            <i class="fas fa-birthday-cake text-gray-500 ml-1"></i>
                            <span class="text-gray-700">${appointment.petAge || 'غير محدد'}</span>
                        </div>
                        <div>
                            <i class="fas fa-calendar text-gray-500 ml-1"></i>
                            <span class="text-gray-700">${formatDate(appointment.date)}</span>
                        </div>
                        <div>
                            <i class="fas fa-clock text-gray-500 ml-1"></i>
                            <span class="text-gray-700">${appointment.time}</span>
                        </div>
                    </div>
                    
                    ${appointment.reason ? `
                        <div class="mt-3 p-3 bg-gray-50 rounded">
                            <p class="text-sm text-gray-600">
                                <i class="fas fa-notes-medical ml-1"></i>
                                ${appointment.reason}
                            </p>
                        </div>
                    ` : ''}
                </div>
                
                <div class="flex flex-col space-y-2 mr-4">
                    ${appointment.status === 'pending' ? `
                        <button onclick="confirmAppointment(${appointment.id})"
                            class="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition">
                            <i class="fas fa-check ml-1"></i>تأكيد
                        </button>
                    ` : ''}
                    
                    ${appointment.status !== 'cancelled' ? `
                        <button onclick="cancelAppointment(${appointment.id})"
                            class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition">
                            <i class="fas fa-times ml-1"></i>إلغاء
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
        
        appointmentsList.appendChild(appointmentCard);
    });
}

// Filter appointments
function filterAppointments() {
    const filterDate = document.getElementById('filter-date').value;
    renderAppointments(filterDate);
}

// Confirm appointment
function confirmAppointment(id) {
    const appointment = appointments.find(apt => apt.id === id);
    if (appointment) {
        appointment.status = 'confirmed';
        saveAppointments();
        renderAppointments();
        showNotification('تم تأكيد الموعد بنجاح', 'success');
    }
}

// Cancel appointment
function cancelAppointment(id) {
    if (confirm('هل أنت متأكد من إلغاء هذا الموعد؟')) {
        const appointment = appointments.find(apt => apt.id === id);
        if (appointment) {
            appointment.status = 'cancelled';
            saveAppointments();
            renderAppointments();
            showNotification('تم إلغاء الموعد', 'info');
        }
    }
}

// Helper functions
function getStatusText(status) {
    const statusMap = {
        'pending': 'في الانتظار',
        'confirmed': 'مؤكد',
        'cancelled': 'ملغي'
    };
    return statusMap[status] || status;
}

function getPetTypeText(type) {
    const typeMap = {
        'cat': 'قطة',
        'dog': 'كلب',
        'bird': 'طائر',
        'rabbit': 'أرنب',
        'other': 'أخرى'
    };
    return typeMap[type] || type;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Modal functions
function showSuccessModal() {
    document.getElementById('success-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('success-modal').classList.add('hidden');
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification bg-white rounded-lg shadow-lg p-4 mb-4 border-r-4 ${
        type === 'success' ? 'border-green-500' :
        type === 'error' ? 'border-red-500' :
        'border-blue-500'
    }`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle text-green-500' :
                type === 'error' ? 'fa-exclamation-circle text-red-500' :
                'fa-info-circle text-blue-500'
            } ml-3"></i>
            <span class="text-gray-800">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Local storage functions
function saveAppointments() {
    localStorage.setItem('veterinary-appointments', JSON.stringify(appointments));
}

function loadAppointments() {
    const stored = localStorage.getItem('veterinary-appointments');
    if (stored) {
        appointments = JSON.parse(stored);
    } else {
        // Load sample data
        appointments = [
            {
                id: 1,
                ownerName: 'محمد أحمد',
                ownerPhone: '0501234567',
                petName: 'سمسم',
                petType: 'cat',
                petAge: '3 سنوات',
                doctorId: 1,
                date: new Date().toISOString().split('T')[0],
                time: '10:00',
                reason: 'فحص دوري وتطعيم',
                status: 'confirmed',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                ownerName: 'فاطمة علي',
                ownerPhone: '0559876543',
                petName: 'لوكي',
                petType: 'dog',
                petAge: '2 سنوات',
                doctorId: 2,
                date: new Date().toISOString().split('T')[0],
                time: '14:30',
                reason: 'مشاكل في الجهاز الهضمي',
                status: 'pending',
                createdAt: new Date().toISOString()
            }
        ];
        saveAppointments();
    }
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+B for booking
    if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        showSection('booking');
    }
    // Ctrl+A for appointments
    if (e.ctrlKey && e.key === 'a') {
        e.preventDefault();
        showSection('appointments');
    }
    // Ctrl+D for doctors
    if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        showSection('doctors');
    }
});

// Print function
function printAppointments() {
    window.print();
}
