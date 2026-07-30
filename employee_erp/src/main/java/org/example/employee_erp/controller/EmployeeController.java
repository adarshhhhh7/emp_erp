package org.example.employee_erp.controller;

import org.example.employee_erp.model.Employee;
import org.example.employee_erp.repository.EmployeeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeController {

    private final EmployeeRepository employeeRepository;

    private final String uploadDir = "uploads/";

    public EmployeeController(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;

        try {
            Files.createDirectories(Paths.get(uploadDir));
        } catch (IOException e) {
            throw new RuntimeException("Unable to create upload folder");
        }
    }

    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @PostMapping
    public Employee addEmployee(
            @RequestParam String name,
            @RequestParam String address,
            @RequestParam String email,
            @RequestParam String mobile,
            @RequestParam(required = false) MultipartFile image
    ) throws IOException {

        Employee employee = new Employee();

        employee.setName(name);
        employee.setAddress(address);
        employee.setEmail(email);
        employee.setMobile(mobile);

        if (image != null && !image.isEmpty()) {

            String extension = "";

            String originalFileName = image.getOriginalFilename();

            if (originalFileName != null && originalFileName.contains(".")) {
                extension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }

            String fileName = UUID.randomUUID() + extension;

            Path path = Paths.get(uploadDir, fileName);

            Files.copy(image.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);

            employee.setImage(fileName);
        }

        return employeeRepository.save(employee);
    }

    @PutMapping("/{id}")
    public Employee updateEmployee(
            @PathVariable Long id,
            @RequestParam String name,
            @RequestParam String address,
            @RequestParam String email,
            @RequestParam String mobile,
            @RequestParam(required = false) MultipartFile image
    ) throws IOException {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        employee.setName(name);
        employee.setAddress(address);
        employee.setEmail(email);
        employee.setMobile(mobile);

        if (image != null && !image.isEmpty()) {

            if (employee.getImage() != null) {
                Files.deleteIfExists(Paths.get(uploadDir, employee.getImage()));
            }

            String extension = "";

            String originalFileName = image.getOriginalFilename();

            if (originalFileName != null && originalFileName.contains(".")) {
                extension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }

            String fileName = UUID.randomUUID() + extension;

            Path path = Paths.get(uploadDir, fileName);

            Files.copy(image.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);

            employee.setImage(fileName);
        }

        return employeeRepository.save(employee);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEmployee(@PathVariable Long id) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        if (employee.getImage() != null) {
            try {
                Files.deleteIfExists(Paths.get(uploadDir, employee.getImage()));
            } catch (IOException e) {
                e.printStackTrace();
            }
        }

        employeeRepository.deleteById(id);

        return ResponseEntity.ok("Employee deleted successfully");
    }
}