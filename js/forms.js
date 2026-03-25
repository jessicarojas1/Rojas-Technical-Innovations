/* ─── Forms & Booking Manager ─── */
document.addEventListener('DOMContentLoaded', function() {

  // ─── Contact Form ───
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const data = {
        id: Date.now(),
        type: 'contact',
        name: this.name.value,
        email: this.email.value,
        phone: this.phone?.value || '',
        subject: this.subject.value,
        service: this.service.value,
        message: this.message.value,
        date: new Date().toISOString(),
        status: 'new'
      };
      saveSubmission(data);
      showSuccessMessage('contactForm', 'contactSuccess');
      RTI.toast('Message Sent!', "We'll be in touch within 24 hours.", 'success');
    });
  }

  // ─── Booking Form ───
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    // Time slot selection
    document.querySelectorAll('.time-slot:not(.unavailable)').forEach(slot => {
      slot.addEventListener('click', function() {
        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
        this.classList.add('selected');
        const timeInput = document.getElementById('selectedTime');
        if (timeInput) timeInput.value = this.dataset.time;
      });
    });

    // Date min = today
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
    }

    bookingForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const selectedSlot = document.querySelector('.time-slot.selected');
      if (!selectedSlot && !document.getElementById('selectedTime')?.value) {
        RTI.toast('Select a Time', 'Please choose a preferred time slot.', 'error');
        return;
      }
      const data = {
        id: Date.now(),
        type: 'booking',
        name: this.querySelector('[name="bookingName"]')?.value,
        email: this.querySelector('[name="bookingEmail"]')?.value,
        phone: this.querySelector('[name="bookingPhone"]')?.value || '',
        consultationType: this.querySelector('[name="consultationType"]')?.value,
        preferredDate: this.querySelector('#bookingDate')?.value,
        preferredTime: document.querySelector('.time-slot.selected')?.dataset.time || this.querySelector('#selectedTime')?.value || 'Flexible',
        notes: this.querySelector('[name="bookingNotes"]')?.value || '',
        date: new Date().toISOString(),
        status: 'new'
      };
      saveSubmission(data);
      showSuccessMessage('bookingForm', 'bookingSuccess');
      RTI.toast('Booking Requested!', "Jessica will confirm your session shortly.", 'success');
    });
  }

  function saveSubmission(data) {
    const KEY = 'rti_submissions';
    const all = JSON.parse(localStorage.getItem(KEY) || '[]');
    all.unshift(data);
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  function showSuccessMessage(formId, successId) {
    const form = document.getElementById(formId);
    const success = document.getElementById(successId);
    if (form && success) {
      form.style.display = 'none';
      success.style.display = 'block';
    }
  }

});
