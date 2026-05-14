<?php
include("../API/db_connect.php");

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$isLoggedIn = isset($_SESSION['user_id']);

// FETCH SERVICES
$services_result = $conn->query("SELECT * FROM services ORDER BY created_at DESC");
$services = [];
while ($row = $services_result->fetch_assoc()) {
    $services[] = $row;
}

$error = "";
$success = "";

// ================= REGISTER (CUSTOMER ONLY) =================
if (isset($_POST['register'])) {

    $name             = trim($_POST["name"]);
    $email            = trim($_POST["email"]);
    $password         = $_POST["password"];
    $confirm_password = $_POST["confirm_password"];
    $role             = "customer"; // FORCE ROLE

    if (empty($name) || empty($email) || empty($password) || empty($confirm_password)) {
        $error = "All fields are required!";
    }
    elseif (!preg_match('/^[A-Za-z\s]+$/', $name)) {
        $error = "Name must contain letters only — no numbers or special characters.";
    }
    elseif (strlen($password) < 8) {
        $error = "Password must be at least 8 characters long.";
    }
    elseif ($password !== $confirm_password) {
        $error = "Passwords do not match!";
    }
    else {

        $check = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
        $check->bind_param("s", $email);
        $check->execute();
        $check->store_result();

        if ($check->num_rows > 0) {
            $error = "Email already exists!";
        } else {

            $hashed_password = password_hash($password, PASSWORD_DEFAULT);

            $stmt = $conn->prepare("
                INSERT INTO users (name, email, password, role)
                VALUES (?, ?, ?, ?)
            ");

            $stmt->bind_param("ssss", $name, $email, $hashed_password, $role);

            if ($stmt->execute()) {
                $success = "Account created successfully!";
            } else {
                $error = "Something went wrong. Please try again!";
            }

            $stmt->close();
        }

        $check->close();
    }
}

// ================= LOGIN =================
if (isset($_POST['login'])) {

    $email    = trim($_POST['login_email']);
    $password = $_POST['login_password'];

    if (empty($email) || empty($password)) {
        $error = "Both email and password are required!";
    } else {

        $stmt = $conn->prepare("
            SELECT user_id, name, password, role 
            FROM users 
            WHERE email = ?
        ");

        $stmt->bind_param("s", $email);
        $stmt->execute();
        $stmt->store_result();
        $stmt->bind_result($user_id, $name, $hashed_password, $role_db);

        if ($stmt->num_rows > 0) {
            $stmt->fetch();

            if (password_verify($password, $hashed_password)) {

                if (session_status() === PHP_SESSION_NONE) {
                    session_start();
                }

                $_SESSION['user_id'] = $user_id;
                $_SESSION['email']   = $email;
                $_SESSION['role']    = $role_db;
                $_SESSION['name']    = $name;

                // ROLE REDIRECT
                if ($role_db == 'manager') {
                    header("Location: ../manager_dashboard/index.php");
                    exit();
                }
                elseif ($role_db == 'staff') {
                    $pw_check = $conn->prepare("SELECT must_change_password FROM users WHERE user_id = ?");
                    $pw_check->bind_param("i", $user_id);
                    $pw_check->execute();
                    $pw_result = $pw_check->get_result()->fetch_assoc();

                    if ($pw_result['must_change_password'] == 1) {
                        header("Location: ../staff_dashboard/change_password.php");
                    } else {
                        header("Location: ../staff_dashboard/index.php");
                    }
                    exit();
                }
                elseif ($role_db == 'customer') {
                    header("Location: index.php");
                    exit();
                }
                else {
                    $error = "Invalid user role!";
                }

            } else {
                $error = "Incorrect password!";
            }

        } else {
            $error = "No account found!";
        }

        $stmt->close();
    }
}

?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>De Legacies</title>
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
</head>
<body>

<!-- HEADER -->
<header class="header">
  <div class="container nav">

    <div class="logo-left">
      <img src="img/salon_logo.png" class="logo" alt="Salon Logo">
    </div>

    <nav class="nav-links">
      <a href="#" class="active">Home</a>
      <a href="#services">Services</a>
      <a href="#staff">Staff</a>

      <?php if ($isLoggedIn): ?>
        <a href="../booking/index.php">Booking</a>
        <a href="../queue/index.php">Queue</a>
      <?php else: ?>
        <a href="#" onclick="openLogin()">Booking</a>
        <a href="#" onclick="openLogin()">Queue</a>
      <?php endif; ?>

      <a href="#contact">Contact</a>

      <?php if ($isLoggedIn): ?>
        <span class="user-name">Hi, <?php echo $_SESSION['name']; ?></span>
      <?php else: ?>
        <a href="#" id="loginBtn">Login</a>
      <?php endif; ?>
    </nav>

  </div>
</header>

<!-- HERO -->
<section class="hero">
  <div class="container hero-content">
    <div class="hero-text">
      <h2>LOOK YOUR <span>BEST</span></h2>
      <h1>PROFESSIONAL HAIRCUTS & STYLING MADE EASY.</h1>
      <p>
        Step into style with our expert barbers and stylists. Whether you need a fresh haircut, 
        a new look, or professional hairstyling, we've got you covered. Book your appointment 
        or join the queue and get the service you deserve without the wait.
      </p>
      <div class="hero-buttons">
        <?php if ($isLoggedIn): ?>
          <a href="../booking/index.php" class="btn primary">Book Now</a>
          <a href="../queue/index.php" class="btn secondary">Join Queue</a>
        <?php else: ?>
          <a href="#" onclick="openLogin()" class="btn primary">Book Now</a>
          <a href="#" onclick="openLogin()" class="btn secondary">Join Queue</a>
        <?php endif; ?>
      </div>
      <div class="hero-dots">
        <span class="dot active"></span>
        <span class="dot"></span>
        <span class="dot"></span>
      </div>
    </div>
  </div>
</section>

<!-- FEATURES -->
<section class="features">
  <div class="feature-grid">

    <div class="feature dark">
      <div class="feature-header">
        <i class="fa-solid fa-scissors"></i>
        <h3>Haircuts</h3>
      </div>
      <p>Get fresh, clean, and professional haircuts tailored to your style and preference.</p>
    </div>

    <div class="feature brown">
      <div class="feature-header">
        <i class="fa-solid fa-wand-magic-sparkles"></i>
        <h3>Hairstyling</h3>
      </div>
      <p>From classic looks to modern trends, our stylists will give you the perfect finish.</p>
    </div>

    <div class="feature light">
      <div class="feature-header">
        <i class="fa-solid fa-hand-sparkles"></i>
        <h3>Nail Care</h3>
      </div>
      <p>Pamper yourself with professional nail care services for clean and beautiful nails.</p>
    </div>

  </div>
</section>

<!-- SERVICES -->
<section id="services" class="services-section">
  <div class="container">

    <div class="services-header">
      <h2>Our Services</h2>
    </div>

    <div class="services-grid">
      <?php if (!empty($services)): ?>
        <?php foreach ($services as $service): ?>
          <div class="s-card">
            <div class="s-card-img">
              <img src="<?php echo htmlspecialchars($service['image']); ?>" alt="<?php echo htmlspecialchars($service['service_name']); ?>">
              <div class="s-card-overlay">
                <span class="s-duration"><i class="fas fa-clock"></i> <?php echo $service['duration']; ?> min</span>
              </div>
            </div>
            <div class="s-card-body">
              <h3><?php echo htmlspecialchars($service['service_name']); ?></h3>
              <p><?php echo htmlspecialchars($service['description'] ?? 'Professional salon service.'); ?></p>
              <div class="s-card-footer">
                <span class="s-price">R<?php echo number_format($service['price'], 2); ?></span>
              </div>
            </div>
          </div>
        <?php endforeach; ?>
      <?php else: ?>
        <p class="no-services">No services available at the moment. Check back soon!</p>
      <?php endif; ?>
    </div>

  </div>
</section>

<!-- ABOUT -->
<section id="about" class="about">
  <div class="container about-content">
    <img src="img/salon_logo.png" alt="Salon Logo">
    <div>
      <h2>ABOUT US</h2>
      <p>
        At De Legacies Salon, we are dedicated to delivering high-quality grooming and beauty services 
        in a comfortable and welcoming environment. Our salon specializes in professional haircuts, 
        hairstyling, and nail care, tailored to suit each client's unique style and preferences.
      </p>
      <p>
        We believe that great service goes beyond just appearance, it's about confidence, comfort, 
        and a great experience. Our skilled team of barbers and stylists are committed to providing 
        consistent, reliable, and professional service to every customer.
      </p>
      <p>
        With a focus on efficiency and convenience, our system allows customers to either book 
        appointments in advance or join our digital queue for walk-in services, reducing waiting 
        time and improving your overall experience.
      </p>
      <p>
        At De Legacies Salon, your satisfaction is our priority because looking good should always feel easy.
      </p>
    </div>
  </div>
</section>

<!-- STAFF -->
<section id="staff" class="staff-section">
  <div class="container">

    <div class="services-header">
      <h2>Meet Our Team</h2>
    </div>

    <?php
      $staff_result = $conn->query("SELECT * FROM staff ORDER BY created_at ASC");
      $staff_members = [];
      while ($row = $staff_result->fetch_assoc()) {
          $staff_members[] = $row;
      }
    ?>

    <?php if (!empty($staff_members)): ?>
      <div class="staff-grid">
        <?php foreach ($staff_members as $member): ?>
          <div class="st-card">
            <div class="st-card-img">
              <img src="<?php echo htmlspecialchars($member['image']); ?>" alt="<?php echo htmlspecialchars($member['name']); ?>">
            </div>
            <div class="st-card-body">
              <span class="st-role-badge"><?php echo htmlspecialchars($member['role']); ?></span>
              <h3><?php echo htmlspecialchars($member['name']); ?></h3>
              <div class="st-contact">
                <p><i class="fas fa-envelope"></i> <?php echo htmlspecialchars($member['email']); ?></p>
                <p><i class="fas fa-phone"></i> <?php echo htmlspecialchars($member['phone']); ?></p>
              </div>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    <?php else: ?>
      <p class="no-services">Our team details will be available soon!</p>
    <?php endif; ?>

  </div>
</section>

<!-- LOCATE US -->
<section id="contact" class="locate-us">
  <h2 class="section-title">Locate Us</h2>
  <div class="locate-container">

    <div class="map-box">
      <iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d1823.9577597856392!2d29.732986!3d-23.8926142!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1ec6c8fcee08f959%3A0x932a48fae3e8bf65!2sTanix%20Tarven!5e0!3m2!1sen!2sza!4v1777553738982!5m2!1sen!2sza" width="100%" height="320" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>

    <div class="info-box">
      <h3>De Legacies Salon</h3>
      <p><i class="fa-solid fa-location-dot"></i> 123 Main Street, Polokwane, Limpopo</p>
      <p><i class="fa-solid fa-phone"></i> +27 123 456 789</p>
      <p><i class="fa-solid fa-clock"></i> Mon–Sat: 08:00 – 18:00<br>Sunday: Closed</p>
      <p><i class="fa-solid fa-envelope"></i> info@delegaciessalon.com</p>
      <a href="https://maps.app.goo.gl/1JUnniDp6qdf1NB37" target="_blank" class="directions-btn">Get Directions</a>
    </div>

  </div>
</section>

<!-- FOOTER -->
<footer class="footer">
  <div class="container footer-content">

    <div class="footer-left">
      <h3>De Legacies Salon</h3>
      <p>Your trusted destination for professional haircuts, styling, and nail care.</p>
    </div>

    <div class="footer-links">
      <h4>Quick Links</h4>
      <a href="#">Home</a>
      <a href="#services">Services</a>
      <a href="#booking">Booking</a>
      <a href="../queue/index.php">Queue</a>
      <a href="#contact">Contact</a>
    </div>

    <div class="footer-contact">
      <h4>Contact</h4>
      <p>Email: info@delegaciessalon.com</p>
      <p>Phone: +27 123 456 789</p>
    </div>

  </div>
</footer>

<!-- LOGIN MODAL -->
<div id="loginModal" class="modal">
  <div class="modal-content">
    <img src="img/salon_logo.png" class="modal-logo" alt="Logo">
    <h1>WELCOME</h1>
    <p class="subtitle">Sign in to your account</p>
    <form method="POST" action="">
      <?php if ($error != "" && isset($_POST['login'])): ?>
        <p style="color:red; font-size:14px;"><?php echo $error; ?></p>
      <?php endif; ?>
      <?php if ($success != "" && isset($_POST['login'])): ?>
        <p style="color:green; font-size:14px;"><?php echo $success; ?></p>
      <?php endif; ?>
      <input type="email" name="login_email" placeholder="Email" required>
      <input type="password" name="login_password" placeholder="Password" required>
      <button type="submit" name="login" class="login-btn">LOGIN</button>
    </form>
    <p class="signup-text">
      Don't have an account? <a href="#" id="openSignup">Sign up</a>
    </p>
  </div>
</div>

<!-- REGISTER MODAL -->
<div id="signupModal" class="modal">
  <div class="modal-content">
    <img src="img/salon_logo.png" class="modal-logo" alt="Logo">
    <p class="subtitle">Create your account</p>
    <form method="POST" action="" id="registerForm">

      <?php if ($error != "" && isset($_POST['register'])): ?>
        <p style="color:red; font-size:14px;"><?php echo $error; ?></p>
      <?php endif; ?>
      <?php if ($success != "" && isset($_POST['register'])): ?>
        <p style="color:green; font-size:14px;"><?php echo $success; ?></p>
      <?php endif; ?>

      <input type="text"     name="name"             placeholder="Full Name: e.g., John Doe"       required>
      <input type="email"    name="email"             placeholder="Email Address: e.g., john@example.com"   required>
      <input type="password" name="password"          placeholder="Password: 8 characters"        required>
      <input type="password" name="confirm_password"  placeholder="Confirm Password" required>

      <button type="submit" name="register" class="login-btn">REGISTER</button>
    </form>
    <p class="signup-text">
      Already have an account? <a href="#" id="backToLogin">Login</a>
    </p>
  </div>
</div>

<?php if ($error != "" || $success != ""): ?>
<script>
  <?php if (isset($_POST['register'])): ?>
    document.getElementById("signupModal").style.display = "block";
  <?php elseif (isset($_POST['login'])): ?>
    document.getElementById("loginModal").style.display = "block";
  <?php endif; ?>
</script>
<?php endif; ?>

<script src="script.js"></script>
</body>
</html>