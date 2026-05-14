<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>De Legacies Salon Management System</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 50px 40px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        
        .header p {
            font-size: 1.2em;
            opacity: 0.95;
        }
        
        .content {
            padding: 40px;
        }
        
        .section {
            margin-bottom: 40px;
        }
        
        .section h2 {
            color: #667eea;
            font-size: 1.8em;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #667eea;
        }
        
        .section h3 {
            color: #764ba2;
            font-size: 1.4em;
            margin: 20px 0 15px 0;
        }
        
        .feature-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 25px;
            margin: 20px 0;
        }
        
        .feature-card {
            background: #f8f9fa;
            padding: 25px;
            border-radius: 12px;
            transition: transform 0.3s, box-shadow 0.3s;
        }
        
        .feature-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .feature-card h4 {
            color: #667eea;
            font-size: 1.3em;
            margin-bottom: 15px;
        }
        
        .tech-stack {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 12px;
            display: flex;
            flex-wrap: wrap;
            gap: 15px;
            margin: 20px 0;
        }
        
        .tech-item {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-weight: 500;
        }
        
        .code-block {
            background: #2d3748;
            color: #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            font-family: 'Courier New', monospace;
            margin: 15px 0;
        }
        
        .badge {
            display: inline-block;
            background: #48bb78;
            color: white;
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.85em;
            margin: 5px 5px 0 0;
        }
        
        .badge-blue {
            background: #4299e1;
        }
        
        .badge-purple {
            background: #9f7aea;
        }
        
        .badge-orange {
            background: #ed8936;
        }
        
        .table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        
        .table th,
        .table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .table th {
            background: #667eea;
            color: white;
        }
        
        .table tr:hover {
            background: #f7fafc;
        }
        
        .footer {
            background: #2d3748;
            color: white;
            text-align: center;
            padding: 30px;
        }
        
        .footer a {
            color: #9f7aea;
            text-decoration: none;
        }
        
        .footer a:hover {
            text-decoration: underline;
        }
        
        ul, ol {
            margin-left: 25px;
            margin-bottom: 15px;
        }
        
        li {
            margin: 8px 0;
        }
        
        .installation-steps {
            background: #f7fafc;
            padding: 20px;
            border-radius: 12px;
            margin: 20px 0;
        }
        
        @media (max-width: 768px) {
            .content {
                padding: 20px;
            }
            
            .header h1 {
                font-size: 1.8em;
            }
            
            .feature-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💇‍♀️ De Legacies Salon Management System</h1>
            <p>A comprehensive web-based solution for modern salon operations</p>
            <br>
            <span class="badge">Version 1.0.0</span>
            <span class="badge badge-blue">Production Ready</span>
            <span class="badge badge-purple">PHP/MySQL</span>
            <span class="badge badge-orange">Responsive</span>
        </div>
        
        <div class="content">
            <!-- Overview Section -->
            <div class="section">
                <h2>📋 Overview</h2>
                <p>The De Legacies Salon Management System is a web-based application designed to digitize and streamline the daily operations of a growing salon business offering haircuts, hair styling, and nail services. It introduces a hybrid service model combining digital queue management for walk-in customers with an optional appointment booking system.</p>
            </div>
            
            <!-- Features Section -->
            <div class="section">
                <h2>✨ Features</h2>
                
                <h3>👥 Customer Features</h3>
                <div class="feature-grid">
                    <div class="feature-card">
                        <h4>🎫 Digital Queue Management</h4>
                        <p>Join and track walk-in queue positions in real-time</p>
                    </div>
                    <div class="feature-card">
                        <h4>📅 Appointment Booking</h4>
                        <p>Schedule services in advance with preferred staff</p>
                    </div>
                    <div class="feature-card">
                        <h4>📋 Service Catalog</h4>
                        <p>Browse services, prices, and durations</p>
                    </div>
                    <div class="feature-card">
                        <h4>👨‍💼 Staff Directory</h4>
                        <p>View staff profiles and roles</p>
                    </div>
                    <div class="feature-card">
                        <h4>📍 Location Services</h4>
                        <p>Find the salon with integrated maps</p>
                    </div>
                    <div class="feature-card">
                        <h4>🔐 Account Management</h4>
                        <p>Register and manage customer accounts</p>
                    </div>
                </div>
                
                <h3>👔 Staff Features</h3>
                <div class="feature-grid">
                    <div class="feature-card">
                        <h4>📆 Daily Schedule View</h4>
                        <p>Track appointments and queue status</p>
                    </div>
                    <div class="feature-card">
                        <h4>⚙️ Customer Management</h4>
                        <p>Start and complete service sessions</p>
                    </div>
                    <div class="feature-card">
                        <h4>🎯 Service Tracking</h4>
                        <p>View assigned services and schedules</p>
                    </div>
                </div>
                
                <h3>👑 Manager Features</h3>
                <div class="feature-grid">
                    <div class="feature-card">
                        <h4>👥 Staff Management</h4>
                        <p>Add, update, and remove staff members with roles and profiles</p>
                    </div>
                    <div class="feature-card">
                        <h4>💇 Service Management</h4>
                        <p>Create, edit, and delete services with pricing and duration</p>
                    </div>
                    <div class="feature-card">
                        <h4>📊 Queue Monitoring</h4>
                        <p>Real-time queue status overview</p>
                    </div>
                    <div class="feature-card">
                        <h4>📅 Booking Management</h4>
                        <p>View and manage all appointments</p>
                    </div>
                    <div class="feature-card">
                        <h4>📈 Dashboard</h4>
                        <p>Track daily operations, earnings, and customer metrics</p>
                    </div>
                    <div class="feature-card">
                        <h4>⏰ Schedule Configuration</h4>
                        <p>Set working hours, breaks, and days off</p>
                    </div>
                </div>
            </div>
            
            <!-- Technology Stack -->
            <div class="section">
                <h2>🛠️ Technology Stack</h2>
                <div class="tech-stack">
                    <span class="tech-item">HTML5</span>
                    <span class="tech-item">CSS3</span>
                    <span class="tech-item">JavaScript</span>
                    <span class="tech-item">PHP</span>
                    <span class="tech-item">MySQL</span>
                    <span class="tech-item">Google Maps API</span>
                </div>
            </div>
            
            <!-- System Structure -->
            <div class="section">
                <h2>📁 System Structure</h2>
                <div class="code-block">
                    salon/<br>
                    ├── booking/          # Appointment booking system<br>
                    ├── queue/            # Digital queue management<br>
                    ├── includes/         # Database connection and shared functions<br>
                    ├── admin/            # Manager dashboard and controls<br>
                    ├── assets/           # CSS, JavaScript, images<br>
                    └── index.php         # Landing page
                </div>
            </div>
            
            <!-- Installation -->
            <div class="section">
                <h2>💻 Installation Guide</h2>
                <div class="installation-steps">
                    <h3>Prerequisites</h3>
                    <ul>
                        <li>XAMPP/WAMP/MAMP with PHP 7.4+</li>
                        <li>MySQL 5.7+</li>
                        <li>Web browser with JavaScript enabled</li>
                    </ul>
                    
                    <h3>Setup Instructions</h3>
                    <ol>
                        <li><strong>Clone the repository</strong>
                            <div class="code-block">git clone https://github.com/Mbedzi42122/De-legacy-salon-management-system.git</div>
                        </li>
                        <li><strong>Move to htdocs</strong> (for XAMPP)
                            <div class="code-block">Move the folder to C:\xampp\htdocs\salon</div>
                        </li>
                        <li><strong>Start XAMPP services</strong>
                            <ul>
                                <li>Start Apache</li>
                                <li>Start MySQL</li>
                            </ul>
                        </li>
                        <li><strong>Import database</strong>
                            <ul>
                                <li>Open phpMyAdmin</li>
                                <li>Create database named <code>salon_management</code></li>
                                <li>Import <code>database.sql</code> (if available)</li>
                            </ul>
                        </li>
                        <li><strong>Configure database connection</strong>
                            <ul>
                                <li>Update <code>db_connect.php</code> with your database credentials</li>
                            </ul>
                        </li>
                        <li><strong>Access the application</strong>
                            <div class="code-block">http://localhost/salon</div>
                        </li>
                    </ol>
                </div>
            </div>
            
            <!-- Security Features -->
            <div class="section">
                <h2>🔒 Security Features</h2>
                <ul>
                    <li>Role-based access control (Manager, Staff, Customer)</li>
                    <li>Password encryption (hashing)</li>
                    <li>Protection against SQL injection</li>
                    <li>Secure authentication system</li>
                    <li>POPIA (South Africa) compliance for data protection</li>
                </ul>
            </div>
            
            <!-- Business Rules -->
            <div class="section">
                <h2>🎯 Business Rules</h2>
                <ul>
                    <li>Only one customer per staff member served at a time</li>
                    <li>Customers can select multiple services in one booking</li>
                    <li>Walk-in customers handled through queue system</li>
                    <li>No overlap between bookings and queue allocations</li>
                    <li>Payment required after service completion</li>
                    <li>Accepted payment methods: Cash, EFT, Card</li>
                </ul>
            </div>
            
            <!-- Reporting Features -->
            <div class="section">
                <h2>📊 Reporting Features</h2>
                <ul>
                    <li>Number of customers served per day</li>
                    <li>Total daily income tracking</li>
                    <li>Bookings list and status</li>
                    <li>Current queue status</li>
                    <li>Date-based filtering</li>
                </ul>
            </div>
            
            <!-- Future Enhancements -->
            <div class="section">
                <h2>🔮 Future Enhancements</h2>
                <div class="feature-grid">
                    <div class="feature-card">
                        <h4>📱 Mobile App</h4>
                        <p>Mobile application version of the system</p>
                    </div>
                    <div class="feature-card">
                        <h4>💳 Online Payments</h4>
                        <p>Online payment gateway integration</p>
                    </div>
                    <div class="feature-card">
                        <h4>🎁 Loyalty Program</h4>
                        <p>Customer loyalty and rewards system</p>
                    </div>
                    <div class="feature-card">
                        <h4>📨 Notifications</h4>
                        <p>Automated SMS/Email/WhatsApp notifications</p>
                    </div>
                    <div class="feature-card">
                        <h4>📜 Service History</h4>
                        <p>Customer service history tracking</p>
                    </div>
                    <div class="feature-card">
                        <h4>🏢 Multi-branch</h4>
                        <p>Multi-branch support for business expansion</p>
                    </div>
                </div>
            </div>
            
            <!-- User Roles -->
            <div class="section">
                <h2>👥 User Roles</h2>
                <table class="table">
                    <thead>
                        <tr>
                            <th>Role</th>
                            <th>Access Level</th>
                            <th>Key Responsibilities</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>👑 Manager</strong></td>
                            <td>Full system access</td>
                            <td>Staff management, service configuration, reporting</td>
                        </tr>
                        <tr>
                            <td><strong>💇 Staff</strong></td>
                            <td>Limited access</td>
                            <td>Service delivery, schedule viewing, customer management</td>
                        </tr>
                        <tr>
                            <td><strong>👤 Customer</strong></td>
                            <td>Self-registered access</td>
                            <td>Booking, queue joining, service browsing</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <!-- Compliance -->
            <div class="section">
                <h2>📄 Compliance</h2>
                <p>The system complies with:</p>
                <ul>
                    <li>Protection of Personal Information Act (POPIA) - South Africa</li>
                    <li>Data protection and privacy regulations</li>
                    <li>Secure data storage practices</li>
                </ul>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p><strong>De Legacies Salon Management System</strong></p>
            <p>Version 1.0.0 | Developed for De Legacies Salon</p>
            <p>📧 <a href="mailto:akonahombedzi4@gmail.com">akonahombedzi4@gmail.com</a></p>
            <p>🐙 <a href="https://github.com/Mbedzi42122/De-legacy-salon-management-system">GitHub Repository</a></p>
            <p style="margin-top: 20px; font-size: 0.9em;">© 2024 Developed as part of Software Development Project - GROUP 18</p>
            <p style="font-size: 0.85em; opacity: 0.7;">Proprietary - All rights reserved</p>
        </div>
    </div>
</body>
</html>
