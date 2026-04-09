import React, { useEffect, useState } from 'react';
import axios from 'axios';

function PatientDashboard() {
  const [patient, setPatient] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await axios.get('http://localhost:5000/api/patient/' + JSON.parse(atob(token.split('.')[1])).id);
        setPatient(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, []);

  if (!patient) return <p>Loading...</p>;

  return (
    <div>
      <h2>Patient Dashboard</h2>
      <p>Name: {patient.name}</p>
      <p>Email: {patient.email}</p>
      <p>Age: {patient.age}</p>
      <p>Medical History: {patient.medicalHistory}</p>
    </div>
  );
}

export default PatientDashboard;