import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:8080/api/employees";
const IMAGE_URL = "http://localhost:8080/images";

function App() {
  const [employees, setEmployees] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    email: "",
    mobile: "",
  });

  const [image, setImage] = useState(null);

  // Load Employees
  const loadEmployees = async () => {
    try {
      const response = await axios.get(API_URL);
      setEmployees(response.data);
    } catch (error) {
      console.error(error);
      alert("Cannot connect to Spring Boot");
    }
  };

useEffect(() => {
}, []);

  // Handle Form Input
  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  // Add Employee
  const handleSubmit = async (event) => {
    event.preventDefault();

    const employeeData = new FormData();

    employeeData.append("name", formData.name);
    employeeData.append("address", formData.address);
    employeeData.append("email", formData.email);
    employeeData.append("mobile", formData.mobile);

    if (image) {
      employeeData.append("image", image);
    }

    try {
      await axios.post(API_URL, employeeData);

      alert("Employee Added Successfully");

      setFormData({
        name: "",
        address: "",
        email: "",
        mobile: "",
      });

      setImage(null);
      document.getElementById("image").value = "";

      loadEmployees();
    } catch (error) {
      console.error(error);
      alert("Employee could not be added");
    }
  };

  // Delete Employee
  const deleteEmployee = async (id) => {
    const confirmed = window.confirm(
      "Do you want to delete this employee record?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      alert("Employee Deleted Successfully");
      loadEmployees();
    } catch (error) {
      console.error(error);
      alert("Employee could not be deleted");
    }
  };

  return (
    <div className="container">
      <h1>Employee Profile</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Enter Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <textarea
          name="address"
          placeholder="Enter Address"
          value={formData.address}
          onChange={handleChange}
          required
        ></textarea>

        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="mobile"
          placeholder="Enter Mobile Number"
          value={formData.mobile}
          onChange={handleChange}
          required
        />

        <input
          id="image"
          type="file"
          accept="image/*"
          onChange={(event) => setImage(event.target.files[0])}
        />

        <button type="submit">Add Employee</button>
      </form>

      <h2>Employee Records</h2>

      {employees.length === 0 ? (
        <p className="empty-message">No Employee Records Available</p>
      ) : (
        <div className="employee-list">
          {employees.map((employee) => (
            <div className="employee-card" key={employee.id}>
              {employee.image ? (
                <img
                  src={`${IMAGE_URL}/${employee.image}`}
                  alt={employee.name}
                  className="employee-image"
                />
              ) : (
                <div className="no-image">No Image</div>
              )}

              <h3>{employee.name}</h3>

              <p>
                <strong>Address:</strong> {employee.address}
              </p>

              <p>
                <strong>Email:</strong> {employee.email}
              </p>

              <p>
                <strong>Mobile:</strong> {employee.mobile}
              </p>

              <button
                className="delete-button"
                onClick={() => deleteEmployee(employee.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;