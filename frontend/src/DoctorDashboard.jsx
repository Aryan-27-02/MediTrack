import React, { useEffect, useState } from 'react';
import axios from 'axios';

function DoctorDashboard() {
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await axios.get('http://localhost:5000/api/doctor/' + JSON.parse(atob(token.split('.')[1])).id);
        setDoctor(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, []);

  if (!doctor) return <p>Loading...</p>;

  return (
    <div>
      <h2>Doctor Dashboard</h2>
      <p>Name: {doctor.name}</p>
      <p>Email: {doctor.email}</p>
      <p>Specialization: {doctor.specialization}</p>
    </div>
  );
}

export default DoctorDashboard;