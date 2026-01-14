document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');

    // Validación de contraseñas coincidentes
    function validatePasswords() {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        
        if (password !== confirmPassword && confirmPassword !== '') {
            confirmPasswordInput.setCustomValidity('Las contraseñas no coinciden');
        } else {
            confirmPasswordInput.setCustomValidity('');
        }
    }

    passwordInput.addEventListener('input', validatePasswords);
    confirmPasswordInput.addEventListener('input', validatePasswords);

    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submitBtn');
        const messageDiv = document.getElementById('message');
        
        // Validar que las contraseñas coincidan
        if (passwordInput.value !== confirmPasswordInput.value) {
            messageDiv.innerHTML = '<div class="error-message">❌ Las contraseñas no coinciden</div>';
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Registrando... <i class="fas fa-spinner fa-spin"></i>';
        messageDiv.innerHTML = '';

        // IMPORTANTE: Agregar confirmPassword
    const data = {
    nombre: document.getElementById('nombre').value,
    apellido: document.getElementById('apellido').value,
    email: document.getElementById('email').value,
    password: passwordInput.value,
    confirmPassword: confirmPasswordInput.value,
    telefono: document.getElementById('telefono')?.value || null // Campo opcional
};

        console.log('Enviando registro:', data);

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
                credentials: 'include' // Para mantener sesiones
            });

            console.log('Status:', response.status);
            
            const result = await response.json();
            console.log('Respuesta:', result);
            
            if (result.success) {
                messageDiv.innerHTML = '<div class="success-message">✅ ' + result.message + '</div>';
                
                // Redirigir al login después de 2 segundos
                setTimeout(() => {
                    window.location.href = 'Sesion.html';
                }, 2000);
            } else {
                messageDiv.innerHTML = '<div class="error-message">❌ ' + result.message + '</div>';
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Registrarse <i class="fas fa-user-plus"></i>';
            }
        } catch (error) {
            console.error('Error:', error);
            messageDiv.innerHTML = '<div class="error-message">❌ Error: ' + error.message + '</div>';
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Registrarse <i class="fas fa-user-plus"></i>';
        }
    });
});