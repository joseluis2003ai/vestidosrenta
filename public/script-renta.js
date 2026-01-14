// Modificar el evento de desplazamiento suave para incluir el enlace de INICIO
document.querySelectorAll('a[href^="#"], a[href=""]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        // Para el enlace de INICIO (href="#") o href vacío
        if (this.getAttribute('href') === '#' || this.getAttribute('href') === '') {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            
            
            // Actualizar clase activa en navegación
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            this.classList.add('active');
        } else if (this.getAttribute('href').startsWith('#')) {
            // El resto del código para otros enlaces con hash...
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
                
                // Actualizar clase activa en navegación
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                });
                
                // Si es un enlace de navegación, marcar como activo
                if (this.classList.contains('nav-link')) {
                    this.classList.add('active');
                }
            }
        }
        // Para enlaces externos (como comentarios.html) no hacemos nada, se comportarán normalmente
    });
    // Modificar el evento de desplazamiento suave para incluir el enlace de INICIO
document.querySelectorAll('a[href^="#"], a[href=""]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        // Para el enlace de INICIO (href="#") o href vacío
        if (this.getAttribute('href') === '#' || this.getAttribute('href') === '') {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
                
            });
            
            // Actualizar clase activa en navegación
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            this.classList.add('active');
        } else if (this.getAttribute('href').startsWith('#')) {
            // El resto del código para otros enlaces con hash...
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
                
                // Actualizar clase activa en navegación
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                });
                
                // Si es un enlace de navegación, marcar como activo
                if (this.classList.contains('nav-link')) {
                    this.classList.add('active');
                }
            }
        }
        // Para enlaces externos (como comentarios.html) no hacemos nada, se comportarán normalmente
    });
});

// Script para controlar el menú desplegable CUENTA CAF
document.addEventListener('DOMContentLoaded', function() {
    const accountMenuToggle = document.getElementById('accountMenuToggle');
    const accountDropdownMenu = document.getElementById('accountDropdownMenu');
    
    // Alternar menú al hacer clic en el botón
    accountMenuToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        accountDropdownMenu.classList.toggle('active');
    });
    
    // Cerrar menú al hacer clic fuera de él
    document.addEventListener('click', function(event) {
        if (!accountMenuToggle.contains(event.target) && !accountDropdownMenu.contains(event.target)) {
            accountDropdownMenu.classList.remove('active');
        }
    });
    
    // Cerrar menú al seleccionar una opción
    const accountMenuItems = document.querySelectorAll('.account-menu-item');
    accountMenuItems.forEach(item => {
        item.addEventListener('click', function() {
            accountDropdownMenu.classList.remove('active');
        });
    });
});
// Agregar interactividad básica
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function(e) {
        if (this.classList.contains('logout-btn')) {
            e.preventDefault();
            if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
                alert('Sesión cerrada');
                // Aquí iría la lógica real de cierre de sesión
            }
        }
    });
});

// Función para mostrar/ocultar el menú de usuario
function toggleUserMenu() {
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        userMenu.style.display = userMenu.style.display === 'none' ? 'block' : 'none';
    }
}

// Función para actualizar el nombre de usuario
function updateUserName(name) {
    const userNameElement = document.querySelector('.user-name');
    if (userNameElement) {
        userNameElement.textContent = name;
    }
}

// Función para actualizar el email del usuario
function updateUserEmail(email) {
    const userEmailElement = document.querySelector('.user-email');
    if (userEmailElement) {
        userEmailElement.textContent = email;
    }
}

// Función para cerrar sesión
function logout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        // Aquí iría la lógica real de cierre de sesión
        // Por ejemplo, redirigir al usuario a la página de inicio de sesión
        alert('Sesión cerrada correctamente');
        window.location.href = 'login.html';
    }
}

// Inicialización cuando el documento está listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('Menú de usuario cargado correctamente');
});
});