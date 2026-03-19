async function run() {
  const baseUrl = 'http://localhost:5000/api';
  
  try {
    console.log("--- 1. Logging in Patient ---");
    let patientRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ramesh@example.com', password: 'password' })
    });
    
    if (!patientRes.ok) {
        console.log("Patient not found, registering...");
        patientRes = await fetch(`${baseUrl}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Ramesh Patient', email: 'ramesh@example.com', password: 'password', role: 'patient', phone: '+1234567890' })
        });
    }
    const patientData = await patientRes.json();
    const patientToken = patientData.token;
    console.log(`Patient Token Received: ${patientToken ? 'Yes' : 'No'}`);

    console.log("\n--- 2. Logging in Doctor ---");
    let doctorRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sharma@example.com', password: 'password' })
    });
    
    if (!doctorRes.ok) {
        console.log("Doctor not found, registering...");
        doctorRes = await fetch(`${baseUrl}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Sharma', email: 'sharma@example.com', password: 'password', role: 'doctor', specialization: 'General Medicine' })
        });
        
        // Ensure doctor is available
        const tempDocData = await doctorRes.json();
        await fetch(`${baseUrl}/doctors/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tempDocData.token}` },
            body: JSON.stringify({ isAvailable: true })
        });
        
        // login again to get consistent data
        doctorRes = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'sharma@example.com', password: 'password' })
        });
    }
    const doctorData = await doctorRes.json();
    const doctorToken = doctorData.token;
    const doctorId = doctorData._id;
    console.log(`Doctor ID: ${doctorId}`);
    
    // Ensure availability is true for the test
    await fetch(`${baseUrl}/doctors/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${doctorToken}` },
        body: JSON.stringify({ isAvailable: true })
    });

    console.log("\n--- 3. Booking Appointment (Patient) ---");
    const bookRes = await fetch(`${baseUrl}/appointments`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${patientToken}`
      },
      body: JSON.stringify({
        doctorId: doctorId,
        date: '2026-03-20',
        timeSlot: '10:00 AM',
        reasonForVisit: 'Testing SMS Confirmation Flow'
      })
    });
    
    const bookData = await bookRes.json();
    if (!bookRes.ok) throw new Error(bookData.message || 'Failed to book');
    const appointmentId = bookData._id;
    console.log(`Appointment booked! ID: ${appointmentId}, Status: ${bookData.status}`);

    console.log("\n--- 4. Confirming Appointment (Doctor) ---");
    const confirmRes = await fetch(`${baseUrl}/appointments/${appointmentId}/confirm`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${doctorToken}`
      }
    });
    
    const confirmData = await confirmRes.json();
    if (!confirmRes.ok) throw new Error(confirmData.message || 'Failed to confirm');
    
    console.log(`Appointment confirmed! New Status: ${confirmData.status}`);
    console.log(`Meeting Link Generated: ${confirmData.meetingLink}`);
    
    console.log("\n✅ END TO END FLOW COMPLETED SUCCESSFULLY.");

  } catch (err) {
    console.error("❌ ERROR:", err.message);
  }
}

run();
